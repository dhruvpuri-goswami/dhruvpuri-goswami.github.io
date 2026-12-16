/* The 3D stage: renderer, daylight, camera moves and quality control. */
import * as T from './vendor/three.min.js';
export { T };

export const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
export const seg = (v, a, b) => clamp((v - a) / (b - a));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = t => t * t * (3 - 2 * t);
export const sseg = (v, a, b) => smooth(seg(v, a, b));
export function random(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

/* Chapter position with a rest at each stop: the camera settles while the text is read. */
export function held(c, hold = .27) { const i = Math.floor(c), f = c - i; return i + smooth(seg(f, hold, 1 - hold)); }

/* The colour to feed the renderer so that, after tone mapping, the screen shows exactly this one. */
function neutral([r, g, b]) {
  const x = Math.min(r, g, b), o = x < .08 ? x - 6.25 * x * x : .04; r -= o; g -= o; b -= o;
  const peak = Math.max(r, g, b); if (peak < .76) return [r, g, b];
  const d = .24, np = 1 - d * d / (peak + d - .76), k = np / peak, w = 1 - 1 / (.15 * (peak - np) + 1);
  return [r, g, b].map(v => v * k * (1 - w) + np * w);
}
export function exact(hex) {
  const c = new T.Color(hex), want = [c.r, c.g, c.b].map(v => Math.min(v, .985)); const m = Math.min(...want), o = m < .04 ? Math.sqrt(m / 6.25) - m : .04; let v = want.map(x => x + o); if (Math.max(...want) < .74) return new T.Color(...v);
  for (let i = 0; i < 90; i++) { const out = neutral(v); v = v.map((x, j) => Math.max(1e-5, x * want[j] / Math.max(1e-5, out[j]))); }
  return new T.Color(...v);
}

/*
 * look: { bg, fog:[near,far], keys:[{ p, l, s, v, m }], sun, sunPower, sunAt, hemi, env, floor, shadow, bloom, ao }
 * key:  p camera, l look-at, s sideways shift (wide), v upward shift (tall), m extra distance (tall)
 */
export async function createStage(canvas, look) {
  await Promise.all(['600 72px "Mona Sans"', '400 40px "Mona Sans"'].map(f => document.fonts.load(f)));
  const renderer = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!window.__capture });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap;
  renderer.toneMapping = T.NeutralToneMapping; renderer.toneMappingExposure = 1;

  const scene = new T.Scene(), bg = exact(look.bg); scene.background = bg; scene.fog = new T.Fog(bg.clone(), ...look.fog);
  const pm = new T.PMREMGenerator(renderer); scene.environment = pm.fromScene(new T.RoomEnvironment(), .03).texture; scene.environmentIntensity = look.env ?? .46;
  const camera = new T.PerspectiveCamera(look.fov || 30, 1, .3, 500);
  scene.add(new T.HemisphereLight(look.sky || '#ffffff', look.ground || '#cfd2cc', look.hemi ?? .72));
  const sun = new T.DirectionalLight(look.sun || '#fff3e2', look.sunPower ?? 3.1), at = new T.Vector3(...(look.sunAt || [-14, 26, 16])), r = look.shadowSize || 22;
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0004; sun.shadow.normalBias = .03; sun.shadow.radius = 2.5;
  Object.assign(sun.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 1, far: 110 }); scene.add(sun, sun.target);
  if (look.floor !== false) {
    const f = new T.Mesh(new T.PlaneGeometry(900, 900), new T.ShadowMaterial({ opacity: look.shadow ?? .42, color: look.shadowColor || '#14211f' }));
    f.rotation.x = -Math.PI / 2; f.receiveShadow = true; scene.add(f);
  }

  const composer = new T.EffectComposer(renderer, new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: 4 }));
  composer.addPass(new T.RenderPass(scene, camera));
  let ao = null;
  if (look.ao !== false) {
    ao = new T.GTAOPass(scene, camera, 4, 4); ao.updateGtaoMaterial({ radius: .55, distanceExponent: 1.4, thickness: 1.2, scale: 1.15, samples: 12 }); ao.updatePdMaterial({ radius: 5, samples: 10 }); ao.blendIntensity = .85;
    composer.addPass(ao);
  }
  const bloom = look.bloom ? new T.UnrealBloomPass(new T.Vector2(4, 4), look.bloom, .5, 1.1) : null; if (bloom) composer.addPass(bloom);
  composer.addPass(new T.OutputPass());

  const stage = { T, scene, camera, renderer, sun, look, pointer: { x: 0, y: 0 }, aim: { x: 0, y: 0 }, W: 0, H: 0, wide: true, sets: [] };
  let cap = Math.min(devicePixelRatio || 1, 1.6);
  function size() {
    const W = canvas.clientWidth, H = canvas.clientHeight; if (!W || !H) return;
    stage.W = W; stage.H = H; stage.wide = W / H > 1;
    renderer.setPixelRatio(cap); renderer.setSize(W, H, false); composer.setPixelRatio(cap); composer.setSize(W, H);
    camera.aspect = W / H; camera.updateProjectionMatrix();
  }
  /* Slide the subject clear of the text: right on wide screens, up on tall ones. */
  const shift = (x, y) => { const { W, H } = stage; if (!W) return; if (stage.wide) camera.setViewOffset(W, H, -W * x, 0, W, H); else camera.setViewOffset(W, H, 0, H * y, W, H); camera.updateProjectionMatrix(); };

  const A = new T.Vector3(), B = new T.Vector3(), L = new T.Vector3(), U = new T.Vector3(0, 1, 0);
  stage.fly = (c, keys = look.keys) => {
    const top = keys.length - 1, h = held(clamp(c, 0, top)), i = Math.min(Math.floor(h), Math.max(0, top - 1)), f = h - i, a = keys[i], b = keys[Math.min(i + 1, top)];
    A.fromArray(a.p).lerp(B.fromArray(b.p), f); L.fromArray(a.l).lerp(B.fromArray(b.l), f);
    if (a.lift) A.y += Math.sin(f * Math.PI) * a.lift; // rise over things on the way to the next stop
    shift(lerp(a.s ?? .2, b.s ?? .2, f), lerp(a.v ?? .17, b.v ?? .17, f));
    const k = stage.wide ? Math.max(1, 1.5 / (stage.W / stage.H)) : lerp(a.m || 1.9, b.m || 1.9, f);
    A.sub(L).multiplyScalar(k).applyAxisAngle(U, (h - c) * .55).add(L); // keeps drifting while it rests
    scene.fog.near = look.fog[0] * k; scene.fog.far = look.fog[1] * k;
    stage.aim.x += (stage.pointer.x - stage.aim.x) * .05; stage.aim.y += (stage.pointer.y - stage.aim.y) * .05;
    const d = A.distanceTo(L) * .045; camera.position.set(A.x + stage.aim.x * d, Math.max(.4, A.y - stage.aim.y * d * .5), A.z); camera.lookAt(L);
    const q = r / 512; sun.target.position.set(Math.round(L.x / q) * q, 0, Math.round(L.z / q) * q); sun.position.copy(sun.target.position).add(at); // daylight travels along
    for (const s of stage.sets) s.g.visible = (c > s.a && c < s.b) || !!(s.also && c > s.also[0] && c < s.also[1]);
  };
  /* Only draw what this part of the journey can see. */
  stage.during = (a, b, ...objs) => { const g = new T.Group(); g.add(...objs); scene.add(g); stage.sets.push({ g, a, b }); return g; };
  /* Anything faded right out is hidden before drawing, so it leaves no trace in the shading passes */
  const fades = []; scene.traverse(o => o.userData.fade && fades.push(o)); let counted = scene.children.length;
  stage.render = () => { if (scene.children.length !== counted) { counted = scene.children.length; fades.length = 0; scene.traverse(o => o.userData.fade && fades.push(o)); } for (const o of fades) o.visible = o.material.opacity > .01 && o.userData.on !== false; composer.render(); };

  /* Trade effects, then pixels, for smoothness on slower machines. */
  let acc = 0, n = 0, prev = 0;
  stage.tick = now => {
    const dt = now - prev; prev = now; if (dt > 140 || window.__capture) return;
    acc += dt; if (++n < 45) return; const avg = acc / n; acc = n = 0;
    if (avg < 21) return;
    if (ao && ao.enabled) ao.enabled = false; else if (cap > .75) { cap = Math.max(.75, cap * .82); size(); }
  };
  // Draw one chapter into a 4 px target: uploads its textures and shaders early, so it does not stutter when it first appears
  const tiny = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType });
  stage.prime = () => { renderer.setRenderTarget(tiny); renderer.render(scene, camera); renderer.setRenderTarget(null); };
  stage.warm = () => { const v = stage.sets.map(s => s.g.visible); stage.sets.forEach(s => s.g.visible = true); renderer.compile(scene, camera); stage.sets.forEach((s, i) => s.g.visible = v[i]); };
  new ResizeObserver(size).observe(canvas); size();
  if (matchMedia('(hover: hover) and (pointer: fine)').matches)
    addEventListener('pointermove', e => { stage.pointer.x = e.clientX / innerWidth * 2 - 1; stage.pointer.y = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  return stage;
}
