"""Find and judge things to resell. All numbers come from rules here, never from a model."""

import argparse
import asyncio
import os
import re
import sys
from collections.abc import Iterable
from dataclasses import dataclass
from datetime import datetime
from statistics import quantiles
from typing import Any
from urllib.parse import quote_plus

import httpx

# eBay US without a store, most categories. Some categories differ.
FEE_RATE = 0.136
FEE_FIXED = 0.40
MIN_COMPARABLES = 8
MIN_RETURN = 0.30  # Profit as a share of what you pay.

CHECK, AVOID = 2, 3  # Total risk points at which to be careful, and to walk away.

NOT_THE_ITEM = re.compile(
    r"\b(box only|empty box|for parts|parts only|not working|broken|cracked|manual only|case for"
    r"|cover for|charger for|replacement|screen protector|read desc\w*)\b"
)
# "no zelle" and "not a replica" are not warnings.
_UNLESS_DENIED = r"(?<!\bno )(?<!\bnot )(?<!\bnot a )\b"
RED_FLAGS = [
    (3, "asks for payment with no buyer protection",
     r"(zelle|cash ?app|venmo|friends (and|&) family|gift cards?|wire transfer|bitcoin|crypto)\b"),
    (3, "may be counterfeit", r"(replica|1:1|aaa quality|mirror quality|inspired by|unbranded)\b"),
    (3, "may be locked or stolen",
     r"(icloud locked?|activation lock(ed)?|blacklisted|google locked|bad (imei|esn))\b"),
    (2, "wants money before you see it", r"(deposit|pay first|shipping only|hold it for you)\b"),
    (2, "moves the chat off the site", r"(whatsapp|telegram|text me|email me)\b"),
    (1, "condition is unclear", r"(untested|as[- ]is|no returns|read desc\w*|stock photo)\b"),
]  # fmt: skip


class FlipError(Exception):
    pass


@dataclass(frozen=True, slots=True)
class Listing:
    title: str
    price: float  # What the buyer pays, including shipping when known.
    url: str = ""
    id: str = ""
    new: bool = False
    shipping_known: bool = True
    text: str = ""
    feedback_score: int | None = None
    feedback_percent: float | None = None


@dataclass(frozen=True, slots=True)
class Verdict:
    label: str  # BUY, CHECK, AVOID or SKIP
    profit: float
    resale: float
    reasons: tuple[str, ...]


def resale_estimate(query: str, listings: Iterable[Listing], new: bool) -> float | None:
    """The lower quartile of asking prices: asking is not selling, and the cheapest sell first."""
    words = query.lower().split()
    prices = [
        item.price
        for item in listings
        if item.new == new
        and all(word in item.title.lower() for word in words)
        and not is_wrong_item(query, item.title)
    ]
    return quantiles(prices, n=4)[0] if len(prices) >= MIN_COMPARABLES else None


def is_wrong_item(query: str, title: str) -> bool:
    found = NOT_THE_ITEM.search(title.lower())
    return bool(found) and found.group() not in query.lower()


def warnings(item: Listing, resale: float) -> list[tuple[int, str]]:
    text = f"{item.title} {item.text}".lower()
    found = [
        (points, why) for points, why, words in RED_FLAGS if re.search(_UNLESS_DENIED + words, text)
    ]
    if item.price < resale * 0.3:
        found.append((3, "price is far too good to be true"))
    elif item.price < resale * 0.5:
        found.append((2, "under half the usual price"))
    if item.feedback_score is not None and item.feedback_score < 10:
        found.append((1, f"seller has only {item.feedback_score} ratings"))
    if item.feedback_percent is not None and item.feedback_score and item.feedback_percent < 95:
        found.append((2, f"seller has {item.feedback_percent:g}% positive ratings"))
    return found


def judge(item: Listing, resale: float, postage: float, min_profit: float) -> Verdict:
    profit = resale * (1 - FEE_RATE) - FEE_FIXED - postage - item.price
    found = warnings(item, resale)
    risk = sum(points for points, _ in found)
    reasons = [why for _, why in found]
    if not item.shipping_known:
        reasons.append("shipping cost not included")
    if risk >= AVOID:
        label = "AVOID"
    elif profit < max(min_profit, item.price * MIN_RETURN):
        label = "SKIP"
    else:
        label = "CHECK" if risk >= CHECK or not item.shipping_known else "BUY"
    return Verdict(label, profit, resale, tuple(reasons))


