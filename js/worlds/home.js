/* The home journey: one orange cable from a shop counter to a decision. Seven places, 40 m apart. */
import * as P from '../models.js';
import { T, lerp, sseg, seg, random, clamp } from '../core.js';
import { archive, control } from '../sets.js';
const { M, mat, person } = P;

const X = [0, 40, 80, 120, 139, 180, 222];
export const look = {
  bg: '#f5f6f4', fog: [60, 130], keys: [
    { p: [-4.4, 3.9, 13], l: [.5, 1.45, 0], s: .2, m: 1.7, lift: 4 },
    { p: [X[1] + 7, 4.6, 19.5], l: [X[1] + .2, -.3, 0], s: .18, m: 1.75, lift: 4 },
    { p: [X[2] - 5.4, 4, 15], l: [X[2] + .4, 1.15, 0], s: .17, m: 1.75, lift: 4 },
    { p: [X[3] - 4.6, 5.4, 18.5], l: [X[3] + .5, 1.75, 0], s: .21, m: 1.6 },
    { p: [X[4] + 5.5, 3.5, 11], l: [X[4] + .3, 1.15, 0], s: .2, m: 1.75, lift: 4 },
    { p: [X[5] - 3, 3.4, 12], l: [X[5] + .1, 1.5, 0], s: .18, m: 1.75, lift: 4 },
    { p: [X[6] + 6, 5.2, 15.5], l: [X[6] + .5, 1.8, -1.5], s: .17, m: 1.8 }]
};

