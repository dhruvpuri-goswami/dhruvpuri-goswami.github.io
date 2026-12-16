/* The props. Real-world sizes in metres; every object stands on y = 0 and faces +z. */
import { M, mat, paint, text, lit, print, sign, beam, speckle, curve } from './kit.js';
import { T, random } from './core.js';

const once = f => { const c = new Map(); return (...a) => { const k = JSON.stringify(a); if (!c.has(k)) c.set(k, f(...a)); return c.get(k); }; };
const sin = a => Math.sin(a * Math.PI / 180), cos = a => Math.cos(a * Math.PI / 180);

/* ---------- people ---------- */
const POSE = {
  stand: { hip: 0, armL: [4, 12], armR: [2, 10] }, talk: { armL: [28, 70], armR: [6, 20] }, hold: { armL: [38, 62], armR: [38, 62] }, reach: { armL: [8, 14], armR: [74, 12] }, tablet: { armL: [30, 82], armR: [44, 70] },
  walk: { legL: [24, -4], legR: [-20, -22], armL: [-22, 14], armR: [24, 22] }, push: { legL: [18, -6], legR: [-26, -14], armL: [62, 24], armR: [62, 24], lean: 9 }, sit: { sit: true, armL: [42, 58], armR: [42, 58] }, lever: { armL: [4, 12], armR: [58, 40], lean: 4 }
};
export const person = once((pose = 'stand', o = {}) => {
  const { top = 'shirt', legs = 'slate', skin = 'skinB', hair = 'hair', vest = false, hat = null, headset = false, woman = false, tie = false, s = 1 } = o, P = POSE[pose], m = new M(), sk = mat[skin], tp = mat[top], lg = mat[legs];
  const lean = P.lean || 0, hipY = P.sit ? .5 : .92, up = (y, z = 0) => [0, hipY + y * cos(lean) - z * sin(lean), y * sin(lean) + z * cos(lean)], off = (p, x) => [p[0] + x, p[1], p[2]];
  for (const [x, l] of [[-.1, P.legL || [0, 0]], [.1, P.legR || [0, 0]]]) {
    const a = P.sit ? 86 : l[0], b = P.sit ? 2 : l[1], h = [x, hipY - .02, 0], k = [x * 1.08, h[1] - .43 * cos(a), .43 * sin(a)], f = [x * 1.1, k[1] - .42 * cos(b), k[2] + .42 * sin(b)];
    m.limb(lg, h, k, .083).limb(lg, k, f, .062).box(mat.black, .1, .08, .27, f[0], Math.max(0, f[1] - .08), f[2] + .055, { r: .035 });
  }
  if (woman && !P.sit) m.put(new T.CylinderGeometry(.155, .25, .62, 24), tp, new T.Matrix4().makeTranslation(0, hipY - .22, 0));
  // Torso: one smooth form from waist to shoulders
  const tor = new T.LatheGeometry([[.001, -.07], [.15, -.06], [.163, .04], [.15, .17], [.168, .32], [.185, .43], [.17, .5], [.1, .55], [.055, .575], [.001, .58]].map(p => new T.Vector2(...p)), 24), q = new T.Matrix4().makeRotationX(lean * Math.PI / 180).setPosition(0, hipY, 0).scale(new T.Vector3(1.08, 1, .68));
  m.put(tor, tp, q);
  if (vest) { const v = new T.Matrix4().makeRotationX(lean * Math.PI / 180).setPosition(0, hipY, 0); m.put(new T.CylinderGeometry(.2, .18, .46, 24, 1), mat.hivis, v.clone().multiply(new T.Matrix4().makeTranslation(0, .24, 0)).scale(new T.Vector3(1.04, 1, .7))); for (const y of [.12, .3]) m.put(new T.CylinderGeometry(.199, .194, .05, 24, 1), mat.steel, v.clone().multiply(new T.Matrix4().makeTranslation(0, y, 0)).scale(new T.Vector3(1.05, 1, .71))); }
  for (const [x, a] of [[-.225, P.armL], [.225, P.armR]]) {
    const sh = off(up(.46), x), el = [sh[0] * 1.08, sh[1] - .27 * cos(a[0]), sh[2] + .27 * sin(a[0])], t = a[0] + a[1], w = [el[0] * (a[1] > 40 ? .74 : 1), el[1] - .25 * cos(t), el[2] + .25 * sin(t)];
    m.limb(tp, sh, el, .052).limb(woman ? sk : tp, el, w, .04).ball(sk, .048, w[0], w[1] - .02 * cos(t), w[2] + .035 * sin(t) + .01, .85, 1.1, .9);
  }
  const n = up(.6), hd = up(.755, .015); m.limb(sk, up(.54), n, .052).ball(sk, .108, ...hd, .86, 1.12, .98, [0, 0, 0], 20).ball(sk, .022, hd[0], hd[1] - .01, hd[2] + .108, .8, 1, .8);
  if (hat) { m.ball(mat[hat], .128, hd[0], hd[1] + .045, hd[2] - .004, .95, .82, 1.06, [0, 0, 0], 20).cyl(mat[hat], .15, .012, hd[0], hd[1] + .035, hd[2] + .03, { seg: 24 }); }
  else { m.ball(mat[hair], .118, hd[0], hd[1] + .03, hd[2] - .022, .9, 1.02, .98, [-14, 0, 0], 20); if (woman) m.ball(mat[hair], .062, hd[0], hd[1] - .03, hd[2] - .135, 1, 1.2, 1); }
  if (headset) { m.ring(mat.black, .112, .009, hd[0], hd[1] + .012, hd[2]).cyl(mat.black, .036, .03, hd[0] - .105, hd[1] - .005, hd[2], { axis: 'x' }).cyl(mat.black, .036, .03, hd[0] + .105, hd[1] - .005, hd[2], { axis: 'x' }).path(mat.black, [[.11, hd[1] - .01, hd[2]], [.1, hd[1] - .07, hd[2] + .07], [.045, hd[1] - .075, hd[2] + .118]], .006, 10, 6); }
  if (pose === 'tablet') m.box(mat.black, .24, .012, .17, 0, hipY + .22, .4, { rx: -30, r: .005 });
  const out = new M(); return out.add(m, 0, 0, 0, 0, s);
});

