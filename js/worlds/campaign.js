/* Campaign Monitoring: a live terrain of campaign events, one row per channel, time running from left to right.
   Events rain in, the raw spikes settle into KPIs, paid social collapses and the check catches it, and the dashboard stays minutes old. */
import { T, sseg, random, lerp, clamp } from '../core.js';
import { card, tag, many, std, mono, rbox, mix } from '../fx.js';
import { text } from '../kit.js';

const CH = [['Email', '#3b6fd8', 3.1], ['Search', '#14a37a', 4.2], ['Paid social', '#e0457b', 2.4], ['Display', '#f2a33a', 1.6], ['App push', '#7b5cd6', 2]];
const NX = 56, X0 = -13.75, DX = .5, Z = i => [-4, -2, 4, 0, 2][i];
export const look = {
  bg: '#f3efe7', fog: [40, 110], shadow: .3, shadowSize: 24, sunAt: [-10, 24, 14], sunPower: 2.8, hemi: 1,
  keys: [
    { p: [16, 6, 18], l: [1, .6, 0], s: .2, m: 1.5 },
    { p: [19, 6.5, 16.5], l: [9.5, 2, 0], s: .18, m: 1.6 },
    { p: [-13, 5.5, 16], l: [0, .5, 0], s: .16, m: 1.5 },
    { p: [6, 5.6, 19], l: [8.5, .6, 2.5], s: .18, m: 1.6 },
    { p: [1, 8.2, 23], l: [0, 2.9, -4], s: .16, m: 1.5 }
  ]
};
const hash = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };

