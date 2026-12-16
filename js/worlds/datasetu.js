/* DataSetu: a bridge ("setu") between an old data yard and a new one. Containers are tables, trucks carry them over. */
import * as P from '../models.js';
import { slab, cone } from '../sets.js';
import { T, lerp, sseg, seg, clamp } from '../core.js';
const { M, mat, person } = P;

export const look = {
  bg: '#f2f5f6', fog: [110, 260], shadowSize: 30, sunAt: [-18, 30, 20], keys: [
    { p: [-30, 24, 62], l: [0, 1, 0], s: .2, v: .2, m: 2.1 }, { p: [-29.5, 5, 25], l: [-37.5, 1.9, 4], s: .22, m: 1.7, lift: 6 }, { p: [-10, 11, 34], l: [3, 3.5, 0], s: .21, m: 1.8, lift: 2 },
    { p: [5.5, 5.4, 20], l: [-1.4, 2.5, 0], s: .2, m: 1.8, lift: 3 }, { p: [24, 4.8, 18], l: [31, 1.9, 1], s: .22, m: 1.8, lift: 8 }, { p: [40, 20, 46], l: [4, 1, 0], s: .2, m: 2.1 }]
};
const LOADS = [['CUSTOMERS', 'cust_tbl', 'teal'], ['ORDERS', 'ord_hdr', 'navy'], ['PAYMENTS', 'pmt_txn', 'maroon']];

