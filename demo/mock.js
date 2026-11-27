// Backend falso de Tauri para la demo de la web: responde a la app real con datos de ejemplo
// y anima la apertura del panel igual que el muelle del backend.
// La misma página hace de panel (con la isla) o de ventana de ajustes (?window=settings).
(function () {
  const params = new URLSearchParams(location.search);
  const lang = params.get('lang') === 'en' ? 'en' : 'es';
  const isSettings = params.get('window') === 'settings';
  const es = lang === 'es';
  const W = 480;
  const MIN = 60000;
  const HOUR = 60 * MIN;
  const DAY = 24 * HOUR;

  const send = (msg) => parent !== window && parent.postMessage({ shadebar: msg.type, ...msg }, '*');

  // ---------- Iconos y textos de ejemplo ----------

  const glyph = (bg, path) =>
    'data:image/svg+xml;utf8,' +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><rect width="48" height="48" rx="11" fill="${bg}"/><g transform="translate(12 12)" fill="#fff">${path}</g></svg>`,
    );
  const ICONS = {
    whatsapp: glyph('#25d366', '<path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.3 13.9c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .1-1.6-.1-.4-.1-.9-.3-1.5-.6-2.6-1.1-4.3-3.8-4.5-4-.1-.2-1-1.4-1-2.6 0-1.3.7-1.9.9-2.1.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 1.9c.1.2.1.4 0 .5l-.3.5-.4.4c-.1.2-.3.3-.1.6.2.3.7 1.2 1.6 1.9 1.1 1 2 1.3 2.3 1.4.3.2.4.1.6-.1l.8-1c.2-.3.4-.2.6-.1l1.8.9c.3.1.5.2.5.3.1.2.1.6-.1 1.2Z"/>'),
    outlook: glyph('#0a64d6', '<path d="M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Zm9 7.5L4 7.3V9l8 5 8-5V7.3l-8 5.2Z"/>'),
    teams: glyph('#5b5fc7', '<path d="M3 6h11v12H3V6Zm2.5 2.5v1.6h2.3V16h1.6V10.1h2.3V8.5H5.5ZM18 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm-2.5 1H21v5a3 3 0 0 1-4.6 2.5c-.6-.4-.9-1-.9-1.7V10Z"/>'),
    bank: glyph('#0a84ff', '<path d="M12 2 2 7v2h20V7L12 2Zm-7 9v7h3v-7H5Zm5.5 0v7h3v-7h-3ZM16 11v7h3v-7h-3ZM2 20v2h20v-2H2Z"/>'),
    cal: glyph('#ff453a', '<path d="M7 2h2v2h6V2h2v2h3a1 1 0 0 1 1 1v15a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h3V2Zm-2 7v10h14V9H5Zm2 2h4v4H7v-4Z"/>'),
    shop: glyph('#ff375f', '<path d="M6 7V6a6 6 0 0 1 12 0v1h3l-1.5 15h-15L3 7h3Zm2 0h8V6a4 4 0 0 0-8 0v1Z"/>'),
    news: glyph('#ff9f0a', '<path d="M4 4h13v15a1 1 0 0 0 2 0V8h2v11a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3V4h2Zm2 3v4h9V7H6Zm0 6v2h9v-2H6Zm0 4v2h6v-2H6Z"/>'),
    steam: glyph('#1b2838', '<circle cx="15.5" cy="8.5" r="3.5"/><circle cx="8" cy="16" r="3"/><path d="M8 13l5-3 1 2-5 3z"/>'),
  };

  // [aumid, icono, app, título, texto, código]
  const T = es
    ? {
        laura: ['whatsapp', 'whatsapp', 'WhatsApp', 'Laura', '¿Cenamos a las 9? Reservo yo.'],
        code: ['bank', 'bank', 'Banco', 'Código de verificación', 'Tu código es 482913. No lo compartas con nadie.', '482913'],
        order: ['outlook', 'outlook', 'Outlook', 'Tu pedido está en camino', 'Llegará el lunes entre las 9:00 y las 14:00.'],
        invoice: ['outlook', 'outlook', 'Outlook', 'Factura de noviembre', 'Ya puedes descargar tu factura.'],
        meeting: ['cal', 'cal', 'Calendario', 'Revisión de diseño', 'Dentro de 15 minutos · Sala 4'],
        teams: ['teams', 'teams', 'Microsoft Teams', 'Marcos García', 'He subido la nueva versión, ¿le echas un ojo antes de la reunión?'],
        sale: ['shop', 'shop', 'Tienda', 'Oferta guardada', 'El artículo de tu lista está un 20 % más barato.'],
        see: ['whatsapp', 'whatsapp', 'WhatsApp', 'Laura', 'Perfecto, nos vemos allí 😊'],
        tiktok: ['whatsapp', 'whatsapp', 'WhatsApp', 'Pablo', 'Mira esto jajaja https://www.tiktok.com/@shadebar/video/7312345678901234567'],
        long: ['outlook', 'outlook', 'Outlook', 'Resumen de la reunión del lunes', 'Hola a todos: os dejo el resumen. Lanzamos la versión nueva el día 3, Marta revisa los textos en inglés y Javier prepara las capturas para la tienda. El jueves repasamos los fallos abiertos y decidimos qué entra. Si alguien no puede llegar a su parte, que lo diga cuanto antes para reorganizarnos. ¡Gracias!'],
        news: ['news', 'news', 'Noticias', 'Última hora', 'Mañana bajan las temperaturas en toda la península.'],
        game: ['steam', 'steam', 'Steam', 'Tu amigo está jugando', 'Álex ha empezado a jugar a un juego de tu biblioteca.'],
        mail2: ['outlook', 'outlook', 'Outlook', 'Ana Ruiz', 'Te paso el contrato firmado. Cualquier cosa me dices.'],
      }
    : {
        laura: ['whatsapp', 'whatsapp', 'WhatsApp', 'Laura', "Dinner at 9? I'll book the table."],
        code: ['bank', 'bank', 'Bank', 'Verification code', 'Your code is 482913. Do not share it with anyone.', '482913'],
        order: ['outlook', 'outlook', 'Outlook', 'Your order has shipped', 'It will arrive on Monday between 9 AM and 2 PM.'],
        invoice: ['outlook', 'outlook', 'Outlook', 'November invoice', 'Your invoice is ready to download.'],
        meeting: ['cal', 'cal', 'Calendar', 'Design review', 'In 15 minutes · Room 4'],
        teams: ['teams', 'teams', 'Microsoft Teams', 'Mark Davis', 'I pushed the new build, can you take a look before the meeting?'],
        sale: ['shop', 'shop', 'Store', 'Saved deal', 'An item on your list is now 20% off.'],
        see: ['whatsapp', 'whatsapp', 'WhatsApp', 'Laura', 'Perfect, see you there 😊'],
        tiktok: ['whatsapp', 'whatsapp', 'WhatsApp', 'Paul', 'You have to see this lol https://www.tiktok.com/@shadebar/video/7312345678901234567'],
        long: ['outlook', 'outlook', 'Outlook', "Notes from Monday's meeting", "Hi all, here's the summary. The new version ships on the 3rd, Martha reviews the Spanish copy and James prepares the store screenshots. On Thursday we go through the open bugs and decide what makes it in. If anyone can't get their part done, please say so early so we can reorganize. Thanks!"],
        news: ['news', 'news', 'News', 'Breaking', 'Temperatures drop across the country tomorrow.'],
        game: ['steam', 'steam', 'Steam', 'Your friend is playing', 'Alex just started a game from your library.'],
        mail2: ['outlook', 'outlook', 'Outlook', 'Anna Ross', "Here's the signed contract. Let me know if anything's missing."],
      };

  let nextId = 1;
  const make = (row, ageMin = 0, extra = {}) => ({
    id: nextId++,
    aumid: row[0],
    appName: row[2],
    title: row[3],
    body: row[4],
    icon: ICONS[row[1]],
    createdMs: Date.now() - ageMin * MIN,
    canOpen: true,
    restored: false,
    snoozed: false,
    code: row[5] || null,
    held: false,
    reminder: false,
    ...extra,
  });

  // ---------- Estado ----------

  const initial = () => [make(T.laura, 1), make(T.code, 2), make(T.teams, 9), make(T.order, 14), make(T.invoice, 32)];
  let notifs = initial();

  // Historial: las del panel y algunas ya descartadas.
  const historyItem = (n, removedAgo) => ({
    id: n.id, aumid: n.aumid, appName: n.appName, title: n.title, body: n.body,
    createdMs: n.createdMs, removedMs: removedAgo === null ? null : Date.now() - removedAgo, restored: false, snoozedUntil: null, canOpen: true,
  });
  let history = [
    ...notifs.map((n) => historyItem(n, null)),
    historyItem(make(T.news, 95), 80 * MIN),
    historyItem(make(T.mail2, 3 * 60), 2 * HOUR),
    historyItem(make(T.game, 26 * 60), 25 * HOUR),
    historyItem(make(T.sale, 28 * 60), 27 * HOUR),
  ];

  // Pospuestas que aún no han vuelto.
  let snoozed = [
    { ...make(T.mail2, 40), untilMs: Date.now() + 45 * MIN },
    { ...make(T.meeting, 70), untilMs: (() => { const d = new Date(Date.now() + DAY); d.setHours(9, 0, 0, 0); return d.getTime(); })() },
  ];

  let reminderId = 100;
  const at = (days, h, m) => { const d = new Date(Date.now() + days * DAY); d.setHours(h, m, 0, 0); return d.getTime(); };
  let reminders = [
    { id: reminderId++, text: es ? 'Llamar al dentista' : 'Call the dentist', dueMs: Date.now() + 50 * MIN, repeat: 'none' },
    { id: reminderId++, text: es ? 'Sacar la basura' : 'Take out the trash', dueMs: at(0, 21, 30), repeat: 'daily' },
    { id: reminderId++, text: es ? 'Enviar el informe semanal' : 'Send the weekly report', dueMs: at(1, 10, 0), repeat: 'weekly' },
  ].sort((a, b) => a.dueMs - b.dueMs);

  let digest = { held: 0, nextMs: null, report: null };

  const art = (a, b, shape) =>
    'data:image/svg+xml;utf8,' +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="300" height="300" fill="url(#g)"/>${shape}</svg>`,
    );
  const TRACKS = [
    ['Paper Lights', 'Northbound', art('#ff9f0a', '#ff375f', '<circle cx="150" cy="150" r="70" fill="#fff" fill-opacity=".85"/>')],
    ['Slow Tide', 'Marina Vale', art('#0a84ff', '#5e5ce6', '<path d="M0 190q75-50 150 0t150 0v110H0z" fill="#fff" fill-opacity=".8"/>')],
    ['Late Trains', 'The Quiet Hours', art('#30d158', '#0a84ff', '<rect x="80" y="80" width="140" height="140" rx="30" fill="#000" fill-opacity=".55"/>')],
  ];
  const media = { track: 0, playing: true, positionMs: 62000, durationMs: 203000, updatedMs: Date.now() };
  const controls = {
    wifi: true, bluetooth: true, airplane: false, volume: 0.45, muted: false, micMuted: false, brightness: 70,
    battery: { percent: 82, charging: false },
    energySaver: { on: false, system: false, available: true },
  };

  const urgent = { keywords: [], scale: 125, volume: 100, mark: true, seconds: 0, sound: '' };
  const actions = { volume: null, muted: null, micMuted: null, brightness: null, wifi: null, bluetooth: null, airplane: null, energySaver: null, restoreOnExit: true };
  const profile = (id, kind, icon, allow, extra = {}) => ({
    id, kind, name: '', icon, manual: false, untilMs: null, schedules: [], whenPresenting: false, whenApps: [],
    whenFullscreen: false, whenWifi: [], allow, allowedApps: [], keywords: [], allowCodes: true, summaryOnEnd: true,
    actions, durationMinutes: 0, urgent, shortcut: '', ...extra,
  });

  let settings = {
    general: { language: lang, shortcut: 'Ctrl+Alt+N' },
    panel: { openTrigger: 'click', width: 'medium', height: 'standard', closeOnHoverOut: false, tabMagnification: 50, radius: 22, showMusic: true, musicArtBackground: true, showCalendar: true, calendarExpanded: false, musicSize: 'medium', calendarSize: 'medium' },
    widgets: { slots: ['none', 'clock', 'none'], clockSeconds: false, dateFormat: 'short', tempUnit: 'auto', place: null },
    controls: { layout: ['connectivity', 'battery', 'mute', 'mic', 'brightness', 'volume', 'energySaver', 'snip', 'calculator', 'explorer', 'lock', 'taskManager', 'notepad', 'terminal', 'settings'] },
    notifications: { grouping: 'app', mutedApps: [], historyDays: 7, snoozeOptions: [{ kind: 'after', minutes: 15 }, { kind: 'after', minutes: 60 }, { kind: 'tomorrow', hour: 9, minute: 0 }], autoCopyCodes: false, imageBackground: true, priorityApps: [] },
    privacy: { manual: false, untilMs: null, schedules: [], whenPresenting: true, whenApps: [] },
    profiles: [
      profile('dnd', 'dnd', 'moon', 'none', { schedules: [{ days: [0, 1, 2, 3, 4, 5, 6], start: 23 * 60, end: 7 * 60 }] }),
      profile('work', 'work', 'work', 'list', { allowedApps: [{ aumid: 'teams', name: 'Microsoft Teams' }, { aumid: 'outlook', name: 'Outlook' }] }),
      profile('game', 'game', 'game', 'none', { whenFullscreen: true }),
      profile('default', 'default', 'star', 'all'),
    ],
    ai: { activity: false, notifyWaiting: true, notifyDone: true, minSeconds: 30, ownTab: false, claude: { background: '#d97757', icon: '#ffffff' }, codex: { background: '#000000', icon: '#ffffff' } },
    accessibility: { textSize: 'system', highContrast: 'off', reduceMotion: 'system', longerAlerts: false },
    silence: { untilMs: null, forever: false, options: [15, 60, 0] },
    buttons: { alertSnooze: true, alertPin: true, alertSilence: true, alertOpen: true, alertMore: true, alertLink: true, cardSnooze: true, cardPin: true, cardMore: true, cardLink: true },
    digest: { enabled: true, hold: false, allApps: false, apps: [{ aumid: 'news', name: es ? 'Noticias' : 'News' }, { aumid: 'shop', name: es ? 'Tienda' : 'Store' }], mode: 'times', times: [9 * 60, 19 * 60], days: [0, 1, 2, 3, 4, 5, 6], intervalHours: 2 },
    sound: { enabled: false, default: 'none', volume: 50, perApp: [] },
    gmail: { enabled: false, email: '' },
    island: { monitor: 'primary', edge: 'top', align: 'middle', attached: true, visibility: 'visible', hideInFullscreen: true, clickThroughInFullscreen: true, fullscreenExceptions: [], notificationSeconds: 5, dotColor: '#ff9f0a', roundness: 100, padding: 0, extraWidth: 0, alertSize: 100, rotateText: false, edgeGap: 8, offset: 0, unifyIndicators: false, showCount: true, showStatusIcons: true, dotSide: 'left', countSide: 'right', countColor: '', lockColor: '#d68cff', moonColor: '#a5a3ff' },
    appearance: { theme: 'dark', panel: { material: 'black', glassAmount: 50 }, outline: false, animationSpeed: 'normal', settingsCorners: 'round' },
  };

  // ---------- Eventos ----------

  const callbacks = new Map();
  const listeners = {};
  let cbId = 1;
  function emit(event, payload) {
    (listeners[event] || []).forEach((h) => {
      const f = callbacks.get(h);
      if (f) f({ event, id: h, payload });
    });
  }

  const summary = () => ({ count: notifs.length, loudCount: notifs.length, recentApps: [] });
  function publish() {
    emit('notification-list', notifs.slice());
    emit('notifications-changed', summary());
    emit('history-changed');
  }

  // ---------- Perfiles y silencio ----------

  const isOn = (p) => p.manual || (p.untilMs !== null && p.untilMs > Date.now());
  function profileState() {
    const p = settings.profiles.find((x) => x.kind !== 'default' && isOn(x));
    if (!p) return { active: false, id: '', kind: 'default', name: '', icon: '', filters: false, reason: 'off', untilMs: null };
    return { active: true, id: p.id, kind: p.kind, name: p.name, icon: p.icon, filters: p.allow !== 'all', reason: p.manual ? 'manual' : 'timer', untilMs: p.manual ? null : p.untilMs };
  }
  function silenced(n) {
    const s = settings.silence;
    if (s.forever || (s.untilMs && s.untilMs > Date.now())) return !n.code;
    if (settings.notifications.mutedApps.some((m) => m.aumid === n.aumid)) return true;
    const p = settings.profiles.find((x) => x.kind !== 'default' && isOn(x));
    if (!p || p.allow === 'all') return false;
    if (n.code && p.allowCodes) return false;
    return !(p.allow === 'list' && p.allowedApps.some((a) => a.aumid === n.aumid));
  }

  function applySettings(next, fromOutside) {
    // En la web la isla solo cabe arriba: el borde se puede cambiar en Ajustes, pero la demo sigue arriba.
    settings = next;
    const shown = isSettings ? settings : { ...settings, island: { ...settings.island, edge: 'top' } };
    emit('settings-changed', shown);
    emit('profile-changed', profileState());
    emit('privacy-changed', { active: false, reason: 'off', untilMs: null });
    if (!isSettings) {
      emit('panel-layout', { x: 0, y: 0, width: W, height: 160 });
      send({ type: 'material', material: settings.appearance.panel.material });
    }
    if (!fromOutside) send({ type: 'settings', settings });
  }

  // ---------- Panel ----------

  let state = 'closed';
  let anim = 0;
  const blurred = () => ['glass', 'acrylic'].includes(settings.appearance.panel.material);
  function spring(from, to, done) {
    cancelAnimationFrame(anim);
    const start = performance.now();
    const dur = to > from ? 560 : 300;
    const step = (now) => {
      const t = Math.min(1, (now - start) / dur);
      // Apertura con rebote suave; cierre con salida rápida.
      const e = to > from ? 1 - Math.exp(-6 * t) * Math.cos(4.2 * t) : t * t * (3 - 2 * t);
      emit('panel-progress', from + (to - from) * (t === 1 ? 1 : e));
      if (t < 1) anim = requestAnimationFrame(step);
      else if (done) done();
    };
    anim = requestAnimationFrame(step);
  }
  function openPanel() {
    if (state !== 'closed') return;
    state = 'open';
    emit('panel-opening');
    send({ type: 'opened' });
    spring(0, 1, () => {
      if (state === 'open' && blurred()) {
        emit('panel-blur', true);
        send({ type: 'blur', on: true });
      }
    });
  }
  function closePanel() {
    if (state !== 'open') return;
    state = 'closing';
    if (blurred()) {
      emit('panel-blur', false);
      send({ type: 'blur', on: false });
    }
    emit('panel-closing');
    spring(1, 0, () => {
      state = 'closed';
      emit('panel-closed');
      send({ type: 'closed' });
    });
  }

  // ---------- Notificaciones de prueba ----------

  function deliver(n) {
    notifs.unshift(n);
    history.unshift(historyItem(n, null));
    publish();
    if (!silenced(n)) emit('notification-arrived', n);
  }

  function sendTest(kind, extra) {
    if (kind === 'digest') {
      const apps = [
        { aumid: 'news', name: es ? 'Noticias' : 'News', icon: ICONS.news, count: 4, titles: es ? ['Última hora', 'El tiempo', 'Deportes', 'Tecnología'] : ['Breaking', 'Weather', 'Sports', 'Tech'] },
        { aumid: 'shop', name: es ? 'Tienda' : 'Store', icon: ICONS.shop, count: 2, titles: es ? ['Oferta guardada', 'Pedido enviado'] : ['Saved deal', 'Order shipped'] },
        { aumid: 'steam', name: 'Steam', icon: ICONS.steam, count: 1, titles: es ? ['Tu amigo está jugando'] : ['Your friend is playing'] },
      ];
      digest = { held: 0, nextMs: at(0, 19, 0), report: { atMs: Date.now(), total: 7, apps } };
      emit('digest-changed', digest);
      emit('digest-ready', { count: 7, apps: apps.map((a) => ({ name: a.name, icon: a.icon })) });
      return;
    }
    if (kind === 'reminder') {
      const text = es ? 'Llamar al dentista' : 'Call the dentist';
      deliver({ ...make(['reminder', 'cal', '', text, es ? 'Recordatorio de las ' + new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }) : 'Reminder'], 0), reminder: true, canOpen: false, icon: null });
      return;
    }
    if (kind === 'custom') {
      deliver(make(['shadebar', 'bank', 'ShadeBar', extra.title, extra.body]));
      return;
    }
    const row = { whatsapp: T.laura, mail: T.order, teams: T.teams, code: T.code, link: T.tiktok, long: T.long }[kind];
    if (row) deliver(make(row));
  }

  // Llegan notificaciones nuevas cada cierto tiempo, salvo si se acaban de probar a mano.
  const LOOP = [T.see, T.meeting, T.sale, T.mail2, T.news];
  let loopIndex = 0;
  let quietUntil = 0;
  function arrive() {
    if (state === 'closed' && !document.hidden && window.__demoVisible !== false && Date.now() > quietUntil) {
      if (notifs.length >= 8) notifs = initial();
      deliver(make(LOOP[loopIndex++ % LOOP.length]));
    }
    setTimeout(arrive, 11000);
  }

  // ---------- Comandos ----------

  function mediaState() {
    const now = Date.now();
    if (media.playing) media.positionMs = Math.min(media.durationMs, media.positionMs + (now - media.updatedMs));
    if (media.positionMs >= media.durationMs) media.positionMs = 0;
    media.updatedMs = now;
    const [title, artist, cover] = TRACKS[media.track];
    return { title, artist, app: 'Music', art: cover, playing: media.playing, positionMs: media.positionMs, durationMs: media.durationMs, updatedMs: now, canPrevious: true, canNext: true };
  }

  // Fondo de la demo para Liquid Glass (en la app es una captura de lo que hay detrás).
  const backdrop =
    'data:image/svg+xml;utf8,' +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="784"><defs><radialGradient id="a" cx="0" cy=".75" r=".8"><stop offset="0" stop-color="#3c3a9e"/><stop offset="1" stop-color="#3c3a9e" stop-opacity="0"/></radialGradient><radialGradient id="b" cx="1" cy=".25" r=".7"><stop offset="0" stop-color="#9a5a10"/><stop offset="1" stop-color="#9a5a10" stop-opacity="0"/></radialGradient><radialGradient id="c" cx=".6" cy="1" r=".7"><stop offset="0" stop-color="#0a4a8f"/><stop offset="1" stop-color="#0a4a8f" stop-opacity="0"/></radialGradient></defs><rect width="480" height="784" fill="#0b0b12"/><rect width="480" height="784" fill="url(#a)"/><rect width="480" height="784" fill="url(#b)"/><rect width="480" height="784" fill="url(#c)"/></svg>`,
    );

  const removeFrom = (ids) => {
    notifs = notifs.filter((n) => !ids.includes(n.id));
    history = history.map((h) => (ids.includes(h.id) && h.removedMs === null ? { ...h, removedMs: Date.now() } : h));
    setTimeout(publish, 120);
  };

  let settingsSection = params.get('section') || 'island';
  let settingsReady = null;
  const settingsArrived = new Promise((resolve) => (settingsReady = resolve));
  if (!isSettings) settingsReady();

  const handlers = {
    get_settings: async () => {
      await Promise.race([settingsArrived, new Promise((r) => setTimeout(r, 400))]);
      return isSettings ? settings : { ...settings, island: { ...settings.island, edge: 'top' } };
    },
    set_settings: (a) => applySettings(a.settings),
    reset_settings: () => null,
    system_accessibility: () => ({ textScale: 1, highContrast: false, reduceMotion: matchMedia('(prefers-reduced-motion: reduce)').matches }),
    privacy_state: () => ({ active: false, reason: 'off', untilMs: null }),
    profile_state: profileState,
    digest_state: () => digest,
    dismiss_digest_report: () => { digest = { ...digest, report: null }; emit('digest-changed', digest); },
    release_digest: () => { digest = { held: 0, nextMs: digest.nextMs, report: null }; emit('digest-changed', digest); },
    request_layout: () => setTimeout(() => emit('panel-layout', { x: 0, y: 0, width: W, height: 160 }), 0),
    notification_list: () => notifs.slice(),
    notification_summary: summary,
    notification_history: () => ({ items: history.slice(), icons: Object.fromEntries(Object.entries(ICONS).map(([k, v]) => [k, v])) }),
    restore_notification: (a) => {
      const h = history.find((x) => x.id === a.id);
      if (!h) return;
      history = history.map((x) => (x.id === a.id ? { ...x, removedMs: null, restored: true } : x));
      notifs.unshift({ ...make([h.aumid, h.aumid, h.appName, h.title, h.body]), id: h.id, createdMs: h.createdMs, restored: true });
      publish();
    },
    restore_all_history: () => history.filter((h) => h.removedMs !== null).forEach((h) => handlers.restore_notification({ id: h.id })),
    delete_history: (a) => { history = history.filter((h) => !a.ids.includes(h.id)); emit('history-changed'); },
    clear_history: () => { history = []; emit('history-changed'); },
    open_history_notification: () => null,
    snooze_history_notification: () => null,
    snoozed_notifications: () => snoozed.map(({ id, aumid, appName, title, body, icon, untilMs }) => ({ id, aumid, appName, title, body, icon, untilMs })),
    snooze_notification: (a) => {
      const n = notifs.find((x) => x.id === a.id);
      if (n) snoozed.push({ ...n, untilMs: a.untilMs });
      removeFrom([a.id]);
      emit('snoozed-changed');
    },
    cancel_snooze: (a) => {
      const s = snoozed.find((x) => x.id === a.id);
      snoozed = snoozed.filter((x) => x.id !== a.id);
      if (s) { const { untilMs, ...n } = s; notifs.unshift({ ...n, snoozed: true, createdMs: Date.now() }); publish(); }
      emit('snoozed-changed');
    },
    reschedule_snooze: (a) => { snoozed = snoozed.map((x) => (x.id === a.id ? { ...x, untilMs: a.untilMs } : x)); emit('snoozed-changed'); },
    reminders_list: () => reminders.slice(),
    save_reminder: (a) => {
      const r = a.reminder;
      reminders = r.id ? reminders.map((x) => (x.id === r.id ? r : x)) : [...reminders, { ...r, id: reminderId++ }];
      reminders.sort((x, y) => x.dueMs - y.dueMs);
      emit('reminders-changed');
    },
    delete_reminder: (a) => { reminders = reminders.filter((x) => x.id !== a.id); emit('reminders-changed'); },
    ai_sessions: () => [],
    controls_state: () => ({ ...controls }),
    media_state: mediaState,
    media_playing: () => media.playing,
    media_action: (a) => {
      mediaState();
      if (a.action === 'playPause') media.playing = !media.playing;
      else {
        media.track = (media.track + (a.action === 'next' ? 1 : TRACKS.length - 1)) % TRACKS.length;
        media.positionMs = 0;
      }
    },
    capture_backdrop: () => backdrop,
    show_panel: openPanel,
    show_panel_hover: openPanel,
    hide_panel: closePanel,
    dismiss_notifications: (a) => removeFrom(a.ids),
    clear_notifications: () => removeFrom(notifs.map((n) => n.id)),
    // En la app abre la app que la envió; en la demo, desde la isla abre el panel.
    open_notification: (a) => {
      if (state === 'closed') {
        setTimeout(openPanel, 150);
        return true;
      }
      removeFrom([a.id]);
      closePanel();
      return true;
    },
    open_url: (a) => { window.open(a.url, '_blank', 'noopener'); return true; },
    copy_code: (a) => { navigator.clipboard?.writeText(a.code).catch(() => {}); return true; },
    set_radio: (a) => { controls[a.target] = a.on; },
    set_airplane: (a) => { controls.airplane = a.on; },
    set_volume: (a) => { controls.volume = a.level; if (a.level > 0) controls.muted = false; },
    set_muted: (a) => { controls.muted = a.muted; },
    set_mic_muted: (a) => { controls.micMuted = a.muted; },
    set_brightness: (a) => { controls.brightness = a.level; },
    set_energy_saver: (a) => { controls.energySaver = { ...controls.energySaver, on: a.on }; },
    // Ajustes: en la web se abren en una ventana encima de la demo.
    open_settings_section: (a) => send({ type: 'open-settings', section: a.section === 'general' ? 'island' : a.section }),
    take_settings_section: () => settingsSection,
    list_monitors: () => [{ id: 'primary', name: es ? 'Pantalla 1' : 'Display 1', primary: true, width: 1920, height: 1080 }],
    autostart_state: () => ({ available: true, enabled: true }),
    custom_sounds: () => [],
    test_notification: (a) => send({ type: 'test', kind: 'custom', title: a.title, body: a.body }),
    running_apps: () => [],
    gmail_status: () => ({ connected: false }),
  };

  window.__TAURI_EVENT_PLUGIN_INTERNALS__ = { unregisterListener() {} };
  window.__TAURI_INTERNALS__ = {
    metadata: { currentWindow: { label: isSettings ? 'settings' : 'main' }, currentWebview: { label: isSettings ? 'settings' : 'main', windowLabel: isSettings ? 'settings' : 'main' } },
    transformCallback(cb) { const id = cbId++; callbacks.set(id, cb); return id; },
    unregisterCallback(id) { callbacks.delete(id); },
    convertFileSrc: (p) => p,
    async invoke(cmd, args) {
      if (cmd === 'plugin:event|listen') {
        (listeners[args.event] ||= []).push(args.handler);
        return args.handler;
      }
      if (cmd === 'plugin:app|version') return '1.0.0';
      const h = handlers[cmd];
      return h ? h(args || {}) : null;
    },
  };

  // Mensajes de la página de fuera.
  window.addEventListener('message', (e) => {
    const m = e.data || {};
    switch (m.shadebar) {
      case 'close': closePanel(); break;
      case 'visible': window.__demoVisible = true; break;
      case 'hidden': window.__demoVisible = false; break;
      case 'arrive':
        setTimeout(() => {
          if (state === 'closed') deliver(make(LOOP[loopIndex++ % LOOP.length]));
        }, m.delay || 0);
        break;
      case 'test':
        quietUntil = Date.now() + 25000;
        sendTest(m.kind, m);
        break;
      case 'settings':
        if (isSettings && settingsReady) { settings = m.settings; settingsReady(); settingsReady = null; emit('settings-changed', settings); }
        else applySettings(m.settings, true);
        break;
      case 'section':
        settingsSection = m.section;
        emit('settings-section', m.section);
        break;
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') isSettings ? send({ type: 'close-settings' }) : closePanel();
  });

  if (isSettings) send({ type: 'settings-ready' });
  else {
    send({ type: 'settings', settings });
    setTimeout(arrive, 1600);
  }
})();
