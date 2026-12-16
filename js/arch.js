/* Architecture scenes. A project is described as its real parts (databases, Kafka topics, Spark jobs, tables, APIs, screens)
   and the links between them. Each chapter says what to look at, which links carry data and which parts light up. */
import { T, clamp, sseg, random } from './core.js';
import { M, mat, paint, text, lit, print, beam, curve } from './kit.js';

const D = Math.PI / 180;
const box = (g, x, y, w, h, c, r = 10) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
const mono = (g, s, x, y, px, c, w = 560, a = 'left') => { g.font = `${w} ${px}px ui-monospace, "Cascadia Mono", Consolas, monospace`; g.fillStyle = c; g.textAlign = a; g.textBaseline = 'middle'; g.fillText(s, x, y); };

/* ---------- painted screens: small, honest drawings of the kind of screen each project has ---------- */
export const ui = {
  frame(g, w, h, title, sub, accent) { g.fillStyle = '#f7f8f7'; g.fillRect(0, 0, w, h); g.fillStyle = '#10191a'; g.fillRect(0, 0, w, 74); text(g, title, 28, 38, 30, '#fff', 650); if (sub) text(g, sub, w - 28, 38, 22, '#9fb0ad', 500, 'right'); g.fillStyle = accent; g.fillRect(0, 74, w, 5); },
  kpis(g, x, y, w, items, accent) { const n = items.length, gap = 16, cw = (w - gap * (n - 1)) / n; items.forEach(([v, k, bad], i) => { const cx = x + i * (cw + gap); box(g, cx, y, cw, 118, '#fff', 12); g.strokeStyle = bad ? '#d2382b' : '#dde2df'; g.lineWidth = bad ? 4 : 2; g.beginPath(); g.roundRect(cx, y, cw, 118, 12); g.stroke(); text(g, v, cx + 18, y + 50, 40, bad ? '#d2382b' : '#10191a', 680); text(g, k, cx + 18, y + 94, 19, '#53605d', 500); }); },
  line(g, x, y, w, h, seed, accent, spike = -1) { box(g, x, y, w, h, '#fff', 12); const R = random(seed), n = 28; g.strokeStyle = '#e4e8e6'; g.lineWidth = 1.5; for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(x + 16, y + h * i / 4); g.lineTo(x + w - 16, y + h * i / 4); g.stroke(); } g.strokeStyle = accent; g.lineWidth = 4; g.beginPath(); let v = .5; for (let i = 0; i < n; i++) { v = clamp(v + (R() - .45) * .18, .15, .85); const yy = i === spike ? .08 : v, px = x + 20 + (w - 40) * i / (n - 1), py = y + 20 + (h - 40) * (1 - yy); i ? g.lineTo(px, py) : g.moveTo(px, py); } g.stroke(); if (spike >= 0) { const px = x + 20 + (w - 40) * spike / (n - 1); g.fillStyle = '#d2382b'; g.beginPath(); g.arc(px, y + 20 + (h - 40) * .92, 11, 0, 7); g.fill(); } },
  bars(g, x, y, w, h, vals, accent) { box(g, x, y, w, h, '#fff', 12); const bw = (w - 40) / vals.length; vals.forEach((v, i) => box(g, x + 20 + i * bw + 6, y + h - 20 - (h - 50) * v, bw - 12, (h - 50) * v, i % 3 ? '#9fb0ad' : accent, 6)); },
  rows(g, x, y, w, rows, head) { box(g, x, y, w, 40 + rows.length * 44, '#fff', 12); head.forEach((s, i) => text(g, s, x + 18 + i * (w - 36) / head.length, y + 22, 18, '#53605d', 600)); rows.forEach((r, k) => { g.fillStyle = '#e8ece9'; g.fillRect(x + 12, y + 42 + k * 44, w - 24, 2); r.forEach((s, i) => { const bad = typeof s === 'string' && /breaks|fail|risk|missing/i.test(s), ok = /ok|pass|match/i.test(s); text(g, s, x + 18 + i * (w - 36) / head.length, y + 66 + k * 44, 20, bad ? '#d2382b' : ok ? '#2f8f5b' : '#10191a', i ? 520 : 600); }); }); }
};

