/* Modelling kit: describe an object as parts, then bake it into a few fast meshes. */
import * as T from './vendor/three.min.js';
import { random } from './core.js';

const D = Math.PI / 180, UP = new T.Vector3(0, 1, 0), cache = new Map();
const keep = (k, make) => { if (!cache.has(k)) cache.set(k, make()); return cache.get(k); };
const at = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx * D, ry * D, rz * D, 'YXZ')), new T.Vector3(sx, sy, sz));

export class M {
  parts = [];
  put(geo, mat, matrix) { this.parts.push({ geo, mat, matrix }); return this; }
  /* Upright shapes sit on y. Angles are in degrees. */
  box(mat, w, h, d, x = 0, y = 0, z = 0, { r = .012, rx = 0, ry = 0, rz = 0 } = {}) {
    r = Math.min(r, w / 2.01, h / 2.01, d / 2.01);
    const s = r > .05 ? 3 : 1, g = keep(`b${w},${h},${d},${r}`, () => r ? new T.RoundedBoxGeometry(w, h, d, s, r) : new T.BoxGeometry(w, h, d));
    return this.put(g, mat, at(x, y + h / 2, z, rx, ry, rz));
  }
  cyl(mat, r, h, x = 0, y = 0, z = 0, { r2 = r, axis = 'y', seg = 20, rx = 0, ry = 0, rz = 0 } = {}) {
    const g = keep(`c${r},${r2},${h},${seg}`, () => new T.CylinderGeometry(r2, r, h, seg));
    return axis === 'y' ? this.put(g, mat, at(x, y + h / 2, z, rx, ry, rz)) : this.put(g, mat, at(x, y, z, axis === 'z' ? 90 : 0, ry, axis === 'x' ? 90 : 0));
  }
  ball(mat, r, x, y, z, sx = 1, sy = sx, sz = sx, rot = [0, 0, 0], seg = 16) { return this.put(keep(`s${r},${seg}`, () => new T.SphereGeometry(r, seg, Math.round(seg * .7))), mat, at(x, y, z, ...rot, sx, sy, sz)); }
  ring(mat, R, r, x, y, z, rx = 0, ry = 0) { return this.put(keep(`t${R},${r}`, () => new T.TorusGeometry(R, r, 8, 32)), mat, at(x, y, z, rx, ry, 0)); }
  rod(mat, a, b, r = .02, seg = 8) {
    const A = new T.Vector3(...a), v = new T.Vector3(...b).sub(A), h = v.length();
    return this.put(keep(`r${seg}`, () => new T.CylinderGeometry(1, 1, 1, seg)), mat, new T.Matrix4().compose(A.addScaledVector(v, .5), new T.Quaternion().setFromUnitVectors(UP, v.normalize()), new T.Vector3(r, h, r)));
  }
  limb(mat, a, b, r) { // rounded at both ends
    const A = new T.Vector3(...a), v = new T.Vector3(...b).sub(A), h = v.length();
    return this.put(keep(`l${r},${h.toFixed(3)}`, () => new T.CapsuleGeometry(r, h, 4, 12)), mat, new T.Matrix4().compose(A.addScaledVector(v, .5), new T.Quaternion().setFromUnitVectors(UP, v.normalize()), new T.Vector3(1, 1, 1)));
  }
  path(mat, pts, r = .02, seg = 40, round = 8) { return this.put(new T.TubeGeometry(curve(pts), seg, r, round), mat, new T.Matrix4()); }
  plate(mat, pts, depth, x = 0, y = 0, z = 0, { rx = 0, ry = 0, rz = 0, bevel = .012, holes = [] } = {}) { // a 2D outline given thickness
    const s = new T.Shape(pts.map(p => new T.Vector2(...p))); s.holes = holes.map(h => new T.Shape(h.map(p => new T.Vector2(...p))));
    const g = new T.ExtrudeGeometry(s, { depth: depth - bevel * 2, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 1 }); g.translate(0, 0, -depth / 2 + bevel);
    return this.put(g, mat, at(x, y, z, rx, ry, rz));
  }
  lathe(mat, pts, x = 0, y = 0, z = 0, seg = 32) { return this.put(new T.LatheGeometry(pts.map(p => new T.Vector2(...p)), seg), mat, at(x, y, z)); }
  card(mat, w, h, x, y, z, { rx = 0, ry = 0, rz = 0 } = {}) { return this.put(keep(`p${w},${h}`, () => new T.PlaneGeometry(w, h)), mat, at(x, y, z, rx, ry, rz)); }
  add(m, x = 0, y = 0, z = 0, ry = 0, s = 1, rx = 0, rz = 0) { const t = at(x, y, z, rx, ry, rz, s); for (const p of m.parts) this.parts.push({ ...p, matrix: t.clone().multiply(p.matrix) }); return this; }

