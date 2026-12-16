(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Ano no rodapé ---------- */
  $('#year').textContent = new Date().getFullYear();

  /* ---------- Menu mobile ---------- */
  const burger = $('#burger');
  const nav = $('#nav');
  const setMenu = (open) => {
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    nav.classList.toggle('is-open', open);
    document.body.classList.toggle('menu-open', open);
  };
  burger.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
  $$('a', nav).forEach((a) => a.addEventListener('click', () => setMenu(false)));
  window.addEventListener('keydown', (e) => e.key === 'Escape' && setMenu(false));

  /* ---------- Scroll: progresso, header, parallax, botão WhatsApp ---------- */
  const header = $('.header');
  const bar = $('.progress span');
  const heroContent = $('.hero__content');
  const heroGrid = $('.hero__grid');
  const glow1 = $('.hero__glow--1');
  const glow2 = $('.hero__glow--2');
  const wa = $('.wa-float');
  let ticking = false;

  const onScroll = () => {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    header.classList.toggle('is-scrolled', y > 20);
    wa.classList.toggle('is-visible', y > window.innerHeight * 0.6);

    if (!reduceMotion && y < window.innerHeight * 1.2) {
      const p = y / window.innerHeight;
      heroContent.style.transform = `translate3d(0, ${y * 0.25}px, 0)`;
      heroContent.style.opacity = String(Math.max(0, 1 - p * 1.3));
      heroGrid.style.transform = `translate3d(0, ${y * 0.12}px, 0)`;
      glow1.style.transform = `translate3d(${y * -0.1}px, ${y * 0.3}px, 0)`;
      glow2.style.transform = `translate3d(${y * 0.12}px, ${y * -0.1}px, 0)`;
    }
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });
  onScroll();

  /* ---------- Revelar ao rolar (com escalonamento) ---------- */
  // Escalona elementos irmãos para entrarem em sequência
  const groups = new Map();
  $$('.reveal').forEach((el) => {
    const parent = el.parentElement;
    const idx = groups.get(parent) || 0;
    el.style.setProperty('--d', `${Math.min(idx, 6) * 0.08}s`);
    groups.set(parent, idx + 1);
  });

  const revealIO = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealIO.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
  $$('.reveal').forEach((el) => revealIO.observe(el));

  /* ---------- Contadores ---------- */
  const animateCount = (el) => {
    const to = Number(el.dataset.count);
    const from = Number(el.dataset.from || 0);
    if (reduceMotion) { el.textContent = to; return; }
    const dur = 1400;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = Math.round(from + (to - from) * eased);
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const countIO = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        animateCount(entry.target);
        countIO.unobserve(entry.target);
      }
    });
  }, { threshold: 0.6 });
  $$('[data-count]').forEach((el) => countIO.observe(el));

  /* ---------- Serviços: item ativo conforme a rolagem ---------- */
  const services = $$('.service');
  const svcCurrent = $('#svcCurrent');
  const svcIO = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        services.forEach((s) => s.classList.remove('is-active'));
        entry.target.classList.add('is-active');
        const n = entry.target.dataset.index;
        if (svcCurrent.textContent !== n) {
          svcCurrent.style.opacity = '0';
          svcCurrent.style.transform = 'translateY(-10px)';
          setTimeout(() => {
            svcCurrent.textContent = n;
            svcCurrent.style.opacity = '1';
            svcCurrent.style.transform = 'none';
          }, 180);
        }
      }
    });
  }, { rootMargin: '-45% 0px -45% 0px' });
  services.forEach((s) => svcIO.observe(s));
  services[0]?.classList.add('is-active');

  /* ---------- Navegação ativa ---------- */
  const navLinks = $$('.nav a:not(.btn)');
  const navIO = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        navLinks.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === `#${entry.target.id}`));
      }
    });
  }, { rootMargin: '-50% 0px -50% 0px' });
  navLinks.forEach((a) => {
    const sec = $(a.getAttribute('href'));
    if (sec) navIO.observe(sec);
  });

  /* ---------- Abas dos planos ---------- */
  const tabs = $$('.tab');
  const pill = $('.tabs__pill');
  const panels = $$('.plans__panel');
  const movePill = (tab) => {
    pill.style.width = `${tab.offsetWidth}px`;
    pill.style.transform = `translateX(${tab.offsetLeft - 5}px)`;
  };
  tabs.forEach((tab) => tab.addEventListener('click', () => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', on);
    });
    movePill(tab);
    panels.forEach((p) => {
      const on = p.dataset.panel === tab.dataset.tab;
      p.hidden = !on;
      p.classList.toggle('is-active', on);
      p.classList.remove('is-entering');
      if (on) { void p.offsetWidth; p.classList.add('is-entering'); }
    });
  }));
  const syncPill = () => movePill($('.tab.is-active'));
  window.addEventListener('resize', syncPill);
  document.fonts?.ready.then(syncPill);
  syncPill();

  /* ---------- Formulário (abre o e-mail do usuário) ---------- */
  const form = $('#contactForm');
  const status = $('#formStatus');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let ok = true;
    $$('[required]', form).forEach((input) => {
      const valid = input.value.trim() && (input.type !== 'email' || /^\S+@\S+\.\S+$/.test(input.value));
      input.closest('.field').classList.toggle('is-invalid', !valid);
      if (!valid) ok = false;
    });
    if (!ok) { status.textContent = 'Preencha nome, e-mail válido e mensagem.'; return; }

    const d = Object.fromEntries(new FormData(form));
    const subject = `[Site] ${d.topic} — ${d.name}`;
    const body = `Nome: ${d.name}\nEmpresa/Órgão: ${d.company || '-'}\nE-mail: ${d.email}\nAssunto: ${d.topic}\n\n${d.message}`;
    window.location.href = `mailto:sac@tecnetbr.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    status.textContent = 'Abrindo seu aplicativo de e-mail…';
  });
  $$('input, textarea', form).forEach((el) =>
    el.addEventListener('input', () => el.closest('.field').classList.remove('is-invalid'))
  );
})();
