// Demo de la cabecera: carga la interfaz real de ShadeBar (demo/), la escala al escritorio de ejemplo
// y hace de puente entre el panel, la ventana de ajustes y los botones de prueba.
(function () {
  const frame = document.getElementById('demo-frame');
  const wrap = document.getElementById('demo-wrap');
  const screen = document.getElementById('demo-screen');
  const overlay = document.getElementById('demo-settings');
  const win = document.getElementById('demo-window');
  const settingsFrame = document.getElementById('settings-frame');
  if (!frame || !wrap || !screen) return;

  // Ventana del panel en la app (ancho medio, alto estándar con reproductor y calendario).
  const APP_W = 480;
  const APP_H = 784;
  // Ventana de ajustes.
  const SET_W = 900;
  const SET_H = 620;

  let latestSettings = null;
  let settingsLoaded = false;

  const panelWin = () => frame.contentWindow;
  const settingsWin = () => settingsFrame && settingsFrame.contentWindow;
  const post = (w, msg) => w && w.postMessage(msg, '*');

  function load() {
    frame.src = 'demo/index.html?lang=' + window.i18n.lang;
    settingsLoaded = false;
    closeSettings();
  }

  // Alto visible de la pantalla: la parte de abajo se funde con el fondo.
  const visibleH = () => screen.clientHeight - (parseFloat(getComputedStyle(screen).getPropertyValue('--fade')) || 0);

  function fit() {
    const scale = Math.min(1, screen.clientWidth / APP_W, (visibleH() - 4) / APP_H);
    wrap.style.setProperty('--scale', scale.toFixed(4));
    const s2 = Math.min(1, (screen.clientWidth - 24) / SET_W, (visibleH() - 24) / SET_H);
    if (win) win.style.setProperty('--scale', s2.toFixed(4));
  }

  function openSettings(section) {
    if (!overlay) return;
    overlay.hidden = false;
    requestAnimationFrame(() => overlay.classList.add('is-open'));
    if (!settingsLoaded) {
      settingsFrame.src = 'demo/index.html?window=settings&lang=' + window.i18n.lang + '&section=' + encodeURIComponent(section || 'island');
      settingsLoaded = true;
    } else {
      post(settingsWin(), { shadebar: 'section', section: section || 'island' });
    }
  }

  function closeSettings() {
    if (!overlay || overlay.hidden) return;
    overlay.classList.remove('is-open');
    setTimeout(() => (overlay.hidden = true), 200);
  }

  window.addEventListener('message', (e) => {
    const m = e.data || {};
    if (!m.shadebar) return;
    const fromPanel = e.source === panelWin();
    switch (m.shadebar) {
      case 'settings':
        latestSettings = m.settings;
        post(fromPanel ? settingsWin() : panelWin(), { shadebar: 'settings', settings: m.settings });
        break;
      case 'settings-ready':
        if (latestSettings) post(settingsWin(), { shadebar: 'settings', settings: latestSettings });
        break;
      case 'open-settings':
        openSettings(m.section);
        break;
      case 'close-settings':
        closeSettings();
        break;
      case 'test':
        post(panelWin(), m);
        break;
      case 'blur':
        wrap.classList.toggle('is-blur', !!m.on);
        break;
    }
  });

  load();
  fit();
  window.addEventListener('resize', fit);
  document.addEventListener('langchange', load);

  document.getElementById('demo-settings-close')?.addEventListener('click', closeSettings);
  overlay?.addEventListener('pointerdown', (e) => {
    if (e.target === overlay) closeSettings();
  });

  document.querySelectorAll('[data-test]').forEach((b) => {
    b.addEventListener('click', () => {
      post(panelWin(), { shadebar: 'test', kind: b.dataset.test });
      // En el móvil, que se vea la isla al pulsar.
      if (screen.getBoundingClientRect().top < 0) screen.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  // Clic fuera del panel: se cierra, como en la app.
  document.addEventListener('pointerdown', (e) => {
    if (!frame.contains(e.target) && !e.target.closest('[data-test], .demo-settings')) post(panelWin(), { shadebar: 'close' });
  });

  // Entrada (una vez, al llegar a la demo): el icono flota delante, retrocede hacia la pantalla,
  // se encoge hasta ser la isla y un círculo descubre el escritorio desde su centro.
  const intro = document.getElementById('demo-intro');
  // Mientras no termine la entrada, la demo no recibe notificaciones solas.
  let introPending = false;
  if (intro && 'IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const shade = intro.querySelector('.demo-intro-shade');
    const glow = intro.querySelector('.demo-intro-glow');
    const mark = intro.querySelector('.demo-intro-mark');
    const img = mark.querySelector('img');
    let raf = 0;
    let done = false;
    intro.hidden = false;
    introPending = true;
    frame.addEventListener('load', () => introPending && post(panelWin(), { shadebar: 'hidden' }));

    const finish = () => {
      if (done && !introPending) return;
      done = true;
      introPending = false;
      cancelAnimationFrame(raf);
      intro.hidden = true;
      // Al aterrizar la isla, llega una notificación.
      post(panelWin(), { shadebar: 'visible' });
      post(panelWin(), { shadebar: 'arrive', delay: 500 });
    };
    intro.addEventListener('pointerdown', finish);

    // Dónde está la isla de la app dentro de la pantalla de la demo.
    const islandRect = () => {
      const S = screen.getBoundingClientRect();
      const scale = parseFloat(getComputedStyle(wrap).getPropertyValue('--scale')) || 1;
      try {
        const el = frame.contentDocument.querySelector('.island');
        const r = el.getBoundingClientRect();
        const F = frame.getBoundingClientRect();
        const cs = getComputedStyle(el);
        // Color y esquinas reales de la isla (pegada al borde: arriba rectas, abajo redondeadas).
        const rgb = (cs.backgroundColor.match(/[\d.]+/g) || [22, 22, 24]).slice(0, 3).map(Number);
        const rad = ['borderTopLeftRadius', 'borderTopRightRadius', 'borderBottomRightRadius', 'borderBottomLeftRadius'].map((k) => (parseFloat(cs[k]) || 0) * scale);
        if (r.width > 0) return { x: F.left - S.left + (r.left + r.width / 2) * scale, y: F.top - S.top + (r.top + r.height / 2) * scale, w: r.width * scale, h: r.height * scale, rgb, rad };
      } catch (_) { /* sin acceso al iframe: posición aproximada */ }
      const h = 36 * scale;
      return { x: S.width / 2, y: h / 2, w: 148 * scale, h, rgb: [22, 22, 24], rad: [0, 0, h / 2, h / 2] };
    };

    const seg = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
    const eo = (x) => 1 - Math.pow(1 - x, 3);
    const eio = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
    const ei = (x) => x * x * x;
    const lerp = (a, b, k) => a + (b - a) * k;

    const run = () => {
      const W = screen.clientWidth;
      const H = screen.clientHeight;
      const cx = W / 2;
      const cy = visibleH() / 2;
      const S = Math.min(150, H * 0.22);
      const G = S * 4.2;
      glow.style.width = glow.style.height = G + 'px';
      const t0 = performance.now();
      const frameStep = (now) => {
        if (done) return;
        const t = (now - t0) / 1000;
        const isl = islandRect();
        const app = eo(seg(t, 0, 0.8)); // aparece
        const depth = lerp(1.3, 1, eio(seg(t, 0, 2.9))); // retrocede hacia la pantalla
        const m = eio(seg(t, 1.2, 2.8)); // se convierte en la isla
        const w = lerp(S * depth, isl.w, m);
        const h = lerp(S * depth, isl.h, m);
        const x = lerp(cx, isl.x, m);
        const y = lerp(cy, isl.y, m);
        mark.style.width = w + 'px';
        mark.style.height = h + 'px';
        // Al final toma el color y las esquinas de la isla de verdad, para que el relevo no se note.
        const c = eio(seg(t, 1.9, 2.8));
        mark.style.borderRadius = isl.rad.map((r) => lerp(S * depth * 0.224, r, m).toFixed(1) + 'px').join(' ');
        mark.style.backgroundColor = `rgb(${isl.rgb.map((v) => Math.round(v * c)).join(',')})`;
        mark.style.transform = `translate(${(x - w / 2).toFixed(1)}px, ${(y - h / 2).toFixed(1)}px)`;
        mark.style.opacity = app * (1 - seg(t, 2.85, 3.05));
        mark.style.setProperty('--rim', ((seg(t, 0.9, 1.3) - seg(t, 1.9, 2.7)) * 0.8).toFixed(3));
        img.style.opacity = 1 - seg(t, 1.25, 1.75);
        glow.style.opacity = app * (1 - seg(t, 1.4, 2.4));
        glow.style.transform = `translate(${(x - G / 2).toFixed(1)}px, ${(y - G / 2).toFixed(1)}px) scale(${((lerp(0.85, 1, app) + 0.04 * Math.sin(t * 2)) * depth).toFixed(3)})`;
        // Círculo que descubre el escritorio desde el centro de la forma.
        const R = (Math.hypot(Math.max(x, W - x), Math.max(y, H - y)) + 4) * ei(seg(t, 1.4, 2.9));
        const mask = R > 0 ? `radial-gradient(circle at ${x.toFixed(1)}px ${y.toFixed(1)}px, transparent ${R.toFixed(1)}px, #000 ${(R + 1).toFixed(1)}px)` : 'none';
        shade.style.webkitMaskImage = mask;
        shade.style.maskImage = mask;
        if (t >= 3.05) return finish();
        raf = requestAnimationFrame(frameStep);
      };
      raf = requestAnimationFrame(frameStep);
    };

    const io = new IntersectionObserver((entries) => {
      if (!entries[0].isIntersecting || done) return;
      io.disconnect();
      run();
    }, { threshold: 0.45 });
    io.observe(screen);
  }

  // Fuera de la vista no llegan notificaciones nuevas.
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entries) => {
      post(panelWin(), { shadebar: entries[0].isIntersecting && !introPending ? 'visible' : 'hidden' });
    }).observe(screen);
  }
})();
