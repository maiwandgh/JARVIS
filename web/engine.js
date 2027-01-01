// The particle engine: what can be drawn, and how it moves.
// A scene's fill(g, put) gives every particle a target: put(i, x, y, z, size, r, g, b), in CSS pixels.
const $ = id => document.getElementById(id);
const N = 16000, TAU = Math.PI * 2, RAD = Math.PI / 180, SPILL = 100;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const RED = [240, 45, 10];
// Fixed per-particle randomness, so scattered things do not flicker.
const rnd = Float32Array.from({length: N * 2}, () => Math.random());

/* ---------- knowledge ---------- */
const land = atob(LAND);
const isLand = (lat, lng) => {
  const i = clamp(Math.floor(90 - lat), 0, 179) * 360 + clamp(Math.floor(lng + 180), 0, 359);
  return land.charCodeAt(i >> 3) >> (i & 7) & 1;
};
const LANDPTS = [];
for (let i = 0, M = 20000; i < M; i++) {
  const s = 1 - 2 * (i + .5) / M, lng = (i * 137.50776) % 360 - 180;
  if (isLand(Math.asin(s) / RAD, lng)) LANDPTS.push([s, Math.sqrt(1 - s * s), lng * RAD]);
}
const cities = new Map();
for (const row of (CITIES + '\nReykjavik|Iceland|64.1|-21.9|Atlantic/Reykjavik').split('\n')) {
  const [name, country, lat, lng, z] = row.split('|');
  cities.set(name.toLowerCase().replace(/[.,]/g, ''), {name, country, lat: +lat, lng: +lng, zone: ZONES[z] || z});
}
for (const [a, b] of [['nyc', 'new york'], ['la', 'los angeles'], ['sf', 'san francisco'], ['dc', 'washington dc'], ['washington', 'washington dc']])
  if (cities.has(b)) cities.set(a, cities.get(b));
const STOP = new Set('a an and are at but by far for from how in is it me of on or the to what time with'.split(' '));

const DRAW = {};
('fox🦊 cat🐱 dog🐶 lion🦁 tiger🐯 bear🐻 panda🐼 koala🐨 pig🐷 cow🐮 frog🐸 monkey🐵 chicken🐔 penguin🐧 bird🐦 owl🦉 eagle🦅 duck🦆 wolf🐺 horse🐴 unicorn🦄 bee🐝 butterfly🦋 snail🐌 ladybug🐞 turtle🐢 snake🐍 dinosaur🦖 octopus🐙 crab🦀 fish🐠 whale🐳 dolphin🐬 shark🦈 rabbit🐰 mouse🐭 elephant🐘 giraffe🦒 camel🐫 goat🐐 sheep🐑 dragon🐲 flower🌸 rose🌹 sunflower🌻 tree🌳 cactus🌵 mushroom🍄 leaf🍁 moon🌕 star⭐ sun🌞 cloud☁️ rainbow🌈 fire🔥 snowman⛄ apple🍎 banana🍌 strawberry🍓 watermelon🍉 lemon🍋 avocado🥑 pizza🍕 burger🍔 donut🍩 cake🍰 coffee☕ heart❤️ robot🤖 ghost👻 alien👽 skull💀 pumpkin🎃 car🚗 rocket🚀 plane✈️ boat⛵ bike🚲 house🏠 castle🏰 guitar🎸 football🏈 basketball🏀 crown👑 diamond💎 gift🎁')
  .split(' ').forEach(w => { const m = w.match(/^([a-z]+)(.+)$/u); DRAW[m[1]] = m[2]; });