  #merged() {
    const by = new Map(); for (const p of this.parts) by.has(p.mat) ? by.get(p.mat).push(p) : by.set(p.mat, [p]);
    return [...by].map(([mat, ps]) => {
      let nv = 0, ni = 0; for (const { geo } of ps) { nv += geo.attributes.position.count; ni += geo.index ? geo.index.count : geo.attributes.position.count; }
      const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), V = new Float32Array(nv * 2), I = new Uint32Array(ni), v = new T.Vector3(), nm = new T.Matrix4(); let o = 0, q = 0;
      for (const { geo, matrix } of ps) {
        const p = geo.attributes.position, n = geo.attributes.normal, u = geo.attributes.uv, c = p.count; nm.copy(matrix).invert().transpose();
        for (let i = 0; i < c; i++) {
          v.fromBufferAttribute(p, i).applyMatrix4(matrix).toArray(P, (o + i) * 3);
          v.fromBufferAttribute(n, i).transformDirection(nm).toArray(N, (o + i) * 3); if (u) { V[(o + i) * 2] = u.getX(i); V[(o + i) * 2 + 1] = u.getY(i); }
        }
        if (geo.index) for (let i = 0; i < geo.index.count; i++) I[q++] = geo.index.getX(i) + o; else for (let i = 0; i < c; i++) I[q++] = i + o;
        o += c;
      }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute('uv', new T.BufferAttribute(V, 2)); g.setIndex(new T.BufferAttribute(I, 1));
      return [g, mat];
    });
  }
  static dress(o, mat) { const flat = mat.userData.flat; o.castShadow = !flat; o.receiveShadow = !flat || !!mat.userData.ground; return o; }
  /* One object, few draw calls */
  mesh(x = 0, y = 0, z = 0, ry = 0, s = 1) { const g = new T.Group(); for (const [geo, mat] of this.#merged()) g.add(M.dress(new T.Mesh(geo, mat), mat)); g.position.set(x, y, z); g.rotation.y = ry * D; g.scale.setScalar(s); return g; }
  /* Many copies. spots: [x, y, z, turn, scale]. set() moves one. */
  stamp(spots) {
    const g = new T.Group(), list = this.#merged().map(([geo, mat]) => { const i = new T.InstancedMesh(geo, mat, spots.length); i.frustumCulled = false; i.instanceMatrix.setUsage(T.DynamicDrawUsage); g.add(M.dress(i, mat)); return i; });
    const e = new T.Euler(0, 0, 0, 'YXZ'), q = new T.Quaternion(), p = new T.Vector3(), s = new T.Vector3(), m = new T.Matrix4();
    g.set = (i, x, y, z, ry = 0, k = 1, rx = 0, rz = 0) => { m.compose(p.set(x, y, z), q.setFromEuler(e.set(rx * D, ry * D, rz * D)), s.setScalar(k)); for (const l of list) l.setMatrixAt(i, m); };
    g.done = () => list.forEach(l => l.instanceMatrix.needsUpdate = true);
    spots.forEach((a, i) => g.set(i, ...a)); g.done(); return g;
  }
}
export const curve = pts => new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p)), false, 'centripetal');