/* ---------- server room ---------- */
const front = once((kind) => paint(512, 1792, (g, w, h) => { // a rack's face, drawn unit by unit
  g.fillStyle = '#0c1011'; g.fillRect(0, 0, w, h); const R = random(kind * 31 + 5); let y = 18;
  while (y < h - 60) {
    const t = R(), u = t < .16 ? 46 : t < .7 ? 88 : 132; if (y + u > h - 12) break;
    const q = g.createLinearGradient(0, y, 0, y + u); q.addColorStop(0, '#333c3f'); q.addColorStop(.12, '#1d2426'); q.addColorStop(1, '#14191b'); g.fillStyle = q; g.fillRect(16, y, w - 32, u - 5);
    g.fillStyle = '#59666a'; g.fillRect(22, y + 8, 9, u - 22); g.fillRect(w - 31, y + 8, 9, u - 22);
    if (u === 46) for (let i = 0; i < 24; i++) { g.fillStyle = '#050707'; g.fillRect(48 + i * 15.5, y + 12, 12, 16); g.fillStyle = R() > .3 ? '#2fbf7c' : '#ff8a2a'; g.fillRect(48 + i * 15.5, y + 8, 4, 3); }
    else if (u === 88) for (let i = 0; i < 8; i++) { const x = 44 + i * 47; g.fillStyle = '#0a0d0e'; g.fillRect(x, y + 9, 43, u - 24); g.strokeStyle = '#465155'; g.strokeRect(x + 2, y + 11, 39, u - 28); for (let k = 0; k < 5; k++) { g.fillStyle = '#2b3437'; g.fillRect(x + 7, y + 20 + k * 9, 24, 4); } g.fillStyle = R() > .12 ? '#3cf0a0' : '#ff9a3a'; g.fillRect(x + 34, y + 18, 4, 4); }
    else { g.fillStyle = '#0a0d0e'; g.fillRect(44, y + 10, 300, u - 26); g.fillStyle = '#2a3336'; for (let a = 0; a < 25; a++) for (let b = 0; b < 8; b++) { g.beginPath(); g.arc(52 + a * 12, y + 20 + b * 12 + (a % 2) * 5, 3.6, 0, 7); g.fill(); } g.fillStyle = '#0a0d0e'; g.fillRect(356, y + 10, 100, u - 26); for (let k = 0; k < 4; k++) { g.fillStyle = R() > .2 ? '#3cf0a0' : '#ff9a3a'; g.fillRect(368 + k * 20, y + 24, 6, 6); } g.fillStyle = '#7b898d'; g.fillRect(368, y + 46, 74, 5); g.fillRect(368, y + 60, 48, 5); }
    y += u;
  }
}));
const leds = once((kind) => paint(512, 1792, (g, w, h) => { const src = front(kind).image; g.drawImage(src, 0, 0); const d = g.getImageData(0, 0, w, h), p = d.data; for (let i = 0; i < p.length; i += 4) { const on = (p[i + 1] > 170 && p[i] < 120) || (p[i] > 240 && p[i + 2] < 90); if (!on) p[i] = p[i + 1] = p[i + 2] = 0; } g.putImageData(d, 0, 0); }));
const face = once((kind, glow) => new T.MeshStandardMaterial({ map: front(kind), emissiveMap: leds(kind), emissive: '#fff', emissiveIntensity: glow, roughness: .45, metalness: .35 }));
export const rack = once((kind = 0, glow = 1.6, body = 'panel') => {
  const m = new M(), b = mat[body]; m.box(b, .6, .06, 1.05, 0, 0, 0).box(b, .6, .05, 1.05, 0, 2.15, 0).box(b, .03, 2.1, 1.02, -.285, .05, 0).box(b, .03, 2.1, 1.02, .285, .05, 0).box(mat.black, .54, 2.1, .9, 0, .05, -.06).card(face(kind, glow), .54, 2.08, 0, 1.1, .41);
  for (const x of [-.262, .262]) m.box(mat.iron, .03, 2.08, .03, x, .06, .44, { r: .004 });
  for (let i = 0; i < 6; i++) m.box(mat.iron, .018, .12, .03, i % 2 ? .225 : -.225, .25 + i * .32, .43, { r: .006 });
  return m.box(b, .4, .03, .5, 0, 2.2, -.1).cyl(mat.black, .03, .05, -.24, -.0, .42, { seg: 10 }).cyl(mat.black, .03, .05, .24, 0, .42, { seg: 10 });
});
/* The old system: beige cabinets, tape reels, a green terminal */
export const mainframe = once(() => {
  const m = new M(); for (let i = 0; i < 3; i++) {
    const x = i * .92; m.box(mat.cream, .88, 1.9, .8, x, .04, 0, { r: .02 }).box(mat.dark, .88, .05, .8, x, 0, 0).box(mat.blue, .88, .1, .82, x, 1.78, 0);
    if (i < 2) { m.box(mat.dark, .72, .82, .03, x, .86, .4).card(mat.glass, .7, .8, x, 1.27, .42); for (const [dx, y] of [[-.17, 1.42], [.17, 1.12]]) m.cyl(mat.steel, .15, .02, x + dx, y, .43, { axis: 'z', seg: 28 }).cyl(mat.maroon, .12, .024, x + dx, y, .432, { axis: 'z', seg: 28 }).cyl(mat.white, .04, .03, x + dx, y, .436, { axis: 'z' }); m.rod(mat.maroon, [x - .05, 1.36, .44], [x + .05, 1.18, .44], .004); }
    else for (let r = 0; r < 5; r++) for (let c = 0; c < 6; c++) m.box((r * c) % 4 === 1 ? mat.amber : mat.mid, .07, .05, .02, x - .26 + c * .105, 1.1 + r * .11, .405, { r: .005 });
    for (let k = 0; k < 6; k++) m.box(mat.mid, .7, .012, .01, x, .2 + k * .06, .402, { r: 0 });
  } return m;
});
export const cart = once(() => { const m = new M(); m.box(mat.orange, .8, .04, 1.2, 0, .14, 0).rod(mat.steel, [-.34, .16, -.56], [-.34, 1.02, -.6], .018).rod(mat.steel, [.34, .16, -.56], [.34, 1.02, -.6], .018).rod(mat.steel, [-.34, 1.02, -.6], [.34, 1.02, -.6], .018); for (const x of [-.32, .32]) for (const z of [-.48, .48]) m.cyl(mat.rubber, .07, .035, x, .07, z, { axis: 'x' }); return m; });