// Any other common word brings up an emoji while it is typed.
const WORD = {};
for (const row of WORDS.split('\n')) { const [e, ...w] = row.split(' '); for (const x of w) WORD[x] ||= e; }
Object.assign(WORD, DRAW, {rain: '🌧️', raining: '🌧️', snow: '❄️', ocean: '🌊', sea: '🌊', wave: '🌊', sky: '⛅', weather: '⛅', space: '🪐', planet: '🪐', planets: '🪐', money: '💰', salary: '💰', budget: '💰', computer: '💻', laptop: '💻', email: '✉️', letter: '✉️', recipe: '🍳', cook: '🍳', cooking: '🍳', dinner: '🍽️', lunch: '🥪', game: '🎮', games: '🎮', music: '🎵', song: '🎵', trip: '🧳', flight: '✈️', flights: '✈️', workout: '🏋️', gym: '🏋️', birthday: '🎂', wedding: '💒', movie: '🎬', movies: '🎬', book: '📚', books: '📚', math: '🧮', maths: '🧮', landlord: '🏠', apartment: '🏢', school: '🏫', exam: '📝', quiz: '📝', sleep: '😴', dentist: '🦷', doctor: '🩺', lion: '🦁', dragon: '🐲', volcano: '🌋', earthquake: '🏚️', joke: '😂', poem: '🪶', garden: '🪴', plant: '🪴', plants: '🪴'});
const COLOURS = {'sunset orange': '#ff6433', sunset: '#ff6433', 'ocean blue': '#0a6fb8', ocean: '#0a6fb8', 'midnight blue': '#191970', 'forest green': '#228b22', 'sky blue': '#87ceeb', 'blood orange': '#d1380c', mint: '#a8e6cf', lilac: '#c8a2c8', mustard: '#e1ad01', burgundy: '#800020', peach: '#ffcba4', rose: '#ff007f', emerald: '#50c878'};
const probe = document.createElement('canvas').getContext('2d');
function namedColour(s) {
  s = s.trim();
  if (COLOURS[s]) return COLOURS[s];
  const j = s.replace(/\s+/g, '');
  if (!/^(#[0-9a-f]{3}|#[0-9a-f]{6}|[a-z]{3,})$/.test(j) || /^(inherit|initial|unset|revert|transparent|currentcolor)/.test(j) || !CSS.supports('color', j)) return null;
  probe.fillStyle = '#000'; probe.fillStyle = j;
  return /^#/.test(probe.fillStyle) ? probe.fillStyle : null;
}
function shade(h, d) { // move HSL lightness
  const [r, g, b] = hex(h).map(v => v / 255), M = Math.max(r, g, b), m = Math.min(r, g, b), c = M - m, l = (M + m) / 2;
  const s = c ? c / (1 - Math.abs(2 * l - 1)) : 0;
  const H = !c ? 0 : M === r ? ((g - b) / c + 6) % 6 : M === g ? (b - r) / c + 2 : (r - g) / c + 4;
  const L = clamp(l + d, .04, .96), a = s * Math.min(L, 1 - L);
  const f = n => { const k = (n + H * 2) % 12; return Math.round(255 * (L - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0'); };
  return '#' + f(0) + f(8) + f(4);
}

/* ---------- maths: a small parser, no eval ---------- */
function compile(src) {
  const FN = {sin: Math.sin, cos: Math.cos, tan: Math.tan, exp: Math.exp, sqrt: Math.sqrt, abs: Math.abs, ln: Math.log, log: Math.log10};
  const toks = []; let rest = src.replace(/\s+/g, '').replace(/^(z|y|f\(x(,y)?\))=/, '').replace(/\*\*/g, '^').replace(/×/g, '*');
  while (rest) {
    const m = rest.match(/^(\d*\.\d+|\d+|sqrt|sin|cos|tan|exp|abs|log|ln|pi|[xyre]|[-+*\/^()])/);
    if (!m) return null;
    toks.push(m[0]); rest = rest.slice(m[0].length);
  }
  for (let open = toks.filter(t => t === '(').length - toks.filter(t => t === ')').length; open > 0; open--) toks.push(')');
  let p = 0; const bad = () => { throw 0; };
  const sum = () => { let a = prod(); while (toks[p] === '+' || toks[p] === '-') { const o = toks[p++], l = a, r = prod(); a = o === '+' ? (x, y) => l(x, y) + r(x, y) : (x, y) => l(x, y) - r(x, y); } return a; };
  const prod = () => { let a = neg(); while (toks[p] && !'+-)^'.includes(toks[p])) { const o = '*/'.includes(toks[p]) ? toks[p++] : '*', l = a, r = neg(); a = o === '*' ? (x, y) => l(x, y) * r(x, y) : (x, y) => l(x, y) / r(x, y); } return a; };
  const neg = () => { if (toks[p] === '-') { p++; const a = neg(); return (x, y) => -a(x, y); } return pow(); };
  const pow = () => { const a = atom(); if (toks[p] !== '^') return a; p++; const b = neg(); return (x, y) => Math.pow(a(x, y), b(x, y)); };
  const atom = () => {
    const t = toks[p++];
    if (t === '(') { const a = sum(); if (toks[p++] !== ')') bad(); return a; }
    if (FN[t]) { if (toks[p++] !== '(') bad(); const a = sum(), f = FN[t]; if (toks[p++] !== ')') bad(); return (x, y) => f(a(x, y)); }
    if (t === 'x') return x => x;
    if (t === 'y') return (x, y) => y;
    if (t === 'r') return Math.hypot;
    if (t === 'pi') return () => Math.PI;
    if (t === 'e') return () => Math.E;
    if (/^[\d.]/.test(t || '')) return () => +t;
    bad();
  };
  try { const f = sum(); return p === toks.length ? f : null; } catch { return null; }
}

/* ---------- flat scenes ---------- */
const orbFill = ink => (g, put, n = N) => {
  const rows = Math.round(Math.sqrt(n / 1.6)), cols = Math.floor(n / rows), T = g.t * (g.busy ? 1.5 : .5), size = clamp(g.R / Math.sqrt(n) * 1.15, .8, 2.4);
  for (let i = 0; i < n; i++) {
    const a = (Math.floor(i / cols) + .5) / rows * Math.PI, b = i % cols / cols * TAU;
    const x = Math.sin(a) * Math.cos(b), y = Math.cos(a), z = Math.sin(a) * Math.sin(b);
    const w = 1 + .07 * Math.sin(4.6 * x + T * 2 + y) + .06 * Math.sin(4.2 * y - T * 1.6 + 2 * z) + .06 * Math.sin(5 * z + T * 2.3 - 2 * x);
    const Y = T * .5 + g.yaw, X = x * Math.cos(Y) + z * Math.sin(Y), Z = z * Math.cos(Y) - x * Math.sin(Y), c = .94, s = .34;
    const d = Z * c + y * s, r = g.R * .92 * w;
    put(i, g.cx + X * r, g.cy + (y * c - Z * s) * r, d * r, d < -.1 ? 0 : size * (.65 + d * .6), ink[0], ink[1], ink[2]);
  }
};
const IDLE = {key: 'idle', bare: true, bg: '#f5f5f3', ink: '#111111', title: '', sub: '', moving: true, fill: orbFill([20, 20, 20])};
const THINKING = {...IDLE, key: 'think', bare: false, bg: '#ffffff', centre: true};
const small = g => { g.R *= .62; g.cy = g.H * .32; };

// places: [{name, country, lat, lng}], joined in order when route is set.
function globe(places, route) {
  places = places.filter(Boolean).slice(0, 12); route = route && places.length > 1;
  const v = c => { const a = c.lat * RAD, o = c.lng * RAD; return [Math.cos(a) * Math.cos(o), Math.cos(a) * Math.sin(o), Math.sin(a)]; };
  const dot = (a, b) => Math.acos(clamp(a[0] * b[0] + a[1] * b[1] + a[2] * b[2], -1, 1));
  const pts = places.map(v), legs = route ? pts.slice(1).map((p, i) => [pts[i], p, dot(pts[i], p)]) : [];
  let goal = null;
  if (pts.length) {
    const m = [0, 1, 2].map(i => pts.reduce((s, p) => s + p[i], 0) + pts[0][i] * .001);
    goal = [clamp(Math.atan2(m[2], Math.hypot(m[0], m[1])), -.9, .9), Math.atan2(m[1], m[0])];
  }
  const km = legs.reduce((s, l) => s + l[2], 0) * 6371, fmt = n => Math.round(n).toLocaleString('en-US');
  const own = pts.length ? 1800 : 0, per = pts.length ? Math.floor((route ? 700 : 1800) / pts.length) : 0;
  return {
    key: 'globe' + places.map(p => p.name) + route, bg: '#eef4ff', ink: '#10131c', moving: !goal, turns: true,
    title: route ? fmt(km) + ' km' : places[0]?.name || '', sub: route ? fmt(km * .621371) + ' miles' : places[0]?.country || '',
    fill(g, put) {
      const view = g.view ||= [.35, -.5];
      if (goal) {
        const d = ((goal[1] - view[1] + Math.PI) % TAU + TAU) % TAU - Math.PI, k = calm ? 1 : .07;
        view[0] += (goal[0] - view[0]) * k; view[1] += d * k;
      } else if (!calm) view[1] -= .006;
      const la = clamp(view[0] + g.pitch, -1.5, 1.5), lo = view[1] - g.yaw, sl = Math.sin(la), cl = Math.cos(la);
      const L = LANDPTS.length, n = N - own, R = g.R, size = clamp(R / 66, 1.4, 4);
      for (let i = 0; i < n; i++) {
        const q = LANDPTS[i % L], d = q[2] - lo, cd = Math.cos(d), z = sl * q[0] + cl * q[1] * cd;
        put(i, g.cx + R * q[1] * Math.sin(d), g.cy - R * (cl * q[0] - sl * q[1] * cd), z * R, z < 0 ? 0 : size, 38, 78, 245);
      }
      if (!own) return;
      const at = (p, h) => {
        const o = Math.atan2(p[1], p[0]) - lo, c = Math.hypot(p[0], p[1]);
        const x = c * Math.sin(o) * h, y = (cl * p[2] - sl * c * Math.cos(o)) * h, z = sl * p[2] + cl * c * Math.cos(o);
        return [g.cx + R * x, g.cy - R * y, z * R + 30, z > -.02 || Math.hypot(x, y) > 1];
      };
      for (let j = 0; j < own; j++) {
        const i = n + j, leg = j - per * pts.length;
        if (leg < 0 || !route) {
          const k = j % per, [x, y, z, ok] = at(pts[Math.floor(j / per) % pts.length], 1), a = k * 2.39996, core = per * .7;
          const r = k < core ? 4.5 * Math.sqrt(k / core) : 10;
          put(i, x + Math.cos(a) * r, y + Math.sin(a) * r, z + 2, ok ? (k < core ? 1.7 : 1.2) : 0, ...RED);
        } else {
          const room = own - per * pts.length, f = leg / room * legs.length, [A, B, ang] = legs[Math.floor(f)], t = f % 1, s = Math.sin(ang) || 1;
          const a = Math.sin((1 - t) * ang) / s, b = Math.sin(t * ang) / s;
          const [x, y, z, ok] = at([0, 1, 2].map(m => A[m] * a + B[m] * b), 1 + .12 * ang * Math.sin(t * Math.PI));
          put(i, x, y, z + 1, ok ? 2.3 : 0, ...RED);
        }
      }
    }
  };
}

function clock(city) {
  const now = new Date(), zone = city?.zone;
  const part = (d, z) => Object.fromEntries(new Intl.DateTimeFormat('en-US', {timeZone: z, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric'}).formatToParts(d).map(p => [p.type, +p.value]));
  const a = part(now, zone), b = part(now), day = p => Date.UTC(p.year, p.month - 1, p.day);
  const rel = Math.sign(day(a) - day(b)), night = a.hour < 6 || a.hour >= 19 && !!city;
  const ink = night ? [235, 238, 250] : [24, 18, 14], base = a.hour * 3600 + a.minute * 60 + a.second, t0 = Date.now();
  const say = () => new Intl.DateTimeFormat('en-US', {timeZone: zone, hour: 'numeric', minute: '2-digit'}).format(new Date());
  return {
    key: 'clock' + (city?.name || ''), bg: night ? '#050a24' : '#ffe9dc', ink: night ? '#ffffff' : '#17110d', moving: true,
    title: say(), clock: say, sub: city ? ['yesterday', 'today', 'tomorrow'][rel + 1] + ', in ' + city.name : 'where you are',
    fill(g, put) {
      const s = base + (Date.now() - t0) / 1000, R = g.R, K = N / 5200, u = R / 100;
      const hand = (i, k, turn, from, to, w, size, c, z) => {
        const a = turn * TAU, r = (from + (to - from) * k) * R, o = (rnd[i] - .5) * w * u;
        put(i, g.cx + Math.sin(a) * r + Math.cos(a) * o, g.cy - Math.cos(a) * r + Math.sin(a) * o, z, size, c[0], c[1], c[2]);
      };
      for (let i = 0; i < N; i++) {
        const j = i / K;
        if (j < 1700) { const a = j / 1700 * TAU, r = R * (i % 3 ? 1 : .985); put(i, g.cx + Math.cos(a) * r, g.cy + Math.sin(a) * r, 0, 1.1, ...ink); }
        else if (j < 2420) hand(i, (j - 1700) % 60 / 60, Math.floor((j - 1700) / 60) / 12, .8, .88, 2, 1.5, ink, 1);
        else if (j < 3320) hand(i, (j - 2420) / 900, s / 43200, -.08, .5, 4, 1.8, ink, 2);
        else if (j < 4220) hand(i, (j - 3320) / 900, s / 3600, -.08, .74, 2.6, 1.8, ink, 3);
        else if (j < 4900) hand(i, (j - 4220) / 680, Math.floor(s) / 60, -.16, .84, .6, 1.3, RED, 4);
        else if (j < 5000) { const a = i * 2.4, r = 4 * u * Math.sqrt((j - 4900) / 100); put(i, g.cx + Math.cos(a) * r, g.cy + Math.sin(a) * r, 5, 1.6, ...RED); }
        else { const tw = .6 + .4 * Math.sin(g.t * 2 + i); put(i, rnd[i] * g.W, rnd[i + N] * g.H, -50, night ? (.6 + rnd[i]) * tw : 0, 150, 165, 215); }
      }
    }
  };
}

function bill(total, people, tip) {
  const money = v => '$' + v.toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2});
  const n = Math.max(1, people || 1), each = total * (1 + (tip || 0) / 100) / n, shown = Math.min(n, 60);
  const cols = Math.ceil(Math.sqrt(shown)), rows = Math.ceil(shown / cols), per = Math.floor(3600 / shown);
  const share = (tip || 0) / (100 + (tip || 0));
  return {
    key: ['bill', total, people, tip].join(), bg: '#dffbe8', ink: '#0d1a13',
    title: people || tip ? money(each) : '$' + total.toLocaleString('en-US'),
    sub: people ? 'each' + (tip ? ', with the tip' : '') : tip ? 'with the tip' : '',
    fill(g, put) {
      const cell = g.R * 2 / Math.max(cols, rows), r = cell * (shown > 1 ? .465 : .5), size = clamp(g.R / 62, 1.5, 4);
      for (let i = 0; i < N; i++) {
        const c = Math.floor(i / per) % shown, k = i % per, a = k * 2.39996, q = r * Math.sqrt((k + .5) / per), row = Math.floor(c / cols);
        const inRow = row === rows - 1 ? shown - row * cols : cols, C = k >= per * (1 - share) ? RED : [38, 122, 86];
        put(i, g.cx + (c % cols - (inRow - 1) / 2) * cell + Math.cos(a) * q, g.cy + (row - (rows - 1) / 2) * cell + Math.sin(a) * q, 0, size, C[0], C[1], C[2]);
      }
    }
  };
}

function plot(f, label) {
  const M = 104, h = new Float32Array(M * M), span = 4.4;
  for (let i = 0; i < M * M; i++) h[i] = f((i % M / (M - 1) - .5) * 2 * span, (Math.floor(i / M) / (M - 1) - .5) * 2 * span);
  const ok = [...h].filter(Number.isFinite).sort((a, b) => a - b), lo = ok[Math.floor(ok.length * .02)] ?? 0, hi = ok[Math.floor(ok.length * .98)] ?? 0;
  const stops = [[30, 60, 255], [0, 190, 255], [60, 235, 120], [250, 225, 40], [255, 70, 20]], cols = [];
  for (let i = 0; i < M * M; i++) {
    const k = hi - lo > 1e-9 ? clamp((h[i] - lo) / (hi - lo), 0, 1) : .5;
    h[i] = Number.isFinite(h[i]) ? k * 2 - 1 : NaN;
    const s = Math.min(3, Math.floor(k * 4)); cols.push(mix(stops[s], stops[s + 1], k * 4 - s || 0));
  }
  return {
    key: 'plot' + label, bg: '#0c0b0b', ink: '#ffffff', title: '', sub: '', moving: true, turns: true, centre: true, label: 'Plot of ' + label,
    fill(g, put) {
      const a = .5 + g.yaw + (calm ? 0 : Math.sin(g.t * .4) * .3), p = clamp(.62 + g.pitch, .05, 1.5), c = Math.cos(a), s = Math.sin(a), S = g.R * 1.05, w = S / 62;
      for (let i = 0; i < N; i++) {
        const j = i % (M * M), u = (j % M / (M - 1) - .5) * 2, v = (Math.floor(j / M) / (M - 1) - .5) * 2, z = h[j], C = cols[j];
        const x = u * c - v * s, d = u * s + v * c, y = d * Math.sin(p) - (z || 0) * .36 * Math.cos(p), D = d * Math.cos(p) + (z || 0) * .36 * Math.sin(p), q = 1 / (1 - D * .16);
        put(i, g.cx + x * S * q, g.cy + S * .06 + y * S * q, D * S, z === z ? w * q : 0, C[0], C[1], C[2]);
      }
    }
  };
}

function swatch(h, sink) {
  const c = hex(h), lum = (c[0] * .299 + c[1] * .587 + c[2] * .114) / 255, light = lum > .72;
  const sun = light ? mix(c, [40, 20, 20], .45) : mix(c, [255, 232, 190], .72), low = mix(sun, c, .55);
  return {
    key: 'col' + h + sink, bg: h, ink: lum > .5 ? '#1a0f0a' : '#ffffff', title: h.toUpperCase(), sub: '', moving: true,
    fill(g, put) {
      const R = g.R * .7, hz = g.cy + R * .55, cy = sink ? hz : hz - R, A = N * .7, u = R / 80;
      for (let i = 0; i < N; i++) {
        if (i < A) {
          const a = i * 2.39996, q = R * Math.sqrt(i / A), x = Math.cos(a) * q; let y = Math.sin(a) * q;
          if (sink) y = -Math.abs(y);
          const C = mix(sun, low, clamp((y / R + 1) / (sink ? 1 : 2), 0, 1) * .8);
          put(i, g.cx + x, cy + y, 0, 1.9 * u, C[0], C[1], C[2]);
        } else {
          const j = i - A, row = Math.floor(j / 360), k = j % 360, dash = Math.floor(k / 45), w = R * (.75 + row * .06), sd = rnd[row * 8 + dash], C = mix(sun, low, row / 13);
          const x = (sd * 2 - 1) * w + (k % 45 - 22) * .6 * u + (calm ? 0 : Math.sin(g.t * 1.4 + sd * 20) * 4);
          put(i, g.cx + x, hz + 7 * u + row * R * .085, 0, 1.7 * u, C[0], C[1], C[2]);
        }
      }
    }
  };
}

// A horizontal slice of the card's stage, as [left, top, width, height] shares, for charts.
const tagAt = (k, n) => .5 + (k - (n - 1) / 2) * .86 / n, num = v => Math.abs(v) >= 1e6 ? new Intl.NumberFormat('en-US', {notation: 'compact', maximumFractionDigits: 1}).format(v) : v.toLocaleString('en-US');
function bars(items, accent, ink) {
  const n = items.length, top = Math.max(...items.map(i => i.value), 1e-9), pos = d => Math.max(0, d.value) / top;
  const sum = items.reduce((s, d) => s + pos(d), 0) || 1;
  return {
    tags: items.flatMap((d, k) => [[tagAt(k, n), .6, d.label], [tagAt(k, n), .52 - .4 * pos(d), num(d.value)]]),
    fill(g, put) {
      const w = Math.min(g.W * .6 / n, 64 * g.W / 360), gap = Math.max(1.6, Math.sqrt(w * g.H * .4 * sum / N)); let i = 0;
      items.forEach((d, k) => {
        const h = g.H * .4 * pos(d), m = k === n - 1 ? N - i : Math.floor(N * pos(d) / sum), cols = Math.max(4, Math.round(w / gap)), C = d.value === top ? accent : ink;
        for (let q = 0; q < m; q++, i++) { const r = Math.floor(q / cols) * gap; put(i, g.W * tagAt(k, n) + (q % cols - (cols - 1) / 2) * gap, g.H * .585 - Math.min(r, h) - 2, 0, h > 1 ? gap * .78 : 0, C[0], C[1], C[2]); }
      });
    }
  };
}
function line(items, accent, ink) {
  const n = items.length, vs = items.map(i => i.value), hi = Math.max(...vs), lo = Math.min(...vs), span = hi - lo || 1, H = v => .1 + .8 * (v - lo) / span;
  const X = k => .08 + .84 * k / (n - 1), mark = [...new Set([0, vs.indexOf(hi), vs.indexOf(lo), n - 1])].filter((k, i, a) => !a.some((o, j) => j < i && Math.abs(o - k) / n < .14));
  return {
    tags: [...mark.map(k => [X(k), .5 - .42 * H(vs[k]), num(vs[k])]), ...[0, n - 1].map(k => [X(k), .6, items[k].label])],
    fill(g, put) {
      for (let i = 0; i < N; i++) {
        const top = i < N * .35, t = top ? i / (N * .35) : rnd[i], f = t * (n - 1), k = Math.min(n - 2, Math.floor(f)), v = H(vs[k] + (vs[k + 1] - vs[k]) * (f - k));
        const y = top ? v : rnd[i + N], C = top ? accent : mix(accent, ink, .5);
        put(i, g.W * X(f), g.H * (.585 - .42 * y), top ? 2 : 0, top ? 2.6 : y < v ? 1 : 0, C[0], C[1], C[2]);
      }
    }
  };
}
function timer(sec) {
  const end = Date.now() + sec * 1000, left = () => Math.max(0, end - Date.now()) / 1000; let rang = false;
  const show = () => {
    const s = Math.ceil(left()), p = v => String(v).padStart(2, '0');
    if (!s && !rang) { rang = true; try { const a = new AudioContext(); [0, .25, .5].forEach(d => { const o = a.createOscillator(), v = a.createGain(); o.frequency.value = 880; v.gain.setValueAtTime(.2, a.currentTime + d); v.gain.exponentialRampToValueAtTime(.001, a.currentTime + d + .2); o.connect(v).connect(a.destination); o.start(a.currentTime + d); o.stop(a.currentTime + d + .2); }); } catch {} }
    return !s ? 'Done' : (s >= 3600 ? Math.floor(s / 3600) + ':' + p(Math.floor(s / 60) % 60) : Math.floor(s / 60)) + ':' + p(s % 60);
  };
  return {
    title: show(), clock: show, moving: true,
    fill(g, put) {
      const f = left() / sec;
      for (let i = 0; i < N; i++) { const t = i % 800 / 800, a = t * TAU, r = g.R * (1 - Math.floor(i / 800) * .012), on = t <= f; put(i, g.cx + Math.sin(a) * r, g.cy - Math.cos(a) * r, 0, on ? g.R / 62 : .8, on ? 240 : 150, on ? 45 : 140, on ? 10 : 135); }
    }
  };
}

/* ---------- pictures: emoji, SVG and photos, given depth ---------- */
function points(c, puff) {
  let M = 120, out;
  for (let go = 0; go < 4; go++) {
    const s = document.createElement('canvas'); s.width = s.height = M;
    const x = s.getContext('2d', {willReadFrequently: true}); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, M, M);
    const d = x.getImageData(0, 0, M, M).data, on = i => d[i * 4 + 3] > 110, D = new Float32Array(M * M);
    // Distance to the edge, so shapes swell in the middle.
    for (let i = 0; i < M * M; i++) D[i] = on(i) ? Math.min(i % M ? D[i - 1] + 1 : 1, i >= M ? D[i - M] + 1 : 1) : 0;
    for (let i = M * M - 1; i >= 0; i--) if (D[i]) D[i] = Math.min(D[i], i % M < M - 1 ? D[i + 1] + 1 : 1, i < M * M - M ? D[i + M] + 1 : 1);
    out = [];
    for (let i = 0; i < M * M; i++) if (on(i)) {
      const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2], lum = (r * .3 + g * .59 + b * .11) / 255;
      out.push([i % M / M - .5, Math.floor(i / M) / M - .5, puff ? .16 * Math.sqrt(Math.min(1, D[i] / (M * .2))) + lum * .025 : lum * .1, r, g, b]);
    }
    if (out.length <= N) break;
    M = Math.floor(M * Math.sqrt(N / out.length) * .99);
  }
  return {px: out, M};
}
const pictureFill = ({px, M}, scale) => (g, put) => {
  const S = g.R * scale, size = S / M * 1.35, a = (calm ? 0 : Math.sin(g.t * .7) * .3) + g.yaw, p = clamp(g.pitch + (calm ? 0 : Math.sin(g.t * .5) * .08), -1, 1);
  const c = Math.cos(a), s = Math.sin(a), cp = Math.cos(p), sp = Math.sin(p);
  for (let i = 0; i < N; i++) {
    const q = px[i % px.length], z0 = q[2] - .07, x = q[0] * c + z0 * s, z1 = z0 * c - q[0] * s, y = q[1] * cp + z1 * sp, z = z1 * cp - q[1] * sp, k = 1 / (1 - z * .35);
    put(i, g.cx + x * S * k, g.cy + y * S * k, z * S, size * k, q[3], q[4], q[5]);
  }
};
const sampled = {};
function drawing(emoji, name) { // one to three emoji
  const list = [].concat(emoji), id = list.join('');
  const pic = sampled[id] ||= (() => {
    const c = document.createElement('canvas'), n = list.length, at = [[[160, 170, 240]], [[88, 130, 150], [232, 200, 150]], [[90, 100, 135], [232, 110, 135], [160, 236, 135]]][n - 1];
    c.width = c.height = 320; const x = c.getContext('2d', {willReadFrequently: true}); x.textAlign = 'center'; x.textBaseline = 'middle';
    list.forEach((e, i) => { x.font = at[i][2] + 'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; x.fillText(e, at[i][0], at[i][1]); });
    const p = points(c, true); return p.px.length ? p : {px: [[0, 0, 0, 0, 0, 0]], M: 80};
  })();
  return {key: 'draw' + id, bg: '#ffffff', ink: '#111111', title: '', sub: '', centre: true, moving: true, turns: true, label: 'A drawing: ' + name, fill: pictureFill(pic, 2.8)};
}
// SVG shown through <img> cannot run scripts or load anything.
function svgPoints(svg) {
  return new Promise((ok, no) => {
    svg = svg.slice(svg.indexOf('<svg')).replace(/^<svg([^>]*)>/, (m, at) => '<svg' + at.replace(/\s(width|height)=(["']).*?\2/g, '') + (/xmlns=/.test(at) ? '' : ' xmlns="http://www.w3.org/2000/svg"') + ' width="480" height="480">');
    const im = new Image(); im.onerror = no;
    im.onload = () => { try { const c = document.createElement('canvas'); c.width = c.height = 480; c.getContext('2d').drawImage(im, 0, 0, 480, 480); const p = points(c, true); p.px.length > 20 ? ok(p) : no(); } catch (e) { no(e); } };
    im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  });
}
function photo(canvas) {
  const M = Math.max(canvas.width, canvas.height), c = document.createElement('canvas'); c.width = c.height = 480;
  const w = canvas.width / M * 480, h = canvas.height / M * 480; c.getContext('2d').drawImage(canvas, 240 - w / 2, 240 - h / 2, w, h);
  return {key: 'photo' + Math.random(), bg: '#0d0d0f', ink: '#ffffff', title: '', sub: '', centre: true, moving: true, turns: true, label: 'Your photo', fill: pictureFill(points(c, false), 2.9)};
}

/* ---------- solid objects, built from parts ---------- */
const nums = (v, n, d) => Array.from({length: n}, (_, i) => Number.isFinite(+v?.[i]) ? +v[i] : d);
const pos = (v, d) => { v = Math.abs(+v); return Number.isFinite(v) && v > 0 ? v : d; };
function triangles(P) { // ear clipping
  const cross = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  let area = 0; P.forEach((p, i) => { const q = P[(i + 1) % P.length]; area += p[0] * q[1] - q[0] * p[1]; });
  const V = area < 0 ? [...P].reverse() : [...P], out = [];
  for (let guard = 0; V.length > 3 && guard < 4000; guard++) {
    const i = guard % V.length, a = V[(i + V.length - 1) % V.length], b = V[i], c = V[(i + 1) % V.length];
    if (cross(a, b, c) <= 0 || V.some(p => p !== a && p !== b && p !== c && cross(a, b, p) >= 0 && cross(b, c, p) >= 0 && cross(c, a, p) >= 0)) continue;
    out.push([a, b, c]); V.splice(i, 1);
  }
  if (V.length === 3) out.push(V);
  return out;
}
// Each patch maps u,v in 0..1 to a point; nu, nv say how finely to measure it.
function lathe(pr) {
  const n = pr.length - 1;
  return [{nu: 24, nv: n * Math.max(1, Math.round(8 / n)), p: (u, v) => { const f = Math.min(v * n, n - 1e-6), k = Math.floor(f), t = f - k, r = pr[k][0] + (pr[k + 1][0] - pr[k][0]) * t; return [Math.cos(u * TAU) * r, pr[k][1] + (pr[k + 1][1] - pr[k][1]) * t, Math.sin(u * TAU) * r]; }}];
}
const ball = (a, b, c, at = [0, 0, 0]) => ({nu: 20, nv: 12, p: (u, v) => { const s = Math.sin(v * Math.PI); return [at[0] + a * s * Math.cos(u * TAU), at[1] - b * Math.cos(v * Math.PI), at[2] + c * s * Math.sin(u * TAU)]; }});
function patches(d) {
  const r = pos(d.r, .5), h = pos(d.h, 1);
  switch (d.shape) {
    case 'box': {
      const [a, b, c] = nums(d.size, 3, 1).map(v => pos(v, .02) / 2), f = (o, U, V) => ({nu: 4, nv: 4, p: (u, v) => o.map((q, i) => q + U[i] * (u * 2 - 1) + V[i] * (v * 2 - 1))});
      return [f([a, 0, 0], [0, b, 0], [0, 0, c]), f([-a, 0, 0], [0, b, 0], [0, 0, c]), f([0, b, 0], [a, 0, 0], [0, 0, c]), f([0, -b, 0], [a, 0, 0], [0, 0, c]), f([0, 0, c], [a, 0, 0], [0, b, 0]), f([0, 0, -c], [a, 0, 0], [0, b, 0])];
    }
    case 'cylinder': { const q = Number.isFinite(+d.r2) ? Math.abs(+d.r2) : r; return [...lathe([[r, -h / 2], [q, h / 2]]), ...lathe([[0, -h / 2], [r, -h / 2]]), ...lathe([[0, h / 2], [q, h / 2]])]; }
    case 'cone': return [...lathe([[r, -h / 2], [0, h / 2]]), ...lathe([[0, -h / 2], [r, -h / 2]])];
    case 'capsule': return lathe([...Array(7)].map((_, i) => [r * Math.sin(i * Math.PI / 12), -h / 2 - r * Math.cos(i * Math.PI / 12)]).concat([...Array(7)].map((_, i) => [r * Math.cos(i * Math.PI / 12), h / 2 + r * Math.sin(i * Math.PI / 12)])));
    case 'torus': { const t = pos(d.tube, r * .3); return [{nu: 28, nv: 12, p: (u, v) => { const q = r + t * Math.cos(v * TAU); return [q * Math.cos(u * TAU), t * Math.sin(v * TAU), q * Math.sin(u * TAU)]; }}]; }
    case 'lathe': { const pr = (d.profile || []).slice(0, 40).map(q => nums(q, 2, 0)).map(q => [Math.abs(q[0]), q[1]]); if (pr.length > 1) return lathe(pr); break; }
    case 'extrude': {
      const P = (d.path || []).slice(0, 60).map(q => nums(q, 2, 0)), z = pos(d.depth, .2) / 2; if (P.length < 3) break;
      const out = P.map((a, i) => { const b = P[(i + 1) % P.length]; return {nu: 2, nv: 2, p: (u, v) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, (v * 2 - 1) * z]}; });
      for (const [a, b, c] of triangles(P)) for (const s of [-z, z]) out.push({nu: 1, nv: 1, half: true, p: (u, v) => { if (u + v > 1) { u = 1 - u; v = 1 - v; } return [a[0] + (b[0] - a[0]) * u + (c[0] - a[0]) * v, a[1] + (b[1] - a[1]) * u + (c[1] - a[1]) * v, s]; }, n: [0, 0, 1]});
      return out;
    }
    case 'tube': {
      const P = (d.path || []).slice(0, 30).map(q => nums(q, 3, 0)), e = Number.isFinite(+d.r2) ? Math.max(.005, Math.abs(+d.r2)) : pos(d.r, .1), r0 = pos(d.r, .1); if (P.length < 2) break;
      const at = t => { const f = clamp(t, 0, 1) * (P.length - 1), k = Math.min(P.length - 2, Math.floor(f)), s = f - k, q = i => P[clamp(i, 0, P.length - 1)]; return [0, 1, 2].map(i => { const a = q(k - 1)[i], b = q(k)[i], c = q(k + 1)[i], g = q(k + 2)[i]; return b + .5 * s * (c - a + s * (2 * a - 5 * b + 4 * c - g + s * (3 * (b - c) + g - a))); }); };
      const norm = v => { const l = Math.hypot(...v) || 1; return v.map(q => q / l); }, X = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
      return [{nu: 10, nv: P.length * 4, p: (u, v) => { const o = at(v), a = at(v - .01), b = at(v + .01), T = norm(b.map((q, i) => q - a[i])), A = norm(X(T, Math.abs(T[1]) > .9 ? [1, 0, 0] : [0, 1, 0])), B = X(T, A), R = r0 + (e - r0) * v, c = Math.cos(u * TAU) * R, s = Math.sin(u * TAU) * R; return o.map((q, i) => q + A[i] * c + B[i] * s); }}, ball(r0, r0, r0, P[0]), ball(e, e, e, P.at(-1))];
    }
  }
  const s = Array.isArray(d.size) ? nums(d.size, 3, .5).map(v => pos(v, .5) / 2) : [r, r, r];
  return [ball(...s)];
}
const mul = (A, B) => { const o = new Array(9); for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[r * 3 + c] = A[r * 3] * B[c] + A[r * 3 + 1] * B[c + 3] + A[r * 3 + 2] * B[c + 6]; return o; };
const turn = (x, y, z) => { const [a, b, c, d, e, f] = [Math.cos(x), Math.sin(x), Math.cos(y), Math.sin(y), Math.cos(z), Math.sin(z)]; return mul([e, -f, 0, f, e, 0, 0, 0, 1], mul([c, 0, d, 0, 1, 0, -d, 0, c], [1, 0, 0, 0, a, -b, 0, b, a])); };
const go = (M, v) => [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]];
const colour = (c, d) => { const n = typeof c === 'string' && namedColour(c.toLowerCase()); return n ? hex(n) : d; };

function object(parts) {
  const list = [], R2 = [.7548776662, .5698402910];
  for (const d of parts.filter(d => d && typeof d === 'object').slice(0, 90)) {
    const S = [], n = clamp(Math.round(+d.copies) || 1, 1, 36);
    let area = 0, lo = 1e9, hi = -1e9;
    for (const q of patches(d)) {
      const cells = [];
      for (let a = 0; a < q.nu; a++) for (let b = 0; b < q.nv; b++) {
        const A = q.p(a / q.nu, b / q.nv), B = q.p((a + 1) / q.nu - 1e-5, b / q.nv), C = q.p(a / q.nu, (b + 1) / q.nv - 1e-5), D = q.p((a + .5) / q.nu, (b + .5) / q.nv);
        lo = Math.min(lo, A[1], C[1]); hi = Math.max(hi, A[1], C[1]);
        // Measure across the middle, which is right for cells that close to a point too.
        const E = q.half ? B : q.p((a + 1) / q.nu - 1e-5, (b + .5) / q.nv), F = q.half ? C : q.p((a + .5) / q.nu, (b + 1) / q.nv - 1e-5), k = q.half ? .5 : 4, O = q.half ? A : D;
        const u = E.map((v, i) => v - O[i]), v = F.map((v, i) => v - O[i]);
        cells.push(area += k * Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]));
      }
      S.push({q, cells, end: area});
    }
    const ax = {x: 0, z: 2}[d.axis] ?? 1, rot = nums(d.rot, 3, 0).map(v => v * RAD), spin = nums(d.spin, 3, 0).map(v => v * RAD);
    const c1 = colour(d.color, [150, 150, 155]), c2 = d.color2 ? colour(d.color2, c1) : c1;
    for (let k = 0; k < n; k++) for (const m of d.mirror ? [1, -1] : [1]) {
      const e = [0, 0, 0]; e[ax] = k / n * TAU;
      list.push({S, area, lo, hi, c1, c2, at: nums(d.at, 3, 0), R: turn(...rot), spin: spin.some(Boolean) && spin, pre: mul([m, 0, 0, 0, 1, 0, 0, 0, 1], turn(...e)), orbit: (+d.orbit || 0) * RAD, glow: !!d.glow});
    }
  }
  if (!list.length) return null;
  const use = list.slice(0, 220), w = use.map(d => Math.pow(d.area + 1e-6, .82)), W = w.reduce((a, b) => a + b), P = new Float32Array(N * 6), C = new Float32Array(N * 3), own = new Uint16Array(N);
  let i = 0;
  use.forEach((d, k) => {
    const end = k === use.length - 1 ? N : Math.min(N, i + Math.max(6, Math.round(N * w[k] / W))), cnt = Math.max(1, end - i), from = i;
    d.dot = Math.sqrt(d.area / cnt);
    for (; i < end; i++) {
      const a = (i - from + .5) / cnt * d.area; let s = 0; while (s < d.S.length - 1 && d.S[s].end < a) s++;
      const {q, cells} = d.S[s]; let c = 0, top = cells.length - 1; while (c < top) { const m = c + top >> 1; cells[m] < a ? c = m + 1 : top = m; }
      const u = (Math.floor(c / q.nv) + (i * R2[0]) % 1) / q.nu, v = (c % q.nv + (i * R2[1]) % 1) / q.nv, p = q.p(u, v);
      let n = q.n;
      if (!n) { const e = 1e-3, A = q.p(u > .5 ? u - e : u + e, v), B = q.p(u, v > .5 ? v - e : v + e), x = A.map((t, j) => t - p[j]), y = B.map((t, j) => t - p[j]); n = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]]; const l = Math.hypot(...n); n = l > 1e-12 ? n.map(t => t / l) : [0, 1, 0]; }
      P.set([...p, ...n], i * 6); own[i] = k;
      const t = d.hi > d.lo ? (p[1] - d.lo) / (d.hi - d.lo) : 0, j = .98 + rnd[i] * .04;
      for (let m = 0; m < 3; m++) C[i * 3 + m] = (d.c1[m] + (d.c2[m] - d.c1[m]) * t) * j;
    }
  });
  const pose = (d, t) => {
    let M = d.pre, at = go(d.pre, d.at);
    if (d.orbit) { const o = turn(0, d.orbit * t, 0); M = mul(o, M); at = go(o, at); }
    M = mul(M, d.R); if (d.spin) M = mul(M, turn(d.spin[0] * t, d.spin[1] * t, d.spin[2] * t));
    return [...M, ...at];
  };
  const box = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9], M0 = use.map(d => pose(d, 0)), world = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { const m = M0[own[i]], q = go(m, [P[i * 6], P[i * 6 + 1], P[i * 6 + 2]]); for (let k = 0; k < 3; k++) { q[k] += m[9 + k]; world[i * 3 + k] = q[k]; box[k] = Math.min(box[k], q[k]); box[k + 3] = Math.max(box[k + 3], q[k]); } }
  const around = use.some(d => d.orbit), mid = [0, 1, 2].map(k => around && k !== 1 ? 0 : (box[k] + box[k + 3]) / 2), hy = (box[4] - box[1]) / 2 || .5;
  let rh = .01; for (let i = 0; i < N; i++) rh = Math.max(rh, Math.hypot(world[i * 3] - mid[0], world[i * 3 + 2] - mid[2]));
  const lively = use.some(d => d.orbit || d.spin);
  return {
    moving: true, turns: true,
    fill(g, put) {
      const room = g.scene.title || g.scene.sub ? .62 : .86, pitch = clamp(.28 + g.pitch, -1.4, 1.5), yaw = -.35 + g.yaw + (calm ? 0 : Math.sin(g.t * .45) * .6), cp = Math.cos(pitch), sp = Math.sin(pitch), cy = Math.cos(yaw), sy = Math.sin(yaw);
      const want = Math.min(g.H * room * .5 / (hy * .96 + rh * .28), g.W * .43 / rh); g.S = g.S ? g.S + (want - g.S) * (calm ? 1 : .1) : want;
      const S = g.S, oy = g.H * (room / 2 + .05), M = lively ? use.map(d => pose(d, calm ? 0 : g.t)) : M0, far = 1 / (Math.max(hy, rh) * 7);
      for (let i = 0; i < N; i++) {
        const d = use[own[i]], m = M[own[i]], a = P[i * 6], b = P[i * 6 + 1], c = P[i * 6 + 2], e = P[i * 6 + 3], f = P[i * 6 + 4], h = P[i * 6 + 5];
        const x = m[0] * a + m[1] * b + m[2] * c + m[9] - mid[0], y = m[3] * a + m[4] * b + m[5] * c + m[10] - mid[1], z = m[6] * a + m[7] * b + m[8] * c + m[11] - mid[2];
        const X = x * cy + z * sy, Z1 = z * cy - x * sy, Y = y * cp - Z1 * sp, Z = y * sp + Z1 * cp, k = 1 / (1 - Z * far);
        let l = 1.05, q = 0;
        if (!d.glow) {
          const nx = m[0] * e + m[1] * f + m[2] * h, ny = m[3] * e + m[4] * f + m[5] * h, nz = m[6] * e + m[7] * f + m[8] * h;
          let U = nx * cy + nz * sy, n1 = nz * cy - nx * sy, V = ny * cp - n1 * sp, w = ny * sp + n1 * cp; if (w < 0) { U = -U; V = -V; w = -w; }
          l = .5 + .62 * Math.max(0, -.42 * U + .66 * V + .62 * w); q = Math.max(0, -.24 * U + .38 * V + .89 * w); q = q * q; q *= q; q *= q; q = q * q * 46;
        }
        put(i, g.cx + X * S * k, oy - Y * S * k, Z * S, clamp(d.dot * S * k * 1.4, 1, 9), Math.min(255, C[i * 3] * l + q), Math.min(255, C[i * 3 + 1] * l + q), Math.min(255, C[i * 3 + 2] * l + q));
      }
    }
  };
}

/* ---------- drawing and motion ---------- */
// One WebGL canvas draws for every card, then the result is copied over.
const GL = (() => {
  const cv = document.createElement('canvas'), gl = cv.getContext('webgl2', {alpha: true, antialias: false, premultipliedAlpha: true});
  if (!gl) return null;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }, pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, `#version 300 es
    layout(location=0) in vec3 p; layout(location=1) in float s; layout(location=2) in vec3 c; uniform vec2 size; uniform float dpr; out vec4 col; out float big;
    void main(){ float d=s*dpr; big=d; col=vec4(c/255.,min(1.,d)); gl_PointSize=max(1.,d); gl_Position=s<.25?vec4(2.,2.,2.,1.):vec4(p.x/size.x*2.-1.,1.-p.y/size.y*2.,-p.z/4000.,1.); }`));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, `#version 300 es
    precision mediump float; in vec4 col; in float big; out vec4 o;
    void main(){ vec2 q=gl_PointCoord*2.-1.; if(big>2.2&&dot(q,q)>1.) discard; o=vec4(col.rgb*col.a,col.a); }`));
  gl.linkProgram(pr); gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  [[3, 0], [1, 12], [3, 16]].forEach(([n, o], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 28, o); });
  gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const U = n => gl.getUniformLocation(pr, n), us = U('size'), ud = U('dpr');
  return (f, ctx) => {
    const w = f.cv.width, h = f.cv.height;
    if (gl.isContextLost()) return;
    if (cv.width < w || cv.height < h) { cv.width = Math.max(cv.width, w); cv.height = Math.max(cv.height, h); }
    gl.viewport(0, cv.height - h, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform2f(us, w / f.dpr, h / f.dpr); gl.uniform1f(ud, f.dpr);
    gl.bufferData(gl.ARRAY_BUFFER, f.D, gl.DYNAMIC_DRAW); gl.drawArrays(gl.POINTS, 0, f.n);
    ctx.clearRect(0, 0, w, h); ctx.drawImage(cv, 0, 0, w, h, 0, 0, w, h);
  };
})();

