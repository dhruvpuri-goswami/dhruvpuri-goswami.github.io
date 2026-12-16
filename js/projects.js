/* The projects page: the list scrolls as normal, and the camera turns to the sector of the field being read. */
import { createStage, clamp } from './core.js';

const still = matchMedia('(prefers-reduced-motion: reduce)').matches, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const canvas = $('.stage canvas'), box = $('.stage'), ride = $('.atlas'), fields = $$('.field-sec'), rail = $('.atlas-rail'), marks = $$('.atlas-rail a');

/* 0 is the opening; 2.5 means halfway between the second and third field */
function where() {
  const h = innerHeight, top = box.offsetHeight < h * .8 ? box.offsetHeight : 0; let c = 0; // on phones the scene covers the top of the screen
  for (const f of fields) c += clamp((h - f.getBoundingClientRect().top) / ((h - top) * .9));
  return c;
}
let on = -1;
const ui = c => { rail.classList.toggle('off', ride.getBoundingClientRect().bottom < box.offsetHeight); const n = Math.round(c); if (n === on) return; on = n; marks.forEach((m, i) => i + 1 === n ? m.setAttribute('aria-current', 'true') : m.removeAttribute('aria-current')); };

let c = where(); ui(c); addEventListener('scroll', () => ui(where()), { passive: true });
(async () => {
  let stage, update, centred; const small = () => box.offsetHeight < innerHeight * .8;
  try { const w = await import('./worlds/atlas.js'); stage = await createStage(canvas, w.look); stage.still = still; centred = w.look.keys.map(k => ({ ...k, s: .02 })); update = w.build(stage); stage.warm(); } catch (err) { document.documentElement.classList.add('no3d'); return; }
  (async () => { for (let i = 1; i <= fields.length; i++) { await new Promise(r => setTimeout(r, 90)); stage.fly(i, small() ? centred : undefined); stage.prime(); } })(); // upload each district early, so none stutters when it first appears
  let born = 0;
  const frame = now => {
    const goal = where(); c += (goal - c) * (still ? 1 : .09); if (Math.abs(goal - c) < .0005) c = goal;
    if (ride.getBoundingClientRect().bottom < 0) return;
    if (!born) { born = now; canvas.classList.add('on'); }
    const t = still ? 6 : 2 + (now - born) / 1000, cc = still ? Math.round(c) : c; update(cc, t); stage.fly(cc, small() ? centred : undefined); stage.render(); stage.tick(now);
  };
  if (still) { const draw = () => requestAnimationFrame(frame); draw(); addEventListener('scroll', draw, { passive: true }); addEventListener('resize', draw); } else gsap.ticker.add(() => frame(performance.now()));
})();
