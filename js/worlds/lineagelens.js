/* LineageLens: a small town on one power line. Touch one switch and see whose lights go out.
   11 poles are the measures, 12 houses are the visuals, 4 streets are the report pages. */
import * as P from '../models.js';
import { cone } from '../sets.js';
import { T, lerp, sseg, seg, clamp, random } from '../core.js';
const { M, mat, person } = P;

export const look = {
  bg: '#e9eef2', fog: [85, 190], shadowSize: 34, sun: '#ffe9cf', sunAt: [-20, 22, 18], sunPower: 2.7, keys: [
    { p: [4, 22, 52], l: [25, 1, 0], s: .2, v: .2, m: 2.0 }, { p: [-6.5, 3.2, 10.5], l: [-2.2, 1.35, 0], s: .2, m: 1.6, lift: 5 }, { p: [8, 13, 34], l: [20, 2.4, 0], s: .2, m: 1.9, lift: 2 },
    { p: [36, 23, 37], l: [45.5, 0, 0], s: .2, m: 1.9, lift: 2 }, { p: [-23, 4.2, 18.5], l: [-16.2, 1.4, 4], s: .21, m: 1.6, lift: 14 }, { p: [30, 12, 34], l: [44, 1, 2], s: .2, m: 1.9, lift: 8 }]
};
const POLES = [[9, -9], [9, 0], [9, 9], [18.5, -13.5], [18.5, -4.5], [18.5, 4.5], [18.5, 13.5], [28, -13.5], [28, -4.5], [28, 4.5], [28, 13.5]], STREET = [-13.5, -4.5, 4.5, 13.5];
const HOMES = STREET.flatMap((z, s) => [37, 45, 53].map((x, i) => [x, z - 3.1, s, i]));