/* ---------- screens ---------- */
const PAL = ['#ff5a1f', '#1fb5ad', '#f2b61c', '#7fa6b8', '#e8eceb'];
export const dash = once((kind = 0, light = false, alert = false) => paint(768, 480, (g, w, h) => {
  const R = random(kind * 97 + 11), bg = light ? '#f7f8f6' : '#0d1517', ink = light ? '#16201f' : '#dfe7e5', dim = light ? '#d9dedb' : '#24322f'; g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = dim; g.fillRect(28, 26, 170, 14); g.fillRect(28, 50, 96, 8); g.fillRect(w - 110, 26, 82, 22);
  const k = kind % 6, c = alert ? '#ff3b26' : PAL[kind % 3];
  if (k === 0) { for (let i = 0; i < 14; i++) { const v = 60 + R() * 120 + i * 10; g.fillStyle = alert && i === 9 ? '#ff3b26' : i % 3 ? PAL[1] : PAL[3]; const b = alert && i === 9 ? 330 : v; g.fillRect(34 + i * 51, h - 34 - b, 34, b); } }
  else if (k === 1) { for (let s = 0; s < 2; s++) { g.beginPath(); for (let i = 0; i <= 40; i++) { const y = h - 90 - i * 4 * (s ? .6 : 1) - 60 * Math.sin(i / 4 + s * 2) * R() * .6 - s * 50; i ? g.lineTo(30 + i * 17.6, y) : g.moveTo(30, y); } g.strokeStyle = s ? PAL[3] : c; g.lineWidth = 7; g.lineJoin = 'round'; g.stroke(); } for (let i = 0; i < 5; i++) { g.fillStyle = dim; g.fillRect(30, 110 + i * 80, w - 60, 2); } }
  else if (k === 2) { let a = -1.5; [.42, .27, .19, .12].forEach((v, i) => { g.beginPath(); g.arc(230, 280, 130, a, a + v * 6.283); g.lineWidth = 56; g.strokeStyle = PAL[i]; g.stroke(); a += v * 6.283; }); for (let i = 0; i < 4; i++) { g.fillStyle = PAL[i]; g.fillRect(450, 160 + i * 64, 26, 26); g.fillStyle = dim; g.fillRect(494, 164 + i * 64, 120 + R() * 110, 18); } }
  else if (k === 3) { for (let r = 0; r < 8; r++) { g.fillStyle = r % 2 ? bg : light ? '#eceeeb' : '#131e20'; g.fillRect(28, 92 + r * 45, w - 56, 45); for (let i = 0; i < 4; i++) { g.fillStyle = i === 3 ? PAL[r % 3] : dim; g.fillRect(44 + i * 180, 107 + r * 45, i === 3 ? 50 + R() * 90 : 70 + R() * 70, 14); } } }
  else if (k === 4) { const P = [[110, 260], [270, 150], [270, 360], [450, 110], [450, 250], [450, 390], [640, 180], [640, 330]]; g.lineWidth = 5; g.strokeStyle = light ? '#b9c3bf' : '#3a4c48'; [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [4, 6], [3, 6], [5, 7], [4, 7]].forEach(([a, b]) => { g.beginPath(); g.moveTo(...P[a]); g.bezierCurveTo(P[a][0] + 90, P[a][1], P[b][0] - 90, P[b][1], ...P[b]); g.stroke(); }); P.forEach((p, i) => { g.fillStyle = i ? PAL[i % 4] : c; g.beginPath(); g.roundRect(p[0] - 48, p[1] - 22, 96, 44, 8); g.fill(); }); }
  else { text(g, ['98.2%', '24 ms', '1.4M'][(kind / 6 | 0) % 3], 34, 170, 110, ink, 650); g.beginPath(); for (let i = 0; i <= 50; i++) { const y = 390 - 60 * Math.abs(Math.sin(i / 5)) - R() * 30; i ? g.lineTo(30 + i * 14.2, y) : g.moveTo(30, y); } g.strokeStyle = c; g.lineWidth = 6; g.stroke(); g.lineTo(w - 30, h - 20); g.lineTo(30, h - 20); g.globalAlpha = .18; g.fillStyle = c; g.fill(); g.globalAlpha = 1; }
}));
export const glass = once((kind, light, alert, power = 1) => lit(dash(kind, light, alert), power));
export const monitor = (screen, w = .62) => new M().box(mat.black, w, w * .6, .028, 0, .16, 0, { r: .008 }).card(screen, w - .024, w * .6 - .024, 0, .16 + w * .3, .016).box(mat.iron, .05, .2, .03, 0, .01, -.03).box(mat.iron, .24, .012, .17, 0, 0, -.02);
export const chair = once((c = 'slate') => { const m = new M(); m.box(mat[c], .48, .08, .46, 0, .44, 0, { r: .038 }).box(mat[c], .44, .5, .07, 0, .58, -.24, { r: .034, rx: 8 }).cyl(mat.iron, .025, .32, 0, .12, 0); for (let i = 0; i < 5; i++) m.rod(mat.black, [0, .12, 0], [.27 * cos(i * 72), .06, .27 * sin(i * 72)], .016).ball(mat.black, .032, .27 * cos(i * 72), .032, .27 * sin(i * 72), 1, 1, 1, [0, 0, 0], 8); return m; });
/* A desk seen from behind the person sitting at it: screens face -z */
export const desk = once((w = 1.5, screens = [1], light = false, top = 'wood') => {
  const m = new M(); m.box(mat[top], w, .04, .75, 0, .71, 0, { r: .01 }); for (const x of [-w / 2 + .06, w / 2 - .06]) m.box(mat.dark, .05, .71, .6, x, 0, 0);
  const n = screens.length; screens.forEach((k, i) => { const a = (i - (n - 1) / 2); m.add(monitor(glass(k, light)), a * .66, .75, .14 + Math.abs(a) * -.03, 180 + a * 16); });
  return m.box(mat.dark, .42, .018, .14, 0, .75, -.2, { r: .006 }).box(mat.black, .06, .025, .1, .32, .75, -.2, { r: .012 }).cyl(mat.white, .036, .09, -w / 2 + .24, .75, -.12);
});

