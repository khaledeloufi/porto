/* Page transition: particles forge the word KHALED, glitch + shockwave, then it bursts open. */
(() => {
  const root = document.documentElement;
  const pt = document.getElementById('kePt');
  if (!pt) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const IN_MS = 1100, OUT_MS = 700, WORD = 'KHALED';
  const cv = document.createElement('canvas');
  pt.replaceChildren(cv);
  const ctx = cv.getContext('2d');
  const word = document.createElement('canvas');
  const wctx = word.getContext('2d');
  let W, H, size, parts = [], raf = 0, leaving = false;

  const clamp = (v) => Math.max(0, Math.min(1, v));
  const ease = (t) => 1 - Math.pow(1 - t, 4);

  // Draw the word once, then take particle targets from its pixels
  function build() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    word.width = W; word.height = H;
    size = Math.min(W * 0.17, 190);
    wctx.font = `${size}px 'Archivo Black', Impact, sans-serif`;
    wctx.textAlign = 'center'; wctx.textBaseline = 'middle';
    wctx.fillStyle = '#24320b';
    for (let d = 9; d > 0; d--) wctx.fillText(WORD, W / 2, H / 2 + d);
    const g = wctx.createLinearGradient(0, H / 2 - size / 2, 0, H / 2 + size / 2);
    g.addColorStop(0, '#fff'); g.addColorStop(0.4, '#eaffe0'); g.addColorStop(0.65, '#c6f06a'); g.addColorStop(1, '#5f8a24');
    wctx.fillStyle = g;
    wctx.fillText(WORD, W / 2, H / 2);

    const data = wctx.getImageData(0, 0, W, H).data;
    const step = Math.max(4, Math.round(size / 30));
    parts = [];
    for (let y = 0; y < H; y += step) {
      for (let x = 0; x < W; x += step) {
        if (data[(y * W + x) * 4 + 3] < 128) continue;
        const a = Math.random() * Math.PI * 2, r = Math.max(W, H) * (0.3 + Math.random() * 0.6);
        parts.push({ x, y, a, r, d: Math.random() * 0.25, s: step * (0.35 + Math.random() * 0.4), c: Math.random() < 0.2 ? '#fff' : '#c6f06a' });
      }
    }
  }

  function ring(p, width) {
    if (p <= 0 || p >= 1) return;
    ctx.beginPath();
    ctx.arc(W / 2, H / 2, ease(p) * Math.max(W, H) * 0.75, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(198,240,106,${(1 - p) * 0.8})`;
    ctx.lineWidth = width * (1 - p);
    ctx.stroke();
  }

  // Solid word with glitch slices and a light sweep
  function solid(t, alpha, glitch, scale) {
    ctx.save();
    ctx.translate(W / 2, H / 2); ctx.scale(scale, scale); ctx.translate(-W / 2, -H / 2);
    ctx.globalAlpha = alpha;
    ctx.shadowColor = 'rgba(198,240,106,.8)'; ctx.shadowBlur = 30;
    ctx.drawImage(word, 0, 0);
    ctx.shadowBlur = 0;
    for (let i = 0; i < 7 && glitch > 0; i++) {
      const y = H / 2 - size / 2 + Math.random() * size, h = 3 + Math.random() * size * 0.12;
      ctx.drawImage(word, 0, y, W, h, (Math.random() - 0.5) * 70 * glitch, y, W, h);
    }
    ctx.restore();
  }

  function sweep(p) {
    if (p <= 0 || p >= 1) return;
    const x = W / 2 - size * 3 + p * size * 6, y = H / 2 + size * 0.72;
    const g = ctx.createLinearGradient(x - size, 0, x + size, 0);
    g.addColorStop(0, 'transparent'); g.addColorStop(0.5, '#fff'); g.addColorStop(1, 'transparent');
    ctx.fillStyle = g;
    ctx.fillRect(x - size, y, size * 2, 3);
    ctx.fillRect(x - size, H / 2 - size * 0.72, size * 2, 1);
  }

  // Particles spiral in and lock into the letters
  function frameIn(t) {
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';
    const fade = 1 - clamp((t - 620) / 200);
    parts.forEach((p) => {
      const k = ease(clamp((t / 700 - p.d) / 0.75));
      const a = p.a + (1 - k) * 3.5, r = p.r * (1 - k);
      ctx.globalAlpha = fade * clamp(k * 3);
      ctx.fillStyle = p.c;
      ctx.fillRect(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r, p.s, p.s);
    });
    ctx.globalAlpha = 1;
    ring((t - 640) / 420, 14);
    ring((t - 760) / 340, 5);
    ctx.globalCompositeOperation = 'source-over';
    if (t > 600) solid(t, clamp((t - 600) / 120), 1 - clamp((t - 650) / 300), 1 + 0.25 * (1 - ease(clamp((t - 600) / 300))));
    sweep((t - 750) / 350);
    const flash = 1 - Math.abs(t - 660) / 90;
    if (flash > 0) { ctx.fillStyle = `rgba(220,255,160,${flash * 0.35})`; ctx.fillRect(0, 0, W, H); }
  }

  // The word bursts apart and a hole opens onto the new page
  function frameOut(t) {
    const p = clamp(t / OUT_MS), k = p * p;
    const hole = Math.pow(clamp((p - 0.15) / 0.85), 2) * Math.hypot(W, H) * 0.6;
    const mask = `radial-gradient(circle, transparent ${hole}px, #000 ${hole + 2}px)`;
    pt.style.webkitMaskImage = pt.style.maskImage = hole ? mask : 'none';
    ctx.clearRect(0, 0, W, H);
    solid(t, 1 - clamp(p * 2.2), 1 - p, 1 + k * 5);
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 1 - p;
    parts.forEach((q) => {
      const dx = q.x - W / 2, dy = q.y - H / 2, f = 1 + ease(p) * (3 + q.d * 14);
      ctx.fillStyle = q.c;
      ctx.fillRect(W / 2 + dx * f, H / 2 + dy * f + k * 80, q.s, q.s);
    });
    ctx.globalAlpha = 1;
    ring(p, 20);
    ctx.globalCompositeOperation = 'source-over';
  }

  function play(frame, ms, done) {
    cancelAnimationFrame(raf);
    const start = performance.now();
    (function loop() {
      const t = performance.now() - start;
      frame(Math.min(t, ms));
      if (t < ms) raf = requestAnimationFrame(loop);
    })();
    setTimeout(done, ms);
  }

  function reset() {
    cancelAnimationFrame(raf);
    pt.classList.remove('is-on');
    root.classList.remove('ke-nav');
    pt.style.webkitMaskImage = pt.style.maskImage = 'none';
  }

  const fontReady = () => document.fonts
    ? Promise.race([document.fonts.load("100px 'Archivo Black'"), new Promise((r) => setTimeout(r, 250))]).catch(() => {})
    : Promise.resolve();

  // Put the new page on its #section while it is still covered, then open
  function jumpToHash() {
    const id = location.hash.slice(1);
    if (!id || !document.getElementById(id)) return Promise.resolve();
    const loaded = new Promise((r) => {
      if (document.readyState === 'complete') return r();
      addEventListener('load', r, { once: true });
      setTimeout(r, 2500);
    });
    return loaded.then(() => new Promise((r) => setTimeout(() => {
      const headerH = parseInt(getComputedStyle(root).getPropertyValue('--header-h'), 10) || 88;
      const top = Math.max(0, document.getElementById(id).getBoundingClientRect().top + scrollY - headerH + 10);
      root.style.scrollBehavior = 'auto';
      if (window.__lenis) window.__lenis.scrollTo(top, { immediate: true, force: true });
      window.scrollTo(0, top);
      if (window.ScrollTrigger) window.ScrollTrigger.update();
      setTimeout(() => { root.style.scrollBehavior = ''; r(); }, 200);
    }, 0)));
  }

  // Arriving from another page of the site
  if (root.classList.contains('ke-nav') && !reduced) {
    const dom = new Promise((r) => document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', r) : r());
    build(); solid(0, 1, 0, 1);
    Promise.all([fontReady(), dom]).then(jumpToHash).then(() => { build(); play(frameOut, OUT_MS, reset); });
  }

  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank') return;
    const url = new URL(a.href, location.href);
    if (!/\.html?$/.test(url.pathname) || url.host !== location.host) return;
    const here = location.pathname.endsWith('/') ? location.pathname + 'index.html' : location.pathname;
    if (url.pathname === here) return;
    e.preventDefault();
    if (leaving) return;
    leaving = true;
    try { sessionStorage.setItem('ke-nav', '1'); } catch (err) {}
    if (reduced) { location.href = url.href; return; }
    fontReady().then(() => {
      build(); frameIn(0);
      pt.classList.add('is-on');
      play(frameIn, IN_MS, () => { location.href = url.href; });
    });
  });

  // Browser back button restores the old page from cache
  addEventListener('pageshow', (e) => {
    if (!e.persisted) return;
    leaving = false;
    try { sessionStorage.removeItem('ke-nav'); } catch (err) {}
    reset();
  });
})();
