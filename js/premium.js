/* Scroll suave, recorrido horizontal, texto que se enciende, botones
   magnéticos, cursor y sonido. Todo optativo: sin esto la web funciona igual. */
(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const root = document.documentElement, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (reduce) return;

  if (fine && window.Lenis) {
    VR.lenis = new Lenis({ autoRaf: true, lerp: .11, wheelMultiplier: 1 });
    const lock = new MutationObserver(() => { root.style.overflow === 'hidden' ? VR.lenis.stop() : VR.lenis.start(); });
    lock.observe(root, { attributes: true, attributeFilter: ['style'] });
  }

  /* Simuladores en horizontal: solo pantallas grandes con mouse */
  const sims = $('#simuladores'), track = $('.sims-grid'), bar = $('.sims-bar i'), wide = matchMedia('(min-width: 961px) and (min-height: 600px)');
  let dist = 0;
  const layout = () => {
    const on = fine && wide.matches; root.classList.toggle('run', on);
    if (!on) { sims.style.height = ''; track.style.removeProperty('--x'); return; }
    track.style.setProperty('--x', '0px');
    const last = track.querySelector('.card-c').getBoundingClientRect().right - track.getBoundingClientRect().left;
    dist = Math.max(0, last + innerWidth * .064 - track.clientWidth); sims.style.height = dist * 1.15 + innerHeight + 'px'; move();
  };
  const cards = $$('.sims .card img');
  const move = () => {
    if (!root.classList.contains('run')) return;
    const p = clamp(-sims.getBoundingClientRect().top / Math.max(1, sims.offsetHeight - innerHeight), 0, 1);
    track.style.setProperty('--x', -p * dist + 'px'); bar.style.transform = `scaleX(${p})`;
    for (const c of cards) { const r = c.parentElement.getBoundingClientRect(); c.style.setProperty('--px', clamp((r.left + r.width / 2) / innerWidth - .5, -1, 1) * -7 + '%'); }
  };
  addEventListener('resize', layout); wide.addEventListener('change', layout); layout();
  if (document.fonts) document.fonts.ready.then(layout);

  /* La frase de la introducción se enciende palabra por palabra */
  const phrase = $('.scrub'); phrase.classList.remove('fade'); phrase.classList.add('on');
  phrase.innerHTML = phrase.textContent.trim().split(/\s+/).map(w => `<span>${w}</span>`).join(' ');
  const words = [...phrase.children];
  const light = () => { const r = phrase.getBoundingClientRect(), p = clamp((innerHeight * .92 - r.top) / (innerHeight * .42), 0, 1) * (words.length + 3); words.forEach((w, i) => { w.style.opacity = .2 + .8 * clamp((p - i) / 3, 0, 1); }); };
  let wait = false;
  const onScroll = () => { if (!wait) { wait = true; requestAnimationFrame(() => { wait = false; move(); light(); }); } };
  addEventListener('scroll', onScroll, { passive: true }); light();

  if (fine) {
    /* Botones que se dejan atraer */
    $$('.btn-full,.sound').forEach(b => {
      b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); b.style.translate = `${(e.clientX - r.left - r.width / 2) * .16}px ${(e.clientY - r.top - r.height / 2) * .26}px`; });
      b.addEventListener('pointerleave', () => { b.style.translate = ''; });
    });
    /* Tarjetas con volumen */
    $$('.plans-grid .card,.cup-photo').forEach(c => {
      c.classList.add('tilt');
      c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(); c.style.setProperty('--ry', ((e.clientX - r.left) / r.width - .5) * 5 + 'deg'); c.style.setProperty('--rx', (.5 - (e.clientY - r.top) / r.height) * 4 + 'deg'); });
      c.addEventListener('pointerleave', () => { c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); });
    });
    /* Mira: acompaña al cursor normal, no lo reemplaza */
    const aim = document.createElement('div'); aim.className = 'aim'; aim.setAttribute('aria-hidden', 'true'); aim.innerHTML = '<i></i><b>Ver</b>'; document.body.append(aim);
    let x = 0, y = 0, tx = 0, ty = 0, run = false;
    const step = () => { x += (tx - x) * .2; y += (ty - y) * .2; aim.style.transform = `translate3d(${x}px,${y}px,0)`; run = Math.abs(tx - x) + Math.abs(ty - y) > .1; if (run) requestAnimationFrame(step); };
    addEventListener('pointermove', e => {
      tx = e.clientX; ty = e.clientY; if (!aim.classList.contains('on')) { x = tx; y = ty; aim.classList.add('on'); }
      const el = e.target.closest && e.target.closest('a,button');
      aim.classList.toggle('hot', !!el); aim.classList.toggle('see', !!(el && el.closest('.gal-grid')));
      if (!run) { run = true; requestAnimationFrame(step); }
    }, { passive: true });
    root.addEventListener('pointerleave', () => aim.classList.remove('on'));
  }

  /* Sonido de motor sintetizado: apagado hasta que la persona lo pide */
  const btn = $('#sound'); let au = null, prev = scrollY, rev = 0;
  if (!(window.AudioContext || window.webkitAudioContext)) return;
  btn.hidden = false;
  const make = () => {
    const c = new (window.AudioContext || window.webkitAudioContext)(), out = c.createGain(), lp = c.createBiquadFilter(), osc = [];
    out.gain.value = 0; lp.type = 'lowpass'; lp.frequency.value = 260; lp.Q.value = 2; lp.connect(out); out.connect(c.destination);
    for (const [type, k, v] of [['sawtooth', 1, .34], ['sawtooth', 1.007, .3], ['square', .5, .22], ['triangle', 2, .16]]) { const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.value = 46 * k; g.gain.value = v; o.connect(g); g.connect(lp); o.start(); osc.push([o, k]); }
    return { c, out, lp, osc, on: false };
  };
  const hum = () => {
    if (!au || !au.on) return;
    const v = Math.min(1, Math.abs(scrollY - prev) / 90); prev = scrollY; rev += (Math.max(v, VR.boost || 0) - rev) * (v > rev ? .12 : .035);
    const n = au.c.currentTime; for (const [o, k] of au.osc) o.frequency.setTargetAtTime((46 + rev * 118) * k, n, .06);
    au.lp.frequency.setTargetAtTime(240 + rev * 1500, n, .08); au.out.gain.setTargetAtTime(.045 + rev * .075, n, .1);
    btn.style.setProperty('--rev', .25 + rev * .75); requestAnimationFrame(hum);
  };
  const set = v => { if (v && !au) au = make(); au.on = v; btn.setAttribute('aria-pressed', v); btn.setAttribute('aria-label', v ? 'Apagar sonido' : 'Encender sonido'); if (v) { au.c.resume(); prev = scrollY; hum(); } else au.out.gain.setTargetAtTime(0, au.c.currentTime, .08); };
  btn.addEventListener('click', () => set(!(au && au.on)));
  document.addEventListener('visibilitychange', () => { if (au && au.on) document.hidden ? au.c.suspend() : au.c.resume(); });
})();