/* ---------- freight ---------- */
export const tagged = once((t, bg = '#fff', fg = '#16201f') => print(paint(256, 160, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); text(g, t, 18, 42, t.length > 9 ? 30 : 38, fg, 700); g.fillStyle = fg; const R = random(t.length * 7 + 3); for (let x = 18; x < w - 20;) { const b = 2 + R() * 6; g.fillRect(x, 74, b, 62); x += b + 2 + R() * 5; } })));
export const parcel = once((w = .42, h = .3, d = .36, label = null) => { const m = new M(); m.box(mat.card, w, h, d, 0, 0, 0, { r: .008 }).box(mat.cream, w * .16, .004, d + .004, 0, h - .002, 0, { r: 0 }).box(mat.cream, w * .16, h * .3, .004, 0, h * .7, d / 2, { r: 0 }); if (label) m.card(tagged(label), Math.min(.26, w * .6), Math.min(.16, h * .6), w * .14, h * .42, d / 2 + .004); return m; });
export const pallet = once(() => { const m = new M(); for (let i = 0; i < 6; i++) m.box(mat.wood, 1.2, .022, .13, 0, .122, -.43 + i * .172, { r: .004 }); for (const x of [-.54, 0, .54]) { m.box(mat.wood, .1, .022, 1, x, .1, 0, { r: .004 }).box(mat.wood, .1, .022, 1, x, 0, 0, { r: .004 }); for (const z of [-.43, 0, .43]) m.box(mat.wood, .1, .08, .13, x, .022, z, { r: .004 }); } return m; });
export const wheel = (m, x, y, z, r = .46, w = .26) => { m.cyl(mat.rubber, r, w, x, y, z, { axis: 'z', seg: 30 }).cyl(mat.steel, r * .56, w + .012, x, y, z, { axis: 'z', seg: 24 }).cyl(mat.iron, r * .2, w + .05, x, y, z, { axis: 'z' }); for (let i = 0; i < 6; i++) m.cyl(mat.dark, r * .07, w + .03, x + r * .38 * cos(i * 60), y + r * .38 * sin(i * 60), z, { axis: 'z', seg: 8 }); return m; };
/* Long side faces z */
export const container = once((color = 'orange', label = '', fg = '#fff', L = 6.06) => {
  const m = new M(), c = mat[color], H = 2.5, W = 2.44, rib = (n, len) => { const p = []; for (let i = 0; i < n; i++) { const a = i / n * len, s = len / n; p.push([a, 0], [a + s * .35, 0], [a + s * .5, .045], [a + s * .85, .045]); } p.push([len, 0], [len, -.03], [0, -.03]); return p; };
  for (const z of [-1, 1]) m.plate(c, rib(22, L - .24), H - .3, -(L / 2 - .12), H / 2 + .0, z * (W / 2 - .06), { rx: -90, bevel: 0, ry: 0 });
  m.parts.slice(-2).forEach((p, i) => { p.matrix = new T.Matrix4().makeRotationX(Math.PI / 2).premultiply(new T.Matrix4().makeRotationY(i ? 0 : Math.PI)).premultiply(new T.Matrix4().makeTranslation(i ? -(L / 2 - .12) : L / 2 - .12, H / 2, i ? W / 2 - .07 : -W / 2 + .07)); });
  m.box(c, L - .1, .05, W - .1, 0, H - .08, 0).box(mat.dark, L - .1, .08, W - .1, 0, .04, 0);
  for (const x of [-1, 1]) for (const z of [-1, 1]) { m.box(c, .12, H, .12, x * (L / 2 - .06), 0, z * (W / 2 - .06)); for (const y of [0, H - .12]) m.box(mat.iron, .18, .12, .17, x * (L / 2 - .09), y, z * (W / 2 - .08)); }
  for (const y of [.02, H - .14]) for (const z of [-1, 1]) m.box(c, L, .12, .1, 0, y, z * (W / 2 - .05)); for (const x of [-1, 1]) for (const y of [.02, H - .14]) m.box(c, .1, .12, W, x * (L / 2 - .05), y, 0);
  for (const z of [-.58, .58]) { m.box(c, .05, H - .3, 1.1, L / 2 - .04, .14, z); for (const d of [-.3, .3]) m.rod(mat.steel, [L / 2 + .01, .1, z + d], [L / 2 + .01, H - .1, z + d], .018).box(mat.steel, .03, .04, .3, L / 2 + .02, 1.05, z + d * .6); }
  m.box(c, .05, H - .3, W - .2, -L / 2 + .05, .14, 0);
  if (label) for (const z of [1, -1]) m.card(sign(label, { w: 1024, h: 256, fg, px: label.length > 11 ? 120 : 150 }), 4, 1, 0, 1.45, z * (W / 2 + .002), { ry: z > 0 ? 0 : 180 });
  return m;
});
/* Drives toward +x */
export const truck = once((color = 'white', load = 'orange', label = '', fg = '#fff') => {
  const m = new M(), c = mat[color];
  m.box(mat.dark, 9.6, .22, .9, -.8, .82, 0).add(container(load, label, fg), -2.2, 1.04, 0);
  m.plate(c, [[0, 0], [2.1, 0], [2.14, .9], [1.86, 2.2], [1.6, 2.36], [0, 2.4]], 2.36, 1.75, .72, 0, { bevel: .06 }).box(c, 1.1, .5, 2.2, 2.5, 3.05, 0, { r: .16 });
  m.plate(mat.window, [[0, 0], [.2, 0], [-.1, 1.05], [-.28, 1.05]], 2.12, 3.83, 1.74, 0, { bevel: .01 }); for (const z of [-1.19, 1.19]) m.plate(mat.window, [[0, 0], [1.1, 0], [.9, .95], [0, .95]], .03, 2.5, 1.78, z, { bevel: .005 }).box(mat.black, .12, .42, .2, 3.95, 2, z * 1.12, { r: .04 }).box(mat.steel, .2, .03, .03, 2.65, 1.55, z * 1.01);
  m.box(mat.dark, .16, .5, 2.3, 3.88, .46, 0, { r: .05 }).box(mat.black, .05, .5, 1.5, 3.95, 1.1, 0); for (let i = 0; i < 4; i++) m.box(mat.steel, .03, .03, 1.46, 3.98, 1.16 + i * .12, 0); for (const z of [-.92, .92]) m.box(mat.lamp, .04, .16, .3, 3.97, .86, z, { r: .02 });
  for (const z of [-1, 1]) { wheel(m, 3.05, .48, z * 1.02); for (const x of [.95, -3.1, -4.3]) wheel(m, x, .48, z * 1.0); m.box(mat.dark, 1.3, .42, .5, -.7, .5, z * .9, { r: .05 }).box(mat.dark, 1, .05, .3, 3.05, 1.02, z * 1.04, { r: .02 }); } return m.cyl(mat.chrome, .07, 1.6, 1.6, 1.4, -1);
});
export const van = once((color = 'white', label = '', fg = '#16201f') => {
  const m = new M(), c = mat[color]; m.plate(c, [[-2.4, .42], [2.3, .42], [2.42, .62], [2.36, 1.08], [1.55, 1.3], [.95, 2.16], [.6, 2.3], [-2.3, 2.3], [-2.42, 2.1]], 1.86, 0, 0, 0, { bevel: .07 });
  m.plate(mat.window, [[1.5, 1.28], [1.6, 1.28], [1.02, 2.08], [.92, 2.08]], 1.6, .06, .04, 0, { bevel: .01 }); for (const z of [-1, 1]) { m.plate(mat.window, [[.1, 1.32], [1.26, 1.32], [.82, 2.02], [.1, 2.02]], .02, 0, 0, z * .945, { bevel: 0 }).box(mat.dark, 4.5, .1, .04, 0, .5, z * .93).box(mat.mid, .012, 1.5, .01, 0, .6, z * .942, { r: 0 }).box(mat.black, .1, .2, .16, 1.38, 1.3, z * 1.04, { r: .03 }); for (const x of [-1.5, 1.5]) { m.cyl(mat.black, .42, .1, x, .38, z * .9, { axis: 'z', seg: 28 }); wheel(m, x, .34, z * .84, .34, .2); } if (label) m.card(sign(label, { w: 1024, h: 256, fg, px: 130 }), 2, .5, -1.15, 1.5, z * .945, { ry: z > 0 ? 0 : 180 }); m.box(mat.lamp, .05, .16, .3, 2.4, .78, z * .66, { r: .03 }); }
  return m.box(mat.dark, .1, .2, 1.84, 2.42, .4, 0, { r: .04 });
});
export const car = once((color = 'blue') => { const m = new M(), c = mat[color]; m.plate(c, [[-2.05, .34], [2.05, .34], [2.1, .62], [1.9, .82], [1, .9], [-1.9, .95], [-2.1, .8]], 1.7, 0, 0, 0, { bevel: .07 }).plate(mat.window, [[-1.55, .9], [.95, .88], [.35, 1.4], [-1.05, 1.42]], 1.5, 0, 0, 0, { bevel: .05 }).plate(c, [[-1.1, 1.38], [.36, 1.36], [.3, 1.44], [-1.02, 1.47]], 1.44, 0, 0, 0, { bevel: .03 }); for (const x of [-1.3, 1.3]) for (const z of [-.76, .76]) wheel(m, x, .32, z, .32, .2); return m; });

