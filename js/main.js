/* Datos, loader, navbar, menú y apariciones */
(() => {
  const queue = [];
  window.VR = {
    covered: false,
    reveal(fn) { this.covered ? queue.push(fn) : fn(); },
    flush() { this.covered = false; queue.splice(0).forEach(fn => fn()); }
  };
  const cfg = window.VR_CONFIG || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Datos del negocio */
  const link = (href, text) => {
    const a = document.createElement('a');
    a.href = href; a.textContent = text; external(a);
    return a;
  };
  const external = a => { a.target = '_blank'; a.rel = 'noopener'; };
  const chat = (n, msg) => `https://wa.me/${n}?text=${encodeURIComponent(msg || '')}`;
  const wa = cfg.whatsapp && chat(cfg.whatsapp.numero, cfg.mensaje);
  const ig = cfg.instagram && `https://www.instagram.com/${cfg.instagram}/`;
  const datos = {
    torneoEstado: cfg.torneo && cfg.torneo.estado,
    torneoNombre: cfg.torneo && cfg.torneo.nombre,
    direccion: cfg.direccion,
    horarios: cfg.horarios,
    whatsapp: wa && link(wa, cfg.whatsapp.visible),
    instagram: ig && link(ig, '@' + cfg.instagram)
  };
  if (!cfg.torneo) $('#torneo').remove();
  $$('[data-dato]').forEach(el => {
    const v = datos[el.dataset.dato];
    if (v) el.replaceChildren(v);
    else { el.textContent = 'A confirmar'; el.classList.add('pend'); }
  });
  if (wa) $$('[data-reserva]').forEach(a => { a.href = wa; external(a); });
  if (wa) $$('[data-wa]').forEach(a => { a.href = chat(cfg.whatsapp.numero, a.dataset.wa); external(a); });
  const cumple = cfg.cumple ? chat(cfg.cumple.numero, cfg.cumple.mensaje) : wa;
  if (cumple) $$('[data-cumple]').forEach(a => { a.href = cumple; external(a); });
  if (cfg.torneo) $$('[data-torneo]').forEach(a => { a.href = cfg.torneo.link; external(a); });
  $$('[data-instagram]').forEach(a => { if (ig) { a.href = ig; external(a); } else a.remove(); });
  $$('[data-mapa]').forEach(a => { if (cfg.mapa) { a.href = cfg.mapa; external(a); } });

  /* Loader: dura lo que tarda el logo en dibujarse y nunca más de 3 s */
  const start = () => document.body.classList.add('ready');
  const hero = $('.hero-on');
  const loaded = hero.complete ? Promise.resolve() : new Promise(r => { hero.onload = hero.onerror = r; });
  const wait = ms => new Promise(r => setTimeout(r, ms));
  if (reduce) start();
  else Promise.race([Promise.all([loaded, wait(1550)]), wait(3000)]).then(start);

  /* Navbar y menú */
  const nav = $('#nav'), burger = $('#burger'), menu = $('#menu');
  const solid = () => nav.classList.toggle('solid', scrollY > 40);
  addEventListener('scroll', solid, { passive: true }); solid();
  const toggle = open => {
    nav.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    document.documentElement.style.overflow = open ? 'hidden' : '';
    $('#contenido').inert = open;
  };
  burger.addEventListener('click', () => toggle(!nav.classList.contains('open')));
  menu.addEventListener('click', e => e.target.closest('a') && toggle(false));
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('open')) { toggle(false); burger.focus(); }
  });
  matchMedia('(min-width: 961px)').addEventListener('change', e => e.matches && toggle(false));

  /* Apariciones */
  /* VR.reveal espera si hay una transición tapando la pantalla (transitions.js) */
  const seen = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { VR.reveal(() => e.target.classList.add('in')); seen.unobserve(e.target); }
  }), { threshold: .18, rootMargin: '0px 0px -6% 0px' });
  $$('.lines,.fade,.draw,.intro-hex,.map').forEach(el => seen.observe(el));
  /* .wipe arranca recortada a cero, así que se observa a su contenedor */
  const wipe = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { VR.reveal(() => $$('.wipe', e.target).forEach(w => w.classList.add('in'))); wipe.disconnect(); }
  }), { threshold: .2 });
  wipe.observe($('.intro-grid'));

  /* Sección activa */
  const links = $$('.nav-links a[href^="#"]:not(.btn)');
  const active = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) links.forEach(a => a.classList.toggle('on', a.hash === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  $$('main section').forEach(s => active.observe(s));
})();
