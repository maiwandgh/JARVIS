import httpx
import pytest

from jarvis import flip
from jarvis.flip import Ebay, FlipError, Listing, find_deals, judge, resale_estimate


def label(price, **extra):
    return judge(Listing("Switch OLED", price, **extra), 200, postage=10, min_profit=20).label


def test_profit_subtracts_fees_and_postage():
    verdict = judge(Listing("Switch OLED", 120), 200, postage=10, min_profit=20)
    assert verdict.label == "BUY"
    assert verdict.profit == pytest.approx(200 - 27.20 - 0.40 - 10 - 120)


@pytest.mark.parametrize(
    ("price", "extra", "expected"),
    [
        (150, {}, "SKIP"),
        (90, {}, "CHECK"),
        (40, {}, "AVOID"),
        (120, {"text": "Zelle only"}, "AVOID"),
        (120, {"text": "Cash only, no Zelle. Not a replica."}, "BUY"),
        (120, {"text": "WhatsApp me"}, "CHECK"),
        (120, {"feedback_score": 50, "feedback_percent": 80}, "CHECK"),
        (120, {"shipping_known": False}, "CHECK"),
    ],
)
def test_labels(price, extra, expected):
    assert label(price, **extra) == expected


def test_estimate_ignores_accessories_and_other_conditions():
    real = [Listing("Switch OLED console", 200) for _ in range(8)]
    noise = [
        *[Listing("Switch OLED box only", 15) for _ in range(20)],
        *[Listing("Switch OLED", 300, new=True) for _ in range(5)],
        *[Listing("Switch Lite", 90) for _ in range(20)],
    ]
    assert resale_estimate("switch oled", real + noise, new=False) == 200
    assert resale_estimate("switch oled", real + noise, new=True) is None


def ebay_with(market, newest):
    def item(number, price, title="Switch OLED"):
        return {
            "itemId": str(number),
            "title": title,
            "price": {"value": str(price), "currency": "USD"},
            "conditionId": "3000",
            "shippingOptions": [{"shippingCost": {"value": "0.00"}}],
            "seller": {"feedbackScore": 500, "feedbackPercentage": "99.5"},
            "itemWebUrl": f"https://www.ebay.com/itm/{number}?tracking=1",
        }

    def handler(request):
        if request.url.path.endswith("/token"):
            return httpx.Response(200, json={"access_token": "t"})
        assert request.headers["Authorization"] == "Bearer t"
        rows = newest if request.url.params.get("sort") else market
        return httpx.Response(200, json={"itemSummaries": [item(*row) for row in rows]})

    return Ebay("key", "secret", httpx.MockTransport(handler))


async def test_scan_ranks_good_deals_above_risky_ones():
    ebay = ebay_with(
        [(n, 200) for n in range(10)],
        [(1, 30), (2, 120), (3, 190), (4, 110, "Switch OLED\x1b[2J"), (5, 100, "OLED box only")],
    )
    deals = await find_deals(ebay, "switch oled", 150, postage=10, min_profit=20)
    assert [(item.id, verdict.label) for item, verdict in deals] == [
        ("4", "BUY"),
        ("2", "BUY"),
        ("1", "AVOID"),
    ]
    assert "\x1b" not in deals[0][0].title
    assert deals[0][0].url == "https://www.ebay.com/itm/4"


async def test_scan_will_not_guess_without_enough_data():
    with pytest.raises(FlipError, match="Too few"):
        await find_deals(ebay_with([(1, 200)], []), "switch oled", None, 10, 20)


async def test_refused_keys_are_explained():
    ebay = Ebay("key", "secret", httpx.MockTransport(lambda request: httpx.Response(401)))
    with pytest.raises(FlipError, match="Check your keys"):
        await ebay.search("switch oled")


def test_check_works_without_ebay_keys(monkeypatch, capsys):
    monkeypatch.delenv("EBAY_CLIENT_ID", raising=False)
    assert flip.main(["check", "switch oled", "--price", "120", "--sold", "200"]) == 0
    assert "BUY" in capsys.readouterr().out
    assert flip.main(["check", "switch oled", "--price", "120"]) == 1
    assert "LH_Sold=1" in capsys.readouterr().err
