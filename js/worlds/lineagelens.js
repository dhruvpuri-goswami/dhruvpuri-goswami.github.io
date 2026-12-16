/* LineageLens: the column-level lineage graph itself. One column is renamed in a dbt model, the change runs through Snowflake views
   and the Power BI model into 11 measures and 12 visuals, the CI check fails, and after the fix every node turns green. */
import { T, sseg, random } from '../core.js';
import { card, tag, cloud, wire, mono, rbox } from '../fx.js';

const HOT = '#ff6a2b', RED = '#ff3b3b', AMBER = '#ffb020', GREEN = '#2fd27a', DIM = '#2a3b50';
export const look = {
  bg: '#0a1018', fog: [30, 70], floor: false, ao: false, bloom: .5, env: .2, hemi: .4, sunPower: .6,
  keys: [
    { p: [-1, 4.5, 31], l: [2.5, 0, 0], s: .16, m: 1.5 },
    { p: [-8.6, 1.2, 11.5], l: [-11, -.1, 0], s: .2, m: 1.6 },
    { p: [-2, 2.2, 12.5], l: [-4.5, 0, 0], s: .2, m: 1.6 },
    { p: [7, 3.8, 27], l: [5, .3, 0], s: .16, m: 1.45 },
    { p: [3.8, -3.6, 13.5], l: [3, -5.2, 1.5], s: .2, m: 1.6 },
    { p: [13, 3, 26], l: [5.5, -.6, 0], s: .16, m: 1.45 }
  ]
};