/* A real screenshot, drawn onto a canvas texture once it has loaded */
const picture = src => { const tx = paint(1024, 614, g => { g.fillStyle = '#f4f6f6'; g.fillRect(0, 0, 1024, 614); }), im = new Image(); im.onload = () => tx.redraw(g => g.drawImage(im, 0, 0, 1024, 614)); im.src = src; return tx; };

/* ---------- labels ---------- */
const labels = new Map();
const label = (name, sub, dark) => { const k = name + '|' + sub + dark; if (!labels.has(k)) labels.set(k, print(paint(640, 200, (g, w, h) => { box(g, 0, 0, w, h, dark ? '#10191a' : '#ffffff', 26); text(g, name, 34, sub ? 78 : 100, name.length > 18 ? 44 : 54, dark ? '#fff' : '#10191a', 660); if (sub) mono(g, sub, 36, 146, sub.length > 30 ? 25 : 29, dark ? '#9fb0ad' : '#53605d'); }))); return labels.get(k); };

/* ---------- parts. Each sits on the ground at its own origin and returns its body, height, footprint and any moving bits ---------- */
const PARTS = {
  db(o) { const m = new M(); for (let i = 0; i < 3; i++) m.cyl(mat.white, 1, .52, 0, .06 + i * .6, 0, { seg: 40 }).cyl(mat.dark, 1.012, .07, 0, .5 + i * .6, 0, { seg: 40 }); m.cyl(mat.steel, .99, .06, 0, 1.86, 0, { seg: 40 }); return { m, h: 1.95, r: 1.25, glow: [[0, .3, 1.0], [0, .9, 1.0], [0, 1.5, 1.0]] }; },
  warehouse(o) { const m = new M(), w = o.w || 4.4, d = o.d || 3; m.box(mat.white, w, 1.1, d, 0, 0, 0, { r: .08 }).box(mat.dark, w + .04, .1, d + .04, 0, 1.1, 0, { r: .02 }); for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) m.box((i + j) % 3 ? mat.steel : mat.silver, w / 6 - .14, .22, d / 4 - .14, -w / 2 + w / 12 + i * w / 6, 1.2, -d / 2 + d / 8 + j * d / 4, { r: .03 }); return { m, h: 1.45, r: Math.max(w, d) * .62 }; },
  table(o) { const m = new M(), w = o.w || 2.9, d = 2; m.box(mat.dark, w, .3, d, 0, 0, 0, { r: .05 }).card(print(paint(580, 400, (g, W, H) => { box(g, 0, 0, W, H, '#fff', 0); g.fillStyle = '#10191a'; g.fillRect(0, 0, W, 70); mono(g, o.table || o.name, 22, 36, 30, '#fff', 650); (o.cols || ['id', 'name', 'value']).forEach((c, i, a) => { const x = 22 + i * (W - 30) / a.length; mono(g, c, x, 100, 21, '#53605d', 600); for (let r = 0; r < 6; r++) box(g, x, 132 + r * 42, (W - 30) / a.length - 22, 14, r % 2 ? '#dde2df' : '#c6cecb', 4); }); })), w - .08, d - .08, 0, .31, 0, { rx: -90 }); return { m, h: .5, r: Math.max(w, d) * .62 }; },
  topic(o) { const m = new M(), L = o.w || 3.8; m.box(mat.dark, L, .22, 1.7, 0, 0, 0, { r: .05 }); for (const z of [-.5, 0, .5]) m.box(mat.iron, L - .3, .06, .3, 0, .22, z, { r: .02 }); const seg = new M().box(mat.white, .34, .14, .26, 0, 0, 0, { r: .03 }), n = 3 * 8, s = seg.stamp(Array(n).fill([0, -20, 0])); return { m, h: .5, r: L * .6, live: (on, t) => { for (let p = 0; p < 3; p++) for (let i = 0; i < 8; i++) { const u = ((i / 8 + t * (.05 + .12 * on) * (1 + p * .25)) % 1); s.set(p * 8 + i, -L / 2 + .3 + u * (L - .6), .35, -.5 + p * .5, 0, u > .94 || u < .04 ? 0 : 1); } s.done(); }, extra: [s] }; },
  job(o) { const m = new M(); m.box(mat.panel, 1.9, 1.55, 1.5, 0, 0, 0, { r: .06 }); for (let i = 0; i < 6; i++) m.box(mat.black, 1.5, .05, .02, 0, .35 + i * .16, .76, { r: 0 }); m.box(mat.steel, 1.96, .08, 1.56, 0, 1.55, 0, { r: .02 }); return { m, h: 1.65, r: 1.25, glow: [[-.55, 1.34, .77], [-.25, 1.34, .77], [.05, 1.34, .77]] }; },
  service(o) { const m = new M(); m.box(mat.white, 1.2, 2.1, 1.2, 0, 0, 0, { r: .06 }).box(mat.dark, .9, 1.5, .02, 0, .35, .61, { r: .02 }); for (let i = 0; i < 5; i++) m.box(mat.mid, .7, .04, .01, 0, .55 + i * .24, .625, { r: 0 }); return { m, h: 2.1, r: 1, glow: [[-.25, 1.95, .62], [0, 1.95, .62], [.25, 1.95, .62]] }; },
  bucket(o) { const m = new M(), w = 2.4, d = 1.8, R = random(o.seed || 4); m.box(mat.white, w, .1, d, 0, 0, 0, { r: .03 }); for (const [x, z, a, b] of [[0, d / 2, w, .1], [0, -d / 2, w, .1], [w / 2, 0, .1, d], [-w / 2, 0, .1, d]]) m.box(mat.white, a, .75, b, x, .1, z, { r: .02 }); for (let i = 0; i < 9; i++) m.box([mat.cream, mat.white, mat.grey][i % 3], .5, .7 + R() * .25, .06, -.85 + (i % 5) * .42, .1, -.5 + (i / 5 | 0) * .7, { r: .01, ry: R() * 14 - 7 }); return { m, h: 1, r: 1.6 }; },
  layer(o) { const m = new M(), w = o.w || 3.6, d = 2.4, metal = mat[o.metal || 'silver'], R = random(o.seed || 9); m.box(metal, w, .26, d, 0, 0, 0, { r: .05 }); for (let i = 0; i < 18; i++) m.box(i % 4 ? mat.white : metal, .5, .12 + R() * .28, .5, -w / 2 + .45 + (i % 6) * (w - .9) / 5, .26, -d / 2 + .5 + (i / 6 | 0) * .7, { r: .04 }); return { m, h: .6, r: w * .6 }; },
  screen(o) { const m = new M(), w = o.w || 3.4, h = w * .6; m.box(mat.dark, .5, .08, .6, 0, 0, 0, { r: .03 }).box(mat.dark, .12, 1, .12, 0, .08, -.05).box(mat.black, w + .16, h + .16, .1, 0, 1, -.05, { r: .05 }); const pics = (o.pics || [o.draw]).map(p => typeof p === 'string' ? picture(p) : paint(1024, 614, (g, W, H) => p(g, W, H))); const cards = pics.map(tx => { const c = new T.Mesh(new T.PlaneGeometry(w, h), lit(tx, .95)); c.position.set(0, 1.08 + h / 2, .006); c.visible = false; return c; }); cards[0].visible = true; return { m, h: 1.2 + h, r: w * .6, cards, at: o.show || [0] }; },
  phone(o) { const m = new M(); m.box(mat.dark, 1.3, .16, .9, 0, 0, 0, { r: .05 }).box(mat.black, 1.05, 2.1, .1, 0, .14, -.1, { r: .1, rx: -8 }); const pics = (o.pics || [o.draw]).map(p => paint(420, 860, (g, W, H) => p(g, W, H))); const cards = pics.map(tx => { const c = new T.Mesh(new T.PlaneGeometry(.95, 1.96), lit(tx, .95)); c.position.set(0, 1.2, -.032); c.rotation.x = -8 * D; c.visible = false; return c; }); cards[0].visible = true; return { m, h: 2.3, r: .9, cards, at: o.show || [0] }; },
  vector(o) { const m = new M(), s = 2.3; m.box(mat.dark, s + .3, .18, s + .3, 0, 0, 0, { r: .05 }).box(mat.glass, s, s, s, 0, .18, 0, { r: .04 }); const R = random(o.seed || 3), C = [[-.5, .9, -.4], [.55, 1.5, .3], [.1, .7, .6], [-.35, 1.7, .45]], pts = []; for (let i = 0; i < 90; i++) { const c = C[i % 4], a = R() * 7, r = R() * .38, u = R() - .5; pts.push([c[0] + Math.cos(a) * r, .18 + c[1] + u * .5, c[2] + Math.sin(a) * r, 0, 1]); } const dot = new M().ball(beam(o.color || '#2f8fd6', 1.3), .055, 0, 0, 0, 1, 1, 1, [0, 0, 0], 8), sp = dot.stamp(pts); const q = new M().ball(beam('#f2480c', 2), .1, 0, 0, 0, 1, 1, 1, [0, 0, 0], 10).mesh(.55, 1.68, .3); q.visible = false; return { m, h: s + .3, r: s * .75, extra: [sp, q], live: (on, t) => { q.visible = on > .5; q.scale.setScalar(1 + Math.sin(t * 5) * .2); } }; },
  model(o) { const m = new M(); m.box(mat.dark, 1.8, 1.7, 1.8, 0, 0, 0, { r: .22 }); const ring = new M().ring(beam(o.color || '#f2480c', 1.6), .62, .05, 0, 0, 0, 0, 0).mesh(0, .9, .92); return { m, h: 1.75, r: 1.3, extra: [ring], live: (on, t) => { const k = .7 + on * .5 + Math.sin(t * 4) * .08 * on; ring.scale.setScalar(k); } }; },
  dag(o) { const m = new M(), N = o.tasks || [[-1.1, -.4], [-.2, -.6], [-.2, .35], [.75, -.1], [1.4, .45]], E = o.edges || [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4]]; m.box(mat.white, 3.4, .12, 2.1, 0, 0, 0, { r: .04 }); for (const [a, b] of E) m.rod(mat.dark, [N[a][0], .26, N[a][1]], [N[b][0], .26, N[b][1]], .025); for (const [x, z] of N) m.box(mat.grey, .5, .22, .34, x, .12, z, { r: .06 }); const on = new M().box(beam('#2f8f5b', 1.2), .52, .06, .36, 0, 0, 0, { r: .05 }), st = on.stamp(N.map(([x, z]) => [x, .35, z, 0, 0])); return { m, h: .6, r: 2, extra: [st], live: (k, t) => { N.forEach(([x, z], i) => st.set(i, x, .35, z, 0, k > .2 && ((t * 1.4) % (N.length + 1.5)) > i ? 1 : 0)); st.done(); } }; },
  gate(o) { const m = new M(); m.box(mat.dark, 1.8, 2.2, .22, 0, 0, 0, { r: .06 }).box(mat.dark, 1.1, .1, .7, 0, 0, 0); const mk = (ok) => { const c = new T.Mesh(new T.PlaneGeometry(1.5, 1.7), lit(paint(300, 340, (g, w, h) => { g.fillStyle = '#10191a'; g.fillRect(0, 0, w, h); g.fillStyle = ok ? '#2f8f5b' : '#d2382b'; g.beginPath(); g.arc(w / 2, 120, 72, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 16; g.lineCap = 'round'; g.beginPath(); if (ok) { g.moveTo(w / 2 - 34, 122); g.lineTo(w / 2 - 6, 150); g.lineTo(w / 2 + 38, 92); } else { g.moveTo(w / 2 - 28, 92); g.lineTo(w / 2 + 28, 148); g.moveTo(w / 2 + 28, 92); g.lineTo(w / 2 - 28, 148); } g.stroke(); mono(g, ok ? (o.pass || 'checks passed') : (o.fail || 'breaking change'), w / 2, 240, 25, '#fff', 600, 'center'); mono(g, o.cmd || 'ci', w / 2, 290, 18, '#9fb0ad', 500, 'center'); }), 1)); c.position.set(0, 1.12, .115); return c; }; const good = mk(true), bad = mk(false); bad.visible = false; return { m, h: 2.3, r: 1.2, extra: [good, bad], live: (k, t, s) => { bad.visible = s.warn > .5; good.visible = !bad.visible; } }; },
  doc(o) { const m = new M(), R = random(o.seed || 2); for (let i = 0; i < 3; i++) m.box(mat.white, 1.5, .05, 1.9, (R() - .5) * .2, .02 + i * .06, (R() - .5) * .2, { r: .01, ry: (R() - .5) * 16 }); m.card(print(paint(300, 380, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); mono(g, o.file || 'file', 20, 34, 24, '#10191a', 650); for (let i = 0; i < 11; i++) box(g, 20 + (i % 3) * 14, 70 + i * 26, 120 + ((i * 53) % 130), 10, '#c6cecb', 4); })), 1.46, 1.86, 0, .2, 0, { rx: -90 }); return { m, h: .3, r: 1.2 }; },
  card(o) { const m = new M(); m.box(mat.dark, 1.2, .1, .8, 0, 0, 0, { r: .04 }).box(mat.white, 1.7, 1.08, .05, 0, .1, 0, { r: .06, rx: -12 }).card(print(paint(340, 216, (g, w, h) => { box(g, 0, 0, w, h, '#fff', 14); g.fillStyle = '#10191a'; g.fillRect(0, 0, w, 44); text(g, o.title || 'Card', 16, 23, 20, '#fff', 650); for (let i = 0; i < 4; i++) box(g, 18, 64 + i * 26, 150 - i * 20, 10, '#c6cecb', 4); for (let y = 0; y < 7; y++) for (let x = 0; x < 7; x++) if ((x * 7 + y * 3 + x * y) % 3 || (x < 2 && y < 2) || (x > 4 && y < 2) || (x < 2 && y > 4)) g.fillRect(212 + x * 15, 62 + y * 15, 14, 14); })), 1.6, 1.0, 0, .66, .04, { rx: -12 }); return { m, h: 1.3, r: 1 }; }
};

