/* WOW LAYER: self-contained, does not modify the existing scripts */
(() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

  // Edit this list to change which designs appear in the story section
  const DIR = 'Social%20Media%20Designs/';
  const shot = (n) => `Screenshot%202026-12-${n}.png`;
  const WORKS = [
    'bb6c51dd-4d0a-41ef-8503-a05c2e7adc00.png', shot('19%20234007'), shot('19%20234200'), shot('19%20234333'),
    'dcb7161e-28c8-4e02-b572-c3b3e485a8a4.png', shot('19%20234557'), shot('19%20234718'), shot('19%20234752'),
    shot('19%20235114'), shot('19%20235245'), shot('19%20235946'), shot('20%20000120')
  ].map((f) => DIR + f);

  /* 1) Cinematic story: Design > Code > Security, driven by scroll (home page) */
  function story() {
    const anchor = $('#work-preview');
    if (!anchor) return;
    const WEB = ['645ca0b2-9d02-421b-9b85-9738c25fbafe', '682319a0-d019-4e29-930b-c4ed049790bd', 'c6687307-3408-49f0-af3d-9a24fae7444f']
      .map((n) => `Web%20Design%20%26%20Development/${n}.png`);
    const chapter = (i, word, title, text, href, link, art) => `
      <article class="kx-ch" data-i="${i}">
        <div class="kx-giant" aria-hidden="true">${word}</div>
        <div class="kx-art">${art}</div>
        <div class="kx-copy"><small>Chapter 0${i + 1}</small><h2>${title}</h2><p>${text}</p><a href="${href}">${link} &#8599;</a></div>
      </article>`;
    const fan = [0, 1, 2, 3, 4].map((i) => `<img class="kx-fan" src="${WORKS[[10, 1, 0, 4, 9][i]]}" alt="">`).join('');
    const wins = WEB.map((s) => `<figure class="kx-win"><b><i></i><i></i><i></i></b><img src="${s}" alt=""></figure>`).join('');
    const shield = `<div class="kx-vault"><canvas class="kx-matrix"></canvas>
      <svg viewBox="0 0 200 220" aria-hidden="true">
        <path pathLength="1" d="M100 8 186 42v62c0 54-36 90-86 108-50-18-86-54-86-108V42Z"/>
        <path pathLength="1" d="M100 30 166 56v50c0 42-27 70-66 85-39-15-66-43-66-85V56Z"/>
        <path pathLength="1" d="m66 108 24 24 46-52"/>
      </svg><span class="kx-laser"></span></div>`;
    const sec = document.createElement('section');
    sec.className = 'kx-story';
    sec.setAttribute('aria-label', 'Design, code and security');
    sec.innerHTML = `<div class="kx-screen">
      ${chapter(0, 'DESIGN', 'Identity that<br><em>stops the scroll.</em>', 'Branding, social media and advertising visuals.', 'social-branding.html', 'See the designs', fan)}
      ${chapter(1, 'CODE', 'Ideas that<br><em>actually ship.</em>', 'Websites, landing pages and interfaces.', 'web-development.html', 'See the websites', wins)}
      ${chapter(2, 'SECURE', 'Built with<br><em>a security mindset.</em>', 'Protection is part of the build from day one.', '#contact', "Let's talk", shield)}
      <div class="kx-hud" aria-hidden="true"><span>Design</span><span>Code</span><span>Security</span><u><i></i></u></div>
    </div>`;
    anchor.before(sec);

    const chs = $$('.kx-ch', sec), fans = $$('.kx-fan', sec), ws = $$('.kx-win', sec);
    const paths = $$('.kx-vault path', sec), tabs = $$('.kx-hud span', sec), bar = $('.kx-hud i', sec);
    const canvas = $('.kx-matrix', sec), ctx = canvas.getContext('2d');
    const clamp = (v) => Math.max(0, Math.min(1, v));
    const out = (t) => 1 - Math.pow(1 - clamp(t), 3);
    if (reduced) sec.classList.add('kx-static');

    let cur = 0, target = 0, raf = 0, visible = false, active = 2, lastRain = 0;
    function render() {
      const seg = cur * 3;
      const small = innerWidth < 760;
      active = Math.min(2, Math.floor(seg));
      chs.forEach((ch, i) => {
        const t = seg - i;                       // 0..1 while this chapter is on screen
        const enter = i === 0 ? 1 : clamp((t + 0.12) / 0.24);
        const leave = i === 2 ? 0 : clamp((t - 0.88) / 0.24);
        const o = enter * (1 - leave);
        ch.style.opacity = o;
        ch.style.visibility = o > 0.01 ? 'visible' : 'hidden';
        ch.style.pointerEvents = i === active ? 'auto' : 'none';
        ch.style.transform = `scale(${0.82 + 0.18 * enter + leave * 0.5})`;   // camera flies through
        $('.kx-giant', ch).style.transform = `translate(${(0.5 - t) * 30}vw, -50%)`;
      });
      const f = out(seg / 0.65);
      fans.forEach((el, i) => {
        const k = i - 2;
        el.style.transform = `translate(-50%, -50%) translate3d(${k * f * (small ? 17 : 10)}vw, ${Math.abs(k) * f * 26}px, ${-Math.abs(k) * 90 * f}px) rotateY(${-k * 14 * f}deg) rotate(${k * 4 * f}deg)`;
        el.style.zIndex = 5 - Math.abs(k);
      });
      ws.forEach((el, i) => {
        const e = out((seg - 1 + 0.12 - i * 0.14) / 0.55);
        el.style.opacity = e;
        el.style.transform = `translate(-50%, -50%) translate3d(${(i - 1) * (small ? 5 : 7)}vw, ${(i - 1) * 46 + (1 - e) * 300}px, ${(i - 2) * 110 - (1 - e) * 900}px) rotateY(${-22 + (1 - e) * 60}deg) rotateX(${7 - (1 - e) * 30}deg)`;
      });
      paths.forEach((p, i) => { p.style.strokeDashoffset = 1 - out((seg - 2 - i * 0.12) / 0.45); });
      tabs.forEach((s, i) => s.classList.toggle('on', i === active));
      bar.style.transform = `scaleX(${cur})`;
    }
    function rain(now) {
      if (active !== 2 || now - lastRain < 70) return;
      lastRain = now;
      if (canvas.width !== canvas.clientWidth) { canvas.width = canvas.clientWidth; canvas.height = canvas.clientHeight; }
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = 'rgba(0,0,0,.2)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = 'rgba(198,240,106,.55)';
      ctx.font = '12px monospace';
      for (let n = 0; n < 45; n++) {
        ctx.fillText('0123456789ABCDEF'[Math.random() * 16 | 0], (Math.random() * canvas.width / 14 | 0) * 14, (Math.random() * canvas.height / 16 | 0) * 16);
      }
    }
    function measure() {
      const r = sec.getBoundingClientRect();
      target = clamp(-r.top / Math.max(1, r.height - innerHeight));
    }
    function loop(now) {
      measure();
      cur += (target - cur) * 0.12;
      render();
      rain(now);
      raf = visible ? requestAnimationFrame(loop) : 0;
    }
    if (reduced) { cur = 0.95; render(); chs.forEach((c) => c.removeAttribute('style')); return; }
    new IntersectionObserver(([en]) => {
      visible = en.isIntersecting;
      if (visible && !raf) { measure(); cur = target; raf = requestAnimationFrame(loop); }
    }).observe(sec);
    measure(); cur = target; render();
    if (window.ScrollTrigger) window.ScrollTrigger.refresh();   // page got longer
  }

  /* 3) border light on cards */
  function glow() {
    if (!fine) return;
    $$('.gallery-card, .web-project-media, .work-preview-card, .contact-card, .about-card, .contact-form-panel, .highlight, .web-service-pill, .page-cta')
      .forEach((el) => {
        if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
        el.classList.add('kx-host');
        const g = document.createElement('span');
        g.className = 'kx-glow';
        g.setAttribute('aria-hidden', 'true');
        el.appendChild(g);
        el.addEventListener('pointermove', (e) => {
          const r = el.getBoundingClientRect();
          el.style.setProperty('--kx', e.clientX - r.left + 'px');
          el.style.setProperty('--ky', e.clientY - r.top + 'px');
        }, { passive: true });
      });
  }

  /* 4) scroll-lit sentences */
  function litText() {
    if (reduced) return;
    const blocks = $$('.about-intro, .branding-headline').map((el) => {
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      const nodes = [], words = [];
      while (walker.nextNode()) nodes.push(walker.currentNode);
      nodes.forEach((node) => {
        const frag = document.createDocumentFragment();
        node.textContent.split(/(\s+)/).forEach((part) => {
          if (!part.trim()) { frag.append(part); return; }
          const s = document.createElement('span');
          s.className = 'kx-word';
          s.textContent = part;
          words.push(s);
          frag.append(s);
        });
        node.replaceWith(frag);
      });
      return { el, words };
    });
    if (!blocks.length) return;
    function update() {
      const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 4;
      blocks.forEach(({ el, words }) => {
        const r = el.getBoundingClientRect();
        const p = atEnd ? 1 : Math.max(0, Math.min(1, (innerHeight * 0.88 - r.top) / (innerHeight * 0.45 + r.height * 0.5)));
        const k = Math.round(p * words.length);
        words.forEach((w, i) => {
          w.classList.toggle('kx-lit', i < k);
          w.classList.toggle('kx-edge', i === k - 1 && k < words.length);
        });
      });
    }
    addEventListener('scroll', update, { passive: true });
    addEventListener('resize', update);
    update();
  }

  /* 5) light beam at the top of each section */
  function beams() {
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.classList.add('kx-on');
      io.unobserve(en.target);
    }), { rootMargin: '0px 0px -15% 0px' });
    $$('main section:not(.hero):not(.page-hero), .site-footer').forEach((sec) => {
      const b = document.createElement('div');
      b.className = 'kx-beam';
      b.setAttribute('aria-hidden', 'true');
      if (getComputedStyle(sec).position === 'static') sec.style.position = 'relative';
      sec.prepend(b);
      io.observe(b);
    });
  }

  /* 6) the finale: "Let's create something great." with physics and liquid fill */
  function finale() {
    const contact = $('#contact'), wrap = contact && $('.contact-wrap', contact);
    const old = contact && $('.contact-intro .section-title', contact);
    if (!wrap || !old) return;
    const box = document.createElement('div');
    box.className = 'kx-finale';
    const eyebrow = $('.contact-intro .eyebrow', contact);
    if (eyebrow) box.append(eyebrow);
    const h = document.createElement('h2');
    h.setAttribute('aria-label', "Let's create something great.");
    h.innerHTML = ["Let's create", 'something great.'].map((line, i) =>
      `<span class="kx-line${i ? ' kx-liquid' : ''}" aria-hidden="true">${line.split(' ').map((w) =>
        `<span class="kx-w">${[...w].map((c) => `<span class="kx-l">${c}</span>`).join('')}</span>`).join('')}</span>`).join('');
    const hint = document.createElement('p');
    hint.className = 'kx-hint';
    hint.textContent = fine ? 'Move over the words. Click to break them.' : 'Tap the words.';
    const fx = document.createElement('canvas');
    fx.setAttribute('aria-hidden', 'true');
    box.append(h, hint, fx);
    wrap.before(box);
    old.style.display = 'none';

    const lines = $$('.kx-line', h);
    const letters = $$('.kx-l', h).map((el) => ({ el, liquid: !!el.closest('.kx-liquid'), x: 0, y: 0, vx: 0, vy: 0, r: 0, vr: 0, hx: 0, hy: 0, at: 0 }));
    const ctx = fx.getContext('2d');
    let sparks = [], mx = -999, my = -999, start = 0, visible = false, raf = 0;

    function fit() {
      h.style.fontSize = '100px';
      const widest = Math.max(...lines.map((l) => l.offsetWidth));
      if (widest) h.style.fontSize = Math.min(170, 100 * (box.clientWidth * 0.98) / widest) + 'px';
      const base = box.getBoundingClientRect();
      letters.forEach((p) => {
        const r = p.el.getBoundingClientRect();
        p.hx = r.left - base.left - p.x + r.width / 2;
        p.hy = r.top - base.top - p.y + r.height / 2;
        p.left = p.el.offsetLeft;
      });
      fx.width = box.clientWidth;
      fx.height = box.clientHeight;
    }
    function paint(now) {
      const em = parseFloat(h.style.fontSize);
      const rise = reduced ? 1 : Math.min(1, Math.max(0, (now - start - 900) / 1800));
      letters.forEach((p, i) => {
        if (!p.liquid) return;
        p.el.style.backgroundPosition = `${(reduced ? 0 : now * 0.05) - p.left}px ${em * (1.1 - 0.68 * rise) + Math.sin(now / 500 + i * 0.5) * em * 0.03}px, 0 0`;
      });
    }
    function loop(now) {
      const t = now - start;
      letters.forEach((p) => {
        if (t < p.at) return;
        p.el.style.opacity = 1;
        const dx = p.hx + p.x - mx, dy = p.hy + p.y - my, d = Math.hypot(dx, dy);
        if (d < 120 && d > 0.1) {
          const f = (1 - d / 120) * 5;
          p.vx += (dx / d) * f; p.vy += (dy / d) * f; p.vr += (dx / d) * f * 0.8;
        }
        p.vx = (p.vx - p.x * 0.06) * 0.84; p.vy = (p.vy - p.y * 0.06) * 0.84; p.vr = (p.vr - p.r * 0.06) * 0.84;
        p.x += p.vx; p.y += p.vy; p.r += p.vr;
        p.el.style.transform = `translate(${p.x}px, ${p.y}px) rotate(${p.r}deg)`;
      });
      paint(now);
      ctx.clearRect(0, 0, fx.width, fx.height);
      sparks = sparks.filter((s) => s.life > 0);
      sparks.forEach((s) => {
        s.x += s.vx; s.y += s.vy; s.vy += 0.25; s.vx *= 0.97; s.life -= 0.018;
        ctx.strokeStyle = s.c; ctx.globalAlpha = Math.max(0, s.life); ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x - s.vx * 2.5, s.y - s.vy * 2.5); ctx.stroke();
      });
      ctx.globalAlpha = 1;
      raf = visible ? requestAnimationFrame(loop) : 0;
    }
    const local = (e) => { const r = box.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    h.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') [mx, my] = local(e); });
    h.addEventListener('pointerleave', () => { mx = my = -999; });
    h.addEventListener('click', (e) => {
      if (reduced) return;
      const [cx, cy] = local(e);
      letters.forEach((p) => {
        const dx = p.hx - cx, dy = p.hy - cy, d = Math.hypot(dx, dy) || 1, f = 900 / (d + 30);
        p.vx += (dx / d) * f; p.vy += (dy / d) * f; p.vr += (Math.random() - 0.5) * 60;
      });
      for (let i = 0; i < 90; i++) {
        const a = Math.random() * Math.PI * 2, v = 4 + Math.random() * 12;
        sparks.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 4, life: 1, c: ['#c6f06a', '#8ee6b8', '#ffffff'][i % 3] });
      }
    });

    const ready = document.fonts ? document.fonts.ready : Promise.resolve();
    ready.then(() => {
      fit();
      addEventListener('resize', fit);
      if (reduced) { start = 0; paint(1e6); return; }
      letters.forEach((p, i) => { p.el.style.opacity = 0; p.y = -260 - Math.random() * 200; p.r = Math.random() * 90 - 45; p.at = i * 55; });
      paint(0);
      new IntersectionObserver(([en]) => {
        visible = en.isIntersecting;
        if (!visible) return;
        if (!start) start = performance.now();
        if (!raf) raf = requestAnimationFrame(loop);
      }, { threshold: 0.35 }).observe(h);
      if (window.ScrollTrigger) window.ScrollTrigger.refresh();
    });
  }

  /* 7) About photo splits into three slices: Security, Developer, Designer */
  function slices() {
    const wrap = $('.about-image-wrap'), img = $('.about-image'), content = $('.about-content');
    if (!wrap || !img || !content || reduced) return;
    // [label, icon, index of the About paragraph this slice belongs to]
    const faces = [
      ['Security', '<svg viewBox="0 0 60 60"><path d="M30 6 50 14v14c0 13-8 22-20 27-12-5-20-14-20-27V14ZM21 30l7 7 12-14"/></svg>', 2],
      ['Developer', '<svg viewBox="0 0 60 60"><path d="M20 16 6 30l14 14M40 16l14 14-14 14M35 10 25 50"/></svg>', 1],
      ['Designer', '<svg viewBox="0 0 60 60"><path d="M6 48C16 6 44 6 54 48M6 12h48"/><circle cx="6" cy="48" r="3"/><circle cx="54" cy="48" r="3"/><circle cx="30" cy="16" r="3"/></svg>', 0]
    ];
    const box = document.createElement('div');
    box.className = 'kx-slices';
    box.innerHTML = faces.map(([name, icon], i) => {
      const pic = `<img src="${img.getAttribute('src')}" alt="" style="left:${-100 * i}%">`;
      return `<div class="kx-slice"><div class="kx-flip"><div class="kx-face">${pic}</div>
        <div class="kx-face kx-back kx-b${i}">${pic}${icon}<b>${name}</b></div></div></div>`;
    }).join('');
    box.setAttribute('aria-hidden', 'true');
    wrap.appendChild(box);
    const flips = $$('.kx-flip', box);
    // Each slice belongs to its matching part of the About copy
    const parts = $$('.about-intro, .about-text', content);
    function update() {
      const stacked = innerWidth <= 980;
      const wrapRect = wrap.getBoundingClientRect();
      const p = (innerHeight * 0.6 - wrapRect.top) / (innerHeight * 0.55);
      flips.forEach((f, i) => {
        const order = faces[i][2];
        let t;
        if (stacked) {
          // On mobile the photo sits above the text: flip while it is still in view
          t = Math.max(0, Math.min(1, (p - order * 0.25) / 0.35));
        } else {
          const part = parts[order];
          if (!part) return;
          const r = part.getBoundingClientRect();
          const eye = innerHeight * 0.55;
          t = Math.max(0, Math.min(1, (eye - (r.bottom - r.height * 0.3)) / Math.max(r.height * 0.9, 90)));
        }
        f.style.transform = `rotateY(${t * 180}deg)`;
      });
    }
    addEventListener('scroll', update, { passive: true });
    addEventListener('resize', update);
    update();
  }

  /* 8) the message folds into a paper plane, then the email app opens */
  function plane() {
    const form = $('#contactForm');
    if (!form || reduced) return;
    let flying = false, pass = false;
    // capture on document so this runs before the original submit handler
    document.addEventListener('submit', (e) => {
      if (e.target !== form || pass) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      if (!flying) fly();
    }, true);

    function fly() {
      flying = true;
      const r = form.getBoundingClientRect();
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const sheet = document.createElement('div');
      sheet.className = 'kx-sheet';
      sheet.textContent = form.elements.message.value.slice(0, 220);
      Object.assign(sheet.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
      const bird = document.createElement('div');
      bird.className = 'kx-bird';
      bird.innerHTML = '<svg viewBox="0 0 120 80"><path fill="#f5f5f1" d="M120 40 0 0l30 40Z"/><path fill="#cfd4cc" d="M120 40 30 40 0 80Z"/><path fill="#9aa592" d="M30 40 44 62l16-13Z"/></svg>';
      const cv = document.createElement('canvas');
      cv.className = 'kx-trailfx';
      cv.width = innerWidth; cv.height = innerHeight;
      document.body.append(cv, sheet, bird);
      form.style.opacity = '0';
      const ctx = cv.getContext('2d');

      sheet.animate([
        { clipPath: 'polygon(0 0, 50% 0, 100% 0, 100% 100%, 0 100%)', transform: 'none' },
        { clipPath: 'polygon(0 22%, 50% 0, 100% 22%, 100% 100%, 0 100%)', transform: 'scale(.8)', offset: 0.35 },
        { clipPath: 'polygon(0 30%, 100% 50%, 100% 50%, 30% 50%, 0 70%)', transform: 'scale(.3)', opacity: 1, offset: 0.85 },
        { clipPath: 'polygon(0 30%, 100% 50%, 100% 50%, 30% 50%, 0 70%)', transform: 'scale(.22)', opacity: 0 }
      ], { duration: 800, easing: 'cubic-bezier(.6,0,.3,1)', fill: 'forwards' });

      // curve: dips back, loops up and leaves through the top right corner
      const P = [[cx, cy], [cx - innerWidth * 0.35, cy + 180], [cx - 80, -80], [innerWidth + 200, -120]];
      const at = (t, k) => {
        const u = 1 - t;
        return u * u * u * P[0][k] + 3 * u * u * t * P[1][k] + 3 * u * t * t * P[2][k] + t * t * t * P[3][k];
      };
      const trail = [];
      let start = 0;
      function frame(now) {
        if (!start) start = now;
        const t = Math.min(1, (now - start) / 1300), k = t * t * (3 - 2 * t);
        const x = at(k, 0), y = at(k, 1);
        const angle = Math.atan2(at(Math.min(1, k + 0.01), 1) - at(Math.max(0, k - 0.01), 1), at(Math.min(1, k + 0.01), 0) - at(Math.max(0, k - 0.01), 0));
        bird.style.opacity = '1';
        bird.style.transform = `translate(${x - 60}px, ${y - 40}px) rotate(${angle}rad) scale(${1.2 - k * 0.5})`;
        trail.push([x, y]);
        if (trail.length > 24) trail.shift();
        ctx.clearRect(0, 0, cv.width, cv.height);
        ctx.lineCap = 'round';
        ctx.shadowColor = '#c6f06a';
        ctx.shadowBlur = 14;
        for (let i = 1; i < trail.length; i++) {
          ctx.strokeStyle = `rgba(198,240,106,${i / trail.length})`;
          ctx.lineWidth = (i / trail.length) * 6;
          ctx.beginPath(); ctx.moveTo(...trail[i - 1]); ctx.lineTo(...trail[i]); ctx.stroke();
        }
        if (t < 1) requestAnimationFrame(frame);
      }
      setTimeout(() => requestAnimationFrame(frame), 700);

      // timers, not animation frames, so the email still opens in a background tab
      setTimeout(() => {
        pass = true;
        form.requestSubmit();      // hands over to the original handler
        pass = false;
        cv.remove(); sheet.remove(); bird.remove();
        form.style.opacity = '';
        flying = false;
      }, 2100);
    }
  }

  function init() { slices(); plane(); finale(); story(); glow(); litText(); beams(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