/* ---------- factory ---------- */
export const conveyor = once((L = 6, w = .8, h = .8) => {
  const m = new M(); m.box(mat.rubber, L, .03, w - .06, 0, h - .03, 0, { r: .01 }).box(mat.rubber, L, .02, w - .1, 0, h - .2, 0, { r: .005 }); for (const z of [-1, 1]) { m.box(mat.steel, L + .1, .16, .04, 0, h - .16, z * w / 2, { r: .008 }).box(mat.yellow, L + .1, .03, .05, 0, h + .02, z * w / 2, { r: .008 }); for (let x = -L / 2 + .3; x <= L / 2 - .2; x += 1.35) m.box(mat.iron, .07, h - .16, .07, x, 0, z * (w / 2 - .04)).box(mat.iron, .16, .015, .16, x, 0, z * (w / 2 - .04)).rod(mat.iron, [x, .25, -w / 2], [x, .25, w / 2], .018); }
  for (let x = -L / 2 + .12; x < L / 2; x += .3) m.cyl(mat.steel, .045, w - .07, x, h - .11, 0, { axis: 'z', seg: 12 }); return m.cyl(mat.steel, .085, w - .06, -L / 2, h - .1, 0, { axis: 'z' }).cyl(mat.steel, .085, w - .06, L / 2, h - .1, 0, { axis: 'z' }).box(mat.orange, .36, .26, .3, L / 2 - .4, h - .46, w / 2 + .14, { r: .04 });
});
export const ingot = once((c = 'brass') => new M().plate(mat[c], [[-.1, 0], [.1, 0], [.072, .085], [-.072, .085]], .36, 0, 0, 0, { bevel: .008 }));
export const railing = (m, pts, y = 0, c = 'yellow') => { for (let i = 0; i < pts.length - 1; i++) { const [a, b] = [pts[i], pts[i + 1]], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.2)); for (const h of [.55, 1.05]) m.rod(mat[c], [a[0], y + h, a[1]], [b[0], y + h, b[1]], .02); for (let k = 0; k <= n; k++) { const x = a[0] + (b[0] - a[0]) * k / n, z = a[1] + (b[1] - a[1]) * k / n; m.rod(mat[c], [x, y, z], [x, y + 1.05, z], .02); } } return m; };
export const gate = once((label = '') => { const m = new M(); for (const z of [-.75, .75]) m.box(mat.white, .5, 1.9, .16, 0, 0, z, { r: .03 }).box(mat.dark, .52, .2, .18, 0, 0, z); m.box(mat.white, .5, .34, 1.66, 0, 1.72, 0, { r: .04 }).box(mat.orange, .52, .05, 1.68, 0, 1.68, 0); if (label) m.card(sign(label, { fg: '#16201f', px: 64 }), 1.1, .275, .252, 1.9, 0, { ry: 90 }); m.box(mat.black, .06, .34, .46, .2, 1.1, .92, { r: .01, ry: 20 }); return m; });
export const bin = once((c = 'teal') => new M().plate(mat[c], [[-.5, .5], [-.42, 0], [.42, 0], [.5, .5], [.46, .5], [.39, .05], [-.39, .05], [-.46, .5]], .8, 0, 0, 0, { bevel: 0 }).box(mat[c], .84, .46, .03, 0, .02, .39, { r: .004 }).box(mat[c], .84, .46, .03, 0, .02, -.39, { r: .004 }));