def search_links(query: str) -> dict[str, str]:
    """Sites without a public search API. You open these yourself, signed in as you."""
    q = quote_plus(query)
    return {
        "Facebook": f"https://www.facebook.com/marketplace/search/?query={q}",
        "OfferUp": f"https://offerup.com/search?q={q}",
        "Depop": f"https://www.depop.com/search/?q={q}",
        "Vinted": f"https://www.vinted.com/catalog?search_text={q}",
        "Mercari": f"https://www.mercari.com/search/?keyword={q}",
        "eBay sold": f"https://www.ebay.com/sch/i.html?_nkw={q}&LH_Sold=1&LH_Complete=1",
    }


class Ebay:
    """eBay's official Browse API. It shows what is for sale now, not what sold."""

    def __init__(self, key: str, secret: str, transport: httpx.AsyncBaseTransport | None = None):
        self._auth = (key, secret)
        self._client = httpx.AsyncClient(
            base_url="https://api.ebay.com", timeout=30, transport=transport
        )

    async def close(self) -> None:
        await self._client.aclose()

    async def search(
        self, query: str, max_price: float | None = None, newest: bool = False
    ) -> list[Listing]:
        limits = f"price:[..{max_price:g}],priceCurrency:USD," if max_price else ""
        params = {"q": query, "limit": "200", "filter": f"{limits}buyingOptions:{{FIXED_PRICE}}"}
        if newest:
            params["sort"] = "newlyListed"
        try:
            # Tokens last two hours. Asking each time keeps long watches simple.
            token = await self._client.post(
                "/identity/v1/oauth2/token",
                auth=self._auth,
                data={
                    "grant_type": "client_credentials",
                    "scope": "https://api.ebay.com/oauth/api_scope",
                },
            )
            token.raise_for_status()
            response = await self._client.get(
                "/buy/browse/v1/item_summary/search",
                params=params,
                headers={
                    "Authorization": f"Bearer {token.json()['access_token']}",
                    "X-EBAY-C-MARKETPLACE-ID": "EBAY_US",
                },
            )
            response.raise_for_status()
            items = response.json().get("itemSummaries") or []
            return [_listing(item) for item in items if item.get("price")]
        except httpx.HTTPStatusError as error:
            raise FlipError(
                f"eBay refused the request ({error.response.status_code}). "
                "Check your keys and that they have production access to the Browse API."
            ) from error
        except (httpx.HTTPError, ValueError, KeyError) as error:
            raise FlipError(f"eBay search failed: {error!r}") from error


def _listing(item: dict[str, Any]) -> Listing:
    options = item.get("shippingOptions") or [{}]
    shipping = (options[0].get("shippingCost") or {}).get("value")
    seller = item.get("seller") or {}
    percent = seller.get("feedbackPercentage")
    return Listing(
        # Sellers choose titles, so drop anything that could control the terminal.
        title="".join(c for c in item.get("title", "") if c.isprintable()),
        price=float(item["price"]["value"]) + float(shipping or 0),
        url=item.get("itemWebUrl", "").split("?")[0],
        id=item.get("itemId", ""),
        new=str(item.get("conditionId", "")).startswith("1"),
        shipping_known=shipping is not None,
        feedback_score=seller.get("feedbackScore"),
        feedback_percent=float(percent) if percent is not None else None,
    )


async def find_deals(
    ebay: Ebay, query: str, max_price: float | None, postage: float, min_profit: float,
    sold: float | None = None,
) -> list[tuple[Listing, Verdict]]:  # fmt: skip
    """Newly listed items worth a look, best first. Risky ones come last, not hidden."""
    if sold is not None:
        resale = {True: sold, False: sold}
    else:
        market = await ebay.search(query)
        resale = {new: resale_estimate(query, market, new) for new in (True, False)}
        if not any(resale.values()):
            raise FlipError(
                "Too few similar listings to price this. Try a broader or more exact search, "
                "or look up sold prices and pass --sold."
            )
    deals = []
    for item in await ebay.search(query, max_price, newest=True):
        value = resale[item.new]
        if value is None or is_wrong_item(query, item.title):
            continue
        if not all(word in item.title.lower() for word in query.lower().split()):
            continue
        verdict = judge(item, value, postage, min_profit)
        if verdict.label != "SKIP" and verdict.profit >= min_profit:
            deals.append((item, verdict))
    order = ("BUY", "CHECK", "AVOID")
    return sorted(deals, key=lambda deal: (order.index(deal[1].label), -deal[1].profit))


