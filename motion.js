/**
 * KHALED ELOUFY PORTFOLIO — CINEMATIC MOTION LAYER
 * Curated, cohesive GSAP + ScrollTrigger + Lenis + lazy Three.js enhancements.
 * One signature motion per section — refined, never noisy.
 */
(() => {
  'use strict';

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGSAP = !prefersReduced && typeof window.gsap !== 'undefined';
  const hasScrollTrigger = hasGSAP && typeof window.ScrollTrigger !== 'undefined';
  const isFinePointer = window.matchMedia('(pointer: fine)').matches;
  const isDesktop = window.matchMedia('(min-width: 1024px) and (pointer: fine)').matches;

  // Fall back cleanly to script.js baseline if GSAP/ScrollTrigger or reduced motion
  if (!hasGSAP || !hasScrollTrigger) return;

  document.body.classList.add('enhanced-motion');
  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;
  gsap.registerPlugin(ScrollTrigger);

  const $ = (s, ctx = document) => ctx.querySelector(s);
  const $$ = (s, ctx = document) => Array.from(ctx.querySelectorAll(s));
  const clamp = (v, min, max) => Math.min(Math.max(v, min), max);

  /* -------------------- LENIS + GSAP TICKER -------------------- */
  let lenis = null;
  function initLenis() {
    if (typeof window.Lenis === 'undefined') return;
    lenis = new window.Lenis({
      duration: 0.8,
      smoothWheel: true,
      touchMultiplier: 1.1
    });
    window.__lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  /* -------------------- SHARED HELPERS -------------------- */
  const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/<>#*';

  function scramble(el, finalText, duration = 800) {
    if (!el || !finalText) return;
    const total = Math.ceil(duration / 32);
    let frame = 0;
    const timer = setInterval(() => {
      frame++;
      const locked = Math.floor((frame / total) * finalText.length);
      el.textContent = finalText.split('').map((ch, i) => {
        if (ch === ' ' || ch === '&' || ch === '.' || ch === '-') return ch;
        if (i < locked) return ch;
        return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
      }).join('');
      if (frame >= total) {
        clearInterval(timer);
        el.textContent = finalText;
      }
    }, 32);
  }

  function splitChars(el) {
    if (el.dataset.splitReady) return $$('.char', el);
    const raw = el.textContent.trim();
    if (!raw) return [];
    el.innerHTML = raw.split('').map(ch =>
      ch === ' ' ? '<span class="char">&nbsp;</span>' : `<span class="char">${ch}</span>`
    ).join('');
    el.dataset.splitReady = '1';
    return $$('.char', el);
  }

  /* -------------------- SPLIT TEXT (ALL PAGES) -------------------- */
  function initSplitTexts() {
    // Split first so script.js hero timeline can target the characters too
    $$('.split-text').forEach(splitChars);

    // Hero title and inner page hero are owned by their intro timelines
    const targets = $$('.split-text').filter(el => !el.closest('.hero-title, .page-hero'));
    targets.forEach(el => {
      const chars = $$('.char', el);
      if (!chars.length) return;
      el.classList.add('split-mask');
      gsap.set(chars, {
        y: '0.7em',
        opacity: 0,
        rotateX: -24,
        transformOrigin: '50% 100%'
      });
      ScrollTrigger.create({
        trigger: el.parentElement || el,
        start: 'top 90%',
        once: true,
        onEnter: () => gsap.to(chars, {
          y: 0,
          opacity: 1,
          rotateX: 0,
          stagger: 0.024,
          duration: 0.72,
          ease: 'power3.out',
          overwrite: true
        })
      });
    });
  }

  /* -------------------- SCROLL REVEALS -------------------- */
  function initScrollReveals() {
    const reveals = $$('.reveal').filter(el =>
      !el.closest('.hero') &&
      !el.matches('.gallery-item, .web-project, .work-preview-card, .contact-card, .page-cta')
    );
    if (!reveals.length) return;

    gsap.set(reveals, { autoAlpha: 0, y: 32, filter: 'blur(5px)' });
    ScrollTrigger.batch(reveals, {
      start: 'top 90%',
      once: true,
      onEnter: batch => gsap.to(batch, {
        autoAlpha: 1,
        y: 0,
        filter: 'blur(0px)',
        stagger: 0.085,
        duration: 0.85,
        ease: 'power3.out',
        overwrite: true
      })
    });
  }

  /* -------------------- DYNAMIC ATMOSPHERE -------------------- */
  function initAtmosphere() {
    const root = document.documentElement;
    let tx = 50, ty = 40, cx = 50, cy = 40, raf = null;

    if (isFinePointer) {
      window.addEventListener('mousemove', (e) => {
        tx = (e.clientX / window.innerWidth) * 100;
        ty = (e.clientY / window.innerHeight) * 100;
        if (!raf) raf = requestAnimationFrame(tick);
      }, { passive: true });
    }

    function tick() {
      cx += (tx - cx) * 0.08;
      cy += (ty - cy) * 0.08;
      root.style.setProperty('--pointer-x', cx.toFixed(2) + '%');
      root.style.setProperty('--pointer-y', cy.toFixed(2) + '%');
      if (Math.abs(tx - cx) > 0.1 || Math.abs(ty - cy) > 0.1) {
        raf = requestAnimationFrame(tick);
      } else {
        raf = null;
      }
    }

    // Ambient orbs follow scroll + mouse gently
    const orbs = $$('.orb');
    if (orbs.length && isFinePointer) {
      const setters = orbs.map((orb, i) => ({
        x: gsap.quickTo(orb, 'x', { duration: 1.4, ease: 'power2.out' }),
        y: gsap.quickTo(orb, 'y', { duration: 1.4, ease: 'power2.out' }),
        depth: (i + 1) * 10
      }));
      window.addEventListener('mousemove', (e) => {
        const nx = (e.clientX / window.innerWidth) - 0.5;
        const ny = (e.clientY / window.innerHeight) - 0.5;
        setters.forEach(s => { s.x(-nx * s.depth); s.y(-ny * s.depth); });
      }, { passive: true });
    }
  }

  /* -------------------- ENHANCED CURSOR -------------------- */
  function initCursor() {
    const dot = $('.cursor-dot');
    const ring = $('.cursor-ring');
    if (!dot || !ring || !isFinePointer) return;

    const trail = [];
    const TRAIL_COUNT = 5;
    for (let i = 0; i < TRAIL_COUNT; i++) {
      const d = document.createElement('div');
      d.className = 'cursor-trail-dot';
      d.style.opacity = '0';
      document.body.appendChild(d);
      trail.push({ el: d, x: 0, y: 0 });
    }

    const label = document.createElement('div');
    label.className = 'cursor-label';
    document.body.appendChild(label);

    let mx = -100, my = -100;
    let rx = -100, ry = -100;
    let lx = -100, ly = -100;
    let magnetEl = null;
    let labelText = '';
    let raf = null;

    function labelFor(el) {
      if (!el) return '';
      if (el.closest('.gallery-card, .web-project-media, [data-lightbox]')) return 'VIEW';
      if (el.closest('.work-preview-card')) return 'EXPLORE';
      if (el.closest('.page-cta .btn, .hero-actions .btn-primary')) return 'START';
      return '';
    }

    function animate() {
      let targetX = mx;
      let targetY = my;
      if (magnetEl && magnetEl.isConnected) {
        const r = magnetEl.getBoundingClientRect();
        targetX += (r.left + r.width / 2 - mx) * 0.22;
        targetY += (r.top + r.height / 2 - my) * 0.22;
      }
      rx += (targetX - rx) * 0.18;
      ry += (targetY - ry) * 0.18;
      ring.style.left = rx + 'px';
      ring.style.top = ry + 'px';

      lx += (mx + 38 - lx) * 0.2;
      ly += (my - 36 - ly) * 0.2;
      label.style.left = lx + 'px';
      label.style.top = ly + 'px';

      let px = mx, py = my;
      const speed = Math.hypot(mx - rx, my - ry);
      trail.forEach((t, i) => {
        t.x += (px - t.x) * 0.35;
        t.y += (py - t.y) * 0.35;
        t.el.style.left = t.x + 'px';
        t.el.style.top = t.y + 'px';
        t.el.style.opacity = clamp((speed / 26) * (1 - i / TRAIL_COUNT) * 0.55, 0, 0.5).toFixed(2);
        px = t.x;
        py = t.y;
      });

      const delta = Math.abs(targetX - rx) + Math.abs(targetY - ry) + Math.abs(mx + 38 - lx);
      if (delta > 0.3) raf = requestAnimationFrame(animate);
      else raf = null;
    }

    function kick() { if (!raf) raf = requestAnimationFrame(animate); }

    window.addEventListener('mousemove', (e) => {
      mx = e.clientX;
      my = e.clientY;
      dot.style.left = mx + 'px';
      dot.style.top = my + 'px';
      document.body.classList.add('cursor-active');
      kick();
    }, { passive: true });

    window.addEventListener('mouseleave', () => document.body.classList.remove('cursor-active'));
    window.addEventListener('mouseenter', () => document.body.classList.add('cursor-active'));

    const hoverTargets = 'a, button, .gallery-card, .web-project-media, .brand-service, .highlight, .contact-card, .social-pill, input, textarea';
    document.addEventListener('mouseover', (e) => {
      const magnetic = e.target.closest('.magnetic');
      magnetEl = magnetic && !magnetic.classList.contains('contact-card') ? magnetic : null;
      if (e.target.closest(hoverTargets)) document.body.classList.add('cursor-hover');
      const nextLabel = labelFor(e.target);
      if (nextLabel !== labelText) {
        labelText = nextLabel;
        if (labelText) {
          label.textContent = labelText;
          gsap.to(label, { autoAlpha: 1, scale: 1, duration: 0.28, ease: 'back.out(2)', overwrite: true });
          document.body.classList.add('cursor-has-label');
        } else {
          gsap.to(label, { autoAlpha: 0, scale: 0.7, duration: 0.2, overwrite: true });
          document.body.classList.remove('cursor-has-label');
        }
      }
    });

    document.addEventListener('mouseout', (e) => {
      if (e.target.closest(hoverTargets)) document.body.classList.remove('cursor-hover');
      magnetEl = null;
      if (labelText && !labelFor(e.relatedTarget)) {
        labelText = '';
        gsap.to(label, { autoAlpha: 0, scale: 0.7, duration: 0.2, overwrite: true });
        document.body.classList.remove('cursor-has-label');
      }
    });
  }

  /* -------------------- CINEMATIC PAGE TRANSITIONS -------------------- */
  function initPageTransitions() {
    const overlay = $('#pageTransition');
    const mark = $('.transition-mark');
    if (!overlay) return;

    gsap.set(overlay, { scaleY: 1, clipPath: 'circle(150% at 50% 50%)', opacity: 1 });
    if (mark) gsap.set(mark, { autoAlpha: 1, scale: 0.92, rotation: -6 });

    // Entrance: circular iris opens into the page
    gsap.timeline()
      .to(overlay, { clipPath: 'circle(0% at 50% 50%)', duration: 0.78, ease: 'power3.inOut' }, 0.12)
      .to(mark, { autoAlpha: 0, scale: 1.15, rotation: 0, duration: 0.34, ease: 'power2.in' }, 0.2);

    // Exit: liquid iris closes from the click point
    $$('a[href]').forEach(link => {
      const href = link.getAttribute('href') || '';
      if (href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:') ||
          link.target === '_blank' || href.includes('wa.me')) return;
      if (!/\.(html?)(\b|$)/.test(href)) return;
      if (href.split('#')[0].split('/').pop() === (window.location.pathname.split('/').pop() || 'index.html')) return;

      link.addEventListener('click', (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        const x = clamp((e.clientX / window.innerWidth) * 100, 0, 100);
        const y = clamp((e.clientY / window.innerHeight) * 100, 0, 100);
        gsap.set(overlay, { clipPath: `circle(0% at ${x}% ${y}%)`, opacity: 1, filter: 'blur(0px)' });
        gsap.set(mark, { autoAlpha: 0, scale: 0.72, rotation: -14 });
        let navigated = false;
        const go = () => {
          if (navigated) return;
          navigated = true;
          window.location.href = href;
        };
        gsap.timeline({ onComplete: go })
          .to(overlay, { clipPath: `circle(150% at ${x}% ${y}%)`, duration: 0.62, ease: 'power3.inOut' }, 0)
          .to(overlay, { filter: 'blur(5px)', duration: 0.3, yoyo: true, repeat: 1 }, 0.14)
          .to(mark, { autoAlpha: 1, scale: 1, rotation: 0, duration: 0.36, ease: 'power3.out' }, 0.12);
        // Safety net if the tab throttles rAF during the wipe
        setTimeout(go, 780);
      });
    });
  }

  /* -------------------- SHARED REVEAL HOOK (FROM script.js) -------------------- */
  let introPlayed = false;
  window.__portfolioOnReveal = function () {
    if (introPlayed) return;
    introPlayed = true;

    const heroEyebrow = $('.hero-copy .eyebrow-text');
    if (heroEyebrow) scramble(heroEyebrow, heroEyebrow.textContent.trim(), 850);

    const pageHero = $('.page-hero');
    if (pageHero) {
      const eyebrow = $('.page-hero .eyebrow-text', pageHero);
      if (eyebrow) scramble(eyebrow, eyebrow.textContent.trim(), 700);
      const chars = $$('.page-hero .split-text .char');
      const meta = $$('.page-hero-meta .page-meta-item');
      const lead = $('.page-hero-lead');
      const tl = gsap.timeline({
        defaults: { ease: 'power3.out' },
        onComplete: () => gsap.set(chars, { y: 0, opacity: 1, rotateX: 0, filter: 'none' })
      });
      tl.to(chars, { y: 0, opacity: 1, rotateX: 0, stagger: 0.022, duration: 0.68 }, 0)
        .to(lead, { autoAlpha: 1, y: 0, duration: 0.65 }, 0.5)
        .to(meta, { autoAlpha: 1, y: 0, duration: 0.55, stagger: 0.07 }, 0.65);
    }
  };

  // Safety net if the preloader never calls the hook
  setTimeout(() => { if (typeof window.__portfolioOnReveal === 'function') window.__portfolioOnReveal(); },
    window.__particlePreloaderActive ? 11000 : 3600);

  /* -------------------- HOME HERO EXTRAS -------------------- */
  function initHeroExtras() {
    const hero = $('.hero');
    if (!hero) return;

    // Giant background words parallax with mouse + scroll
    const words = $$('.bg-word');
    if (isFinePointer && words.length) {
      const setters = words.map((w, i) => ({
        x: gsap.quickTo(w, 'x', { duration: 1.2, ease: 'power2.out' }),
        y: gsap.quickTo(w, 'y', { duration: 1.2, ease: 'power2.out' }),
        dir: i % 2 === 0 ? 1 : -1
      }));
      hero.addEventListener('mousemove', (e) => {
        const r = hero.getBoundingClientRect();
        const nx = (e.clientX - r.left) / r.width - 0.5;
        const ny = (e.clientY - r.top) / r.height - 0.5;
        setters.forEach(s => { s.x(nx * 26 * s.dir); s.y(ny * 18 * s.dir); });
      }, { passive: true });
    }

    // Dramatic yet subtle zoom-out on scroll
    const grid = $('.hero-grid');
    if (grid) {
      gsap.to(grid, {
        scale: 0.965,
        y: 28,
        ease: 'none',
        scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true }
      });
    }

    // Marquee reacts to scroll velocity without breaking its CSS loop
    const marquee = $('.marquee');
    if (marquee) {
      let reset;
      ScrollTrigger.create({
        onUpdate: (self) => {
          const skew = clamp(self.getVelocity() / -900, -4, 4);
          gsap.to(marquee, { skewX: skew, duration: 0.35, overwrite: true, onComplete: () => {
            clearTimeout(reset);
            reset = setTimeout(() => gsap.to(marquee, { skewX: 0, duration: 0.5, ease: 'power2.out' }), 80);
          }});
        }
      });
    }

    initWebGLHero();
  }

  /* -------------------- LAZY THREE.JS HERO SCENE -------------------- */
  function initWebGLHero() {
    const layer = $('#webglHeroLayer');
    if (!layer || !isDesktop) return;

    let visible = true;
    const io = new IntersectionObserver(entries => { visible = entries[0].isIntersecting; }, { threshold: 0 });
    io.observe(layer);

    const loadThree = () => {
      if (window.THREE) { build(); return; }
      const s = document.createElement('script');
      s.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
      s.onload = build;
      s.onerror = () => layer.remove();
      document.head.appendChild(s);
    };

    function build() {
      const THREE = window.THREE;
      if (!THREE) { layer.remove(); return; }
      try {
        const size = Math.max(layer.clientWidth || 420, 320);
        const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
        renderer.setSize(size, size);
        layer.appendChild(renderer.domElement);

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
        camera.position.z = 5.6;

        const group = new THREE.Group();
        scene.add(group);

        // Liquid-chrome faceted core
        const coreGeo = new THREE.IcosahedronGeometry(1.02, 1);
        const coreMat = new THREE.MeshStandardMaterial({
          color: 0x171c22,
          metalness: 0.9,
          roughness: 0.2,
          flatShading: true,
          emissive: 0x1a2608,
          emissiveIntensity: 0.35
        });
        const core = new THREE.Mesh(coreGeo, coreMat);
        group.add(core);

        const edges = new THREE.LineSegments(
          new THREE.EdgesGeometry(coreGeo),
          new THREE.LineBasicMaterial({ color: 0xc6f06a, transparent: true, opacity: 0.3 })
        );
        core.add(edges);

        // Minimal neon orbit ring
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(1.62, 0.008, 6, 96),
          new THREE.MeshBasicMaterial({ color: 0xc6f06a, transparent: true, opacity: 0.42 })
        );
        ring.rotation.x = 1.1;
        group.add(ring);

        // Sparse 3D particles
        const pts = [];
        for (let i = 0; i < 110; i++) {
          const theta = Math.random() * Math.PI * 2;
          const phi = Math.acos(2 * Math.random() - 1);
          const r = 1.5 + Math.random() * 1.3;
          pts.push(r * Math.sin(phi) * Math.cos(theta), r * Math.sin(phi) * Math.sin(theta), r * Math.cos(phi));
        }
        const pGeo = new THREE.BufferGeometry();
        pGeo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
        const points = new THREE.Points(pGeo, new THREE.PointsMaterial({
          color: 0xc6f06a, size: 0.022, transparent: true, opacity: 0.55
        }));
        group.add(points);

        scene.add(new THREE.AmbientLight(0x202830, 0.9));
        const lime = new THREE.PointLight(0xc6f06a, 2.4, 12);
        lime.position.set(3, 2, 3);
        scene.add(lime);
        const mint = new THREE.PointLight(0x8ee6b8, 1.5, 12);
        mint.position.set(-3, -2, 2);
        scene.add(mint);
        const key = new THREE.DirectionalLight(0xffffff, 0.75);
        key.position.set(0, 4, 2);
        scene.add(key);

        gsap.to(layer, { opacity: 0.58, duration: 1.4, ease: 'power2.out' });

        let targetRX = 0, targetRY = 0;
        if (isFinePointer) {
          window.addEventListener('mousemove', (e) => {
            targetRY = ((e.clientX / window.innerWidth) - 0.5) * 0.9;
            targetRX = ((e.clientY / window.innerHeight) - 0.5) * -0.6;
          }, { passive: true });
        }

        gsap.to(camera.position, {
          z: 7.4,
          ease: 'none',
          scrollTrigger: { trigger: $('.hero'), start: 'top top', end: 'bottom top', scrub: true }
        });

        let raf = null;
        let t = 0;
        function render() {
          if (!visible || document.hidden) { raf = null; return; }
          t += 0.006;
          group.rotation.y += (targetRY + Math.sin(t) * 0.18 - group.rotation.y) * 0.045;
          group.rotation.x += (targetRX + Math.cos(t * 0.8) * 0.1 - group.rotation.x) * 0.045;
          ring.rotation.z += 0.0025;
          points.rotation.y -= 0.0012;
          renderer.render(scene, camera);
          raf = requestAnimationFrame(render);
        }
        function kick() { if (!raf) raf = requestAnimationFrame(render); }

        new IntersectionObserver(entries => {
          visible = entries[0].isIntersecting;
          if (visible) kick();
        }, { threshold: 0 }).observe(layer);
        document.addEventListener('visibilitychange', () => { if (!document.hidden) kick(); });
        window.addEventListener('resize', () => {
          const s = Math.max(layer.clientWidth || 420, 320);
          renderer.setSize(s, s);
          camera.aspect = 1;
          camera.updateProjectionMatrix();
        });
        kick();
      } catch (err) {
        layer.remove();
      }
    }

    // Lazy load after the intro has settled
    setTimeout(loadThree, 2000);
  }

  /* -------------------- ABOUT -------------------- */
  function initAboutMotion() {
    const about = $('.about');
    if (!about) return;

    const imageWrap = $('.about-image-wrap');
    const image = $('.about-image');
    if (imageWrap) {
      gsap.fromTo(imageWrap,
        { clipPath: 'inset(14% 10% 14% 10% round 18px)', scale: 0.96 },
        {
          clipPath: 'inset(0% 0% 0% 0% round 18px)',
          scale: 1,
          ease: 'none',
          scrollTrigger: { trigger: '.about-visual', start: 'top 88%', end: 'top 32%', scrub: 0.8 }
        }
      );
    }
    if (image) {
      gsap.fromTo(image,
        { yPercent: -5, scale: 1.1 },
        {
          yPercent: 5,
          ease: 'none',
          scrollTrigger: { trigger: '.about-visual', start: 'top bottom', end: 'bottom top', scrub: true }
        }
      );
    }

    const line = $('.signature-line');
    if (line) {
      gsap.fromTo(line, { scaleX: 0, transformOrigin: 'left' }, {
        scaleX: 1, ease: 'none',
        scrollTrigger: { trigger: '.about-signature', start: 'top 90%', end: 'top 60%', scrub: true }
      });
    }

    // Scramble "KE" monogram on card hover
    const card = $('.about-card');
    const caption = $('.caption-big');
    if (card && caption) {
      const original = caption.textContent.trim();
      card.addEventListener('mouseenter', () => scramble(caption, original, 520));
    }

    if (isFinePointer) {
      $$('.highlight').forEach(el => {
        const rx = gsap.quickTo(el, 'rotationX', { duration: 0.5, ease: 'power2.out' });
        const ry = gsap.quickTo(el, 'rotationY', { duration: 0.5, ease: 'power2.out' });
        gsap.set(el, { transformPerspective: 800 });
        el.addEventListener('mousemove', (e) => {
          const r = el.getBoundingClientRect();
          rx(((e.clientY - r.top) / r.height - 0.5) * -6);
          ry(((e.clientX - r.left) / r.width - 0.5) * 6);
        }, { passive: true });
        el.addEventListener('mouseleave', () => { rx(0); ry(0); });
      });
    }
  }

  /* -------------------- WORK PREVIEW -------------------- */
  function initWorkPreviewMotion() {
    const cards = $$('.work-preview-card');
    if (!cards.length) return;

    cards.forEach((card, i) => {
      gsap.fromTo(card,
        { autoAlpha: 0, y: 54, rotateX: 7, transformPerspective: 1100 },
        {
          autoAlpha: 1, y: 0, rotateX: 0, duration: 1, delay: i * 0.1, ease: 'power3.out',
          scrollTrigger: { trigger: card, start: 'top 88%', once: true }
        }
      );
      const img = $('.work-preview-media img', card);
      if (img) {
        gsap.fromTo(img, { yPercent: -6, scale: 1.1 }, {
          yPercent: 6, ease: 'none',
          scrollTrigger: { trigger: card, start: 'top bottom', end: 'bottom top', scrub: true }
        });
      }
    });
  }

  /* -------------------- CONTACT + FOOTER -------------------- */
  function initContactMotion() {
    if ($('#contact')) {
      $$('.contact-card').forEach((card, i) => {
        gsap.fromTo(card,
          { autoAlpha: 0, y: 30, rotateX: 6, transformPerspective: 900 },
          {
            autoAlpha: 1, y: 0, rotateX: 0, duration: 0.8, delay: i * 0.07, ease: 'power3.out',
            scrollTrigger: { trigger: '.contact-cards', start: 'top 88%', once: true }
          }
        );
      });
    }

    const footerWord = $('.logo-word-footer');
    if (footerWord) {
      gsap.fromTo(footerWord, { y: 24, opacity: 0.55, filter: 'blur(6px)' }, {
        y: -6, opacity: 1, filter: 'blur(0px)', ease: 'none',
        scrollTrigger: { trigger: '.site-footer', start: 'top bottom', end: 'bottom bottom', scrub: true }
      });
    }
  }

  /* -------------------- INNER PAGE HEROES -------------------- */
  function initInnerHeroMotion() {
    const pageHero = $('.page-hero');
    if (!pageHero) return;

    // Initial states — revealed by __portfolioOnReveal after preloader
    gsap.set($$('.page-hero .split-text .char'), {
      y: '0.75em', opacity: 0, rotateX: -24, transformOrigin: '50% 100%'
    });
    gsap.set('.page-hero-lead, .page-hero-meta .page-meta-item', { autoAlpha: 0, y: 24 });

    const bg = $('.page-hero-bg-text', pageHero);
    if (bg) {
      gsap.fromTo(bg, { xPercent: 8, yPercent: 4 }, {
        xPercent: -10, yPercent: -6, ease: 'none',
        scrollTrigger: { trigger: pageHero, start: 'top top', end: 'bottom top', scrub: true }
      });
    }
  }

  /* -------------------- BRANDING COLLAGE -------------------- */
  function initBrandingMotion() {
    const collage = $('.brand-collage');
    if (!collage) return;

    const main = $('.brand-collage-main');
    if (main) {
      gsap.fromTo(main, { clipPath: 'inset(10% 10% 10% 10% round 16px)' }, {
        clipPath: 'inset(0% 0% 0% 0% round 16px)', ease: 'none',
        scrollTrigger: { trigger: collage, start: 'top 85%', end: 'top 35%', scrub: 0.7 }
      });
    }

    const imgs = $$('.brand-collage .brand-img');
    imgs.forEach((img, i) => {
      gsap.fromTo(img, { yPercent: -5 - i * 2, scale: 1.1 }, {
        yPercent: 5 + i * 2, ease: 'none',
        scrollTrigger: { trigger: collage, start: 'top bottom', end: 'bottom top', scrub: true }
      });
    });
  }

  /* -------------------- GALLERY + 3D TILT + FILTER -------------------- */
  function initGalleryMotion() {
    const items = $$('.gallery-item[data-category]');
    const buttons = $$('.filter-btn[data-filter]');

    items.forEach((item, i) => {
      gsap.fromTo(item,
        { autoAlpha: 0, y: 40, clipPath: 'inset(0% 0% 100% 0% round 18px)' },
        {
          autoAlpha: 1, y: 0, clipPath: 'inset(0% 0% 0% 0% round 18px)',
          duration: 0.85, ease: 'power3.out',
          scrollTrigger: { trigger: item, start: 'top 92%', once: true }
        }
      );
    });

    if (buttons.length && items.length) {
      buttons.forEach(btn => {
        btn.addEventListener('click', () => {
          const filter = btn.dataset.filter;
          buttons.forEach(b => b.classList.toggle('active', b === btn));
          gsap.killTweensOf(items);
          const hide = items.filter(i => !(filter === 'all' || i.dataset.category === filter));
          const show = items.filter(i => filter === 'all' || i.dataset.category === filter);
          items.forEach(i => i.classList.remove('is-hidden'));

          const tl = gsap.timeline();
          if (hide.length) {
            tl.to(hide, {
              autoAlpha: 0, scale: 0.92, y: 16, duration: 0.28, stagger: 0.015, ease: 'power2.in',
              onComplete: () => hide.forEach(i => i.classList.add('is-hidden'))
            });
          }
          tl.add(() => {
            gsap.fromTo(show,
              { autoAlpha: 0, scale: 0.94, y: 22, filter: 'blur(4px)' },
              {
                autoAlpha: 1, scale: 1, y: 0, filter: 'blur(0px)',
                duration: 0.5, stagger: 0.03, ease: 'power3.out', overwrite: true
              }
            );
            if (window.__portfolioApi) window.__portfolioApi.collectLightboxItems();
            ScrollTrigger.refresh();
          });
        });
      });
    }
  }

  /* -------------------- 3D TILT CARDS -------------------- */
  function initTiltCards() {
    if (!isFinePointer) return;
    const cards = $$('.tilt-card, .gallery-card');
    cards.forEach(card => {
      gsap.set(card, { transformPerspective: 1000 });
      const rx = gsap.quickTo(card, 'rotationX', { duration: 0.55, ease: 'power2.out' });
      const ry = gsap.quickTo(card, 'rotationY', { duration: 0.55, ease: 'power2.out' });
      card.addEventListener('mousemove', (e) => {
        const r = card.getBoundingClientRect();
        rx(((e.clientY - r.top) / r.height - 0.5) * -7);
        ry(((e.clientX - r.left) / r.width - 0.5) * 7);
      }, { passive: true });
      card.addEventListener('mouseleave', () => { rx(0); ry(0); });
    });
  }

  /* -------------------- WEB PROJECTS -------------------- */
  function initWebProjectsMotion() {
    const projects = $$('.web-project');
    projects.forEach((project, i) => {
      gsap.fromTo(project,
        { autoAlpha: 0, y: 56, rotateY: i % 2 ? 5 : -5, transformPerspective: 1200 },
        {
          autoAlpha: 1, y: 0, rotateY: 0, duration: 1, ease: 'power3.out',
          scrollTrigger: { trigger: project, start: 'top 86%', once: true }
        }
      );
      const img = $('.web-img', project);
      if (img) {
        gsap.fromTo(img, { yPercent: -7, scale: 1.12 }, {
          yPercent: 7, ease: 'none',
          scrollTrigger: { trigger: project, start: 'top bottom', end: 'bottom top', scrub: true }
        });
      }
      const dots = $$('.browser-dots i', project);
      if (dots.length) {
        gsap.fromTo(dots, { scale: 0, opacity: 0 }, {
          scale: 1, opacity: 1, duration: 0.45, stagger: 0.08, ease: 'back.out(2)',
          scrollTrigger: { trigger: project, start: 'top 86%', once: true }
        });
      }
    });

    const pills = $$('.web-service-pill');
    if (pills.length) {
      gsap.fromTo(pills, { autoAlpha: 0, y: 20, scale: 0.92 }, {
        autoAlpha: 1, y: 0, scale: 1, duration: 0.6, stagger: 0.06, ease: 'power3.out',
        scrollTrigger: { trigger: '.web-services', start: 'top 90%', once: true }
      });
    }
  }

  /* -------------------- PAGE CTA -------------------- */
  function initCtaMotion() {
    $$('.page-cta').forEach(cta => {
      gsap.fromTo(cta,
        { autoAlpha: 0, scale: 0.985, y: 20 },
        {
          autoAlpha: 1, scale: 1, y: 0, ease: 'none',
          scrollTrigger: { trigger: cta, start: 'top 92%', end: 'top 65%', scrub: 0.6 }
        }
      );
    });
  }

  /* -------------------- LIGHTBOX CINEMATIC SWAP -------------------- */
  function initLightboxMotion() {
    const lb = $('#lightbox');
    if (!lb) return;
    const figure = $('.lightbox-figure', lb);
    const img = $('#lightboxImg');

    new MutationObserver(() => {
      if (lb.classList.contains('open')) {
        gsap.fromTo(figure,
          { autoAlpha: 0, scale: 0.9, filter: 'blur(10px)' },
          { autoAlpha: 1, scale: 1, filter: 'blur(0px)', duration: 0.55, ease: 'power3.out', overwrite: true }
        );
      } else {
        gsap.to(figure, { autoAlpha: 0, scale: 0.94, filter: 'blur(6px)', duration: 0.26, overwrite: true });
      }
    }).observe(lb, { attributes: true, attributeFilter: ['class'] });

    if (img) {
      img.addEventListener('load', () => {
        gsap.fromTo(img,
          { autoAlpha: 0.35, scale: 1.04, filter: 'blur(6px)' },
          { autoAlpha: 1, scale: 1, filter: 'blur(0px)', duration: 0.5, ease: 'power2.out', overwrite: true }
        );
      });
    }
  }

  /* -------------------- MOBILE MENU TRANSITION -------------------- */
  function initMenuMotion() {
    const nav = $('#mainNav');
    if (!nav) return;
    const links = $$('.nav-link, .nav-cta', nav);

    new MutationObserver(() => {
      if (nav.classList.contains('open')) {
        gsap.fromTo(links,
          { autoAlpha: 0, x: 26, filter: 'blur(4px)' },
          { autoAlpha: 1, x: 0, filter: 'blur(0px)', duration: 0.5, stagger: 0.06, ease: 'power3.out', overwrite: true }
        );
      }
    }).observe(nav, { attributes: true, attributeFilter: ['class'] });
  }

  /* -------------------- INIT -------------------- */
  function init() {
    initLenis();
    initSplitTexts();
    initScrollReveals();
    initAtmosphere();
    initCursor();
    initPageTransitions();
    initHeroExtras();
    initAboutMotion();
    initWorkPreviewMotion();
    initContactMotion();
    initInnerHeroMotion();
    initBrandingMotion();
    initGalleryMotion();
    initTiltCards();
    initWebProjectsMotion();
    initCtaMotion();
    initLightboxMotion();
    initMenuMotion();

    window.addEventListener('load', () => ScrollTrigger.refresh());
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