/* An articulated arm. arm.reach(x, y, z) puts the gripper there (metres from its base). */
export function robotArm(c = 'orange') {
  const g = new T.Group(), turn = new T.Group(), a = new T.Group(), b = new T.Group(), w = new T.Group(), L1 = 1.25, L2 = 1.15;
  g.add(new M().cyl(mat.dark, .42, .12, 0, 0, 0, { seg: 32 }).cyl(mat.iron, .3, .3, 0, .12, 0, { r2: .26, seg: 28 }).mesh());
  turn.position.y = .42; turn.add(new M().cyl(mat[c], .27, .2, 0, 0, 0, { seg: 28 }).box(mat[c], .34, .44, .34, 0, .12, 0, { r: .07 }).cyl(mat.dark, .16, .46, 0, .42, 0, { axis: 'x', seg: 24 }).mesh());
  a.position.y = .42; a.add(new M().box(mat[c], .2, L1, .24, 0, 0, 0, { r: .08 }).box(mat.dark, .22, .4, .1, 0, .4, .1, { r: .03 }).cyl(mat.dark, .14, .36, 0, L1, 0, { axis: 'x', seg: 24 }).path(mat.black, [[.14, .1, -.1], [.2, .6, -.2], [.14, L1, -.14]], .022, 16).mesh());
  b.position.y = L1; b.add(new M().box(mat[c], .17, L2, .18, 0, 0, 0, { r: .07 }).cyl(mat.iron, .08, .3, 0, L2 - .16, 0).mesh());
  w.position.y = L2; w.add(new M().cyl(mat.dark, .09, .1, 0, 0, 0).box(mat.steel, .3, .05, .1, 0, .1, 0).box(mat.steel, .03, .2, .08, -.13, .14, 0).box(mat.steel, .03, .2, .08, .13, .14, 0).mesh());
  b.add(w); a.add(b); turn.add(a); g.add(turn); const Y = .84;
  g.reach = (x, y, z) => { turn.rotation.y = Math.atan2(x, z); const r = Math.hypot(x, z), h = y + .34 - Y, d = Math.min(L1 + L2 - .02, Math.hypot(r, h)), e = Math.acos((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d)), k = Math.acos((L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2)), s = Math.atan2(r, h); a.rotation.x = s - e; b.rotation.x = Math.PI - k; w.rotation.x = Math.PI - (a.rotation.x + b.rotation.x); };
  g.reach(0, 1, 1.2); return g;
}

