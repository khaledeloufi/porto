(() => {
      const h = document.querySelector('.hero');
      if (!h || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      h.addEventListener('pointermove', e => {
        h.style.setProperty('--px', e.clientX / innerWidth - .5);
        h.style.setProperty('--py', e.clientY / innerHeight - .5);
      }, { passive: true });
    })();
