/* Customer 360: parcels and contact cards meet in a warehouse, and end as one known person at a front door. */
import * as P from '../models.js';
import { slab, page, meeting } from '../sets.js';
import { T, lerp, sseg, seg, clamp, random } from '../core.js';
const { M, mat, person } = P;

const A = 46, B = 82, D = 118;
export const look = {
  bg: '#f3f5f1', fog: [70, 150], shadowSize: 24, keys: [
    { p: [-13, 10.5, 25], l: [.3, 1.5, -.5], s: .235, v: .2, m: 1.8, lift: 0 }, { p: [4.5, 3.9, 12], l: [.8, 1.2, .8], s: .21, m: 1.8, lift: 5 }, { p: [A - 3.8, 3.8, 17], l: [A + .1, 1.75, 0], s: .19, m: 1.8, lift: 5 },
    { p: [B + 3.4, 11.5, 18.5], l: [B - .3, .4, 0], s: .23, m: 1.9, lift: 2 }, { p: [D - 5, 3.9, 12.5], l: [D + .2, 1.45, -.4], s: .2, m: 1.7 }]
};
export function build(stage) {
  const m = new M(), R = random(14); m.box(mat.concrete, 27, .12, 17, 1, -.1, -2, { r: .02 }); for (const z of [3.1, -3.6]) m.box(mat.yellow, 25, .004, .1, 1, .02, z, { r: 0 });
  // Pallet racking along the back
  const bay = new M(); for (const x of [-1.5, 1.5]) for (const z of [-.5, .5]) bay.box(mat.blue, .1, 5.4, .1, x, 0, z, { r: .004 }); for (const x of [-1.5, 1.5]) for (let i = 0; i < 6; i++) bay.rod(mat.blue, [x, .3 + i * .85, i % 2 ? -.5 : .5], [x, 1.15 + i * .85, i % 2 ? .5 : -.5], .02, 5); for (const y of [1.7, 3.4, 5.1]) for (const z of [-.5, .5]) bay.box(mat.orange, 3, .12, .06, 0, y, z, { r: .006 });
  for (let i = 0; i < 7; i++) { const x = -9.8 + i * 3.1; m.add(bay, x, .02, -8.4); for (let l = 0; l < 4; l++) for (const s of [-.72, .72]) if (R() > .1) { const y = [.02, 1.84, 3.54, 5.24][l]; m.add(P.pallet(), x + s, y, -8.4); for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) for (let k = 0; k < 2 + (R() > .5 ? 1 : 0); k++) m.add(P.parcel(.54, .36, .44), x + s - .28 + a * .56, y + .145 + k * .36, -8.63 + b * .46, 0); } }
  // Two lines in, one line out
  m.add(P.conveyor(9), -5.5, .02, 1.9).add(P.conveyor(9), -5.5, .02, -1.6).add(P.conveyor(11), 7, .02, .15).box(mat.steel, 2.2, .2, 4.6, 0, .62, .15, { r: .05 }).box(mat.rubber, 2, .04, 4.4, 0, .8, .15).box(mat.iron, .3, .62, .3, -.7, 0, 1.7).box(mat.iron, .3, .62, .3, .7, 0, -1.4).add(P.gate('Join'), 3.3, .02, .15);
  for (const [a, s, c] of [[1.9, 'Orders', 'teal'], [-1.6, 'Contacts', 'navy']]) m.box(mat[c], 2.1, .6, .08, -8.6, 2.5, a - .62, { r: .02 }).card(P.sign(s, { px: 78 }), 1.9, .475, -8.6, 2.8, a - .575).rod(mat.iron, [-9.4, 0, a - .64], [-9.4, 3, a - .64], .035).rod(mat.iron, [-7.8, 0, a - .64], [-7.8, 3, a - .64], .035);
  m.add(person('reach', { vest: true, legs: 'navy', skin: 'skinB' }), -7.6, .02, 3.05, 150).add(person('hold', { vest: true, legs: 'slate', skin: 'skinC' }), -4, .02, -3.0, 20).add(person('tablet', { top: 'blue', legs: 'khaki', skin: 'skinA' }), 3.9, .02, 2.3, 190).add(person('push', { vest: true, hat: 'yellow', legs: 'navy', skin: 'skinB' }), 8.2, .02, -3.9, 90).add(P.cart(), 9.4, .02, -3.9, 90); for (let i = 0; i < 3; i++) m.add(P.parcel(.6, .4, .5), 9.4, .2 + i * .4, -3.9, i * 8);
  m.add(P.van('white', 'DELIVERY'), 12.6, .02, 3.9, 0).add(P.bin('teal'), 5.6, .02, 2.9).add(P.pallet(), -10.2, .02, 4.6); for (let i = 0; i < 7; i++) m.add(P.parcel(.5, .34, .44), -10.5 + (i % 2) * .56, .165 + (i >> 2) * .34, 4.35 + ((i >> 1) % 2) * .48); stage.during(-1, 2, m.mesh());
  const box = P.parcel(.46, .32, .38, 'ORDER').stamp(Array(12).fill([0, -9, 0])), card = new M().box(mat.white, .5, .02, .34, 0, 0, 0, { r: .008 }).cyl(mat.navy, .07, .008, -.13, .02, 0).box(mat.mid, .2, .006, .03, .09, .02, -.05, { r: 0 }).box(mat.grey, .2, .006, .03, .09, .02, .03, { r: 0 }).stamp(Array(12).fill([0, -9, 0])), joined = new M().add(P.parcel(.46, .32, .38, 'ORDER')).box(mat.orange, .48, .03, .4, 0, .15, 0, { r: .004 }).box(mat.white, .4, .012, .28, 0, .325, 0, { r: .006 }).cyl(mat.orange, .06, .008, -.1, .337, 0).stamp(Array(12).fill([0, -9, 0])); stage.during(-1, 2, box, card, joined);
  const L = P.cable(stage, [[12, .06, .2], [15, .05, 0], [22, .05, 2.6], [34, .05, 2.8], [A - 6, .05, 2]], { r: .05, pulses: 4 }); stage.during(.4, 2.6, L);

  // The doorstep
  const h = new M(); h.box(mat.concrete, 14, .12, 9, 0, -.06, .5, { r: .02 }).box(mat.lawn, 5, .06, 5, -4.4, .05, 1.5, { r: .02 }).add(P.house('cream', 'slate', 6.6, 4.4), -2.6, .05, -2.6).add(P.tree(1, 4), -6, .1, 1.6).add(person('hold', { top: 'orange', legs: 'navy', hat: 'orange', skin: 'skinC' }), -2.45, .06, 1.7, 205).add(P.parcel(.4, .28, .32, 'ORDER'), -2.63, 1.12, 1.35, 205).add(person('stand', { top: 'teal', legs: 'khaki', skin: 'skinB', woman: true }), -3.5, .06, .45, 25);
  h.box(mat.white, 3.7, 4.2, .2, 3.1, .06, -.6, { r: .05 }).card(page([['One customer', 48, 70, 50, '#e8eceb', 650], ['Contact', 48, 330, 32, '#9fb0ad'], ['from the CRM', 560, 330, 30, '#1fb5ad'], ['Orders', 48, 400, 32, '#9fb0ad'], ['from sales', 560, 400, 30, '#ff8a4a'], ['Segment', 48, 470, 32, '#9fb0ad'], ['from the model', 560, 470, 30, '#f2b61c'], ['Churn risk', 48, 540, 32, '#9fb0ad'], ['from the model', 560, 540, 30, '#f2b61c'], ['Same person, one record', 48, 770, 34, '#3cf0a0', 550]], { w: 820, h: 920, bars: [[48, 130, 130, 130, '#1fb5ad', 65], [94, 158, 38, 38, '#e6f3f1', 19], [78, 204, 70, 44, '#e6f3f1', 22], [210, 150, 360, 30, '#3a4c48', 8], [210, 200, 250, 22, '#2a3936', 8], [48, 620, 724, 60, '#18262a', 10], [48, 620, 470, 60, '#24504c', 10]] }), 3.5, 3.93, 3.1, 2.16, -.49).add(P.van('white', 'DELIVERY'), 8.6, .0, 2.4, 180);
  stage.during(1.1, 3, h.mesh(A));

  // Segments: people stand with the people they resemble
  const f = new M(), S = [['Regulars', -3.6, -2.5, 'teal', 'teal'], ['New', 3.5, -2.8, 'blue', 'blue'], ['Big orders', 3.9, 2.7, 'mustard', 'mustard'], ['At risk', -3.2, 2.9, 'orange', 'maroon']]; slab(f, 16, 13, 'white'); for (const [n, x, z, c] of S) f.cyl(mat[c], 2.35, .03, x, .12, z, { seg: 64 }).cyl(mat.white, 2.2, .034, x, .12, z, { seg: 64 }).cyl(mat[c], .001, .001, x, .12, z).card(P.sign(n, { fg: '#16201f', px: 76 }), 2, .5, x, .165, z + 2.75, { rx: -90 });
  const crowd = []; S.forEach(([, x, z, , top], s) => { for (let i = 0; i < 7; i++) { const a = i * .9 + s, r = i ? 1.35 + (i % 2) * .2 : 0, o = { top, legs: ['navy', 'khaki', 'slate', 'denim'][i % 4], skin: ['skinA', 'skinB', 'skinC'][(i + s) % 3], woman: i % 3 === 1 }; const px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r; if (s === 3 && i > 3) { const g = person('walk', o).mesh(B + px, .15, pz, 225); crowd.push({ g, px, pz, i }); } else f.add(person(i % 3 ? 'stand' : 'talk', o), px, .15, pz, a * 57 + 180); } });
  stage.during(2.1, 4, f.mesh(B), ...crowd.map(w => w.g));
  stage.during(3, 9, meeting(P.glass(2, false), ['maroon', 'blue', 'shirt', 'mustard']).mesh(D), new M().path(mat.orange, [[-12, .05, 2.2], [-6, .05, 2.4], [-4.1, .16, 2.2], [-2, .165, 1], [.2, .165, .5], [.2, .8, .5]], .045, 50).mesh(D));

  return (c, t) => {
    L.run(t, 6); const v = t * .75; for (let i = 0; i < 12; i++) { const a = (v + i * 1.15) % 13.8, y = .83; let x = -9.8 + a, z = 1.9; if (x > -.9) { z = lerp(1.9, .15, sseg(x, -.9, .7)); } const live = x < .55 && a < 12; live ? box.set(i, x, y, z, 0) : box.set(i, 0, -9, 0); const b = (v + i * 1.15 + .2) % 13.8; x = -9.8 + b; z = -1.6; if (x > -.9) z = lerp(-1.6, .15, sseg(x, -.9, .7)); x < .55 ? card.set(i, x, y + .01, z, 0) : card.set(i, 0, -9, 0); const j = (v + i * 1.15) % 13.8; j < 11.6 ? joined.set(i, .55 + j, y, .15, 0) : joined.set(i, 0, -9, 0); } box.done(); card.done(); joined.done();
    crowd.forEach(({ g, px, pz, i }) => { const p = sseg(c, 2.75, 3.4) * (1.4 + i * .5); g.position.set(B + px - p * .8, .15 + Math.abs(Math.sin(p * 5 + i)) * .03, pz + p * .62); g.rotation.y = 5.25; });
  };
}