/* ---------- buildings and streets ---------- */
const facade = once((cols, rows, frame, pane, sill) => paint(cols * 64, rows * 64, (g, w, h) => { const R = random(cols * 13 + rows); g.fillStyle = frame; g.fillRect(0, 0, w, h); for (let x = 0; x < cols; x++) for (let y = 0; y < rows; y++) { const q = g.createLinearGradient(0, y * 64, 0, y * 64 + 64), v = R(); q.addColorStop(0, v > .86 ? '#f3e4bd' : pane); q.addColorStop(1, v > .86 ? '#dcc390' : '#24363b'); g.fillStyle = q; g.fillRect(x * 64 + 5, y * 64 + 5, 54, 47); if (v > .55) { g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(x * 64 + 5, y * 64 + 5, 54, 6 + v * 20); } g.fillStyle = sill; g.fillRect(x * 64, y * 64 + 55, 64, 9); } }));
const skin = once((c, r, frame, pane, sill) => new T.MeshStandardMaterial({ map: facade(c, r, frame, pane, sill), roughness: .3, metalness: .25, envMapIntensity: 1.1 }));
/* Glass offices: curtain wall with real mullions, plant on the roof */
export const tower = once((w = 10, floors = 8, d = 9, frame = '#dfe4e2', pane = '#6d8f96') => {
  const m = new M(), F = 3.4, h = floors * F, n = Math.round(w / 1.6), k = Math.round(d / 1.6); m.box(mat.dark, w + .3, .3, d + .3, 0, 0, 0).box(mat.white, w - .1, h, d - .1, 0, .3, 0, { r: 0 });
  for (const [a, b, ww, r] of [[0, d / 2, w, 0], [0, -d / 2, w, 180]]) m.card(skin(n, floors, frame, pane, frame), ww, h, a, .3 + h / 2, b, { ry: r }); for (const s of [-1, 1]) m.card(skin(k, floors, frame, pane, frame), d, h, s * w / 2, .3 + h / 2, 0, { ry: s * 90 });
  for (let i = 0; i <= n; i++) for (const z of [-1, 1]) m.box(mat.white, .07, h, .16, -w / 2 + i * w / n, .3, z * (d / 2 + .05), { r: 0 }); for (let i = 0; i <= k; i++) for (const x of [-1, 1]) m.box(mat.white, .16, h, .07, x * (w / 2 + .05), .3, -d / 2 + i * d / k, { r: 0 });
  for (let i = 0; i <= floors; i++) m.box(mat.white, w + .26, .2, d + .26, 0, .2 + i * F, 0, { r: 0 });
  m.box(mat.white, w + .3, .7, d + .3, 0, h + .3, 0, { r: .03 }).box(mat.concrete, w - .3, .3, d - .3, 0, h + .75, 0, { r: 0 }).box(mat.grey, 2.2, 1.2, 1.6, -w * .2, h + 1, -d * .15).box(mat.grey, 1.4, .9, 1.4, w * .22, h + 1, d * .12).cyl(mat.mid, .5, .12, w * .22, h + 1.9, d * .12);
  return m.box(mat.dark, 3.2, 2.7, .2, 0, .3, d / 2 + .12).card(mat.window, 2.9, 2.5, 0, 1.6, d / 2 + .24).box(mat.white, 4.2, .16, 1.8, 0, 3.1, d / 2 + .9);
});
/* Old brick offices: sash windows, stone sills, cornice. open=true leaves the roof off. */
export const brickBlock = once((w = 12, floors = 3, d = 9, name = '', open = false) => {
  const m = new M(), F = 3.5, h = floors * F, n = Math.floor(w / 2); m.box(mat.concrete, w + .5, .6, d + .5, 0, 0, 0);
  if (open) { for (const z of [-1, 1]) m.box(mat.brick, w, h, .35, 0, .6, z * (d / 2 - .17), { r: 0 }); for (const x of [-1, 1]) m.box(mat.brick, .35, h, d, x * (w / 2 - .17), .6, 0, { r: 0 }); m.box(mat.wood, w - .6, .1, d - .6, 0, h - F + .6, 0, { r: 0 }); } else m.box(mat.brick, w, h, d, 0, .6, 0, { r: 0 }).box(mat.concrete, w - .8, .2, d - .8, 0, h + .7, 0, { r: 0 });
  for (let f = 0; f < floors; f++) for (const [len, s] of [[n, 'z'], [Math.floor(d / 2), 'x']]) for (let i = 0; i < len; i++) for (const k of [-1, 1]) {
    const t = (i - (len - 1) / 2) * 2, y = 1.35 + f * F; if (s === 'z' && k === 1 && f === 0 && Math.abs(t) < 1.1) continue; const o = new M().box(mat.cream, 1.16, 1.86, .08, 0, 0, 0).card(mat.window, .98, 1.68, 0, .93, .05).box(mat.cream, .05, 1.7, .05, 0, .08, .05, { r: 0 }).box(mat.cream, 1, .06, .05, 0, .9, .06, { r: 0 }).box(mat.concrete, 1.4, .13, .3, 0, -.13, .06).box(mat.concrete, 1.4, .2, .16, 0, 1.86, .03);
    s === 'z' ? m.add(o, t, y, k * d / 2, k > 0 ? 0 : 180) : m.add(o, k * w / 2, y, t, k * 90);
  }
  for (const [y, e, t] of [[h + .5, .5, .22], [h + .72, .8, .16]]) for (const z of [-1, 1]) m.box(mat.concrete, w + e, t, .5, 0, y, z * (d / 2 + e / 2 - .25)); for (const [y, e, t] of [[h + .5, .5, .22], [h + .72, .8, .16]]) for (const x of [-1, 1]) m.box(mat.concrete, .5, t, d + e, x * (w / 2 + e / 2 - .25), y, 0);
  m.box(mat.concrete, 2.2, 3, .4, 0, .6, d / 2 + .08).box(mat.teal, 1.5, 2.5, .1, 0, .6, d / 2 + .28).box(mat.cream, .04, 2.4, .04, 0, .65, d / 2 + .34); for (let i = 0; i < 3; i++) m.box(mat.concrete, 2.8 - i * .2, .2, 1.4 - i * .4, 0, i * .2, d / 2 + .7 - i * .2); if (name) m.box(mat.concrete, name.length * .34 + .8, .74, .12, 0, h - .55 + .2, d / 2 + .06).card(sign(name, { w: 1024, h: 128, fg: '#2a2d2b', px: 84 }), 6, .75, 0, h + .02, d / 2 + .125); return m;
});
export const house = once((wall = 'cream', roof = 'maroon', w = 5, d = 4.4) => { const m = new M(), h = 2.9, r = 1.7; m.box(mat.concrete, w + .2, .25, d + .2, 0, 0, 0).box(mat[wall], w, h, d, 0, .2, 0).plate(mat[wall], [[-d / 2, 0], [d / 2, 0], [0, r]], w, 0, h + .2, 0, { ry: 90, bevel: 0 }); const a = Math.atan2(r, d / 2) * 57.3, L = Math.hypot(r, d / 2) + .45; for (const s of [-1, 1]) m.box(mat[roof], w + .6, .12, L, 0, h + .2 + r / 2 - .02, s * (d / 4 + .1), { rx: s * a, r: .02 }); return m.box(mat.brick, .6, 1.3, .6, w * .28, h + 1.2, -.5).box(mat.teal, .95, 2.05, .08, -w * .22, .25, d / 2 + .02).box(mat.white, 1.15, .12, .5, -w * .22, 2.4, d / 2 + .2); });
export const pane = once((w = 1.3, h = 1.1) => new M().box(mat.white, w + .16, h + .16, .06, 0, -.08, 0)); // window frame; add your own light
export const tree = once((s = 1, seed = 3) => { const m = new M(), R = random(seed * 991); m.cyl(mat.bark, .13, 2, 0, 0, 0, { r2: .07, seg: 10 }); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = .35 + R() * .55; m.ball(i % 3 ? mat.leaf : mat.leaf2, .62 + R() * .3, Math.cos(a) * r, 2.1 + R() * 1.5, Math.sin(a) * r, 1, .86, 1, [0, 0, 0], 14); } return new M().add(m, 0, 0, 0, 0, s); });
export const lamp = once(() => new M().cyl(mat.dark, .12, .3, 0, 0, 0).cyl(mat.dark, .05, 5.4, 0, .3, 0, { r2: .035 }).path(mat.dark, [[0, 5.6, 0], [0, 6, .3], [0, 6.05, 1.1]], .035, 14).box(mat.dark, .22, .07, .7, 0, 6, 1.3, { r: .03 }).card(mat.lamp, .16, .5, 0, 5.995, 1.3, { rx: 90 }));
export const road = (L, w = 7) => { const m = new M(); m.box(mat.asphalt, L, .06, w, 0, 0, 0, { r: 0 }); for (let x = -L / 2 + 1.5; x < L / 2; x += 4) m.box(mat.white, 1.8, .005, .12, x, .06, 0, { r: 0 }); for (const z of [-1, 1]) m.box(mat.white, L, .005, .1, 0, .06, z * (w / 2 - .3), { r: 0 }).box(mat.concrete, L, .16, .24, 0, 0, z * (w / 2 + .12), { r: .02 }); return m; };
export const barrier = () => { const g = new T.Group(), arm = new M(); g.add(new M().box(mat.yellow, .42, 1.1, .42, 0, 0, 0, { r: .04 }).box(mat.dark, .46, .08, .46, 0, 1.1, 0).mesh()); for (let i = 0; i < 10; i++) arm.box(i % 2 ? mat.white : mat.red, .5, .13, .06, .45 + i * .5, -.06, 0, { r: .008 }); const a = arm.box(mat.dark, .5, .26, .12, -.1, -.13, 0).mesh(0, 1, .28); g.add(a); g.open = k => { a.rotation.z = k * 1.35; }; return g; };
export const pylon = once((h = 9) => { const m = new M(), w = .95, n = 6; const e = y => w * (1 - y / h * .72); for (let i = 0; i < n; i++) { const a = h * i / n, b = h * (i + 1) / n, A = e(a), B = e(b); for (const [x, z] of [[1, 1], [1, -1], [-1, -1], [-1, 1]]) { const [p, q] = x === z ? [-x, z] : [x, -z]; m.rod(mat.iron, [x * A, a, z * A], [x * B, b, z * B], .05, 5).rod(mat.iron, [x * A, a, z * A], [p * B, b, q * B], .025, 4).rod(mat.iron, [p * A, a, q * A], [x * B, b, z * B], .025, 4); } } for (const y of [h * .78, h * .97]) { const s = y > h * .9 ? 1.35 : 1.9; m.rod(mat.iron, [0, y, -s], [0, y, s], .05, 5); for (const z of [-1, 1]) m.rod(mat.iron, [0, y + .55, 0], [0, y, z * s], .025, 4).cyl(mat.cream, .07, .4, 0, y - .42, z * s, { seg: 10 }).cyl(mat.cream, .11, .04, 0, y - .2, z * s, { seg: 12 }).cyl(mat.cream, .11, .04, 0, y - .34, z * s, { seg: 12 }); } return m; });
export const transformer = once(() => { const m = new M(); m.box(mat.concrete, 3, .2, 2.4, 0, 0, 0).box(mat.teal, 1.9, 1.7, 1.2, 0, .3, 0, { r: .05 }); for (const z of [-1, 1]) for (let i = 0; i < 9; i++) m.box(mat.teal, .05, 1.3, .34, -.72 + i * .18, .5, z * .76, { r: .015 }); for (const x of [-.6, 0, .6]) { m.cyl(mat.maroon, .07, .75, x, 2, 0, { seg: 12 }); for (let k = 0; k < 4; k++) m.cyl(mat.maroon, .14, .05, x, 2.1 + k * .15, 0, { r2: .1, seg: 14 }); m.ball(mat.steel, .06, x, 2.8, 0); } return m.cyl(mat.teal, .22, 1.5, .1, 2.25, -.62, { axis: 'x' }); });
export const billboard = once((screen, w = 7, h = 3.6, y = 3) => { const m = new M(); m.box(mat.dark, w + .3, h + .3, .3, 0, y, 0, { r: .04 }); for (const x of [-w * .3, w * .3]) m.cyl(mat.iron, .14, y, x, 0, -.1).rod(mat.iron, [x, y * .4, -1.3], [x, y + h * .6, -.15], .05); m.box(mat.iron, w + .3, .06, .8, 0, y - .12, .4); return m; });

