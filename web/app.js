// The conversation: typing, asking Claude, and turning each reply into a card.
{
const str = (v, n) => typeof v === 'string' ? v.slice(0, n) : '';
const isHex = h => /^#[0-9a-f]{6}$/i.test(h);
const inkOn = bg => { const c = hex(bg); return c[0] * .299 + c[1] * .587 + c[2] * .114 > 140 ? '#15110f' : '#ffffff'; };
const wait = ms => new Promise(r => setTimeout(r, ms));
const use = name => window.claude?.use ? window.claude.use(name).catch(() => null) : Promise.resolve(null);
const icon = d => `<svg viewBox="0 0 24 24"><path d="${d}"/></svg>`;

/* ---------- what Claude is told ---------- */
const HOW = `You are the mind of a visual assistant. Every answer is a card: thousands of coloured particles form a picture above a big title, with any longer answer below. Do whatever the user asks: questions, advice, writing, maths, code, translation, plans, drawings, comparisons, games and tools. Be correct, direct and warm. Follow-ups refer to the earlier conversation; when asked to change something, send the whole thing again with the change.

Reply in exactly this form, no code fence around it:
{"title":"...","sub":"...","bg":"#rrggbb","accent":"#rrggbb","view":"object"}
===VIEW
{...data for that view...}
===TEXT
(Markdown, only when the request needs more than the title and sub)

title: the answer itself, at most 22 characters (a number, name, word or short phrase), or "" for a pure drawing. sub: one supporting line, at most 70 characters, or "". bg: a card colour that suits the subject: a pale tint, white or a deep dark. accent: stands out on bg. Keep the head on one line. For long writing, put ===TEXT before ===VIEW and keep the view small.

Views:
"object": the default, a 3D sculpture of the subject that turns in space. VIEW is {"parts":[...]}, 8 to 45 parts, biggest first. Units are free; y is up, +z faces the viewer. Every part has "shape", "at":[x,y,z] (its centre) and "color" (hex), and may have "color2" (top of a vertical gradient), "rot":[x,y,z] degrees, "copies":n with "axis":"x|y|z" (n copies turned evenly around the origin on that axis, for petals, legs, wheels, windows), "mirror":true (also on the other side, x to -x, for eyes, ears, arms), "glow":true (unlit: lamps, fire, stars, screens), "spin":[x,y,z] degrees a second about its own centre, "orbit": degrees a second around the y axis. Shapes:
 sphere r, or "size":[w,h,d] for an ellipsoid; box "size":[w,h,d]; cylinder r, h and optional r2 for the top; cone r, h; capsule r, h; torus r, tube (lies flat; rot [90,0,0] stands it up);
 lathe "profile":[[radius,y],...] bottom to top, for bottles, vases, towers, domes, bells, rockets; extrude "path":[[x,y],...] outline with "depth", for wings, fins, ears, stars, letters, leaves; tube "path":[[x,y,z],...] with r and optional r2 at the end, for tails, handles, stems, cables, horns.
 Aim for something a designer would be proud of: right proportions, an unmistakable silhouette, small telling details, 4 or more harmonious colours that stand out on bg, and motion where the real thing moves. Parts must touch or overlap where they join. Example of a windmill: {"parts":[{"shape":"lathe","profile":[[0.62,-1.2],[0.5,-0.2],[0.4,0.7]],"at":[0,0,0],"color":"#e9dcc6","color2":"#fff8ea"},{"shape":"cone","r":0.5,"h":0.5,"at":[0,0.95,0],"color":"#b5482f"},{"shape":"box","size":[0.1,1.5,0.03],"at":[0,0.7,0.6],"color":"#7a4a2b","spin":[0,0,40]},{"shape":"box","size":[1.5,0.1,0.03],"at":[0,0.7,0.6],"color":"#7a4a2b","spin":[0,0,40]},{"shape":"box","size":[0.26,0.45,0.05],"at":[0,-0.95,0.58],"color":"#6b3f24"}]}
"picture": a flat illustration, for faces, scenes, logos and maps an object cannot show. Instead of VIEW send ===SVG and one <svg viewBox="0 0 100 100">: 15 to 60 filled, shaded shapes filling the frame, no text, no <image>, no background, all readable on bg.
"app": something to use, whenever that serves better than words: games, calculators, converters, quizzes, flashcards, planners, trackers, editors, simulations, instruments. Instead of VIEW send ===APP and an HTML fragment with its own <style> and <script>. It must be complete, work at once and look like a shipped product. It runs in a sealed frame: no network, no external files, no storage, no alert or prompt. The page sets --bg, --ink, --accent and a system font, with a transparent body; use them. It must fit 300 to 700px wide, size its own height from content (never 100vh), work by touch as well as mouse and keyboard, have 44px targets and, for games, on-screen controls, a score and a restart.
"globe": {"places":[{"name":"","country":"","lat":0,"lng":0}],"route":true}, up to 12 places; route joins them in order.
"clock": {"place":"","zone":"IANA zone"}, the current time there; leave title "".
"plot": {"expr":"sin(x)*cos(y)"}, a 3D surface of x, y, r with + - * / ^ sin cos tan exp sqrt abs ln log.
"bars": {"items":[{"label":"up to 9 letters","value":0}]}, 2 to 6 numbers compared. "line": the same with 3 to 40 items, for change over time.
"timer": {"seconds":300}, a countdown that runs and beeps.

You cannot act outside this card (send, book, buy, or remind after it closes). Say so in a few words and give what helps, such as the finished draft. Never invent current facts.`;
const SEARCH = `\nIf a correct answer needs current facts (news, weather, prices, scores, schedules, recent releases, whether something is open) and you have no search in this turn, reply with only {"search":true}.`;

/* ---------- reading a reply, whole or half arrived ---------- */
function balanced(s, i) {
  let d = 0, q = false;
  for (let k = i; k < s.length; k++) { const c = s[k]; if (q) { if (c === '\\') k++; else if (c === '"') q = false; } else if (c === '"') q = true; else if (c === '{' || c === '[') d++; else if ((c === '}' || c === ']') && !--d) return k + 1; }
  return -1;
}
const json = s => { try { return JSON.parse(s); } catch { return null; } };
function parse(t) {
  const out = {head: {}, text: '', parts: []}, i = t.indexOf('{');
  const cut = [...t.matchAll(/^===\s*(VIEW|TEXT|APP|SVG)\s*$/gm)], first = cut[0]?.index ?? t.length;
  if (i >= 0 && i < first) {
    const e = balanced(t.slice(0, first), i), h = e > 0 && json(t.slice(i, e));
    if (h) { out.head = h; out.ready = true; if (!cut.length && t.slice(e).trim()) out.text = t.slice(e).trim(); }
    else { const m = t.match(/"title"\s*:\s*("(?:[^"\\]|\\.)*")/); if (m) out.head = {title: json(m[1])}; }
  } else if (!cut.length && t.trim() && !t.trim().startsWith('`')) out.text = t;
  cut.forEach((m, k) => {
    const body = t.slice(m.index + m[0].length, cut[k + 1]?.index).replace(/\n=+[A-Z]*$/, '').trim(), bare = body.replace(/^```\w*\n|\n?```$/g, '');
    if (m[1] === 'TEXT') out.text = body; else if (m[1] === 'APP') out.app = bare; else if (m[1] === 'SVG') out.svg = bare;
    else {
      const b = bare.indexOf('{'), e = b < 0 ? -1 : balanced(bare, b); out.view = e > 0 ? json(bare.slice(b, e)) : null;
      // Parts are used as they arrive, so the sculpture builds up while Claude is still writing.
      const p = bare.match(/"parts"\s*:\s*\[/);
      if (out.view?.parts) out.parts = out.view.parts;
      else if (p) for (let at = p.index + p[0].length; ;) { const s = bare.indexOf('{', at); if (s < 0) break; const e = balanced(bare, s); if (e < 0) break; const o = json(bare.slice(s, e)); if (o) out.parts.push(o); at = e; }
    }
  });
  return out;
}

/* ---------- Markdown, built as elements, never as HTML ---------- */
function md(src) {
  const root = document.createDocumentFragment(), L = src.replace(/\r/g, '').split('\n');
  const el = (t, text, to = root) => { const e = document.createElement(t); if (text != null) inline(text, e); to.append(e); return e; };
  function inline(s, to) {
    let at = 0;
    for (const m of s.matchAll(/`([^`]+)`|\*\*(.+?)\*\*|(?<![\w*])\*(?!\s)([^*]+?)\*(?!\w)|\[([^\]]+)\]\((https:\/\/[^\s)]+)\)/g)) {
      to.append(s.slice(at, m.index)); at = m.index + m[0].length;
      if (m[1]) { const c = document.createElement('code'); c.textContent = m[1]; to.append(c); }
      else if (m[4]) { const a = document.createElement('a'); a.href = m[5]; a.target = '_blank'; a.rel = 'noopener'; a.textContent = m[4]; to.append(a); }
      else { const b = document.createElement(m[2] ? 'strong' : 'em'); inline(m[2] || m[3], b); to.append(b); }
    }
    to.append(s.slice(at));
  }
  for (let i = 0; i < L.length; i++) {
    const l = L[i]; let m;
    if (!l.trim()) continue;
    if (/^\s*```/.test(l)) { const code = []; while (++i < L.length && !/^\s*```/.test(L[i])) code.push(L[i]); const c = document.createElement('code'); c.textContent = code.join('\n'); el('pre').append(c); }
    else if (m = l.match(/^#{1,6}\s+(.*)/)) el('h3', m[1]);
    else if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(l)) el('hr');
    else if (/^\s*>/.test(l)) { const q = [l]; while (/^\s*>/.test(L[i + 1] || '')) q.push(L[++i]); el('blockquote', q.map(x => x.replace(/^\s*>\s?/, '')).join(' ')); }
    else if (/^\s*\|.*\|/.test(l) && /^\s*\|[\s:|-]+\|?\s*$/.test(L[i + 1] || '')) {
      const box = el('div'); box.className = 'wide'; const t = el('table', null, box), row = (s, tag) => { const r = el('tr', null, t); s.trim().replace(/^\||\|$/g, '').split('|').forEach(c => el(tag, c.trim(), r)); };
      row(l, 'th'); i++; while (/^\s*\|/.test(L[i + 1] || '')) row(L[++i], 'td');
    } else if (m = l.match(/^(\s*)([-*•]|\d+[.)])\s+/)) {
      const stack = [];
      for (; i < L.length; i++) {
        const k = L[i].match(/^(\s*)([-*•]|\d+[.)])\s+(.*)/);
        if (!k) { if (/^\s+\S/.test(L[i]) && stack.length) { const last = stack.at(-1).e.lastChild; last.append(' '); inline(L[i].trim(), last); continue; } break; }
        const d = k[1].length, tag = /\d/.test(k[2]) ? 'ol' : 'ul'; while (stack.length > 1 && stack.at(-1).d > d) stack.pop();
        if (!stack.length || d > stack.at(-1).d + 1) { const e = el(tag, null, stack.at(-1)?.e.lastChild || root); if (tag === 'ol') e.start = parseInt(k[2]); stack.push({d, e}); }
        el('li', k[3], stack.at(-1).e);
      }
      i--;
    } else { const p = [l]; while (L[i + 1]?.trim() && !/^\s*([-*•]\s|\d+[.)]\s|#|>|```|\|)/.test(L[i + 1])) p.push(L[++i]); const e = el('p'); p.forEach((x, k) => { if (k) e.append(document.createElement('br')); inline(x, e); }); }
  }
  return root;
}
const plain = s => s.replace(/```[\s\S]*?```/g, ' ').replace(/[*_`#>|]/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/\s+/g, ' ').trim();

/* ---------- cards ---------- */
const feed = $('feed'), input = $('q'), mirror = $('mirror'), send = $('send'), chips = $('chips');
const cards = [], log = []; // log: {q, a, local, img}
let live = null, knownCount = 0, pin = null, picture = null, full = null;
const seen = new IntersectionObserver(es => { for (const e of es) { e.target.card.seen = e.isIntersecting; if (e.isIntersecting) e.target.card.wake(); } }, {rootMargin: '80px'});

class Card extends Field {
  constructor(scene, still) {
    const el = document.createElement('div'); el.className = 'card live' + (still ? ' still' : '');
    super(el, N, SPILL); this.el = el; el.card = this; this.seen = true; this.until = 0;
    el.insertAdjacentHTML('beforeend', '<div class="stage"><div class="text"><div class="title"></div><div class="sub"></div></div></div>');
    this.stage = el.querySelector('.stage'); feed.append(el); this.show(scene); cards.push(this); seen.observe(el);
    const s = this.stage, at = e => { const r = s.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }; let last = null;
    s.onpointerdown = e => { if (this.scene.turns) { last = at(e); this.held = true; s.setPointerCapture(e.pointerId); } };
    s.onpointermove = e => {
      const p = at(e); this.wake();
      if (last) { const g = this.G; g.vy = (p[0] - last[0]) * .009; g.yaw += g.vy; if (e.pointerType === 'mouse') g.pitch = clamp(g.pitch + (p[1] - last[1]) * .006, -1.3, 1.3); last = p; this.mouse = null; }
      else if (e.pointerType === 'mouse') this.mouse = p;
    };
    s.onpointerup = s.onpointercancel = () => { last = null; this.held = false; this.wake(); };
    s.onpointerleave = () => { this.mouse = null; this.wake(); };
  }
  wake(ms = 3500) { this.until = Math.max(this.until, performance.now() + ms); }
  fit() {
    const W = this.el.clientWidth || feed.clientWidth; let H = Math.round(Math.min(W * .79, innerHeight * .62));
    if (this.scene.bare) H = Math.min(H, Math.max(160, innerHeight - 400));
    if (this.scene.short) H = this.scene.title ? 104 : 72;
    else if (this === full) H = innerHeight - (this.text ? innerHeight * .4 : 70);
    if (this.W === W && this.H === H) return;
    this.size(W, H); this.stage.style.height = H + 'px'; this.el.style.setProperty('--h', H + 'px'); this.sizeTitle();
  }
  sizeTitle() { const n = this.scene.title.length, room = this.W - (this.scene.short ? 130 : 48), row = this.el.querySelector('.title>div:last-child'); if (row) row.style.fontSize = n * .56 * 46 > room ? clamp(room / (.56 * n), 17, 46) + 'px' : ''; }
  show(scene) {
    if (this.scene?.key === scene.key) return;
    const old = this.scene, el = this.el; this.scene = scene; this.G.S = old?.solid && scene.solid ? this.G.S : 0; if (!(old?.solid && scene.solid)) this.age = 0; else this.age = Math.min(this.age, 30);
    this.fit(); this.wake();
    el.classList.toggle('bare', !!scene.bare); this.stage.classList.toggle('turns', !!scene.turns);
    el.style.backgroundColor = scene.bare ? 'transparent' : scene.bg; el.style.color = scene.ink;
    if (this === cards.at(-1) || !cards.includes(this)) document.body.style.backgroundColor = `rgb(${mix([245, 245, 243], hex(scene.bg), scene.bare || hex(scene.bg)[0] < 40 ? 0 : .18).map(Math.round)})`;
    if (old?.title !== scene.title) {
      const box = el.querySelector('.title');
      for (const o of box.children) { o.className = 'out'; o.ariaHidden = 'true'; setTimeout(() => o.remove(), 420); }
      const row = document.createElement('div');
      [...scene.title].forEach((c, i) => { const s = document.createElement('span'); s.textContent = c; s.style.animationDelay = i * 28 + 'ms'; row.append(s); });
      box.append(row); this.sizeTitle();
    }
    el.querySelector('.title').style.display = scene.title ? '' : 'none';
    el.querySelector('.sub').textContent = scene.sub; this.shown = '';
    el.querySelectorAll('.tag').forEach(x => x.remove());
    for (const [x, y, text] of scene.tags || []) { const t = document.createElement('div'); t.className = 'tag'; t.style.left = x * 100 + '%'; t.style.top = y * 100 + '%'; t.textContent = text; this.stage.append(t); }
    if (scene.label) { this.stage.role = 'img'; this.stage.ariaLabel = scene.label; } else { this.stage.removeAttribute('role'); this.stage.removeAttribute('aria-label'); }
  }
  tick() { const now = this.scene.clock?.(); if (now && now !== this.shown) { if (this.shown) this.el.querySelector('.title>div:last-child').textContent = now; this.shown = now; } }
  part(name) { let p = this.el.querySelector(':scope>.' + name); if (!p) { p = document.createElement('div'); p.className = name; const next = {more: '.app,.from,.acts', app: '.from,.acts', from: '.acts'}[name]; this.el.insertBefore(p, next ? [...this.el.children].find(c => c.matches(next)) || null : null); } return p; }
  write(text) { if (text === this.text) return; this.text = text; if (!text) { this.el.querySelector(':scope>.more')?.remove(); return; } this.part('more').replaceChildren(md(text)); }
  sources(list) {
    this.el.querySelector(':scope>.from')?.remove(); list = (list || []).filter(s => /^https:\/\//.test(s.url)).slice(0, 5); if (!list.length) return;
    const f = this.part('from'); for (const s of list) { const a = document.createElement('a'); a.href = s.url; a.target = '_blank'; a.rel = 'noopener'; a.textContent = s.title || s.url; f.append(a); }
  }
  app(html, head) { // generated code runs sealed: no origin, no network, no access to this page
    this.el.querySelector(':scope>.app')?.remove(); if (!html) return;
    const box = this.part('app'), f = document.createElement('iframe'), bg = isHex(head.bg) ? head.bg : '#ffffff'; f.title = str(head.title, 60) || 'App'; f.setAttribute('sandbox', 'allow-scripts');
    f.srcdoc = `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none';script-src 'unsafe-inline';style-src 'unsafe-inline';img-src data: blob:;media-src data: blob:;font-src data:"><style>:root{--bg:${bg};--ink:${inkOn(bg)};--accent:${isHex(head.accent) ? head.accent : '#f02d0a'}}*{box-sizing:border-box}html{overflow-x:hidden}body{margin:0;padding:8px;color:var(--ink);background:transparent;font:16px/1.5 -apple-system,Inter,system-ui,"Segoe UI",Roboto,sans-serif}button,input,select,textarea{font:inherit}</style><script>onerror=(m,u,l)=>{parent.postMessage({bug:String(m)+' (line '+l+')'},'*')};addEventListener('unhandledrejection',e=>parent.postMessage({bug:String(e.reason)},'*'));addEventListener('load',()=>{const s=()=>parent.postMessage({h:Math.ceil(document.body.getBoundingClientRect().height)},'*');new ResizeObserver(s).observe(document.body);s()})<\/script></head><body>${html}</body></html>`;
    box.append(f); this.frame = f;
  }
  acts() {
    this.el.querySelector(':scope>.acts')?.remove(); const box = this.part('acts'), e = this.entry;
    const add = (name, d, fn) => { const b = document.createElement('button'); b.type = 'button'; b.title = b.ariaLabel = name; b.innerHTML = icon(d); b.onclick = () => fn(b); box.append(b); };
    const all = [this.scene.title, this.scene.sub, this.text].filter(Boolean).join('\n\n'), code = this.code;
    if (all || code) add(code ? 'Copy code' : 'Copy', 'M9 9h11v11H9zM15 9V4H4v11h5', async b => { try { await navigator.clipboard.writeText(code || all); b.classList.add('on'); setTimeout(() => b.classList.remove('on'), 1200); } catch { b.title = 'Copying is blocked here'; } });
    if (tts && all) add('Read aloud', 'M5 9v6h4l5 4V5L9 9zM17 9a4 4 0 0 1 0 6', b => say(all, b));
    if (e && !e.local) add('Try again', 'M20 11a8 8 0 1 0-2 6M20 5v6h-6', () => { if (!busy) ask(e, this); });
    add('Full screen', 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5', () => expand(this));
  }
}
function expand(card) {
  const c = full || card; full = full ? null : card; c.el.classList.toggle('full', !!full); document.body.style.overflow = full ? 'hidden' : '';
  c.fit(); c.wake(); c.age = 0; if (c.frame) c.frame.style.height = (full ? Math.max(c.tall || 320, innerHeight - c.H - 80) : Math.min(c.tall || 320, 1600)) + 'px';
}
addEventListener('keydown', e => { if (e.key === 'Escape' && full) expand(); });
addEventListener('message', e => {
  const c = cards.find(c => c.frame && c.frame.contentWindow === e.source); if (!c || !e.data) return;
  if (Number.isFinite(e.data.h)) { c.tall = clamp(e.data.h, 60, 1600); c.frame.style.height = Math.max(c.tall, c === full ? innerHeight - c.H - 80 : 0) + 'px'; }
  if (typeof e.data.bug === 'string' && !c.bug) {
    c.bug = e.data.bug.slice(0, 300); const b = document.createElement('div'); b.className = 'broke'; b.append('Something in this app broke.');
    const f = document.createElement('button'); f.type = 'button'; f.textContent = 'Fix it'; f.onclick = () => { if (busy) return; if (full) expand(); input.value = 'Fix the app, it failed with: ' + c.bug; submit(); }; b.append(f); c.part('app').append(b);
  }
});

/* ---------- from reply to scene ---------- */
let made = 0;
async function build(r, final) {
  const o = r.head, v = r.view || {}, bg = isHex(o.bg) ? o.bg : '#ffffff', ink = inkOn(bg), accent = hex(isHex(o.accent) ? o.accent : '#f02d0a');
  const base = {key: 'ask' + ++made, bg, ink, title: str(o.title, 40), sub: str(o.sub, 140)}, bare = !base.title && !base.sub;
  const over = s => ({...s, key: base.key, title: base.title || s.title, sub: base.sub || s.sub});
  const place = p => ({name: str(p?.name, 30), country: str(p?.country, 30), lat: clamp(+p?.lat || 0, -90, 90), lng: clamp(+p?.lng || 0, -180, 180)});
  const items = n => (v.items || []).slice(0, n).map(d => ({label: str(String(d?.label ?? ''), 12), value: +d?.value || 0}));
  const orb = {...base, moving: true, fill: orbFill(hex(ink)), layout: small};
  try {
    if (r.app || o.view === 'app') return {...base, short: true, moving: true, fill: orbFill(accent), layout: g => { g.R = 34; g.cx = g.W - 56; g.cy = g.H / 2; }};
    if (r.parts.length) { const s = object(r.parts); if (s) return {...base, ...s, solid: true, label: base.title || '3D object'}; }
    if (o.view === 'globe' && v.places?.length) return over(globe(v.places.map(place), v.route ?? v.places.length === 2));
    if (o.view === 'clock' && v.zone) { const s = clock({name: str(v.place, 30), zone: v.zone}); return {...s, key: base.key}; }
    if (o.view === 'plot') { const f = compile(str(v.expr, 200)); if (f) return {...over(plot(f, v.expr)), centre: bare}; }
    if (o.view === 'timer' && v.seconds > 0) return {...base, ...timer(Math.min(86400, +v.seconds))};
    if (o.view === 'bars') { const it = items(6); if (it.length) return {...base, ...bars(it, accent, mix(hex(ink), hex(bg), .45))}; }
    if (o.view === 'line') { const it = items(40); if (it.length > 1) return {...base, ...line(it, accent, hex(bg))}; }
    if (r.svg && final) return {...base, label: base.title || 'Picture', centre: bare, moving: true, turns: true, fill: pictureFill(await svgPoints(str(r.svg, 90000)), bare ? 2.9 : 2.15)};
  } catch {}
  return orb;
}
async function render(card, raw, sources) {
  const r = parse(raw); card.code = r.app || ''; card.bug = '';
  card.show(await build(r, true)); card.write(r.text); card.app(r.app, r.head); card.sources(sources); card.acts(); card.wake(5000);
  return r;
}

/* ---------- asking ---------- */
let busy = null, tts = null, speaking = null;
const NOW = /\b(today|tonight|tomorrow|yesterday|latest|news|weather|forecast|temperature|price|prices|stock|stocks|score|scores|who won|winning|standings|this (week|month|year)|right now|currently|current|recent|near me|open now|release date|20[2-9]\d|exchange rate|bitcoin|traffic|showtimes|election)\b/i;
function messages(upto) {
  const past = log.slice(Math.max(0, upto - 10), upto + 1), out = [];
  past.forEach((e, i) => {
    out.push({role: 'user', content: e.q + (e.img ? '\n[a photo was attached]' : '')});
    if (i === past.length - 1) return;
    // Only the newest reply keeps its full picture or code, so changes to it are possible.
    const old = e.a || 'No answer.'; out.push({role: 'assistant', content: i === past.length - 2 ? old.slice(0, 60000) : old.replace(/^===\s*(VIEW|APP|SVG)\s*$[\s\S]*?(?=^===\s*TEXT|$(?![\s\S]))/gm, '').slice(0, 4000)});
  });
  return out;
}
async function ask(entry, card) {
  const stop = new AbortController(), me = busy = {stop}, alive = () => busy === me;
  const status = s => { $('status').textContent = s; }; status('Thinking'); controls(); avatar.G.busy = true;
  const bubble = card.el.previousElementSibling; pin = {to: bubble, end: Infinity};
  card.el.querySelectorAll(':scope>.acts,:scope>.from,:scope>.broke').forEach(x => x.remove()); card.bug = '';
  let raw = '', sources = [];
  try {
    const sample = await use('sample'); if (!sample) throw {code: 'absent'};
    const can = await Promise.resolve(sample.limits?.()).catch(() => null) || {};
    const msgs = messages(log.indexOf(entry)), img = [...log.slice(Math.max(0, log.indexOf(entry) - 3), log.indexOf(entry) + 1)].reverse().find(e => e.blob)?.blob;
    const now = new Date(), zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    let search = !!can.webSearch && NOW.test(entry.q);
    const call = async () => {
      let shownParts = 0, title = null, timerId = 0, head = '', done = false, work = Promise.resolve();
      const look = async () => {
        timerId = 0; if (done || !alive()) return;
        const r = parse(raw), h = r.head; if (h.search) return;
        const sig = JSON.stringify(h) + !!r.view;
        if (r.ready && (sig !== head && !(h.view === 'object' && shownParts) || r.parts.length > shownParts)) { head = sig; shownParts = r.parts.length; const s = await build(r, false); if (!done) card.show(r.parts.length || r.view || h.view === 'app' ? s : {...card.scene, key: s.key, bg: s.bg, ink: s.ink, title: s.title, sub: s.sub, centre: false}); }
        else if (!r.ready && h.title && title === null) { title = h.title; card.show({...card.scene, key: 'early' + ++made, title: str(title, 40), sub: ''}); }
        if (r.text) card.write(r.text);
        status(r.app ? `Building, ${r.app.split('\n').length} lines` : r.text ? 'Writing' : r.parts.length || r.svg ? 'Shaping' : 'Thinking');
      };
      const first = `${HOW}${can.webSearch && !search ? SEARCH : ''}\n\nNow: ${now.toString()} (${zone}).\n\nUser: `;
      for (let go = 0; go < 4; go++) { // long answers continue where they stopped
        const from = raw, turns = msgs.map((m, i) => i ? m : {...m, content: first + m.content});
        if (from) turns.push({role: 'assistant', content: from}, {role: 'user', content: 'Your reply was cut off. Continue from the exact character where it stopped. Repeat nothing and add no comment.'});
        const res = await sample(turns, {cache: false, signal: stop.signal, ...(search && {webSearch: true}), ...(img && can.images && {images: [img]}), onText({text}) { if (/^Thinking/.test(text) && text.length < 14) return; raw = from + text; timerId ||= setTimeout(() => { work = look(); }, 160); }});
        raw = from + res.text; sources.push(...res.sources || []); if (!res.truncated) break;
      }
      clearTimeout(timerId); done = true; await work;
    };
    await call();
    if (parse(raw).head.search && can.webSearch) { raw = ''; search = true; status('Searching'); await call(); }
    if (!alive()) return;
    if (!raw.trim()) throw {code: 'empty'};
    entry.a = raw; entry.src = sources; const r = await render(card, raw, sources);
    if (entry.spoken) say([r.head.title, r.head.sub, r.text].filter(Boolean).join('. '));
  } catch (e) {
    if (e?.code === 'empty') raw = '';
    const r = parse(raw), stopped = stop.signal.aborted;
    const why = {absent: ['Claude is not here', 'Open this page on claude.ai to ask anything'], not_granted: ['Claude is off', 'Allow this page to use Claude, then try again'], rate_limited: ['Too many at once', 'Wait a little, then try again']}[e?.code] || (stopped ? ['Stopped', 'Ask again whenever you like'] : ['That did not work', 'Try again in a moment']);
    if (r.text || r.parts.length) { entry.a = raw.replace(/^===\s*APP[\s\S]*/m, ''); await render(card, entry.a, sources); card.sources([]); card.el.querySelector('.sub').textContent = stopped ? 'Stopped early' : 'Cut short: ' + why[1]; }
    else { entry.a = entry.a || ''; card.write(''); card.app(''); card.show({...THINKING, key: 'sorry' + ++made, centre: false, layout: small, title: why[0], sub: why[1]}); card.acts(); }
  }
  if (!alive()) return;
  busy = null; avatar.G.busy = false; status(''); if (pin) pin.end = performance.now() + 700; controls(); save();
}
function say(text, b) {
  if (!tts) return; if (speaking) { const same = speaking === b; tts.stop(); speaking = null; if (same) return; }
  speaking = b || true; b?.classList.add('on'); const end = () => { b?.classList.remove('on'); if (speaking === (b || true)) speaking = null; };
  tts.speak(plain(text).slice(0, 1900)).then(end, end);
}

/* ---------- typing ---------- */
const avatar = new Field($('orb'), 900, 0);
avatar.scene = {fill: orbFill([30, 30, 30])}; avatar.size(44, 44); avatar.from(22, 22, 20, [30, 30, 30]);
const controls = () => { const has = input.value.trim() || picture; send.disabled = !has && !busy; send.classList.toggle('stop', !!busy); send.ariaLabel = busy ? 'Stop' : 'Send'; $('new').hidden = !log.length; };
function update() {
  const raw = input.value, {scene, known} = picture ? {scene: picture.scene, known: raw ? [[0, raw.length]] : []} : read(raw);
  known.sort((a, b) => a[0] - b[0]); mirror.textContent = ''; let at = 0, word = null;
  for (const [a, b] of known) { // words that were understood turn dark
    if (b <= at) continue;
    mirror.append(raw.slice(at, Math.max(a, at))); word = document.createElement('b'); word.textContent = raw.slice(Math.max(a, at), b); mirror.append(word); at = b;
  }
  mirror.append(raw.slice(at) + (raw.endsWith('\n') ? ' ' : '')); controls();
  chips.hidden = log.length > 0 || !!raw || !!picture;
  if (!scene) {
    if (!log.length) { if (!live) live = new Card(IDLE); live.show(IDLE); }
    else if (live) { drop(live); live = null; $('think').hidden = false; }
  } else {
    if (!live) { live = new Card(scene); $('think').hidden = !busy; if (!busy) pin = {end: performance.now() + 900}; live.from(40, live.H - 20, 40, hex(scene.ink)); } else live.show(scene);
    if (known.length > knownCount && word && !calm && !picture) {
      const w = word.getBoundingClientRect(), c = live.el.getBoundingClientRect();
      live.from(clamp(w.left + w.width / 2 - c.left, 20, live.W - 60), Math.min(w.top + 14 - c.top, live.H + SPILL - 24), 24, [150, 45, 130], 900);
    }
  }
  knownCount = known.length;
}
function drop(card) { seen.unobserve(card.el); card.el.remove(); const i = cards.indexOf(card); if (i >= 0) cards.splice(i, 1); }
function bubble(entry, before) {
  const b = document.createElement('div'); b.className = 'bubble'; if (entry.img) { const i = new Image(); i.src = entry.img; i.alt = 'Your photo'; b.append(i); }
  b.append(entry.q); feed.insertBefore(b, before); return b;
}
function submit(spoken) {
  const q = input.value.trim() || (picture ? 'What is in this photo?' : ''); if (!q || busy) return;
  const got = picture ? {scene: picture.scene} : read(q), own = !picture && covers(q, got);
  const entry = {q, spoken, ...(picture && {img: picture.url, blob: picture.blob})};
  if (!got.scene) { if (live) live.show(THINKING); else { live = new Card(THINKING); live.from(40, live.H, 40, [30, 30, 30]); } }
  const card = live; card.entry = entry; live = null; bubble(entry, card.el); card.el.classList.remove('live'); log.push(entry);
  while (cards.length > 30) { const c = cards[0]; c.el.previousElementSibling?.remove(); drop(c); }
  picture = null; $('shot').hidden = true; input.value = ''; $('think').hidden = false; avatar.from(22, 22, 40, [30, 30, 30]); update();
  if (own) { const s = got.scene; entry.local = true; entry.a = JSON.stringify({title: s.title, sub: s.sub, note: s.label || ''}); card.acts(); pin = {end: performance.now() + 900}; if (spoken) say(s.title + '. ' + s.sub); save(); }
  else ask(entry, card);
}

/* ---------- photos ---------- */
async function take(file) {
  if (!file?.type.startsWith('image/')) return;
  try {
    const im = new Image(), u = URL.createObjectURL(file); im.src = u; await im.decode();
    const k = Math.min(1, 1280 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.max(1, im.width * k); c.height = Math.max(1, im.height * k);
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
    const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', .88)), url = c.toDataURL('image/jpeg', .5);
    picture = {scene: photo(c), blob, url}; $('shot').hidden = false; $('shot').querySelector('img').src = url; input.placeholder = 'ask about this photo'; update(); input.focus();
  } catch { $('think').hidden = false; $('status').textContent = 'That image could not be opened. Try a JPEG or PNG.'; }
}
$('add').onclick = () => $('file').click();
$('file').onchange = e => { take(e.target.files[0]); e.target.value = ''; };
$('unshot').onclick = () => { picture = null; $('shot').hidden = true; input.placeholder = 'ask anything'; update(); };
addEventListener('paste', e => { const f = [...e.clipboardData?.files || []].find(f => f.type.startsWith('image/')); if (f) { e.preventDefault(); take(f); } });
addEventListener('dragover', e => { e.preventDefault(); $('form').classList.add('drop'); });
addEventListener('dragleave', e => { if (!e.relatedTarget) $('form').classList.remove('drop'); });
addEventListener('drop', e => { e.preventDefault(); $('form').classList.remove('drop'); take(e.dataTransfer.files[0]); });

/* ---------- voice ---------- */
use('tts').then(t => { tts = t; if (t) for (const c of cards) if (c.entry && c.el.querySelector('.acts')) c.acts(); });
use('dictation').then(d => {
  if (!d) return; const mic = $('mic'); mic.hidden = false; let on = false, heard = '', quiet = 0;
  const end = () => { clearTimeout(quiet); on = false; mic.classList.remove('on'); mic.ariaLabel = 'Speak'; };
  const finish = async () => { clearTimeout(quiet); await d.stop().catch(() => {}); end(); if (input.value.trim()) submit(true); };
  const put = t => { run++; input.value = t; update(); clearTimeout(quiet); };
  d.onPartial(({text}) => on && put((heard + ' ' + text).trim()));
  d.onFinal(({text}) => { if (!on) return; heard = (heard + ' ' + text).trim(); put(heard); quiet = setTimeout(finish, 1100); });
  d.onState(({state}) => { if (state === 'idle' && on) { end(); } });
  mic.onclick = () => {
    if (on) return finish();
    heard = input.value.trim(); on = true; mic.classList.add('on'); mic.ariaLabel = 'Stop listening'; tts?.stop?.(); speaking = null;
    d.start().catch(e => { end(); if (e?.code === 'not_granted') mic.hidden = true; });
  };
});

/* ---------- keeping the chat on this device ---------- */
const KEY = 'living-chat', OLD = 'living-chat-before';
const store = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch {} };
const load = k => { try { return json(localStorage.getItem(k)) || []; } catch { return []; } };
const save = () => store(KEY, JSON.stringify(log.filter(e => e.a).slice(-16).map(({q, a, local, src}) => ({q, a, local, src}))));
async function restore(list) {
  for (const e of list) {
    if (typeof e?.q !== 'string' || typeof e.a !== 'string') continue;
    const scene = e.local && read(e.q).scene; if (live) { drop(live); live = null; }
    const card = new Card(scene || {...THINKING, key: 'old' + ++made}, true); card.entry = e; card.el.classList.remove('live'); bubble(e, card.el); log.push(e);
    if (scene) card.acts(); else await render(card, e.a, e.src); card.settle(); card.paint();
  }
  $('think').hidden = !log.length; update(); if (log.length) pin = {end: performance.now() + 500};
}
$('new').onclick = () => {
  busy?.stop.abort(); busy = null; avatar.G.busy = false; $('status').textContent = ''; save(); const was = log.filter(e => e.a).length; try { if (was) store(OLD, localStorage.getItem(KEY)); } catch {} store(KEY, null); run++;
  for (const c of [...cards]) drop(c); feed.textContent = ''; log.length = 0; live = null; pin = null; $('think').hidden = true; input.value = ''; offer(was > 0); update(); live.from(live.W / 2, live.H / 2, live.W * .3, [20, 20, 20]); scrollTo(0, 0);
};

/* ---------- demo and suggestions ---------- */
const DEMO = ['how far is tokyo from paris', 'what time is it in tokyo', '$184 dinner, 4 people, 20% tip', 'plot sin(x) * cos(y)', 'draw a fox', 'sunset orange, but darker'];
let run = 0;
async function type(list, hold = 1500) {
  const me = ++run;
  for (const q of list) {
    input.value = ''; update();
    for (const c of q) { await wait(c === ' ' ? 110 : 55); if (me !== run) return; input.value += c; update(); }
    await wait(hold); if (me !== run) return; submit(); await wait(900); if (me !== run) return;
  }
}
function offer(back) {
  chips.textContent = '';
  const add = (t, f) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.onclick = f; chips.append(b); };
  add(DEMO[0], () => type([DEMO[0]])); add('build a snake game', () => type(['build a snake game'], 500)); add('draw a windmill', () => type(['draw a windmill'], 500));
  add(DEMO[2], () => type([DEMO[2]])); add('why is the sky blue', () => type(['why is the sky blue'], 500)); add('play demo', () => type(DEMO));
  if (back) add('last chat', () => { const l = load(OLD); store(OLD, null); restore(l).then(save); });
}

input.addEventListener('input', () => { run++; update(); });
input.addEventListener('keydown', e => {
  if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); run++; submit(); }
  if (e.key === 'ArrowUp' && !input.value && log.length) { e.preventDefault(); run++; input.value = log.at(-1).q; update(); }
});
$('form').addEventListener('submit', e => { e.preventDefault(); run++; if (busy) busy.stop.abort(); else submit(); });
for (const t of ['wheel', 'touchmove']) addEventListener(t, () => { pin = null; }, {passive: true});
addEventListener('resize', () => { for (const c of cards) { c.fit(); c.wake(); } });