class Field {
  constructor(host, n, spill) {
    this.n = n; this.spill = spill; this.D = new Float32Array(n * 7); this.T = new Float32Array(n * 7); this.V = new Float32Array(n * 3);
    this.cv = host.appendChild(document.createElement('canvas')); this.ctx = this.cv.getContext('2d');
    this.G = {t: 0, yaw: 0, pitch: 0, vy: 0}; this.age = 0; this.mouse = null;
    const T = this.T; this.put = (i, x, y, z, s, r, g, b) => { i *= 7; T[i] = x; T[i + 1] = y; T[i + 2] = z; T[i + 3] = s; T[i + 4] = r; T[i + 5] = g; T[i + 6] = b; };
  }
  size(W, H) {
    const d = this.dpr = Math.min(2, devicePixelRatio || 1); this.W = W; this.H = H;
    this.cv.width = Math.round(W * d); this.cv.height = Math.round((H + this.spill) * d); this.cv.style.width = W + 'px'; this.cv.style.height = H + this.spill + 'px';
  }
  from(x, y, spread, c, count = this.n) { // burst out of a spot
    const some = count < this.n, start = some ? Math.floor(Math.random() * this.n) : 0, D = this.D, V = this.V;
    for (let j = 0; j < count; j++) {
      const i = some ? (start + j * 13) % this.n : j, a = Math.random() * TAU, r = Math.sqrt(Math.random()), k = i * 7;
      D[k] = x + Math.cos(a) * r * spread; D[k + 1] = y + Math.sin(a) * r * Math.min(spread, 14 + spread * .3); D[k + 2] = 200; D[k + 3] = 1.8; D[k + 4] = c[0]; D[k + 5] = c[1]; D[k + 6] = c[2];
      V[i * 3] = (Math.random() - .5) * 6; V[i * 3 + 1] = -Math.random() * 8;
    }
    if (!some) this.age = 0;
  }
  step() {
    const g = this.G, sc = this.scene, {W, H, T, D, V} = this;
    g.W = W; g.H = H; g.cx = W / 2; g.scene = sc;
    if (this.spill) { g.R = Math.min(W * .3, H * (sc.centre ? .335 : .325)); g.cy = sc.centre || sc.bare ? H * .5 : H * .4; } else { g.R = W * .36; g.cy = H / 2; }
    sc.layout?.(g); g.t += 1 / 60; this.age++;
    if (!this.held) { g.yaw += g.vy; g.vy *= .95; }
    sc.fill(g, this.put, this.n);
    // Loose while forming, then firm, so a turning object stays sharp.
    const firm = calm ? 1 : clamp((this.age - 45) / 70, 0, 1) * .55, m = this.mouse, near = 46;
    for (let i = 0; i < this.n; i++) {
      const k = i * 7, v = i * 3; let x = T[k], y = T[k + 1];
      if (m) { const dx = x - m[0], dy = y - m[1], q = dx * dx + dy * dy; if (q < near * near) { const r = Math.sqrt(q) || 1, f = (1 - r / near) * 22 / r; x += dx * f; y += dy * f; } }
      const s = .03 + i * 7919 % 97 / 97 * .05;
      V[v] = (V[v] + (x - D[k]) * s) * .74; V[v + 1] = (V[v + 1] + (y - D[k + 1]) * s) * .74;
      D[k] += V[v]; D[k + 1] += V[v + 1]; D[k] += (x - D[k]) * firm; D[k + 1] += (y - D[k + 1]) * firm;
      D[k + 2] += (T[k + 2] - D[k + 2]) * (calm ? 1 : .15 + firm);
      D[k + 3] += (T[k + 3] - D[k + 3]) * (calm ? 1 : .2 + firm);
      const e = calm ? 1 : .11 + firm * .8; D[k + 4] += (T[k + 4] - D[k + 4]) * e; D[k + 5] += (T[k + 5] - D[k + 5]) * e; D[k + 6] += (T[k + 6] - D[k + 6]) * e;
    }
  }
  settle() { this.scene && this.step(); this.D.set(this.T); this.V.fill(0); this.age = 200; }
  paint() {
    if (GL) return GL(this, this.ctx);
    const c = this.ctx, d = this.dpr, D = this.D; c.clearRect(0, 0, this.cv.width, this.cv.height);
    for (let k = 0; k < D.length; k += 7) if (D[k + 3] > .25) { c.fillStyle = `rgb(${D[k + 4] | 0},${D[k + 5] | 0},${D[k + 6] | 0})`; c.fillRect((D[k] - D[k + 3] / 2) * d, (D[k + 1] - D[k + 3] / 2) * d, D[k + 3] * d, D[k + 3] * d); }
  }
}