def _show(item: Listing, verdict: Verdict) -> None:
    print(f"\n{verdict.label}  {item.title}")
    print(
        f"  pay ${item.price:.2f}, resell about ${verdict.resale:.2f}, "
        f"profit after fees and postage ${verdict.profit:.2f}"
    )
    for reason in verdict.reasons:
        print(f"  ! {reason}")
    if item.url:
        print(f"  {item.url}")


def _ebay_from_environment() -> Ebay | None:
    key, secret = os.environ.get("EBAY_CLIENT_ID"), os.environ.get("EBAY_CLIENT_SECRET")
    return Ebay(key, secret) if key and secret else None


async def scan(options: argparse.Namespace) -> None:
    print("Search the other sites yourself, then run `jarvis flip check` on what you find:")
    for site, url in search_links(options.query).items():
        print(f"  {site}: {url}")
    ebay = _ebay_from_environment()
    if ebay is None:
        raise FlipError("To scan eBay, set EBAY_CLIENT_ID and EBAY_CLIENT_SECRET.")
    seen: set[str] = set()
    try:
        while True:
            try:
                deals = await find_deals(
                    ebay, options.query, options.max, options.postage, options.min_profit,
                    options.sold,
                )  # fmt: skip
            except FlipError as error:
                if not options.watch:
                    raise
                print(error, file=sys.stderr)  # A watch outlives one failed scan.
                deals = []
            fresh = [deal for deal in deals if deal[0].id not in seen]
            seen.update(item.id for item, _ in fresh)
            for item, verdict in fresh[: options.limit]:
                _show(item, verdict)
            print(f"\n{datetime.now():%H:%M} {len(fresh)} new on eBay.")
            if not options.watch:
                return
            await asyncio.sleep(options.watch * 60)
    finally:
        await ebay.close()


async def check(options: argparse.Namespace) -> None:
    resale = options.sold
    if resale is None:
        ebay = _ebay_from_environment()
        if ebay is None:
            sold = search_links(options.query)["eBay sold"]
            raise FlipError(f"Pass --sold with the usual sold price. Look it up here: {sold}")
        try:
            resale = resale_estimate(options.query, await ebay.search(options.query), options.new)
        finally:
            await ebay.close()
        if resale is None:
            raise FlipError("Too few similar listings to price this. Pass --sold instead.")
    item = Listing(options.query, options.price, new=options.new, text=options.text)
    _show(item, judge(item, resale, options.postage, options.min_profit))


def _positive(text: str) -> float:
    value = float(text)
    if not 0 < value < float("inf"):
        raise argparse.ArgumentTypeError("must be more than zero")
    return value


def _not_negative(text: str) -> float:
    return 0.0 if float(text) == 0 else _positive(text)


def main(arguments: list[str]) -> int:
    parser = argparse.ArgumentParser(prog="jarvis flip", description="Find things to resell.")
    commands = parser.add_subparsers(dest="command", required=True)
    shared = argparse.ArgumentParser(add_help=False)
    shared.add_argument("query", help='the exact item, such as "nintendo switch oled"')
    shared.add_argument("--sold", type=_positive, help="usual sold price, if you looked it up")
    shared.add_argument("--postage", type=_not_negative, default=10, help="your cost to ship it")
    shared.add_argument("--min-profit", type=_not_negative, default=20)
    scanning = commands.add_parser("scan", parents=[shared], help="scan eBay for deals")
    scanning.add_argument("--max", type=_positive, help="the most you would pay")
    scanning.add_argument("--limit", type=int, default=10, help="how many to show")
    scanning.add_argument("--watch", type=_positive, metavar="MINUTES", help="keep scanning")
    checking = commands.add_parser("check", parents=[shared], help="judge a listing from any site")
    checking.add_argument("--price", type=_positive, required=True)
    checking.add_argument("--text", default="", help="paste the description and seller messages")
    checking.add_argument("--new", action="store_true", help="the item is new, not used")
    options = parser.parse_args(arguments)
    try:
        asyncio.run({"scan": scan, "check": check}[options.command](options))
    except FlipError as error:
        print(error, file=sys.stderr)
        return 1
    return 0