export function build(stage) {
  const { scene } = stage, m = new M(), span = 22;
  // Two banks and the water
  for (const s of [-1, 1]) { m.box(mat.soil, 38, 7, 26, s * (span + 19), -7.14, 0, { r: 0 }).box(mat.concrete, 38, .16, 26, s * (span + 19), -.16, 0, { r: 0 }).box(mat.asphalt, 38, .04, 5.4, s * (span + 19), -.02, 0, { r: 0 }); for (let i = 0; i < 9; i++) m.box(mat.white, 1.8, .006, .12, s * (span + 2.5 + i * 4), .02, 0, { r: 0 }); for (const z of [-3, 3]) m.box(mat.grey, 38, .14, .3, s * (span + 19), 0, z, { r: .02 }); for (let i = 0; i < 4; i++) m.add(P.lamp(), s * (span + 5 + i * 9), 0, -3.6).add(P.tree(1 + i * .1, i + 2), s * (span + [2.2, 8.6, 27.5, 35][i]), 0, [-10.5, -11.4, -11, 10.8][i]); }
  const water = new T.Mesh(new T.PlaneGeometry(44, 26, 88, 30), new T.MeshStandardMaterial({ color: '#4f94a0', roughness: .16, metalness: .25, transparent: true, opacity: .9 })); water.rotation.x = -Math.PI / 2; water.position.y = -4.6; water.receiveShadow = true; scene.add(water); const wp = water.geometry.attributes.position, w0 = wp.array.slice();
  // Old side: brick data centre, yard of containers, scanner, inspector
  m.add(P.brickBlock(14, 2, 8, 'SQL SERVER'), -40, 0, -8.6).add(P.mainframe(), -30.4, 0, -6.2, -20);
  for (const [a, z, r, i, y] of [[-46, 5.6, 0, 1, 0], [-39.4, 5.6, 0, 0, 0], [-46, 5.6, 0, 2, 2.5], [-32.8, 5.6, 0, 2, 0]]) m.add(P.container('mustard', LOADS[i][1], '#2c220c'), a, y, z, r);
  m.add(person('tablet', { vest: true, hat: 'white', legs: 'navy', skin: 'skinB' }), -36.4, 0, 8.6, 200).add(person('reach', { vest: true, hat: 'yellow', legs: 'slate', skin: 'skinC' }), -40.8, 0, 7.7, 180).add(person('stand', { top: 'blue', legs: 'khaki', skin: 'skinA' }), -35.5, 0, 8.9, 215); cone(m, -43.6, 8.2); cone(m, -29, 8); const scan = new M().box(P.beam('#ff5a1f', 2), .06, 2.5, .06, 0, 0, 0, { r: 0 }).mesh(-40, 0, 6.9); scene.add(scan);
  // New side: glass data centre, weighbridge, sign
  m.add(P.tower(13, 4, 8), 40, 0, -8.8).add(P.tower(7, 6, 7, '#dfe4e2', '#5f8f93'), 52, 0, -8.6); for (let i = 0; i < 3; i++) m.add(P.container(LOADS[i][2], LOADS[i][0]), 38 + i * 6.7, 0, 7.4); m.add(P.container('teal', 'CUSTOMERS'), 44.6, 2.5, 7.4);
  m.box(mat.steel, 11, .07, 4, 31, 0, 0, { r: .02 }).box(mat.yellow, 11, .075, .16, 31, 0, 1.95).box(mat.yellow, 11, .075, .16, 31, 0, -1.95).box(mat.white, 2.4, 2.5, 2, 31, 0, -4.8, { r: .05 }).box(mat.window, 1.9, 1, .06, 31, 1.1, -3.79).box(mat.teal, 2.7, .14, 2.4, 31, 2.5, -4.8).add(person('tablet', { vest: true, hat: 'white', legs: 'navy', skin: 'skinA' }), 33.4, 0, 3.6, 200).add(person('stand', { top: 'blue', legs: 'khaki', skin: 'skinC' }), 34.3, 0, 3.8, 220);
  for (const x of [27.6, 30.4]) m.rod(mat.dark, [x, 0, 4.3], [x, 2.2, 4.3], .05); m.box(mat.dark, 3.6, 1.7, .16, 29, 2.1, 4.3, { r: .04 });
  scene.add(m.mesh());
  const board = P.paint(720, 320, g => g), bm = new T.Mesh(new T.PlaneGeometry(3.4, 1.5), P.lit(board)); bm.position.set(29, 2.95, 4.39); scene.add(bm);
  let shown = -1; const write = k => { const v = Math.round(k * 24) / 24; if (v === shown) return; shown = v; board.redraw((g, w, h) => { g.fillStyle = '#0d1517'; g.fillRect(0, 0, w, h); ['Source', 'Target'].forEach((s, i) => { P.text(g, s, 40, 78 + i * 84, 46, '#9fb0ad', 500); g.fillStyle = '#24322f'; g.fillRect(240, 62 + i * 84, 430, 32); g.fillStyle = i ? '#1fb5ad' : '#ff5a1f'; g.fillRect(240, 62 + i * 84, 430 * (i ? v : 1), 32); }); P.text(g, v >= 1 ? 'Rows and checksums match' : 'Counting rows', 40, 266, 42, v >= 1 ? '#3cf0a0' : '#e8eceb'); }); };

  // The bridge. Deck pieces and stays arrive one after another.
  const fixed = new M(); for (const x of [-9, 9]) { for (const z of [-3, 3]) fixed.plate(mat.white, [[-.55, 0], [.55, 0], [.32, 18], [-.32, 18]], .8, x, -5.4, z, { bevel: .05 }); for (const y of [-1.3, 6.4, 10.8]) fixed.box(mat.white, .6, .6, 5.6, x, y, 0, { r: .05 }); fixed.box(mat.concrete, 3, 1.6, 9, x, -5.9, 0, { r: .1 }); } scene.add(fixed.mesh());
  const N = 22, w = span * 2 / N, deck = new M().box(mat.grey, w - .02, .4, 5.8, 0, -.4, 0, { r: .02 }).box(mat.asphalt, w, .04, 5, 0, -.02, 0, { r: 0 }).box(mat.white, w * .5, .006, .12, 0, .02, 0, { r: 0 }); P.railing(deck, [[-w / 2, -2.8], [w / 2, -2.8]], 0, 'steel'); P.railing(deck, [[-w / 2, 2.8], [w / 2, 2.8]], 0, 'steel'); const seglist = Array.from({ length: N }, (_, i) => [-span + w * (i + .5), 0, 0]), decks = deck.stamp(seglist); scene.add(decks);
  const stays = new T.Group(), sl = []; for (const px of [-9, 9]) for (const z of [-2.95, 2.95]) for (let i = 1; i <= 6; i++) for (const s of [-1, 1]) { const x = px + s * i * 2; if (Math.abs(x) > span - .5 || (px < 0 ? x > .1 : x < -.1)) continue; sl.push([x, new M().rod(mat.orange, [x, .1, z], [px, 7 + i * .86, z], .035, 6).mesh()]); } sl.forEach(s => stays.add(s[1])); scene.add(stays);
  const crane = new M().box(mat.yellow, 2.4, .7, 2.2, 0, .5, 0, { r: .06 }).box(mat.dark, 3, .5, .6, 0, 0, 1).box(mat.dark, 3, .5, .6, 0, 0, -1).box(mat.yellow, 1.1, 1.2, .9, .4, 1.2, .5, { r: .05 }).box(mat.window, .5, .7, .92, .85, 1.5, .5); for (const z of [-.3, .3]) crane.rod(mat.yellow, [.2, 1.1, z], [5.6, 8.6, z * .4], .07); for (let i = 1; i < 9; i++) crane.rod(mat.yellow, [.2 + i * .6, 1.1 + i * .83, -.3 + i * .02], [.8 + i * .6, 1.9 + i * .83, .3 - i * .02], .03); const cr = crane.rod(mat.black, [5.6, 8.6, 0], [5.6, 3.2, 0], .02).mesh(); scene.add(cr);

  // Gantry on the bridge where names and types change
  scene.add(new M().box(mat.white, .5, 6, .5, -2, 0, -3.3).box(mat.white, .5, 6, .5, -2, 0, 3.3).box(mat.white, 1.1, .9, 7.2, -2, 5.2, 0, { r: .06 }).box(mat.hot, .12, .1, 6, -2, 5.14, 0).card(P.sign('Rename, cast, derive', { w: 1024, h: 128, fg: '#16201f', px: 78 }), 5, .62, -2.56, 5.65, 0, { ry: -90 }).mesh());
  const fleet = LOADS.map(([after, before, c]) => { const a = P.truck('white', 'mustard', before, '#2c220c').mesh(), b = P.truck('white', c, after).mesh(), g = new T.Group(); g.add(a, b); scene.add(g); return { g, a, b }; });
  const L = P.cable(stage, [[-40, .1, -3.9], [-30, .1, -3.4], [-22, -.2, -3.15], [0, -.3, -3.15], [22, -.2, -3.15], [30, .1, -3.4], [40, .1, -3.9]], { r: .09, pulses: 5, size: 1.4 }); scene.add(L);

  return (c, t) => {
    const built = c < .6 ? 1 - sseg(c, .1, .6) : sseg(c, 1.45, 2.5), n = built * N; // seen whole at first, then taken down and rebuilt
    seglist.forEach(([x], i) => { const k = clamp(n - i), e = k * k * (3 - 2 * k); decks.set(i, x, (1 - e) * 5, 0, 0, k > 0 ? 1 : .0001); }); decks.done(); sl.forEach(([x, o]) => { const k = clamp(n - (x + span) / w); o.visible = k >= 1; });
    cr.visible = built > .01 && built < .995; cr.position.x = clamp(-span + n * w - 7, -27, 14);
    L.visible = built > .99; L.run(t, 8); for (let i = 0; i < wp.count; i++) wp.setZ(i, w0[i * 3 + 2] + Math.sin(w0[i * 3] * .9 + t * 1.2) * .06 + Math.cos(w0[i * 3 + 1] * 1.3 + t) * .05); wp.needsUpdate = true; water.geometry.computeVertexNormals();
    const weigh = c > 3.45 && c < 4.6, open = built > .99;
    fleet.forEach((f, i) => { let x = ((t * 4.2 + i * 27) % 81) - 40; if (weigh) x = i ? -60 : lerp(16, 32.3, sseg(c, 3.45, 3.95)); if (c > 2.5 && c < 3.45) x = ((t * 3 + i * 17) % 51) - 27; f.g.visible = open || x < -span - 8; if (!open) x = -27.6 - i * 11; f.g.position.set(x, .02, weigh && !i ? 0 : 1.15); const done = x - 2 > -2; f.a.visible = !done; f.b.visible = done; });
    write(clamp((c - 3.7) / .3)); scan.visible = c > .4 && c < 1.6; scan.position.x = -36.1 + Math.sin(t * .9) * 6;
  };
}