/* ---------- painted surfaces ---------- */
export function paint(w, h, draw, { rep } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(...rep); } t.redraw = f => { f(g, w, h); t.needsUpdate = true; }; return t;
}
export const speckle = (g, w, h, n, colors, size = 2, seed = 7) => { const R = random(seed); for (let i = 0; i < n; i++) { g.fillStyle = colors[R() * colors.length | 0]; g.globalAlpha = .12 + R() * .3; const s = R() * size + .5; g.fillRect(R() * w, R() * h, s, s); } g.globalAlpha = 1; };
export const text = (g, s, x, y, px, color, weight = 600, align = 'left') => { g.font = `${weight} ${px}px "Mona Sans", sans-serif`; g.fillStyle = color; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(s, x, y); };
const std = (color, roughness = .6, metalness = 0, more = {}) => new T.MeshStandardMaterial({ color, roughness, metalness, ...more });
export const lit = (map, power = 1) => { const m = new T.MeshStandardMaterial({ color: '#000', emissive: '#fff', emissiveMap: map, emissiveIntensity: power, roughness: .35, envMapIntensity: .4 }); m.userData.flat = true; return m; };
export const print = (map, more = {}) => { const m = std('#fff', .75, 0, { map, ...more }); m.userData.flat = true; m.polygonOffset = true; m.polygonOffsetFactor = -2; m.polygonOffsetUnits = -2; return m; };
export const beam = (color, power = 2.4) => { const m = new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(power) }); m.userData.flat = true; return m; };
/* A printed sign. Pass null as ground for text alone. */
export const sign = (words, { w = 512, h = 128, fg = '#fff', bg = null, px = 72, weight = 650, align = 'center' } = {}) => print(paint(w, h, g => { if (bg) { g.fillStyle = bg; g.fillRect(0, 0, w, h); } [].concat(words).forEach((s, i, a) => text(g, s, align === 'center' ? w / 2 : px * .3, h / 2 + (i - (a.length - 1) / 2) * px * 1.12, px, fg, weight, align)); }), bg ? {} : { transparent: true, depthWrite: false });