export function build(stage) {
  const { scene } = stage;
  const cols = many(new T.BoxGeometry(DX * .78, 1, 1.35), std('#ffffff', .55), NX * CH.length); scene.add(cols);
  const base = new T.Mesh(new T.BoxGeometry(NX * DX + 1.2, .12, CH.length * 2 + .6), std('#e4ddd0', .8)); base.position.set(0, -.06, 0); base.receiveShadow = true; scene.add(base);
  CH.forEach(([n, col], i) => { const l = card(2.4, .6, (g, w, h) => { rbox(g, 0, 0, w, h, '#ffffff', 16); g.fillStyle = col; g.beginPath(); g.arc(34, h / 2, 12, 0, 7); g.fill(); text(g, n, 58, h / 2, 34, '#1d2425', 640); }, { glow: false }); l.rotation.x = -Math.PI / 2; l.position.set(X0 - 2.1, .02, Z(i)); scene.add(l); });
  const axis = card(NX * DX, .5, (g, w, h) => { ['09:00', '09:15', '09:30', '09:45', '10:00', 'now'].forEach((s, i, a) => mono(g, s, 30 + i * (w - 80) / (a.length - 1), h / 2, 30, '#6b6457', 560, 'center')); }, { glow: false, transparent: true }); axis.rotation.x = -Math.PI / 2; axis.position.set(0, .02, 5.6); scene.add(axis);

  // events raining in from Kafka and Auto Loader
  const NE = 90, drops = many(new T.BoxGeometry(.14, .14, .14), std('#ffffff', .4), NE); scene.add(drops); for (let i = 0; i < NE; i++) drops.tint(i, CH[i % 5][1]);
  const src = [[15.2, 5, -2.4, 'Kafka · campaign_events'], [15.2, 5, 2.6, 'Auto Loader · analytics files']].map(([x, y, z, s]) => { const m = new T.Mesh(new T.BoxGeometry(2.6, .3, 1.6), std('#1d2425', .5)); m.position.set(x, y, z); m.castShadow = true; scene.add(m); const t = tag(s, { px: 40, fg: '#1d2425', bg: '#ffffff', h: .42 }); t.position.set(x, y + .7, z); scene.add(t); return m; });
  const stages = ['bronze · raw events', 'silver · cleaned, deduplicated', 'gold · campaign KPIs'].map((s, i) => { const t = tag(s, { px: 44, fg: '#fff', bg: ['#9a5b2c', '#7d8a8e', '#b8860b'][i], h: .5 }); t.position.set(-4, 3.8, 0); scene.add(t); return t; });
  const kpis = CH.map(([n, col], i) => { const t = tag(`${['CTR 3.1%', 'CVR 4.6%', 'CVR 2.2%', 'CTR 0.9%', 'Open 18%'][i]}`, { px: 40, fg: '#fff', bg: col, h: .42 }); scene.add(t); return t; });
  // the check that catches it
  const ring = new T.Mesh(new T.TorusGeometry(1, .05, 8, 64), new T.MeshBasicMaterial({ color: new T.Color('#e5372c').multiplyScalar(1.2), transparent: true })); ring.rotation.x = -Math.PI / 2; ring.position.set(11, .1, Z(2)); scene.add(ring);
  const alert = tag('✗ check failed · paid social CVR 0.04%', { px: 44, fg: '#fff', bg: '#d7322a', h: .5 }); alert.position.set(8.6, 2.6, Z(2)); scene.add(alert);
  const stale = tag('Airflow sensor · partner file 47 min late', { px: 38, fg: '#3a2a00', bg: '#ffc94a', h: .42 }); stale.position.set(6.5, 1.9, 5.4); scene.add(stale);

  // the dashboard the team watches
  const board = card(14, 6.2, () => {}, { glow: true, power: .96, px: 160 }); board.position.set(0, 3.8, -7.5); scene.add(board);
  const leg = new T.Mesh(new T.BoxGeometry(14.4, .3, .5), std('#1d2425', .5)); leg.position.set(0, .55, -7.6); scene.add(leg); [-5, 5].forEach(x => { const p = new T.Mesh(new T.BoxGeometry(.25, .8, .25), std('#1d2425')); p.position.set(x, .35, -7.6); scene.add(p); });
  let lastDraw = -1, fixedLook = 0;
  const drawBoard = (t, bad) => board.redraw((g, w, h) => {
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.fillStyle = '#1d2425'; g.fillRect(0, 0, w, 120); text(g, 'Campaign performance', 44, 62, 52, '#fff', 680); mono(g, `Snowflake · updated ${1 + (t / 20 | 0) % 3} min ago`, w - 44, 62, 30, '#a9b4b1', 500, 'right');
    CH.forEach(([n, col, v], i) => { const x = 44 + i * (w - 88) / 5, cw = (w - 88) / 5 - 22, isBad = bad && i === 2; rbox(g, x, 160, cw, 220, isBad ? '#fff1f0' : '#f6f4ef', 18); g.fillStyle = col; g.fillRect(x, 160, 10, 220); text(g, n, x + 30, 205, 30, '#55605e', 560); text(g, isBad ? '— held' : (v + Math.sin(t * .9 + i) * .08).toFixed(2) + '%', x + 30, 290, 64, isBad ? '#d7322a' : '#1d2425', 700); text(g, isBad ? 'failed validation, not shown' : 'conversion', x + 30, 350, 26, isBad ? '#d7322a' : '#8a8f8c', 500); });
    g.strokeStyle = '#ece8df'; g.lineWidth = 2; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(44, 470 + k * 90); g.lineTo(w - 44, 470 + k * 90); g.stroke(); }
    CH.forEach(([, col, v], i) => { g.strokeStyle = col; g.lineWidth = 6; g.beginPath(); for (let k = 0; k <= 60; k++) { const x = 44 + k * (w - 88) / 60, y = 740 - (v * 60 + Math.sin(k * .3 + i * 2 + t * .8) * 22 + hash(k + i * 99 + Math.floor(t * 2)) * 14) * (bad && i === 2 && k > 48 ? .05 : 1); k ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); });
  });

  return (c, t) => {
    const flow = t * 2.4, clean = sseg(c, 1.25, 1.75), gold = sseg(c, 1.75, 2.25), drop = sseg(c, 2.25, 2.8), live = sseg(c, 3.4, 3.9);
    CH.forEach(([, col, v], j) => {
      for (let i = 0; i < NX; i++) {
        const u = i + flow, k = Math.floor(u), f = u - k;
        const smooth = v * (.75 + .25 * Math.sin(u * .19 + j) + .12 * Math.sin(u * .53 + j * 3));
        const raw = smooth * (.45 + hash(k + j * 311) * 1.3) * (1 - f) + smooth * (.45 + hash(k + 1 + j * 311) * 1.3) * f;
        const g4 = Math.floor(u / 4) * 4, agg = v * (.75 + .25 * Math.sin(g4 * .19 + j) + .12 * Math.sin(g4 * .53 + j * 3));
        let h = lerp(lerp(raw, smooth, clean), agg, gold * .85) * .5;
        const late = clamp((i - 38) / 6), bad = j === 2 ? drop * late : 0; h *= 1 - bad * .96;
        const born = sseg(c, -.2, .25 + (NX - i) * .004);
        cols.put(i * 5 + j, X0 + i * DX - f * DX * (1 - gold * .0), Math.max(.04, h * born) / 2, Z(j), 1, Math.max(.04, h * born), 1);
        cols.tint(i * 5 + j, bad > .3 ? '#e5372c' : mix(mix(col, '#ffffff', .55), col, clean * .7 + gold * .3));
      }
    });
    cols.done();
    const rain = 1 - sseg(c, 2.4, 2.9) * .7;
    for (let i = 0; i < NE; i++) { const s = (t * .55 + hash(i) ) % 1, from = i % 2 ? 2.6 : -2.4, z = lerp(from, Z(i % 5), s), x = lerp(15.2, X0 + NX * DX - .6 - hash(i * 3) * 2.5, s), y = 4.8 - s * s * 4.6; drops.put(i, x, y, z, rain * (s < .96 ? 1 : 0)); } drops.done();
    stages.forEach((s, i) => { const on = [1 - clean, clean * (1 - gold), gold][i]; s.material.opacity = on * sseg(c, .7, 1.1) * (1 - drop * .8); });
    kpis.forEach((k, j) => { k.material.opacity = gold * (j === 2 ? 1 - drop : 1); k.position.set(X0 + NX * DX + 1.4, .8 + CH[j][2] * .25, Z(j)); });
    const a = drop * (1 - live * .5); ring.material.opacity = a * (1 - ((t * .8) % 1)); ring.scale.setScalar(1.5 + ((t * .8) % 1) * 3.5);
    alert.material.opacity = a; alert.position.y = 2.4 + a * .3; stale.material.opacity = sseg(c, 2.5, 2.9) * (1 - live * .6);
    const bad = drop > .5; if (Math.floor(t * 2) !== lastDraw || bad !== fixedLook) { lastDraw = Math.floor(t * 2); fixedLook = bad; drawBoard(t, bad); }
  };
}