/* ---------- the scene ---------- */
export function architecture(spec) {
  const N = spec.nodes, ids = Object.keys(N), C = spec.chapters, accent = spec.accent || '#f2480c';
  const footprint = id => { const n = N[id]; return n.r || ({ warehouse: 2.8, topic: 2.3, layer: 2.2, table: 1.8, screen: 2.1, dag: 2, vector: 1.7, bucket: 1.6 }[n.kind] || 1.3); };
  const key = (ch, i) => {
    const f = ch.focus || ids; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9, hy = 0;
    for (const id of f) { const [x, z] = N[id].at, r = footprint(id); x0 = Math.min(x0, x - r); x1 = Math.max(x1, x + r); z0 = Math.min(z0, z - r); z1 = Math.max(z1, z + r); hy = Math.max(hy, N[id].kind === 'screen' ? 2.6 : 1.4); }
    const l = [(x0 + x1) / 2, hy * .45, (z0 + z1) / 2], size = Math.max(x1 - x0, (z1 - z0) * 1.3, 5), v = ch.view || spec.view || [.38, .62, 1], n = Math.hypot(...v), d = (size * (i ? 1.9 : 1.32) + 4) * (ch.zoom || 1);
    return { p: [l[0] + v[0] / n * d, l[1] + v[1] / n * d, l[2] + v[2] / n * d], l, s: ch.s ?? .2, m: ch.m ?? spec.m ?? 1.45, lift: i ? 2 : 0 };
  };
  const look = { bg: spec.bg, fog: spec.fog || [70, 170], shadowSize: spec.shadow || 30, sunAt: [-16, 28, 20], sunPower: 2.6, hemi: .9, keys: C.map(key) };

  function build(stage) {
    const { scene } = stage, base = new M(), parts = {};
    // A clean floor with a faint grid, like a whiteboard the system is drawn on
    const [gx0, gx1, gz0, gz1] = ids.reduce(([a, b, c, d], id) => [Math.min(a, N[id].at[0]), Math.max(b, N[id].at[0]), Math.min(c, N[id].at[1]), Math.max(d, N[id].at[1])], [1e9, -1e9, 1e9, -1e9]);
    const GW = gx1 - gx0 + 140, GD = gz1 - gz0 + 140, grid = paint(1024, 1024, (g, w, h) => { g.fillStyle = spec.floor || '#fbfcfb'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(16,25,26,.07)'; g.lineWidth = 2; for (let i = 0; i <= 16; i++) { g.beginPath(); g.moveTo(i * w / 16, 0); g.lineTo(i * w / 16, h); g.stroke(); g.beginPath(); g.moveTo(0, i * h / 16); g.lineTo(w, i * h / 16); g.stroke(); } }, { rep: [GW / 8, GD / 8] });
    const fm = new T.MeshStandardMaterial({ map: grid, roughness: .9 }); fm.userData.ground = true;
    base.box(fm, GW, .14, GD, (gx0 + gx1) / 2, -.14, (gz0 + gz1) / 2, { r: .07 });
    (spec.zones || []).forEach(z => { const [x, zz, w, d] = z.box; base.box(mat[z.mat || 'white'], w, .04, d, x, 0, zz, { r: .2 }).card(print(paint(900, 110, (g, W, H) => text(g, z.name, 10, H / 2, 64, '#53605d', 620)), { transparent: true, depthWrite: false }), Math.min(w * .9, 9), 1.1, x - w / 2 + Math.min(w * .9, 9) / 2 + .3, .05, zz + d / 2 - .75, { rx: -90 }); });

    const glows = [], lights = new T.Group(); scene.add(lights);
    for (const id of ids) {
      const n = N[id], b = PARTS[n.kind](n), [x, z] = n.at, ry = n.turn || 0; parts[id] = b;
      base.add(b.m, x, 0, z, ry);
      const L = label(n.name, n.sub, spec.lightLabels ? 0 : 1), lw = 2.7, lz = b.r + .7, c = Math.cos(ry * D), s = Math.sin(ry * D), lx = x + s * lz, lzz = z + c * lz;
      base.box(mat.dark, lw + .12, .1, .55, lx, 0, lzz - .15 * c, { r: .04, ry }).card(L, lw, lw * 200 / 640, lx, .52, lzz, { rx: -38, ry });
      base.box(mat.cream, b.r * 1.7, .05, b.r * 1.7, x, 0, z, { r: .25, ry });
      (b.glow || []).forEach(([gx, gy, gz]) => glows.push([x + gx * c + gz * s, gy, z - gx * s + gz * c, id]));
      for (const o of [...(b.extra || []), ...(b.cards || [])]) { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry * D; g.add(o); lights.add(g); }
    }
    scene.add(base.mesh());
    const led = new M().ball(beam('#3cf0a0', 1.6), .05, 0, 0, 0, 1, 1, 1, [0, 0, 0], 8).stamp(glows.map(g => [g[0], g[1], g[2]])); scene.add(led);

    // Links: a cable from one part to the next, with data travelling along it when the chapter uses it
    const port = (id, other) => { const [x, z] = N[id].at, [ox, oz] = N[other].at, a = Math.atan2(ox - x, oz - z), r = footprint(id) * .78; return [x + Math.sin(a) * r, .14, z + Math.cos(a) * r]; };
    const links = (spec.links || []).map(([a, b, o = {}]) => { const A = port(a, b), B = port(b, a), mid = [(A[0] + B[0]) / 2, (o.arc ?? .9) + .14, (A[2] + B[2]) / 2]; return { a, b, c: curve([A, mid, B]), pts: [A, mid, B], id: a + '>' + b }; });
    const wires = new M(); links.forEach(l => wires.path(mat.dark, l.pts, .045, 30, 6)); scene.add(wires.mesh());
    const K = 9, dots = new M().box(beam(accent, 1.8), .26, .14, .14, 0, 0, 0, { r: .05 }).stamp(Array(links.length * K).fill([0, -20, 0])); scene.add(dots);

    // Status rings under parts: orange for the focus, red for trouble, green for fixed
    const ring = col => new M().ring(beam(col, 1.3), 1, .032, 0, 0, 0, 90, 0).stamp(ids.map(() => [0, -20, 0]));
    const rOn = ring(accent), rBad = ring('#ff3322'), rOk = ring('#2fbf6b'); scene.add(rOn, rBad, rOk);

    const has = (list, x) => list && list.includes(x), near = (c, j) => 1 - sseg(Math.abs(c - j), .45, .95);
    const v = new T.Vector3();
    return (c, t) => {
      const W = C.map((_, j) => near(c, j));
      const st = id => { let on = 0, warn = 0, ok = 0; C.forEach((ch, j) => { if (has(ch.on, id) || has(ch.focus, id) && ch.focusGlow !== false && j) on = Math.max(on, W[j]); if (has(ch.warn, id)) warn = Math.max(warn, W[j]); if (has(ch.ok, id)) ok = Math.max(ok, W[j]); }); return { on, warn, ok }; };
      links.forEach((l, i) => {
        let k = 0; C.forEach((ch, j) => { if (has(ch.flow, l.id) || ch.flow === 'all') k = Math.max(k, W[j]); else if (spec.keep !== false && c > j + .5 && C.slice(0, j + 1).some(x => has(x.flow, l.id))) k = Math.max(k, .3); });
        for (let q = 0; q < K; q++) { const u = (q / K + t * .16 * (.4 + k)) % 1; if (k > .05) { l.c.getPointAt(u, v); dots.set(i * K + q, v.x, v.y + .04, v.z, 0, Math.min(1, k * 1.3)); } else dots.set(i * K + q, 0, -20, 0); }
      }); dots.done();
      ids.forEach((id, i) => {
        const s = st(id), [x, z] = N[id].at, r = footprint(id) * .92, p = 1 + Math.sin(t * 3 + i) * .03;
        s.on > .05 && s.warn < .5 ? rOn.set(i, x, .04, z, 0, r * p * (.8 + .2 * s.on)) : rOn.set(i, 0, -20, 0);
        s.warn > .05 ? rBad.set(i, x, .05, z, 0, r * (1.04 + Math.sin(t * 7) * .04) * s.warn) : rBad.set(i, 0, -20, 0);
        s.ok > .05 && s.warn < .5 ? rOk.set(i, x, .06, z, 0, r * 1.08 * s.ok) : rOk.set(i, 0, -20, 0);
        const b = parts[id]; if (b.live) b.live(Math.max(s.on, s.warn, .15), t, s);
        if (b.cards) { const n = Math.round(c); let show = 0; b.at.forEach((a, k) => { if (n >= a) show = k; }); b.cards.forEach((cd, k) => cd.visible = k === show); }
      });
      rOn.done(); rBad.done(); rOk.done();
    };
  }
  return { look, build };
}
