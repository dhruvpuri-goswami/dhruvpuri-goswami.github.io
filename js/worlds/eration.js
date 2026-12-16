/* E-Ration: a fair price shop, the card that opens it, the store behind it and the record it leaves. */
import * as P from '../models.js';
import { slab, page } from '../sets.js';
import { T, lerp, sseg, seg, clamp, random } from '../core.js';
const { M, mat, person } = P;

const A = 40, B = 78;
export const look = {
  bg: '#f7f3ea', fog: [60, 140], sun: '#ffe6bf', sunAt: [-16, 22, 15], sky: '#fffaf0', ground: '#d8cdb8', keys: [
    { p: [-7, 4.6, 18], l: [.6, 1.9, 0], s: .2, v: .2, m: 1.7, lift: 0 }, { p: [2.9, 2.5, 6.6], l: [1.25, 1.5, .3], s: .2, m: 1.8, lift: 6 }, { p: [A - 4.4, 4.8, 14], l: [A + .8, 1.75, -3], s: .2, m: 1.8, lift: 7 },
    { p: [-4.4, 2.7, 7.8], l: [-.9, 1.3, .8], s: .22, m: 1.8, lift: 9 }, { p: [B - 5, 3.8, 12], l: [B + .1, 1.4, -.2], s: .2, m: 1.7 }]
};
export function build(stage) {
  const R = random(6), m = new M(); m.box(mat.concrete, 17, .2, 11, 0, -.2, .5, { r: .03 }).box(mat.lawn, 4, .05, 11, 6.5, 0, .5, { r: .02 }).box(mat.concrete, 10.4, .22, 6.2, 0, 0, -1.4, { r: .02 });
  // The shop front
  m.box(mat.teal, 9, 3.5, .2, 0, .2, -4).box(mat.teal, .2, 3.5, 4.2, -4.4, .2, -2).box(mat.teal, .2, 3.5, 4.2, 4.4, .2, -2).box(mat.cream, 9.4, .5, .5, 0, 3.5, -.1, { r: .03 }).box(mat.cream, 9.6, .16, 4.8, 0, 3.98, -1.9, { r: .03 }).box(mat.navy, 8.2, .9, .12, 0, 4.14, .2, { r: .02 }).card(P.sign('Fair Price Shop', { w: 1024, h: 128, px: 92 }), 6.4, .8, 0, 4.6, .27); for (const x of [-4.3, 4.3]) m.box(mat.cream, .34, 3.4, .34, x, .2, .05, { r: .03 });
  for (let i = 0; i < 17; i++) m.box(i % 2 ? mat.white : mat.maroon, .55, .03, 1.5, -4.4 + i * .55, 3.2, .82, { rx: 17, r: .004 });
  m.add(P.shelves(8, 2.6, 2.4, 4), 2.8, .2, -3.65).box(mat.wood, 5.2, .95, .7, 1, .2, -.1, { r: .02 }).box(mat.wood, 5.5, .06, .9, 1, 1.15, -.1, { r: .015 });
  // Stock, open sacks of grain and pulses
  for (let l = 0; l < 3; l++) for (let i = 0; i < 4 - l; i++) m.add(P.sack(['RICE', 'WHEAT', 'SUGAR'][(i + l) % 3]), -3.7 + i * .6 + l * .3, .2 + l * .34, -3.3 + .1 * l, 0, 1, l ? 0 : 0); const open = (x, z, c) => { m.cyl(mat.jute, .3, .56, x, .02, z, { r2: .34, seg: 28 }).ring(mat.jute, .33, .035, x, .58, z, 90).ball(mat[c], .31, x, .55, z, 1, .42, 1); }; open(-3.6, 1.35, 'cream'); open(-2.75, 1.55, 'mustard'); open(-3.1, 2.3, 'maroon');
  m.add(P.scale(), -.9, 1.21, -.05).lathe(mat.steel, [[.001, 0], [.2, .01], [.26, .1], [.27, .1]], -.9, 1.34, -.05).ball(mat.cream, .22, -.9, 1.41, -.05, 1, .5, 1);
  m.add(person('talk', { top: 'shirt', legs: 'khaki', skin: 'skinA' }), .1, .2, -1, 6).add(person('hold', { top: 'sari', woman: true, skin: 'skinC' }), .05, .02, 1.25, 175).add(person('stand', { top: 'mustard', legs: 'navy', skin: 'skinB', s: .68 }), -.62, .02, 1.35, 160).add(person('stand', { top: 'blue', legs: 'slate', skin: 'skinB' }), 3.9, .02, 2.2, 205).add(person('tablet', { top: 'teal', woman: true, legs: 'khaki', skin: 'skinC' }), 4.7, .02, 2.9, 210).add(person('stand', { top: 'maroon', legs: 'khaki', skin: 'skinA' }), 5.7, .02, 3.3, 215);
  m.cyl(mat.mid, .05, .9, 3, .0, .9).add(P.tree(1.25, 2), 6.8, -.02, -2.6).box(mat.black, .5, .03, .36, 1.62, 1.21, .1, { r: .01 }).rod(mat.iron, [1.62, 1.22, .02], [1.62, 1.5, -.02], .03);
  // Card reader, with a large card so the code can be seen
  const qr = P.paint(420, 420, (g, w) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, w); g.fillStyle = '#16201f'; const n = 21, s = w / n; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const f = (a, b) => x >= a && x < a + 7 && y >= b && y < b + 7, e = (a, b) => { const i = x - a, j = y - b; return i === 0 || j === 0 || i === 6 || j === 6 || (i > 1 && i < 5 && j > 1 && j < 5); }; if (f(0, 0) ? e(0, 0) : f(14, 0) ? e(14, 0) : f(0, 14) ? e(0, 14) : R() > .52) g.fillRect(x * s, y * s, s + .5, s + .5); } });
  const card = new M(); card.box(mat.white, 1.1, .72, .02, 0, -.36, 0, { r: .009 }).box(mat.navy, 1.1, .16, .024, 0, .2, 0, { r: .004 }).card(P.sign('Ration card', { px: 80, align: 'left' }), .62, .155, -.2, .28, .0135).card(P.print(qr), .44, .44, .27, -.1, .0135); for (let i = 0; i < 4; i++) card.box(i ? mat.grey : mat.mid, .4 - i * .05, .035, .006, -.28 - (i * .025), .08 - i * .1, .012, { r: 0 }); const cm = card.mesh(1.62, 1.86, .02, 14); stage.during(-1, 1.9, cm); const scan = new M().box(P.beam('#ff5a1f', 2), .5, .012, .012, 0, 0, 0, { r: 0 }).mesh(); stage.during(.4, 1.9, scan);
  const tick = new M().cyl(mat.green, .16, .03, 0, 0, 0, { axis: 'z', seg: 32 }).rod(mat.white, [-.07, 0, .025], [-.015, -.055, .025], .015).rod(mat.white, [-.015, -.055, .025], [.08, .06, .025], .015).mesh(2.3, 2.1, .1, 14); stage.during(.4, 1.9, tick);
  stage.during(-1, 1.9, m.mesh());

  // The store: counted sacks on pallets, a truck at the door
  const w = new M(); w.box(mat.concrete, 24, .14, 13, 3, -.08, -1, { r: .02 }).box(mat.cream, 18, 4.6, .2, 0, .06, -7.3).box(mat.maroon, 18, .7, .04, 0, .06, -7.18, { r: 0 }); for (const x of [-8.4, -5.9, 8]) w.box(mat.iron, .24, 4.6, .24, x, .06, -7); for (const z of [-2.3]) w.box(mat.yellow, 16, .004, .1, 0, .062, z, { r: 0 });
  const stock = []; for (const [i, n] of ['RICE', 'WHEAT', 'SUGAR', 'RICE'].entries()) { const x = -4.6 + i * 2.2; w.add(P.pallet(), x, .06, -4.6).box(mat.navy, 1.3, .42, .05, x, 3.0, -7.1).card(P.sign(n[0] + n.slice(1).toLowerCase(), { px: 84 }), 1.2, .3, x, 3.21, -7.07); for (let l = 0; l < 5; l++) for (let k = 0; k < 3; k++) stock.push([x - .4 + k * .4, .06 + .15 + l * .27 + .14, -4.6, n, l]); }
  w.add(P.truck('white', 'teal', 'STOCK'), 11.2, .02, 1.6, 180).add(person('tablet', { top: 'shirt', legs: 'navy', skin: 'skinB' }), -1.2, .06, -2.4, 175).add(person('hold', { vest: true, legs: 'slate', skin: 'skinC' }), 2.6, .06, -2.2, 160).add(P.sack(''), 2.75, .95, -2.6, 70, .6, -90).add(person('reach', { vest: true, legs: 'navy', skin: 'skinA' }), -5.9, .06, -3.6, 160).add(person('push', { vest: true, legs: 'slate', skin: 'skinB' }), -2.6, .06, .6, 90).add(P.cart(), -1.4, .06, .6, 90); for (let i = 0; i < 4; i++) w.add(P.sack(''), -1.4 - .5, .42 + i * .24, .6, 90, .9, -90);
  stage.during(1.1, 3, w.mesh(A)); const lying = P.sack('').stamp(stock.map(() => [0, -9, 0])); lying.position.x = A; stage.during(1.1, 3, lying); const board = P.paint(900, 420, g => g), bm = new T.Mesh(new T.PlaneGeometry(3.9, 1.82), P.lit(board, .95)); bm.position.set(A + 5.3, 2.5, -7.05); stage.during(1.1, 3, bm, new M().box(mat.dark, 4.1, 2, .08, 0, 0, 0, { r: .02 }).mesh(A + 5.3, 1.5, -7.13)); let shown = -1;

  // The office that keeps the record
  const o = new M(); slab(o, 9.4, 7, 'concrete', 0, 0, 0, 1.2); o.box(mat.cream, 9.4, 3.4, .14, 0, .12, -3.4).box(mat.teal, 9.4, .9, .04, 0, .12, -3.31, { r: 0 }).box(mat.black, 5, 2.4, .08, .6, .95, -3.28, { r: .02 });
  o.card(page([['Ration record', 46, 62, 42, '#e8eceb', 650], ...['Rice, 5 kg', 'Wheat, 5 kg', 'Sugar, 1 kg', 'Complaint received'].flatMap((s, i) => [[s, 96, 148 + i * 66, 31, i === 3 ? '#f2b61c' : '#dfe7e5', 500], [['Collected', 'Collected', 'Collected', 'Open'][i], 720, 148 + i * 66, 29, i === 3 ? '#f2b61c' : '#3cf0a0', 550]])], { w: 900, h: 432, bars: [0, 1, 2, 3].map(i => [44, 136 + i * 66, 24, 24, i === 3 ? '#f2b61c' : '#2fd18a', 12]) }), 4.88, 2.3, .6, 2.15, -3.23);
  o.add(P.desk(1.9, [3]), -1.6, .12, .3, 180).add(P.chair(), -1.6, .12, 1.1, 180).add(person('sit', { top: 'blue', skin: 'skinB' }), -1.6, .12, 1.04, 180).add(P.desk(1.9, [0]), 1.6, .12, .3, 180).add(P.chair(), 1.6, .12, 1.1, 180).add(person('sit', { top: 'maroon', woman: true, skin: 'skinC' }), 1.6, .12, 1.04, 180).add(person('talk', { top: 'shirt', legs: 'khaki', skin: 'skinA' }), 3.6, .12, -1.2, 215).add(person('stand', { top: 'sari', woman: true, skin: 'skinB' }), 2.9, .12, -2, 60).box(mat.white, .5, .3, .4, -.5, .87, .3, { r: .03 }).card(mat.white, .2, .5, -.5, 1.3, .22, { rx: 14 });
  o.path(mat.orange, [[-10, .05, 2], [-5.4, .05, 2.2], [-4.6, .16, 2.1], [-2.6, .165, .8], [-1.6, .165, .3], [-1.6, .7, .2]], .045, 50); stage.during(2.6, 9, o.mesh(B));
  const L = P.cable(stage, [[1.62, 1.22, -.1], [1.7, 1.21, -.5], [1.8, .4, -.55], [3.8, .25, -.4], [5.4, .05, .4], [8.6, .05, 1.6], [20, .05, 3.6], [A - 9.2, .05, 5.2]], { r: .035, pulses: 4 }); stage.during(-1, 2.6, L);
  const grain = new M().ball(mat.cream, .012, 0, 0, 0, 1, 1.8, 1, [0, 0, 0], 6).stamp(Array(150).fill([0, -9, 0])), gr = Array.from({ length: 150 }, () => [R(), R() - .5, R() - .5]); const scoop = new M().cyl(mat.steel, .09, .2, 0, 0, 0, { axis: 'x', r2: .11 }).rod(mat.wood, [.1, 0, 0], [.34, .05, 0], .018).mesh(-.78, 1.98, -.05); stage.during(-1, 1.9, grain, scoop);

  stage.sets.forEach(s => { if (s.b === 1.9) s.also = [2.2, 3.8]; });
  return (c, t) => {
    L.run(t, 4);
    for (let i = 0; i < 150; i++) { const p = (gr[i][0] + t * 1.5) % 1; grain.set(i, -.9 + gr[i][1] * .07, 1.95 - p * .5, -.05 + gr[i][2] * .07, 0, 1, i * 40); } grain.done(); scoop.rotation.z = .35 + Math.sin(t * 2) * .05;
    const k = (t * .42) % 1, y = k < .5 ? k * 2 : 2 - k * 2, a = 14 / 57.3; scan.position.set(1.62 + .27 * Math.cos(a) + .03 * Math.sin(a), 1.54 + y * .42, .02 - .27 * Math.sin(a) + .03); scan.rotation.y = a; const ok = sseg(c, .75, 1) ; tick.scale.setScalar(Math.max(.001, ok)); cm.position.y = 1.86;
    const f = seg(c, 1.6, 2.35), n = Math.round(f * stock.length); stock.forEach((p, i) => { const q = clamp(f * stock.length - i); q > 0 ? lying.set(i, p[0], p[1] + (1 - q) * .9, p[2], 0, .95, -90) : lying.set(i, 0, -9, 0); }); lying.done();
    if (n !== shown) { shown = n; board.redraw((g, W, H) => { g.fillStyle = '#0d1517'; g.fillRect(0, 0, W, H); P.text(g, 'Stock', 44, 58, 42, '#e8eceb'); ['Requested', 'Allotted', 'Counted'].forEach((s, i) => { const v = [1, .86, f * .86][i]; P.text(g, s, 44, 150 + i * 86, 34, '#9fb0ad', 500); g.fillStyle = '#24322f'; g.fillRect(260, 136 + i * 86, 590, 28); g.fillStyle = ['#7fa6b8', '#f2b61c', '#1fb5ad'][i]; g.fillRect(260, 136 + i * 86, 590 * v, 28); }); }); }
  };
}
