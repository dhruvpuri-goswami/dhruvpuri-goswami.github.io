/* Rooms that appear in more than one place. */
import * as P from './models.js';
import { T, lerp, sseg, random } from './core.js';
const { M, mat, person } = P;

export const slab = (m, w, d, c = 'concrete', x = 0, z = 0, y = 0, tile = 0) => { m.box(mat[c], w, .12, d, x, y, z, { r: .015 }); if (tile) { for (let a = tile; a < w; a += tile) m.box(mat.grey, .012, .002, d, x - w / 2 + a, y + .12, z, { r: 0 }); for (let a = tile; a < d; a += tile) m.box(mat.grey, w, .002, .012, x, y + .12, z - d / 2 + a, { r: 0 }); } return m; };
export const cone = (m, x, z, y = 0) => m.box(mat.orange, .34, .03, .34, x, y, z).cyl(mat.orange, .14, .6, x, y + .02, z, { r2: .03 }).cyl(mat.white, .098, .12, x, y + .28, z, { r2: .075 });
/* A screen with lines of real text on it. rows: [text, size, colour, weight] */
export const page = (rows, { w = 768, h = 480, bg = '#0d1517', bars = [] } = {}) => P.lit(P.paint(w, h, g => { g.fillStyle = bg; g.fillRect(0, 0, w, h); for (const [x, y, a, b, c, r = 8] of bars) { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, a, b, r); g.fill(); } for (const [t, x, y, px, c, wt = 600] of rows) P.text(g, t, x, y, px, c, wt); }), .95);

/* A curved archive and the arm that fetches from it */
export function archive(X, question = 'Why was my order late?') {
  const g = new T.Group(), R = random(21), arm = P.robotArm('orange'), slots = [], rad = 3.1, list = [[], [], [], []], m = new M(); g.position.x = X;
  const tape = c => new M().box(mat[c], .085, .24, .26, 0, 0, 0, { r: .012 }).box(mat.white, .05, .11, .004, 0, .07, .132, { r: 0 }), hit = tape('orange').stamp(Array(5).fill([0, 0, 0]));
  m.cyl(mat.white, 4.4, .12, 0, 0, 0, { seg: 72 }).cyl(mat.dark, 4.44, .06, 0, 0, 0, { seg: 72 });
  for (let a = -80; a <= 80; a += 20) {
    const s = Math.sin(a / 57.3), c = -Math.cos(a / 57.3), u = new M(); u.box(mat.white, 1.08, 3.1, .04, 0, 0, -.17); for (const k of [-.53, .53]) u.box(mat.white, .03, 3.1, .34, k, 0, 0); for (let r = 0; r <= 9; r++) u.box(mat.white, 1.06, .025, .34, 0, r * .34 + .02, 0, { r: .003 }); m.add(u, s * rad, .12, c * rad, -a);
    for (let r = 0; r < 9; r++) for (let k = 0; k < 10; k++) { const o = -.455 + k * .101, p = [s * rad + Math.cos(a / 57.3) * o, .165 + r * .34, c * rad + Math.sin(a / 57.3) * o, -a]; if ([[-40, 5, 5], [-20, 3, 4], [0, 6, 6], [20, 4, 5], [40, 6, 3]].some(q => q[0] === a && q[1] === r && q[2] === k)) slots.push(p); else if (R() > .1) list[R() * 3.4 | 0].push(p); }
  }
  ['navy', 'teal', 'grey', 'cream'].forEach((c, i) => g.add(tape(c).stamp(list[i]))); arm.position.y = .12; g.add(hit, arm);
  m.box(mat.white, 1.5, .9, .6, 2.25, .12, 1.8, { r: .03, ry: -20 }).add(P.monitor(page([[question, 66, 82, 36, '#e8eceb']], { h: 460, bars: [[40, 46, 600, 72, '#22302f', 18], ...[0, 1, 2, 3, 4].flatMap(i => [[40, 160 + i * 52, 18, 26, i ? '#2b3c3a' : '#ff5a1f', 3], [76, 166 + i * 52, 560 - i * 70, 14, '#5f7571', 3]])] }), .85), 2.2, 1.02, 1.8, -20).add(person('stand', { woman: true, top: 'maroon', skin: 'skinB' }), 2.75, .12, 2.75, -160).box(mat.white, 1, .8, .5, -1.75, .12, 1.65, { r: .03, ry: 25 });
  m.path(mat.orange, [[2.2, .2, 1.8], [3.2, .16, 1.4], [4.3, .16, .6], [4.8, .05, .3], [8, .05, 0]], .04, 40); g.add(m.mesh());
  g.run = t => {
    const T0 = 4.4, j = Math.floor(t / T0) % 5, f = (t % T0) / T0, s = slots[j], near = [s[0] * .86, s[1], s[2] * .86], home = [-1.5, 1.2, 1.35], k = f < .42 ? sseg(f, .04, .36) : 1 - sseg(f, .5, .86), A = near.map((v, i) => lerp(home[i], v, k)), r = Math.hypot(A[0], A[2]);
    if (r < 1.25) { const q = Math.atan2(A[0], A[2]), b = r < .05 ? -1.6 : q; A[0] = Math.sin(b) * 1.25; A[2] = Math.cos(b) * 1.25; } arm.reach(A[0], A[1], A[2]);
    slots.forEach((p, i) => { if (i === j && f > .38) { f < .88 ? hit.set(i, A[0] * 1.05, A[1] - .1, A[2] * 1.05, p[3] * k) : hit.set(i, -1.75 + (i - 2) * .14, .92, 1.65, 25); } else if (i < j) hit.set(i, -1.75 + (i - 2) * .14, .92, 1.65 - (i - 2) * .06, 25); else hit.set(i, ...p); }); hit.done();
  };
  g.run(0); return g;
}

