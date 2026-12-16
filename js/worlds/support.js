/* Customer Support AI: a call floor, the archive that remembers every call, and the answer it returns. */
import * as P from '../models.js';
import { slab, page, archive } from '../sets.js';
import { T, lerp, sseg, seg, clamp, random } from '../core.js';
const { M, mat, person } = P;

const A = 34, B = 66;
export const look = {
  bg: '#f1f5f6', fog: [60, 130], keys: [
    { p: [-6.4, 3.2, 9], l: [-1.2, 1.45, -1], s: .21, m: 1.7, lift: 1 }, { p: [7, 6.4, 15.5], l: [.4, 1, -1.8], s: .2, m: 1.8, lift: 4 }, { p: [A + 5.2, 5.6, 14], l: [A + .1, 1.4, 0], s: .2, m: 1.8, lift: 0 },
    { p: [A - 3.4, 2.7, 8.2], l: [A - .1, 1.55, 0], s: .2, m: 1.8, lift: 4 }, { p: [B - 4, 3.2, 10], l: [B + .2, 1.5, 0], s: .21, m: 1.7 }]
};
export function build(stage) {
  const R = random(4), m = new M(); slab(m, 15, 11, 'concrete', 0, -1, 0, 1.25); m.box(mat.white, 15, 3.6, .16, 0, .12, -6.4).box(mat.teal, 15, 1, .04, 0, .12, -6.3, { r: 0 });
  // Agents, two to a desk, with low screens between them
  const tops = ['blue', 'maroon', 'mustard', 'shirt', 'teal', 'sari', 'navy', 'shirt', 'blue'], skins = ['skinB', 'skinC', 'skinA']; let n = 0;
  for (const z of [1.2, -1.6, -4.4]) for (const x of [-4.4, 0, 4.4]) { m.add(P.desk(1.9, [n % 2 ? 3 : 1, 0]), x, .12, z, 180).add(P.chair(), x, .12, z + .78, 180).add(person('sit', { top: tops[n], skin: skins[n % 3], headset: true, woman: n % 3 === 1 }), x, .12, z + .73, 180).box(mat.grey, 2.05, 1.12, .05, x, .12, z - .43, { r: .015 }).box(mat.white, .05, 1.12, .8, x + 1.04, .12, z - .06, { r: .015 }); n++; }
  m.add(person('talk', { top: 'shirt', legs: 'navy', skin: 'skinB' }), 2.2, .12, 2.9, -70).add(person('tablet', { top: 'mustard', legs: 'slate', woman: true, skin: 'skinC' }), 1.1, .12, 3, 85).cyl(mat.white, .25, .45, -6.9, .12, -5.5, { r2: .3 }).add(P.tree(.42, 3), -6.9, .4, -5.5).cyl(mat.white, .25, .45, 6.7, .12, -5.4, { r2: .3 }).add(P.tree(.42, 6), 6.7, .4, -5.4);
  stage.during(-1, 2.4, m.mesh());
  const board = P.paint(1280, 320, g => g), wall = new T.Mesh(new T.PlaneGeometry(8.6, 2.15), P.lit(board)); wall.position.set(0, 2.45, -6.28); stage.during(-1, 2.4, wall); const env = Array.from({ length: 96 }, (_, i) => (.25 + R() * .75) * (Math.sin(i / 5) * .3 + .7) * ((i % 24) > 19 ? .12 : 1)); let drawn = 0;
  const L = P.cable(stage, [[-2.2, .17, 4.8], [2, .17, 4.2], [7.4, .17, 3.6], [9, .05, 3], [18, .05, 3.4], [26, .05, .6], [A - 4.3, .05, .3]], { r: .05, pulses: 5 }); stage.during(-1, 3.4, L);

  const arc = archive(A); stage.during(1.1, 3.9, arc);
  // Neighbours in meaning hang close together in the air above the floor
  const pt = new M().ball(mat.white, .055, 0, 0, 0, 1, 1, 1, [0, 0, 0], 12).mesh(), G = [['teal', -1.5, 2.6, .9], ['blue', 1.35, 3, .4], ['mustard', -.1, 3.55, -.6], ['maroon', 1.6, 2.0, 1.4]], clouds = G.map(([c, x, y, z]) => { const l = []; for (let i = 0; i < 46; i++) { const a = R() * 6.28, b = Math.acos(2 * R() - 1), r = .62 * Math.cbrt(R()); l.push([x + r * Math.sin(b) * Math.cos(a), y + r * Math.cos(b), z + r * Math.sin(b) * Math.sin(a), [R() * 5 - 2.5, 1.2 + R() * 3, R() * 4 - 1]]); } const s = new M().ball(mat[c], .052, 0, 0, 0, 1, 1, 1, [0, 0, 0], 12).stamp(l.map(p => [p[0], p[1], p[2]])); s.l = l; return s; }), cg = new T.Group(); cg.position.x = A; cg.add(...clouds); stage.during(1.3, 2.75, cg);

  // The answer, on a supervisor's desk
  const q = new M(); slab(q, 8.6, 6.6, 'concrete', 0, 0, 0, 1.2); q.box(mat.white, 8.6, 3.3, .14, 0, .12, -3.2).box(mat.black, 5.5, 2.75, .1, .5, .5, -3.06, { r: .02 });
  q.card(page([['What happened on this call', 44, 66, 40, '#e8eceb', 650], ['Delivery was late twice. The customer asked', 44, 132, 27, '#b7c4c1', 450], ['for a refund and the agent agreed.', 44, 170, 27, '#b7c4c1', 450], ['Quality', 44, 258, 30, '#e8eceb'], ['Sentiment', 44, 340, 30, '#e8eceb'], ['Saved to Azure Cosmos DB', 44, 424, 26, '#3cf0a0', 550]], { w: 896, h: 464, bars: [[250, 244, 590, 28, '#24322f', 14], [250, 244, 480, 28, '#1fb5ad', 14], [250, 326, 590, 28, '#24322f', 14], [250, 326, 250, 28, '#f2b61c', 14]] }), 5.36, 2.62, .5, 1.87, -2.995);
  q.add(P.desk(2, [3, 1]), -.5, .12, .5, 180).add(P.chair(), -.5, .12, 1.3, 180).add(person('sit', { top: 'blue', skin: 'skinB' }), -.5, .12, 1.24, 180).add(person('reach', { top: 'shirt', legs: 'navy', skin: 'skinA' }), 2.5, .12, -1.5, 200).add(person('tablet', { top: 'sari', woman: true, skin: 'skinC' }), 2.2, .12, .5, 190).box(mat.white, .9, .72, .6, -3.3, .12, -2.4, { r: .02 }).box(mat.dark, .6, .34, .44, -3.3, .84, -2.4, { r: .04 }).card(mat.white, .3, .4, -3.3, 1.2, -2.3, { rx: -60 });
  q.path(mat.orange, [[-9, .05, 1.6], [-5, .05, 1.8], [-4.2, .16, 1.7], [-2, .165, .9], [-.6, .165, .4], [-.6, .7, .2]], .045, 60); stage.during(2.9, 9, q.mesh(B));

  return (c, t) => {
    L.run(t, 4); arc.run(t * 1.05);
    if (t - drawn > .07 || t < drawn) { drawn = t; board.redraw((g, w, h) => { g.fillStyle = '#0d1517'; g.fillRect(0, 0, w, h); P.text(g, 'Live calls', 42, 48, 34, '#e8eceb'); for (let i = 0; i < 96; i++) { const v = env[(i + Math.floor(t * 9)) % 96] * 190; g.fillStyle = i > 70 ? '#ff5a1f' : '#1fb5ad'; g.fillRect(42 + i * 12.5, 190 - v / 2, 7, v); } }); }
    const k = sseg(c, 1.55, 2.15); clouds.forEach((s, j) => { s.l.forEach((p, i) => { const f = clamp(k * 1.5 - i / 90), e = f * f * (3 - 2 * f), w = Math.sin(t * .8 + i) * .03; s.set(i, lerp(p[3][0], p[0], e), lerp(p[3][1], p[1], e) + w, lerp(p[3][2], p[2], e), 0, sseg(c, 1.4, 1.6) * (1 - sseg(c, 2.45, 2.7))); }); s.done(); });
  };
}
