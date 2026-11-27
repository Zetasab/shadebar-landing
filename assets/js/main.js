// Enlaces que aún no existen: si están vacíos, el botón se oculta.
const LINKS = {
  exe: '',
  donate: 'https://ko-fi.com/shadebar'
};

(function () {
  const exe = document.getElementById('exe-link');
  if (exe) LINKS.exe ? (exe.href = LINKS.exe) : exe.remove();

  const donate = document.getElementById('donate-link');
  if (donate) {
    if (LINKS.donate) {
      donate.href = LINKS.donate;
      donate.target = '_blank';
      donate.rel = 'noopener';
    } else {
      donate.remove();
    }
  }

  // Parallax de las notificaciones de la cabecera. Cada tarjeta: x e y en % de la cabecera,
  // d = cuánto se queda atrás al bajar (negativo = va más rápido, está delante), sx = deriva lateral.
  const CARDS = [
    // Detrás, alrededor del titular.
    { x: 3, y: 4, s: 0.95, b: 2, o: 0.75, c: '#25d366', d: 0.35, sx: -0.12 },
    { x: 12, y: 17, s: 1.05, b: 1, o: 0.8, c: '#0a84ff', d: 0.2, sx: -0.2 },
    { x: 26, y: 1, s: 0.7, b: 5, o: 0.5, c: '#ff9f0a', d: 0.55, sx: 0.08 },
    { x: 78, y: 3, s: 1, b: 2, o: 0.75, c: '#5b5fc7', d: 0.3, sx: 0.15 },
    { x: 85, y: 16, s: 0.85, b: 3, o: 0.65, c: '#ff375f', d: 0.4, sx: 0.2 },
    { x: 62, y: 26, s: 0.75, b: 5, o: 0.5, c: '#64d2ff', d: 0.55, sx: 0.1 },
    { x: 4, y: 30, s: 0.8, b: 4, o: 0.55, c: '#ffd60a', d: 0.5, sx: -0.1 },
    // Detrás, suben desde abajo junto a los botones de prueba al hacer scroll.
    { x: -4, y: 101, s: 0.95, b: 1, o: 0.8, c: '#ff375f', d: -0.16, sx: 0.06 },
    { x: 85, y: 103, s: 1, b: 1, o: 0.8, c: '#25d366', d: -0.18, sx: -0.06 },
    // Delante, por encima de los bordes de la demo.
    { x: -3, y: 42, s: 1.15, b: 0, o: 0.95, c: '#5b5fc7', d: -0.25, sx: 0.12, front: true },
    { x: 86, y: 52, s: 1.2, b: 0, o: 0.95, c: '#25d366', d: -0.3, sx: -0.12, front: true },
    { x: -2, y: 70, s: 1, b: 1, o: 0.9, c: '#ff9f0a', d: -0.18, sx: 0.1, front: true },
    { x: 88, y: 76, s: 1.05, b: 0, o: 0.9, c: '#0a84ff', d: -0.22, sx: -0.1, front: true }
  ];
  const hero = document.getElementById('top');
  const back = document.querySelector('.bg-cards');
  const front = document.querySelector('.fg-cards');
  if (hero && back) {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const els = CARDS.map((c, i) => {
      const el = document.createElement('span');
      el.className = 'bg-card';
      el.innerHTML = '<i></i><b></b><em></em>';
      el.style.cssText = `left:${c.x}%;top:${c.y}%;--b:${c.b}px;--o:${c.o};--c:${c.c};--t:${9 + (i % 5) * 1.7}s;animation-direction:${i % 2 ? 'reverse' : 'normal'};animation-delay:${-i * 2.3}s`;
      el.style.transform = `scale(${c.s})`;
      (c.front && front ? front : back).appendChild(el);
      return el;
    });
    if (!reduce) {
      let ticking = false;
      const update = () => {
        ticking = false;
        const y = window.scrollY;
        if (y > hero.offsetTop + hero.offsetHeight) return;
        els.forEach((el, i) => {
          const c = CARDS[i];
          // Deriva lateral más un vaivén suave, cada tarjeta con su fase.
          const x = y * c.sx + Math.sin(y * 0.004 + i * 1.3) * 40 * Math.abs(c.d - 0.6);
          el.style.transform = `translate3d(${x.toFixed(1)}px, ${(y * c.d).toFixed(1)}px, 0) scale(${c.s})`;
        });
      };
      window.addEventListener('scroll', () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(update);
        }
      }, { passive: true });
      update();
    }
  }

  const nav = document.getElementById('nav');
  const onScroll = () => nav && nav.classList.toggle('is-scrolled', window.scrollY > 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // Píldora del menú que sigue al ratón.
  const links = document.querySelector('.nav-links');
  if (links) {
    links.classList.add('has-js');
    const pill = document.createElement('span');
    pill.className = 'nav-hover';
    pill.setAttribute('aria-hidden', 'true');
    links.prepend(pill);
    const move = (a) => {
      pill.style.setProperty('--x', a.offsetLeft + 'px');
      pill.style.setProperty('--w', a.offsetWidth + 'px');
      links.classList.add('is-hovering');
    };
    links.querySelectorAll('a').forEach((a) => {
      a.addEventListener('pointerenter', () => move(a));
      a.addEventListener('focus', () => move(a));
      a.addEventListener('blur', () => links.classList.remove('is-hovering'));
    });
    links.addEventListener('pointerleave', () => links.classList.remove('is-hovering'));
  }

  // Controles de ejemplo en Funciones: se encienden y apagan al pulsarlos.
  document.querySelectorAll('.cc-round').forEach((b) => {
    b.addEventListener('click', () => b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')));
  });

  // Grupo de notificaciones: se abre al pulsarlo y se cierra con "Mostrar menos".
  document.querySelectorAll('.nstack').forEach((stack) => {
    const cards = stack.querySelector('.nstack-cards');
    const less = stack.querySelector('.nstack-less');
    const set = (open) => {
      stack.classList.toggle('is-open', open);
      cards.setAttribute('aria-expanded', String(open));
      less.tabIndex = open ? 0 : -1;
    };
    cards.addEventListener('click', () => set(!stack.classList.contains('is-open')));
    less.addEventListener('click', () => set(false));
  });

  // A tu manera: cada opción cambia el aspecto de la tarjeta de ejemplo.
  document.querySelectorAll('.looks').forEach((box) => {
    const preview = box.querySelector('.looks-preview');
    box.querySelectorAll('[data-look]').forEach((b) => {
      if (b === preview) return;
      b.addEventListener('click', () => {
        box.querySelectorAll('.looks-options button').forEach((o) => o.setAttribute('aria-checked', String(o === b)));
        preview.dataset.look = b.dataset.look;
      });
    });
  });

  const items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('is-visible');
          io.unobserve(e.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach((el) => io.observe(el));
  } else {
    items.forEach((el) => el.classList.add('is-visible'));
  }

  const copy = document.getElementById('copy-mail');
  if (copy) {
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText('shadebar.app@outlook.com');
        const label = copy.querySelector('span');
        label.textContent = window.i18n.t('contact.copied');
        label.dataset.i18n = 'contact.copied';
        copy.classList.add('is-done');
        clearTimeout(copy._t);
        copy._t = setTimeout(() => {
          label.textContent = window.i18n.t('contact.copy');
          label.dataset.i18n = 'contact.copy';
          copy.classList.remove('is-done');
        }, 1800);
      } catch (_) {
        window.location.href = 'mailto:shadebar.app@outlook.com';
      }
    });
  }
  // Administrador de tareas simulado: las demás apps varían y ShadeBar se queda casi a cero
  const tm = document.querySelector('.taskmgr');
  if (tm) {
    const rows = [...tm.querySelectorAll('tbody tr[data-cpu]')];
    const base = rows.map((r) => ({ cpu: +r.dataset.cpu, mem: +r.dataset.mem }));
    const cpuTotal = document.getElementById('tm-cpu-total');
    const memTotal = document.getElementById('tm-mem-total');
    const heat = (a) => `rgba(255, 200, 0, ${a.toFixed(3)})`;
    const fmt = (n, d) => n.toLocaleString(document.documentElement.lang || 'en', { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: 'always' });
    const draw = (jitter) => {
      let cpuSum = 0;
      let memSum = 0;
      rows.forEach((r, i) => {
        const idle = r.hasAttribute('data-idle');
        const cpu = idle ? (Math.random() < 0.2 ? 0.1 : 0) : Math.max(0.1, base[i].cpu * (1 + (jitter ? (Math.random() - 0.5) * 0.9 : 0)));
        const mem = base[i].mem + (jitter ? (Math.random() - 0.5) * (idle ? 1.2 : base[i].mem * 0.02) : 0);
        cpuSum += cpu;
        memSum += mem;
        const [, c, m] = r.children;
        c.textContent = fmt(cpu, 1) + ' %';
        m.textContent = fmt(mem, 1) + ' MB';
        c.style.backgroundColor = heat(0.06 + Math.min(cpu / 6, 1) * 0.34);
        m.style.backgroundColor = heat(0.06 + Math.min(mem / 1500, 1) * 0.34);
      });
      cpuTotal.textContent = Math.round(cpuSum + 1.5) + '%';
      memTotal.textContent = Math.round(28 + memSum / 160) + '%';
    };
    draw(false);
    document.addEventListener('langchange', () => draw(false));
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      let timer = 0;
      new IntersectionObserver(([e]) => {
        clearInterval(timer);
        if (e.isIntersecting) timer = setInterval(() => draw(true), 1600);
      }).observe(tm);
    }
  }
  // Preguntas: abrir y cerrar con la altura animada
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('.faq details').forEach((d) => {
    const summary = d.querySelector('summary');
    summary.addEventListener('click', (e) => {
      if (reduce) return;
      e.preventDefault();
      const closing = d.classList.contains('is-closing');
      const start = d.offsetHeight;
      if (d._anim) { d._anim.onfinish = null; d._anim.cancel(); }
      d.classList.remove('is-closing');
      let end;
      if (d.open && !closing) {
        d.classList.add('is-closing');
        end = summary.offsetHeight;
      } else {
        d.open = true;
        end = d.offsetHeight;
      }
      d._anim = d.animate({ height: [start + 'px', end + 'px'] }, { duration: 420, easing: 'cubic-bezier(0.32, 0.72, 0, 1)' });
      d._anim.onfinish = () => {
        if (d.classList.contains('is-closing')) d.open = false;
        d.classList.remove('is-closing');
        d._anim = null;
      };
    });
  });
  // Enlaces a una pregunta concreta (p. ej. #faq-mail): la abren al llegar
  const openFaq = (hash) => {
    const d = hash && hash.length > 1 ? document.getElementById(hash.slice(1)) : null;
    if (d && d.tagName === 'DETAILS') d.open = true;
  };
  openFaq(location.hash);
  window.addEventListener('hashchange', () => openFaq(location.hash));
  document.querySelectorAll('a[href^="#faq-"]').forEach((a) => a.addEventListener('click', () => openFaq(a.getAttribute('href'))));
  // Versión del botón de novedades: sale de version.json (si no carga, se queda la escrita en el HTML)
  const ver = document.getElementById('site-version');
  if (ver && location.protocol !== 'file:') {
    fetch('version.json', { cache: 'no-cache' })
      .then((r) => r.json())
      .then((v) => { if (v.version) ver.textContent = 'v' + v.version; })
      .catch(() => {});
  }
})();
