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
  const heroContent = $('.hero__layout');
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

  /* =========================================================
     HERO INTERATIVO
     ========================================================= */
  const hero = $('.hero');
  const finePointer = window.matchMedia('(pointer: fine)').matches;

  /* ---------- Palavra rotativa no título ---------- */
  const words = $$('.rotator__word');
  if (words.length > 1 && !reduceMotion) {
    let wi = 0;
    setInterval(() => {
      if (document.hidden) return;
      const cur = words[wi];
      wi = (wi + 1) % words.length;
      const next = words[wi];
      cur.classList.remove('is-active');
      cur.classList.add('is-leaving');
      next.classList.remove('is-leaving');
      next.classList.add('is-active');
      setTimeout(() => cur.classList.remove('is-leaving'), 800);
    }, 2600);
  }

  /* ---------- Rede de partículas (reage ao mouse/toque) ---------- */
  const canvas = $('#heroCanvas');
  const ctx = canvas.getContext('2d');
  const pointer = { x: -9999, y: -9999, active: false };
  let pts = [];
  let cw = 0, ch = 0, dpr = 1, heroVisible = true, rafId = 0;

  const sizeCanvas = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    cw = hero.clientWidth; ch = hero.clientHeight;
    canvas.width = cw * dpr; canvas.height = ch * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.min(110, Math.round((cw * ch) / 13000));
    pts = Array.from({ length: n }, () => ({
      x: Math.random() * cw, y: Math.random() * ch,
      vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35,
      r: Math.random() * 1.4 + .6,
    }));
  };

  const LINK = 130, MOUSE = 190;
  const draw = () => {
    ctx.clearRect(0, 0, cw, ch);
    for (const p of pts) {
      if (!reduceMotion) {
        // Leve repulsão perto do cursor
        if (pointer.active) {
          const dx = p.x - pointer.x, dy = p.y - pointer.y, d2 = dx * dx + dy * dy;
          if (d2 < 90 * 90 && d2 > 0.01) {
            const f = (1 - Math.sqrt(d2) / 90) * .6;
            p.vx += (dx / Math.sqrt(d2)) * f * .15;
            p.vy += (dy / Math.sqrt(d2)) * f * .15;
          }
        }
        p.vx *= .985; p.vy *= .985;
        const sp = Math.hypot(p.vx, p.vy);
        if (sp < .12) { p.vx += (Math.random() - .5) * .04; p.vy += (Math.random() - .5) * .04; }
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > cw) p.vx *= -1;
        if (p.y < 0 || p.y > ch) p.vy *= -1;
      }
    }
    // Linhas entre pontos próximos
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      for (let j = i + 1; j < pts.length; j++) {
        const b = pts[j];
        const dx = a.x - b.x, dy = a.y - b.y, d2 = dx * dx + dy * dy;
        if (d2 < LINK * LINK) {
          ctx.strokeStyle = `rgba(199,200,242,${(1 - Math.sqrt(d2) / LINK) * .22})`;
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
      // Linhas até o cursor
      if (pointer.active) {
        const dx = a.x - pointer.x, dy = a.y - pointer.y, d = Math.hypot(dx, dy);
        if (d < MOUSE) {
          ctx.strokeStyle = `rgba(255,255,255,${(1 - d / MOUSE) * .55})`;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(pointer.x, pointer.y); ctx.stroke();
        }
      }
    }
    for (const p of pts) {
      ctx.fillStyle = 'rgba(255,255,255,.75)';
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    }
  };

  const loop = () => {
    draw();
    rafId = heroVisible && !document.hidden && !reduceMotion ? requestAnimationFrame(loop) : 0;
  };
  const startLoop = () => { if (!rafId && !reduceMotion) rafId = requestAnimationFrame(loop); };

  sizeCanvas(); draw(); startLoop();
  let resizeT;
  window.addEventListener('resize', () => { clearTimeout(resizeT); resizeT = setTimeout(() => { sizeCanvas(); draw(); }, 150); });
  new IntersectionObserver(([e]) => { heroVisible = e.isIntersecting; if (heroVisible) startLoop(); }).observe(hero);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) startLoop(); });

  /* ---------- Holofote, inclinação 3D e botões magnéticos ---------- */
  const visual = $('#heroVisual');
  const vcards = $$('.vcard', visual || document);
  const spot = $('.hero__spot');
  const target = { x: 0, y: 0 }, cur = { x: 0, y: 0 };
  let tiltRaf = 0;

  const tilt = () => {
    cur.x += (target.x - cur.x) * .08;
    cur.y += (target.y - cur.y) * .08;
    if (visual) {
      visual.style.transform = `perspective(1200px) rotateY(${cur.x * 9}deg) rotateX(${-cur.y * 7}deg)`;
      vcards.forEach((c) => {
        const d = Number(c.dataset.depth || 20);
        c.style.transform = `translate3d(${cur.x * d}px, ${cur.y * d}px, ${d}px)`;
      });
    }
    tiltRaf = Math.abs(target.x - cur.x) > .001 || Math.abs(target.y - cur.y) > .001 ? requestAnimationFrame(tilt) : 0;
  };

  hero.addEventListener('pointermove', (e) => {
    const r = hero.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    pointer.x = x; pointer.y = y; pointer.active = true;
    spot.style.setProperty('--mx', `${x}px`);
    spot.style.setProperty('--my', `${y}px`);
    if (!reduceMotion) {
      target.x = (x / r.width) * 2 - 1;
      target.y = (y / r.height) * 2 - 1;
      if (!tiltRaf) tiltRaf = requestAnimationFrame(tilt);
    }
  });
  hero.addEventListener('pointerleave', () => {
    pointer.active = false;
    target.x = 0; target.y = 0;
    if (!tiltRaf && !reduceMotion) tiltRaf = requestAnimationFrame(tilt);
  });

  if (finePointer && !reduceMotion) {
    $$('.magnetic').forEach((btn) => {
      btn.addEventListener('pointermove', (e) => {
        const r = btn.getBoundingClientRect();
        const mx = e.clientX - (r.left + r.width / 2);
        const my = e.clientY - (r.top + r.height / 2);
        btn.style.transform = `translate(${mx * .25}px, ${my * .35}px)`;
      });
      btn.addEventListener('pointerleave', () => { btn.style.transform = ''; });
    });
  }

  /* ---------- Soluções: cartões que expandem ao clicar ---------- */
  const solCards = $$('[data-card]');
  const setCardOpen = (card, open) => {
    card.classList.toggle('is-open', open);
    const btn = $('.card__toggle', card);
    const label = $('.card__toggle-label', btn);
    if (!label.dataset.label) label.dataset.label = label.textContent;
    btn.setAttribute('aria-expanded', String(open));
    label.textContent = open ? 'Ver menos' : label.dataset.label;
  };
  solCards.forEach((card) => {
    card.addEventListener('click', (e) => {
      if (e.target.closest('a')) return; // links internos funcionam normalmente
      const open = !card.classList.contains('is-open');
      solCards.forEach((c) => { if (c !== card && c.classList.contains('is-open')) setCardOpen(c, false); });
      setCardOpen(card, open);
    });
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--cx', `${e.clientX - r.left}px`);
      card.style.setProperty('--cy', `${e.clientY - r.top}px`);
    });
  });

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
