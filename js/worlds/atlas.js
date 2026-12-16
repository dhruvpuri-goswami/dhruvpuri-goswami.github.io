/* The projects page: one small system per field of work, laid out on one floor. The camera visits the field being read. */
import { architecture, ui } from '../arch.js';
import { text } from '../kit.js';
const app = (title, color, rows) => (g, w) => { g.fillStyle = '#f7f8f6'; g.fillRect(0, 0, 420, 860); g.fillStyle = color; g.fillRect(0, 0, w, 150); text(g, title, 30, 96, 42, '#fff', 680); rows.forEach((r, i) => { g.fillStyle = '#fff'; g.beginPath(); g.roundRect(30, 190 + i * 120, w - 60, 100, 18); g.fill(); text(g, r, 56, 240 + i * 120, 30, '#10191a', 600); }); };
const web = (title, rows) => (g, w, h) => { ui.frame(g, w, h, title, '', '#f2480c'); ui.rows(g, 28, 110, w - 56, rows, ['', '']); };
const F = [
  ['Data engineering', [['db', 'Source DBs', 'SQL Server, Hive'], ['topic', 'Kafka', 'streams', { w: 3 }], ['warehouse', 'Snowflake', 'Databricks', { w: 3.4 }]]],
  ['AI and machine learning', [['doc', 'Transcripts', 'images, text', { file: 'calls.json' }], ['vector', 'Embeddings', 'Azure OpenAI'], ['model', 'Models', 'LLM, OpenCV, RL']]],
  ['Health and public services', [['phone', 'Citizen app', 'book, pay, collect', { draw: app('E-Ration', '#1d5a5c', ['Ration card', 'Book ration', 'Receipt']) }], ['service', 'PHP, Django, .NET', 'the app'], ['db', 'MySQL, SQL Server', 'records']]],
  ['Education', [['screen', 'Learning portal', 'courses, notes, labs', { draw: web('Course: Python basics', [['Lesson 4', 'done'], ['Quiz', '8 / 10'], ['Lab', 'runs in the browser']]), w: 3 }], ['service', 'Django, PHP', 'Pyodide, Supabase'], ['db', 'MySQL', 'students, notes']]],
  ['Commerce, booking and money', [['phone', 'Shop app', 'browse, cart, pay', { draw: app('WoolHub', '#7e2f35', ['Merino yarn', 'Cart: 3 items', 'Pay ₹1,240']) }], ['service', 'Orders API', 'Django REST, ASP.NET'], ['table', 'orders', 'SQL Server, MySQL', { table: 'orders', cols: ['order_id', 'total', 'status'] }]]],
  ['Mobile apps', [['phone', 'Android, Java', 'walks, placements', { draw: app('Furever Friend', '#27608f', ['Book a walker', 'Fare: ₹180', 'Track on map']) }], ['phone', 'Kotlin', 'buy and sell books', { draw: app('eBookCart', '#2f8f5b', ['Sell a book', 'Wishlist', 'Chats']) }], ['service', 'Firebase', 'auth, data, sync']]],
  ['Tools, games and websites', [['screen', 'Web apps', 'React, Three.js', { draw: web('Veda: local AI notes', [['Model', 'Ollama, on device'], ['Notes', '214'], ['Search', 'by meaning']]), w: 3 }], ['doc', 'Source', 'TypeScript, Python', { file: 'app.ts' }], ['gate', 'Build', 'tests and lint', { cmd: 'npm test' }]]],
  ['Algorithms and security', [['dag', 'Path finding', 'BFS, A*, Dijkstra'], ['doc', 'RSA from scratch', 'keys, sign, verify', { file: 'rsa.py', seed: 6 }], ['gate', 'Signature', 'verified', { pass: 'signature valid', cmd: 'rsa.verify()' }]]]
];
const nodes = {}, links = [], zones = [], chapters = [{ s: .24, zoom: .85 }];
F.forEach(([name, parts], i) => {
  const cx = i < 4 ? (i - 1.5) * 21 : (5.5 - i) * 21, cz = i < 4 ? 8 : -12, ids = [];
  parts.forEach(([kind, n, sub, o = {}], k) => { const id = `f${i}p${k}`; ids.push(id); nodes[id] = { kind, at: [cx - 6.5 + k * 6.5, cz - (k === 1 ? 1.2 : 0)], name: n, sub, ...o }; });
  links.push([ids[0], ids[1]], [ids[1], ids[2]]); zones.push({ box: [cx, cz + .4, 19.5, 12.5], name, mat: 'white' });
  chapters.push({ focus: ids, flow: [`${ids[0]}>${ids[1]}`, `${ids[1]}>${ids[2]}`], on: [ids[1]], s: .24, zoom: 1.4 });
});
export const { look, build } = architecture({ bg: '#f2f4f2', floor: '#f2f4f2', fog: [110, 260], shadow: 60, nodes, links, zones, chapters, keep: false, m: .78 });
