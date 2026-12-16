/* Shared by every page: smooth scroll, navigation, kinetic headings, reveals, buttons. */
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  gsap.registerPlugin(ScrollTrigger);

  let lenis = null;
  if (!still) {
    lenis = new Lenis({ lerp: .11, anchors: true });
    lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
  }

  // Mobile menu
  const menu = $('#menu'), burger = $('.burger');
  burger.addEventListener('click', () => { menu.showModal(); burger.setAttribute('aria-expanded', 'true'); lenis?.stop(); });
  menu.addEventListener('close', () => { burger.setAttribute('aria-expanded', 'false'); lenis?.start(); });
  $('.menu-x').addEventListener('click', () => menu.close());
  $$('nav a', menu).forEach(a => a.addEventListener('click', () => menu.close()));

  // The bar steps aside while reading down, and takes its colour from what is beneath it
  const nav = $('#nav'); let last = scrollY;
  const zones = $$('main [data-tone]');
  const bar = () => {
    const y = scrollY; nav.classList.toggle('hide', y > last && y > innerHeight * .6 && !nav.matches(':focus-within')); if (Math.abs(y - last) > 4) last = y;
    let tone = 'light', solid = false; for (const z of zones) { const r = z.getBoundingClientRect(); if (r.top < 40 && r.bottom > 40) { tone = z.dataset.tone; solid = 'solid' in z.dataset; } }
    nav.classList.toggle('solid', solid);
    if (nav.dataset.tone !== tone) nav.dataset.tone = tone;
  };
  addEventListener('scroll', bar, { passive: true }); bar();
  const links = $$('.nav-links a').filter(a => a.getAttribute('href').startsWith('#'));
  links.forEach(a => ScrollTrigger.create({ trigger: a.getAttribute('href'), start: 'top 50%', end: 'bottom 50%', onToggle: s => s.isActive ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current') }));

  // Copy email
  $$('[data-copy]').forEach(b => b.addEventListener('click', async () => { try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = 'Copied'; } catch { b.textContent = b.dataset.copy; } setTimeout(() => { b.textContent = 'Copy email'; }, 2200); }));

  if (still) { $$('.flow li').forEach(l => l.style.setProperty('--on', 1)); return; }

  // Kinetic headings
  $$('.kin').forEach(h => {
    const text = h.textContent; h.setAttribute('aria-label', text);
    if (!/^H\d$/.test(h.tagName)) return;
    h.innerHTML = text.split(' ').map(w => `<span class="w" aria-hidden="true"><span>${w.replace(/&/g, '&amp;')}</span></span>`).join(' ');
    const now = h.closest('.first');
    gsap.from($$('.w > span', h), { yPercent: 112, duration: 1.15, ease: 'expo.out', stagger: .05, delay: now ? .15 : 0, scrollTrigger: now ? null : { trigger: h, start: 'top 88%' } });
  });
  $$('.rise').forEach(el => gsap.from(el, { y: 36, opacity: 0, duration: 1.1, ease: 'expo.out', delay: ([...el.parentNode.children].indexOf(el) % 3) * .08, scrollTrigger: { trigger: el, start: 'top 92%' } }));
  $$('.shot').forEach(el => gsap.from($('img', el), { scale: .82, rotateX: 18, transformPerspective: 1400, transformOrigin: '50% 100%', ease: 'none', scrollTrigger: { trigger: el, start: 'top 100%', end: 'top 35%', scrub: true } }));
  const flow = $$('.flow li'); if (flow.length) ScrollTrigger.create({ trigger: '.flow', start: 'top 75%', end: 'center 40%', scrub: true, onUpdate: s => flow.forEach((l, i) => l.style.setProperty('--on', Math.max(0, Math.min(1, s.progress * flow.length * 1.05 - i)).toFixed(3))) });

})();