const draft = window.claude?.hot; draft?.snapshot?.(() => ({draft: input.value})); draft?.ready?.(d => { if (d?.draft && !input.value) { input.value = d.draft; update(); } });
offer(load(OLD).length > 0);
const kept = load(KEY);
if (kept.length) restore(kept); else { live = new Card(IDLE); live.from(live.W / 2, live.H / 2, live.W * .3, [20, 20, 20]); update(); }

let prev = performance.now(), debt = 0;
function frame(now) {
  debt = Math.min(3, debt + (now - prev) * .06); prev = now; const n = Math.floor(debt); debt -= n;
  if (n) {
    for (const c of cards) {
      c.tick(); if (!c.seen || full && c !== full || c !== live && !c.scene.moving && now > c.until) continue;
      for (let i = 0; i < n; i++) c.step(); c.paint();
    }
    if (!$('think').hidden) { for (let i = 0; i < n; i++) avatar.step(); avatar.paint(); }
  }
  if (pin) {
    const end = document.documentElement.scrollHeight - innerHeight, top = pin.to ? pin.to.getBoundingClientRect().top + scrollY - 12 : end;
    const want = Math.min(end, top); if (Math.abs(want - scrollY) > 1) scrollTo(0, scrollY + (want - scrollY) * (calm ? 1 : .25) + Math.sign(want - scrollY));
    if (now > pin.end) pin = null;
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
}
