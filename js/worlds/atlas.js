/* The atlas: a small city with one district per field of work, joined by the orange cable. */
import * as P from '../models.js';
import { T, random } from '../core.js';
const { M, mat, person } = P;

const DX = 30, DZ = 46, at = i => i < 4 ? [(i - 1.5) * DX, 0] : [(5.5 - i) * DX, -DZ]; // out along the front street, back along the one behind
const NAMES = ['Data engineering', 'AI and machine learning', 'Health and public services', 'Education', 'Commerce', 'Mobile apps', 'Tools, games, websites', 'Algorithms, security'];
const VIEW = [[[9, 10, 30], 3.2], [[-8, 8, 25], 1.9], [[8, 8, 26], 2.1], [[-7, 9, 29], 3.2], [[7, 7, 24], 1.8], [[-7, 7, 25], 2.6], [[8, 10, 27], 2.4], [[-4, 18, 23], 1]];

export const look = {
  bg: '#f2f4f2', fog: [150, 330], shadowSize: 62, sunAt: [-26, 44, 30], keys: [
    { p: [-80, 66, 98], l: [2, 0, -19], s: .27, v: 0, m: 1.75, lift: 4 },
    ...VIEW.map(([o, h], i) => { const [x, z] = at(i); return { p: [x + o[0] * 1.16, o[1] * 1.12, z + o[2] * 1.18], l: [x, h, z], s: .275, v: 0, m: 1.02, lift: 7 }; })]
};

const tile = (m, i, ground) => {
  const [x, z] = at(i); m.box(mat.concrete, 23, .3, 21, x, -.22, z, { r: .05 }).box(mat[ground], 22.4, .05, 20.4, x, .06, z, { r: 0 });
  m.box(mat.white, 9.6, 1.15, .3, x, .1, z + 9.6, { r: .05 }).card(P.sign(NAMES[i], { w: 1024, h: 112, fg: '#16201f', px: 74 }), 9.1, 1, x, .68, z + 9.76);
};

/* What the phones show: a simple drawing of each app */
const block = (g, x, y, w, h, c, r = 18) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
const phone = (title, color, draw) => {
  const s = P.lit(P.paint(420, 860, (g, w, h) => { g.fillStyle = '#f7f8f6'; g.fillRect(0, 0, w, h); g.fillStyle = color; g.fillRect(0, 0, w, 190); P.text(g, title, 34, 124, title.length > 12 ? 46 : 54, '#fff', 680); draw(g, w, h); }), .92);
  return new M().box(mat.black, 2.5, 5, .26, 0, 0, 0, { r: .12 }).card(s, 2.3, 4.72, 0, 2.5, .136).box(mat.dark, 3.2, .16, 1.6, 0, -.1, 0);
};

/* A maze, and the shortest way through it */
function maze(n, seed) {
  const R = random(seed), open = new Set(), seen = new Set(['0,0']), walk = [[0, 0]], key = (a, b) => [a.join(), b.join()].sort().join('|'), D = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  while (walk.length) {
    const c = walk[walk.length - 1], next = D.map(d => [c[0] + d[0], c[1] + d[1]]).filter(q => q[0] >= 0 && q[1] >= 0 && q[0] < n && q[1] < n && !seen.has(q.join()));
    if (!next.length) { walk.pop(); continue; }
    const q = next[R() * next.length | 0]; open.add(key(c, q)); seen.add(q.join()); walk.push(q);
  }
  const from = { '0,0': null }, line = [[0, 0]];
  while (line.length) { const c = line.shift(); for (const d of D) { const q = [c[0] + d[0], c[1] + d[1]]; if (open.has(key(c, q)) && !(q.join() in from)) { from[q.join()] = c; line.push(q); } } }
  const path = []; for (let c = [n - 1, n - 1]; c; c = from[c.join()]) path.unshift(c);
  return { path, wall: (a, b) => !open.has(key(a, b)) };
}

