(() => {
  'use strict';
  const root = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) root.classList.add('reduce');

  const store = {
    get(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { window.localStorage.setItem(k, v); } catch (e) { /* ignore */ } },
    sget(k) { try { return window.sessionStorage.getItem(k); } catch (e) { return null; } },
    sset(k, v) { try { window.sessionStorage.setItem(k, v); } catch (e) { /* ignore */ } }
  };

  /* ---------- Language ---------- */
  const EN = {};
  document.querySelectorAll('[data-i18n]').forEach(el => { EN[el.dataset.i18n] = el.textContent; });
  document.querySelectorAll('[data-i18n-html]').forEach(el => { EN[el.dataset.i18nHtml] = el.innerHTML; });
  const menuBtn = document.querySelector('.nav__menu');
  const labels = {
    en: { open: 'Open menu', close: 'Close menu', lang: 'en' },
    ms: { open: 'Buka menu', close: 'Tutup menu', lang: 'ms' }
  };
  let lang = 'en';
  function setLang(l) {
    lang = l === 'ms' ? 'ms' : 'en';
    const dict = lang === 'ms' ? window.I18N_MS || {} : EN;
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const v = dict[el.dataset.i18n] ?? EN[el.dataset.i18n];
      if (v != null) el.textContent = v;
    });
    document.querySelectorAll('[data-i18n-html]').forEach(el => {
      const v = dict[el.dataset.i18nHtml] ?? EN[el.dataset.i18nHtml];
      if (v != null) el.innerHTML = v;
    });
    root.lang = labels[lang].lang;
    document.querySelectorAll('[data-lang]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
    if (menuBtn) menuBtn.setAttribute('aria-label', menuBtn.getAttribute('aria-expanded') === 'true' ? labels[lang].close : labels[lang].open);
    if (window.SitePlayer) window.SitePlayer.refresh();
    store.set('lang', lang);
  }
  document.querySelectorAll('[data-lang]').forEach(b => b.addEventListener('click', () => setLang(b.dataset.lang)));
  const saved = store.get('lang');
  if (saved === 'ms') setLang('ms');

  /* ---------- Mobile menu ---------- */
  const sheet = document.getElementById('sheet');
  function setMenu(open) {
    if (!menuBtn || !sheet) return;
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? labels[lang].close : labels[lang].open);
    sheet.hidden = !open;
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) { const first = sheet.querySelector('a'); if (first) first.focus(); }
  }
  if (menuBtn) menuBtn.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
  if (sheet) sheet.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menuBtn && menuBtn.getAttribute('aria-expanded') === 'true') { setMenu(false); menuBtn.focus(); }
  });

  /* ---------- Loader, then the sound gate ---------- */
  const loader = document.getElementById('loader');
  function startHero() { root.classList.add('is-ready'); }
  if (loader && !reduce && !store.sget('seen')) {
    loader.classList.add('is-on');
    root.classList.add('is-loading');
    const count = document.getElementById('loaderCount');
    const bar = loader.querySelector('.loader__bar i');
    const gateMusic = document.getElementById('gateMusic');
    const gateQuiet = document.getElementById('gateQuiet');
    const dur = 1800; const t0 = performance.now(); let gated = false; let done = false;
    const finish = () => {
      if (done) return; done = true;
      store.sset('seen', '1');
      loader.classList.add('is-done');
      root.classList.remove('is-loading');
      setTimeout(() => { loader.classList.remove('is-on', 'is-done', 'is-gate'); }, 950);
      setTimeout(startHero, 250);
      document.removeEventListener('keydown', onKey);
    };
    const showGate = () => {
      if (gated) return; gated = true;
      if (count) count.textContent = '100';
      if (bar) bar.style.transform = 'scaleX(1)';
      loader.classList.add('is-gate');
      window.removeEventListener('pointerdown', showGate);
      if (window.SitePlayer) window.SitePlayer.preload();
      setTimeout(() => { if (gateMusic) gateMusic.focus({ preventScroll: true }); }, 60);
    };
    function onKey(e) {
      if (!gated) { showGate(); return; }
      if (e.key === 'Escape') finish();
    }
    if (gateMusic) gateMusic.addEventListener('click', () => { if (window.SitePlayer) window.SitePlayer.play(); finish(); });
    if (gateQuiet) gateQuiet.addEventListener('click', finish);
    const tick = now => {
      const p = Math.min(1, (now - t0) / dur);
      const e = 1 - Math.pow(1 - p, 3);
      if (!gated) {
        if (count) count.textContent = String(Math.round(e * 100)).padStart(3, '0');
        if (bar) bar.style.transform = `scaleX(${e})`;
      }
      if (p < 1 && !gated) requestAnimationFrame(tick); else showGate();
    };
    requestAnimationFrame(tick);
    document.addEventListener('keydown', onKey); window.addEventListener('pointerdown', showGate);
  } else {
    startHero();
  }

  /* ---------- Reveal on scroll ---------- */
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        const el = en.target;
        const sibs = Array.from(el.parentElement.children).filter(c => c.classList.contains('reveal'));
        el.style.setProperty('--d', `${Math.min(sibs.indexOf(el), 5) * 70}ms`);
        el.classList.add('is-in');
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(el => io.observe(el));
  } else {
    reveals.forEach(el => el.classList.add('is-in'));
  }

  /* ---------- Count up ---------- */
  const counters = document.querySelectorAll('[data-count]');
  if ('IntersectionObserver' in window && !reduce) {
    const cio = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        const el = en.target; cio.unobserve(el);
        const to = parseFloat(el.dataset.count); const dec = parseInt(el.dataset.decimals || '0', 10);
        const t0 = performance.now(); const dur = 1200;
        const step = now => {
          const p = Math.min(1, (now - t0) / dur); const e = 1 - Math.pow(1 - p, 3);
          el.textContent = (to * e).toFixed(dec);
          if (p < 1) requestAnimationFrame(step);
        };
        el.textContent = (0).toFixed(dec);
        requestAnimationFrame(step);
      });
    }, { threshold: 0.6 });
    counters.forEach(el => cio.observe(el));
  }

  /* ---------- Blindspot Guard beacon ---------- */
  const beacon = document.getElementById('beacon');
  const steps = document.querySelectorAll('.step[data-state]');
  if (beacon && steps.length && 'IntersectionObserver' in window) {
    const stateEl = beacon.querySelector('.beacon__state');
    const sio = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        steps.forEach(s => s.classList.toggle('is-current', s === en.target));
        const st = en.target.dataset.state;
        beacon.dataset.state = st;
        if (stateEl) stateEl.textContent = stateEl.dataset['label' + st.charAt(0).toUpperCase() + st.slice(1)] || st.toUpperCase();
      });
    }, { rootMargin: '-45% 0px -45% 0px' });
    steps.forEach(s => sio.observe(s));
  }

  /* ---------- Tabs ---------- */
  const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
  function selectTab(t, focus) {
    tabs.forEach(x => {
      const on = x === t;
      x.setAttribute('aria-selected', String(on));
      x.tabIndex = on ? 0 : -1;
      const p = document.getElementById(x.getAttribute('aria-controls'));
      if (p) p.hidden = !on;
    });
    if (focus) t.focus();
  }
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => selectTab(t));
    t.addEventListener('keydown', e => {
      let n = null;
      if (e.key === 'ArrowRight') n = tabs[(i + 1) % tabs.length];
      if (e.key === 'ArrowLeft') n = tabs[(i - 1 + tabs.length) % tabs.length];
      if (e.key === 'Home') n = tabs[0];
      if (e.key === 'End') n = tabs[tabs.length - 1];
      if (n) { e.preventDefault(); selectTab(n, true); }
    });
  });

  /* ---------- Active nav link ---------- */
  const navLinks = Array.from(document.querySelectorAll('.nav__links a'));
  if ('IntersectionObserver' in window) {
    const nio = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        navLinks.forEach(a => {
          const on = a.getAttribute('href') === '#' + en.target.id;
          a.classList.toggle('is-active', on);
          if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    ['work', 'skills', 'journey', 'contact'].forEach(id => { const s = document.getElementById(id); if (s) nio.observe(s); });
  }

  /* ---------- Scroll progress + film zoom ---------- */
  const film = document.getElementById('film');
  const frame = film && film.querySelector('.film__frame');
  let ticking = false;
  function onScroll() {
    ticking = false;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    root.style.setProperty('--sp', max > 0 ? (window.scrollY / max).toFixed(4) : 0);
    if (frame && !reduce) {
      const r = film.getBoundingClientRect(); const vh = window.innerHeight;
      const p = Math.min(1, Math.max(0, (vh - r.top) / (vh * 0.75)));
      frame.style.setProperty('--fp', p.toFixed(3));
    }
  }
  window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  /* ---------- Blindspot film: muted loop, full demo on click ---------- */
  const vid = document.getElementById('filmVideo');
  const playBtn = document.getElementById('filmPlay');
  const timeEl = document.getElementById('filmTime');
  if (vid && film) {
    let full = false;
    const fmt = s => { s = Math.floor(s || 0); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
    vid.addEventListener('timeupdate', () => { if (timeEl) timeEl.textContent = fmt(vid.currentTime); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(es => {
        es.forEach(e => {
          if (full) { if (!e.isIntersecting) vid.pause(); return; }
          if (e.isIntersecting && !reduce) { const pr = vid.play(); if (pr && pr.catch) pr.catch(() => {}); } else vid.pause();
        });
      }, { threshold: 0.25 }).observe(film);
    }
    playBtn.addEventListener('click', () => {
      full = true;
      film.classList.add('is-full');
      vid.loop = false; vid.muted = false; vid.controls = true;
      vid.src = vid.dataset.full; vid.load();
      const pr = vid.play(); if (pr && pr.catch) pr.catch(() => {});
      vid.focus();
    });
  }

  /* ---------- Gallery: buttons, arrows, counter, lightbox ---------- */
  const gal = document.getElementById('gallery');
  if (gal) {
    const shots = [...gal.querySelectorAll('.shot')];
    const prev = document.getElementById('galPrev'), next = document.getElementById('galNext');
    const count = document.getElementById('galCount');
    const total = String(shots.length).padStart(2, '0');
    const current = () => {
      const left = gal.getBoundingClientRect().left + parseFloat(getComputedStyle(gal).paddingLeft);
      let best = 0, d = Infinity;
      shots.forEach((s, k) => { const x = Math.abs(s.getBoundingClientRect().left - left); if (x < d) { d = x; best = k; } });
      return best;
    };
    const update = () => {
      const k = current();
      if (count) count.textContent = String(k + 1).padStart(2, '0') + ' / ' + total;
      prev.disabled = gal.scrollLeft < 4;
      next.disabled = gal.scrollLeft + gal.clientWidth >= gal.scrollWidth - 4;
    };
    const go = dir => {
      const k = Math.min(shots.length - 1, Math.max(0, current() + dir));
      const left = gal.getBoundingClientRect().left + parseFloat(getComputedStyle(gal).paddingLeft);
      gal.scrollBy({ left: shots[k].getBoundingClientRect().left - left, behavior: reduce ? 'auto' : 'smooth' });
    };
    prev.addEventListener('click', () => go(-1));
    next.addEventListener('click', () => go(1));
    gal.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
    });
    gal.addEventListener('scroll', () => requestAnimationFrame(update), { passive: true });
    window.addEventListener('resize', update);
    gal.querySelectorAll('img').forEach(im => { if (!im.complete) im.addEventListener('load', update); });
    if ('ResizeObserver' in window) new ResizeObserver(update).observe(gal.firstElementChild);
    update();

    // drag to scroll with a mouse
    let dragX = null, startLeft = 0, moved = false;
    gal.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; dragX = e.clientX; startLeft = gal.scrollLeft; moved = false; });
    window.addEventListener('pointermove', e => {
      if (dragX == null) return;
      const dx = e.clientX - dragX;
      if (Math.abs(dx) > 5) { moved = true; gal.classList.add('is-drag'); gal.scrollLeft = startLeft - dx; }
    });
    window.addEventListener('pointerup', () => { dragX = null; gal.classList.remove('is-drag'); });
    gal.addEventListener('click', e => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);

    const lb = document.getElementById('lightbox');
    const lbImg = document.getElementById('lbImg');
    if (lb && typeof lb.showModal === 'function') {
      gal.querySelectorAll('.shot__btn').forEach(b => b.addEventListener('click', () => {
        const im = b.querySelector('img');
        lbImg.src = b.dataset.full; lbImg.alt = im.alt;
        lb.showModal();
      }));
      document.getElementById('lbClose').addEventListener('click', () => lb.close());
      lb.addEventListener('click', e => { if (e.target === lb) lb.close(); });
    }
  }

  /* ---------- Pointer spotlight + magnetic buttons ---------- */
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (fine && !reduce) {
    document.querySelectorAll('.stat, .step, .tl, .cred, .chips li').forEach(el => {
      el.classList.add('glow');
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        el.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });
    document.querySelectorAll('.btn--primary').forEach(b => {
      b.addEventListener('pointermove', e => {
        const r = b.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * 0.18, y = (e.clientY - r.top - r.height / 2) * 0.28;
        b.style.transform = `translate(${x}px, ${y}px)`;
      });
      b.addEventListener('pointerleave', () => { b.style.transform = ''; });
    });
  }

  /* ---------- Code rain (hero background) ---------- */
  const rain = document.getElementById('rain');
  if (rain && !reduce) {
    const ctx = rain.getContext('2d');
    const chars = '01<>/{}[]=+*#ABCDEFabcdef$%&;:';
    let cols = [], w = 0, h = 0, fs = 14, visible = true, last = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    function size() {
      w = rain.clientWidth; h = rain.clientHeight;
      rain.width = w * dpr; rain.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Array.from({ length: Math.ceil(w / (fs * 1.6)) }, () => Math.random() * -h);
      ctx.font = `${fs}px "IBM Plex Mono", monospace`;
    }
    function draw(now) {
      if (visible && now - last > 70) {
        last = now;
        ctx.fillStyle = 'rgba(7,11,9,0.22)'; ctx.fillRect(0, 0, w, h);
        cols.forEach((y, i) => {
          const x = i * fs * 1.6;
          ctx.fillStyle = Math.random() > 0.96 ? '#EAF2EE' : '#7CE0B0';
          ctx.fillText(chars[(Math.random() * chars.length) | 0], x, y);
          cols[i] = y > h + Math.random() * 400 ? 0 : y + fs;
        });
      }
      requestAnimationFrame(draw);
    }
    size(); requestAnimationFrame(draw);
    window.addEventListener('resize', size);
    if ('IntersectionObserver' in window) new IntersectionObserver(e => { visible = e[0].isIntersecting; }).observe(rain);
    document.addEventListener('visibilitychange', () => { visible = !document.hidden; });
  }

  /* ---------- Lanyard ID card (rope physics) ---------- */
  const lan = document.getElementById('lanyard');
  const card = document.getElementById('idcard');
  const strap = document.getElementById('strap');
  if (lan && card && strap && !reduce) {
    const sctx = strap.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const N = 9; // strap points
    let pts = [], seg = 20, cardSeg = 200, anchor = { x: 0, y: 0 }, off = { x: 0, y: 0 };
    let drag = null, running = true;
    const G = 0.55, DAMP = 0.985;

    function layout() {
      const lr = lan.getBoundingClientRect();
      const cr = strap.getBoundingClientRect();
      off = { x: cr.left - lr.left, y: cr.top - lr.top };
      strap.width = cr.width * dpr; strap.height = cr.height * dpr;
      sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      anchor = { x: lr.width / 2, y: off.y + 2 };
      const restY = lr.width < 500 ? 40 : 110; // where the clip hangs (container coords)
      seg = Math.max(6, (restY - anchor.y) / (N - 1));
      cardSeg = card.offsetHeight / 2 + 16;
      return lr;
    }
    function init() {
      layout();
      pts = [];
      for (let i = 0; i < N + 1; i++) {
        const d = i < N ? i * seg : (N - 1) * seg + cardSeg;
        const swing = i / N; // start swung out to the right so it drops in
        const x = anchor.x + swing * 160, y = anchor.y + d * 0.85;
        pts.push({ x, y, px: x, py: y });
      }
    }
    function physics() {
      for (let i = 1; i < pts.length; i++) {
        const p = pts[i];
        if (drag && i === pts.length - 1) continue;
        const vx = (p.x - p.px) * DAMP, vy = (p.y - p.py) * DAMP;
        p.px = p.x; p.py = p.y;
        p.x += vx; p.y += vy + G;
      }
      if (drag) {
        const c = pts[pts.length - 1];
        c.px = c.x; c.py = c.y; c.x = drag.x; c.y = drag.y;
      }
      const last = pts.length - 1;
      for (let k = 0; k < 14; k++) {
        pts[0].x = anchor.x; pts[0].y = anchor.y;
        for (let i = 1; i < pts.length; i++) {
          const a = pts[i - 1], b = pts[i];
          const L = i === last ? cardSeg : seg;
          const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.001;
          const ia = i === 1 ? 0 : 1;
          const ib = (drag && i === last) ? 0 : (i === last ? 0.6 : 1);
          const tot = ia + ib; if (!tot) continue;
          const c = (d - L) / d;
          a.x += dx * c * (ia / tot); a.y += dy * c * (ia / tot);
          b.x -= dx * c * (ib / tot); b.y -= dy * c * (ib / tot);
        }
      }
    }
    function render() {
      const clip = pts[N - 1], c = pts[N];
      const ang = Math.atan2(-(c.x - clip.x), c.y - clip.y); // radians, CSS clockwise
      const w = card.offsetWidth;
      const tx = clip.x - Math.sin(ang) * 16 - w / 2;
      const ty = clip.y + Math.cos(ang) * 16;
      card.style.transform = `translate(${tx.toFixed(2)}px, ${ty.toFixed(2)}px) rotate(${ang.toFixed(4)}rad)`;
      // strap
      sctx.clearRect(0, 0, strap.width, strap.height);
      sctx.save(); sctx.translate(-off.x, -off.y);
      sctx.lineCap = 'round'; sctx.lineJoin = 'round';
      sctx.beginPath();
      sctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < N; i++) {
        const a = pts[i - 1], b = pts[i];
        sctx.quadraticCurveTo(a.x, a.y, (a.x + b.x) / 2, (a.y + b.y) / 2);
      }
      sctx.lineTo(clip.x, clip.y);
      sctx.strokeStyle = '#0E1A15'; sctx.lineWidth = 18; sctx.stroke();
      sctx.strokeStyle = '#1C3329'; sctx.lineWidth = 15; sctx.stroke();
      sctx.setLineDash([5, 6]); sctx.strokeStyle = 'rgba(124,224,176,.55)'; sctx.lineWidth = 1.2; sctx.stroke();
      sctx.setLineDash([]);
      sctx.restore();
    }
    function loop() {
      if (running) { physics(); render(); }
      requestAnimationFrame(loop);
    }
    function toLocal(e) {
      const r = lan.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    }
    card.addEventListener('pointerdown', e => {
      const p = toLocal(e); const c = pts[N];
      drag = { x: c.x, y: c.y, ox: p.x - c.x, oy: p.y - c.y };
      card.classList.add('is-drag');
      card.setPointerCapture(e.pointerId);
      e.preventDefault();
    });
    card.addEventListener('pointermove', e => {
      if (!drag) return;
      const p = toLocal(e);
      drag.x = p.x - drag.ox; drag.y = p.y - drag.oy;
    });
    const end = () => { drag = null; card.classList.remove('is-drag'); };
    card.addEventListener('pointerup', end); card.addEventListener('pointercancel', end);
    window.addEventListener('resize', () => { layout(); });
    if ('IntersectionObserver' in window) new IntersectionObserver(e => { running = e[0].isIntersecting; }).observe(lan);
    document.addEventListener('visibilitychange', () => { running = !document.hidden; });
    const go = () => { init(); loop(); };
    if (document.readyState === 'complete') go(); else window.addEventListener('load', go);
  }
})();