/* A control room: a wall of screens and the people who use it */
export function control({ alert = -1, floor = 'teal' } = {}) {
  const m = new M(); m.box(mat.dark, 12.4, .12, 9.2, 0, 0, -.2, { r: .02 }).box(mat[floor], 12.1, .01, 8.9, 0, .12, -.2, { r: 0 });
  for (let a = -2; a <= 2; a++) for (let r = 0; r < 2; r++) { const q = a * 13, s = Math.sin(q / 57.3), c = Math.cos(q / 57.3), w = 2.14, k = (a + 2) * 2 + r * 3, bad = k === alert; m.add(new M().box(mat.black, w, 1.34, .1, 0, 0, 0, { r: .01 }).card(P.glass(bad ? 0 : k, false, bad, 1.15), w - .04, 1.3, 0, .67, .052), s * 9.6, 1.5 + r * 1.36, -c * 9.6 + 5.6, -q); }
  for (const a of [-4.2, -1.4, 1.4, 4.2]) m.box(mat.iron, .12, 1.6, .12, a, .12, -4.25 + Math.abs(a) * .16);
  [[-3.6, -.9, 12], [0, -1.2, 0], [3.6, -.9, -12]].forEach(([a, z, r], i) => m.add(P.desk(2.2, [i, i + 1, i + 3]), a, .12, z, 180 + r).add(P.chair(), a, .12, z + .78, 180 + r).add(person('sit', { top: ['blue', 'shirt', 'maroon'][i], skin: ['skinB', 'skinC', 'skinA'][i], headset: i === 1 }), a, .12, z + .72, 180 + r));
  for (const a of [-1.9, 1.9]) m.add(P.desk(2, [3 + (a > 0 ? 1 : 0), 5]), a, .12, 1.9, 180).add(P.chair(), a, .12, 2.68, 180);
  return m.add(person('sit', { top: 'teal', skin: 'skinA' }), -1.9, .12, 2.62, 180).add(person('talk', { top: 'shirt', legs: 'navy', skin: 'skinB' }), 3.7, .12, 1.2, 205).add(person('tablet', { top: 'mustard', legs: 'slate', woman: true, skin: 'skinC' }), 4.6, .12, .8, 225);
}

/* A team around a table, looking at one big screen */
export function meeting(screen, tops = ['blue', 'maroon', 'shirt', 'teal']) {
  const m = new M(); slab(m, 8.4, 6.6, 'concrete', 0, 0, 0, 1.2); m.box(mat.white, 8.4, 3.4, .14, 0, .12, -3.2).box(mat.black, 5.2, 2.9, .1, .2, .5, -3.06, { r: .02 }).card(screen, 5.08, 2.78, .2, 1.95, -3);
  m.box(mat.wood, 3.6, .07, 1.35, .2, .83, .5, { r: .03 }); for (const x of [-1.2, 1.6]) m.box(mat.dark, .12, .72, .8, x, .12, .5); for (const [x, z, r, i] of [[-.8, 1.5, 180, 0], [.4, 1.5, 180, 1], [1.5, 1.5, 180, 2]]) m.add(P.chair(), x, .12, z, r).add(person('sit', { top: tops[i], skin: ['skinB', 'skinC', 'skinA'][i], woman: i === 1 }), x, .12, z - .05, r);
  for (const [x, z] of [[-.6, .7], [.5, .6]]) m.box(mat.steel, .34, .012, .24, x, .9, z).box(mat.steel, .34, .22, .012, x, .91, z - .13, { rx: -14 }); m.cyl(mat.white, .036, .09, 1.2, .9, .8).cyl(mat.white, .036, .09, 1.7, .9, .4);
  return m.add(person('talk', { top: tops[3], legs: 'navy', skin: 'skinB' }), -2.9, .12, -1.9, 50).add(P.tree(.34, 4), 3.6, .12, -2.6).cyl(mat.white, .22, .4, 3.6, .12, -2.6, { r2: .27 });
}
