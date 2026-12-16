/* The projects page: a dial with one sector per field. Every project is a tile on its sector, read from the list on the page,
   so the scene always matches it. The camera orbits to the field being read, and that field's tiles stand up. */
import { T, sseg, lerp } from '../core.js';
import { text } from '../kit.js';
import { card, tag, std, rbox, mix } from '../fx.js';

const COL = ['#2f6fd6', '#8a4fd6', '#1d8a6a', '#e0962a', '#d84a6a', '#2a9bb8', '#f2480c', '#4a5560'], N = 8, A = k => k * Math.PI * 2 / N;
const dir = k => [Math.sin(A(k)), Math.cos(A(k))];
export const look = {
  bg: '#f2f4f2', fog: [50, 120], shadow: .26, shadowSize: 22, sunAt: [-8, 26, 12], sunPower: 2.7, hemi: 1.05,
  keys: [{ p: [0, 25, 21], l: [0, 0, 0], s: .24, m: 1.1 }].concat(Array.from({ length: N }, (_, k) => { const [x, z] = dir(k), sx = Math.cos(A(k)) * 2.5, sz = -Math.sin(A(k)) * 2.5; return { p: [x * 20 + sx, 10, z * 20 + sz], l: [x * 6.4, .6, z * 6.4], s: .24, m: 1.15, lift: 3 }; }))
};

export function build(stage) {
  const { scene } = stage;
  const secs = [...document.querySelectorAll('.field-sec')].slice(0, N).map(s => ({ name: s.querySelector('h2')?.textContent || '', items: [...s.querySelectorAll('li.proj')].map(li => [li.querySelector('h3')?.textContent || '', (li.querySelector('.proj-t')?.textContent || '').replace('Built with', '').split(',').slice(0, 2).join(' ·')]) }));
  const disc = new T.Mesh(new T.CylinderGeometry(11, 11, .3, 96), std('#e6eae6', .85)); disc.position.y = -.15; disc.receiveShadow = true; scene.add(disc);
  const hub = new T.Mesh(new T.CylinderGeometry(2.3, 2.5, .6, 64), std('#1f2628', .5)); hub.position.y = .3; hub.castShadow = hub.receiveShadow = true; scene.add(hub);
  const total = secs.reduce((a, s) => a + s.items.length, 0), face = card(4, 4, (g, w, h) => { text(g, String(total), w / 2, h / 2 - 50, 300, '#ffffff', 720, 'center'); text(g, 'projects', w / 2, h / 2 + 170, 90, '#a9b4b1', 560, 'center'); }, { glow: false, transparent: true }); face.rotation.x = -Math.PI / 2; face.position.y = .61; scene.add(face);
  const tiles = [], wedges = [], names = [];
  secs.forEach((s, k) => {
    const col = COL[k], w = new T.Mesh(new T.CircleGeometry(10.6, 24, A(k) - Math.PI / 2 - Math.PI / N + .03, Math.PI * 2 / N - .06), new T.MeshStandardMaterial({ color: mix('#e6eae6', col, .12), roughness: .9 }));
    w.rotation.x = -Math.PI / 2; w.position.y = .005; w.receiveShadow = true; scene.add(w); wedges.push(w);
    const [dx, dz] = dir(k), nm = tag(s.name, { px: 40, fg: '#fff', bg: col, h: .36 }); nm.position.set(dx * 2.9, 1.35, dz * 2.9); scene.add(nm); names.push(nm);
    s.items.forEach(([n, tools], j) => {
      const r = 3.5 + j * .95, off = (j % 2 ? 1 : -1) * .07 * (1 + j * .02), a = A(k) + off, x = Math.sin(a) * r, z = Math.cos(a) * r;
      const g = new T.Group(), body = new T.Mesh(new T.BoxGeometry(1.75, 1.1, .08), std('#ffffff', .5)); body.castShadow = true; g.add(body);
      const front = card(1.73, 1.08, (G, W, H) => { rbox(G, 0, 0, W, H, '#ffffff', 10); G.fillStyle = col; G.fillRect(0, 0, 12, H); text(G, n.length > 20 ? n.slice(0, 19) + '…' : n, 28, H * .38, n.length > 15 ? 30 : 36, '#10191a', 660); text(G, tools.trim().slice(0, 30), 28, H * .7, 20, '#55605e', 500); }, { glow: false }); front.position.z = .045; g.add(front);
      g.position.set(x, 0, z); g.rotation.y = A(k); scene.add(g); tiles.push({ g, k, j, r });
    });
  });
  const w = k => Math.max(0, 1 - Math.abs(c0 - k)); let c0 = 0;
  return (c, t) => {
    c0 = c;
    tiles.forEach(({ g, k, j }) => { const on = w(k + 1), stand = lerp(.25, 1, Math.max(on, 1 - sseg(c, .2, .8))); g.scale.set(1, Math.max(.05, stand), 1); g.position.y = .55 * stand + on * (.2 + Math.sin(t * 1.5 + j) * .05); g.rotation.x = (1 - stand) * -1.3; });
    names.forEach((m, k) => m.material.opacity = Math.max(1 - sseg(c, .3, .7), w(k + 1))); wedges.forEach((m, k) => m.material.color.set(mix('#e6eae6', COL[k], .1 + w(k + 1) * .3)));
    hub.rotation.y = t * .1; face.rotation.z = A(Math.max(0, c - 1));
  };
}
