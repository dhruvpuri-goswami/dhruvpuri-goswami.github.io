/* The home journey: the camera follows one record, the orange one, from the system where it is born to the number someone decides on.
   It joins the line, crosses from the old platform to the new, passes bronze, silver and gold, clears the checks while a bad record is
   held back, finds its nearest passages, and lands on the dashboard. */
import { T, sseg, random, lerp } from '../core.js';
import { text } from '../kit.js';
import { card, tag, many, std, wire, mono, rbox, ease, mix } from '../fx.js';

const HOT = '#f2480c', INK = '#1f2628';
const S = [[0, 0, 0], [7, 0, -13], [0, 0, -26], [-7, 0, -39], [0, 0, -52], [7, 0, -65], [0, 0, -78]];
const OFF = [[9, 6.5, 12], [9.5, 6, 11], [8, 7, 13], [9, 4.5, 10], [8.5, 5, 10.5], [7.5, 5.5, 10], [4.5, 4.2, 12.5]];
export const look = {
  bg: '#f5f6f4', fog: [40, 95], shadow: .3, shadowSize: 18, sunAt: [-10, 22, 14], sunPower: 2.8, hemi: 1,
  keys: S.map((s, i) => ({ p: [s[0] + OFF[i][0], OFF[i][1], s[2] + OFF[i][2]], l: [s[0] + .4, i === 6 ? 2.1 : 1.1, s[2] - (i === 6 ? 1.4 : .4)], s: .2, m: 1.55 }))
};
const at = (i, x, y, z) => [S[i][0] + x, y, S[i][2] + z];

