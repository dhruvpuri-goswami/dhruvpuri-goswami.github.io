/* Employment Insights: ten years of Hive partitions lift off the old warehouse and land in Snowflake's bronze layer, SQL Server changes
   stream in through Kafka and Flink, Airflow fills silver and gold, and the rewritten jobs race the old ones. */
import { T, sseg, random, lerp } from '../core.js';
import { text } from '../kit.js';
import { card, tag, many, std, wire, mono, rbox, ease, mix } from '../fx.js';

const YEARS = 10, MONTHS = 12, DEPTH = 2, NB = YEARS * MONTHS * DEPTH;
const BRONZE = '#b9703a', SILVER = '#aeb8bc', GOLD = '#e0a823', BLUE = '#1f5fbf';
export const look = {
  bg: '#efe8dc', fog: [45, 120], shadow: .3, shadowSize: 26, sunAt: [-12, 26, 16], sunPower: 2.8, hemi: 1,
  keys: [
    { p: [-6, 17, 35], l: [1, 1, 3], s: .18, m: 1.5 },
    { p: [-6, 6.5, 15.5], l: [-11, 1.6, 1.8], s: .2, m: 1.6 },
    { p: [-4, 12, 27], l: [-3, 2, 0], s: .18, m: 1.55 },
    { p: [-5, 10, 22], l: [-3.5, .6, 5], s: .2, m: 1.55 },
    { p: [6, 10, 19], l: [9, 2.4, -.5], s: .2, m: 1.55 },
    { p: [-2.5, 9, 24], l: [-1.2, .4, 9.6], s: .13, m: 1.55 }
  ]
};