export function build(stage) {
  const run = [], R = random(21);

  /* 0. The shop */
  { const m = new M(), x = X[0];
    m.box(mat.concrete, 9.4, .12, 7.2, 0, 0, -.4, { r: .02 }); for (let i = 0; i < 7; i++) m.box(mat.mid, .012, .002, 7.2, -4 + i * 1.33, .12, -.4, { r: 0 }); for (let i = 0; i < 5; i++) m.box(mat.mid, 9.4, .002, .012, 0, .12, -3.3 + i * 1.33, { r: 0 });
    m.box(mat.white, 9.4, 3.3, .16, 0, .12, -3.9).box(mat.teal, 9.4, .9, .06, 0, .12, -3.8, { r: 0 }).box(mat.white, .16, 3.3, 3.2, 4.62, .12, -2.4);
    for (let i = 0; i < 3; i++) m.add(P.shelves(i + 1), -3.1 + i * 2.55, .12, -3.5); m.add(P.shelves(5, 2, 1.3, 3), 3.3, .12, -.2, -90);
    m.box(mat.wood, 2.9, .95, .72, .7, .12, 0, { r: .02 }).box(mat.white, 3.1, .05, .86, .7, 1.07, 0, { r: .015 }); for (let i = 0; i < 9; i++) m.box(mat.bark, .015, .9, .01, -.6 + i * .325, .14, .362, { r: 0 });
    m.add(P.till(), .75, 1.12, -.06, 160).add(P.parcel(.4, .26, .32, 'ORDER'), -.25, 1.12, .02, 12).add(P.parcel(.26, .2, .24), -.22, 1.38, .02, -8);
    m.add(person('reach', { woman: true, top: 'teal', skin: 'skinB' }), .95, .12, -.78, 12).add(person('hold', { top: 'mustard', legs: 'denim', skin: 'skinA' }), -.15, .12, 1.05, 170).add(person('stand', { top: 'shirt', legs: 'khaki', skin: 'skinC', woman: true }), -1.7, .12, 1.5, 150);
    for (const [a, b, c] of [[-3.6, 0, 1.6], [-3.1, 0, 1.2], [-3.5, .34, 1.45], [-3.75, 0, 1.05]]) m.add(P.parcel(.5, .34, .42, 'WEB'), a, .12 + b, c, a * 40);
    m.box(mat.orange, 3, .5, .06, -1.2, 2.72, -3.78, { r: .02 }).card(P.sign('Pay here', { px: 84 }), 1.9, .47, -1.2, 2.97, -3.745); for (const a of [-3, 0, 3]) m.cyl(mat.dark, .16, .16, a, 2.7, -1, { r2: .05 }).rod(mat.dark, [a, 2.86, -1], [a, 3.4, -1], .008).ball(mat.lamp, .07, a, 2.71, -1);
    m.path(mat.orange, [[.75, 1.14, -.2], [.9, 1.14, -.4], [1.0, .9, -.42], [1.02, .2, -.46], [1.5, .17, -.8], [3.2, .165, .9], [4.4, .16, 1.7], [4.9, .08, 1.9], [7, .05, 2.1]], .035, 80);
    stage.during(-1, 1.2, m.mesh(x)); }

  /* 1. Under the street */
  { const m = new M(), x = X[1], top = 0;
    m.box(mat.soil, 19, 3.4, 7.4, 0, -3.5, -1, { r: 0 }).box(mat.concrete, 19, .1, 2.3, 0, -.1, 1.55, { r: 0 }).box(mat.asphalt, 19, .12, 5, 0, -.12, -2.2, { r: 0 }).box(mat.white, 19, .14, .16, 0, -.06, .36, { r: 0 }); for (let i = 0; i < 5; i++) m.box(mat.white, 1.7, .006, .12, -7.6 + i * 3.8, 0, -2.2, { r: 0 });
    m.box(mat.concrete, 19, .3, .02, 0, -.42, 2.71, { r: 0 }).box(mat.asphalt, 19, .12, .022, 0, -.12, 2.71, { r: 0 });
    // Ducts, half sunk into the cut face
    const D = [['orange', -1.05, .13], ['aqua', -1.5, .1], ['yellow', -1.5, .1, .24], ['black', -1.95, .15], ['teal', -2.35, .11]]; D.forEach(([c, y, r], i) => { m.cyl(mat.dark, r + .05, 19, 0, y + (i === 2 ? -.0 : 0), 2.7 + (i === 2 ? .02 : 0), { axis: 'x', seg: 24 }); });
    [['orange', -1.05], ['aqua', -1.5], ['yellow', -1.95], ['aqua', -2.35]].forEach(([c, y], i) => { for (let k = 0; k < (i ? 2 : 1); k++) m.path(mat[c], [[-9.5, y, 2.84], [-4, y + .03, 2.88 + k * .06], [0, y - .02, 2.88], [4, y + .03, 2.88 + k * .05], [9.5, y, 2.84]], i ? .035 : .06, 60, 8); });
    for (let i = 0; i < 60; i++) m.ball(i % 3 ? mat.grey : mat.mid, .04 + R() * .09, -9.3 + R() * 18.6, -3.3 + R() * 2.6, 2.69, 1.2, .8, .5, [0, 0, 0], 7);
    // Splice pit, cabinet and the crew
    m.box(mat.concrete, 2.1, 1.7, .08, 2.6, -1.75, 2.72).box(mat.black, 1.86, 1.46, .03, 2.6, -1.63, 2.76); for (let k = 0; k < 6; k++) m.box(mat.iron, 1.5, .13, .12, 2.6, -1.5 + k * .21, 2.82, { r: .02 }); for (let k = 0; k < 9; k++) m.path(mat[['orange', 'aqua', 'yellow'][k % 3]], [[1.75, -1.05 - (k % 3) * .45, 2.86], [2 + k * .12, -1.42 + (k % 6) * .21, 2.95], [2.3 + k * .09, -1.44 + (k % 6) * .21, 2.9]], .018, 16, 6);
    m.box(mat.teal, 1.3, 1.45, .5, 2.6, 0, 1.2, { r: .03 }).box(mat.black, 1.16, 1.22, .02, 2.6, .12, 1.46).box(mat.teal, .04, 1.35, .62, 3.28, .05, 1.74, { ry: -18 }); for (let k = 0; k < 5; k++) m.box(mat.iron, 1, .14, .03, 2.6, .22 + k * .22, 1.48).box(k === 3 ? mat.amber : mat.led, .04, .03, .02, 2.2, .27 + k * .22, 1.5, { r: 0 }); for (let k = 0; k < 7; k++) m.path(mat[['orange', 'aqua', 'yellow'][k % 3]], [[2.3 + k * .1, .3 + (k % 5) * .22, 1.5], [2.35 + k * .09, .16, 1.62], [2.5 + k * .03, .0, 1.5]], .011, 12, 6);
    m.path(mat.orange, [[2.6, .02, 1.6], [2.6, -.4, 2.8], [2.3, -.9, 2.92], [1.6, -1.05, 2.88]], .05, 30);
    m.add(person('reach', { vest: true, hat: 'white', legs: 'navy' }), 1.95, 0, 2.05, 150).add(person('tablet', { vest: true, hat: 'orange', legs: 'slate', skin: 'skinC' }), .4, 0, 1.4, 70);
    for (const [a, b] of [[-.9, 2.1], [4.4, 2.2], [4.6, .8]]) m.box(mat.orange, .34, .03, .34, a, 0, b).cyl(mat.orange, .14, .6, a, .02, b, { r2: .03 }).cyl(mat.white, .098, .12, a, .28, b, { r2: .075 });
    m.add(P.van('white', 'FIBRE'), -3.6, 0, -1.2, 180).add(P.car('blue'), 6, 0, -3.3).add(P.lamp(), -6.5, 0, .9, 180).add(P.tree(.95, 2), 7.6, 0, 1.6).add(P.tree(1.1, 5), -8.2, 0, 1.9); run.push(() => 0);
    stage.during(.1, 2, m.mesh(x)); }

  /* 2. The move */
  const load = new M().add(P.cart()).add(P.rack(1), 0, .18, 0).mesh(), crew = person('push', { vest: true, top: 'shirt', legs: 'navy', skin: 'skinA' }).mesh();
  { const m = new M(), x = X[2];
    m.box(mat.wood, 6.2, .1, 7, -4.4, 0, -.6, { r: 0 }).box(mat.white, 7.6, .1, 7, 4.2, 0, -.6, { r: 0 }).box(mat.iron, 1.6, .06, 3, -.45, .06, .3, { r: .01 }); for (let i = 0; i < 13; i++) m.box(mat.grey, .01, .002, 7, .6 + i * .6, .1, -.6, { r: 0 }); for (let i = 0; i < 12; i++) m.box(mat.grey, 7.4, .002, .01, 4.2, .1, -3.9 + i * .6, { r: 0 });
    m.add(P.mainframe(), -6.7, .1, -2.4).add(P.mainframe(), -6.9, .1, .3, 60); m.box(mat.cream, .9, .75, .6, -3.1, .1, -2.3, { r: .03 }).box(mat.cream, .5, .42, .46, -3.1, .85, -2.35, { r: .06 }).card(P.lit(P.paint(256, 200, (g, w, h) => { g.fillStyle = '#04120a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) P.text(g, 'SELECT * FROM ORDERS'.slice(0, 8 + i * 5 % 13), 14, 22 + i * 22, 17, '#49e08a', 500); })), .38, .3, -3.1, 1.07, -2.115);
    for (let i = 0; i < 9; i++) if (i !== 4) m.add(P.rack(i % 3, 2.4), 1.5 + i * .61, .1, -2.6); for (let i = 0; i < 3; i++) m.add(P.rack((i + 1) % 3, 2.4), 7.2, .1, -.7 + i * .61, -90);
    m.box(mat.iron, 6.4, .03, .4, 4.2, 2.75, -2.6).path(mat.orange, [[-6.2, 2.1, -2.4], [-4.6, 2.5, -2.5], [-2.4, 2.75, -2.6], [0, 2.8, -2.6], [4, 2.83, -2.55], [7.2, 2.82, -2.5]], .045, 70); for (const a of [1.2, 4.2, 7.2]) m.rod(mat.iron, [a, 2.75, -2.75], [a, .1, -3.15], .03); for (let i = 0; i < 8; i++) m.path(mat.orange, [[1.6 + i * .68, 2.8, -2.55], [1.62 + i * .68, 2.6, -2.5], [1.6 + i * .68, 2.3, -2.6]], .016, 10, 6);
    m.add(person('tablet', { top: 'blue', legs: 'khaki', skin: 'skinB', tie: true }), 3.4, .1, .6, -50).add(person('stand', { vest: true, hat: 'white', legs: 'slate', skin: 'skinC' }), -2.2, .1, 2.3, 130);
    const g = stage.during(1.1, 3, m.mesh(x)), b = new T.Group(); b.position.set(x, 0, 0); b.add(load, crew); g.add(b); }

  /* 3 and 4. Refine, then check: one production line */
  const lumps = new M().ball(mat.maroon, .13, 0, .1, 0, 1.2, .8, 1, [0, 0, 0], 6).ball(P.mat.brass, .1, .12, .08, .06, 1, .9, 1.2, [30, 0, 0], 5).ball(mat.bark, .09, -.12, .07, -.05, 1, 1, 1, [0, 0, 0], 5).stamp(Array(9).fill([0, -9, 0]));
  const bars = ['bronze', 'silver', 'gold', 'dull'].map(k => P.ingot(k).stamp(Array(24).fill([0, -9, 0])));
  const pusher = new M().box(mat.orange, .3, .3, .06, 0, -.15, 0, { r: .02 }).cyl(mat.chrome, .035, .7, 0, 0, -.38, { axis: 'z' }).mesh();
  { const m = new M(), x = X[3], h = .95;
    m.box(mat.concrete, 33, .12, 8.4, 8.5, -.02, -.6, { r: .02 }); for (const z of [1.35, -1.9]) m.box(mat.yellow, 32, .003, .1, 8.5, .1, z, { r: 0 }); m.add(P.conveyor(31, .8, h), 9, .1, 0);
    // Three furnaces, each with a glowing door, hopper, pipework and gauges
    [[-4.2, 'iron'], [0, 'mid'], [4.2, 'white']].forEach(([a, c], i) => {
      m.box(mat[c], 2.1, .75, 2.5, a, .1, -.25, { r: .05 }).box(mat[c], 2.1, 1.25, 1.1, a, .85, -.95, { r: .05 }).box(mat[c], 2.1, .9, 2.5, a, 1.6, -.25, { r: .07 }).box(mat.dark, 2.2, .1, 2.6, a, 1.54, -.25).box(mat[['hot', 'hot', 'amber'][i]], 1.6, .05, .5, a, 1.52, .3, { r: 0 });
      m.cyl(mat.steel, .34, .9, a - .4, 2.5, -.5, { r2: .62, seg: 28 }).cyl(mat.steel, .64, .07, a - .4, 3.38, -.5, { seg: 28 }).cyl(mat.iron, .17, 2.2, a + .6, 2.4, -.9, { seg: 20 }).cyl(mat.iron, .22, .08, a + .6, 4.5, -.9).path(mat.steel, [[a + .6, 2.9, -.7], [a + 1, 2.9, -.1], [a + 1.3, 2.4, .1], [a + 1.2, 1.4, -.1]], .07, 24);
      m.card(P.sign(['Bronze', 'Silver', 'Gold'][i], { px: 88, fg: c === 'white' ? '#16201f' : '#fff' }), 1.5, .375, a, 2.1, 1.01); for (const k of [-.7, .72]) m.cyl(mat.white, .1, .03, a + k, 1.78, 1.01, { axis: 'z' }).rod(mat.red, [a + k, 1.78, 1.03], [a + k + .05, 1.84, 1.03], .007);
      m.box(mat.dark, .5, .6, .2, a + .78, .3, 1.08, { r: .02 }).box(mat.led, .05, .05, .02, a + .65, .75, 1.18).box(mat.amber, .05, .05, .02, a + .78, .75, 1.18); });
    // Walkway behind
    m.box(mat.iron, 13, .08, 1.2, 0, 2, -2.9); for (let i = 0; i < 6; i++) m.box(mat.iron, .1, 1.9, .1, -6.3 + i * 2.52, .1, -3.4).box(mat.iron, .1, 1.9, .1, -6.3 + i * 2.52, .1, -2.4); P.railing(m, [[-6.4, -2.35], [6.4, -2.35]], 2.08); P.railing(m, [[-6.4, -3.45], [6.4, -3.45]], 2.08); for (let i = 0; i < 8; i++) m.box(mat.iron, .26, .04, 1, 6.7 + i * .24, 1.84 - i * .24, -2.9);
    m.add(person('tablet', { vest: true, hat: 'white', legs: 'navy' }), 2.1, 2.08, -2.85, 10).add(person('reach', { vest: true, hat: 'yellow', legs: 'slate', skin: 'skinC' }), 2.3, .1, 1.75, 140).add(person('stand', { vest: true, hat: 'yellow', legs: 'navy', skin: 'skinA' }), -6.6, .1, 1.7, 60);
    // Inspection
    const q = X[4] - X[3]; m.add(P.gate('Check'), q, .1, 0).add(P.bin('maroon'), q + 2.35, .1, 1.3).add(person('tablet', { top: 'shirt', legs: 'navy', woman: false, skin: 'skinB' }), q + .6, .1, 1.95, 190).box(mat.white, 1.5, .95, .7, q - 1.7, .1, 1.75, { r: .03 }).add(P.monitor(P.glass(3, false)), q - 1.85, 1.05, 1.75, 16).add(P.scale(), q - 1.15, 1.05, 1.7);
    m.add(P.pallet(), q + 5.6, .1, 1.9); for (let l = 0; l < 4; l++) for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) m.add(P.ingot('gold'), q + 5.16 + i * .22, .25 + l * .086, 1.69 + j * .42); m.box(mat.dark, .4, .6, .3, q + 2.35, .3, -.85).add(person('push', { vest: true, hat: 'white', legs: 'slate', skin: 'skinA' }), q + 5.4, .1, -2, 90).add(P.cart(), q + 6.5, .1, -2, 90);
    const g = stage.during(2, 5, m.mesh(x)); for (const o of [lumps, ...bars]) { o.position.x = x; g.add(o); } pusher.position.set(X[4] + 2.35, 1.22, -.5); g.add(pusher); }

  /* 5. The archive: the arm finds the closest passages */
  const shelf = archive(X[5]); stage.during(4, 6.2, shelf);

  /* 6. The control room */
  { const m = new M(); m.path(mat.orange, [[-9, .05, 3.4], [-6.6, .06, 3.2], [-6, .16, 3], [-4, .165, 1.2], [-2.4, .165, .4], [0, .165, -.2], [0, .3, -1], [0, .7, -1.1]], .045, 70); stage.during(5.1, 9, control().mesh(X[6]), m.mesh(X[6])); }

  // The line between the places
  const links = [[X[0] + 7, 2.1, X[1] - 9.5, 2.86], [X[1] + 9.5, 2.86, X[2] - 7.6, 2], [X[2] + 8, 1.6, X[3] - 8, 1.8], [X[4] + 14, 1.4, X[5] - 4.4, 1.2], [X[5] + 8, 0, X[6] - 9, 3.4]].map(([a, za, b, zb], i) => { const dip = i === 0 || i === 1, n = P.cable(stage, [[a, dip && i === 1 ? -1.05 : .05, za], [a + (b - a) * .3, .05, za + 1.2], [a + (b - a) * .7, .05, zb - 1.2], [b, i === 0 ? -1.05 : .05, zb]], { r: .05, pulses: 3 }); stage.during(i - .2 + (i > 2 ? 1 : 0), i + 1.8 + (i > 2 ? 1 : 0), n); return n; });

  return (c, t) => {
    links.forEach(l => l.run(t, 7));
    const u = sseg(c, 1.75, 2.45), lx = lerp(-4.2, 2.6, u); load.position.set(lx, .1, .55); load.rotation.y = 0; crew.position.set(lx - 1.12, .1 + Math.abs(Math.sin(u * 40)) * .015, .55); crew.rotation.y = Math.PI / 2; load.children.forEach(o => o); load.rotation.y = Math.PI / 2;
    // Raw lumps in, gold out
    const v = t * .55, gap = .62, n = [0, 0, 0, 0]; for (let i = 0; i < 9; i++) { const x = -6.2 + ((v + i * .6) % 1.6 + 0) * 1; lumps.set(i, i < 3 ? -6.2 + (v + i * gap) % (gap * 2.2) : 0, i < 3 ? 1.05 : -9, 0, i * 70); } lumps.done();
    const off = v % gap, base = Math.floor(v / gap), q = X[4] - X[3] + 2.35; let push = 0;
    for (let i = 0; i < 46; i++) { const x = -3.2 + i * gap + off; if (x > 23.8) break; const id = ((i - base) % 9 + 9) % 9, isBad = id === 4; let k = x < 0 ? 0 : x < 4.2 ? 1 : 2, y = 1.05, z = 0, rz = 0; if (isBad && k === 2) { k = 3; const p = seg(x, q - .12, q + .5); if (p > 0) { if (p < .5) push = Math.max(push, Math.sin(p * 2 * Math.PI)); z = Math.min(1.3, p * 2.8); y = z > .42 ? Math.max(.24, 1.05 - ((z - .42) * 2) ** 2 * .6) : 1.05; rz = z > .42 ? (z - .42) * 60 : 0; if (x > q + 2.6) y = -9; else if (p >= 1) { bars[3].set(n[3]++, q + .1, .24, 1.3, 70); continue; } bars[3].set(n[3]++, q, y, z, 90, 1, 0, rz); continue; } } if (n[k] < 24) bars[k].set(n[k]++, x, y, z, 90); }
    bars.forEach((b, i) => { for (let k = n[i]; k < 24; k++) b.set(k, 0, -9, 0); b.done(); }); pusher.position.z = -.62 + push * .5;
    shelf.run(t);
  };
}
