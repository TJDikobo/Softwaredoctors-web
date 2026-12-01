(function () {
  const siteHeader = document.getElementById('siteHeader');
  const nav = document.getElementById('nav');
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');
  const contactForm = document.getElementById('contactForm');
  const hero = document.getElementById('hero');
  const scene3d = document.getElementById('scene3d');
  const floaters = document.querySelectorAll('.floater-3d');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canTilt = window.matchMedia('(pointer: fine)').matches && !reduceMotion;

  /* Scroll progress bar */
  const progressBar = document.createElement('div');
  progressBar.className = 'scroll-progress';
  progressBar.setAttribute('aria-hidden', 'true');
  document.body.prepend(progressBar);

  /* Nav toggle */
  window.addEventListener('scroll', () => {
    nav.classList.toggle('nav--scrolled', window.scrollY > 20);
    siteHeader.classList.toggle('site-header--scrolled', window.scrollY > 20);
  }, { passive: true });

  navToggle.addEventListener('click', () => {
    navLinks.classList.toggle('open');
    navToggle.classList.toggle('active');
  });

  navLinks.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      navToggle.classList.remove('active');
    });
  });

  /* Hero 3D scene — mouse parallax */
  let mouseX = 0;
  let mouseY = 0;
  let targetMouseX = 0;
  let targetMouseY = 0;

  if (hero && scene3d && canTilt) {
    hero.addEventListener('mousemove', (e) => {
      const rect = hero.getBoundingClientRect();
      targetMouseX = (e.clientX - rect.left) / rect.width - 0.5;
      targetMouseY = (e.clientY - rect.top) / rect.height - 0.5;
    });

    hero.addEventListener('mouseleave', () => {
      targetMouseX = 0;
      targetMouseY = 0;
    });
  }

  /* Philosophy orbit — mouse parallax */
  const philosophyOrbit = document.querySelector('.philosophy-orbit');
  const philosophySection = document.querySelector('.philosophy');
  let philMouseX = 0;
  let philMouseY = 0;
  let philTargetX = 0;
  let philTargetY = 0;

  if (philosophyOrbit && philosophySection && canTilt) {
    philosophySection.addEventListener('mousemove', (e) => {
      const rect = philosophySection.getBoundingClientRect();
      philTargetX = (e.clientX - rect.left) / rect.width - 0.5;
      philTargetY = (e.clientY - rect.top) / rect.height - 0.5;
    });

    philosophySection.addEventListener('mouseleave', () => {
      philTargetX = 0;
      philTargetY = 0;
    });
  }

  /* 3D tilt on cards */
  const tiltCards = document.querySelectorAll('.tilt-card');

  tiltCards.forEach((card) => {
    if (!canTilt) return;

    card.addEventListener('mousemove', (e) => {
      if (card.classList.contains('is-scroll-animating')) return;
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      const intensity = card.classList.contains('hero__stat') ? 12 : 16;
      card.style.transform =
        `perspective(900px) rotateX(${-y * intensity}deg) rotateY(${x * intensity}deg) translateY(-6px) translateZ(12px)`;
      card.style.boxShadow =
        `${-x * 20}px ${20 + y * 10}px 40px rgba(80, 55, 30, 0.18)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
      card.style.boxShadow = '';
    });
  });

  /* Assign reveal variants + stagger */
  const revealConfigs = [
    { sel: '.section__header', variant: 'reveal--rise' },
    { sel: '.overview__main', variant: 'reveal--left' },
    { sel: '.overview__cards .card', variant: 'reveal--right', stagger: true },
    { sel: '.identity__item', variant: 'reveal--flip', stagger: true },
    { sel: '.service-card', variant: 'reveal--rise', stagger: true },
    { sel: '.different__item', variant: 'reveal--zoom', stagger: true },
    { sel: '.philosophy__inner', variant: 'reveal--zoom' },
    { sel: '.contact__panel', variant: 'reveal--rise' },
    { sel: '.contact__info', variant: 'reveal--left' },
    { sel: '.contact__form', variant: 'reveal--right' },
  ];

  const revealElements = [];

  revealConfigs.forEach(({ sel, variant, stagger }) => {
    document.querySelectorAll(sel).forEach((el, i) => {
      el.classList.add('reveal', variant);
      if (stagger) el.setAttribute('data-delay', String((i % 8) + 1));
      revealElements.push(el);
    });
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -60px 0px' }
  );

  revealElements.forEach((el) => observer.observe(el));

  /* Scroll-driven 3D engine */
  const heroContent = hero?.querySelector('.hero__content');
  const heroScene = hero?.querySelector('.hero__scene');
  const sections = document.querySelectorAll('.section, .philosophy');
  const titleLine = document.querySelector('.hero__title-line');

  let ticking = false;

  function updateScrollEffects() {
    const scrollY = window.scrollY;
    const vh = window.innerHeight;
    const docH = document.documentElement.scrollHeight - vh;
    const progress = docH > 0 ? scrollY / docH : 0;

    progressBar.style.width = `${Math.min(progress * 100, 100)}%`;

    /* Hero leave / parallax */
    if (hero && !reduceMotion) {
      const heroRect = hero.getBoundingClientRect();
      const heroProgress = Math.min(Math.max(-heroRect.top / (heroRect.height * 0.7), 0), 1);

      if (heroProgress > 0.02) {
        hero.classList.add('is-leaving');
      } else {
        hero.classList.remove('is-leaving');
      }

      if (heroContent) {
        heroContent.style.opacity = String(1 - heroProgress * 1.1);
        heroContent.style.transform =
          `translateY(${heroProgress * -80}px) rotateX(${heroProgress * 18}deg) scale(${1 - heroProgress * 0.12})`;
        heroContent.style.filter = `blur(${heroProgress * 6}px)`;
      }

      if (heroScene) {
        heroScene.style.opacity = String(1 - heroProgress * 0.9);
        heroScene.style.transform =
          `translateY(${heroProgress * 120}px) translateZ(${-heroProgress * 100}px) rotateY(${heroProgress * 25}deg) scale(${1 + heroProgress * 0.15})`;
      }

      if (titleLine && heroProgress < 0.9) {
        titleLine.style.transform =
          `rotateX(${10 + heroProgress * 25}deg) rotateY(${-2 - heroProgress * 12}deg) translateZ(${-heroProgress * 40}px)`;
      }
    }

    /* Smooth mouse lerp + scroll tilt for hero scene */
    if (scene3d && !reduceMotion) {
      mouseX += (targetMouseX - mouseX) * 0.08;
      mouseY += (targetMouseY - mouseY) * 0.08;
      const scrollTilt = Math.min(scrollY / vh, 1) * 12;
      scene3d.style.transform =
        `rotateY(${mouseX * 32 + scrollTilt}deg) rotateX(${-mouseY * 28 - scrollTilt * 0.4}deg) translateZ(${scrollY * 0.08}px)`;
    }

    /* Philosophy orbit */
    if (philosophyOrbit && !reduceMotion) {
      philMouseX += (philTargetX - philMouseX) * 0.08;
      philMouseY += (philTargetY - philMouseY) * 0.08;
      const philRect = philosophySection.getBoundingClientRect();
      const philProg = 1 - Math.abs(philRect.top + philRect.height / 2 - vh / 2) / (vh * 0.8);
      const depth = Math.max(0, Math.min(philProg, 1));
      philosophyOrbit.style.transform =
        `rotateY(${philMouseX * 24}deg) rotateX(${-philMouseY * 20 + (1 - depth) * 15}deg) scale(${0.85 + depth * 0.2})`;
      philosophyOrbit.style.opacity = String(0.35 + depth * 0.65);
    }

    /* Floater parallax (margin keeps CSS spin animations intact) */
    floaters.forEach((el) => {
      if (reduceMotion) return;
      const speed = parseFloat(el.dataset.speed) || 0.2;
      const section = el.closest('.section');
      if (!section) return;
      const rect = section.getBoundingClientRect();
      const local = (vh - rect.top) * speed * 0.4;
      el.style.marginTop = `${local}px`;
      el.style.filter = `blur(${Math.min(Math.abs(local) * 0.01, 2)}px)`;
    });

    /* Section depth as they pass through viewport */
    sections.forEach((section) => {
      if (reduceMotion) return;
      const rect = section.getBoundingClientRect();
      const mid = rect.top + rect.height / 2;
      const dist = (mid - vh / 2) / vh;
      const intensity = Math.max(-1, Math.min(1, dist));

      if (Math.abs(intensity) < 1.2) {
        section.classList.add('is-scrolling');
        const header = section.querySelector('.section__header');
        if (header && header.classList.contains('visible')) {
          header.style.transform =
            `translateY(0) rotateX(${intensity * 8}deg) scale(${1 - Math.abs(intensity) * 0.03})`;
        }
      }
    });

    ticking = false;
  }

  function onScroll() {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(updateScrollEffects);
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  updateScrollEffects();

  /* Continuous mouse lerp when idle in hero */
  if (!reduceMotion && scene3d) {
    (function rafLoop() {
      if (Math.abs(targetMouseX - mouseX) > 0.001 || Math.abs(targetMouseY - mouseY) > 0.001) {
        mouseX += (targetMouseX - mouseX) * 0.08;
        mouseY += (targetMouseY - mouseY) * 0.08;
        const scrollTilt = Math.min(window.scrollY / window.innerHeight, 1) * 12;
        scene3d.style.transform =
          `rotateY(${mouseX * 32 + scrollTilt}deg) rotateX(${-mouseY * 28 - scrollTilt * 0.4}deg) translateZ(${window.scrollY * 0.08}px)`;
      }
      if (philosophyOrbit && (Math.abs(philTargetX - philMouseX) > 0.001 || Math.abs(philTargetY - philMouseY) > 0.001)) {
        philMouseX += (philTargetX - philMouseX) * 0.08;
        philMouseY += (philTargetY - philMouseY) * 0.08;
      }
      requestAnimationFrame(rafLoop);
    })();
  }

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('name').value;
      const email = document.getElementById('email').value;
      const message = document.getElementById('message').value;

      const subject = encodeURIComponent(`Project Inquiry from ${name}`);
      const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`);
      window.location.href = `mailto:thato.dikobo@softwaredoctors.co.za?subject=${subject}&body=${body}`;
    });
  }
})();
