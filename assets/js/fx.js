/* Finishing touches: smooth scroll, cursor ring, hero letters, tilt, clock. */
(() => {
  'use strict';
  const root = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------- Smooth scroll ---------- */
  let lenis = null;
  if (!reduce && typeof window.Lenis === 'function') {
    try {
      lenis = new window.Lenis({ lerp: 0.1, smoothWheel: true });
      const raf = time => { lenis.raf(time); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
      document.addEventListener('click', e => {
        const a = e.target.closest('a[href^="#"]');
        if (!a) return;
        const id = a.getAttribute('href');
        const target = id === '#' ? null : document.querySelector(id);
        if (!target) return;
        e.preventDefault();
        lenis.scrollTo(target, { offset: id === '#home' || id === '#main' ? 0 : -24, duration: 1.4 });
        if (id === '#main' || target.hasAttribute('tabindex')) target.focus({ preventScroll: true });
      });
      // Pause page scrolling while the intro or the lightbox is open.
      const lb = document.getElementById('lightbox');
      const sync = () => {
        const hold = root.classList.contains('is-loading') || (lb && lb.open);
        if (hold) lenis.stop(); else lenis.start();
      };
      new MutationObserver(sync).observe(root, { attributes: true, attributeFilter: ['class'] });
      if (lb) new MutationObserver(sync).observe(lb, { attributes: true, attributeFilter: ['open'] });
      sync();
    } catch (e) { lenis = null; }
  }

  /* ---------- Hero name: letters that stretch under the pointer ---------- */
  document.querySelectorAll('.hero__name .line > span').forEach(span => {
    const word = span.textContent;
    span.innerHTML = [...word].map(ch => `<span class="ch" aria-hidden="true">${ch}</span>`).join('');
  });

  const h1 = document.querySelector('.hero__name');
  if (h1) h1.setAttribute('aria-label', 'Muhammad Adam');

  /* ---------- Clock in the footer (Malaysia time) ---------- */
  const clock = document.getElementById('clock');
  if (clock) {
    const tick = () => {
      try {
        clock.textContent = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Kuala_Lumpur' }).format(new Date());
      } catch (e) { clock.textContent = ''; }
    };
    tick(); setInterval(tick, 15000);
  }

  /* ---------- Footer wordmark fills when it comes into view ---------- */
  const foot = document.querySelector('.foot');
  if (foot && 'IntersectionObserver' in window) {
    const fio = new IntersectionObserver(es => { if (es[0].isIntersecting) { foot.classList.add('is-in'); fio.disconnect(); } }, { threshold: 0.35 });
    fio.observe(foot);
  } else if (foot) foot.classList.add('is-in');

  if (!fine || reduce) return;

  /* ---------- Cursor ring with labels ---------- */
  const cur = document.querySelector('.cursor');
  const curLabel = cur && cur.querySelector('.cursor__label');
  if (cur) {
    root.classList.add('has-cursor');
    let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y, shown = false;
    window.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      x = e.clientX; y = e.clientY;
      if (!shown) { cx = x; cy = y; shown = true; cur.classList.add('is-on'); }
    }, { passive: true });
    document.addEventListener('pointerleave', () => { cur.classList.remove('is-on'); shown = false; });
    const loop = () => {
      cx += (x - cx) * 0.2; cy += (y - cy) * 0.2;
      cur.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      requestAnimationFrame(loop);
    };
    loop();
    const lang = () => (root.lang === 'ms' ? 'ms' : 'en');
    const words = { Drag: { ms: 'Tarik' }, Play: { ms: 'Main' }, View: { ms: 'Lihat' } };
    document.addEventListener('pointerover', e => {
      const hint = e.target.closest('[data-cursor]');
      const link = e.target.closest('a, button, [role="tab"], .gallery__track');
      if (hint) {
        const w = hint.dataset.cursor;
        curLabel.textContent = lang() === 'ms' && words[w] ? words[w].ms : w;
        cur.className = 'cursor is-on is-label';
      } else if (link) {
        cur.className = 'cursor is-on is-link';
      } else {
        cur.className = 'cursor is-on';
      }
    });
    document.addEventListener('pointerdown', () => cur.classList.add('is-down'));
    document.addEventListener('pointerup', () => cur.classList.remove('is-down'));
  }

  /* ---------- Hero light follows the pointer ---------- */
  const hero = document.querySelector('.hero');
  if (hero) {
    hero.addEventListener('pointermove', e => {
      const r = hero.getBoundingClientRect();
      hero.style.setProperty('--hx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%');
      hero.style.setProperty('--hy', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
    });
  }

  /* ---------- Project screenshots tilt toward the pointer ---------- */
  document.querySelectorAll('.card .media').forEach(m => {
    m.addEventListener('pointermove', e => {
      const r = m.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
      m.style.transform = `perspective(900px) rotateY(${px * 7}deg) rotateX(${-py * 7}deg)`;
      m.style.setProperty('--gx', ((px + 0.5) * 100).toFixed(1) + '%');
      m.style.setProperty('--gy', ((py + 0.5) * 100).toFixed(1) + '%');
    });
    m.addEventListener('pointerleave', () => { m.style.transform = ''; });
  });
})();
