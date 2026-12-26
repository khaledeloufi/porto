/**
 * KHALED ELOUFY PORTFOLIO
 * Interactions & Animations
 */
(() => {
  'use strict';

  const $ = (s, ctx = document) => ctx.querySelector(s);
  const $$ = (s, ctx = document) => Array.from(ctx.querySelectorAll(s));
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const enhanced = document.body.classList.contains('enhanced-motion');
  const hasGSAP = !prefersReduced && typeof window.gsap !== 'undefined';
  const hasScrollTrigger = hasGSAP && typeof window.ScrollTrigger !== 'undefined';
  if (hasScrollTrigger) window.gsap.registerPlugin(window.ScrollTrigger);

  /* -------------------- PRELOADER -------------------- */
  const preloader = $('#preloader');

  function runPreloader() {
    if (!preloader) {
      revealHero();
      return;
    }

    let finished = false;
    function finish() {
      if (finished) return;
      finished = true;
      clearTimeout(safety);
      preloader.classList.add('hidden');
      document.body.classList.remove('loading');
      revealHero();
    }

    // Particle preloader calls this when the portrait holds and fades out
    window.__particlePreloaderDone = finish;

    // Safety fallback: never block the page forever
    const safety = setTimeout(finish, window.__particlePreloaderActive ? 10500 : 3000);

    if (!window.__particlePreloaderActive) {
      finish();
    }
  }

  function revealHero() {
    if (hasGSAP && $('.hero')) {
      runCinematicHero($$('.hero-reveal'));
    } else {
      $$('.hero-reveal').forEach(el => el.classList.add('visible'));
      // start counters when hero reveals
      initCounters();
    }
    if (typeof window.__portfolioOnReveal === 'function') window.__portfolioOnReveal();
  }

  /* -------------------- LENIS SMOOTH SCROLL -------------------- */
  function initLenis() {
    if (prefersReduced || typeof window.Lenis === 'undefined') return;
    const lenis = new window.Lenis({
      duration: 1.1,
      smoothWheel: true,
      touchMultiplier: 1.15
    });
    window.__lenis = lenis;
    if (hasScrollTrigger) lenis.on('scroll', window.ScrollTrigger.update);
    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);
  }

  /* -------------------- CUSTOM CURSOR -------------------- */
  function initCursor() {
    const dot = $('.cursor-dot');
    const ring = $('.cursor-ring');
    if (!dot || !ring || prefersReduced) return;
    if (window.matchMedia('(pointer: coarse)').matches) return;

    let mouseX = 0, mouseY = 0;
    let ringX = 0, ringY = 0;
    let rafId = null;

    function onMove(e) {
      mouseX = e.clientX;
      mouseY = e.clientY;
      dot.style.left = mouseX + 'px';
      dot.style.top = mouseY + 'px';
      if (!document.body.classList.contains('cursor-active')) {
        document.body.classList.add('cursor-active');
      }
      if (!rafId) rafId = requestAnimationFrame(animateRing);
    }

    function animateRing() {
      ringX += (mouseX - ringX) * 0.18;
      ringY += (mouseY - ringY) * 0.18;
      ring.style.left = ringX + 'px';
      ring.style.top = ringY + 'px';

      const dx = Math.abs(mouseX - ringX);
      const dy = Math.abs(mouseY - ringY);
      if (dx > 0.2 || dy > 0.2) {
        rafId = requestAnimationFrame(animateRing);
      } else {
        rafId = null;
      }
    }

    window.addEventListener('mousemove', onMove, { passive: true });

    window.addEventListener('mouseleave', () => {
      document.body.classList.remove('cursor-active');
    });
    window.addEventListener('mouseenter', () => {
      document.body.classList.add('cursor-active');
    });

    const hoverTargets = 'a, button, .gallery-card, .web-project-media, .brand-service, .highlight, .contact-card, .social-pill, input, textarea';
    document.addEventListener('mouseover', (e) => {
      if (e.target.closest(hoverTargets)) document.body.classList.add('cursor-hover');
    });
    document.addEventListener('mouseout', (e) => {
      if (e.target.closest(hoverTargets)) document.body.classList.remove('cursor-hover');
    });
  }

  /* -------------------- HEADER SCROLL -------------------- */
  function initHeader() {
    const header = $('#siteHeader');
    if (!header) return;

    let lastY = 0;
    function onScroll() {
      const y = window.scrollY;
      if (y > 20) header.classList.add('scrolled');
      else header.classList.remove('scrolled');
      lastY = y;
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* -------------------- MOBILE MENU -------------------- */
  function initMenu() {
    const toggle = $('#menuToggle');
    const nav = $('#mainNav');
    if (!toggle || !nav) return;

    function open() {
      toggle.classList.add('active');
      nav.classList.add('open');
      toggle.setAttribute('aria-expanded', 'true');
      toggle.setAttribute('aria-label', 'Close menu');
      document.body.classList.add('nav-open');
    }
    function close() {
      toggle.classList.remove('active');
      nav.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Open menu');
      document.body.classList.remove('nav-open');
    }

    toggle.addEventListener('click', () => {
      const isOpen = nav.classList.contains('open');
      isOpen ? close() : open();
    });

    $$('.nav-link', nav).forEach(link => {
      link.addEventListener('click', () => close());
    });

    document.addEventListener('click', (e) => {
      if (!nav.classList.contains('open')) return;
      if (toggle.contains(e.target) || nav.contains(e.target)) return;
      close();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && nav.classList.contains('open')) close();
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 760) close();
    });
  }

  /* -------------------- ACTIVE NAV -------------------- */
  function initActiveNav() {
    const links = $$('.nav-link[data-page]');
    if (!links.length) return;

    const path = window.location.pathname;
    const currentPage = path.split('/').pop() || 'index.html';

    function clearActive() {
      links.forEach(l => l.classList.remove('active'));
    }

    function setActiveByPage() {
      clearActive();
      links.forEach(link => {
        const page = link.getAttribute('data-page');
        const href = link.getAttribute('href') || '';
        const isContact = href.includes('#contact');
        if (page === currentPage && !isContact) {
          link.classList.add('active');
        }
      });
    }

    if (currentPage !== 'index.html') {
      setActiveByPage();
      return;
    }

    // Home page: activate based on visible section
    const sections = $$('section[id]');
    function update() {
      const offset = 160;
      let currentId = '';
      sections.forEach(sec => {
        const top = sec.offsetTop - offset;
        const bottom = top + sec.offsetHeight;
        if (window.scrollY >= top && window.scrollY < bottom) {
          currentId = sec.id;
        }
      });

      clearActive();
      links.forEach(link => {
        const href = link.getAttribute('href') || '';
        const page = link.getAttribute('data-page');
        if (page !== 'index.html') return;
        const hash = href.includes('#') ? href.split('#')[1] : '';
        if (hash && hash === currentId) {
          link.classList.add('active');
        }
      });

      // Default to Home when near top
      if (!currentId || currentId === 'home') {
        const homeLink = links.find(l => (l.getAttribute('href') || '').endsWith('#home'));
        if (homeLink) { clearActive(); homeLink.classList.add('active'); }
      }
    }

    window.addEventListener('scroll', update, { passive: true });
    update();
  }
  /* -------------------- SCROLL REVEAL -------------------- */
  function initReveal() {
    const items = $$('.reveal');
    if (!items.length) return;

    if (prefersReduced) {
      items.forEach(el => el.classList.add('visible'));
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.12,
      rootMargin: '0px 0px -40px 0px'
    });

    items.forEach((el, i) => {
      // small stagger for items that are siblings in the same parent
      const parent = el.parentElement;
      if (parent) {
        const siblings = $$('.reveal', parent);
        const index = siblings.indexOf(el);
        if (siblings.length > 1 && index > 0 && !el.style.transitionDelay) {
          el.style.transitionDelay = Math.min(index * 0.08, 0.4) + 's';
        }
      }
      observer.observe(el);
    });
  }

  /* -------------------- TYPING EFFECT -------------------- */
  function initTyping() {
    const el = $('#typedRole');
    if (!el) return;

    const roles = [
      'Cybersecurity Specialist',
      'Software Developer',
      'Creative Designer',
      'UI/UX Enthusiast'
    ];

    if (prefersReduced) {
      el.textContent = roles[0];
      return;
    }

    let roleIndex = 0;
    let charIndex = 0;
    let deleting = false;
    let pause = 0;

    function tick() {
      const current = roles[roleIndex];

      if (pause > 0) {
        pause -= 1;
        setTimeout(tick, 40);
        return;
      }

      if (!deleting) {
        charIndex++;
        el.textContent = current.slice(0, charIndex);
        if (charIndex === current.length) {
          pause = 55; // pause at end
          deleting = true;
        }
        setTimeout(tick, 58);
      } else {
        charIndex--;
        el.textContent = current.slice(0, charIndex);
        if (charIndex === 0) {
          deleting = false;
          roleIndex = (roleIndex + 1) % roles.length;
          pause = 10;
        }
        setTimeout(tick, 28);
      }
    }

    // start after a small delay
    setTimeout(tick, 800);
  }

  /* -------------------- COUNTERS -------------------- */
  let countersStarted = false;
  function initCounters() {
    if (countersStarted) return;
    const counters = $$('.stat-number[data-count]');
    if (!counters.length) return;
    countersStarted = true;

    if (prefersReduced) {
      counters.forEach(c => { c.textContent = c.dataset.count; });
      return;
    }

    counters.forEach(counter => {
      const target = parseInt(counter.dataset.count, 10) || 0;
      const duration = 1800;
      const start = performance.now();

      function update(now) {
        const p = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        counter.textContent = Math.round(eased * target);
        if (p < 1) requestAnimationFrame(update);
        else counter.textContent = target;
      }
      requestAnimationFrame(update);
    });
  }

  /* -------------------- MAGNETIC BUTTONS -------------------- */
  function initMagnetic() {
    if (prefersReduced || window.matchMedia('(pointer: coarse)').matches) return;
    // Skip elements that have their own transform-based hover animations to avoid conflicts
    const magnets = $$('.magnetic').filter(el => !el.classList.contains('contact-card'));
    magnets.forEach(el => {
      el.addEventListener('mousemove', (e) => {
        const rect = el.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        const strength = el.classList.contains('btn') ? 0.18 : 0.25;
        el.style.transform = `translate(${x * strength}px, ${y * strength}px)`;
      });
      el.addEventListener('mouseleave', () => {
        el.style.transform = '';
      });
    });
  }

  /* -------------------- TILT CARDS -------------------- */
  function initTilt() {
    if (prefersReduced || window.matchMedia('(pointer: coarse)').matches) return;
    const cards = $$('.tilt-card');
    cards.forEach(card => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const rx = ((y - rect.height / 2) / rect.height) * -6;
        const ry = ((x - rect.width / 2) / rect.width) * 6;
        card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-6px)`;
        card.style.transition = 'transform 0.1s linear, box-shadow 0.5s ease, border-color 0.4s ease';
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
        card.style.transition = '';
      });
    });
  }

  /* -------------------- HERO PORTRAIT PARALLAX -------------------- */
  function initPortraitParallax() {
    if (prefersReduced || window.matchMedia('(pointer: coarse)').matches) return;
    if (hasGSAP && $('.hero')) return; // handled by initHero3D + ScrollTrigger
    const wrap = $('#portraitWrap');
    const hero = $('.hero');
    if (!wrap || !hero) return;

    hero.addEventListener('mousemove', (e) => {
      const rect = hero.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      wrap.style.transform = `translate(${x * -14}px, ${y * -10}px)`;
      wrap.style.transition = 'transform 0.25s ease-out';
    });

    hero.addEventListener('mouseleave', () => {
      wrap.style.transform = '';
      wrap.style.transition = 'transform 0.6s cubic-bezier(0.16, 1, 0.3, 1)';
    });
  }

  /* -------------------- CINEMATIC HERO 3D + SCROLL -------------------- */
  function initHero3D() {
    if (!hasGSAP || !$('.hero')) return;
    const gsap = window.gsap;
    const hero = $('.hero');
    const portrait = $('.portrait-3d');

    if (portrait && !window.matchMedia('(pointer: coarse)').matches) {
      gsap.set(portrait, { transformPerspective: 1100, rotationY: -7, rotationX: 2 });
      // Very subtle floating movement
      gsap.to(portrait, { y: -9, duration: 3.4, repeat: -1, yoyo: true, ease: 'sine.inOut' });

      const ryTo = gsap.quickTo(portrait, 'rotationY', { duration: 0.85, ease: 'power3.out' });
      const rxTo = gsap.quickTo(portrait, 'rotationX', { duration: 0.85, ease: 'power3.out' });

      hero.addEventListener('mousemove', (e) => {
        const rect = hero.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        ryTo(-7 + x * 12);
        rxTo(2 - y * 8);
      }, { passive: true });

      hero.addEventListener('mouseleave', () => {
        ryTo(-7);
        rxTo(2);
      });
    }

    if (hasScrollTrigger) {
      gsap.to('.hero-bg-text', {
        yPercent: 10,
        ease: 'none',
        scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true }
      });
      const wrap = $('#portraitWrap');
      if (wrap) {
        gsap.to(wrap, {
          y: -28,
          ease: 'none',
          scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true }
        });
      }
    }
  }

  /* -------------------- GALLERY FILTER -------------------- */
  function initFilter() {
    const buttons = $$('.filter-btn[data-filter]');
    const items = $$('.gallery-item[data-category]');
    if (!buttons.length || !items.length) return;

    buttons.forEach(btn => {
      btn.addEventListener('click', () => {
        const filter = btn.dataset.filter;
        buttons.forEach(b => b.classList.toggle('active', b === btn));

        items.forEach(item => {
          const cat = item.dataset.category;
          const match = filter === 'all' || cat === filter;
          item.classList.toggle('is-hidden', !match);
        });

        // refresh lightbox items list
        collectLightboxItems();
      });
    });
  }

  /* -------------------- LIGHTBOX -------------------- */
  let lightboxItems = [];
  let lightboxIndex = 0;

  function collectLightboxItems() {
    // gather visible lightbox triggers in DOM order
    lightboxItems = $$('[data-lightbox]').filter(el => {
      const galleryItem = el.closest('.gallery-item');
      if (galleryItem && galleryItem.classList.contains('is-hidden')) return false;
      return true;
    });
  }

  function initLightbox() {
    const lightbox = $('#lightbox');
    const img = $('#lightboxImg');
    const caption = $('#lightboxCaption');
    const counter = $('#lightboxCounter');
    const closeBtn = $('#lightboxClose');
    const prevBtn = $('#lightboxPrev');
    const nextBtn = $('#lightboxNext');
    if (!lightbox || !img) return;

    collectLightboxItems();

    function render() {
      const item = lightboxItems[lightboxIndex];
      if (!item) return;
      const src = item.getAttribute('data-lightbox');
      const cap = item.getAttribute('data-caption') || '';
      const alt = (item.querySelector('img') && item.querySelector('img').alt) || cap || 'Portfolio image';

      // fade swap
      img.style.opacity = '0';
      img.style.transform = 'scale(0.97)';
      const newImg = new Image();
      newImg.onload = () => {
        img.src = src;
        img.alt = alt;
        requestAnimationFrame(() => {
          img.style.opacity = '1';
          img.style.transform = 'scale(1)';
        });
      };
      newImg.src = src;
      caption.textContent = cap;
      counter.textContent = (lightboxIndex + 1) + ' / ' + lightboxItems.length;
    }

    function open(index) {
      collectLightboxItems();
      lightboxIndex = index;
      if (lightboxIndex < 0) lightboxIndex = 0;
      if (lightboxIndex >= lightboxItems.length) lightboxIndex = lightboxItems.length - 1;
      render();
      lightbox.classList.add('open');
      lightbox.setAttribute('aria-hidden', 'false');
      document.body.classList.add('lightbox-open');
    }

    function close() {
      lightbox.classList.remove('open');
      lightbox.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('lightbox-open');
      // clear src after transition
      setTimeout(() => { if (!lightbox.classList.contains('open')) img.src = ''; }, 350);
    }

    function prev() {
      lightboxIndex = (lightboxIndex - 1 + lightboxItems.length) % lightboxItems.length;
      render();
    }
    function next() {
      lightboxIndex = (lightboxIndex + 1) % lightboxItems.length;
      render();
    }

    // Delegate click on triggers
    document.addEventListener('click', (e) => {
      const trigger = e.target.closest('[data-lightbox]');
      if (!trigger) return;
      // Don't trigger if it's not meant to open (safety)
      e.preventDefault();
      collectLightboxItems();
      const index = lightboxItems.indexOf(trigger);
      if (index !== -1) open(index);
    });

    closeBtn.addEventListener('click', close);
    prevBtn.addEventListener('click', (e) => { e.stopPropagation(); prev(); });
    nextBtn.addEventListener('click', (e) => { e.stopPropagation(); next(); });

    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) close();
    });

    document.addEventListener('keydown', (e) => {
      if (!lightbox.classList.contains('open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') prev();
      if (e.key === 'ArrowRight') next();
    });
  }
  /* -------------------- CONTACT FORM -------------------- */
  function initContactForm() {
    const form = $('#contactForm');
    if (!form) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = (form.elements['name'].value || '').trim();
      const email = (form.elements['email'].value || '').trim();
      const subject = (form.elements['subject'].value || '').trim();
      const message = (form.elements['message'].value || '').trim();

      const to = 'khaledeloufi55@gmail.com';
      const fullSubject = subject || 'Portfolio inquiry from ' + name;
      const body =
        `Hello Khaled,\n\n` +
        `${message}\n\n` +
        `---\n` +
        `Name: ${name}\n` +
        `Email: ${email}`;

      const mailto = `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(fullSubject)}&body=${encodeURIComponent(body)}`;
      window.location.href = mailto;
    });
  }

  /* -------------------- FOOTER YEAR -------------------- */
  function initFooterYear() {
    const y = $('#footerYear');
    if (y) y.textContent = new Date().getFullYear();
  }

  /* -------------------- SMOOTH ANCHOR OFFSET -------------------- */
  function initSmoothAnchors() {
    function scrollToPosition(top) {
      const y = Math.max(top, 0);
      if (window.__lenis) {
        window.__lenis.scrollTo(y, { duration: prefersReduced ? 0 : 0.6 });
      } else {
        window.scrollTo({ top: y, behavior: prefersReduced ? 'auto' : 'smooth' });
      }
    }

    // Handle hash links on the same page
    document.addEventListener('click', (e) => {
      if (e.defaultPrevented) return;
      const link = e.target.closest('a[href]');
      if (!link) return;
      const href = link.getAttribute('href') || '';

      // Back to top links
      if (href === '#') {
        e.preventDefault();
        scrollToPosition(0);
        return;
      }

      // Same-page hash links (e.g. #about)
      if (href.startsWith('#')) {
        const target = document.querySelector(href);
        if (!target) return;
        e.preventDefault();
        const headerH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--header-h'), 10) || 88;
        const top = target.getBoundingClientRect().top + window.scrollY - headerH + 10;
        scrollToPosition(top);
        history.pushState(null, '', href);
        return;
      }

      // Links like index.html#contact when already on index.html
      if (href.includes('#')) {
        const [pagePart, hash] = href.split('#');
        const currentPage = (window.location.pathname.split('/').pop() || 'index.html');
        const targetPage = pagePart.split('/').pop() || currentPage;
        if (targetPage === currentPage && hash) {
          const target = document.getElementById(hash);
          if (target) {
            e.preventDefault();
            const headerH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--header-h'), 10) || 88;
            const top = target.getBoundingClientRect().top + window.scrollY - headerH + 10;
            scrollToPosition(top);
            history.pushState(null, '', '#' + hash);
          }
        }
      }
    });
  }

  /* -------------------- AMBIENT ORB PARALLAX -------------------- */
  function initOrbParallax() {
    if (prefersReduced || window.matchMedia('(pointer: coarse)').matches) return;
    const orbs = $$('.orb');
    if (!orbs.length) return;

    let ticking = false;
    window.addEventListener('mousemove', (e) => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const x = (e.clientX / window.innerWidth - 0.5);
        const y = (e.clientY / window.innerHeight - 0.5);
        orbs.forEach((orb, i) => {
          const speed = (i + 1) * 10;
          orb.style.marginLeft = (x * speed) + 'px';
          orb.style.marginTop = (y * speed) + 'px';
        });
        ticking = false;
      });
    }, { passive: true });
  }

  /* -------------------- ACTIVE SECTION REVEAL REFRESH -------------------- */
  // Ensure hero counters run after load
  function initCountersOnView() {
    const stats = $('.hero-stats');
    if (!stats) return;
    if (hasGSAP) return; // cinematic timeline controls counters
    if (prefersReduced) { initCounters(); return; }
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          initCounters();
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3 });
    obs.observe(stats);
  }

  /* -------------------- INIT -------------------- */
  window.__portfolioApi = { collectLightboxItems };

  function init() {
    document.body.classList.add('loading');
    initFooterYear();
    initHeader();
    initMenu();
    initActiveNav();
    initSmoothAnchors();
    if (!enhanced) initLenis();
    if (!enhanced) initCursor();
    if (!enhanced) initReveal();
    initTyping();
    initMagnetic();
    if (!enhanced) initTilt();
    initPortraitParallax();
    initHero3D();
    if (!enhanced) initFilter();
    initLightbox();
    initContactForm();
    if (!enhanced) initOrbParallax();
    initCountersOnView();
    if (!enhanced) initSplitText();
    initScrollProgress();
    initParticles();
    initButtonGlow();
    if (!enhanced) initPageTransitions();
    initMixedAnimations();
    runPreloader();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }







  /* -------------------- SPLIT TEXT ANIMATION -------------------- */
  function initSplitText() {
    const targets = $$('.split-text');
    if (!targets.length) return;

    if (prefersReduced) {
      targets.forEach(el => el.classList.add('animated'));
      return;
    }

    targets.forEach(el => {
      const raw = el.textContent.trim();
      if (!raw) return;
      // Preserve spaces with non-breaking spaces
      el.innerHTML = raw.split('').map(ch => {
        if (ch === ' ') return '<span class="char">&nbsp;</span>';
        return `<span class="char">${ch}</span>`;
      }).join('');
    });

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        if (hasGSAP && el.closest('.hero-title')) {
          observer.unobserve(el);
          return; // GSAP cinematic timeline owns the hero name reveal
        }
        const chars = $$('.char', el);
        chars.forEach((char, i) => {
          char.style.animationDelay = (i * 0.035) + 's';
        });
        el.classList.add('animated');
        observer.unobserve(el);
      });
    }, { threshold: 0.2 });

    targets.forEach(el => observer.observe(el));

    // Hero split text should animate when hero reveals (fallback when GSAP is unavailable)
    if (!hasGSAP) {
      $$('.hero-title .split-text, .page-hero-title .split-text').forEach(el => {
        const chars = $$('.char', el);
        chars.forEach((char, i) => { char.style.animationDelay = (0.35 + i * 0.045) + 's'; });
        el.classList.add('animated');
      });
    }
  }

  /* -------------------- SCROLL PROGRESS -------------------- */
  function initScrollProgress() {
    const bar = $('#scrollProgress');
    if (!bar) return;
    let ticking = false;
    function update() {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const pct = scrollable > 0 ? Math.min((window.scrollY / scrollable) * 100, 100) : 0;
      bar.style.width = pct + '%';
      ticking = false;
    }
    window.addEventListener('scroll', () => {
      if (!ticking) {
        requestAnimationFrame(update);
        ticking = true;
      }
    }, { passive: true });
    update();
  }

  /* -------------------- PARTICLE NETWORK -------------------- */
  function initParticles() {
    const canvas = $('#particleCanvas');
    if (!canvas || prefersReduced) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width, height, particles = [];
    const count = Math.min(Math.floor((window.innerWidth * window.innerHeight) / 16000), 90);
    const mouse = { x: -9999, y: -9999 };

    window.addEventListener('mousemove', (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    }, { passive: true });
    window.addEventListener('mouseleave', () => {
      mouse.x = -9999;
      mouse.y = -9999;
    });

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = width + 'px';
      canvas.style.height = height + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    class Particle {
      constructor() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.vx = (Math.random() - 0.5) * 0.22;
        this.vy = (Math.random() - 0.5) * 0.22;
        this.r = Math.random() * 1.6 + 0.6;
        this.alpha = Math.random() * 0.45 + 0.2;
      }
      update() {
        const dx = this.x - mouse.x;
        const dy = this.y - mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        let ax = 0;
        let ay = 0;
        if (dist < 180 && dist > 0.1) {
          const force = (1 - dist / 180) * 0.18;
          ax = (dx / dist) * force;
          ay = (dy / dist) * force;
        }
        this.x += this.vx + ax;
        this.y += this.vy + ay;
        if (this.x < 0 || this.x > width) this.vx *= -1;
        if (this.y < 0 || this.y > height) this.vy *= -1;
      }
      draw() {
        const dx = this.x - mouse.x;
        const dy = this.y - mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const boost = dist < 180 ? (1 - dist / 180) * 0.35 : 0;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.r + boost * 0.8, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(198, 240, 106, ${Math.min(this.alpha + boost, 0.95)})`;
        ctx.fill();
      }
    }

    function init() {
      resize();
      particles = Array.from({ length: count }, () => new Particle());
    }

    function connect() {
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 120) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(198, 240, 106, ${0.08 * (1 - dist / 120)})`;
            ctx.lineWidth = 0.7;
            ctx.stroke();
          }
        }
      }
    }

    function animate() {
      ctx.clearRect(0, 0, width, height);
      particles.forEach(p => { p.update(); p.draw(); });
      connect();
      requestAnimationFrame(animate);
    }

    window.addEventListener('resize', resize);
    init();
    animate();
  }

  /* -------------------- BUTTON GLOW POSITION -------------------- */
  function initButtonGlow() {
    if (prefersReduced) return;
    $$('.btn').forEach(btn => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        btn.style.setProperty('--mx', ((e.clientX - rect.left) / rect.width * 100) + '%');
        btn.style.setProperty('--my', ((e.clientY - rect.top) / rect.height * 100) + '%');
      });
    });
  }

  /* -------------------- PAGE TRANSITIONS -------------------- */
  function initPageTransitions() {
    const overlay = $('#pageTransition');
    if (!overlay || prefersReduced) return;

    // Play entrance animation on load
    overlay.classList.remove('leaving');
    overlay.classList.add('active');
    setTimeout(() => {
      overlay.classList.remove('active');
      overlay.style.transform = 'scaleY(0)';
      overlay.style.transformOrigin = 'top';
    }, 560);

    // Play exit animation on internal page links
    $$('a[href]').forEach(link => {
      const href = link.getAttribute('href') || '';
      if (href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:') ||
          link.target === '_blank' || href.includes('wa.me')) return;
      const isPage = /\.(html?)(\b|$)/.test(href);
      if (!isPage) return;
      // Skip same-page links like index.html#contact while on index.html
      if (href.split('#')[0].split('/').pop() === (window.location.pathname.split('/').pop() || 'index.html')) return;
      link.addEventListener('click', (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        const target = href;
        overlay.style.transform = '';
        void overlay.offsetWidth;
        overlay.classList.add('leaving');
        setTimeout(() => { window.location.href = target; }, 450);
      });
    });
  }



  /* -------------------- MIXED ANIMATION ENGINE -------------------- */
  function initMixedAnimations() {
    if (prefersReduced) return;

    // Cursor spotlight blended with particles/section glow
    const spotlight = $('#cursorSpotlight');
    if (spotlight) {
      let sx = 0, sy = 0, tx = 0, ty = 0, sraf = null;
      window.addEventListener('mousemove', (e) => {
        tx = e.clientX;
        ty = e.clientY;
        spotlight.style.opacity = '1';
        if (!sraf) sraf = requestAnimationFrame(followSpotlight);
      }, { passive: true });
      function followSpotlight() {
        sx += (tx - sx) * 0.12;
        sy += (ty - sy) * 0.12;
        spotlight.style.left = sx + 'px';
        spotlight.style.top = sy + 'px';
        if (Math.abs(tx - sx) > 0.5 || Math.abs(ty - sy) > 0.5) {
          sraf = requestAnimationFrame(followSpotlight);
        } else {
          sraf = null;
        }
      }
      window.addEventListener('mouseleave', () => { spotlight.style.opacity = '0'; });
    }

    // Sync marquee glow with scroll progress
    const marquee = $('.marquee');
    const progress = $('#scrollProgress');
    if (marquee && progress) {
      let ticking = false;
      window.addEventListener('scroll', () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
          marquee.style.setProperty('--progress', progress.style.width || '0%');
          ticking = false;
        });
      }, { passive: true });
    }

    // Button glow follows cursor (already in initButtonGlow, this adds ripple)
    $$('.btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const rect = btn.getBoundingClientRect();
        const ripple = document.createElement('span');
        ripple.className = 'btn-ripple';
        const size = Math.max(rect.width, rect.height) * 2.2;
        ripple.style.width = ripple.style.height = size + 'px';
        ripple.style.left = (e.clientX - rect.left - size / 2) + 'px';
        ripple.style.top = (e.clientY - rect.top - size / 2) + 'px';
        btn.appendChild(ripple);
        setTimeout(() => ripple.remove(), 700);
      });
    });
  }

  /* -------------------- CINEMATIC HERO INTRO TIMELINE -------------------- */
  function runCinematicHero(reveals) {
    const gsap = window.gsap;
    document.body.classList.add('gsap-hero');

    const chars = $$('.hero-title .split-text .char');
    const dot = $('.hero-dot');
    const portrait = $('.portrait-3d');
    const brand = $('.site-header .brand');
    const ambient = $('.ambient');
    const canvas = $('#particleCanvas');
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' }, onComplete: initCounters });

    gsap.set(reveals, { opacity: 0, y: 36, filter: 'blur(6px)' });
    gsap.set('.hero-line.hero-reveal', { opacity: 1, y: 0, filter: 'none' });
    gsap.set(chars, { y: '1.05em', opacity: 0, rotateX: -45, filter: 'blur(9px)', transformOrigin: '50% 100%' });
    if (dot) gsap.set(dot, { opacity: 0, scale: 0.7, filter: 'blur(8px)', transformOrigin: '50% 50%' });
    if (brand) gsap.set(brand, { opacity: 0, y: -10, filter: 'drop-shadow(0 0 0 rgba(198,240,106,0))' });
    if (portrait) gsap.set(portrait, { opacity: 0, scale: 1.06, clipPath: 'inset(100% 0% 0% 0%)' });
    gsap.set('.hero-socials, .scroll-hint', { opacity: 0, y: 12 });
    if (ambient) gsap.set(ambient, { opacity: 0 });
    if (canvas) gsap.set(canvas, { opacity: 0 });

    // Background fades in smoothly
    if (ambient) tl.to(ambient, { opacity: 1, duration: 1.3 }, 0);
    if (canvas) tl.to(canvas, { opacity: 0.5, duration: 1.3 }, 0);

    // Logo appears with a subtle green glow
    if (brand) tl.to(brand, {
      opacity: 1,
      y: 0,
      filter: 'drop-shadow(0 0 12px rgba(198,240,106,0.32))',
      duration: 0.9
    }, 0.12);

    // Eyebrow, then name character-by-character with blur-to-sharp
    tl.to('.hero-copy .eyebrow.hero-reveal', { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.75 }, 0.22);
    tl.to(chars, {
      y: 0,
      opacity: 1,
      rotateX: 0,
      filter: 'blur(0px)',
      stagger: 0.045,
      duration: 0.85
    }, 0.34);
    if (dot) tl.to(dot, { opacity: 1, scale: 1, filter: 'blur(0px)', duration: 0.55 }, 0.34 + chars.length * 0.045);

    // Portrait masked reveal with slight scale-up
    tl.to('.hero-visual.hero-reveal', { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.7 }, 0.42);
    if (portrait) tl.to(portrait, {
      clipPath: 'inset(0% 0% 0% 0%)',
      scale: 1,
      opacity: 1,
      duration: 1.25,
      ease: 'power3.inOut'
    }, 0.45);

    // Description, buttons, stats sequentially
    tl.to('.hero-role.hero-reveal', { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.7 }, 0.95);
    tl.to('.hero-lead.hero-reveal', { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.75 }, 1.1);
    tl.to('.hero-actions.hero-reveal', { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.75 }, 1.25);
    tl.to('.hero-stats.hero-reveal', { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.75 }, 1.4);
    tl.call(initCounters, null, 1.45);
    tl.to('.hero-socials, .scroll-hint', { opacity: 1, y: 0, duration: 0.8, stagger: 0.08 }, 1.5);
  }


})();
