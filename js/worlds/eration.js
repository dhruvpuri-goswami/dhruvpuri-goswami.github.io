/* E-Ration: the PHP app and MySQL schema from the repository. Customers book, distributors confirm with an OTP, admins approve stock. */
import { architecture, ui } from '../arch.js';
import { text } from '../kit.js';
const top = (g, w, title) => { g.fillStyle = '#f7f8f6'; g.fillRect(0, 0, 420, 860); g.fillStyle = '#1d5a5c'; g.fillRect(0, 0, w, 150); text(g, title, 30, 96, 44, '#fff', 680); };
const card = (g, w) => { top(g, w, 'My ration card'); g.fillStyle = '#fff'; g.beginPath(); g.roundRect(30, 190, w - 60, 520, 24); g.fill(); g.fillStyle = '#10191a'; for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) if ((x * 5 + y * 7 + x * y) % 3 || (x < 3 && y < 3) || (x > 5 && y < 3) || (x < 3 && y > 5)) g.fillRect(90 + x * 26, 230 + y * 26, 24, 24); text(g, 'Card no. 4471 0921', 50, 520, 30, '#10191a', 640); text(g, '4 members, PHH', 50, 570, 26, '#53605d', 500); text(g, 'Show this QR at the shop', 50, 650, 24, '#53605d', 500); };
const book = (g, w) => { top(g, w, 'Book ration'); [['Wheat', '20 kg'], ['Rice', '15 kg'], ['Sugar', '2 kg'], ['Kerosene', '3 L']].forEach(([a, b], i) => { g.fillStyle = '#fff'; g.beginPath(); g.roundRect(30, 190 + i * 110, w - 60, 90, 18); g.fill(); text(g, a, 56, 235 + i * 110, 32, '#10191a', 640); text(g, b, w - 56, 235 + i * 110, 30, '#53605d', 560, 'right'); }); g.fillStyle = '#f2480c'; g.beginPath(); g.roundRect(30, 680, w - 60, 100, 22); g.fill(); text(g, 'Pay ₹86 and book', w / 2, 730, 34, '#fff', 680, 'center'); };
const receipt = (g, w) => { top(g, w, 'Receipt'); g.fillStyle = '#fff'; g.beginPath(); g.roundRect(30, 190, w - 60, 600, 24); g.fill(); [['Booking', '#B-20931'], ['Paid', '₹86'], ['Collected', 'OTP verified'], ['Shop', 'FPS 112']].forEach(([a, b], i) => { text(g, a, 56, 250 + i * 80, 28, '#53605d', 520); text(g, b, w - 56, 250 + i * 80, 28, i === 2 ? '#2f8f5b' : '#10191a', 640, 'right'); }); };
const otp = (g, w) => { top(g, w, 'Hand over'); text(g, 'Card 4471 0921', 40, 230, 30, '#10191a', 640); text(g, 'Enter the OTP sent', 40, 290, 26, '#53605d', 500); for (let i = 0; i < 6; i++) { g.fillStyle = '#fff'; g.beginPath(); g.roundRect(36 + i * 58, 340, 48, 70, 10); g.fill(); text(g, '381942'[i], 60 + i * 58, 376, 34, '#10191a', 660, 'center'); } g.fillStyle = '#2f8f5b'; g.beginPath(); g.roundRect(30, 470, w - 60, 96, 22); g.fill(); text(g, 'Verified, hand over', w / 2, 518, 30, '#fff', 660, 'center'); };
const admin = (g, w, h) => { ui.frame(g, w, h, 'Admin: stock requests', 'approve_stock.php', '#1d5a5c'); ui.rows(g, 28, 110, w - 56, [['FPS 112', 'Wheat 400 kg', 'approved'], ['FPS 087', 'Rice 250 kg', 'approved'], ['FPS 140', 'Sugar 60 kg', 'pending'], ['FPS 023', 'Wheat 380 kg', 'approved']], ['Shop', 'Request', 'Status']); };
export const { look, build } = architecture({
  bg: '#f7f3ea', floor: '#f7f3ea', nodes: {
    rc: { kind: 'card', at: [-16, 0], name: 'Ration card', sub: 'QR code per family', title: 'Ration card' },
    cust: { kind: 'phone', at: [-10.5, 0], name: 'Customer', sub: 'bookration.php, cart, payment', pics: [card, book, receipt], show: [0, 3, 4] },
    dist: { kind: 'phone', at: [-10.5, 7], name: 'Distributor', sub: 'check_otp.php', draw: otp },
    adm: { kind: 'screen', at: [-10.5, -7.5], name: 'Admin', sub: 'approve_stock.php', draw: admin, w: 3.2 },
    php: { kind: 'service', at: [-3, 0], name: 'PHP app', sub: 'customer, distributor, admin' },
    db: { kind: 'db', at: [3, 0], name: 'MySQL', sub: '15 tables' },
    book: { kind: 'table', at: [10, -5], name: 'tbl_book', sub: 'bookings and payments', table: 'tbl_book', cols: ['card_no', 'items', 'status'] },
    stock: { kind: 'table', at: [10, 0.5], name: 'tbl_stock', sub: 'apply, approve, give', table: 'tbl_stock', cols: ['shop', 'item', 'qty'] },
    rec: { kind: 'table', at: [10, 6], name: 'tbl_receipt', sub: 'and tbl_complaint', table: 'tbl_receipt', cols: ['booking', 'paid', 'otp_ok'] }
  },
  links: [['rc', 'cust'], ['cust', 'php'], ['dist', 'php'], ['adm', 'php'], ['php', 'db'], ['db', 'book'], ['db', 'stock'], ['db', 'rec']],
  chapters: [
    {},
    { focus: ['rc', 'cust', 'dist'], on: ['rc'], flow: ['rc>cust', 'dist>php'] },
    { focus: ['adm', 'php', 'db', 'stock'], flow: ['adm>php', 'php>db', 'db>stock'] },
    { focus: ['cust', 'php', 'db', 'book'], flow: ['cust>php', 'php>db', 'db>book'] },
    { focus: ['db', 'rec', 'book'], ok: ['rec'], flow: ['db>rec'] }
  ]
});
