/* Customer 360: contact and order records arrive by watermark (only the new ones light up), every customer's cards merge into one
   profile, the profiles sort into segments with churn risk, and the segments stack into the revenue chart the business reads. */
import { T, sseg, random, lerp } from '../core.js';
import { text } from '../kit.js';
import { card, tag, std, mono, rbox, ease, mix } from '../fx.js';

const SEG = [['Champions', '#2f8f5b'], ['Loyal', '#3b6fd8'], ['New', '#e7962a'], ['At risk', '#d7322a']];
const NAMES = ['Asha P.', 'Ravi M.', 'Nirav S.', 'Meera I.', 'Kabir S.', 'Ananya R.', 'Dev J.', 'Isha K.', 'Rohan T.', 'Priya N.', 'Arjun V.', 'Sara D.', 'Vikram B.', 'Neha G.', 'Karan L.', 'Diya C.', 'Aman H.', 'Tara E.', 'Yash F.', 'Zoya Q.'];
export const look = {
  bg: '#eef1ea', fog: [45, 120], shadow: .26, shadowSize: 22, sunAt: [-8, 26, 12], sunPower: 2.7, hemi: 1.05,
  keys: [
    { p: [-4.5, 11, 13.5], l: [-5, 0, 0], s: .2, m: 1.5 },
    { p: [-7.5, 8, 11], l: [-9, 0, 0], s: .2, m: 1.6 },
    { p: [5.5, 11.5, 14.5], l: [6.4, 0, 0], s: .2, m: 1.55 },
    { p: [4, 9.5, 17], l: [6.6, .6, .3], s: .2, m: 1.55 },
    { p: [6.5, 7.5, 22], l: [6.6, 2.6, 0], s: .2, m: 1.55 }
  ]
};

