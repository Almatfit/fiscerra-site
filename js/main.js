// Mobile menu toggle
const toggle = document.querySelector('.nav-toggle');
const links = document.querySelector('.nav-links');
if (toggle && links) {
  toggle.addEventListener('click', () => {
    const open = links.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
  });
}

// Footer year
document.querySelectorAll('[data-year]').forEach(el => {
  el.textContent = new Date().getFullYear();
});

// Contact form: until a form service is connected (see README),
// show a friendly message instead of submitting nowhere.
const form = document.querySelector('#contact-form');
if (form && form.getAttribute('action') === '#') {
  form.addEventListener('submit', e => {
    e.preventDefault();
    const status = form.querySelector('.form-status');
    if (status) {
      status.textContent = 'Thanks! This form is not connected yet. Please email us directly for now.';
    }
  });
}

// Copy-to-clipboard buttons (QuickBooks access email)
document.querySelectorAll('[data-copy]').forEach(btn => {
  btn.addEventListener('click', async () => {
    const el = document.querySelector(btn.dataset.copy);
    if (!el) return;
    try {
      await navigator.clipboard.writeText(el.textContent.trim());
      const old = btn.textContent;
      btn.textContent = 'Copied!';
      setTimeout(() => { btn.textContent = old; }, 2000);
    } catch (e) {
      const r = document.createRange(); r.selectNodeContents(el);
      const sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(r);
    }
  });
});

// Booking pop-up: links marked data-booking open the calendar in a modal.
// Without JavaScript they still work as normal links.
const modal = document.getElementById('booking-modal');
if (modal && typeof modal.showModal === 'function') {
  const frame = modal.querySelector('iframe');
  document.querySelectorAll('a[data-booking]').forEach(a => {
    a.addEventListener('click', e => {
      e.preventDefault();
      if (!frame.src) frame.src = a.href;
      modal.showModal();
      document.body.style.overflow = 'hidden';
    });
  });
  const close = () => { modal.close(); };
  modal.querySelector('.booking-close').addEventListener('click', close);
  modal.addEventListener('click', e => { if (e.target === modal) close(); });
  modal.addEventListener('close', () => { document.body.style.overflow = ''; });
}

// Reviews carousel: slides automatically every 5 seconds, pauses on hover/focus.
document.querySelectorAll('[data-carousel]').forEach(root => {
  const track = root.querySelector('.carousel-track');
  const slides = [...track.children];
  const dotsWrap = root.querySelector('.carousel-dots');
  let index = 0, timer = null;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const perView = () => parseInt(getComputedStyle(root).getPropertyValue('--per')) || 1;
  const maxIndex = () => Math.max(0, slides.length - perView());

  function buildDots() {
    dotsWrap.innerHTML = '';
    for (let i = 0; i <= maxIndex(); i++) {
      const d = document.createElement('button');
      d.type = 'button';
      d.setAttribute('role', 'tab');
      d.setAttribute('aria-label', 'Go to review ' + (i + 1));
      d.addEventListener('click', () => { go(i); restart(); });
      dotsWrap.appendChild(d);
    }
  }
  function go(i) {
    const max = maxIndex();
    index = i > max ? 0 : i < 0 ? max : i;
    const step = slides[0].getBoundingClientRect().width + parseFloat(getComputedStyle(track).gap || 0);
    track.style.transform = `translateX(${-index * step}px)`;
    [...dotsWrap.children].forEach((d, n) => d.setAttribute('aria-selected', String(n === index)));
  }
  function start() { if (!reduced && !timer) timer = setInterval(() => go(index + 1), 5000); }
  function stop() { clearInterval(timer); timer = null; }
  function restart() { stop(); start(); }

  root.querySelector('[data-prev]').addEventListener('click', () => { go(index - 1); restart(); });
  root.querySelector('[data-next]').addEventListener('click', () => { go(index + 1); restart(); });
  root.addEventListener('mouseenter', stop);
  root.addEventListener('mouseleave', start);
  root.addEventListener('focusin', stop);
  root.addEventListener('focusout', start);

  // Swipe on touch screens
  let x0 = null;
  track.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; stop(); }, { passive: true });
  track.addEventListener('touchend', e => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1));
    x0 = null; start();
  });

  let lastPer = perView();
  window.addEventListener('resize', () => {
    if (perView() !== lastPer) { lastPer = perView(); buildDots(); }
    go(Math.min(index, maxIndex()));
  });

  buildDots(); go(0); start();
});
