/* Home page: the data hall behind the opening and the contact section, plus the reading effects between them. */
import { createStage, clamp, sseg } from './core.js';

const still = matchMedia('(prefers-reduced-motion: reduce)').matches, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const canvas = $('.hall canvas'), hero = $('.hero'), contact = $('.contact');

if (!still) {
  gsap.from('.hero h1 .ln > span', { yPercent: 108, duration: 1.5, ease: 'expo.out', stagger: .12, delay: .25 });
  gsap.from('.hero .lead, .hero .cta, .trust li', { y: 30, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: .08, delay: .7 });
  gsap.to('.hero-in', { y: -90, opacity: 0, ease: 'none', scrollTrigger: { trigger: hero, start: '12% top', end: '70% top', scrub: true } });
  // The statement darkens word by word, at reading pace
  const say = $('.say'), words = say.textContent.trim().split(/\s+/); say.setAttribute('aria-label', say.textContent.trim()); say.setAttribute('role', 'text'); say.innerHTML = words.map(w => `<span aria-hidden="true">${w}</span>`).join(' ');
  const parts = [...say.children]; ScrollTrigger.create({ trigger: say, start: 'top 82%', end: 'bottom 48%', scrub: true, onUpdate: s => parts.forEach((p, i) => p.style.setProperty('--o', (.16 + .84 * clamp(s.progress * (parts.length + 5) - i, 0, 5) / 5).toFixed(2))) });
  // The cable runs down the career as you read it
  const steps = $('.steps'), items = $$('.step'); steps.style.setProperty('--run', 0);
  ScrollTrigger.create({ trigger: steps, start: 'top 62%', end: 'bottom 62%', scrub: true, onUpdate: s => { steps.style.setProperty('--run', s.progress.toFixed(4)); const y = steps.offsetHeight * s.progress; items.forEach(i => i.classList.toggle('on', i.offsetTop <= y + 2)); } });
  const io = new IntersectionObserver(es => es.forEach(({ target: v, isIntersecting }) => { if (!isIntersecting) return v.pause(); if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); }), { threshold: .3 }); $$('.card video').forEach(v => io.observe(v));
} else $$('.step').forEach(s => s.classList.add('on'));

(async () => {
  let stage, update;
  try { const w = await import('./worlds/hall.js'); stage = await createStage(canvas, w.look); update = w.build(stage); } catch (err) { document.documentElement.classList.add('no3d'); return; }
  let born = 0, c = 0;
  const where = () => { const h = innerHeight, a = hero.getBoundingClientRect(); if (a.bottom > 0) return clamp(-a.top / a.height) * .17; const r = contact.getBoundingClientRect(); return .45 + .55 * clamp((h - r.top) / (h * 1.75)); };
  const frame = now => {
    const a = hero.getBoundingClientRect(), b = contact.getBoundingClientRect(); if (a.bottom <= 0 && b.top >= innerHeight) { c = where(); return; }
    if (!born) { born = now; canvas.classList.add('on'); }
    const t = still ? 3 : (now - born) / 1000, g = still ? (a.bottom > 0 ? 0 : 1) : where(); c = still || Math.abs(g - c) > .3 ? g : c + (g - c) * .1;
    update(c, t); stage.fly(c); if (c < .25 && !still) { stage.camera.position.z += 1.6 * (1 - sseg(t, 0, 3.2)) - c * 14; } stage.render(); stage.tick(now);
  };
  if (still) { const draw = () => requestAnimationFrame(frame); draw(); addEventListener('scroll', draw, { passive: true }); addEventListener('resize', draw); } else gsap.ticker.add(() => frame(performance.now()));
})();
