/* Now-playing dock: a vinyl that spins with the official Spotify embed.
   Uses Spotify's iFrame API so the custom play button controls the real embed. */
(() => {
  'use strict';
  const TRACK = '6EXKngefS01i0Wv7mM6GHM';
  const np = document.getElementById('np');
  if (!np) return;

  const playBtn = document.getElementById('npPlay');
  const moreBtn = document.getElementById('npMore');
  const panel = document.getElementById('npPanel');
  const stateEl = document.getElementById('npState');
  const prog = document.getElementById('npProg');
  const posEl = document.getElementById('npPos');
  const durEl = document.getElementById('npDur');
  const noteEl = document.getElementById('npNote');
  const label = document.getElementById('npLabel');

  const T = {
    en: { playing: 'Now playing', paused: 'Paused', loading: 'Loading…', play: 'Play Into You', pause: 'Pause Into You', show: 'Show Spotify player', hide: 'Hide Spotify player', preview: '30-sec preview', blocked: 'Tap play in the Spotify player', offline: 'Spotify unavailable here' },
    ms: { playing: 'Sedang dimainkan', paused: 'Dijeda', loading: 'Memuatkan…', play: 'Main Into You', pause: 'Jeda Into You', show: 'Tunjuk pemain Spotify', hide: 'Sembunyi pemain Spotify', preview: 'Pratonton 30 saat', blocked: 'Tekan main dalam pemain Spotify', offline: 'Spotify tidak dapat dimuat' }
  };
  const tr = k => (T[document.documentElement.lang === 'ms' ? 'ms' : 'en'])[k];

  let controller = null;
  let apiState = 'idle'; // idle | loading | ready
  let wantPlay = false;
  let playing = false;
  let started = false;
  const waiters = [];

  const fmt = ms => { const s = Math.max(0, Math.round((ms || 0) / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };

  function setPlaying(p) {
    playing = p;
    np.classList.toggle('is-playing', p);
    document.documentElement.classList.toggle('music-on', p);
    playBtn.setAttribute('aria-pressed', String(p));
    playBtn.setAttribute('aria-label', p ? tr('pause') : tr('play'));
    stateEl.textContent = p ? tr('playing') : tr('paused');
    stateEl.dataset.i18n = p ? 'np.playing' : 'np.paused';
  }

  function setPanel(open) {
    np.classList.toggle('is-open', open);
    moreBtn.setAttribute('aria-expanded', String(open));
    moreBtn.setAttribute('aria-label', open ? tr('hide') : tr('show'));
  }

  function loadApi() {
    if (apiState !== 'idle') return;
    apiState = 'loading';
    window.onSpotifyIframeApiReady = IFrameAPI => {
      const el = document.getElementById('npEmbed');
      IFrameAPI.createController(el, { uri: 'spotify:track:' + TRACK, width: '100%', height: 80 }, c => {
        controller = c;
        c.addListener('ready', () => {
          apiState = 'ready';
          np.classList.add('is-ready');
          while (waiters.length) waiters.shift()();
        });
        c.addListener('playback_update', e => {
          const d = e.data || {};
          if (d.isPaused === false && !d.isBuffering) started = true;
          setPlaying(d.isPaused === false);
          if (d.duration) {
            durEl.textContent = fmt(d.duration);
            prog.style.transform = `scaleX(${Math.min(1, (d.position || 0) / d.duration)})`;
            noteEl.textContent = d.duration < 40000 ? tr('preview') : '';
          }
          posEl.textContent = fmt(d.position);
        });
      });
    };
    const s = document.createElement('script');
    s.src = 'https://open.spotify.com/embed/iframe-api/v1';
    s.async = true;
    s.onerror = () => {
      apiState = 'idle'; waiters.length = 0;
      np.classList.add('is-offline');
      if (wantPlay) { wantPlay = false; stateEl.textContent = tr('offline'); setPanel(true); }
    };
    document.head.appendChild(s);
  }

  function whenReady(fn) { if (apiState === 'ready') fn(); else { waiters.push(fn); loadApi(); } }

  function play() {
    if (np.classList.contains('is-offline')) { stateEl.textContent = tr('offline'); setPanel(true); return; }
    wantPlay = true;
    stateEl.textContent = tr('loading');
    whenReady(() => {
      if (!wantPlay) return;
      if (started) controller.resume(); else controller.play();
      // Some browsers refuse to start audio from outside the embed: show it so one tap works.
      setTimeout(() => { if (wantPlay && !playing) { setPanel(true); stateEl.textContent = tr('blocked'); } }, 2500);
    });
  }
  function pause() { wantPlay = false; if (controller) controller.pause(); setPlaying(false); }

  playBtn.addEventListener('click', () => { if (playing) pause(); else play(); });
  moreBtn.addEventListener('click', () => { loadApi(); setPanel(!np.classList.contains('is-open')); });

  // Spinning disc follows the dock state; a video with sound pauses the music.
  document.addEventListener('play', e => {
    if (e.target.tagName === 'VIDEO' && !e.target.muted && playing) pause();
  }, true);

  // Album art for the disc label, from Spotify's public oEmbed (falls back to the monogram).
  try {
    fetch('https://open.spotify.com/oembed?url=' + encodeURIComponent('https://open.spotify.com/track/' + TRACK))
      .then(r => (r.ok ? r.json() : null))
      .then(j => {
        if (!j || !j.thumbnail_url) return;
        const img = new Image();
        img.onload = () => { label.style.backgroundImage = `url("${img.src}")`; label.classList.add('has-art'); };
        img.src = j.thumbnail_url;
      })
      .catch(() => {});
  } catch (e) { /* offline */ }

  // Load the embed quietly once the page is idle, so the first press plays at once.
  const idle = window.requestIdleCallback || (fn => setTimeout(fn, 1500));
  window.addEventListener('load', () => idle(loadApi));

  window.SitePlayer = { play, pause, preload: loadApi, refresh: () => setPlaying(playing) };
})();