/* ---------- reading what is typed ---------- */
function read(raw) {
  const s = [...raw].map(c => c.length === 1 ? c.normalize('NFD')[0].toLowerCase() : c).join(''), known = [];
  const mark = re => { const m = s.match(re); if (m) known.push([m.index, m.index + m[0].length]); return m; };
  const done = scene => ({scene, known});
  let m;
  if (m = mark(/^\s*(plot|graph)\b/)) {
    const from = m[0].length;
    for (let n = s.length; n > from; n--) {
      const part = s.slice(from, n), f = part.trim() && compile(part);
      if (f) { known.push([from, n]); return done(plot(f, part.trim())); }
    }
    return done(plot(Math.sin, 'sin(x)'));
  }
  if (m = s.match(/^\s*(\p{Extended_Pictographic}\ufe0f?)\s*$/u)) if (!/\d/.test(m[1])) { mark(/.+/); return done(drawing(m[1], m[1])); }
  if (m = mark(/^\s*(draw|sketch)\b/)) {
    for (const w of s.slice(m[0].length).matchAll(/[a-z]+/g)) {
      const k = [w[0], w[0].replace(/s$/, '')].find(k => Object.hasOwn(DRAW, k));
      if (k) { const i = m[0].length + w.index; known.push([i, i + w[0].length]); return done(drawing(DRAW[k], k)); }
    }
  } else m = null;
  const amt = mark(/\$\s?(\d[\d,]*(\.\d+)?)/) || mark(/\b(\d[\d,]*(\.\d+)?)(?=\s*(dollars?|bill|dinner|lunch|check)\b)/);
  if (amt) {
    mark(/\b(dollars?|bill|dinner|lunch|check)\b/);
    const ppl = mark(/\b(\d+)\s*(people|ppl|persons?|friends|ways|guests|of us)\b/), tip = mark(/(\d+(\.\d+)?)\s*%(\s*tip)?/);
    return done(bill(+amt[1].replace(/,/g, ''), ppl ? +ppl[1] : 0, tip ? +tip[1] : 0));
  }
  const strip = s.replace(/\b(but|a|bit|slightly|much|very|show|me|colou?r|and|the)\b|,/g, ' ').replace(/\s+/g, ' ').trim();
  const dark = (strip.match(/\bdarker\b/g) || []).length, lite = (strip.match(/\blighter\b/g) || []).length;
  const col = strip && namedColour(strip.replace(/\b(darker|lighter|dar?k?e?|lig?h?t?e?)$|\b(darker|lighter)\b/g, m => /^(dark|light)$/.test(m) && !/ /.test(strip) ? m : ' '));
  if (col) { known.push([0, s.length]); return done(swatch(shade(col, (lite - dark) * .218), dark > lite)); }

  const words = [...s.matchAll(/[a-z][a-z.'-]*/g)], found = [];
  for (let i = 0; i < words.length; i++) for (let n = Math.min(3, words.length - i); n; n--) {
    const c = words.slice(i, i + n).map(w => w[0].replace(/\./g, '')).join(' ');
    if (cities.has(c) && !STOP.has(c)) {
      const last = words[i + n - 1];
      known.push([words[i].index, last.index + last[0].length]); found.push(cities.get(c)); i += n - 1; break;
    }
  }
  if (mark(/\b(what time|time|clock)\b/)) return found.length || /\b(what|now|current|clock)\b|^\s*time\s*$/.test(s) ? done(clock(found[0])) : done(null);
  if (mark(/\b(how far|distance)\b/) || found.length) return done(globe(found, true));
  const pics = [];
  for (const w of words) {
    const k = [w[0], w[0].replace(/s$/, ''), w[0].replace(/es$/, '')].find(k => k.length > 2 && Object.hasOwn(WORD, k));
    if (k && !pics.includes(WORD[k])) { pics.push(WORD[k]); known.push([w.index, w.index + w[0].length]); }
  }
  if (pics.length) return {scene: drawing(pics.slice(0, 3), 'sketch'), known, hint: true};
  return done(null);
}

const FILLER = new Set("how far is it in to from the what whats what's time a an of between and me show with now right at for tip please each split draw sketch plot graph distance are".split(' '));
function covers(raw, {scene, known, hint}) {
  if (!scene || hint) return false;
  const rest = [...raw].map((c, i) => known.some(([a, b]) => i >= a && i < b) ? ' ' : c).join('').toLowerCase();
  if (/^\s*(how far|distance)\b/.test(raw.toLowerCase()) && !scene.title.endsWith('km')) return false;
  return !/^\s*(plot|graph|draw|sketch)\s*$/i.test(raw) && rest.split(/[\s,?!.]+/).every(w => !w || FILLER.has(w));
}

