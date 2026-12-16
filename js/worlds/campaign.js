/* Campaign Monitoring: a billboard on a busy corner, the events it sets off, and the room that watches them. */
import * as P from '../models.js';
import { slab, control, meeting } from '../sets.js';
import { T, lerp, sseg, seg, random } from '../core.js';
const { M, mat, person } = P;

const A = 60, B = 100;
export const look = {
  bg: '#f6f4f0', fog: [75, 170], shadowSize: 28, sun: '#ffe9cc', keys: [
    { p: [-13, 8, 38], l: [1.5, 6, -1], s: .2, v: .25, m: 1.8, lift: 1 }, { p: [3, 4.4, 20], l: [9.6, 2.1, 4], s: .2, m: 1.7, lift: 6 }, { p: [A + 5.5, 5.2, 15.5], l: [A + .5, 1.8, -1.5], s: .19, m: 1.8 },
    { p: [A - 2.2, 2.9, 5.6], l: [A - .4, 2.2, -3.5], s: .2, m: 2, lift: 4 }, { p: [B - 5, 3.9, 12.5], l: [B + .2, 1.45, -.4], s: .2, m: 1.7 }]
};
export function build(stage) {
  const m = new M(), R = random(9);
  m.box(mat.concrete, 46, .1, 20, 2, -.1, -6, { r: 0 }).box(mat.asphalt, 46, .05, 7, 2, -.05, 7.4, { r: 0 }).box(mat.concrete, 46, .12, 2.4, 2, -.06, 12.2, { r: 0 }); for (let i = 0; i < 11; i++) m.box(mat.white, 1.9, .006, .12, -19 + i * 4, .002, 7.4, { r: 0 }); for (let i = 0; i < 8; i++) m.box(mat.white, .5, .006, 6, -6.4 + i * .95, .003, 7.4, { r: 0 });
  m.add(P.tower(11, 2, 8, '#e6dfd2', '#86969a'), 3, 0, -8).add(P.tower(8, 7, 8), -9.5, 0, -10).add(P.tower(9, 6, 8, '#dfe4e2', '#6f8b84'), 16.5, 0, -10).add(P.brickBlock(8, 3, 7), -19.4, 0, -9);
  for (const [a, b, s] of [[-14.5, 2.6, 2], [-6.5, 2.6, 5], [13.6, 1.4, 4], [21, 2.6, 6]]) m.add(P.tree(1, s), a, 0, b); for (const a of [-17, -2, 18]) m.add(P.lamp(), a, 0, 3.3);
  // Street level: a bus shelter, a kiosk and people on their phones
  m.box(mat.dark, 4, .1, 1.5, 8.2, 2.5, 1.6).box(mat.glass, 3.9, 2, .04, 8.2, .3, .95, { r: 0 }).box(mat.wood, 2.6, .07, .42, 7.9, .5, 1.3); for (const a of [6.4, 10]) m.box(mat.dark, .08, 2.5, .08, a, 0, 1); m.box(mat.dark, .16, 2, 1.2, 10.1, .3, 1.6).card(P.lit(P.dash(1), 1), 1.05, 1.8, 10.0, 1.3, 1.6, { ry: -90 }); for (const a of [7, 8.6]) m.box(mat.dark, .06, .5, .3, a, 0, 1.3);
  for (const [x, z, p, r, o] of [[7.5, 2.8, 'tablet', 20, { top: 'maroon', skin: 'skinC' }], [8.7, 3, 'tablet', -30, { top: 'shirt', legs: 'khaki', skin: 'skinB', woman: true }], [4.4, 3.4, 'tablet', -60, { top: 'mustard', legs: 'denim', skin: 'skinA' }], [3.5, 3.6, 'talk', 70, { top: 'teal', skin: 'skinB' }], [-3.8, 3, 'tablet', 150, { top: 'blue', legs: 'khaki', skin: 'skinC' }], [11.6, 3.4, 'tablet', -50, { top: 'sari', woman: true, skin: 'skinB' }], [1.6, 2.6, 'reach', 190, { top: 'shirt', legs: 'navy', skin: 'skinA' }]]) m.add(person(p, o), x, 0, z, r);
  // The billboard on the roof
  const steel = new M(); for (const x of [-4, -1.3, 1.3, 4]) steel.rod(mat.iron, [x, 0, 0], [x, 6.4, 0], .09).rod(mat.iron, [x, 0, -2.4], [x, 5.4, -.1], .07).rod(mat.iron, [x, 1.2, 0], [x, .2, -2.2], .05); for (let i = 0; i < 3; i++) steel.rod(mat.iron, [-4 + i * 2.65, .1, 0], [-1.35 + i * 2.65, 1.5, 0], .05); steel.box(mat.dark, 10.6, 5, .4, 0, 1.6, .2, { r: .05 }).box(mat.iron, 10.6, .06, .8, 0, 1.5, .7); P.railing(steel, [[-5.3, 1.08], [5.3, 1.08]], 1.5, 'steel'); m.add(steel, 3, 7.7, -5.4);
  stage.during(-1, 2, m.mesh());
  const ad = P.paint(1024, 480, g => g), am = new T.Mesh(new T.PlaneGeometry(10.3, 4.7), P.lit(ad, 1)); am.position.set(3, 11.8, -4.97); stage.during(-1, 2, am); let last = -1;
  const drawAd = k => { if (k === last) return; last = k; ad.redraw((g, w, h) => { const C = [['#ff5a1f', '#fff'], ['#1c3346', '#f2b61c'], ['#f2b61c', '#16201f']][k]; g.fillStyle = C[0]; g.fillRect(0, 0, w, h); g.fillStyle = C[1]; g.globalAlpha = .16; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(w - 160, h / 2, 60 + i * 60, 0, 7); g.lineWidth = 18; g.strokeStyle = C[1]; g.stroke(); } g.globalAlpha = 1; P.text(g, ['Summer sale', 'Two days left', 'Tap to order'][k], 60, h / 2, 118, C[1], 700); }); };
  // Every look and tap leaves as an event
  const ev = new M().box(P.beam('#ff6a2a', 1.5), .22, .22, .22, 0, 0, 0, { r: .05 }).stamp(Array(46).fill([0, -20, 0])); const src = [[7.5, 3.1], [8.7, 3.3], [4.1, 3.5], [-3.6, 2.7], [11.3, 3.6], [1.6, 2.2]], evs = Array.from({ length: 46 }, (_, i) => ({ s: i % 4 === 0 ? [3 + (R() - .5) * 9, 10.2 + R() * 3, -4.6] : [src[i % 6][0], 1.15, src[i % 6][1]], o: R(), v: .16 + R() * .08 })); stage.during(-1, 2.2, ev);
  const van = P.van('white', 'LIVE').mesh(13.6, 0, 6.2, 180); van.add(new M().lathe(mat.white, [[0, 0], [.5, .1], [.95, .42]], 0, 0, 0).cyl(mat.dark, .05, .7, 0, 0, 0).mesh(.6, 2.7, 0)); van.children.at(-1).rotation.set(-.5, 0, .5); stage.during(-1, 2, van);
  const cars = ['blue', 'maroon', 'white'].map(c => P.car(c).mesh()), bus = P.van('mustard', 'CITY', '#16201f').mesh(); stage.during(-1, 2, ...cars, bus);
  const L = P.cable(stage, [[14, .05, 5], [18, .05, 4.6], [30, .05, 4.4], [44, .05, 2], [A - 6.4, .05, 2.6], [A - 5.6, .17, 2.4], [A - 2, .17, .6], [A, .17, -.4]], { r: .06, pulses: 6 }); stage.during(.2, 3, L);

  stage.during(1.1, 3.7, control({ alert: 5 }).mesh(A)); const halo = new M().box(P.mat.alarm, 2.2, .05, .06, 0, 0, 0, { r: 0 }).box(P.mat.alarm, 2.2, .05, .06, 0, 1.36, 0, { r: 0 }).box(P.mat.alarm, .05, 1.36, .06, -1.1, 0, 0, { r: 0 }).box(P.mat.alarm, .05, 1.36, .06, 1.1, 0, 0, { r: 0 }).mesh(A - Math.sin(13 / 57.3) * 9.6, 2.84, -Math.cos(13 / 57.3) * 9.6 + 5.68, 13); stage.during(2.3, 3.7, halo, person('reach', { top: 'mustard', legs: 'navy', skin: 'skinC' }).mesh(A - 1.2, .12, -2.7, 195));
  stage.during(2.9, 9, meeting(P.glass(1, false)).mesh(B), new M().path(mat.orange, [[-12, .05, 2.2], [-6, .05, 2.4], [-4.1, .16, 2.2], [-2, .165, 1], [.2, .165, .5], [.2, .8, .5]], .045, 50).mesh(B));

  return (c, t) => {
    drawAd(Math.floor(t / 3.2) % 3); L.run(t, 7); cars.forEach((o, i) => { const d = i % 2 ? -1 : 1, x = d * (((t * (5 + i) + i * 19) % 50) - 25) + 2; o.position.set(x, 0, d > 0 ? 9.1 : 5.9); o.rotation.y = d > 0 ? 0 : Math.PI; }); bus.position.set(((t * 4 + 33) % 50) - 23, 0, 9.1); if (c > .75) bus.visible = cars[0].visible = cars[2].visible = false; else bus.visible = cars[0].visible = cars[2].visible = true;
    const dish = [13.1, 3.1, 6.2]; evs.forEach((e, i) => { const p = (t * e.v + e.o) % 1, f = p * p * (3 - 2 * p), y = lerp(e.s[1], dish[1], f) + Math.sin(p * Math.PI) * (e.s[1] > 5 ? 2 : 3.4); ev.set(i, lerp(e.s[0], dish[0], f), y, lerp(e.s[2], dish[2], f), t * 60 + i * 30, Math.sin(p * Math.PI) ** .5, t * 40); }); ev.done();
    halo.visible = Math.sin(t * 4) > -.4;
  };
}