/* ---------- shop ---------- */
export const till = once(() => new M().box(mat.white, .36, .1, .36, 0, 0, 0, { r: .02 }).box(mat.iron, .05, .2, .05, 0, .1, -.05).box(mat.black, .38, .28, .03, 0, .2, 0, { rx: -16, r: .012 }).card(glass(3, true), .35, .25, 0, .34, .018, { rx: -16 }).box(mat.black, .1, .03, .17, .32, 0, .1, { r: .012, ry: -12 }).box(mat.white, .16, .14, .2, -.36, 0, 0, { r: .02 }).box(mat.white, .08, .1, .002, -.36, .12, .06, { r: 0 }));
export const shelves = once((seed = 1, w = 2.4, h = 2.1, rows = 5) => { const m = new M(), R = random(seed * 77 + 1), C = ['cream', 'teal', 'mustard', 'maroon', 'white', 'blue', 'orange', 'card']; m.box(mat.white, w, h, .04, 0, 0, -.2).box(mat.white, .04, h, .42, -w / 2, 0, 0).box(mat.white, .04, h, .42, w / 2, 0, 0); for (let r = 0; r < rows; r++) { const y = .1 + r * (h - .1) / rows; m.box(mat.white, w, .03, .42, 0, y, 0, { r: .004 }); for (let x = -w / 2 + .14; x < w / 2 - .14;) { const b = .09 + R() * .13, t = .12 + R() * ((h - .1) / rows - .2), c = mat[C[R() * C.length | 0]]; R() > .4 ? m.box(c, b, t, .22, x + b / 2, y + .03, .04, { r: .01 }) : m.cyl(c, b / 2, t, x + b / 2, y + .03, .06, { seg: 14 }); x += b + .025; } } return m; });
export const sack = once((label = '') => { const g = new T.RoundedBoxGeometry(.56, .84, .3, 6, .145), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 - .3 * Math.max(0, y / .42) ** 3, b = 1 + .13 * Math.sin(y * 9 + x * 3) * .5; p.setXYZ(i, x * k * (1 + .05 * Math.sin(y * 13)), y + .03 * Math.sin(x * 11), z * k * b); } g.computeVertexNormals(); const m = new M(); m.put(g, mat.jute, new T.Matrix4().makeTranslation(0, .42, 0)).box(mat.jute, .4, .07, .05, 0, .81, 0, { r: .02 }).rod(mat.maroon, [-.19, .815, .03], [.19, .815, .03], .006); if (label) m.card(sign(label, { w: 256, h: 256, fg: '#4a3a22', px: 52 }), .36, .36, 0, .43, .172); return m; });
export const scale = once(() => new M().box(mat.iron, .5, .08, .5, 0, 0, 0, { r: .02 }).box(mat.steel, .56, .03, .56, 0, .1, 0, { r: .01 }).rod(mat.iron, [0, .05, -.26], [0, .95, -.3], .025).box(mat.white, .34, .24, .1, 0, .92, -.3, { rx: -12, r: .02 }).card(sign('5.00 kg', { w: 256, h: 96, fg: '#3cf0a0', bg: '#0c1513', px: 56 }), .27, .1, 0, 1.06, -.243, { rx: -12 }));

/* Cable on the ground, plus a light pulse you can send along it */
export function cable(stage, pts, { r = .045, color = 'orange', pulses = 0, size = 1 } = {}) {
  const c = curve(pts), len = c.getLength(), g = new T.Group(); g.add(new M().path(mat[color], pts, r, Math.round(len * 3), 10).mesh());
  const beads = pulses ? new M().ball(beam('#ffb27a', 2.2), r * 1.9, 0, 0, 0, size * 2.6, 1, 1, [0, 0, 0], 12).stamp(Array.from({ length: pulses }, () => [0, -50, 0])) : null; if (beads) g.add(beads);
  g.run = (t, speed = 3) => { if (!beads) return; for (let i = 0; i < pulses; i++) { const u = ((t * speed / len + i / pulses) % 1 + 1) % 1, p = c.getPointAt(u), d = c.getTangentAt(u); beads.set(i, p.x, p.y, p.z, -Math.atan2(d.z, d.x) * 57.3, 1, 0, Math.asin(d.y) * 57.3); } beads.done(); };
  g.curve = c; return g;
}
export { M, mat, paint, text, lit, print, sign, beam, speckle, curve };
