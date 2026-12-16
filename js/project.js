/* Scroll journeys (home and project pages): the scroll position drives the camera and the world, chapter by chapter. */
import { createStage, clamp, seg } from './core.js';

const still = matchMedia('(prefers-reduced-motion: reduce)').matches, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const canvas = $('.stage canvas'), ride = $('.ride'), chapters = $$('.chapter'), inner = chapters.map(c => c.firstElementChild), rail = $('.rail'), dots = $$('.rail a');

/* 2.5 means halfway between chapter 2 and chapter 3 */
function where() {
  const h = innerHeight; let c = 0;
  for (let i = 1; i < chapters.length; i++) { const top = chapters[i].getBoundingClientRect().top; c += clamp((h * 1.12 - top) / (h * 1.12)); }
  return c;
}
let current = -1;
function ui(c) {
  const end = ride.getBoundingClientRect().bottom; rail.classList.toggle('off', end < innerHeight * .9);
  const n = Math.round(c); if (n !== current) { current = n; dots.forEach((d, i) => i === n ? d.setAttribute('aria-current', 'true') : d.removeAttribute('aria-current')); }
  dots.forEach((d, i) => d.style.setProperty('--p', clamp(c - i + 1).toFixed(3)));
  if (!still) inner.forEach((el, i) => { const gone = i < inner.length - 1 ? seg(c, i + .1, i + .36) : 0; el.style.opacity = 1 - gone; el.style.transform = gone ? `translateY(${-gone * 50}px)` : ''; el.style.visibility = gone >= 1 ? 'hidden' : ''; });
}
/* Rail links land where the chapter is settled, not at its first pixel */
dots.forEach((d, i) => d.addEventListener('click', e => { e.preventDefault(); scrollTo({ top: chapters[i].offsetTop + ride.offsetTop + (i ? innerHeight * .3 : 0), behavior: still ? 'auto' : 'smooth' }); history.replaceState(null, '', `#c${i}`); }));

let c = where(); ui(c);
(async () => {
  // On the home page the journey is further down, so let the opening finish first
  if (ride.dataset.later !== undefined && ride.getBoundingClientRect().top > innerHeight) await new Promise(go => { const io = new IntersectionObserver(e => e[0].isIntersecting && go(), { rootMargin: '200%' }); io.observe(ride); setTimeout(go, 2600); });
  let stage, update;
  try {
    const w = await import(`./worlds/${ride.dataset.world}.js`);
    stage = await createStage(canvas, w.look); update = w.build(stage); stage.warm();
    (async () => { for (let i = ride.dataset.later === undefined ? 1 : 0; i < chapters.length; i++) { await new Promise(r => setTimeout(r, 90)); update(i, 2); stage.fly(i); stage.prime(); } })();
  } catch (err) { document.documentElement.classList.add('no3d'); addEventListener('scroll', () => ui(where()), { passive: true }); return; }
  let born = 0;
  const frame = now => {
    const goal = where(); c += (goal - c) * (still ? 1 : .13); if (Math.abs(goal - c) < .0005) c = goal; ui(c);
    const box = ride.getBoundingClientRect(); if (box.bottom < 0 || box.top > innerHeight) return;
    if (!born) { born = now; canvas.classList.add('on'); }
    const t = still ? 6 : 2 + (now - born) / 1000, cc = still ? Math.round(c) : c;
    update(cc, t); stage.fly(cc); stage.render(); stage.tick(now);
  };
  if (still) { const draw = () => requestAnimationFrame(frame); draw(); addEventListener('scroll', draw, { passive: true }); addEventListener('resize', draw); } else gsap.ticker.add(() => frame(performance.now()));
})();