/* One shared set of materials keeps everything in the same world. */
const make = {
  white: () => std('#f3f4f1', .5), cream: () => std('#e6e1d3', .6), grey: () => std('#b9bfbd', .6), mid: () => std('#7f8886', .6), dark: () => std('#262c2d', .55), black: () => std('#121617', .5), panel: () => std('#1a2022', .42, .25),
  steel: () => std('#ccd1d2', .34, .5), iron: () => std('#66706f', .45, .45), chrome: () => std('#e6eaeb', .16, .7), brass: () => std('#c9973f', .3, .6), bronze: () => std('#b9703a', .36, .45), silver: () => std('#dfe5e7', .22, .45), gold: () => std('#f4b427', .24, .5), dull: () => std('#4a403a', .9, .1),
  orange: () => std('#f2480c', .42), aqua: () => std('#1fb5ad', .42), yellow: () => std('#f2b61c', .45), red: () => std('#d2382b', .45), green: () => std('#2f8f5b', .5), blue: () => std('#27608f', .5), navy: () => std('#1c3346', .55), teal: () => std('#1d5a5c', .55),
  rubber: () => std('#17191a', .85), skinA: () => std('#8f5a3c', .7), skinB: () => std('#b67a52', .7), skinC: () => std('#6d412a', .7), hair: () => std('#17120f', .8), denim: () => std('#33465c', .85), khaki: () => std('#a58d66', .85), slate: () => std('#3b4548', .85), shirt: () => std('#e9ebe8', .8), maroon: () => std('#7e2f35', .8), mustard: () => std('#c7912f', .8), hivis: () => std('#ff7a1a', .7), sari: () => std('#b03a55', .75), leaf: () => std('#56755a', .9), leaf2: () => std('#72906a', .9), lawn: () => std('#a3b18d', 1), bark: () => std('#6a5240', .95),
  glass: () => { const m = new T.MeshPhysicalMaterial({ color: '#cfe0e0', roughness: .06, metalness: 0, transparent: true, opacity: .22, envMapIntensity: 1.6 }); m.userData.flat = true; m.depthWrite = false; return m; },
  window: () => std('#31474d', .12, .55, { envMapIntensity: 1.5 }),
  wood: () => std('#fff', .6, 0, { map: paint(512, 512, (g, w, h) => { g.fillStyle = '#c79a66'; g.fillRect(0, 0, w, h); const R = random(5); for (let i = 0; i < 150; i++) { g.strokeStyle = R() > .5 ? '#a97b48' : '#d8b07e'; g.globalAlpha = .25; g.lineWidth = R() * 4; g.beginPath(); const y = R() * h; g.moveTo(0, y); g.bezierCurveTo(w * .3, y + R() * 18 - 9, w * .6, y + R() * 18 - 9, w, y); g.stroke(); } g.globalAlpha = 1; }) }),
  card: () => std('#fff', .85, 0, { map: paint(256, 256, (g, w, h) => { g.fillStyle = '#c9a072'; g.fillRect(0, 0, w, h); speckle(g, w, h, 1400, ['#a98256', '#dcb98e'], 3); }) }),
  concrete: () => std('#fff', .92, 0, { map: paint(512, 512, (g, w, h) => { g.fillStyle = '#d3d5d0'; g.fillRect(0, 0, w, h); speckle(g, w, h, 9000, ['#b4b7b1', '#e8eae6', '#9fa39d'], 3); }, { rep: [2, 2] }) }),
  asphalt: () => std('#fff', .95, 0, { map: paint(512, 512, (g, w, h) => { g.fillStyle = '#43494a'; g.fillRect(0, 0, w, h); speckle(g, w, h, 12000, ['#2f3435', '#5c6364', '#6d7475'], 2.5); }, { rep: [3, 3] }) }),
  soil: () => std('#fff', 1, 0, { map: paint(512, 512, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#8a6a4c'); q.addColorStop(1, '#6b4f38'); g.fillStyle = q; g.fillRect(0, 0, w, h); speckle(g, w, h, 7000, ['#4c3727', '#a98a68', '#c2a887'], 6); }) }),
  jute: () => std('#fff', .95, 0, { map: paint(256, 256, (g, w, h) => { g.fillStyle = '#cdb184'; g.fillRect(0, 0, w, h); g.globalAlpha = .28; for (let i = 0; i < 256; i += 4) { g.fillStyle = i % 8 ? '#a88a5c' : '#e6cfa6'; g.fillRect(i, 0, 2, h); g.fillRect(0, i, w, 2); } g.globalAlpha = 1; }, { rep: [2, 2] }) }),
  brick: () => std('#fff', .9, 0, { map: paint(512, 512, (g, w, h) => { g.fillStyle = '#b9aa98'; g.fillRect(0, 0, w, h); const R = random(3); for (let y = 0, r = 0; y < h; y += 32, r++) for (let x = -64 + (r % 2) * 32; x < w; x += 64) { g.fillStyle = ['#a2553f', '#95493a', '#ad6148', '#8d4434'][R() * 4 | 0]; g.fillRect(x + 2, y + 2, 60, 28); } speckle(g, w, h, 4000, ['#6f3427', '#c98a70'], 3); }, { rep: [4, 4] }) }),
  led: () => beam('#3cf0a0', 1.8), amber: () => beam('#ff8a2a', 2), hot: () => beam('#ff5a1f', 1.5), lamp: () => beam('#fff0d8', 1.5), alarm: () => beam('#ff3322', 1.5)
};
export const mat = new Proxy({}, { get: (o, k) => o[k] || (o[k] = make[k]()) });
