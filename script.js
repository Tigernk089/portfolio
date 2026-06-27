/* ====================================================================
   KABIR ANAND — PORTFOLIO SCRIPT
   Vanilla JS only. Organised into small, reusable functions grouped
   by feature. Everything is guarded so the page still works if a
   piece fails (no single point of failure).
   ==================================================================== */

(function () {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouch = window.matchMedia('(hover: none), (pointer: coarse)').matches;
  const $ = (sel, ctx) => (ctx || document).querySelector(sel);
  const $$ = (sel, ctx) => Array.from((ctx || document).querySelectorAll(sel));

  /* ---------------------------------------------------------------
     THEME (toggle + persistence)
  --------------------------------------------------------------- */
  function initTheme() {
    const root = document.documentElement;
    const saved = localStorage.getItem('ka-theme');
    if (saved) root.setAttribute('data-theme', saved);

    const toggle = $('#themeToggle');
    if (!toggle) return;
    toggle.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      localStorage.setItem('ka-theme', next);
    });
  }

  /* ---------------------------------------------------------------
     LOADING SCREEN
  --------------------------------------------------------------- */
  function initLoader() {
    const loader = $('#loader');
    const fill = $('#loaderFill');
    const code = $('#loaderCode');
    if (!loader) return;

    let frame = 0;
    const timer = setInterval(() => {
      frame += 2;
      const pct = Math.min(frame, 100);
      if (fill) fill.style.width = pct + '%';
      if (code) code.textContent = formatTimecode(frame * 2.4);
      if (pct >= 100) clearInterval(timer);
    }, 28);

    const finish = () => {
      loader.classList.add('is-done');
      document.body.style.overflow = '';
    };
    window.addEventListener('load', () => setTimeout(finish, 500));
    // Fallback in case 'load' fires very late (slow connections)
    setTimeout(finish, 2600);
  }

  function formatTimecode(totalFrames) {
    const fps = 24;
    const totalSeconds = Math.floor(totalFrames / fps);
    const h = String(Math.floor(totalSeconds / 3600)).padStart(2, '0');
    const m = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, '0');
    const s = String(totalSeconds % 60).padStart(2, '0');
    const f = String(Math.floor(totalFrames % fps)).padStart(2, '0');
    return `${h}:${m}:${s}:${f}`;
  }

  /* ---------------------------------------------------------------
     LIVE HERO TIMECODE (purely decorative, ticks while on page)
  --------------------------------------------------------------- */
  function initHeroTimecode() {
    const el = $('#heroCode');
    if (!el) return;
    const start = performance.now();
    function tick() {
      const elapsedFrames = ((performance.now() - start) / 1000) * 24;
      el.textContent = formatTimecode(elapsedFrames);
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  /* ---------------------------------------------------------------
     CUSTOM CURSOR
  --------------------------------------------------------------- */
  function initCursor() {
    if (isTouch) return;
    const dot = $('#cursorDot');
    const ring = $('#cursorRing');
    const label = $('#cursorLabel');
    if (!dot || !ring) return;

    let mx = window.innerWidth / 2, my = window.innerHeight / 2;
    let rx = mx, ry = my;

    window.addEventListener('mousemove', (e) => {
      mx = e.clientX; my = e.clientY;
      dot.style.left = mx + 'px';
      dot.style.top = my + 'px';
    });

    function loop() {
      rx += (mx - rx) * 0.18;
      ry += (my - ry) * 0.18;
      ring.style.left = rx + 'px';
      ring.style.top = ry + 'px';
      requestAnimationFrame(loop);
    }
    loop();

    $$('a, button, .project-card, input, textarea, select').forEach((el) => {
      el.addEventListener('mouseenter', () => {
        ring.classList.add('is-active');
        if (el.classList.contains('project-card') && label) label.textContent = 'VIEW';
      });
      el.addEventListener('mouseleave', () => {
        ring.classList.remove('is-active');
        if (label) label.textContent = '';
      });
    });
  }

  /* ---------------------------------------------------------------
     SCROLL PROGRESS + NAV ACTIVE SECTION + NAV BACKGROUND
  --------------------------------------------------------------- */
  function initScrollProgress() {
    const bar = $('#scrollProgress');
    if (!bar) return;
    function update() {
      const h = document.documentElement;
      const scrollable = h.scrollHeight - h.clientHeight;
      const pct = scrollable > 0 ? (h.scrollTop / scrollable) * 100 : 0;
      bar.style.width = pct + '%';
    }
    document.addEventListener('scroll', update, { passive: true });
    update();
  }

  function initActiveSection() {
    const links = $$('.nav__links a');
    if (!links.length) return;
    const sections = links
      .map((a) => document.getElementById(a.dataset.section))
      .filter(Boolean);

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          links.forEach((a) => a.classList.toggle('is-active', a.dataset.section === entry.target.id));
        });
      },
      { rootMargin: '-45% 0px -45% 0px' }
    );
    sections.forEach((s) => observer.observe(s));
  }

  /* ---------------------------------------------------------------
     MOBILE MENU
  --------------------------------------------------------------- */
  function initMobileMenu() {
    const burger = $('#navBurger');
    const menu = $('#mobileMenu');
    if (!burger || !menu) return;

    function close() {
      menu.classList.remove('is-open');
      burger.classList.remove('is-open');
      burger.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    }
    burger.addEventListener('click', () => {
      const open = menu.classList.toggle('is-open');
      burger.classList.toggle('is-open', open);
      burger.setAttribute('aria-expanded', String(open));
      document.body.style.overflow = open ? 'hidden' : '';
    });
    $$('a', menu).forEach((a) => a.addEventListener('click', close));
  }

  /* ---------------------------------------------------------------
     SMOOTH ANCHOR SCROLL + SECTION "FLASH" ON ARRIVAL
  --------------------------------------------------------------- */
  function initAnchorScroll() {
    $$('a[href^="#"]').forEach((a) => {
      a.addEventListener('click', (e) => {
        const id = a.getAttribute('href');
        if (id.length < 2) return;
        const target = $(id);
        if (!target) return;
        e.preventDefault();
        const navH = document.querySelector('.site-head').offsetHeight;
        const top = target.getBoundingClientRect().top + window.pageYOffset - navH + 1;
        window.scrollTo({ top, behavior: reduceMotion ? 'auto' : 'smooth' });
        const eyebrow = target.querySelector('.eyebrow');
        if (eyebrow) {
          eyebrow.style.transition = 'none';
          eyebrow.style.opacity = '0.25';
          requestAnimationFrame(() => {
            eyebrow.style.transition = 'opacity .6s ease';
            eyebrow.style.opacity = '1';
          });
        }
      });
    });
  }

  /* ---------------------------------------------------------------
     REVEAL ON SCROLL
  --------------------------------------------------------------- */
  function initReveal() {
    const items = $$('[data-reveal]');
    if (!items.length) return;
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );
    items.forEach((el) => observer.observe(el));
  }

  /* ---------------------------------------------------------------
     MAGNETIC BUTTONS
  --------------------------------------------------------------- */
  function initMagnetic() {
    if (reduceMotion || isTouch) return;
    $$('.magnetic').forEach((btn) => {
      btn.addEventListener('mousemove', (e) => {
        const r = btn.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2;
        const y = e.clientY - r.top - r.height / 2;
        btn.style.transform = `translate(${x * 0.22}px, ${y * 0.35}px)`;
      });
      btn.addEventListener('mouseleave', () => { btn.style.transform = ''; });
    });
  }

  /* ---------------------------------------------------------------
     BUTTON RIPPLE
  --------------------------------------------------------------- */
  function initRipple() {
    $$('.btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const r = btn.getBoundingClientRect();
        btn.style.setProperty('--rx', (e.clientX - r.left) + 'px');
        btn.style.setProperty('--ry', (e.clientY - r.top) + 'px');
        btn.classList.remove('is-rippling');
        requestAnimationFrame(() => btn.classList.add('is-rippling'));
      });
    });
  }

  /* ---------------------------------------------------------------
     CARD TILT
  --------------------------------------------------------------- */
  function initTilt() {
    if (reduceMotion || isTouch) return;
    $$('.tilt').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(800px) rotateY(${px * 6}deg) rotateX(${py * -6}deg) translateY(-2px)`;
      });
      card.addEventListener('mouseleave', () => { card.style.transform = ''; });
    });
  }

  /* ---------------------------------------------------------------
     TYPING EFFECT (hero role line)
  --------------------------------------------------------------- */
  function initTyping() {
    const el = $('#typeTarget');
    if (!el) return;
    const words = ['Video Editor', 'Motion Designer', 'Story Shaper', 'Retention Engineer'];
    let wi = 0, ci = 0, deleting = false;

    function step() {
      const word = words[wi];
      ci += deleting ? -1 : 1;
      el.textContent = word.slice(0, ci);

      let delay = deleting ? 45 : 75;
      if (!deleting && ci === word.length) { delay = 1600; deleting = true; }
      else if (deleting && ci === 0) { deleting = false; wi = (wi + 1) % words.length; delay = 300; }
      setTimeout(step, delay);
    }
    step();
  }

  /* ---------------------------------------------------------------
     ANIMATED COUNTERS
  --------------------------------------------------------------- */
  function initCounters() {
    const counters = $$('.counter');
    if (!counters.length) return;
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          animateCounter(entry.target);
          obs.unobserve(entry.target);
        });
      },
      { threshold: 0.4 }
    );
    counters.forEach((c) => observer.observe(c));
  }

  function animateCounter(el) {
    const target = parseFloat(el.dataset.count || '0');
    const decimals = parseInt(el.dataset.decimal || '0', 10);
    const suffix = el.dataset.suffix || '';
    const duration = 1400;
    const start = performance.now();

    function frame(now) {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      const value = target * eased;
      el.textContent = value.toFixed(decimals) + suffix;
      if (p < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  /* ---------------------------------------------------------------
     ANIMATED BARS (skills + comparison) — driven by data-width
  --------------------------------------------------------------- */
  function initBars() {
    const bars = $$('.skill__bar span, .compare-row__bar span');
    if (!bars.length) return;
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const target = entry.target;
          requestAnimationFrame(() => { target.style.width = target.dataset.width || '0%'; });
          obs.unobserve(target);
        });
      },
      { threshold: 0.3 }
    );
    bars.forEach((b) => observer.observe(b));
  }

  /* ---------------------------------------------------------------
     PROCESS LINE FILL — fills as the section scrolls through view
  --------------------------------------------------------------- */
  function initProcessFill() {
    const section = $('#processLine');
    const fill = $('#processFill');
    if (!section || !fill) return;
    function update() {
      const r = section.getBoundingClientRect();
      const vh = window.innerHeight;
      const total = r.height + vh * 0.6;
      const seen = Math.min(Math.max(vh * 0.8 - r.top, 0), total);
      const pct = Math.min((seen / total) * 100, 100);
      fill.style.width = pct + '%';
    }
    document.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  /* ---------------------------------------------------------------
     PORTFOLIO FILTER
  --------------------------------------------------------------- */
  function initFilters() {
    const pills = $$('.filter-pill');
    const cards = $$('.project-card');
    if (!pills.length || !cards.length) return;

    pills.forEach((pill) => {
      pill.addEventListener('click', () => {
        pills.forEach((p) => p.classList.remove('is-active'));
        pill.classList.add('is-active');
        const filter = pill.dataset.filter;
        cards.forEach((card) => {
          const show = filter === 'all' || card.dataset.category === filter;
          card.classList.toggle('is-hidden', !show);
        });
      });
    });
  }

  /* ---------------------------------------------------------------
     PROJECT LIGHTBOX MODAL
  --------------------------------------------------------------- */
  function initModal() {
    const modal = $('#projectModal');
    const cards = $$('.project-card');
    if (!modal || !cards.length) return;

    const imgEl = $('#modalImg');
    const catEl = $('#modalCat');
    const titleEl = $('#modalTitle');
    const descEl = $('#modalDesc');
    const clientEl = $('#modalClient');
    const durationEl = $('#modalDuration');
    const toolsEl = $('#modalTools');

    function open(card) {
      imgEl.src = card.querySelector('img').src;
      imgEl.alt = card.dataset.title || '';
      catEl.textContent = card.querySelector('.project-card__cat').textContent;
      titleEl.textContent = card.dataset.title || '';
      descEl.textContent = card.dataset.desc || '';
      clientEl.textContent = card.dataset.client || '';
      durationEl.textContent = card.dataset.duration || '';
      toolsEl.textContent = card.dataset.tools || '';
      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    }
    function close() {
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    }

    cards.forEach((card) => {
      card.addEventListener('click', () => open(card));
      card.setAttribute('tabindex', '0');
      card.addEventListener('keydown', (e) => { if (e.key === 'Enter') open(card); });
    });
    $('#modalClose').addEventListener('click', close);
    $('#modalBackdrop').addEventListener('click', close);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  }

  /* ---------------------------------------------------------------
     TESTIMONIAL SLIDER
  --------------------------------------------------------------- */
  function initTestimonials() {
    const track = $('#testiTrack');
    const dotsWrap = $('#testiDots');
    if (!track || !dotsWrap) return;
    const slides = $$('.testimonial-card', track);
    let index = 0, paused = false;

    slides.forEach((_, i) => {
      const dot = document.createElement('button');
      dot.setAttribute('aria-label', 'Go to testimonial ' + (i + 1));
      if (i === 0) dot.classList.add('is-active');
      dot.addEventListener('click', () => goTo(i));
      dotsWrap.appendChild(dot);
    });
    const dots = $$('button', dotsWrap);

    function goTo(i) {
      index = i;
      track.style.transform = `translateX(-${index * 100}%)`;
      dots.forEach((d, di) => d.classList.toggle('is-active', di === index));
    }
    function next() { goTo((index + 1) % slides.length); }

    setInterval(() => { if (!paused) next(); }, 5500);
    track.addEventListener('mouseenter', () => paused = true);
    track.addEventListener('mouseleave', () => paused = false);
  }

  /* ---------------------------------------------------------------
     FAQ ACCORDION
  --------------------------------------------------------------- */
  function initAccordion() {
    $$('.accordion__item').forEach((item) => {
      const trigger = $('.accordion__trigger', item);
      const panel = $('.accordion__panel', item);
      trigger.addEventListener('click', () => {
        const isOpen = item.classList.contains('is-open');
        $$('.accordion__item').forEach((i) => {
          i.classList.remove('is-open');
          $('.accordion__panel', i).style.maxHeight = null;
        });
        if (!isOpen) {
          item.classList.add('is-open');
          panel.style.maxHeight = panel.scrollHeight + 'px';
        }
      });
    });
  }

  /* ---------------------------------------------------------------
     CONTACT FORM VALIDATION + MAILTO SUBMIT
  --------------------------------------------------------------- */
  function initContactForm() {
    const form = $('#contactForm');
    if (!form) return;

    function setError(field, message) {
      const wrap = field.closest('.field');
      const errorEl = wrap.querySelector('.field__error');
      wrap.classList.toggle('has-error', Boolean(message));
      if (errorEl) errorEl.textContent = message || '';
    }

    function validate() {
      let ok = true;
      const name = $('#name'), email = $('#email'), message = $('#message');

      if (!name.value.trim()) { setError(name, 'Please enter your name.'); ok = false; }
      else setError(name, '');

      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailPattern.test(email.value.trim())) { setError(email, 'Please enter a valid email.'); ok = false; }
      else setError(email, '');

      if (message.value.trim().length < 10) { setError(message, 'Tell me a little more (10+ characters).'); ok = false; }
      else setError(message, '');

      return ok;
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!validate()) return;

      const data = new FormData(form);
      const checkedServices = $$('input[name="services"]:checked', form).map((c) => c.value);
      const servicesText = checkedServices.length ? checkedServices.join(', ') : 'Not specified';
      const phone = (data.get('phone') || '').toString().trim();

      const subject = `New project enquiry from ${data.get('name')}`;
      const body =
        `Name: ${data.get('name')}\n` +
        `Email: ${data.get('email')}\n` +
        `Phone / WhatsApp: ${phone || 'Not provided'}\n` +
        `Services needed: ${servicesText}\n` +
        `Budget: ${data.get('budget')}\n\n` +
        `Project details:\n${data.get('message')}`;

      window.location.href =
        `mailto:yesyesnaman18@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

      showToast('Opening your email client…');
    });
  }

  /* ---------------------------------------------------------------
     COPY-TO-CLIPBOARD (e.g. Discord handle — no public profile URL)
  --------------------------------------------------------------- */
  function initCopyButtons() {
    $$('[data-copy]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const value = btn.dataset.copy;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(value).then(() => showToast(`Copied "${value}" to clipboard`));
        } else {
          showToast(`Discord: ${value}`);
        }
      });
    });

    // Fallback "checked" styling for browsers without :has() support
    $$('.checkbox input').forEach((input) => {
      input.addEventListener('change', () => {
        input.closest('.checkbox').classList.toggle('is-checked', input.checked);
      });
    });
  }

  function showToast(text) {
    const toast = $('#toast');
    if (!toast) return;
    toast.textContent = text;
    toast.classList.add('is-visible');
    setTimeout(() => toast.classList.remove('is-visible'), 3200);
  }

  /* ---------------------------------------------------------------
     SCROLL TO TOP BUTTON
  --------------------------------------------------------------- */
  function initToTop() {
    const btn = $('#toTop');
    if (!btn) return;
    document.addEventListener('scroll', () => {
      btn.classList.toggle('is-visible', window.scrollY > window.innerHeight * 0.6);
    }, { passive: true });
    btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }));
  }

  /* ---------------------------------------------------------------
     FOOTER YEAR
  --------------------------------------------------------------- */
  function initYear() {
    const el = $('#year');
    if (el) el.textContent = new Date().getFullYear();
  }

  /* ---------------------------------------------------------------
     HERO WAVEFORM (procedural canvas, no assets needed)
  --------------------------------------------------------------- */
  function initWaveform() {
    const canvas = $('#waveform');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let bars = [];

    function resize() {
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * devicePixelRatio;
      canvas.height = rect.height * devicePixelRatio;
      const count = Math.floor(rect.width / 6);
      bars = Array.from({ length: count }, () => 0.15 + Math.random() * 0.85);
    }
    resize();
    window.addEventListener('resize', resize);

    let t = 0;
    function draw() {
      t += 0.04;
      const w = canvas.width, h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      const styles = getComputedStyle(document.documentElement);
      const accent = styles.getPropertyValue('--accent').trim() || '#FF4D2E';
      const secondary = styles.getPropertyValue('--text-soft').trim() || 'rgba(154,154,159,.45)';
      const barW = w / bars.length;
      bars.forEach((base, i) => {
        const wave = Math.sin(t + i * 0.4) * 0.25;
        const amp = Math.max(0.08, Math.min(1, base + wave));
        const barH = amp * h;
        ctx.fillStyle = i / bars.length < 0.22 ? accent : secondary;
        ctx.fillRect(i * barW, (h - barH) / 2, barW * 0.6, barH);
      });
      requestAnimationFrame(draw);
    }
    if (!reduceMotion) draw(); else draw();
  }

  /* ---------------------------------------------------------------
     HERO BACKGROUND PARTICLES (subtle floating dust)
  --------------------------------------------------------------- */
  function initParticles() {
    const canvas = $('#particles');
    if (!canvas || reduceMotion) return;
    const ctx = canvas.getContext('2d');
    let particles = [];

    function resize() {
      canvas.width = canvas.offsetWidth * devicePixelRatio;
      canvas.height = canvas.offsetHeight * devicePixelRatio;
      const count = Math.floor((canvas.width * canvas.height) / 90000);
      particles = Array.from({ length: Math.min(count, 60) }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * 1.6 + 0.4,
        s: Math.random() * 0.25 + 0.05,
      }));
    }
    resize();
    window.addEventListener('resize', resize);

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const rgb = getComputedStyle(document.documentElement).getPropertyValue('--particle-rgb').trim() || '245,245,244';
      ctx.fillStyle = `rgba(${rgb},.35)`;
      particles.forEach((p) => {
        p.y -= p.s;
        if (p.y < 0) p.y = canvas.height;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      });
      requestAnimationFrame(draw);
    }
    draw();
  }

  /* ---------------------------------------------------------------
     INIT
  --------------------------------------------------------------- */
  document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initLoader();
    initHeroTimecode();
    initCursor();
    initScrollProgress();
    initActiveSection();
    initMobileMenu();
    initAnchorScroll();
    initReveal();
    initMagnetic();
    initRipple();
    initTilt();
    initTyping();
    initCounters();
    initBars();
    initProcessFill();
    initFilters();
    initModal();
    initTestimonials();
    initAccordion();
    initContactForm();
    initCopyButtons();
    initToTop();
    initYear();
    initWaveform();
    initParticles();
  });
})();