export function build(stage) {
  const { scene } = stage, R = random(36), people = [], cards = [];
  const table = new T.Mesh(new T.BoxGeometry(36, .2, 12), std('#e2e7dd', .85)); table.position.set(-1, -.1, 0); table.receiveShadow = true; scene.add(table);
  const lane = (s, z) => { const l = card(5, .5, (g, w, h) => text(g, s, 0, h / 2, 46, '#55605e', 620), { glow: false, transparent: true }); l.rotation.x = -Math.PI / 2; l.position.set(-14.6 + 2.5, .01, z - 1.05); scene.add(l); };
  lane('CRM contacts', -2.4); lane('Orders', 2.2);

  NAMES.forEach((n, i) => {
    const seg = i % 7 === 3 || i === 12 ? 3 : i < 5 ? 0 : i < 11 ? 1 : i < 16 ? 2 : [1, 0, 2, 3][i % 4], orders = 1 + (i * 7) % 3 + (seg === 0 ? 2 : 0), ltv = [3.2, 2, .9, 1.4][seg] * (.75 + R() * .5);
    const p = { n, seg, orders, ltv, h: .2 + ltv * .3, grid: [1.6 + (i % 5) * 2.2, 0, -2.7 + (i / 5 | 0) * 1.8] };
    // the profile slab, one per customer
    const body = new T.Mesh(new T.BoxGeometry(1.6, 1, 1.05), std('#ffffff', .55)); body.castShadow = body.receiveShadow = true;
    const top = card(1.56, 1.01, (g, w, h) => { rbox(g, 0, 0, w, h, '#ffffff', 10); g.fillStyle = '#10191a'; g.beginPath(); g.arc(46, 52, 30, 0, 7); g.fill(); text(g, n.split(' ').map(s => s[0]).join(''), 46, 54, 26, '#fff', 680, 'center'); text(g, n, 90, 52, 32, '#10191a', 660); mono(g, `${orders} orders`, 20, 118, 24, '#55605e', 560); mono(g, `₹${(ltv * 9.4).toFixed(1)}k LTV`, 20, 160, 24, '#10191a', 640); }, { glow: false });
    top.rotation.x = -Math.PI / 2; const slab = new T.Group(); slab.add(body, top); scene.add(slab);
    const ring = new T.Mesh(new T.TorusGeometry(1.05, .05, 8, 48), new T.MeshBasicMaterial({ color: new T.Color('#e5372c').multiplyScalar(1.1), transparent: true, opacity: 0 })); ring.rotation.x = -Math.PI / 2; ring.userData.fade = true; scene.add(ring);
    Object.assign(p, { slab, body, top, ring }); people.push(p);
    // the records it is made from
    const make = (kind, k) => {
      const isC = kind === 'c', m = card(1.15, .72, (g, w, h) => { rbox(g, 0, 0, w, h, '#ffffff', 10); rbox(g, 0, 0, w, 40, isC ? '#3b6fd8' : '#e7962a', 10); g.fillRect(0, 26, w, 14); mono(g, isC ? 'contact' : `order #${10231 + i * 7 + k}`, 12, 21, 19, '#fff', 620); if (isC) { text(g, n, 12, 70, 24, '#10191a', 640); mono(g, `${n[0].toLowerCase()}•••@mail.com`, 12, 104, 17, '#55605e'); mono(g, 'updated 06:12', 12, 132, 16, '#8a8f8c'); } else { text(g, `₹${(1.2 + ((i + k) * 37) % 50 / 10).toFixed(1)}k`, 12, 74, 30, '#10191a', 660); mono(g, n, 12, 112, 17, '#55605e'); mono(g, `2026-12-${String(1 + (i * 3 + k) % 15).padStart(2, '0')}`, 12, 136, 16, '#8a8f8c'); } }, { glow: false });
      m.rotation.x = -Math.PI / 2; m.castShadow = true; scene.add(m);
      const x = -14.4 + ((i * 1.7 + k * 5.3) % 11.6), z = (isC ? -2.4 : 2.2) + ((i + k) % 3 - 1) * .9;
      cards.push({ m, p, k: isC ? 0 : k + 1, from: [x, .01 + R() * .004, z], fresh: x > -7.6 });
    };
    make('c', 0); for (let k = 0; k < orders; k++) make('o', k);
  });
  const glowFresh = card(1.3, .86, (g, w, h) => { g.strokeStyle = '#f2480c'; g.lineWidth = 8; g.beginPath(); g.roundRect(4, 4, w - 8, h - 8, 12); g.stroke(); }, { transparent: true, power: 1.2 });
  const outlines = cards.filter(c => c.fresh).map(c => { const o = glowFresh.clone(); o.material = glowFresh.material.clone(); o.rotation.x = -Math.PI / 2; scene.add(o); return [c, o]; });
  // the watermark
  const wm = new T.Mesh(new T.PlaneGeometry(.06, 1), new T.MeshBasicMaterial({ color: new T.Color('#f2480c').multiplyScalar(1.3) })); wm.rotation.x = -Math.PI / 2; wm.scale.y = 9; scene.add(wm);
  const sheet = new T.Mesh(new T.PlaneGeometry(9, 1.6), new T.MeshBasicMaterial({ color: '#f2480c', transparent: true, opacity: .1, depthWrite: false, side: T.DoubleSide })); sheet.rotation.y = Math.PI / 2; scene.add(sheet);
  const wmTag = tag('watermark · 2026-12-16 06:00', { px: 40, fg: '#fff', bg: '#f2480c', h: .44, font: 'mono' }); scene.add(wmTag);
  const newTag = tag(`+${cards.filter(c => c.fresh).length} new rows land in ADLS Gen2`, { px: 40, fg: '#ffffff', bg: '#10191a', h: .44 }); newTag.position.set(-9.5, 1.6, .2); scene.add(newTag);
  const joinTag = tag('customer_360 · one row per customer', { px: 42, fg: '#fff', bg: '#10191a', h: .46, font: 'mono' }); joinTag.position.set(6, 2.4, -4.4); scene.add(joinTag);
  // segments and the chart
  const counts = SEG.map((_, s) => people.filter(p => p.seg === s));
  const segX = s => 2 + s * 3.1;
  const segLabels = SEG.map(([n, col], s) => { const l = card(2.6, .7, (g, w, h) => { rbox(g, 0, 0, w, h, col, 14); text(g, `${n} · ${counts[s].length}`, w / 2, h / 2, 40, '#fff', 660, 'center'); }, { glow: false, transparent: true }); l.rotation.x = -Math.PI / 2; l.position.set(segX(s), .02, 4.6); scene.add(l); return l; });
  const rev = SEG.map((_, s) => counts[s].reduce((a, p) => a + p.ltv * 9.4, 0)), revTags = SEG.map(([, col], s) => { const t = tag(`₹${rev[s].toFixed(0)}k revenue`, { px: 40, fg: '#fff', bg: col, h: .44 }); scene.add(t); return t; });
  const pbi = tag('Power BI · revenue by segment, from Snowflake', { px: 40, fg: '#10191a', bg: '#ffffff', h: .46 }); pbi.position.set(6.6, 7.8, -.4); scene.add(pbi);
  people.forEach(p => { const list = counts[p.seg]; p.rank = list.indexOf(p); p.segAt = [segX(p.seg), 0, -2.8 + p.rank * 1.3]; p.stack = list.slice(0, p.rank).reduce((a, q) => a + q.h + .04, 0); });

  return (c, t) => {
    const sweep = sseg(c, .45, 1.15), wx = lerp(-15, -7.6, sweep), merge = sseg(c, 1.95, 2.3), sort = ease(sseg(c, 2.3, 2.85)), color = sseg(c, 2.4, 2.8), tower = ease(sseg(c, 3.3, 3.85));
    wm.position.set(wx, .03, 0); sheet.position.set(wx, .8, 0); wm.visible = sheet.visible = c < 2.2; wmTag.position.set(wx, 2.1, -4.2); wmTag.material.opacity = sseg(c, .3, .6) * (1 - sseg(c, 1.4, 1.7));
    newTag.material.opacity = sseg(c, .9, 1.2) * (1 - sseg(c, 1.4, 1.7));
    cards.forEach(cd => {
      const { m, p, k, from } = cd, d = (p.grid[0] - 1.6) * .012 + k * .01, go = ease(sseg(c, 1.35 + d, 1.95 + d)), lift = cd.fresh ? sseg(wx, from[0] - .2, from[0] + .2) * (1 - go) : 0;
      m.position.set(lerp(from[0], p.grid[0] + (k - .8) * .08, go), from[1] + lift * .25 + Math.sin(go * Math.PI) * 2.2 + go * (.06 + k * .05), lerp(from[2], p.grid[2] + (k - .8) * .06, go));
      m.rotation.z = (1 - go) * ((k * 37 + p.grid[0] * 11) % 20 - 10) * .01; const vis = 1 - merge; m.visible = vis > .02; m.scale.setScalar(.6 + .4 * vis); m.material.color.setScalar(cd.fresh || c > 1.3 ? 1 : .86);
    });
    outlines.forEach(([cd, o]) => { o.position.copy(cd.m.position).y += .005; o.visible = cd.m.visible && c < 1.5; o.material.opacity = sseg(wx, cd.from[0] - .2, cd.from[0] + .2) * (1 - sseg(c, 1.3, 1.45)); o.material.transparent = true; });
    joinTag.material.opacity = sseg(c, 2, 2.3) * (1 - sort);
    people.forEach(p => {
      const h = lerp(.18, p.h, sort) * merge, x = lerp(lerp(p.grid[0], p.segAt[0], sort), p.segAt[0], tower), z = lerp(lerp(p.grid[2], p.segAt[2], sort), 0, tower), y = p.stack * tower;
      p.slab.visible = merge > .02; p.body.scale.set(1, Math.max(h, .001), 1); p.body.position.y = h / 2; p.top.position.y = h + .002; p.slab.position.set(x, y, z);
      p.body.material.color.set(mix('#ffffff', SEG[p.seg][1], color * .85));
      const risk = p.seg === 3 ? sseg(c, 2.6, 2.9) * (1 - tower) : 0; p.ring.position.set(x, .04, z); p.ring.material.opacity = risk * (1 - ((t * .9) % 1)); p.ring.scale.setScalar(.9 + ((t * .9) % 1) * .8);
    });
    segLabels.forEach(l => { l.material.opacity = color; l.visible = color > .01; });
    revTags.forEach((r, s) => { const top = counts[s].reduce((a, q) => a + q.h + .04, 0); r.position.set(segX(s), top + .7, 0); r.material.opacity = sseg(c, 3.7, 3.95); });
    pbi.material.opacity = sseg(c, 3.75, 4);
  };
}
