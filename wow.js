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

  function init() { story(); glow(); litText(); beams(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