export function build(stage) {
  const { scene } = stage, R = random(51);
  const ground = new T.Mesh(new T.BoxGeometry(40, .2, 26), std('#e3dacb', .9)); ground.position.set(0, -.1, 3); ground.receiveShadow = true; scene.add(ground);
  const plate = (x, y, z, w, d, col, s) => { const m = new T.Mesh(new T.BoxGeometry(w, .3, d), std(col, .35, .55)); m.position.set(x, y + .15, z); m.castShadow = m.receiveShadow = true; scene.add(m); const l = card(w, .7, (g, W, H) => { rbox(g, 0, 0, W, H, '#1d2120', 12); text(g, s, 24, H / 2, 40, '#fff', 640); }, { glow: false }); l.position.set(x, y + .5, z + d / 2 + .02); l.scale.setScalar(.5); l.position.x = x - w / 4; l.position.y = y + .15; return m; };
  // the old warehouse: one brick per month, ten years of it
  const hiveBase = new T.Mesh(new T.BoxGeometry(YEARS * .62 + .6, .3, 2.6), std('#55524d', .8)); hiveBase.position.set(-11, .15, 0); hiveBase.castShadow = hiveBase.receiveShadow = true; scene.add(hiveBase);
  const bricks = many(new T.BoxGeometry(.56, .24, .9), std('#ffffff', .75), NB); scene.add(bricks);
  const B = []; for (let y = 0; y < YEARS; y++) for (let m = 0; m < MONTHS; m++) for (let d = 0; d < DEPTH; d++) { const i = B.length, tone = .8 + R() * .2, old = mix('#8f8a82', '#c9c3b9', tone - .8 + R() * .3); B.push({ old, from: [-11 - (YEARS - 1) * .31 + y * .62, .44 + m * .27, -.48 + d * .96], to: [2.6 + (i % 20) * .19, .34 + (i / 120 | 0) * .1, -1.75 + ((i / 20 | 0) % 6) * .7], y, tone, delay: y * .045 + R() * .03 }); }
  for (let y = 0; y < YEARS; y++) { const l = tag(`dt=${2015 + y}`, { px: 34, fg: '#4b4740', h: .26, font: 'mono' }); l.position.set(-11 - (YEARS - 1) * .31 + y * .62, .2, 1.55); scene.add(l); }
  const hiveTag = tag('Hive · on-premise · 240 monthly partitions', { px: 40, fg: '#fff', bg: '#3b3833', h: .44 }); hiveTag.position.set(-11, 4.2, 0); scene.add(hiveTag);
  // Snowflake's three layers, stepping up
  plate(4.5, 0, 0, 4.4, 4.6, BRONZE); plate(9.4, .6, 0, 4, 4.2, SILVER); plate(14, 1.2, 0, 3.6, 3.8, GOLD);
  [['bronze', BRONZE, 4.5, .4], ['silver', '#6f7b80', 9.4, 1], ['gold', '#a87a10', 14, 1.6]].forEach(([s, col, x, y]) => { const t = tag(s, { px: 40, fg: '#fff', bg: col, h: .42 }); t.position.set(x, y + .2, 2.9); scene.add(t); });
  const sfTag = tag('Snowflake · one aligned schema', { px: 40, fg: '#fff', bg: BLUE, h: .44 }); sfTag.position.set(9.4, 4.6, -1.2); scene.add(sfTag);
  const silver = many(new T.BoxGeometry(.5, .3, .5), std(SILVER, .3, .6), 36), gold = many(new T.BoxGeometry(.5, .5, .5), std(GOLD, .28, .6), 16); scene.add(silver, gold);
  const sv = Array.from({ length: 36 }, (_, i) => [9.4 - 1.5 + (i % 6) * .6, .9, -1.5 + (i / 6 | 0) * .6]), gd = Array.from({ length: 16 }, (_, i) => [14 - 1.05 + (i % 4) * .7, 1.5, -1.05 + (i / 4 | 0) * .7]);
  const adf = tag('Azure Data Factory · copy history', { px: 42, fg: '#fff', bg: '#0f6cbd', h: .46 }); adf.position.set(-3.5, 5.6, 0); scene.add(adf);

  // the live path: SQL Server change data capture, Kafka, Flink
  const sql = new T.Group(); for (let i = 0; i < 3; i++) { const d = new T.Mesh(new T.CylinderGeometry(.9, .9, .45, 40), std(i % 2 ? '#c8202f' : '#a51c28', .45)); d.position.y = .25 + i * .52; d.castShadow = true; sql.add(d); } sql.position.set(-11, 0, 5.2); scene.add(sql);
  const sqlTag = tag('SQL Server · change data capture', { px: 38, fg: '#fff', bg: '#a51c28', h: .42 }); sqlTag.position.set(-11, 2.4, 5.2); scene.add(sqlTag);
  const kafka = new T.Mesh(new T.BoxGeometry(5, .18, 1), std('#1d2120', .5)); kafka.position.set(-4.5, .09, 5.2); kafka.castShadow = kafka.receiveShadow = true; scene.add(kafka);
  const kTag = tag('Kafka · reviews.cdc', { px: 38, fg: '#fff', bg: '#1d2120', h: .42, font: 'mono' }); kTag.position.set(-4.5, 1.2, 5.2); scene.add(kTag);
  const flink = new T.Mesh(new T.TorusGeometry(.75, .16, 12, 40), std('#e6526f', .4, .2)); flink.position.set(.4, 1, 5.2); flink.castShadow = true; scene.add(flink);
  const fTag = tag('Flink', { px: 40, fg: '#fff', bg: '#c4405b', h: .42 }); fTag.position.set(.4, 2.3, 5.2); scene.add(fTag);
  const path = wire([[-10, .4, 5.2], [-7, .3, 5.2], [-2, .3, 5.2], [.4, 1, 5.2], [2.6, .8, 3.6], [4, .5, 1.6]], { r: .02, color: '#3b3833', power: 1 }); path.grow(1); scene.add(path);
  const NC = 40, chips = many(new T.BoxGeometry(.3, .16, .24), std('#ffffff', .4), NC); scene.add(chips); for (let i = 0; i < NC; i++) chips.tint(i, i % 3 ? '#f4f1ea' : '#c8202f');
  const s3 = many(new T.BoxGeometry(.8, .16, .8), std('#e88b1a', .5), 8); scene.add(s3);
  const s3Tag = tag('S3 · versioned staging', { px: 36, fg: '#fff', bg: '#c96f0c', h: .4 }); s3Tag.position.set(.6, 1.2, 8); scene.add(s3Tag);

  // Airflow keeps the order
  const TASKS = [['bronze_load', BRONZE], ['silver_clean', '#7d898e'], ['gold_build', '#c4920d'], ['publish_snowflake', BLUE]];
  const gantt = card(6.4, 2.8, () => {}, { power: .96 }); gantt.position.set(9.4, 5, -2.6); scene.add(gantt);
  let lastG = '';
  const drawG = k => { const key = k.toFixed(2); if (key === lastG) return; lastG = key; gantt.redraw((g, w, h) => { rbox(g, 0, 0, w, h, '#ffffff', 20); text(g, 'Airflow · reviews_daily', 34, 50, 40, '#1d2120', 680); mono(g, 'retries 3 · backfill on', w - 34, 50, 24, '#7c776d', 500, 'right'); TASKS.forEach(([n, col], i) => { const y = 120 + i * 120, a = Math.min(1, Math.max(0, k * 4 - i)); mono(g, n, 34, y + 30, 28, '#1d2120', 600); rbox(g, 360, y + 8, w - 400, 44, '#efe8dc', 10); if (a > 0) rbox(g, 360 + i * 60, y + 8, (w - 400 - i * 60) * a, 44, col, 10); if (a >= 1) mono(g, '✓', w - 60, y + 30, 30, '#fff', 700, 'center'); }); }); };
  // the race
  const lane = (z, col, s) => { const bar = new T.Mesh(new T.BoxGeometry(1, .4, .7), std(col, .45)); bar.castShadow = true; scene.add(bar); const l = tag(s, { px: 38, fg: '#1d2120', bg: '#ffffff', h: .42 }); l.position.set(-7.8, .6, z); scene.add(l); bar.l = l; return bar; };
  const hiveBar = lane(9.6, '#8f8a82', 'Hive jobs'), sfBar = lane(10.8, BLUE, 'Rewritten for Snowflake');
  const track = new T.Mesh(new T.BoxGeometry(12.4, .06, 2.4), std('#d9cfbe', .9)); track.position.set(.2, .03, 10.2); track.receiveShadow = true; scene.add(track);
  const fast = tag('40% faster', { px: 60, fg: '#fff', bg: BLUE, h: .66 }); fast.position.set(4.2, 1.6, 10.8); scene.add(fast);
  const doneH = tag('100 min', { px: 36, fg: '#1d2120', h: .36, font: 'mono' }), doneS = tag('60 min', { px: 36, fg: BLUE, h: .36, font: 'mono' }); scene.add(doneH, doneS);

  return (c, t) => {
        B.forEach((b, i) => {
      const k = ease(sseg(c, 1.15 + b.delay, 1.65 + b.delay)), x = lerp(b.from[0], b.to[0], k), z = lerp(b.from[2], b.to[2], k), y = lerp(b.from[1], b.to[1], k) + Math.sin(k * Math.PI) * (3.4 + b.y * .12);
      const s = lerp(1, .32, k); bricks.put(i, x, y, z, s, lerp(1, .9, k), s, k * Math.PI * .5 * (i % 2 ? 1 : -1));
      bricks.tint(i, k < .02 ? b.old : k < .99 ? mix('#9a958d', BRONZE, k) : mix(BRONZE, '#d08a4f', (b.tone - .8) * 4));
    }); bricks.done();
    hiveTag.material.opacity = 1 - sseg(c, 1.3, 1.7); adf.material.opacity = sseg(c, 1.2, 1.4) * (1 - sseg(c, 2.05, 2.3));
    const live = sseg(c, 2.3, 2.6);
    for (let i = 0; i < NC; i++) { const u = (t * .12 + i / NC) % 1, p = path.curve.getPointAt(u); chips.put(i, p.x, p.y + .12, p.z, live * (u > .02 && u < .97 ? 1 : 0)); } chips.done();
    flink.rotation.y = t * 1.6 * (.2 + live); flink.rotation.x = Math.PI / 2;
    const n3 = Math.floor(sseg(c, 2.4, 3.6) * 8); for (let i = 0; i < 8; i++) s3.put(i, .6 + (i % 2) * .1, .08 + i * .19, 7.1, i < n3 ? 1 : 0); s3.done();
    s3Tag.position.y = .6 + n3 * .19; s3Tag.material.opacity = live;
    [sqlTag, kTag, fTag].forEach(x => x.material.opacity = .4 + live * .6);
    const flow = sseg(c, 3.1, 3.9); drawG(flow); gantt.visible = c > 2.7; gantt.position.y = 5 - (1 - sseg(c, 2.9, 3.2)) * .8;
    sv.forEach((p, i) => silver.put(i, p[0], p[1] + .15, p[2], sseg(flow, .25 + i * .004, .45 + i * .004))); silver.done();
    gd.forEach((p, i) => gold.put(i, p[0], p[1] + .25, p[2], sseg(flow, .5 + i * .01, .72 + i * .01))); gold.done();
    sfTag.material.opacity = sseg(c, 1.7, 2.1) * (1 - sseg(c, 2.7, 3));
    const race = sseg(c, 4.1, 4.75), L = 11.6, hl = L * race, sl = Math.min(L * .6, L * race);
    hiveBar.scale.x = Math.max(.01, hl); hiveBar.position.set(-5.6 + hl / 2, .2, 9.6); sfBar.scale.x = Math.max(.01, sl); sfBar.position.set(-5.6 + sl / 2, .2, 10.8);
    hiveBar.visible = sfBar.visible = race > .002; hiveBar.l.material.opacity = sfBar.l.material.opacity = sseg(c, 3.85, 4.15); track.visible = c > 3.6;
    doneH.position.set(-5.6 + hl + .8, .5, 9.6); doneH.material.opacity = sseg(race, .97, 1); doneS.position.set(-5.6 + sl + .7, .5, 10.8); doneS.material.opacity = sseg(race, .6, .64);
    fast.material.opacity = sseg(race, .95, 1); fast.position.y = 1.4 + fast.material.opacity * .3;
  };
}
