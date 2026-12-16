/* Small helpers shared by the project scenes: painted cards, glowing points, growing lines and labels that face the camera. */
import { T, clamp } from './core.js';
import { paint, text, lit, print, beam } from './kit.js';

export const mono = (g, s, x, y, px, c, w = 560, a = 'left') => { g.font = `${w} ${px}px ui-monospace, "Cascadia Mono", Consolas, monospace`; g.fillStyle = c; g.textAlign = a; g.textBaseline = 'middle'; g.fillText(s, x, y); };
export const rbox = (g, x, y, w, h, c, r = 10) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
export const rline = (g, x, y, w, h, c, lw = 3, r = 10) => { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.roundRect(x, y, w, h, r); g.stroke(); };

/* A flat card in world units, drawn on a canvas. glow: lit by itself (screens), otherwise printed (paper). */
export function card(W, H, draw, { px = 220, glow = true, power = 1, transparent = false, side = T.FrontSide } = {}) {
  const tx = paint(Math.round(W * px), Math.round(H * px), draw), m = glow ? lit(tx, power) : print(tx);
  if (transparent) { m.transparent = true; m.depthWrite = false; } m.side = side;
  const mesh = new T.Mesh(new T.PlaneGeometry(W, H), m); if (transparent) mesh.userData.fade = true; mesh.tx = tx; mesh.redraw = f => tx.redraw(f); return mesh;
}
/* A word or two that always faces the camera */
export function tag(words, { px = 54, fg = '#fff', bg = null, h = .5, weight = 640, pad = 22, font = 'sans' } = {}) {
  const c = document.createElement('canvas').getContext('2d'); c.font = `${weight} ${px}px ${font === 'mono' ? 'ui-monospace, Consolas, monospace' : '"Mona Sans", sans-serif'}`;
  const w = Math.ceil(c.measureText(words).width + pad * 2), hh = Math.round(px * 1.6);
  const tx = paint(w, hh, g => { if (bg) rbox(g, 0, 0, w, hh, bg, hh / 2.4); (font === 'mono' ? mono : text)(g, words, w / 2, hh / 2 + 2, px, fg, weight, 'center'); });
  const s = new T.Sprite(new T.SpriteMaterial({ map: tx, transparent: true, depthWrite: false, toneMapped: false })); s.scale.set(h * w / hh, h, 1); s.userData.fade = true; return s;
}

/* Glowing points, many at once: tiny instanced spheres that bloom. set(i, x, y, z, size, colour, brightness) */
export function cloud(n, { detail = 1 } = {}) {
  const m = new T.MeshBasicMaterial({ color: '#fff', transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false }); m.userData.flat = true;
  const pts = new T.InstancedMesh(new T.IcosahedronGeometry(1, detail), m, n); pts.frustumCulled = false; pts.instanceMatrix.setUsage(T.DynamicDrawUsage);
  const o = new T.Object3D(), col = new T.Color(); for (let i = 0; i < n; i++) pts.setColorAt(i, col.set('#000'));
  return { pts, n,
    set(i, x, y, z, s, c, k = 1) { o.position.set(x, y, z); o.scale.setScalar(Math.max(s * .065, 1e-4)); o.updateMatrix(); pts.setMatrixAt(i, o.matrix); if (c) pts.setColorAt(i, col.set(c).multiplyScalar(k)); },
    done() { pts.instanceMatrix.needsUpdate = true; pts.instanceColor.needsUpdate = true; } };
}

/* A tube along a curve that can be drawn in from its start: grow(0..1) */
export function wire(points, { r = .03, color = '#fff', power = 1.6, seg = 64, material } = {}) {
  const cv = new T.CatmullRomCurve3(points.map(p => new T.Vector3(...p)), false, 'centripetal'), geo = new T.TubeGeometry(cv, seg, r, 6), all = geo.index.count;
  const mesh = new T.Mesh(geo, material || beam(color, power)); mesh.curve = cv;
  mesh.grow = f => { f = clamp(f); mesh.visible = f > .001; geo.setDrawRange(0, Math.ceil(all * f / 36) * 36); };
  return mesh;
}
/* A curve from a to b that bows sideways or upwards, for edges between things */
export const bow = (a, b, up = 0, side = 0) => { const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + up, (a[2] + b[2]) / 2 + side]; return [a, [lerp3(a, m, .5)[0], a[1] + (m[1] - a[1]) * .7, lerp3(a, m, .5)[2]], m, [lerp3(m, b, .5)[0], b[1] + (m[1] - b[1]) * .7, lerp3(m, b, .5)[2]], b]; };
const lerp3 = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

/* An instanced set of one shape with per-instance colour */
export function many(geo, material, n) {
  const m = new T.InstancedMesh(geo, material, n); m.instanceMatrix.setUsage(T.DynamicDrawUsage); m.frustumCulled = false; m.castShadow = m.receiveShadow = !material.userData.flat;
  const o = new T.Object3D(), c = new T.Color();
  m.put = (i, x, y, z, sx = 1, sy = sx, sz = sx, ry = 0, rx = 0, rz = 0) => { o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.rotation.set(rx, ry, rz); o.updateMatrix(); m.setMatrixAt(i, o.matrix); };
  m.tint = (i, col, k = 1) => { m.setColorAt(i, c.set(col).multiplyScalar(k)); };
  m.done = () => { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; };
  for (let i = 0; i < n; i++) m.tint(i, '#ffffff');
  return m;
}
export const std = (color, roughness = .5, metalness = 0, more = {}) => new T.MeshStandardMaterial({ color, roughness, metalness, ...more });
export const glass = (color = '#9fd4ff', opacity = .14) => { const m = new T.MeshPhysicalMaterial({ color, roughness: .08, metalness: 0, transparent: true, opacity, envMapIntensity: 1.4, side: T.DoubleSide }); m.depthWrite = false; m.userData.flat = true; return m; };
export const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
export const mix = (a, b, t) => { const A = new T.Color(a), B = new T.Color(b); return '#' + A.lerp(B, clamp(t)).getHexString(); };
