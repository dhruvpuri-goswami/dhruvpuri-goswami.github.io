/* E-Ration, close up on the counter: the phone scans the family's ration card and checks the OTP, the admin approves the shop's stock,
   the family books its ration, and the receipt prints. Every step is a row in the PHP app's MySQL tables. */
import { T, sseg, lerp, random } from '../core.js';
import { text } from '../kit.js';
import { card, tag, many, std, mono, rbox, ease } from '../fx.js';

const GREEN = '#1d6b4f', SAFFRON = '#e07a1f', INK = '#1d2120';
const ITEMS = [['Wheat', 20, 'kg', '#d9a441'], ['Rice', 15, 'kg', '#efe6d2'], ['Sugar', 2, 'kg', '#f7f3ea'], ['Kerosene', 3, 'L', '#4f8fc0']];
const qr = (g, x, y, s, n = 21, seed = 7) => { const R = random(seed), c = s / n; g.fillStyle = INK; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const f = (a, b) => i >= a && i < a + 7 && j >= b && j < b + 7; const ring = (a, b) => f(a, b) && (i === a || i === a + 6 || j === b || j === b + 6 || (i > a + 1 && i < a + 5 && j > b + 1 && j < b + 5)); if (f(0, 0) || f(n - 7, 0) || f(0, n - 7)) { if (ring(0, 0) || ring(n - 7, 0) || ring(0, n - 7)) g.fillRect(x + i * c, y + j * c, c, c); } else if (R() > .52) g.fillRect(x + i * c, y + j * c, c, c); } };
const bar = (g, w, title) => { g.fillStyle = '#f6f3ec'; g.fillRect(0, 0, w, 900); g.fillStyle = GREEN; g.fillRect(0, 0, w, 150); text(g, title, 34, 98, 40, '#fff', 680); mono(g, '9:41', 34, 40, 22, '#cfe6dc', 600); };
const SCREENS = {
  scan(g, w) { g.fillStyle = '#0d1312'; g.fillRect(0, 0, w, 900); text(g, 'Scan ration card', w / 2, 90, 34, '#fff', 650, 'center'); g.strokeStyle = '#fff'; g.lineWidth = 8; const s = 300, x = (w - s) / 2, y = 250; [[x, y, 1, 1], [x + s, y, -1, 1], [x, y + s, 1, -1], [x + s, y + s, -1, -1]].forEach(([a, b, dx, dy]) => { g.beginPath(); g.moveTo(a, b + dy * 50); g.lineTo(a, b); g.lineTo(a + dx * 50, b); g.stroke(); }); g.globalAlpha = .55; qr(g, x + 30, y + 30, s - 60); g.globalAlpha = 1; text(g, 'Hold the QR inside the frame', w / 2, 640, 24, '#9fb3ad', 500, 'center'); },
  otp(g, w) { bar(g, w, 'Hand over ration'); text(g, 'Card 4471 0921 · 4 members', 34, 210, 26, INK, 620); text(g, 'OTP sent to the family’s phone', 34, 262, 24, '#6a706c', 500); for (let i = 0; i < 6; i++) { rbox(g, 30 + i * 60, 310, 50, 72, '#ffffff', 10); text(g, '381942'[i], 55 + i * 60, 348, 34, INK, 680, 'center'); } rbox(g, 30, 430, w - 60, 80, GREEN, 16); text(g, '✓ OTP verified', w / 2, 470, 30, '#fff', 680, 'center'); mono(g, 'check_otp.php', w / 2, 560, 22, '#6a706c', 520, 'center'); },
  book(g, w) { bar(g, w, 'Book ration'); ITEMS.forEach(([n, q, u], i) => { rbox(g, 30, 190 + i * 104, w - 60, 86, '#ffffff', 16); text(g, n, 54, 233 + i * 104, 30, INK, 640); text(g, `${q} ${u}`, w - 54, 233 + i * 104, 28, '#6a706c', 560, 'right'); }); rbox(g, 30, 640, w - 60, 90, SAFFRON, 18); text(g, 'Pay ₹86 and book', w / 2, 685, 30, '#fff', 680, 'center'); mono(g, 'bookration.php', w / 2, 780, 22, '#6a706c', 520, 'center'); },
  paid(g, w) { bar(g, w, 'Booked'); g.fillStyle = GREEN; g.beginPath(); g.arc(w / 2, 330, 90, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 16; g.lineCap = 'round'; g.beginPath(); g.moveTo(w / 2 - 42, 332); g.lineTo(w / 2 - 8, 366); g.lineTo(w / 2 + 46, 296); g.stroke(); text(g, 'Paid ₹86', w / 2, 480, 40, INK, 700, 'center'); text(g, 'Booking #B-20931', w / 2, 534, 26, '#6a706c', 520, 'center'); text(g, 'Collect at FPS 112', w / 2, 580, 26, '#6a706c', 520, 'center'); },
};

export const look = {
  bg: '#f4ecdd', fog: [30, 80], shadow: .34, shadowSize: 14, sunAt: [-7, 16, 10], sunPower: 2.9, hemi: 1, fov: 30,
  keys: [
    { p: [3.5, 4.6, 14], l: [.3, 1.8, 0], s: .2, m: 1.55 },
    { p: [-.4, 6, 12.5], l: [-1.8, 1, 1.2], s: .2, m: 1.6 },
    { p: [4.6, 5, 11], l: [6.4, 1.4, -.2], s: .2, m: 1.6 },
    { p: [1.2, 4.4, 11.5], l: [2.6, 2, 0], s: .2, m: 1.6 },
    { p: [-3, 4.4, 9.5], l: [-5.6, 1.2, -1], s: .2, m: 1.6 }
  ]
};

export function build(stage) {
  const { scene } = stage;
  const table = new T.Mesh(new T.BoxGeometry(30, .3, 16), std('#e9dfcc', .8)); table.position.set(0, -.15, 0); table.receiveShadow = true; scene.add(table);
  // the phone on its stand
  const phone = new T.Group(), body = new T.Mesh(new T.BoxGeometry(2.2, 4.4, .24), std('#151a19', .3, .3)); body.castShadow = true; phone.add(body);
  const screens = Object.fromEntries(Object.entries(SCREENS).map(([k, f]) => { const m = card(2.02, 4.2, (g, w) => f(g, w), { px: 210 }); m.position.z = .125; m.visible = false; phone.add(m); return [k, m]; }));
  const lens = new T.Mesh(new T.CylinderGeometry(.12, .12, .05, 24), std('#0a0d0d', .2, .6)); lens.rotation.x = Math.PI / 2; lens.position.set(-.6, 1.8, -.14); phone.add(lens);
  phone.position.set(0, 2.55, -.2); phone.rotation.x = -.18; scene.add(phone);
  const stand = new T.Mesh(new T.BoxGeometry(1.4, .3, 1.2), std('#cfc2a8', .6)); stand.position.set(0, .15, .1); stand.castShadow = true; scene.add(stand);
  // the family's ration card
  const rc = card(3.4, 2.15, (g, w, h) => { rbox(g, 0, 0, w, h, '#fffdf7', 22); rbox(g, 0, 0, w, 96, GREEN, 22); g.fillRect(0, 60, w, 36); text(g, 'Ration card · BPL', 30, 52, 40, '#fff', 680); text(g, 'Head: K. Patel', 30, 160, 34, INK, 640); mono(g, 'Card 4471 0921', 30, 214, 28, '#55605e', 560); text(g, 'Members: 4', 30, 270, 30, INK, 560); text(g, 'FPS 112, Ward 7', 30, 320, 28, '#55605e', 500); qr(g, w - 300, 128, 260); }, { glow: false });
  rc.rotation.x = -Math.PI / 2; rc.position.set(-3.4, .02, 1.6); rc.rotation.z = .12; scene.add(rc);
  const slab = new T.Mesh(new T.BoxGeometry(3.4, .03, 2.15), std('#fffdf7', .4)); slab.position.set(-3.4, .005, 1.6); slab.rotation.y = .12; slab.castShadow = true; scene.add(slab);
  const beam = new T.Mesh(new T.ConeGeometry(1.3, 2.9, 4, 1, true), new T.MeshBasicMaterial({ color: '#7cf0b4', transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide })); beam.userData.fade = true; scene.add(beam);
  const laser = new T.Mesh(new T.BoxGeometry(1.4, .015, .03), new T.MeshBasicMaterial({ color: new T.Color('#33ff99').multiplyScalar(1.6) })); laser.userData.fade = true; laser.material.transparent = true; scene.add(laser);
  const digits = '381942'.split('').map((d, i) => { const m = card(.5, .66, (g, w, h) => { rbox(g, 0, 0, w, h, '#ffffff', 14); text(g, d, w / 2, h / 2 + 4, 90, INK, 700, 'center'); }, { glow: false, transparent: true }); m.castShadow = true; scene.add(m); return m; });
  const otpTag = tag('check_otp.php · OTP matches', { px: 38, fg: '#fff', bg: GREEN, h: .42, font: 'mono' }); scene.add(otpTag);
  // the shop's stock and the admin's approval
  const S0 = [5.2, 0, -.6], stock = many(new T.BoxGeometry(.42, .2, .42), std('#ffffff', .6), 4 * 14); scene.add(stock); ITEMS.forEach(([, , , col], k) => { for (let j = 0; j < 14; j++) stock.tint(k * 14 + j, col); });
  ITEMS.forEach(([n], k) => { const l = card(1.1, .36, (g, w, h) => text(g, n, w / 2, h / 2, 40, INK, 640, 'center'), { glow: false, transparent: true }); l.rotation.x = -Math.PI / 2; l.position.set(S0[0] + k * .95, .01, S0[2] + .65); scene.add(l); });
  const req = card(2.6, 1.6, (g, w, h) => { rbox(g, 0, 0, w, h, '#ffffff', 18); text(g, 'Stock request', 26, 46, 34, INK, 680); mono(g, 'approve_stock.php', w - 26, 46, 20, '#6a706c', 520, 'right'); text(g, 'FPS 112 · Ward 7', 26, 116, 28, '#55605e', 540); text(g, 'Wheat 400 kg · Rice 250 kg', 26, 166, 28, INK, 600); text(g, 'Sugar 60 kg · Kerosene 80 L', 26, 212, 28, INK, 600); }, { glow: false });
  req.position.set(9.8, 1.1, -.8); req.rotation.y = -.5; req.castShadow = true; scene.add(req);
  const stamp = card(1.6, .55, (g, w, h) => { g.strokeStyle = GREEN; g.lineWidth = 10; g.beginPath(); g.roundRect(6, 6, w - 12, h - 12, 12); g.stroke(); text(g, 'APPROVED', w / 2, h / 2 + 4, 62, GREEN, 760, 'center'); }, { glow: false, transparent: true }); stamp.rotation.y = -.5; scene.add(stamp);
  const stockTag = tag('tbl_stock · apply → approve → give', { px: 38, fg: '#fff', bg: INK, h: .42, font: 'mono' }); stockTag.position.set(6.6, 3.6, -.6); scene.add(stockTag);
  // the booking: items fly from the stock into the phone
  const chips = ITEMS.map(([n, q, u, col]) => { const m = card(1.3, .42, (g, w, h) => { rbox(g, 0, 0, w, h, col === '#f7f3ea' || col === '#efe6d2' ? '#ffffff' : col, h / 2); text(g, `${n} ${q} ${u}`, w / 2, h / 2, 34, col === '#4f8fc0' ? '#fff' : INK, 640, 'center'); }, { glow: false, transparent: true }); scene.add(m); return m; });
  const rows = (name, cols, data) => card(3.6, 1.7, (g, w, h) => { rbox(g, 0, 0, w, h, '#ffffff', 16); rbox(g, 0, 0, w, 64, INK, 16); g.fillRect(0, 40, w, 24); mono(g, name, 24, 34, 28, '#fff', 650); mono(g, 'MySQL', w - 24, 34, 20, '#a9b4b1', 500, 'right'); cols.forEach((c, i) => mono(g, c, 24 + i * (w - 30) / cols.length, 100, 21, '#6a706c', 600)); data.forEach((r, k) => r.forEach((s, i) => mono(g, s, 24 + i * (w - 30) / cols.length, 150 + k * 46, 22, /✓|paid|OK/.test(s) ? GREEN : INK, 560))); }, { glow: false });
  const tBook = rows('tbl_book', ['card_no', 'items', 'status'], [['4471 0921', 'W20 R15 S2 K3', 'paid'], ['4471 0388', 'W20 R10', 'booked']]); tBook.position.set(3.4, 1.7, -2.4); tBook.rotation.y = -.15; scene.add(tBook);
  // the receipt prints
  const printer = new T.Mesh(new T.BoxGeometry(2.2, .9, 1.5), std('#2a302f', .5)); printer.position.set(-5.6, .45, -1.4); printer.castShadow = true; scene.add(printer);
  const slot = new T.Mesh(new T.BoxGeometry(1.5, .05, .1), std('#0b0d0d', .5)); slot.position.set(-5.6, .92, -.9); scene.add(slot);
  const paper = card(1.3, 2.4, (g, w, h) => { g.fillStyle = '#fffefa'; g.fillRect(0, 0, w, h); text(g, 'E-Ration receipt', w / 2, 46, 30, INK, 700, 'center'); mono(g, 'FPS 112 · 16-12-2026', w / 2, 86, 20, '#6a706c', 520, 'center'); g.fillStyle = '#d8d2c4'; g.fillRect(20, 110, w - 40, 3); ITEMS.forEach(([n, q, u], i) => { mono(g, n, 24, 150 + i * 40, 22, INK, 560); mono(g, `${q} ${u}`, w - 24, 150 + i * 40, 22, INK, 560, 'right'); }); g.fillRect(20, 320, w - 40, 3); mono(g, 'Paid', 24, 356, 24, INK, 680); mono(g, '₹86', w - 24, 356, 24, INK, 680, 'right'); mono(g, 'OTP verified ✓', w / 2, 410, 22, GREEN, 640, 'center'); mono(g, 'tbl_receipt #R-55120', w / 2, 452, 20, '#6a706c', 520, 'center'); }, { glow: false, side: T.DoubleSide });
  scene.add(paper);
  const tRec = rows('tbl_receipt', ['booking', 'paid', 'otp_ok'], [['B-20931', '₹86', '✓'], ['B-20874', '₹64', '✓']]); tRec.position.set(-8.6, 1.5, -2.6); tRec.rotation.y = .35; scene.add(tRec);
  const comp = rows('tbl_complaint', ['card_no', 'issue', 'status'], [['4471 0388', 'short weight', 'resolved'], ['4471 1172', 'shop closed', 'open']]); comp.position.set(-8.9, 1.5, .6); comp.rotation.y = .7; comp.scale.setScalar(.8); scene.add(comp);

  return (c, t) => {
    const scan = sseg(c, .3, .6), otp = sseg(c, .85, 1.05), bookOn = c > 2.55, paid = sseg(c, 3.05, 3.3);
    for (const k in screens) screens[k].visible = false;
    screens[c < .85 ? 'scan' : !bookOn ? 'otp' : paid < .5 ? 'book' : 'paid'].visible = true;
    const look = sseg(c, .4, .8) * (1 - sseg(c, 1.6, 1.9)); phone.rotation.set(-.18 - look * .5, look * -.35 + Math.sin(t * .5) * .02, 0); phone.position.set(lerp(0, -1.3, look), 2.55 + look * .4, lerp(-.2, .3, look));
    beam.material.opacity = scan * (1 - otp) * .16; beam.position.set(-2.4, 1.6, 1.2); beam.rotation.set(-.25, .8, -.55);
    laser.material.opacity = scan * (1 - otp); laser.position.set(-2.95, .06, 1.6 + Math.sin(t * 4) * .7); laser.rotation.y = .12;
    digits.forEach((m, i) => { const k = ease(sseg(c, .6 + i * .04, .9 + i * .04)), back = ease(sseg(c, 1.4, 1.7)); m.material.opacity = k * (1 - back); m.position.set(lerp(-3.4, -2.6 + i * .58, k), lerp(.1, 1.2 + Math.sin(t * 2 + i) * .05, k) + back * 1.2, lerp(1.6, 2.2, k)); m.rotation.y = .2; });
    otpTag.material.opacity = sseg(c, .85, 1) * (1 - sseg(c, 1.45, 1.65)); otpTag.position.set(-1.2, 2.2, 2.2);
    const approve = sseg(c, 1.5, 1.8), fill = ease(sseg(c, 1.65, 2)), take = ease(sseg(c, 2.7, 3.05));
    ITEMS.forEach((_, k) => { const n0 = 4 + k % 2 * 2, n1 = 13 - k * 2; for (let j = 0; j < 14; j++) { const have = j < lerp(n0, n1, fill) - (j === 0 ? 0 : take * 2); stock.put(k * 14 + j, S0[0] + k * .95, .1 + j * .21, S0[2], have ? 1 : 0); } }); stock.done();
    stamp.material.opacity = approve; stamp.position.set(9.8 + .3, 1.1 - .2 + (1 - approve) * 1.4, -.8 + .55); stamp.scale.setScalar(1.6 - approve * .6);
    stockTag.material.opacity = sseg(c, 1.5, 1.8) * (1 - sseg(c, 2.6, 2.8));
    chips.forEach((m, k) => { const d = k * .06, go = ease(sseg(c, 2.65 + d, 3 + d)); m.material.opacity = sseg(c, 2.6 + d, 2.7 + d) * (1 - sseg(c, 3.05, 3.2)); m.position.set(lerp(S0[0] + k * .95, -.1, go), lerp(2.6 + k * .1, 3.4 - k * .5, go) + Math.sin(go * Math.PI) * 1.2, lerp(S0[2], .4, go)); m.lookAt(stage.camera.position); });
    tBook.visible = c > 2.9; tBook.position.y = 1.7 + (1 - sseg(c, 2.95, 3.3)) * -.6;
    const pr = sseg(c, 3.6, 4.2); paper.scale.set(1, Math.max(.01, pr), 1); paper.position.set(-5.6, .95 + 1.2 * pr - .1, -.9 + pr * .25); paper.rotation.x = -.25 * pr; paper.visible = pr > .01;
    tRec.visible = comp.visible = c > 3.85;
  };
}