export function build(stage) {
  const { scene } = stage; let m = new M(), beat = 0;
  const bake = () => { scene.add(m.mesh()); m = new M(); }; // one mesh per district, so whatever is out of view costs nothing
  const put = (o, i, x, z, ry = 0, s = 1, y = .1) => { const [a, b] = at(i); m.add(o, a + x, y, b + z, ry, s); };
  ['concrete', 'concrete', 'lawn', 'lawn', 'concrete', 'concrete', 'lawn', 'concrete'].forEach((g, i) => tile(m, i, g));
  m.add(P.road(136, 7), 0, -.12, 15.4).add(P.road(136, 7), 0, -.12, 15.4 - DZ);
  for (let i = -2; i < 3; i++) for (const z of [11.3, 11.3 - DZ]) m.add(P.lamp(), i * DX, 0, z, 0, .8);
  for (let i = 0; i < 15; i++) m.add(P.tree(1.1 + (i % 3) * .18, i + 1), -66 + i * 9.4, -.1, -DZ - 13.5 - (i % 2) * 2);
  for (let i = 0; i < 4; i++) m.add(P.tree(1.2, i + 20), [-63, -62, 63, 62][i], -.1, [-4, 2 - DZ, -3, 4 - DZ][i]);
  bake();

  // 1 Data engineering: the old database on one side, the new platform on the other
  put(P.tower(8, 4, 7), 0, 4.6, -4.4); put(P.brickBlock(8, 2, 6, 'SQL SERVER'), 0, -6, -5);
  put(P.container('teal', 'CUSTOMERS'), 0, 5.2, 3.6); put(P.container('navy', 'ORDERS'), 0, 5.2, 3.6, 0, 1, 2.6); put(P.container('maroon', 'PAYMENTS'), 0, 5.2, 6.6); put(P.container('mustard', 'ord_hdr', '#2c220c'), 0, -6.4, 4.2, 12);
  put(person('tablet', { vest: true, hat: 'white', legs: 'navy', skin: 'skinB' }), 0, .6, 6.4, 20, 1.15); put(person('reach', { vest: true, hat: 'yellow', legs: 'slate', skin: 'skinC' }), 0, -2, 5.4, 220, 1.15);
  bake();

  // 2 AI: a charging car, a stack of pipes being counted, a robot arm
  const [ax, az] = at(1); put(P.car('blue'), 1, 5, 3.4, -18);
  m.box(mat.white, .7, 2.1, .5, ax + 3.4, .1, az + .6, { r: .08 }).card(P.sign('82%', { w: 256, h: 160, fg: '#3cf0a0', bg: '#0d1517', px: 92 }), .5, .34, ax + 3.4, 1.7, az + .86).path(mat.orange, [[ax + 3.7, 1.2, az + .7], [ax + 4.4, .5, az + 1.3], [ax + 4.3, .75, az + 2.4]], .05, 24);
  const ring = [];
  for (let r = 0; r < 5; r++) for (let k = 0; k < 7 - r; k++) { const x = ax - 8.2 + k * 1.02 + r * .51, y = .62 + r * .88; m.cyl(mat.steel, .48, 5, x, y, az - .6, { axis: 'z', seg: 24 }).cyl(mat.dark, .38, .02, x, y, az + 1.915, { axis: 'z', seg: 24 }); ring.push([x, y, az + 1.98]); }
  for (const x of [-8.9, -1.4]) for (const z of [.6, -2]) m.box(mat.iron, .2, 4.6, .2, ax + x, .1, az + z);
  const marks = new M().ring(mat.hot, .42, .05, 0, 0, 0).stamp(ring); scene.add(marks);
  m.box(mat.dark, 4.3, 2.3, .2, ax - 5.1, 5.6, az - 1.6, { r: .05 }); for (const x of [-6.6, -3.6]) m.rod(mat.iron, [ax + x, .1, az - 3.2], [ax + x, 5.7, az - 1.7], .09);
  const count = P.paint(512, 256, g => g), cm = new T.Mesh(new T.PlaneGeometry(4, 2), P.lit(count)); cm.position.set(ax - 5.1, 6.75, az - 1.48); scene.add(cm);
  const arm = P.robotArm(); arm.scale.setScalar(1.7); arm.position.set(ax + 1, .1, az - 2.6); scene.add(arm);
  put(P.desk(1.6, [1, 4]), 1, 6.4, -3.2, -20, 1.3); put(person('sit', { top: 'teal', legs: 'slate', skin: 'skinA' }), 1, 6, -1.9, 160, 1.3); put(person('tablet', { top: 'white', legs: 'navy', skin: 'skinB' }), 1, -.3, 4.2, -40, 1.2);
  bake();

  // 3 Health and public services: a clinic, a garden of medicinal plants, a ration shop
  const [hx, hz] = at(2);
  m.box(mat.white, 8, 4.4, 6, hx + 4.8, .1, hz - 4.8, { r: .06 }).box(mat.concrete, 8.4, .3, 6.4, hx + 4.8, 4.5, hz - 4.8).box(mat.green, .5, 1.7, .16, hx + 4.8, 2.55, hz - 1.74).box(mat.green, 1.7, .5, .16, hx + 4.8, 3.15, hz - 1.74).box(mat.window, 1.8, 2.2, .1, hx + 4.8, .1, hz - 1.78); for (const x of [2.2, 7.4]) m.box(mat.window, 1.5, 1.3, .08, hx + x, 1.5, hz - 1.78);
  m.box(mat.cream, 6, 3.3, 4.6, hx - 6.2, .1, hz - 5, { r: .05 }).box(mat.teal, 6.6, .22, 6.4, hx - 6.2, 3.4, hz - 4.2, { rx: 5 }).box(mat.dark, 3.8, 1.7, .1, hx - 6.2, 1.25, hz - 2.72).box(mat.wood, 4.4, .16, .8, hx - 6.2, 1.1, hz - 2.4);
  for (let i = 0; i < 3; i++) put(P.sack('RICE'), 2, -8.1 + i * .95, -1.5, 8 * i, 1.35); put(P.scale(), 2, -5.2, -2.4, 0, 1, 1.26);
  for (let r = 0; r < 3; r++) {
    const z = hz + 2.2 + r * 1.9; m.box(mat.wood, 7, .5, 1.2, hx + 4.6, .1, z, { r: .02 }).box(mat.soil, 6.8, .04, 1, hx + 4.6, .59, z, { r: 0 });
    for (let k = 0; k < 8; k++) { const x = hx + 1.6 + k * .86, h = (k * r % 3) * .12; m.cyl(mat.leaf, .03, .5, x, .6, z).ball(k % 2 ? mat.leaf : mat.leaf2, .3, x, 1.1 + h, z, 1, .8, 1, [0, 0, 0], 10).ball([mat.sari, mat.mustard, mat.aqua][r], .1, x + .1, 1.42 + h, z + .12, 1, 1, 1, [0, 0, 0], 8); }
  }
  put(person('hold', { top: 'sari', legs: 'maroon', skin: 'skinC' }), 2, -5.6, .4, 180, 1.25); put(person('stand', { top: 'shirt', legs: 'khaki', skin: 'skinB' }), 2, -5, 2.2, 185, 1.25); put(person('stand', { top: 'blue', legs: 'navy', skin: 'skinA' }), 2, -6, 4, 178, 1.25); put(person('tablet', { top: 'white', legs: 'teal', skin: 'skinB' }), 2, -.4, 3.6, 80, 1.25);
  bake();

  // 4 Education: a college, a stack of books, a flask from the chemistry lab
  const [ex, ez] = at(3); put(P.brickBlock(14, 2, 6, 'COLLEGE'), 3, 0, -5.6);
  [['maroon', 5, 0], ['navy', 4.6, 7], ['mustard', 4.8, -5], ['teal', 4.1, 11]].forEach(([c, w, r], i) => { const y = .1 + i * .8; m.box(mat[c], w, .12, 3.2, ex - 5.6, y, ez + 3.4, { ry: r }).box(mat.cream, w - .2, .52, 3, ex - 5.6, y + .12, ez + 3.4, { ry: r, r: 0 }).box(mat[c], w, .12, 3.2, ex - 5.6, y + .64, ez + 3.4, { ry: r }); });
  m.lathe(mat.aqua, [[0, .06], [1.46, .06], [1.5, .14], [.98, 1.3], [0, 1.3]], ex + 6, .12, ez + 3.6).lathe(mat.glass, [[0, 0], [1.5, 0], [1.62, .12], [.42, 2.6], [.42, 3.4], [.56, 3.46]], ex + 6, .12, ez + 3.6);
  put(P.desk(1.6, [3]), 3, .6, 3.6, 0, 1.35); put(person('sit', { top: 'orange', legs: 'denim', skin: 'skinA' }), 3, .6, 4.9, 180, 1.35); put(person('talk', { top: 'shirt', legs: 'slate', skin: 'skinC' }), 3, 2.8, 2.2, 215, 1.3); put(person('walk', { top: 'teal', legs: 'denim', skin: 'skinB' }), 3, -1.6, 6.6, 70, 1.25);
  bake();

  // 5 Commerce: market stalls, parcels and a van
  const [cx, cz] = at(4);
  [['orange', -7.2], ['teal', 0], ['maroon', 7.2]].forEach(([c, x], s) => {
    for (const a of [-2.4, 2.4]) for (const b of [-1.3, 1.3]) m.cyl(mat.white, .07, 3, cx + x + a, .1, cz - 1 + b); for (let k = 0; k < 8; k++) m.box(k % 2 ? mat.white : mat[c], .68, .08, 3.8, cx + x - 2.38 + k * .68, 3.05, cz - .7, { rx: 12, r: 0 });
    m.box(mat.wood, 5, 1.05, 1.3, cx + x, .1, cz, { r: .02 }).box(mat.white, 5.2, .1, 1.5, cx + x, 1.14, cz).add(person(['talk', 'hold', 'reach'][s], { top: ['shirt', 'mustard', 'blue'][s], legs: 'slate', skin: ['skinA', 'skinC', 'skinB'][s] }), cx + x + .6, .1, cz - 1.5, 10, 1.25);
  });
  for (let k = 0; k < 4; k++) m.add(P.sack(''), cx - 8.8 + k * 1.05, 1.24, cz - .05, k * 12, 1.05); for (let k = 0; k < 7; k++) m.box(mat[['sari', 'teal', 'mustard', 'navy', 'cream', 'blue', 'maroon'][k]], .5, .14 + k % 3 * .12, .6, cx - 1.95 + k * .64, 1.24, cz);
  const ticket = P.sign('ADMIT ONE', { w: 512, h: 224, fg: '#fff', bg: '#f2480c', px: 76 }); for (let k = 0; k < 3; k++) m.card(ticket, 1.2, .52, cx + 5.6 + k * 1.5, 1.6, cz + .1, { rx: -24 });
  put(P.van('white', 'DELIVERY'), 4, 6.6, 6, 10, 1.1); for (const [x, z, y, r] of [[.6, 5, 0, 10], [1.9, 5.4, 0, -16], [1.1, 5.1, .66, 24]]) put(P.parcel(.6, .45, .5, 'ORDER'), 4, x, z, r, 1.5, .1 + y);
  put(person('hold', { top: 'orange', legs: 'navy', skin: 'skinB' }), 4, -1.6, 4.2, 170, 1.25); put(person('walk', { top: 'cream', legs: 'denim', skin: 'skinA' }), 4, -5.6, 4.6, 70, 1.25); put(P.brickBlock(18, 1, 4), 4, 0, -7.6);
  bake();

  // 6 Mobile apps: four phones in a plaza
  const apps = [
    phone('Furever Friend', '#1d5a5c', (g, w) => { block(g, 30, 220, w - 60, 340, '#dce9df'); g.strokeStyle = '#f2480c'; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.moveTo(80, 500); g.bezierCurveTo(140, 260, 250, 540, 340, 290); g.stroke(); for (const p of [[80, 500], [340, 290]]) { g.fillStyle = '#16201f'; g.beginPath(); g.arc(...p, 20, 0, 7); g.fill(); } block(g, 30, 590, w - 60, 90, '#e6eae7'); block(g, 30, 710, w - 60, 100, '#f2480c'); }),
    phone('eBookCart', '#7e2f35', g => { for (let i = 0; i < 6; i++) block(g, 30 + i % 2 * 190, 220 + (i / 2 | 0) * 200, 170, 180, ['#1c3346', '#c7912f', '#1d5a5c', '#f2480c', '#27608f', '#7f8886'][i]); }),
    phone('myPlacement', '#1c3346', (g, w) => { for (let i = 0; i < 4; i++) { block(g, 30, 220 + i * 150, w - 60, 128, '#e6eae7'); block(g, 52, 244 + i * 150, 80, 80, ['#f2480c', '#1fb5ad', '#f2b61c', '#27608f'][i]); block(g, 154, 256 + i * 150, 190, 20, '#53605d', 6); block(g, 154, 294 + i * 150, 120, 16, '#a9b4af', 6); } }),
    phone('Item List', '#27608f', g => { for (let i = 0; i < 6; i++) { block(g, 34, 226 + i * 98, 52, 52, i < 3 ? '#f2480c' : '#dfe4e1', 12); block(g, 112, 240 + i * 98, 230 - i % 3 * 46, 24, i < 3 ? '#a9b4af' : '#53605d', 8); } })];
  apps.forEach((o, k) => put(o, 5, -7.2 + k * 4.8, -2.4 + (k % 2) * 1.6, -14 + k * 9, 1.28));
  for (let k = 0; k < 5; k++) put(person(['tablet', 'stand', 'walk', 'talk', 'tablet'][k], { top: ['orange', 'shirt', 'teal', 'maroon', 'blue'][k], legs: ['denim', 'navy', 'khaki', 'slate', 'navy'][k], skin: ['skinA', 'skinB', 'skinC'][k % 3] }), 5, -7 + k * 3.5, 4 + (k % 2) * 1.6, [160, 200, 90, 220, 180][k], 1.25);
  put(P.tree(1.3, 7), 5, -9.6, -7); put(P.tree(1.3, 8), 5, 9.6, -7);
  bake();

  // 7 Tools, games and websites: the town from Color Hunt, a screen grab, a pop-up book
  const [tx, tz] = at(6); [['cream', 'maroon', -7.6, -5.4], ['white', 'navy', -1, -6.4], ['mustard', 'teal', 5.8, -5.6]].forEach(([a, b, x, z], k) => put(P.house(a, b), 6, x, z, 6 - k * 6, 1.05));
  const prize = P.tree(1.5, 5).mesh(tx - 5.2, .1, tz + 3.2); prize.traverse(o => { if (o.isMesh) o.material = mat.orange; }); scene.add(prize); put(P.tree(1.3, 9), 6, -9, 1.6); put(P.tree(1.2, 12), 6, 9.4, -1.4);
  const snap = P.lit(P.paint(768, 400, (g, w, h) => { g.fillStyle = '#0d1517'; g.fillRect(0, 0, w, h); block(g, 40, 50, 300, 22, '#3a4c48', 6); block(g, 40, 96, 480, 22, '#3a4c48', 6); block(g, 40, 310, 420, 22, '#3a4c48', 6); g.strokeStyle = '#ff5a1f'; g.lineWidth = 6; g.setLineDash([18, 12]); g.strokeRect(36, 150, 640, 120); P.text(g, 'Copy this text', 62, 212, 82, '#fff', 650); }), .95);
  put(new M().add(P.billboard(null, 6, 3.1, 2.6)).card(snap, 6, 3.1, 0, 4.3, .17), 6, 4.4, .6, -8);
  m.box(mat.maroon, 4.4, .16, 3, tx + 3.4, .1, tz + 5.8, { ry: 8 }).box(mat.cream, 4.2, .12, 2.8, tx + 3.4, .26, tz + 5.8, { ry: 8 }); for (const [x, c] of [[-1.2, 'sari'], [0, 'mustard'], [1.2, 'sari']]) m.plate(mat[c], [[-.5, 0], [.5, 0], [.5, .9], [0, 1.5], [-.5, .9]], .06, tx + 3.4 + x, .38, tz + 5.7 - x * .14, { ry: 8 });
  const runners = ['orange', 'teal', 'blue'].map(c => { const g = new M().add(person('walk', { top: c, legs: 'slate', skin: 'skinB' }), 0, 0, 0, 0, 1.25).mesh(); scene.add(g); return g; });
  bake();

  // 8 Algorithms and security: a maze with its shortest path, and a lock
  const [qx, qz] = at(7), n = 9, s = 1.5, Z = maze(n, 41), mid = (n - 1) * s / 2, ox = qx - 3 - mid, oz = qz - .6 - mid, w = mat.teal, spot = ([a, b]) => [ox + a * s, oz + b * s]; m.box(mat.white, n * s + .5, .1, n * s + .5, ox + mid, .1, oz + mid);
  for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) { const [x, z] = spot([a, b]); if (a < n - 1 && Z.wall([a, b], [a + 1, b])) m.box(w, .22, 1.05, s + .22, x + s / 2, .2, z); if (b < n - 1 && Z.wall([a, b], [a, b + 1])) m.box(w, s + .22, 1.05, .22, x, .2, z + s / 2); }
  for (const k of [-1, 1]) m.box(w, .22, 1.05, n * s + .22, ox + mid + k * n * s / 2, .2, oz + mid).box(w, n * s + .22, 1.05, .22, ox + mid, .2, oz + mid + k * n * s / 2);
  const steps = Z.path.slice(1).flatMap((q, i) => { const a = spot(Z.path[i]), b = spot(q); return [0, .25, .5, .75].map(f => [a[0] + (b[0] - a[0]) * f, .42, a[1] + (b[1] - a[1]) * f]); }), trail = new M().ball(mat.hot, .19, 0, 0, 0, 1, 1, 1, [0, 0, 0], 10).stamp(steps); scene.add(trail);
  m.box(mat.brass, 3.4, 2.9, 1.1, qx + 7.4, .1, qz - 1.6, { r: .16 }).path(mat.steel, [[6.3, 2.9], [6.3, 4.3], [7.4, 5.3], [8.5, 4.3], [8.5, 2.9]].map(([x, y]) => [qx + x, y, qz - 1.6]), .24, 40, 12).cyl(mat.black, .34, .06, qx + 7.4, 1.8, qz - 1.03, { axis: 'z' }).box(mat.black, .24, .9, .06, qx + 7.4, .9, qz - 1.03);
  put(person('reach', { top: 'orange', legs: 'navy', skin: 'skinA' }), 7, 6, 1.2, 150, 1.25); put(person('tablet', { top: 'shirt', legs: 'slate', skin: 'skinC' }), 7, 8, 3.4, 200, 1.25);
  bake();

  // The cable visits every district, and traffic keeps the streets awake
  const B = 10.9 - DZ, L = P.cable(stage, [[-64, .16, 11], [-30, .16, 10.9], [0, .16, 10.9], [30, .16, 10.9], [60, .16, 10.6], [64, .16, 4], [64, .16, 4.4 - DZ / 2], [60, .16, B], [30, .16, B], [0, .16, B], [-30, .16, B], [-64, .16, B]], { r: .14, pulses: 9, size: 1.5 }); scene.add(L);
  const traffic = [[P.truck('white', 'orange', 'DATA'), 14, 0, 1], [P.car('red'), 14, 60, 1], [P.van('teal', 'FIELD', '#fff'), 17, 20, -1], [P.truck('white', 'teal', 'ORDERS'), 14 - DZ, 40, 1], [P.car('mustard'), 17 - DZ, 0, -1], [P.car('white'), 17 - DZ, 70, -1]].map(([o, z, s0, d]) => { const g = o.mesh(0, -.04, z, d > 0 ? 0 : 180); scene.add(g); return [g, s0, d]; });

  let shown = -1; const screen = k => { if (k === shown) return; shown = k; count.redraw((g, w, h) => { g.fillStyle = '#0d1517'; g.fillRect(0, 0, w, h); P.text(g, String(k), 36, 108, 150, '#fff', 680); P.text(g, 'pipes counted', 36, 212, 46, '#9fb0ad', 500); }); };
  const shadows = stage.renderer.shadowMap; shadows.autoUpdate = false;
  return (c, t) => {
    if (stage.still || beat++ % 2 === 0) shadows.needsUpdate = true; // shadows move slowly enough to redraw on every other frame
    L.run(t, 9); for (const [g, s0, d] of traffic) g.position.x = (((t * 5 + s0) % 132) - 66) * d;
    const k = Math.min(ring.length, Math.floor((t * 4) % (ring.length + 12))); ring.forEach((p, i) => marks.set(i, ...p, 0, i < k ? 1 : .0001)); marks.done(); screen(k);
    arm.reach(Math.sin(t * .9) * 1.3, .8 + .5 * Math.sin(t * 1.8), .5 + Math.cos(t * .9) * .6);
    const q = (t * 9) % (steps.length + 40); steps.forEach((p, i) => trail.set(i, ...p, 0, i < q ? 1 : .0001)); trail.done();
    runners.forEach((g, i) => { const a = t * .7 + i * 2.1, r = 2.6 + i * .5; g.position.set(tx - 5.2 + Math.cos(a) * r, .1, tz + 3.4 + Math.sin(a) * r * .8); g.rotation.y = -a; });
  };
}