const ROW = .42, HEAD = .62;
function table(name, kind, cols, W = 3.3) {
  const H = HEAD + cols.length * ROW + .12;
  const m = card(W, H, (g, w) => {
    const k = w / W; rbox(g, 0, 0, w, H * k, '#0f1824', 14); rbox(g, 0, 0, w, HEAD * k, '#16243a', 14); g.fillStyle = '#16243a'; g.fillRect(0, HEAD * k - 14, w, 14);
    mono(g, name, 18, HEAD * k / 2, 30, '#ffffff', 650); mono(g, kind, w - 18, HEAD * k / 2, 19, '#7f95ad', 500, 'right');
    cols.forEach((c, i) => { const y = (HEAD + ROW * (i + .5)) * k; if (i) { g.fillStyle = '#1b2a3d'; g.fillRect(14, y - ROW * k / 2, w - 28, 2); } mono(g, c, 22, y, 24, '#c7d4e2', 520); if (c.length < 16) mono(g, ['int', 'date', 'text', 'number'][(c.length + i) % 4], w - 22, y, 18, '#5f748c', 500, 'right'); });
  });
  m.W = W; m.H = H; m.rowY = i => H / 2 - HEAD - ROW * (i + .5); return m;
}
function chip(name, W = 1.7, H = .52) { const m = card(W, H, (g, w, h) => { rbox(g, 0, 0, w, h, '#132033', h / 2); mono(g, 'ƒ', 22, h / 2, 26, '#ffb070', 700); mono(g, name, 46, h / 2, 21, '#d5e0ec', 540); }); m.W = W; m.H = H; m.rowY = () => 0; return m; }
function visual(i, W = 1.3, H = .86) {
  const R = random(i + 3), m = card(W, H, (g, w, h) => {
    rbox(g, 0, 0, w, h, '#122033', 12); const t = i % 3;
    if (t === 0) { mono(g, ['₹4.2 Cr', '₹38 L', '12.4%', '₹1.1 Cr'][i % 4], 16, h * .45, 34, '#ffffff', 650); mono(g, 'Net revenue', 16, h * .78, 16, '#7f95ad'); }
    else if (t === 1) { g.strokeStyle = '#6fb6ff'; g.lineWidth = 4; g.beginPath(); for (let k = 0; k < 9; k++) { const x = 14 + k * (w - 28) / 8, y = h * .75 - R() * h * .5; k ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
    else for (let k = 0; k < 6; k++) { const bh = (.2 + R() * .6) * h * .8; rbox(g, 14 + k * (w - 28) / 6, h - 12 - bh, (w - 28) / 6 - 6, bh, k % 2 ? '#3d6fa6' : '#6fb6ff', 3); }
  }); m.W = W; m.H = H; m.rowY = () => 0; return m;
}
const MEASURES = ['Total Net', 'Net YoY %', 'Avg Order', 'Net / Customer', 'Net MTD', 'Net QTD', 'Net YTD', 'Net vs Target', 'Margin %', 'Gross Margin', 'Margin by Region'];

export function build(stage) {
  const { scene } = stage, nodes = [], edges = [];
  const add = (m, x, y, z = 0, status = null, layer = 0) => { m.position.set(x, y, z); scene.add(m); const fr = new T.Mesh(new T.PlaneGeometry(m.W + .12, m.H + .12), new T.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0, depthWrite: false })); fr.position.set(x, y, z - .02); scene.add(fr); const n = { m, fr, status, layer, x, y, z }; nodes.push(n); return n; };
  const out = (n, r) => [n.x + n.m.W / 2, n.y + n.m.rowY(r), n.z], inn = (n, r) => [n.x - n.m.W / 2, n.y + n.m.rowY(r), n.z];
  const link = (a, ra, b, rb, layer) => { const A = out(a, ra), B = inn(b, rb), dx = (B[0] - A[0]) * .35, pts = [A, [A[0] + dx, A[1], A[2] + .25], [B[0] - dx, B[1], B[2] + .25], B]; const base = wire(pts, { r: .012, color: DIM, power: 1 }); base.grow(1); scene.add(base); if (layer < 0) return; const hot = wire(pts, { r: .028, color: HOT, power: 2.2 }); hot.material = hot.material.clone(); scene.add(hot); edges.push({ hot, layer }); };

  const fct = add(table('fct_sales', 'dbt model', ['order_id', 'order_date', 'customer_id', 'region', 'NET_AMOUNT', 'discount']), -12, 0, 0, 'red', 0);
  const vs = add(table('vw_sales', 'Snowflake view', ['order_id', 'region', 'net_amount', 'order_date']), -6, 1.9, 0, 'red', 1);
  const vm = add(table('vw_margin', 'Snowflake view', ['order_id', 'net_amount', 'cost', 'margin']), -6, -2, 0, 'red', 1);
  const model = add(table('Sales', 'Power BI table', ['Net Amount', 'Region', 'Date', 'Margin', 'Customer'], 3.1), 0, .2, 0, 'red', 2);
  add(table('RLS role', 'roles.tmdl', ['[Region] = user region'], 3.1), 0, -3.3, 0, 'amber', 2);
  const rls = nodes[nodes.length - 1];
  const ms = MEASURES.map((s, i) => add(chip(s), i < 6 ? 5.2 : 7.1, (i < 6 ? 3.1 - i * .95 : 2.6 - (i - 6) * .95), 0, i % 3 === 2 ? 'amber' : 'red', 3));
  const vis = Array.from({ length: 12 }, (_, i) => add(visual(i), 10.6 + (i % 3) * 1.45, 3.2 - (i / 3 | 0) * 1.6 - (i >= 6 ? .4 : 0), 0, i % 4 === 3 ? 'amber' : 'red', 4));
  [['Sales report', 4.05], ['Margin report', -.75]].forEach(([s, y]) => { const t = tag(s, { px: 40, fg: '#8fa6bf', h: .34 }); t.position.set(12.05, y, 0); scene.add(t); });

  // column-level edges. The dim ones carry columns the change does not touch.
  link(fct, 0, vs, 0, -1); link(fct, 3, vs, 1, -1); link(fct, 1, vs, 3, -1); link(fct, 0, vm, 0, -1);
  link(fct, 4, vs, 2, 0); link(fct, 4, vm, 1, 0);
  link(vs, 1, model, 1, -1); link(vs, 3, model, 2, -1); link(vs, 2, model, 0, 1); link(vm, 3, model, 3, 1); link(model, 1, rls, 0, -1);
  ms.forEach((m, i) => link(model, i < 8 ? 0 : 3, m, 0, 2));
  vis.forEach((v, i) => { link(ms[(i * 5) % 11], 0, v, 0, 3); if (i % 2) link(ms[(i * 3 + 4) % 11], 0, v, 0, 3); });

  // the rename
  const strip = new T.Mesh(new T.PlaneGeometry(fct.m.W - .1, ROW - .04), new T.MeshBasicMaterial({ color: new T.Color(HOT).multiplyScalar(1.3), transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending }));
  strip.position.set(fct.x, fct.y + fct.m.rowY(4), .01); scene.add(strip);
  const rename = tag('NET_AMOUNT → NET_REVENUE', { px: 40, fg: '#1a0d05', bg: HOT, h: .42, font: 'mono' }); rename.position.set(fct.x + .4, fct.y + fct.m.rowY(4) - .62, .4); scene.add(rename);
  const count = tag('28 objects affected', { px: 64, fg: '#fff', bg: '#b3261e', h: .7 }); count.position.set(8.5, 5, 0); scene.add(count);

  // the CI run
  const L1 = [['$ lineagelens diff --base main --fail-on breaking', '#ffffff'], ['parsed 14 dbt models · 9 views · 1 Power BI project', '#7f95ad'], ['change  fct_sales.NET_AMOUNT renamed', '#ffb070'], ['✗ breaks      Sales report › Overview › Net revenue', RED], ['✗ breaks      Net YoY % · Avg Order · Net MTD …', RED], ['! may change  RLS role · Margin by Region', AMBER], ['28 objects affected · 12 visuals · 11 measures', '#ffffff'], ['exit 1 — pull request blocked', RED]];
  const L2 = [['$ lineagelens diff --base main --fail-on breaking', '#ffffff'], ['change  fct_sales.NET_AMOUNT renamed', '#ffb070'], ['  measures and visuals updated in the same change', '#7f95ad'], ['✓ 0 breaking · 0 may change', GREEN], ['exit 0 — ready to merge', GREEN]];
  const term = card(6.6, 3.3, (g, w, h) => rbox(g, 0, 0, w, h, '#05090e', 18), { transparent: true }); term.position.set(3, -5.4, 1.5); scene.add(term);
  let shown = '';
  const drawTerm = (lines, n) => { const key = lines.length + ':' + n; if (key === shown) return; shown = key; term.redraw((g, w, h) => { g.clearRect(0, 0, w, h); rbox(g, 0, 0, w, h, '#05090e', 18); rbox(g, 0, 0, w, 54, '#121c29', 18); g.fillStyle = '#121c29'; g.fillRect(0, 36, w, 18); ['#ff5f56', '#ffbd2e', '#27c93f'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(30 + i * 28, 27, 9, 0, 7); g.fill(); }); mono(g, 'CI · pull request #214', w / 2, 27, 20, '#7f95ad', 500, 'center'); lines.slice(0, n).forEach(([s, c], i) => mono(g, s, 34, 96 + i * 64, 29, c, i ? 520 : 600)); }); };

  // drifting dust for depth, and pulses that run along the lit edges
  const R = random(11), dust = cloud(700), P = cloud(edges.length * 2);
  for (let i = 0; i < 700; i++) dust.set(i, (R() - .5) * 70, (R() - .5) * 34, -6 - R() * 30, .5 + R() * 1.2, '#3a5578', .5 + R() * .6); dust.done(); scene.add(dust.pts, P.pts);
  const status = { red: new T.Color(RED), amber: new T.Color(AMBER), green: new T.Color(GREEN) }, cc = new T.Color(), hotC = new T.Color(HOT).multiplyScalar(2.2), okC = new T.Color(GREEN).multiplyScalar(2);

  return (c, t) => {
    const fix = sseg(c, 4.45, 4.95);
    strip.material.opacity = sseg(c, .55, 1) * (.45 + Math.sin(t * 5) * .12) * (1 - fix * .6);
    rename.material.opacity = sseg(c, .7, 1.1); rename.position.y = fct.y + fct.m.rowY(4) - .62 - (1 - rename.material.opacity) * .3;
    const g = [sseg(c, 1.25, 1.75), sseg(c, 1.65, 2.15), sseg(c, 2.05, 2.6), sseg(c, 2.45, 3)];
    edges.forEach((e, i) => { e.hot.grow(g[e.layer]); e.hot.material.color.copy(hotC).lerp(okC, fix); const on = g[e.layer] > .99; for (let k = 0; k < 2; k++) { const u = (t * .35 + k * .5 + i * .137) % 1, p = e.hot.curve.getPointAt(u); P.set(i * 2 + k, p.x, p.y, p.z + .02, on ? 1.8 : 0, fix > .5 ? GREEN : '#ffd2a8', 1.4); } });
    P.done();
    const mark = sseg(c, 2.6, 3.15);
    nodes.forEach(n => { const arrive = n.layer === 0 ? sseg(c, .9, 1.2) : g[Math.min(3, n.layer - 1)]; const k = Math.max(mark, arrive * .6) * (n.layer === 0 ? 1 : arrive); cc.copy(status[n.status]).lerp(status.green, fix).multiplyScalar(1.6); n.fr.material.color.copy(cc); n.fr.material.opacity = k * (.55 + Math.sin(t * 3 + n.x) * .1 * (1 - fix)); });
    count.material.opacity = sseg(c, 2.7, 3.1) * (1 - sseg(c, 3.5, 3.8)); count.position.y = 4.8 + count.material.opacity * .2;
    const tv = sseg(c, 3.35, 3.85); term.visible = tv > .01; term.material.opacity = tv; term.position.y = -5.4 - (1 - tv) * .8;
    if (c < 4.5) drawTerm(L1, Math.round(sseg(c, 3.5, 4.15) * L1.length)); else drawTerm(L2, Math.round(sseg(c, 4.6, 5) * L2.length));
    dust.pts.rotation.y = Math.sin(t * .05) * .05;
  };
}
