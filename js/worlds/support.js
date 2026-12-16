/* Customer Support AI: a call's sound wave becomes transcript lines, the lines become passages, passages become points in a space
   where calls with similar meaning sit together. A question finds its nearest calls, and the model writes the summary. */
import { T, sseg, random, lerp } from '../core.js';
import { card, tag, cloud, wire, many, mono, rbox, ease } from '../fx.js';
import { text } from '../kit.js';

const TOPICS = [
  ['Billing and refunds', '#4fd1ff', [9.4, 1.4, 1.2]], ['Delivery delays', '#ff7ad9', [5.6, -1.6, -1.4]], ['Login and passwords', '#ffd166', [11.8, -1.8, -2.2]],
  ['Plan changes', '#7cf29a', [6.4, 2.6, -3.4]], ['Device setup', '#a78bfa', [12.6, 2.4, -4.2]], ['Cancellations', '#ff8a5c', [8.8, -3.6, 1.6]]
];
const LINES = [['Agent', 'Thanks for calling, how can I help?'], ['Customer', 'I was charged twice for my October bill.'], ['Agent', 'I can see two payments of ₹799 on the 3rd.'], ['Customer', 'Yes, both went from my card.'], ['Agent', 'I have refunded the second one today.'], ['Customer', 'Great, thank you for sorting it out.']];
const BILL = TOPICS[0][2];

export const look = {
  bg: '#0b0816', fog: [28, 70], floor: false, ao: false, bloom: .6, env: .2, hemi: .4, sunPower: .5,
  keys: [
    { p: [0, 5, 31], l: [6.5, 0, -1], s: .13, m: 1.5 },
    { p: [-5, 1.3, 15.5], l: [-5.4, -.1, 0], s: .12, m: 1.6 },
    { p: [1.5, 3, 15.5], l: [7.5, 0, -1], s: .18, m: 1.5 },
    { p: [3.5, 3, 13], l: [8.8, 1, .5], s: .2, m: 1.6 },
    { p: [11.5, 1.6, 16], l: [14.8, .3, 3.6], s: .13, m: 1.6 }
  ]
};

