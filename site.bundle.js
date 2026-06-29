(() => {
  function init() {
    // — Lenis —
    if (typeof Lenis === 'undefined') {
      console.warn('vigor.js: Lenis not found');
      return;
    }

    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      prevent: (node) => node.classList.contains('keen-slider'),
    });

    const fill = document.querySelector('.progress_fill');

    lenis.on('scroll', ({ scroll, limit }) => {
      if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.update();
      if (fill && limit > 0) fill.style.width = `${(scroll / limit) * 100}%`;
    });

    gsap.ticker.add((time) => {
      lenis.raf(time * 1000);
    });

    gsap.ticker.lagSmoothing(0);

    window.addEventListener('load', () => {
      setTimeout(() => {
        ScrollTrigger.refresh();
        lenis.resize();
      }, 500);
    });

    // — Keen Slider —
    const sliderEl = document.querySelector('.testimonials_slider');

    if (sliderEl && typeof KeenSlider !== 'undefined') {
      const slider = new KeenSlider(sliderEl, {
        slides: {
          perView: 'auto',
          spacing: 16,
        },
        loop: true,
      }, [
        (slider) => {
          function updateActive() {
            slider.slides.forEach((slide, i) => {
              slide.classList.toggle('keen-slider__slide--active', i === slider.track.details.rel);
            });
          }

          slider.on('created', updateActive);
          slider.on('slideChanged', updateActive);
        }
      ]);

      const prev = document.querySelector('.testimonials_prev');
      const next = document.querySelector('.testimonials_next');

      if (prev) prev.addEventListener('click', () => slider.prev());
      if (next) next.addEventListener('click', () => slider.next());
    }

    // — Logo Wall —
    function initLogoWall() {
      const duration = 1.1;
      const stagger = 0.2;
      const interval = 4000;

      document.querySelectorAll('[data-logo-wall]').forEach(root => {
        const slots = Array.from(root.querySelectorAll('[data-logo-wall-slot]'));
        let showingA = true;

        gsap.set(slots.map(s => s.querySelector('[data-logo-wall-face="b"]')), { autoAlpha: 0 });
        gsap.set(slots.map(s => s.querySelector('[data-logo-wall-face="a"]')), { autoAlpha: 1 });

        function cycle() {
          if (document.hidden) {
            setTimeout(cycle, interval);
            return;
          }

          const outFace = showingA ? 'a' : 'b';
          const inFace = showingA ? 'b' : 'a';

          gsap.to(slots.map(s => s.querySelector(`[data-logo-wall-face="${outFace}"]`)), {
            autoAlpha: 0,
            duration,
            stagger,
            ease: 'power2.inOut'
          });

          gsap.to(slots.map(s => s.querySelector(`[data-logo-wall-face="${inFace}"]`)), {
            autoAlpha: 1,
            duration,
            stagger,
            delay: stagger * slots.length * 0.5,
            ease: 'power2.inOut'
          });

          showingA = !showingA;
          setTimeout(cycle, interval);
        }

        setTimeout(cycle, interval);
      });
    }

    initLogoWall();

    // — Flag animation —
    const cols = document.querySelectorAll('[data-flag-col]');

    cols.forEach((col) => {
      gsap.set(col, { transformOrigin: 'center center' });
    });

    if (cols.length) {
      const flagTl = gsap.timeline({
        repeat: -1,
        paused: true,
        repeatDelay: 1
      })
        .to(cols, { skewX: -8, scaleX: 0.88, duration: 0.2, ease: 'sine.in', stagger: 0.06 })
        .to(cols, { skewX: 10, scaleX: 1.1, duration: 0.25, ease: 'sine.inOut', stagger: 0.06 })
        .to(cols, { skewX: -4, scaleX: 0.94, duration: 0.18, ease: 'sine.inOut', stagger: 0.06 })
        .to(cols, { skewX: 0, scaleX: 1, duration: 0.25, ease: 'sine.out', stagger: 0.06 });

      ScrollTrigger.create({
        trigger: 'footer',
        start: 'top 80%',
        onEnter: () => flagTl.play(),
        onLeave: () => flagTl.pause(),
        onEnterBack: () => flagTl.play(),
        onLeaveBack: () => flagTl.pause(),
      });
    }

    // — Hamburger —
    const hb = document.querySelector('.hb_wrapper');
    const nav = document.querySelector('.nav_items');
    const topLine = document.querySelector('.hb_top_line');
    const bottomLine = document.querySelector('.hb_bottom_line');

    if (hb && nav && topLine && bottomLine) {
      let open = false;

      gsap.set([topLine, bottomLine], {
        transformOrigin: '50% 50%'
      });

      hb.addEventListener('click', () => {
        open = !open;

        const tl = gsap.timeline();

        if (open) {
          tl.to(topLine, { y: 4, duration: 0.15, ease: 'power2.out' }, 0)
            .to(bottomLine, { y: -4, duration: 0.15, ease: 'power2.out' }, 0)
            .to(topLine, { rotate: 45, duration: 0.2, ease: 'power2.out' }, 0.1)
            .to(bottomLine, { rotate: -45, duration: 0.2, ease: 'power2.out' }, 0.1);

          gsap.set(nav, { display: 'flex' });
          gsap.fromTo(nav,
            { opacity: 0, y: -8 },
            { opacity: 1, y: 0, duration: 0.35, ease: 'power2.out' }
          );
        } else {
          tl.to([topLine, bottomLine], { rotate: 0, duration: 0.2, ease: 'power2.out' })
            .to(topLine, { y: 0, duration: 0.15, ease: 'power2.out' }, 0.05)
            .to(bottomLine, { y: 0, duration: 0.15, ease: 'power2.out' }, 0.05);

          gsap.to(nav, {
            opacity: 0,
            y: -8,
            duration: 0.25,
            ease: 'power2.in',
            onComplete: () => gsap.set(nav, { display: 'none' })
          });
        }
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
