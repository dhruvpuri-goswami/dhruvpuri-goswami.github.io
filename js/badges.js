/* Certificates: each badge tilts toward the pointer, catches the light, and turns over to show its details. */
const still = matchMedia('(prefers-reduced-motion: reduce)').matches, fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const cards = [...document.querySelectorAll('.cc')];

cards.forEach(card => {
  const turn = card.querySelector('.cc-in'), front = card.querySelector('.cc-front'), back = card.querySelector('.cc-back'), pin = card.querySelector('.pin'), open = front.querySelector('.cc-flip'), shut = back.querySelector('.cc-flip');
  back.inert = true;
  const flip = on => {
    card.classList.toggle('over', on); open.setAttribute('aria-expanded', on);
    front.inert = on; back.inert = !on;
    (on ? back.querySelector('a, button') : open).focus({ preventScroll: true });
  };
  open.addEventListener('click', () => flip(true)); shut.addEventListener('click', () => flip(false));
  pin.addEventListener('click', () => flip(true)); // the badge itself is a big tap target; the button is there for keyboards and screen readers
  card.addEventListener('keydown', e => { if (e.key === 'Escape' && card.classList.contains('over')) flip(false); });
  if (still || !fine) return;

  // Tilt and light follow the pointer, then settle back when it leaves
  let raf = 0, x = 0, y = 0;
  const paint = () => { raf = 0; pin.style.setProperty('--rx', `${(-y * 16).toFixed(2)}deg`); pin.style.setProperty('--ry', `${(x * 20).toFixed(2)}deg`); pin.style.setProperty('--gx', `${(50 + x * 50).toFixed(1)}%`); pin.style.setProperty('--gy', `${(50 + y * 50).toFixed(1)}%`); pin.style.setProperty('--lit', Math.min(1, Math.hypot(x, y) * 1.25 + .25).toFixed(3)); };
  pin.addEventListener('pointermove', e => { const r = pin.getBoundingClientRect(); x = (e.clientX - r.left) / r.width * 2 - 1; y = (e.clientY - r.top) / r.height * 2 - 1; pin.classList.add('live'); raf ||= requestAnimationFrame(paint); });
  pin.addEventListener('pointerleave', () => { pin.classList.remove('live'); x = y = 0; raf ||= requestAnimationFrame(paint); pin.style.setProperty('--lit', 0); });
});

// They arrive one after another, swinging up into place
if (!still && window.gsap && cards.length) gsap.from(cards.map(c => c.querySelector('.cc-in')), { rotateX: -78, y: 60, opacity: 0, transformOrigin: '50% 0%', duration: 1.5, ease: 'elastic.out(1, .62)', stagger: .12, scrollTrigger: { trigger: '.ccs', start: 'top 82%' } });