export function build(stage) {
  const { scene } = stage, m = new M(), R = random(12);
  m.box(mat.lawn, 92, .1, 46, 21, -.12, 0, { r: 0 }); // lawn
  for (const z of STREET) { m.box(mat.asphalt, 27, .05, 2.6, 46, -.02, z + .8, { r: 0 }).box(mat.concrete, 27, .07, .7, 46, -.02, z - .9, { r: 0 }); } m.box(mat.asphalt, 2.8, .05, 32, 33, -.02, 0, { r: 0 }).box(mat.asphalt, 58, .05, 3.6, 4, -.025, 4.6, { r: 0 }); for (let i = 0; i < 14; i++) m.box(mat.white, 1.4, .006, .1, -23 + i * 4, .026, 4.6, { r: 0 });
  // The substation
  m.box(mat.concrete, 10.5, .12, 7.6, -2, -.04, -2.4).add(P.transformer(), -4.2, .06, -3.4).add(P.transformer(), -.2, .06, -3.4).add(P.pylon(8), 3.6, 0, -1.6, 90); P.railing(m, [[-7.2, 1.3], [-4.6, 1.3]], .06, 'steel'); P.railing(m, [[-.4, 1.3], [3, 1.3], [3, -6]], .06, 'steel'); P.railing(m, [[-7.2, 1.3], [-7.2, -6], [3, -6]], .06, 'steel');
  m.box(mat.grey, 2.5, 2.2, .7, -2.4, .06, -.4, { r: .03 }).box(mat.dark, 2.56, .12, .76, -2.4, 2.2, -.4).box(mat.white, 2.2, .5, .02, -2.4, 1.6, -.04).card(P.sign('NET_AMOUNT', { fg: '#16201f', px: 62 }), 1.9, .475, -2.4, 1.85, -.025); for (let i = 0; i < 3; i++) m.cyl(mat.white, .13, .04, -3.2 + i * .42, 1.25, -.04, { axis: 'z' }).rod(mat.red, [-3.2 + i * .42, 1.25, -.015], [-3.14 + i * .42, 1.33, -.015], .008).box(mat.dark, .24, .34, .04, -3.2 + i * .42, .5, -.04);
  m.add(person('lever', { vest: true, hat: 'white', legs: 'navy', skin: 'skinB' }), -2.15, .06, .62, 165).add(person('tablet', { top: 'blue', legs: 'khaki', skin: 'skinC', woman: true }), -4.1, .06, .95, 130);
  // Houses, gardens, the odd car
  HOMES.forEach(([x, z, s, i]) => { m.add(P.house(['cream', 'white', 'grey'][(s + i) % 3], ['maroon', 'slate', 'teal'][(s * 2 + i) % 3]), x, 0, z); if ((s + i) % 2) m.add(P.tree(.8 + R() * .3, s * 3 + i + 1), x + 3.9, 0, z + 1.2); if ((s * i) % 3 === 1) m.add(P.car(['blue', 'maroon', 'white', 'mustard'][s]), x + 1, 0, z + 4.2); }); for (let i = 0; i < 16; i++) m.add(P.tree(.8 + R() * .5, i % 7 + 1), -20 + R() * 50, 0, (i % 2 ? -1 : 1) * (17.5 + R() * 4)); for (let i = 0; i < 6; i++) m.add(P.tree(.9 + R() * .3, i + 1), -24 + i * 3.1, 0, -5 - R() * 8);
  // The checkpoint
  m.box(mat.white, 2, 2.4, 1.8, -12.9, 0, .6, { r: .04 }).box(mat.window, 1.6, 1, .04, -12.9, 1.1, 1.51).box(mat.window, .04, 1, 1.3, -13.91, 1.1, .6).box(mat.teal, 2.4, .14, 2.2, -12.9, 2.4, .6).add(person('reach', { vest: true, hat: 'white', legs: 'navy', skin: 'skinA' }), -14.4, 0, 2.2, -70); cone(m, -15.6, 6.8); cone(m, -17.6, 7);
  const poles = new M(); poles.cyl(mat.bark, .13, 6, 0, 0, 0, { r2: .09, seg: 10 }).box(mat.bark, .12, .14, 2, 0, 5.3, 0).rod(mat.iron, [0, 4.7, 0], [0, 5.35, .7], .02).rod(mat.iron, [0, 4.7, 0], [0, 5.35, -.7], .02); for (const z of [-.85, 0, .85]) poles.cyl(mat.cream, .05, .2, 0, 5.44, z, { r2: .035, seg: 10 }); POLES.forEach(([x, z]) => m.add(poles, x, 0, z)); scene.add(m.mesh());

  // Wires sag between poles. A red charge travels along them.
  const wires = [], hang = (a, b, d) => { const A = [a[0], a[2] ?? 5.64, a[1]], B = [b[0], b[2] ?? 5.64, b[1]], pts = [A, [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2 - .5, (A[2] + B[2]) / 2], B]; wires.push({ d, c: P.curve(pts), pts }); }, src = [3.6, -1.6, 7.6];
  for (let i = 0; i < 3; i++) hang(src, POLES[i], 0); [[0, 3], [0, 4], [1, 4], [1, 5], [2, 5], [2, 6], [3, 7], [4, 8], [5, 9], [6, 10]].forEach(([a, b], i) => hang(POLES[a], POLES[b], i < 6 ? 1 : 2)); HOMES.forEach(([x, z, s, i]) => hang(i ? [HOMES[s * 3 + i - 1][0], HOMES[s * 3 + i - 1][1], 5.1] : POLES[7 + s], [x, z, 5.1], 3 + i));
  const lines = new M(); wires.forEach(w => lines.path(mat.dark, w.pts, .028, 14, 5)); scene.add(lines.mesh()); const K = 14, hot = new M().ball(P.beam('#ff3a1c', 1.9), .085, 0, 0, 0, 1, 1, 1, [0, 0, 0], 8).stamp(Array(wires.length * K).fill([0, -20, 0])); scene.add(hot);
  // Windows that can go dark, and the marks over everything affected
  const glow = new M().card(P.beam('#ffffff', 1), 1.05, .95, 0, 0, 0).stamp(HOMES.flatMap(([x, z]) => [[x + .55, 1.5, z + 2.25], [x + 1.9, 1.5, z + 2.25], [x - 2.55, 1.5, z - .4, -90]])), gi = glow.children[0]; const frames = new M(); HOMES.forEach(([x, z]) => { for (const [a, b, r] of [[x + .55, z + 2.2, 0], [x + 1.9, z + 2.2, 0], [x - 2.5, z - .4, -90]]) frames.add(P.pane(1.05, .95), a, .99, b, r); }); scene.add(frames.mesh(), glow);
  const flag = new M().cyl(P.mat.alarm, .34, .1, 0, 0, 0, { axis: 'z', seg: 28 }).box(mat.white, .09, .28, .04, 0, -.04, .06, { r: .01 }).box(mat.white, .09, .08, .04, 0, -.17, .06, { r: .01 }), ok = new M().cyl(mat.green, .34, .1, 0, 0, 0, { axis: 'z', seg: 28 }).rod(mat.white, [-.15, 0, .07], [-.03, -.12, .07], .035).rod(mat.white, [-.03, -.12, .07], [.17, .12, .07], .035), where = [...POLES.map(([x, z]) => [x, 6.5, z]), ...HOMES.map(([x, z]) => [x, 6, z])], flags = flag.stamp(where), oks = ok.stamp(where); scene.add(flags, oks);
  const lever = new M().cyl(mat.dark, .09, .12, 0, 0, 0, { axis: 'z' }).box(mat.orange, .07, .5, .06, 0, 0, .05, { r: .02 }).ball(mat.red, .07, 0, .52, .05).mesh(-1.75, 1.2, .02); scene.add(lever);
  const gate = P.barrier(); gate.position.set(-15.2, 0, 2.2); gate.rotation.y = -Math.PI / 2; scene.add(gate); const van = P.van('white', 'RENAME', '#b3261e').mesh(-20.5, .02, 4.6); scene.add(van);
  const stop = new M().cyl(mat.dark, .05, 2.3, 0, 0, 0).cyl(mat.red, .46, .05, 0, 2.5, 0, { axis: 'z', seg: 8 }).card(P.sign('STOP', { w: 256, h: 128, px: 84 }), .74, .37, 0, 2.5, .03).mesh(-14.6, 0, 7.3, -38); scene.add(stop);
  const warm = new T.Color('#ffd68c').multiplyScalar(1.25), dark = new T.Color('#2b3136'), red = new T.Color('#ff4226').multiplyScalar(1.3), cc = new T.Color(); gi.setColorAt(0, warm);

  return (c, t) => {
    const cut = sseg(c, .85, 1.15) * (1 - sseg(c, 4.3, 4.75)), go = seg(c, 1.5, 2.75) * 6 * (c < 4.4 ? 1 : 0), back = sseg(c, 4.4, 4.9); lever.rotation.z = lerp(.5, -1.5, cut);
    wires.forEach((w, i) => { const k = clamp(go - w.d); for (let j = 0; j < K; j++) { const u = (j + .5) / K; if (u < k) { const p = w.c.getPointAt(u); hot.set(i * K + j, p.x, p.y, p.z, 0, 1 + .5 * Math.sin(t * 6 - u * 7 - w.d * 4)); } else hot.set(i * K + j, 0, -20, 0); } }); hot.done();
    const hit = i => i < 11 ? go > [0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2][i] + .95 : go > 3.9 + HOMES[i - 11][3] * .95;
    where.forEach(([x, y, z], i) => { const h = hit(i), face = Math.atan2(stage.camera.position.x - x, stage.camera.position.z - z) * 57.3, b = Math.sin(t * 2.5 + i) * .08; h ? flags.set(i, x, y + b, z, face, 1.5) : flags.set(i, 0, -20, 0); back > .5 && i > 10 ? oks.set(i, x, y + b, z, face, 1.5 * sseg(back, .5, 1)) : oks.set(i, 0, -20, 0); if (i > 10) for (let k = 0; k < 3; k++) gi.setColorAt((i - 11) * 3 + k, h ? ((i * 7 + k) % 5 === 0 && Math.sin(t * 13 + i) > .2 ? red : dark) : warm); }); flags.done(); oks.done(); gi.instanceColor.needsUpdate = true;
    const near = sseg(c, 3.4, 3.95); van.position.x = lerp(-27, -18.4, near); gate.open(c < 4.4 ? 1 - sseg(c, 3.5, 3.85) : 0);
  };
}
