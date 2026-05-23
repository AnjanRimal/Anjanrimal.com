/* ═══════════════════════════════════════
   ANJAN RIMAL — main.js v3
   · Ultra-fast realistic cursor (RAF, no transition lag)
   · GSAP + ScrollTrigger reveals
   · Animated counters
   · Photo tilt
   · Loader with percentage
   · Nav scroll state + active links
   · Skill bar animations
   · Role ticker
   · Mobile menu
═══════════════════════════════════════ */

(function () {
  'use strict';

  /* ─── MARK JS LOADED (enables reveal animations) ─── */
  document.body.classList.add('js-loaded');

  /* ─── CURSOR (ultra-fast, no CSS transition on position) ─── */
  const ring    = document.getElementById('cur-ring');
  const dot     = document.getElementById('cur-dot');
  let mx = -100, my = -100;   // mouse  – updated instantly
  let rx = -100, ry = -100;   // ring   – lags slightly (eased)
  const RING_EASE = 0.18;     // 0–1: higher = faster tracking

  // Snap dot directly on every mousemove
  document.addEventListener('mousemove', e => {
    mx = e.clientX;
    my = e.clientY;
    dot.style.left = mx + 'px';
    dot.style.top  = my + 'px';
  });

  // Smooth ring via RAF
  (function animRing() {
    rx += (mx - rx) * RING_EASE;
    ry += (my - ry) * RING_EASE;
    ring.style.left = rx + 'px';
    ring.style.top  = ry + 'px';
    requestAnimationFrame(animRing);
  })();

  // Cursor states
  document.querySelectorAll('a, button').forEach(el => {
    el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
    el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
  });
  // Hide cursor when leaving window
  document.addEventListener('mouseleave', () => { ring.style.opacity = '0'; dot.style.opacity = '0'; });
  document.addEventListener('mouseenter', () => { ring.style.opacity = '1'; dot.style.opacity = '1'; });

  /* ─── LOADER ─── */
  const loader = document.getElementById('loader');
  const pct    = document.getElementById('ld-pct');
  let count = 0;
  const iv = setInterval(() => {
    count = Math.min(count + Math.floor(Math.random() * 18 + 8), 100);
    if (pct) pct.textContent = count;
    if (count >= 100) {
      clearInterval(iv);
      setTimeout(hideLoader, 300);
    }
  }, 80);

  function hideLoader() {
    loader.style.transition = 'opacity 0.55s ease, transform 0.55s ease';
    loader.style.opacity = '0';
    loader.style.transform = 'translateY(-12px)';
    setTimeout(() => { loader.style.display = 'none'; }, 560);
  }

  /* ─── NAV SCROLL ─── */
  const nav = document.getElementById('nav');
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 30);
    updateActiveNav();
  }, { passive: true });

  /* ─── MOBILE MENU ─── */
  const burger  = document.getElementById('burger');
  const mobNav  = document.getElementById('mob-nav');
  let menuOpen  = false;

  burger.addEventListener('click', () => {
    menuOpen = !menuOpen;
    mobNav.classList.toggle('open', menuOpen);
    burger.querySelectorAll('span')[0].style.transform = menuOpen ? 'rotate(45deg) translate(4px, 4px)' : '';
    burger.querySelectorAll('span')[1].style.transform = menuOpen ? 'rotate(-45deg) translate(4px,-4px)' : '';
  });
  mobNav.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      menuOpen = false;
      mobNav.classList.remove('open');
      burger.querySelectorAll('span')[0].style.transform = '';
      burger.querySelectorAll('span')[1].style.transform = '';
    });
  });

  /* ─── ACTIVE NAV HIGHLIGHT ─── */
  const sections = Array.from(document.querySelectorAll('section[id]'));
  const navLinks = document.querySelectorAll('.nav-menu a');
  function updateActiveNav() {
    const scrollY = window.scrollY + 120;
    sections.forEach(sec => {
      if (scrollY >= sec.offsetTop && scrollY < sec.offsetTop + sec.offsetHeight) {
        navLinks.forEach(a => {
          a.classList.toggle('active', a.getAttribute('href') === '#' + sec.id);
        });
      }
    });
  }

  /* ─── SCROLL REVEAL (IntersectionObserver) ─── */
  const revealObs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const delay = parseFloat(el.dataset.delay || 0);
      setTimeout(() => el.classList.add('in'), delay);
      revealObs.unobserve(el);
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

  // Stagger siblings automatically
  document.querySelectorAll('.reveal').forEach((el, globalIdx) => {
    const parent = el.parentElement;
    const siblings = Array.from(parent.querySelectorAll(':scope > .reveal'));
    const localIdx = siblings.indexOf(el);
    if (localIdx > 0) el.dataset.delay = localIdx * 90;
    revealObs.observe(el);
  });

  /* ─── SKILL CATEGORY REVEAL (also triggers bar animation) ─── */
  const skillObs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        skillObs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  document.querySelectorAll('.skill-category').forEach(el => skillObs.observe(el));

  /* ─── ANIMATED COUNTERS ─── */
  function animateCounter(el, target, duration = 1400) {
    const start = performance.now();
    const suffix = el.nextElementSibling ? el.nextElementSibling.textContent : '';
    function step(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased    = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      el.textContent = Math.floor(eased * target);
      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = target;
    }
    requestAnimationFrame(step);
  }

  const counterObs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseInt(el.dataset.count);
        animateCounter(el, target);
        counterObs.unobserve(el);
      }
    });
  }, { threshold: 0.5 });
  document.querySelectorAll('.metric-n[data-count]').forEach(el => counterObs.observe(el));

  /* ─── PHOTO 3D TILT ─── */
  const photoWrap = document.getElementById('photoTilt');
  if (photoWrap) {
    photoWrap.addEventListener('mousemove', e => {
      const rect = photoWrap.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top  + rect.height / 2;
      const dx = (e.clientX - cx) / (rect.width / 2);
      const dy = (e.clientY - cy) / (rect.height / 2);
      photoWrap.style.transform = `perspective(900px) rotateY(${dx * 7}deg) rotateX(${-dy * 7}deg) scale(1.01)`;
    });
    photoWrap.addEventListener('mouseleave', () => {
      photoWrap.style.transition = 'transform 0.6s ease';
      photoWrap.style.transform = '';
      setTimeout(() => photoWrap.style.transition = '', 600);
    });
    photoWrap.addEventListener('mouseenter', () => {
      photoWrap.style.transition = 'transform 0.1s linear';
    });
  }

  /* ─── GSAP SCROLL ANIMATIONS ─── */
  function initGSAP() {
    gsap.registerPlugin(ScrollTrigger);

    // Hero headline lines stagger in (only animate, don't hide)
    gsap.from('.h1-line', {
      y: 80,
      opacity: 0,
      duration: 1,
      stagger: 0.12,
      ease: 'power4.out',
      delay: 0.2,
    });
    gsap.from('.hero-avail', { opacity: 0, y: 20, duration: 0.7, delay: 0.1 });
    gsap.from('.hero-roles', { opacity: 0, y: 16, duration: 0.7, delay: 0.45 });
    gsap.from('.hero-desc',  { opacity: 0, y: 16, duration: 0.7, delay: 0.6 });
    gsap.from('.hero-metrics', { opacity: 0, y: 16, duration: 0.7, delay: 0.75 });
    gsap.from('.hero-btns',  { opacity: 0, y: 16, duration: 0.7, delay: 0.9 });
    gsap.from('.cert-row',   { opacity: 0, y: 12, duration: 0.6, delay: 1.0 });
    gsap.from('.hero-photo-col', { opacity: 0, x: 40, duration: 1.1, delay: 0.15, ease: 'power3.out' });
    gsap.from('.badge-float', { opacity: 0, scale: 0.8, duration: 0.7, stagger: 0.15, delay: 0.8, ease: 'back.out(1.4)' });

    // Exp cards
    gsap.from('.exp-card', {
      y: 40, opacity: 0, duration: 0.8, stagger: 0.18, ease: 'power3.out',
      scrollTrigger: { trigger: '#experience', start: 'top 80%' }
    });

    // Project items slide
    gsap.from('.proj-item', {
      x: -30, opacity: 0, duration: 0.65, stagger: 0.12, ease: 'power2.out',
      scrollTrigger: { trigger: '#projects', start: 'top 80%' }
    });

    // Skill categories
    gsap.from('.skill-category', {
      y: 24, opacity: 0, duration: 0.6, stagger: 0.1, ease: 'power2.out',
      scrollTrigger: { trigger: '#skills', start: 'top 80%' }
    });

    // Edu cards
    gsap.from('.edu-card', {
      y: 30, opacity: 0, duration: 0.7, stagger: 0.14, ease: 'power2.out',
      scrollTrigger: { trigger: '#education', start: 'top 80%' }
    });

    // Contact cards
    gsap.from('.contact-card', {
      x: 20, opacity: 0, duration: 0.55, stagger: 0.1, ease: 'power2.out',
      scrollTrigger: { trigger: '#contact', start: 'top 80%' }
    });

    // Section headings
    document.querySelectorAll('.sec-heading').forEach(el => {
      gsap.from(el, {
        y: 50, opacity: 0, duration: 0.9, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 85%' }
      });
    });

    // Ticker pause on scroll speed boost
    ScrollTrigger.create({
      trigger: '.ticker',
      onUpdate: self => {
        const track = document.querySelector('.ticker-track');
        if (track) {
          const speed = Math.abs(self.getVelocity()) / 1000;
          track.style.animationDuration = Math.max(8, 28 - speed * 6) + 's';
        }
      }
    });
  }

  // Init GSAP once loaded
  if (typeof gsap !== 'undefined') {
    initGSAP();
  } else {
    document.querySelector('script[src*="gsap"]').addEventListener('load', initGSAP);
  }

  /* ─── SMOOTH HOVER on project rows (cursor change) ─── */
  document.querySelectorAll('.proj-item, .contact-card, .exp-card').forEach(el => {
    el.addEventListener('mouseenter', () => document.body.classList.add('cursor-link'));
    el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-link'));
  });

})();