export function build(stage) {
  const { scene } = stage, R = random(77), white = std('#f4f4f1', .5), dark = std('#2a3133', .5);
  const box = (w, h, d, p, m = white) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(p[0], p[1] + h / 2, p[2]); o.castShadow = o.receiveShadow = true; scene.add(o); return o; };
  const label = (s, p, o = {}) => { const t = tag(s, { px: 38, fg: '#fff', bg: INK, h: .42, ...o }); t.position.set(...p); scene.add(t); return t; };

  // 1 · where records are born
  const src = [[-3.4, 0, 1.6, 'CRM'], [0, 0, -2.4, 'Operational DBs'], [3.4, 0, 1.6, 'Kafka']].map(([x, y, z, n], k) => {
    const p = at(0, x, y, z);
    if (k === 0) for (let i = 0; i < 6; i++) box(1.5, .1, 1, [p[0], .02 + i * .13, p[2]], i % 2 ? white : std('#dfe3e1', .5));
    if (k === 1) for (let i = 0; i < 3; i++) { const d = new T.Mesh(new T.CylinderGeometry(.9, .9, .42, 40), white); d.position.set(p[0], .23 + i * .5, p[2]); d.castShadow = d.receiveShadow = true; scene.add(d); }
    if (k === 2) box(2.4, .22, .9, p, dark);
    label(n, [p[0], k === 1 ? 2.2 : 1.6, p[2]]); return p;
  });
  // 2 · every source joins one line
  const J = [S[1][0], .9, S[1][2]];
  const feeds = src.map((p, k) => { const w = wire([[p[0], .9, p[2]], [lerp(p[0], J[0], .4), .9, lerp(p[2], J[2], .3)], [J[0] + (k - 1) * .5, .9, J[2] + 2], J], { r: .05, material: std('#c9cecc', .4) }); w.grow(1); scene.add(w); return w; });
  const hub = new T.Mesh(new T.TorusGeometry(.75, .16, 12, 40), dark); hub.position.set(...J); hub.castShadow = true; scene.add(hub);
  label('Data Factory · Kafka · Airflow', [J[0], 2.3, J[2]]);
  const spine = wire(S.slice(1).map(s => [s[0], .9, s[2]]), { r: .07, material: std('#cfd3d1', .4), seg: 220 }); spine.grow(1); scene.add(spine);
  const sp = u => spine.curve.getPoint(Math.min(1, Math.max(0, u))), tan = u => spine.curve.getTangent(Math.min(1, Math.max(0, u)));
  // 3 · old platform to new, and proof that nothing was lost
  const old = box(3, 2.4, 2.2, at(2, -3.6, 0, -.6), std('#5b5f5d', .85)), neu = box(3, 2.4, 2.2, at(2, 3.6, 0, -.6), std('#ffffff', .25, 0, { transparent: true, opacity: .55 }));
  const oldGrid = card(3, 2.4, (g, w, h) => { g.fillStyle = '#5b5f5d'; g.fillRect(0, 0, w, h); g.strokeStyle = '#474b49'; g.lineWidth = 6; for (let x = 0; x < w; x += 44) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y < h; y += 44) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } }, { glow: false }); oldGrid.position.set(old.position.x, 1.2, old.position.z + 1.11); scene.add(oldGrid);
  const cnt = [label('old · 1,204,331 rows', at(2, -3.6, 3.1, -.6), { bg: '#5b5f5d' }), label('new · 1,204,331 rows', at(2, 3.6, 3.1, -.6))], match = label('✓ reconciled · checksums match', at(2, 0, 3.9, -.6), { bg: '#2f8f5b' });
  const NM = 24, mig = many(new T.BoxGeometry(.22, .22, .22), std('#9da3a0', .5), NM); scene.add(mig);
  // 4 · bronze, silver, gold
  const tR = [.4 - .045, .4, .4 + .045], metals = ['#b9703a', '#c9d1d4', '#e8b22e'], portals = tR.map((u, k) => { const m = new T.Mesh(new T.TorusGeometry(1.15, .14, 16, 56), std(metals[k], .28, .7)); const p = sp(u), d = tan(u); m.position.copy(p); m.lookAt(p.clone().add(d)); m.castShadow = true; scene.add(m); label(['bronze · as it arrived', 'silver · cleaned, joined', 'gold · what the business reads'][k], [p.x, 2.55 + k * .55, p.z], { bg: ['#9a5b2c', '#7d8a8e', '#a87a10'][k] }); return m; });
  // 5 · the checks, and the record that does not pass
  const gu = .6, gp = sp(gu), gd = tan(gu), gate = new T.Group(); [-1.4, 1.4].forEach(x => { const m = new T.Mesh(new T.BoxGeometry(.3, 2.6, .3), dark); m.position.set(x, 1.3, 0); m.castShadow = true; gate.add(m); }); const beamTop = new T.Mesh(new T.BoxGeometry(3.1, .3, .3), dark); beamTop.position.y = 2.6; gate.add(beamTop);
  const scanMat = new T.MeshBasicMaterial({ color: '#2f8f5b', transparent: true, opacity: .14, depthWrite: false, side: T.DoubleSide }), scanPlane = new T.Mesh(new T.PlaneGeometry(2.5, 2.4), scanMat); scanPlane.position.y = 1.25; gate.add(scanPlane);
  gate.position.copy(gp).setY(0); gate.lookAt(gp.clone().add(gd).setY(0)); scene.add(gate);
  const side = new T.Vector3(-gd.z, 0, gd.x).normalize(), tray = gp.clone().addScaledVector(side, 3).setY(0); box(1.6, .3, 1.2, [tray.x, 0, tray.z], std('#e9e2e0', .7));
  const held = label('held back · customer_id is null', [tray.x, 1.4, tray.z], { bg: '#c9302c' }), pass = label('✓ counts · freshness · nulls', [gp.x, 3.3, gp.z], { bg: '#2f8f5b' });
  const bad = new T.Mesh(new T.BoxGeometry(.36, .36, .36), std('#d7322a', .4)); bad.castShadow = true; scene.add(bad);
  // 6 · the nearest passages
  const C = at(5, -.4, 2.1, -1.4), NP = 260, pts = many(new T.IcosahedronGeometry(.07, 1), std('#ffffff', .4), NP), P = []; scene.add(pts);
  for (let i = 0; i < NP; i++) { const a = R() * 6.28, b = Math.acos(2 * R() - 1), r = Math.pow(R(), .5) * 2.6; P.push([C[0] + Math.sin(b) * Math.cos(a) * r * 1.3, C[1] + Math.cos(b) * r * .6, C[2] + Math.sin(b) * Math.sin(a) * r]); }
  const qEnd = [S[5][0], 1.14, S[5][2]], near = P.map((p, i) => [Math.hypot(p[0] - qEnd[0], p[1] - qEnd[1], p[2] - qEnd[2]), i]).sort((a, b) => a[0] - b[0]).slice(0, 7).map(x => x[1]);
  const rays = near.map(i => { const w = wire([qEnd, P[i]], { r: .014, color: HOT, power: 1.2, seg: 6 }); scene.add(w); return w; });
  label('embeddings · nearest passages', [C[0], 4.6, C[2]]);
  // 7 · the number someone decides on
  const SC = at(6, 0, 0, -2.4), screen = card(6.4, 3.8, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.fillStyle = INK; g.fillRect(0, 0, w, 120); text(g, 'Weekly business review', 40, 62, 52, '#fff', 680); mono(g, 'checked 4 min ago', w - 40, 62, 30, '#a9b4b1', 500, 'right'); [['₹4.8M', 'revenue'], ['+6.2%', 'vs last week'], ['98.9%', 'on time']].forEach(([v, k], i) => { const x = 40 + i * (w - 80) / 3; rbox(g, x, 160, (w - 80) / 3 - 24, 170, '#f3f4f2', 18); text(g, v, x + 28, 230, 70, INK, 700); text(g, k, x + 28, 296, 30, '#6a706c', 520); }); g.strokeStyle = '#e4e7e5'; g.lineWidth = 2; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(40, 400 + k * 110); g.lineTo(w - 40, 400 + k * 110); g.stroke(); } g.strokeStyle = HOT; g.lineWidth = 8; g.beginPath(); for (let k = 0; k <= 11; k++) { const x = 60 + k * (w - 160) / 11, y = 700 - k * 18 - Math.sin(k * 1.3) * 40; k ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }, { power: .95 });
  screen.position.set(SC[0], 2.6, SC[2]); screen.castShadow = true; scene.add(screen); [-2.6, 2.6].forEach(x => box(.18, .75, .18, [SC[0] + x, 0, SC[2] - .05], dark));
  const dot = new T.Mesh(new T.SphereGeometry(.13, 20, 14), new T.MeshBasicMaterial({ color: new T.Color(HOT).multiplyScalar(1.3) })); dot.position.set(SC[0] + 2.55, 2.6 + .45, SC[2] + .03); scene.add(dot);
  const decide = label('₹4.8M · every step before checked', [SC[0] + 1.6, 5, SC[2]], { bg: HOT });

  // the traffic: grey records on every line, and the orange one we follow
  const NA = 90, amb = many(new T.BoxGeometry(.2, .2, .2), std('#ffffff', .5), NA); scene.add(amb); for (let i = 0; i < NA; i++) amb.tint(i, mix('#b9bfbc', '#ffffff', R()));
  const hero = new T.Mesh(new T.BoxGeometry(.46, .46, .46), std(HOT, .35, 0, { emissive: HOT, emissiveIntensity: .25 })); hero.castShadow = true; scene.add(hero);
  const halo = new T.Mesh(new T.TorusGeometry(.5, .035, 8, 40), new T.MeshBasicMaterial({ color: HOT })); scene.add(halo);
  const heroAt = c => c < 1 ? feeds[0].curve.getPoint(ease(Math.max(0, (c - .15) / .85))) : sp((c - 1) / 5);

  return (c, t) => {
    for (let i = 0; i < NA; i++) { const u = (i / 30 + t * .05) % 1, p = i < 30 ? feeds[i % 3].curve.getPoint(u) : sp(((i - 30) / 60 + t * .018) % 1); amb.put(i, p.x, p.y + .2, p.z, .9, .9, .9, t + i); } amb.done();
    const h = heroAt(c); hero.position.set(h.x, h.y + .24 + Math.sin(t * 3) * .04, h.z); hero.rotation.set(t * .7, t, 0);
    const layer = c < 2.82 ? -1 : c < 3 ? 0 : c < 3.18 ? 1 : 2; halo.material.color.set(layer < 0 ? HOT : metals[layer]); halo.position.copy(hero.position); halo.rotation.set(Math.PI / 2, 0, t * 2); halo.scale.setScalar(1 + Math.sin(t * 4) * .05);
    for (let i = 0; i < NM; i++) { const u = (t * .3 + i / NM) % 1, a = old.position, b = neu.position, on = sseg(c, 1.4, 1.8) * (1 - sseg(c, 2.6, 2.9)); mig.put(i, lerp(a.x + 1.4, b.x - 1.4, u), 1.2 + Math.sin(u * Math.PI) * 2.2 + (i % 3) * .2, lerp(a.z, b.z, u) + ((i % 5) - 2) * .25, on); } mig.done();
    cnt.forEach(x => x.material.opacity = sseg(c, 1.4, 1.75)); match.material.opacity = sseg(c, 1.75, 2); match.position.y = 3.7 + match.material.opacity * .2;
    portals.forEach((m, k) => { const near = 1 - Math.min(1, Math.abs(c - (2.82 + k * .18)) * 3); m.scale.setScalar(1 + near * .12); });
    const bu = (c - 1) / 5 + .07, toTray = ease(sseg(c, 3.62, 3.85)), bp = sp(Math.min(bu, gu)); bad.position.set(lerp(bp.x, tray.x, toTray), lerp(bp.y + .24, .5, toTray) + Math.sin(toTray * Math.PI) * 1.2, lerp(bp.z, tray.z, toTray)); bad.visible = c > 3.3; bad.rotation.y = t;
    held.material.opacity = sseg(c, 3.72, 3.88) * (1 - sseg(c, 4.6, 4.9)); pass.material.opacity = sseg(c, 3.8, 3.95) * (1 - sseg(c, 4.6, 4.9));
    scanPlane.position.y = 1.25 + Math.sin(t * 3) * .05; scanMat.color.set(c > 3.55 && c < 3.75 ? '#d7322a' : '#2f8f5b'); scanMat.opacity = .1 + sseg(c, 3.4, 3.7) * .14;
    const f = sseg(c, 4.75, 5);
    for (let i = 0; i < NP; i++) { const p = P[i], nb = near.includes(i) ? f : 0; pts.tint(i, nb > .3 ? HOT : '#8f9895'); pts.put(i, p[0] + Math.sin(t * .6 + i) * .05, p[1] + Math.cos(t * .5 + i) * .05, p[2], 1 + nb * 1.4); } pts.done();
    rays.forEach((w, k) => w.grow(sseg(c, 4.8 + k * .02, 5.05 + k * .02) * (1 - sseg(c, 5.5, 5.8))));
    dot.scale.setScalar(Math.max(.001, sseg(c, 5.7, 5.95) * (1 + Math.sin(t * 5) * .25))); decide.material.opacity = sseg(c, 5.75, 6);
  };
}