export function build(stage) {
  const { scene } = stage, R = random(21);
  // the recording
  const NB = 120, bars = many(new T.BoxGeometry(.06, 1, .06), new T.MeshBasicMaterial({ color: '#fff', toneMapped: false }), NB); bars.material.userData.flat = true; scene.add(bars);
  for (let i = 0; i < NB; i++) bars.tint(i, i % 9 < 5 ? '#8fd8ff' : '#ff9ae4', 1.5);
  const wav = tag('call_2291.wav · 4 min 12 s', { px: 36, fg: '#9a93c4', h: .32, font: 'mono' }); wav.position.set(-10.4, -1.5, 0); scene.add(wav);
  // the transcript, line by line
  const lines = LINES.map(([who, s], i) => { const m = card(5.4, .46, (g, w, h) => { rbox(g, 0, 0, w, h, '#17122a', 14); text(g, who, 18, h / 2, 26, who === 'Agent' ? '#8fd8ff' : '#ff9ae4', 650); text(g, s, 150, h / 2, 26, '#e9e6f7', 480); }, { transparent: true }); m.position.set(-1.6, 1.6 - i * .62, 0); scene.add(m); return m; });
  const frames = [0, 1, 2].map(k => { const f = new T.Mesh(new T.PlaneGeometry(5.7, 1.3), new T.MeshBasicMaterial({ color: new T.Color('#b9a6ff').multiplyScalar(1.4), transparent: true, opacity: 0, depthWrite: false })); f.position.z = -.03; scene.add(f); const t = tag(`passage ${k + 1}`, { px: 30, fg: '#cbbfff', h: .26, font: 'mono' }); scene.add(t); return { f, t }; });

  // the space where meaning sits: 6 topics, 1,500 calls
  const N = 1500, space = cloud(N), home = [];
  TOPICS.forEach(([, col, c], k) => { for (let i = 0; i < N / 6; i++) { const u = R() * 6.283, v = Math.acos(2 * R() - 1), r = Math.pow(R(), .6) * 1.7; home.push([c[0] + Math.sin(v) * Math.cos(u) * r, c[1] + Math.cos(v) * r * .8, c[2] + Math.sin(v) * Math.sin(u) * r, col, k, R()]); } });
  scene.add(space.pts);
  const labels = TOPICS.map(([s, col, c]) => { const t = tag(s, { px: 40, fg: col, h: .36 }); t.position.set(c[0], c[1] + 2.1, c[2]); scene.add(t); return t; });
  // the call travels in as 36 bits
  const bits = cloud(36); scene.add(bits.pts); const bitTo = Array.from({ length: 36 }, (_, i) => home[(i * 7) % (N / 6)]);
  // the question and its nearest calls
  const qEnd = [BILL[0] - 1.6, BILL[1] + .7, BILL[2] + 1.8], q = cloud(1); scene.add(q.pts);
  const near = home.slice(0, N / 6).map((p, i) => [Math.hypot(p[0] - qEnd[0], p[1] - qEnd[1], p[2] - qEnd[2]), i]).sort((a, b) => a[0] - b[0]).slice(0, 8).map(x => x[1]);
  const ask = tag('“Why was I charged twice?”', { px: 44, fg: '#1b0f05', bg: '#ffb35c', h: .44 }); scene.add(ask);
  const rays = near.map(i => { const w = wire([qEnd, home[i].slice(0, 3)], { r: .012, color: '#ffb35c', power: 2, seg: 8 }); scene.add(w); return w; });
  // the answer
  const P = [14.2, .3, 3.6], panel = card(4.6, 3.3, (g, w, h) => {
    rbox(g, 0, 0, w, h, '#15102a', 22); text(g, 'Call summary', 34, 52, 40, '#ffffff', 680); mono(g, 'Azure OpenAI', w - 34, 52, 22, '#9a93c4', 500, 'right');
    text(g, 'Customer was billed twice for October (₹799).', 34, 128, 27, '#e9e6f7', 480); text(g, 'Agent refunded the duplicate payment the same day.', 34, 170, 27, '#e9e6f7', 480);
    text(g, 'Quality', 34, 250, 26, '#9a93c4', 560); for (let i = 0; i < 5; i++) rbox(g, 190 + i * 62, 232, 50, 36, i < 4 ? '#7cf29a' : '#2b2448', 8); text(g, '4 / 5', 520, 250, 28, '#ffffff', 640);
    text(g, 'Sentiment', 34, 320, 26, '#9a93c4', 560); const gr = g.createLinearGradient(190, 0, 560, 0); gr.addColorStop(0, '#ff6b6b'); gr.addColorStop(1, '#7cf29a'); g.fillStyle = gr; g.fillRect(190, 312, 370, 14); text(g, 'upset → satisfied', 590, 320, 26, '#ffffff', 600);
    text(g, 'Topic', 34, 390, 26, '#9a93c4', 560); rbox(g, 190, 368, 260, 46, '#0f3240', 23); text(g, 'Billing and refunds', 208, 392, 24, '#4fd1ff', 600);
    rbox(g, 34, 470, w - 68, 140, '#0d0a1c', 14); mono(g, '→ Cosmos DB · calls/2291', 58, 510, 24, '#cbbfff', 560); mono(g, '  summary, score, sentiment, topic', 58, 556, 22, '#9a93c4', 500); mono(g, '  shown in the support console', 58, 592, 22, '#9a93c4', 500);
  }, { transparent: true }); panel.position.set(...P); panel.rotation.y = -.35; scene.add(panel);
  const feeds = near.map(i => { const a = home[i]; const w = wire([a.slice(0, 3), [lerp(a[0], P[0], .5), a[1] + .8, lerp(a[2], P[2], .5) + 1], [P[0] - 2.1, P[1], P[2] + .5]], { r: .008, color: '#7cf29a', power: 1.2, seg: 24 }); scene.add(w); return w; });
  const dust = cloud(400); for (let i = 0; i < 400; i++) dust.set(i, (R() - .5) * 70, (R() - .5) * 36, -8 - R() * 28, .6 + R(), '#433a77', .7); dust.done(); scene.add(dust.pts);

  return (c, t) => {
    // the wave keeps playing until the call is written down
    const quiet = sseg(c, 1.7, 2.2);
    for (let i = 0; i < NB; i++) { const x = -13.4 + i * .05, a = Math.abs(Math.sin(i * .37 + t * 3.1) * Math.sin(i * .11 - t * 1.7)) * (.3 + .7 * Math.abs(Math.sin(i * .05 + t * .6))); bars.put(i, x, 0, 0, 1, Math.max(.02, a * 2.2 * (1 - quiet)), 1); } bars.done();
    wav.material.opacity = 1 - quiet;
    const split = sseg(c, 1.25, 1.7), gone = sseg(c, 1.8, 2.25);
    lines.forEach((m, i) => { const shown = sseg(c, .45 + i * .1, .7 + i * .1), grp = i >> 1; m.material.opacity = shown * (1 - gone); m.visible = m.material.opacity > .01; m.position.set(-1.6 + (1 - shown) * -.6, 1.6 - i * .62 - grp * .45 * split, 0); m.scale.setScalar(1 - gone * .6); });
    frames.forEach(({ f, t: tg }, k) => { const y = 1.6 - (k * 2 + .5) * .62 - k * .45 * split; f.position.set(-1.6, y, -.03); f.material.opacity = split * (1 - gone) * .22; tg.position.set(1.9, y + .74, 0); tg.material.opacity = split * (1 - gone); });
    // the space grows in as the bits arrive
    const intro = 1 - sseg(c, .35, .8), grow = Math.max(intro, sseg(c, 1.6, 2.4)), focus = sseg(c, 2.45, 2.9), fade = sseg(c, 3.4, 3.9);
    home.forEach((p, i) => { const show = sseg(grow, p[5] * .6, p[5] * .6 + .4), nb = near.includes(i) ? focus : 0, other = p[4] ? 1 - focus * .55 : 1; const wob = Math.sin(t * .8 + i) * .04; space.set(i, p[0] + wob, p[1] + Math.cos(t * .7 + i) * .04, p[2], (1.05 + nb * .9) * show, nb > .5 ? '#ffffff' : p[3], (.7 + nb * .9) * other * (1 - fade * .35 * (1 - nb))); }); space.done();
    labels.forEach((l, k) => { l.material.opacity = sseg(grow, .5, 1) * (1 - intro * .5) * (k ? 1 - focus * .6 : 1); });
    bitTo.forEach((p, i) => { const k = sseg(c, 1.85 + (i % 12) * .02, 2.35 + (i % 12) * .02), from = [-1.6 + ((i % 12) - 6) * .4, 1.3 - (i / 12 | 0) * 1.7, 0], e = ease(k); bits.set(i, lerp(from[0], p[0], e), lerp(from[1], p[1], e) + Math.sin(e * 3.14) * 1.4, lerp(from[2], p[2], e), k > 0 && k < 1 ? 1.6 : 0, '#e7deff', 1.6); }); bits.done();
    const qk = ease(sseg(c, 2.35, 2.95)), qa = [-1, 3, 5]; q.set(0, lerp(qa[0], qEnd[0], qk), lerp(qa[1], qEnd[1], qk), lerp(qa[2], qEnd[2], qk), qk > 0 ? 3 + Math.sin(t * 5) * .4 : 0, '#ffb35c', 2.2); q.done();
    ask.material.opacity = sseg(c, 2.45, 2.85) * (1 - fade); ask.position.set(lerp(qa[0], qEnd[0], qk) - .2, lerp(qa[1], qEnd[1], qk) + .75, lerp(qa[2], qEnd[2], qk));
    rays.forEach((w, i) => w.grow(sseg(c, 2.85 + i * .02, 3.15 + i * .02)));
    feeds.forEach((w, i) => w.grow(sseg(c, 3.35 + i * .03, 3.8 + i * .03)));
    const pv = sseg(c, 3.55, 3.95); panel.material.opacity = pv; panel.visible = pv > .01; panel.position.y = P[1] - (1 - pv) * .6;
  };
}
