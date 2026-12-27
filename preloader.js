/**
 * IDENTITY-SCAN PRELOADER — Khaled Eloufy
 * Particles gather into the portrait → a laser scan turns them into the real photo
 * → "access granted" → the photo flies into its place in the hero section.
 * Self-contained: injects its own styles and markup into #preloader.
 */
(() => {
  'use strict';

  // FULL_PHOTO: the original high-resolution cutout shown on screen.
  // PHOTO_SRC: embedded copy, used only to sample particle positions.
  const FULL_PHOTO = 'my%20photo/6f2a77c3-eac3-452f-8936-2ab3046b168a-cutout.png';
  const PHOTO_SRC = window.__PORTRAIT_DATA__ || FULL_PHOTO;

  /* ---------- Easy to change ---------- */
  const NAME = 'KHALED ELOUFY';
  const ROLES = 'CYBERSECURITY · DEVELOPMENT · DESIGN';
  const PHOTO_SIZE = 0.54;   // portrait height as a share of the screen height
  const CENTER_Y = 0.43;     // vertical centre of the portrait (0 = top, 1 = bottom)

  const preloader = document.getElementById('preloader');
  const canvasHost = document.getElementById('particlePortraitCanvas');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function finish() {
    if (typeof window.__particlePreloaderDone === 'function') {
      window.__particlePreloaderDone();
    } else {
      preloader?.classList.add('hidden');
      document.body.classList.remove('loading');
    }
  }

  if (!preloader || !canvasHost) {
    finish();
    return;
  }

  // Moving between pages uses the logo transition instead of this intro
  if (document.documentElement.classList.contains('ke-nav')) {
    preloader.classList.add('hidden');
    return;
  }

  window.__particlePreloaderActive = true;

  if (typeof window.THREE === 'undefined') {
    const s = document.createElement('script');
    s.src = 'three.min.js';
    s.onload = () => { if (typeof window.THREE !== 'undefined') start(); else setTimeout(finish, 1000); };
    s.onerror = () => setTimeout(finish, 1000);
    document.head.appendChild(s);
  } else {
    start();
  }

  function start() {

  const isSmall = window.innerWidth < 768 || (navigator.hardwareConcurrency || 4) <= 4;
  const isMid = window.innerWidth < 1024;
  const TARGET_COUNT = isSmall ? 15000 : (isMid ? 28000 : 42000);
  const SAMPLE_HEIGHT = isSmall ? 360 : 600;

  let renderer, scene, camera, geometry, material, rafId = 0;
  let disposed = false;
  let completed = false;
  let photo = null;
  let box = null;            // where the person sits inside the photo file
  let geo = null;            // current on-screen layout in pixels
  let scanStart = null;
  let grantedAt = null;
  const startTime = performance.now();

  /* -------------------- TIMELINE (ms) -------------------- */
  const FREE_END = reduced ? 0 : 600;      // particles floating
  const GATHER_END = reduced ? 0 : 2900;   // particles form the portrait
  const LOCK_AT = reduced ? 0 : 2500;      // target brackets lock on
  const SCAN_AT = reduced ? 0 : 3100;      // laser turns particles into the photo
  const SCAN_MS = reduced ? 1 : 1300;
  const NAME_AT = reduced ? 0 : 3500;      // name "decrypts"
  const NAME_MS = reduced ? 1 : 1000;
  const HOLD_AFTER = reduced ? 1400 : 1700; // time to enjoy the result
  const MAX_MS = 9800;                     // never trap the visitor
  const FADE_MS = 700;
  const FLY_MS = 1200;

  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  const smooth = (t) => t * t * (3 - 2 * t);

  /* -------------------- STYLES -------------------- */
  const style = document.createElement('style');
  style.textContent = `
    .preloader{background:#000;touch-action:none;--ke:#c6f06a;font-family:ui-monospace,SFMono-Regular,Consolas,monospace}
    #particlePortraitCanvas{z-index:4}
    .ke-rain,.ke-words,.ke-rings,.ke-lock,.ke-scan,.ke-shock,.ke-info,.ke-term,.ke-progress,.ke-skip{position:absolute}
    .ke-rain{inset:0;width:100%;height:100%;z-index:1;opacity:.34;
      -webkit-mask-image:radial-gradient(ellipse 65% 65% at 50% 45%,transparent 35%,#000 100%);
      mask-image:radial-gradient(ellipse 65% 65% at 50% 45%,transparent 35%,#000 100%)}
    .ke-words{inset:0;z-index:2;overflow:hidden;font:700 17vw/1 'Space Grotesk',system-ui,sans-serif;letter-spacing:-.04em}
    .ke-words span{position:absolute;color:transparent;-webkit-text-stroke:1px rgba(198,240,106,.17);opacity:0;
      transition:opacity 1s ease,transform 1.4s cubic-bezier(.16,1,.3,1)}
    .ke-words span:first-child{left:-1vw;top:17%;transform:translateX(-22vw)}
    .ke-words span:last-child{right:-1vw;top:52%;transform:translateX(22vw)}
    .ke-words.ke-on span{opacity:1;transform:none}
    .ke-rings{z-index:3;transform:translate(-50%,-50%);opacity:0;transition:opacity 1.2s ease;overflow:visible;fill:none;stroke:var(--ke)}
    .ke-rings.ke-on{opacity:.34}
    .ke-rings.ke-ok{opacity:.7;transition-duration:.25s}
    .ke-rings g{transform-origin:100px 100px;animation:ke-spin 18s linear infinite}
    .ke-rings g:nth-of-type(2){animation-duration:9s;animation-direction:reverse}
    @keyframes ke-spin{to{transform:rotate(360deg)}}
    .ke-lock{z-index:6;opacity:0;transform:scale(1.35);transition:opacity .35s ease,transform .7s cubic-bezier(.16,1,.3,1)}
    .ke-lock.ke-on{opacity:1;transform:none}
    .ke-lock i{position:absolute;width:26px;height:26px;border:2px solid var(--ke)}
    .ke-lock i:nth-child(1){left:0;top:0;border-right:0;border-bottom:0}
    .ke-lock i:nth-child(2){right:0;top:0;border-left:0;border-bottom:0}
    .ke-lock i:nth-child(3){left:0;bottom:0;border-right:0;border-top:0}
    .ke-lock i:nth-child(4){right:0;bottom:0;border-left:0;border-top:0}
    .ke-lock.ke-ok i{filter:drop-shadow(0 0 6px rgba(198,240,106,.8))}
    .ke-lock b{position:absolute;top:-22px;font-size:10px;font-weight:600;letter-spacing:.16em;color:var(--ke);white-space:nowrap}
    .ke-lock b:nth-of-type(1){left:0}
    .ke-lock b:nth-of-type(2){right:0}
    .ke-lock.ke-narrow b:nth-of-type(1){display:none}
    .ke-scan{z-index:6;height:2px;background:var(--ke);opacity:0;box-shadow:0 0 12px 2px rgba(198,240,106,.9)}
    .ke-scan::before{content:'';position:absolute;left:0;right:0;bottom:2px;height:56px;
      background:linear-gradient(to top,rgba(198,240,106,.28),transparent)}
    .ke-shock{z-index:6;width:200px;height:200px;margin:-100px 0 0 -100px;border-radius:50%;border:2px solid var(--ke);opacity:0;pointer-events:none}
    .ke-shock.ke-go{animation:ke-shock .9s cubic-bezier(.16,1,.3,1)}
    @keyframes ke-shock{0%{opacity:.9;transform:scale(.3)}100%{opacity:0;transform:scale(5)}}
    .ke-glitch{animation:ke-glitch .42s steps(1,end)}
    @keyframes ke-glitch{
      0%{transform:translateX(-9px);filter:drop-shadow(10px 0 0 rgba(255,40,90,.75)) drop-shadow(-10px 0 0 rgba(0,230,255,.75))}
      20%{transform:translateX(8px) skewX(4deg);filter:drop-shadow(-12px 0 0 rgba(255,40,90,.75))}
      40%{transform:translateX(-4px);filter:brightness(1.7)}
      60%{transform:translateX(5px) skewX(-3deg);filter:drop-shadow(8px 0 0 rgba(0,230,255,.75))}
      80%{transform:translateX(-2px)}
      100%{transform:none;filter:none}}
    .ke-info{z-index:7;left:0;right:0;text-align:center;pointer-events:none}
    .ke-name{font:700 clamp(22px,min(8vw,6vh),56px)/1.1 'Space Grotesk',system-ui,sans-serif;color:#fff;letter-spacing:.04em;white-space:nowrap;
      text-shadow:0 2px 18px #000,0 0 30px rgba(198,240,106,.3)}
    .ke-ch{position:relative;display:inline-block;opacity:0}
    .ke-ch i{font-style:normal;visibility:hidden}
    .ke-ch b{position:absolute;left:50%;top:0;transform:translateX(-50%);font-weight:700}
    .ke-ch.ke-rnd{color:var(--ke)}
    .ke-roles{margin-top:8px;font-size:clamp(9px,2.6vw,13px);letter-spacing:.2em;color:#a6aab2;opacity:0;transition:opacity .7s ease}
    .ke-roles.ke-on{opacity:1}
    .ke-status{display:inline-block;margin-top:14px;padding:7px 16px;border-radius:99px;background:var(--ke);color:#0b0d10;
      font-size:11px;font-weight:700;letter-spacing:.22em;opacity:0;transform:scale(1.8);
      transition:opacity .2s ease,transform .45s cubic-bezier(.34,1.56,.64,1);box-shadow:0 0 28px rgba(198,240,106,.45)}
    .ke-status.ke-on{opacity:1;transform:none}
    .ke-term{z-index:7;left:20px;top:20px;font-size:11px;line-height:1.75;color:#8b919b;white-space:pre;pointer-events:none}
    .ke-term em{font-style:normal;color:var(--ke)}
    .ke-progress{z-index:7;left:50%;bottom:max(18px,4%);width:min(420px,74vw);transform:translateX(-50%);
      font-size:10px;letter-spacing:.2em;color:#a6aab2;pointer-events:none}
    .ke-progress div{display:flex;justify-content:space-between;margin-bottom:8px}
    .ke-progress u{display:block;height:2px;background:rgba(255,255,255,.12);text-decoration:none}
    .ke-progress u i{display:block;height:100%;width:0;background:var(--ke);box-shadow:0 0 10px var(--ke)}
    .ke-skip{z-index:8;right:16px;top:16px;padding:8px 14px;border-radius:99px;border:1px solid rgba(255,255,255,.22);
      background:rgba(0,0,0,.45);color:#d5d7db;font:600 11px/1 ui-monospace,Consolas,monospace;letter-spacing:.18em;cursor:pointer}
    .ke-skip:hover,.ke-skip:focus-visible{border-color:var(--ke);color:var(--ke)}
    @media (max-width:640px){
      .ke-term{font-size:9px;left:12px;top:12px}
      .ke-lock i{width:18px;height:18px}
      .ke-lock b{font-size:8px;top:-17px}
    }
  `;
  document.head.appendChild(style);

  /* -------------------- HUD MARKUP -------------------- */
  const hud = [];
  function add(tag, className, html) {
    const el = document.createElement(tag);
    el.className = className;
    if (html) el.innerHTML = html;
    el.setAttribute('aria-hidden', 'true');
    preloader.appendChild(el);
    hud.push(el);
    return el;
  }

  const rain = add('canvas', 'ke-rain');
  const words = add('div', 'ke-words', '<span>CYBER</span><span>CREATE</span>');
  preloader.insertAdjacentHTML('beforeend', `
    <svg class="ke-rings" viewBox="0 0 200 200" aria-hidden="true">
      <g><circle cx="100" cy="100" r="98" stroke-width=".35"/><circle cx="100" cy="100" r="93" stroke-width="2.4" stroke-dasharray=".5 8"/></g>
      <g><circle cx="100" cy="100" r="86" stroke-width="1" stroke-dasharray="58 77"/></g>
      <g><circle cx="100" cy="100" r="79" stroke-width=".4" stroke-dasharray="2 5"/></g>
    </svg>`);
  const rings = preloader.querySelector('.ke-rings');
  const lock = add('div', 'ke-lock', '<i></i><i></i><i></i><i></i><b>ID: K.ELOUFY</b><b>SCANNING</b>');
  const scan = add('div', 'ke-scan');
  const shock = add('div', 'ke-shock');
  const info = add('div', 'ke-info', `
    <div class="ke-name">${NAME.split('').map(c => `<span class="ke-ch"><i>${c === ' ' ? '&nbsp;' : c}</i><b></b></span>`).join('')}</div>
    <div class="ke-roles">${ROLES}</div>
    <div class="ke-status">✔ ACCESS GRANTED</div>`);
  const term = add('div', 'ke-term');
  const progress = add('div', 'ke-progress', '<div><span>VERIFYING IDENTITY</span><span>0%</span></div><u><i></i></u>');
  const skipBtn = add('button', 'ke-skip', 'SKIP ›');
  skipBtn.type = 'button';
  skipBtn.removeAttribute('aria-hidden');
  skipBtn.setAttribute('aria-label', 'Skip intro');

  const chars = Array.from(info.querySelectorAll('.ke-ch'));
  const roles = info.querySelector('.ke-roles');
  const status = info.querySelector('.ke-status');
  const tag = lock.querySelectorAll('b')[1];
  const [progressLabel, progressNum] = progress.querySelectorAll('span');
  const progressBar = progress.querySelector('u i');

  /* -------------------- TERMINAL + NAME + CODE RAIN -------------------- */
  const LINES = [
    [100, '> booting portfolio.sys', ''],
    [600, '> load skill: cybersecurity', ' [OK]'],
    [1200, '> load skill: development', ' [OK]'],
    [1800, '> load skill: creative_design', ' [OK]'],
    [2500, '> running face_scan ...', '']
  ];
  let termCache = '';
  function updateTerminal(t) {
    const lines = grantedAt === null ? LINES : LINES.concat([[grantedAt, '> identity verified', ' ✔']]);
    const html = lines
      .filter(l => t >= l[0])
      .slice(window.innerWidth < 640 ? -3 : -8)
      .map(([at, text, ok]) => {
        const n = reduced ? text.length : Math.floor((t - at) / 16);
        const escaped = text.slice(0, n).replace('>', '&gt;');
        return n >= text.length ? `${escaped}<em>${ok}</em>` : `${escaped}<em>_</em>`;
      })
      .join('\n');
    if (html !== termCache) term.innerHTML = termCache = html;
  }

  const GLYPHS = 'ABCDEFGHJKLMNPRSTUVXYZ0123456789<>#/*';
  const randomGlyph = () => GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
  let lastScramble = 0;
  function updateName(t) {
    if (t < NAME_AT || t - lastScramble < 45) return;
    lastScramble = t;
    const locked = Math.floor(clamp01((t - NAME_AT) / NAME_MS) * chars.length);
    chars.forEach((el, i) => {
      const isSpace = NAME[i] === ' ';
      const done = i < locked;
      el.style.opacity = '1';
      el.classList.toggle('ke-rnd', !done);
      el.lastChild.textContent = isSpace ? '' : (done ? NAME[i] : randomGlyph());
    });
    if (t > NAME_AT + NAME_MS * 0.6) roles.classList.add('ke-on');
  }

  const rainCtx = rain.getContext('2d');
  let drops = [];
  let lastRain = 0;
  function resizeRain() {
    rain.width = preloader.clientWidth;
    rain.height = preloader.clientHeight;
    drops = Array.from({ length: Math.ceil(rain.width / 20) }, () => Math.random() * rain.height);
  }
  function updateRain(t) {
    if (reduced || !rainCtx || t - lastRain < 70) return;
    lastRain = t;
    rainCtx.globalCompositeOperation = 'destination-out';
    rainCtx.fillStyle = 'rgba(0,0,0,0.16)';
    rainCtx.fillRect(0, 0, rain.width, rain.height);
    rainCtx.globalCompositeOperation = 'source-over';
    rainCtx.fillStyle = '#c6f06a';
    rainCtx.font = '13px monospace';
    drops.forEach((y, i) => {
      rainCtx.fillText(Math.random() < 0.7 ? (Math.random() < 0.5 ? '0' : '1') : randomGlyph(), i * 20, y);
      drops[i] = y > rain.height && Math.random() > 0.94 ? 0 : y + 17;
    });
  }
  resizeRain();

  /* -------------------- MOUSE / TOUCH -------------------- */
  const pointer = { x: 0, y: 0, power: 0 };
  function onPointer(e) {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.power = 1;
  }
  preloader.addEventListener('pointermove', onPointer, { passive: true });
  preloader.addEventListener('pointerdown', onPointer, { passive: true });

  /* -------------------- PARTICLE SHADERS -------------------- */
  const VERT = `
    uniform float uTime;
    uniform float uProgress;
    uniform float uPixelRatio;
    uniform float uDrift;
    uniform vec2 uMouse;
    uniform float uMouseOn;
    uniform float uScanY;

    attribute vec3 aTarget;
    attribute vec3 aColor;
    attribute vec3 aSeed;
    attribute float aSize;
    attribute float aBrightness;
    attribute float aDelay;

    varying vec3 vColor;
    varying float vAlpha;

    float easeInOut(float t) {
      return t < 0.5 ? 4.0 * t * t * t : 1.0 - pow(-2.0 * t + 2.0, 3.0) / 2.0;
    }

    void main() {
      float span = max(1.0 - aDelay, 0.35);
      float e = easeInOut(clamp((uProgress - aDelay) / span, 0.0, 1.0));

      float driftAmp = mix(1.0, 0.05, e) * uDrift;
      vec3 drift = vec3(
        sin(uTime * 0.42 + aSeed.x * 6.28318),
        cos(uTime * 0.37 + aSeed.y * 6.28318),
        sin(uTime * 0.49 + aSeed.z * 6.28318)
      ) * 0.62 * driftAmp;

      float swirl = sin(e * 3.14159265) * 0.85;
      float ang = aSeed.x * 6.28318 + e * 1.8;
      vec3 orbit = vec3(cos(ang), sin(ang), sin(ang * 0.7)) * swirl;

      vec3 pos = mix(position + drift, aTarget + drift * 0.03 + orbit * 0.22, e);

      // Particles run away from the mouse / finger
      vec2 away = pos.xy - uMouse;
      float md = length(away);
      float push = (1.0 - smoothstep(0.0, 1.3, md)) * uMouseOn;
      pos.xy += (away / max(md, 0.001)) * push * 0.8;
      pos.z += push * 0.6;

      // Everything above the laser line has already become the photograph
      float passed = smoothstep(-0.04, 0.04, pos.y - uScanY);
      float hot = exp(-abs(pos.y - uScanY) * 7.0);

      vec4 mv = modelViewMatrix * vec4(pos, 1.0);
      gl_Position = projectionMatrix * mv;

      float depthScale = 9.0 / max(-mv.z, 1.0);
      gl_PointSize = clamp(aSize * uPixelRatio * depthScale * mix(1.0, 0.86, e) * (1.0 + hot * 0.9), 0.9, 9.0);

      vec3 lime = vec3(0.776, 0.941, 0.416);
      vColor = mix(lime, aColor, e * e);
      vColor = mix(vColor, lime, clamp(hot + push, 0.0, 1.0));
      vAlpha = mix(0.72, 0.08 + aBrightness * 1.05, e) * (1.0 - passed);
    }
  `;

  const FRAG = `
    varying vec3 vColor;
    varying float vAlpha;

    void main() {
      float d = length(gl_PointCoord - 0.5);
      if (d > 0.5) discard;
      float glow = pow(smoothstep(0.5, 0.0, d), 1.6);
      gl_FragColor = vec4(vColor * (0.72 + glow * 0.85), glow * vAlpha);
    }
  `;

  function dispose() {
    if (disposed) return;
    disposed = true;
    if (rafId) cancelAnimationFrame(rafId);
    if (window.__particleStats) window.__particleStats.disposed = true;
    geometry?.dispose();
    material?.dispose();
    renderer?.dispose();
    if (renderer?.forceContextLoss) renderer.forceContextLoss();
    renderer?.domElement?.remove();
    scene?.clear();
    hud.forEach(el => el.remove());
    rings.remove();
    document.removeEventListener('keydown', onKey);
    window.removeEventListener('resize', onResize);
  }

  /* -------------------- LAYOUT -------------------- */
  // Positions the photo and HUD so they match the particle portrait exactly
  function layout() {
    if (!box || completed) return;
    const W = preloader.clientWidth;
    const H = preloader.clientHeight;
    const ph = box.relH * H;
    const pw = ph * box.ratio;
    const cy = CENTER_Y * H;
    const imgH = ph * box.full;
    const imgW = imgH * box.aspect;
    geo = { W, H, ph, pw, cy, imgH, imgTop: cy - box.cy * imgH, top: cy - ph / 2, bottom: cy + ph / 2 };

    const px = (el, styles) => Object.keys(styles).forEach(k => { el.style[k] = `${styles[k]}px`; });
    px(photo, { left: W / 2 - box.cx * imgW, top: geo.imgTop, width: imgW, height: imgH });
    const padX = Math.min(22, (W - pw) / 2 - 6);
    lock.classList.toggle('ke-narrow', pw + padX * 2 < 200);
    px(lock, { left: W / 2 - pw / 2 - padX, top: geo.top - 10, width: pw + padX * 2, height: ph - ph * 0.04 });
    px(scan, { left: W / 2 - pw / 2 - padX - 14, width: pw + (padX + 14) * 2 });
    const d = Math.min(ph * 1.2, W * 0.96);
    px(rings, { left: W / 2, top: cy, width: d, height: d });
    px(shock, { left: W / 2, top: cy });
    px(info, { top: geo.bottom - ph * 0.05 });
  }

  function createPhoto() {
    const el = new Image();
    el.alt = '';
    el.decoding = 'async';

    const end = box.bottom * 100;
    const mask = `linear-gradient(to bottom, #000 ${(end - 16).toFixed(2)}%, transparent ${end.toFixed(2)}%)`;
    Object.assign(el.style, {
      position: 'absolute',
      zIndex: '5',
      maxWidth: 'none',
      opacity: '0',
      pointerEvents: 'none',
      webkitMaskImage: mask,
      maskImage: mask
    });

    // If the full-res file is missing, fall back to the embedded copy
    el.onerror = () => { el.onerror = null; el.src = PHOTO_SRC; };
    el.src = FULL_PHOTO;
    preloader.appendChild(el);
    return el;
  }

  const photoReady = () => Boolean(photo && photo.complete && photo.naturalWidth);

  /* -------------------- HAND-OFF TO THE HERO -------------------- */
  // Returns false when that is not possible, so the normal fade is used instead.
  function flyToHero() {
    const gsap = window.gsap;
    const target = document.querySelector('.hero .portrait-img');
    const card = document.querySelector('.hero .portrait-3d');
    const visual = document.querySelector('.hero-visual');
    if (reduced || !gsap || !target || !card || !visual || !photoReady()) return false;

    // Layout position, ignoring the entrance-animation transforms
    const measure = () => {
      let left = 0, top = 0;
      for (let el = target; el; el = el.offsetParent) {
        left += el.offsetLeft;
        top += el.offsetTop;
      }
      return { left: left - window.scrollX, top: top - window.scrollY, width: target.offsetWidth, height: target.offsetHeight };
    };

    const goal = measure();
    if (!goal.width || !goal.height || window.scrollY > 40 || goal.top > window.innerHeight * 0.75) return false;

    photo.classList.remove('ke-glitch');
    Object.assign(photo.style, { translate: 'none', clipPath: 'none', opacity: '1' });
    const from = photo.getBoundingClientRect();
    Object.assign(photo.style, {
      position: 'fixed',
      left: `${from.left}px`,
      top: `${from.top}px`,
      zIndex: '10001'
    });
    document.body.appendChild(photo);
    target.style.visibility = 'hidden';

    // Fades the loading screen and starts the page's intro animation
    finish();

    // The flying photo replaces the hero's own portrait entrance
    gsap.killTweensOf(visual);
    gsap.set(visual, { opacity: 1, y: 0, scale: 1, filter: 'none' });
    gsap.killTweensOf(card, 'opacity,clipPath,scale');
    gsap.set(card, { opacity: 1, scale: 1, clipPath: 'none' });

    const flyStart = performance.now();
    const maskFrom = box.bottom * 100;
    const flyer = photo;
    let landed = false;

    function land() {
      if (landed) return;
      landed = true;
      target.style.visibility = '';
      flyer.style.transition = 'opacity 0.35s ease';
      flyer.style.opacity = '0';
      setTimeout(() => flyer.remove(), 400);
    }

    function step() {
      if (landed) return;
      const t = clamp01((performance.now() - flyStart) / FLY_MS);
      const k = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      const to = measure();
      const mix = (a, b) => a + (b - a) * k;
      const end = mix(maskFrom, 118);
      const mask = `linear-gradient(to bottom, #000 ${end - 16}%, transparent ${end}%)`;
      const floatY = Number(gsap.getProperty(card, 'y')) || 0;
      const ry = Number(gsap.getProperty(card, 'rotationY')) || 0;
      const rx = Number(gsap.getProperty(card, 'rotationX')) || 0;

      Object.assign(flyer.style, {
        left: `${mix(from.left, to.left)}px`,
        top: `${mix(from.top, to.top + floatY)}px`,
        width: `${mix(from.width, to.width)}px`,
        height: `${mix(from.height, to.height)}px`,
        transform: `perspective(1100px) rotateX(${rx * k}deg) rotateY(${ry * k}deg)`,
        filter: `contrast(${mix(1, 1.06)}) saturate(${mix(1, 0.92)}) brightness(${mix(1, 1.02)})`,
        webkitMaskImage: mask,
        maskImage: mask
      });

      if (t < 1) requestAnimationFrame(step);
      else land();
    }

    requestAnimationFrame(step);
    setTimeout(land, FLY_MS + 800);
    return true;
  }

  // End of the intro: after the timeline, on "Skip", or if something stalls
  function complete() {
    if (completed) return;
    completed = true;
    if (!flyToHero()) finish();
    setTimeout(dispose, FADE_MS + 60);
  }

  function onKey(e) { if (e.key === 'Escape') complete(); }
  skipBtn.addEventListener('click', complete);
  document.addEventListener('keydown', onKey);

  /* -------------------- PARTICLE DATA -------------------- */
  function samplePortrait(img, visibleHeight, visibleWidth) {
    const aspect = img.naturalWidth / img.naturalHeight;
    const sw = Math.round(SAMPLE_HEIGHT * aspect);
    const sh = SAMPLE_HEIGHT;

    const c = document.createElement('canvas');
    c.width = sw;
    c.height = sh;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(img, 0, 0, sw, sh);
    const data = ctx.getImageData(0, 0, sw, sh).data;

    // Luminance map for subtle sharpening — makes eyes, hair and facial edges read crisply
    const lumMap = new Float32Array(sw * sh);
    for (let p = 0; p < sw * sh; p++) {
      const i = p * 4;
      lumMap[p] = (0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]) / 255;
    }

    // Bounding box of the person (skip transparent margin)
    let minX = sw, minY = sh, maxX = 0, maxY = 0;
    const candidates = [];
    for (let y = 0; y < sh; y++) {
      for (let x = 0; x < sw; x++) {
        const i = (y * sw + x) * 4;
        if (data[i + 3] < 45) continue;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        candidates.push(i);
      }
    }
    if (!candidates.length) return null;

    const bw = Math.max(maxX - minX, 1);
    const bh = Math.max(maxY - minY, 1);
    const maxRel = window.innerHeight < 560 ? PHOTO_SIZE - 0.07 : PHOTO_SIZE;
    const relH = Math.min(maxRel, (0.6 * visibleWidth / visibleHeight) * bh / bw);
    const scale = relH * visibleHeight / bh;
    const lift = (0.5 - CENTER_Y) * visibleHeight;

    box = {
      relH,
      ratio: bw / bh,
      aspect: sw / sh,
      full: sh / bh,
      cx: (minX + bw * 0.5) / sw,
      cy: (minY + bh * 0.5) / sh,
      bottom: (maxY + 1) / sh
    };

    const pick = Math.min(1, TARGET_COUNT / candidates.length);
    const count = Math.min(TARGET_COUNT, candidates.length);
    const starts = new Float32Array(count * 3);
    const targets = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const seeds = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const brights = new Float32Array(count);
    const delays = new Float32Array(count);

    const startSpreadX = visibleWidth * 0.62;
    const startSpreadY = visibleHeight * 0.62;
    let n = 0;

    for (let k = 0; k < candidates.length && n < count; k++) {
      const hash = ((k + 1) * 0.6180339887498949) % 1;
      if (pick < 1 && hash > pick) continue;

      const i = candidates[k];
      const px = (i / 4) % sw;
      const py = Math.floor((i / 4) / sw);
      const r = data[i] / 255;
      const b = data[i + 2] / 255;
      const lum = lumMap[py * sw + px];
      const avg = (
        lumMap[py * sw + Math.max(0, px - 1)] +
        lumMap[py * sw + Math.min(sw - 1, px + 1)] +
        lumMap[Math.max(0, py - 1) * sw + px] +
        lumMap[Math.min(sh - 1, py + 1) * sw + px]
      ) * 0.25;
      const sharp = Math.min(1, Math.max(0, lum + (lum - avg) * 0.9));
      const tone = Math.min(1, Math.max(0, (sharp - 0.48) * 1.55 + 0.5));
      const bright = 0.08 + Math.pow(tone, 1.05) * 0.95;

      const jx = (Math.random() - 0.5) * 0.65;
      const jy = (Math.random() - 0.5) * 0.65;
      const sx = (Math.random() * 2 - 1) * startSpreadX;
      const sy = (Math.random() * 2 - 1) * startSpreadY;
      const radial = Math.min(1, Math.hypot(sx / startSpreadX, sy / startSpreadY));

      const p3 = n * 3;
      starts[p3] = sx;
      starts[p3 + 1] = sy;
      starts[p3 + 2] = (Math.random() * 2 - 1) * 3.8;
      targets[p3] = ((px + jx - minX) - bw * 0.5) * scale;
      targets[p3 + 1] = lift - ((py + jy - minY) - bh * 0.5) * scale;
      targets[p3 + 2] = (bright - 0.5) * 0.2;

      const warm = (r - b) * 0.12;
      colors[p3] = Math.min(1, 0.84 + tone * 0.16 + warm);
      colors[p3 + 1] = Math.min(1, 0.86 + tone * 0.14);
      colors[p3 + 2] = Math.min(1, 0.88 + tone * 0.12 - warm * 0.5);

      seeds[p3] = Math.random();
      seeds[p3 + 1] = Math.random();
      seeds[p3 + 2] = Math.random();

      sizes[n] = 0.95 + bright * 2.4;
      brights[n] = bright;
      delays[n] = Math.min(0.32, (1 - radial) * 0.16 + Math.random() * 0.16);
      n++;
    }

    return { n, starts, targets, colors, seeds, sizes, brights, delays };
  }

  /* -------------------- SCENE -------------------- */
  function build(visibleHeight, visibleWidth) {
    const THREE = window.THREE;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setClearColor(0x000000, 0);
      canvasHost.appendChild(renderer.domElement);
    } catch (err) {
      completed = true;
      finish();
      dispose();
      return;
    }

    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.z = 9;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (disposed || completed) return;
      let data;
      try {
        data = samplePortrait(img, visibleHeight, visibleWidth);
      } catch (err) {
        setTimeout(complete, 900);
        return;
      }
      if (!data) { complete(); return; }

      photo = createPhoto();
      layout();

      geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.BufferAttribute(data.starts, 3));
      geometry.setAttribute('aTarget', new THREE.BufferAttribute(data.targets, 3));
      geometry.setAttribute('aColor', new THREE.BufferAttribute(data.colors, 3));
      geometry.setAttribute('aSeed', new THREE.BufferAttribute(data.seeds, 3));
      geometry.setAttribute('aSize', new THREE.BufferAttribute(data.sizes, 1));
      geometry.setAttribute('aBrightness', new THREE.BufferAttribute(data.brights, 1));
      geometry.setAttribute('aDelay', new THREE.BufferAttribute(data.delays, 1));

      material = new THREE.ShaderMaterial({
        vertexShader: VERT,
        fragmentShader: FRAG,
        uniforms: {
          uTime: { value: 0 },
          uProgress: { value: 0 },
          uPixelRatio: { value: renderer.getPixelRatio() },
          uDrift: { value: 1 },
          uMouse: { value: new THREE.Vector2(100, 100) },
          uMouseOn: { value: 0 },
          uScanY: { value: 100 }
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      });

      const cloud = new THREE.Points(geometry, material);
      cloud.frustumCulled = false;
      scene.add(cloud);
      window.__particleStats = { count: data.n, progress: 0, disposed: false };
      animate();
    };
    img.onerror = complete;
    img.src = PHOTO_SRC;
  }

  /* -------------------- TIMELINE -------------------- */
  function grant(elapsed) {
    grantedAt = elapsed;
    status.classList.add('ke-on');
    lock.classList.add('ke-ok');
    rings.classList.add('ke-ok');
    tag.textContent = 'MATCH 100%';
    progressLabel.textContent = 'WELCOME';
    if (!reduced) {
      photo.classList.add('ke-glitch');
      shock.classList.add('ke-go');
    }
  }

  function animate() {
    if (disposed || completed) return;
    const elapsed = performance.now() - startTime;
    const u = material.uniforms;
    u.uTime.value = elapsed * 0.001;

    const gather = GATHER_END > FREE_END ? clamp01((elapsed - FREE_END) / (GATHER_END - FREE_END)) : 1;
    u.uProgress.value = smooth(gather);
    u.uDrift.value = reduced ? 0 : 1 - gather * 0.85;
    if (window.__particleStats) window.__particleStats.progress = u.uProgress.value;

    // Mouse: push particles, and shift the background layers for depth
    const viewH = 2 * Math.tan((45 * Math.PI) / 360) * 9;
    const nx = geo && pointer.x ? pointer.x / geo.W - 0.5 : 0;
    const ny = geo && pointer.y ? pointer.y / geo.H - 0.5 : 0;
    pointer.power *= 0.96;
    u.uMouse.value.set(nx * viewH * camera.aspect, -ny * viewH);
    u.uMouseOn.value = pointer.x ? pointer.power : 0;
    words.style.translate = `${nx * -30}px ${ny * -20}px`;
    rings.style.translate = `${nx * 16}px ${ny * 12}px`;

    if (elapsed > 200) rings.classList.add('ke-on');
    if (elapsed >= LOCK_AT) lock.classList.add('ke-on');

    // Laser scan: reveals the photo from top to bottom (waits for the image)
    if (scanStart === null && elapsed >= SCAN_AT && photoReady()) {
      scanStart = elapsed;
      words.classList.add('ke-on');
    }
    if (scanStart !== null) {
      const p = clamp01((elapsed - scanStart) / SCAN_MS);
      const y = geo.top - 10 + (geo.ph + 20) * smooth(p);
      photo.style.opacity = '1';
      photo.style.clipPath = p < 1 ? `inset(0 0 ${Math.max(0, geo.imgTop + geo.imgH - y)}px 0)` : 'none';
      u.uScanY.value = p < 1 ? (0.5 - y / geo.H) * viewH : -100;
      scan.style.top = `${y}px`;
      scan.style.opacity = !reduced && p < 1 ? '1' : '0';
      if (p >= 1 && grantedAt === null) grant(elapsed);
    }

    const percent = grantedAt !== null ? 100
      : scanStart !== null ? 62 + 37 * clamp01((elapsed - scanStart) / SCAN_MS)
      : 62 * clamp01(elapsed / Math.max(SCAN_AT, 1));
    progressNum.textContent = `${Math.floor(percent)}%`;
    progressBar.style.width = `${percent}%`;

    updateTerminal(elapsed);
    updateName(elapsed);
    updateRain(elapsed);
    renderer.render(scene, camera);

    if ((grantedAt !== null && elapsed - grantedAt > HOLD_AFTER) || elapsed > MAX_MS) {
      complete();
      return;
    }
    rafId = requestAnimationFrame(animate);
  }

  function onResize() {
    if (disposed || !renderer || !camera) return;
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    if (material) material.uniforms.uPixelRatio.value = renderer.getPixelRatio();
    resizeRain();
    layout();
  }
  window.addEventListener('resize', onResize);

  // Safety: if animation frames are throttled (background tab), still let the visitor in
  setTimeout(complete, MAX_MS + 200);

  const visibleHeight = 2 * Math.tan((45 * Math.PI) / 360) * 9;
  build(visibleHeight, visibleHeight * (window.innerWidth / window.innerHeight));
  }
})();