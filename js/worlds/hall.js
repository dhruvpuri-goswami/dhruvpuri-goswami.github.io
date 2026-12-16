/* Opening and closing scene: an aisle in a data hall at night, and the cable that goes home at the end. */
import * as P from '../models.js';
import { T, lerp, sseg, random } from '../core.js';
const { M, mat, beam, paint } = P;

export const look = {
  bg: '#06090a', fog: [9, 40], fov: 36, floor: false, ao: false, bloom: .55, hemi: .9, sky: '#9fc4cc', ground: '#0a0d0e', env: .5, sun: '#cfe6ea', sunPower: .5, sunAt: [-6, 20, 8], shadowSize: 12,
  keys: [{ p: [.75, 1.45, 8.5], l: [-.1, 1.5, -8], s: .17, v: .12, m: 1 }, { p: [1.15, 1.5, -2.0], l: [1.73, 1.36, -3.36], s: .2, v: .1, m: 1.25 }]
};
export function build(stage) {
  const { scene } = stage, world = new T.Group(), Z = [], R = random(8); scene.add(world);
  const spots = [[], [], []]; for (let i = 0; i < 34; i++) for (const s of [-1, 1]) { if (s === 1 && (i === 15 || i === 16)) continue; spots[(i * 7 + (s > 0 ? 2 : 0)) % 3].push([s * 2.1, 0, 5.8 - i * .61, -s * 90]); }
  spots.forEach((l, k) => world.add(P.rack(k, 4.2).stamp(l)));
  // Overhead: lights, trays and the orange cable dropping to each side
  const top = new M(); for (let z = 5; z > -16; z -= 2.6) top.box(mat.lamp, .12, .03, 1.5, 0, 3.02, z).box(mat.dark, .2, .06, 1.6, 0, 3.05, z);
  for (const x of [-1.25, 1.25]) { top.box(mat.iron, .025, .09, 24, x - .25, 2.6, -5).box(mat.iron, .025, .09, 24, x + .25, 2.6, -5); for (let z = 6.5; z > -16; z -= .4) top.box(mat.iron, .5, .02, .035, x, 2.63, z, { r: 0 }); for (let z = 6; z > -16; z -= 1.8) top.rod(mat.iron, [x, 2.62, z], [x, 3.4, z], .012); for (let k = 0; k < 5; k++) top.path([mat.orange, mat.aqua, mat.yellow, mat.orange, mat.black][k], [[x - .17 + k * .08, 2.67, 7], [x - .15 + k * .08, 2.68, 0], [x - .19 + k * .08, 2.66, -8], [x - .17 + k * .08, 2.67, -17]], .022, 60, 6); }
  for (let i = 0; i < 14; i++) for (const s of [-1, 1]) if (R() > .35) { const z = 5.2 - i * 1.4; top.path(mat.orange, [[s * 1.4, 2.66, z], [s * 1.55, 2.6, z + .08], [s * 1.66, 2.3, z + .1], [s * 1.9, 2.16, z + .1]], .016, 14, 6); }
  for (const s of [-1, 1]) top.box(beam('#ff6a24', 1.5), .035, .02, 23, s * 1.5, 2.585, -5.5, { r: 0 });
  world.add(top.mesh());
  const tech = P.person('tablet', { top: 'shirt', legs: 'navy', skin: 'skinB' }).mesh(-.55, 0, -5.2, 24); world.add(tech);

  // A patch panel with one free port, and the connector that is looking for it
  const px = 2.1, pz = -3.35, panel = new M(); panel.box(mat.panel, 1.0, 2.2, 1.18, px + .12, 0, pz - .31).box(mat.dark, .02, 2.1, 1.12, px - .39, .05, pz - .31);
  const ports = []; for (let r = 0; r < 9; r++) for (let c = 0; c < 10; c++) { const y = .74 + r * .135, z = pz - .78 + c * .104; panel.box(mat.black, .03, .07, .075, px - .405, y, z, { r: .008 }).box(mat.iron, .012, .085, .09, px - .398, y - .008, z, { r: .006 }); ports.push([px - .43, y + .035, z]); }
  const free = [px - .43, 1.315, pz + .156 - .104], used = ports.filter(p => Math.hypot(p[1] - free[1], p[2] - free[2]) > .15 && R() > .45);
  for (const [x, y, z] of used) { const c = [mat.orange, mat.aqua, mat.yellow, mat.aqua][R() * 4 | 0], s = R() * .1; panel.box(c, .085, .045, .05, x - .03, y - .022, z, { r: .008 }).path(c, [[x - .07, y, z], [x - .16, y - .02, z], [x - .19 - s, y - .2, z + .03], [x - .16, y - .62, z + .1 * (R() - .5)], [x - .12, .1, z + .2 * (R() - .5)]], .0085, 26, 6); }
  world.add(panel.mesh());
  const lights = new M().box(beam('#ffffff', 1), .008, .012, .03, 0, 0, 0, { r: 0 }).stamp(ports.map(p => [p[0] + .014, p[1] + .048, p[2]])); world.add(lights); const li = lights.children[0], G = new T.Color('#2ee08f').multiplyScalar(1.6), O = new T.Color('#ff6a1f').multiplyScalar(1.6), N = new T.Color('#20302c'); ports.forEach((p, i) => li.setColorAt(i, used.includes(p) ? G : N));
  const fi = ports.findIndex(p => Math.hypot(p[1] - free[1], p[2] - free[2]) < .03), f = ports[fi] || free;
  const plug = new M().box(mat.orange, .1, .05, .056, -.07, -.025, 0, { r: .01 }).box(mat.white, .05, .036, .04, .0, -.018, 0, { r: .004 }).box(mat.orange, .05, .012, .02, -.05, .024, 0, { r: .004 }).cyl(mat.dark, .014, .07, -.15, 0, 0, { axis: 'x' }).path(mat.orange, [[-.18, 0, 0], [-.34, -.01, .02], [-.6, -.2, .16], [-.8, -.7, .42], [-.95, -1.2, .9], [-1.1, -1.3, 2.2]], .0115, 50, 10).mesh();

  // Polished floor: the hall again, upside down, under dark glass
  const twin = world.clone(); twin.scale.y = -1; scene.add(twin);
  const tiles = paint(512, 512, (g, w) => { g.fillStyle = '#0a0f10'; g.fillRect(0, 0, w, w); g.strokeStyle = '#1b2528'; g.lineWidth = 5; g.strokeRect(0, 0, w, w); }, { rep: [40, 40] });
  scene.add(plug);
  const floor = new T.Mesh(new T.PlaneGeometry(24, 24), new T.MeshStandardMaterial({ map: tiles, transparent: true, opacity: .84, roughness: .5, metalness: .2 })); floor.rotation.x = -Math.PI / 2; floor.position.z = -6; scene.add(floor);
  const a = new T.PointLight('#bfe4ea', 30, 11); a.position.set(0, 2.8, 2); const b = new T.PointLight('#ffb98a', 5, 5); b.position.set(.7, 2.1, -2.3); const c = new T.PointLight('#bfe4ea', 30, 11); c.position.set(0, 2.8, -7); scene.add(a, b, c);
  const run = new M().box(beam('#ffb07a', 2.4), .05, .03, .7, 0, 0, 0, { r: .014 }).stamp(Array.from({ length: 8 }, () => [0, 0, 0])); scene.add(run);

  return (k, t) => {
    for (let i = 0; i < 8; i++) run.set(i, i % 2 ? 1.1 : -1.4, 2.69, 7 - ((t * (1.6 + i % 3 * .7) + i * 3.1) % 23)); run.done();
    tech.position.z = -5.2 - Math.min(t, 8) * .02;
    plug.visible = k > .2; const inn = sseg(k, .5, .93); plug.position.set(f[0] - lerp(.42, .012, inn), f[1] + lerp(-.1, 0, inn) + Math.sin(t * 1.3) * .006 * (1 - inn), f[2] + lerp(.12, 0, inn));
    li.setColorAt(fi, inn > .97 ? G : Math.sin(t * 5) > 0 ? O : N); ports.forEach((p, i) => { if (i % 7 === 3 && used.includes(p)) li.setColorAt(i, Math.sin(t * 9 + i * 5) > -.3 ? G : N); }); li.instanceColor.needsUpdate = true;
  };
}
