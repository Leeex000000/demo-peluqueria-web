/* NexAd · Sitio peluquería: menú, cabecera, horario de hoy, cookies, barra del móvil. */
(function () {
  var doc = document.documentElement;
  doc.classList.add('js');
  var nav = document.getElementById('nav');
  var hero = document.querySelector('.hero, .film-hero, .h-hero');

  /* cabecera: transparente sobre la foto, sólida al bajar */
  function solid() { if (nav && hero) nav.classList.toggle('is-solid', window.scrollY > 40 || !!document.querySelector('.nav__drop[data-open]')); }

  /* menú de servicios (escritorio) */
  document.querySelectorAll('.nav__drop').forEach(function (d) {
    var b = d.querySelector('button'), t = null;
    function open(v) { if (v) d.setAttribute('data-open', ''); else d.removeAttribute('data-open'); b.setAttribute('aria-expanded', v ? 'true' : 'false'); solid(); }
    b.addEventListener('click', function () { open(!d.hasAttribute('data-open')); });
    d.addEventListener('mouseenter', function () { clearTimeout(t); open(true); });
    d.addEventListener('mouseleave', function () { t = setTimeout(function () { open(false); }, 180); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape') { open(false); b.focus(); } });
    document.addEventListener('click', function (e) { if (!d.contains(e.target)) open(false); });
  });

  /* menú del móvil, a pantalla completa */
  var tog = document.querySelector('.nav__toggle'), menu = document.getElementById('menu');
  if (tog && menu) {
    tog.addEventListener('click', function () {
      var on = tog.getAttribute('aria-expanded') !== 'true';
      tog.setAttribute('aria-expanded', on ? 'true' : 'false');
      tog.setAttribute('aria-label', on ? 'Cerrar el menú' : 'Abrir el menú');
      menu.hidden = !on; document.body.classList.toggle('menu-open', on);
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) tog.click(); });
  }

  /* el día de hoy en el horario (hora de Canarias) */
  try {
    var p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Atlantic/Canary', weekday: 'short' }).formatToParts(new Date());
    var wd = p.filter(function (x) { return x.type === 'weekday'; })[0].value;
    var day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(wd);
    document.querySelectorAll('.hours dt').forEach(function (dt) {
      if ((dt.dataset.d || '').split(',').indexOf(String(day)) > -1) { dt.classList.add('today'); dt.nextElementSibling.classList.add('today'); }
    });
  } catch (e) {}

  /* botón de WhatsApp y barra del móvil: aparecen cuando el botón de la portada ya no se ve */
  var fab = document.querySelector('.fab'), bar = document.querySelector('.actionbar'), closes = document.querySelectorAll('[data-close], footer');
  function extras() {
    var show = window.scrollY > window.innerHeight * 0.6;
    var hide = false;
    closes.forEach(function (c) { var r = c.getBoundingClientRect(); if (r.top < window.innerHeight - 60 && r.bottom > 0) hide = true; });
    if (fab) fab.classList.toggle('show', show && !hide);
    if (bar) { var on = show && !hide; bar.classList.toggle('show', on); document.body.classList.toggle('bar-on', on); }
  }
  var ticking = false;
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(function () { solid(); extras(); ticking = false; }); } }, { passive: true });
  solid(); extras();

  /* cookies con Consent Mode v2: análisis solo si se acepta */
  var KEY = 'consent-v1', ck = document.querySelector('[data-cookie]');
  function read() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function save(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  window.dataLayer = window.dataLayer || []; function gtag() { dataLayer.push(arguments); }
  gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied' });
  if (ck) {
    var prev = read();
    if (prev) gtag('consent', 'update', { analytics_storage: prev }); else setTimeout(function () { ck.hidden = false; }, 1500);
    document.querySelectorAll('[data-cookie-choice]').forEach(function (b) { b.addEventListener('click', function () { var v = b.dataset.cookieChoice; save(v); gtag('consent', 'update', { analytics_storage: v }); ck.hidden = true; }); });
    document.querySelectorAll('[data-cookie-open]').forEach(function (b) { b.addEventListener('click', function () { ck.hidden = false; ck.querySelector('button').focus(); }); });
  }
})();

/* Entradas suaves al aparecer en pantalla: las fotos se descubren de abajo arriba, los textos suben un poco.
   Una sola vez por elemento, sin escuchar el scroll (IntersectionObserver). Con "reducir movimiento" no se aplica. */
(function () {
  if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var imgs = 'main .ph:not(.hero__bg *), main .arch:not(.h-hero__pic):not(.srv__pic):not(.h-serv__mirror):not(.tira__it), main .h-salon__pic';
  var ups = 'main .head, main .why__head, main .why__list li, main .sv, main .ba, main .srv, main .h-book__steps li, main .h-book__rate, main .visit__panel, main .team-list li, main .step, main .card, main .member, main .group, main .film-stat, main .close__text';
  document.querySelectorAll(imgs).forEach(function (el) { if (!el.closest('.h-hero') && !el.closest('.film-card')) el.setAttribute('data-rv', 'img'); });
  document.querySelectorAll(ups).forEach(function (el) {
    el.setAttribute('data-rv', 'up');
    var sib = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
    el.style.setProperty('--rv-i', Math.min(sib, 4));
  });
  /* una foto recortada del todo no cuenta como visible para el navegador: se observa su contenedor */
  var who = new Map();
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      (who.get(e.target) || []).forEach(function (el) { el.classList.add('in'); });
      io.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0 });
  document.querySelectorAll('[data-rv]').forEach(function (el) {
    var r = el.getBoundingClientRect();
    if (r.top < window.innerHeight * 0.9 && r.bottom > 0) { el.classList.add('in'); return; }
    var t = el.getAttribute('data-rv') === 'img' ? el.parentElement : el;
    if (!who.has(t)) { who.set(t, []); io.observe(t); }
    who.get(t).push(el);
  });
})();

/* Tu cita (páginas de servicio): la línea se rellena y cada paso se enciende mientras bajas, solo dentro de su sección. */
(function () {
  var r = document.querySelector('[data-ruta]');
  if (!r || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var items = r.querySelectorAll('li'), tick = false;
  r.classList.add('is-live');
  function upd() {
    tick = false;
    var b = r.getBoundingClientRect(), y = window.innerHeight * 0.62 - b.top;
    r.style.setProperty('--p', Math.max(0, Math.min(1, y / b.height)));
    items.forEach(function (li) { li.classList.toggle('on', li.getBoundingClientRect().top - b.top <= y - 10); });
  }
  window.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true });
  window.addEventListener('resize', upd);
  upd();
})();
