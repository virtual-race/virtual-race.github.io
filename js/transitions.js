/* Skeletons de fotos y transición entre secciones */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return;                       // sin animación: fotos y anclas directas
  const wait = ms => new Promise(r => setTimeout(r, ms));

  /* 1. Skeletons: estructura en wireframe que se materializa con un barrido */
  const WIRE = '<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M0 0 32 34M100 0 68 34M0 100 32 66M100 100 68 66M32 34H68V66H32ZM16 17H84V83H16ZM50 66V100M41 66 25 100M59 66 75 100"/></svg>';
  const frames = [...document.querySelectorAll('.card,.frame,.gal-grid button,.map')];
  const loaded = f => {
    const i = f.querySelector('img');
    return !i || i.complete ? Promise.resolve() : new Promise(r => { i.addEventListener('load', r, { once: true }); i.addEventListener('error', r, { once: true }); });
  };
  const io = new IntersectionObserver(es => {
    let n = 0;
    es.forEach(e => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      const f = e.target, order = n++;
      VR.reveal(async () => {
        const sk = f.querySelector('.sk');
        sk.classList.add('live');
        await Promise.all([loaded(f), wait(620 + order * 130)]);
        sk.classList.add('done');
        sk.addEventListener('animationend', ev => ev.animationName === 'sk-wipe' && sk.remove());
      });
    });
  }, { threshold: .12 });
  frames.forEach(f => {
    const sk = document.createElement('span');
    sk.className = 'sk'; sk.setAttribute('aria-hidden', 'true');
    sk.innerHTML = '<span class="sk-body">' + WIRE + '<span class="sk-shine"></span>' + (f.matches('.card') ? '<span class="sk-bars"><b></b><b></b><b></b></span>' : '') + '</span><span class="sk-edge"></span>';
    f.append(sk);
    io.observe(f);
  });

  /* 2. Transición: cortina en el ángulo de la V con el esqueleto del destino */
  const warp = document.getElementById('warp'), box = warp.querySelector('.warp-sk'), root = document.documentElement;
  const big = () => innerWidth > 760;
  /* bloques [x, y, ancho, alto] en % de pantalla. "f" = marco de foto */
  const PLAN = {
    inicio: [['f', 0, 0, 100, 100], [6.4, 54, 42, 11], [6.4, 67, 51, 11], [6.4, 83, 34, 3], [58, 82, 16, 6], [75, 82, 18, 6]],
    intro: [['f', 36, 22, 57.6, 76], [6.4, 54, 46, 8], [6.4, 64, 34, 8], [6.4, 74, 35, 8], [6.4, 87, 34, 3]],
    simuladores: [[6.4, 36, 33, 9], [6.4, 47, 28, 9], [6.4, 58, 27, 9], ['f', 43, 24, 50.6, 55]],
    experiencia: [[6.4, 25, 60, 8], [6.4, 35, 38, 8], ['f', 6.4, 56, 20, 22], ['f', 38, 56, 20, 22], ['f', 68, 56, 20, 22], [6.4, 85, 16, 3], [38, 85, 16, 3], [68, 85, 16, 3]],
    planes: [[6.4, 25, 50, 8], [6.4, 35, 52, 8], ['f', 6.4, 52, 50, 48], [61, 58, 20, 3], [61, 64, 32, 5], [61, 71, 26, 5], [61, 82, 30, 3], [61, 88, 30, 3]],
    galeria: [[6.4, 25, 48, 8], [6.4, 35, 50, 8], ['f', 6.4, 52, 35.500, 48], ['f', 43, 52, 50.6, 48]],
    ubicacion: [[6.4, 14, 38, 8], [6.4, 24, 18, 8], [6.4, 34, 32, 8], [6.4, 50, 38, 4], [6.4, 58, 38, 4], [6.4, 66, 38, 4], [6.4, 74, 38, 4], ['f', 51, 14, 42.6, 66]]
  };
  const SMALL = [['f', 6, 16, 88, 40], [6, 61, 78, 6], [6, 69, 62, 6], [6, 79, 84, 2.4], [6, 83, 70, 2.4]];
  const paint = id => {
    box.innerHTML = (big() ? PLAN[id] || PLAN.intro : SMALL).map(b => {
      const f = b[0] === 'f', [x, y, w, h] = f ? b.slice(1) : b;
      return `<span class="${f ? 'wf' : 'wb'}" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%">${f ? WIRE : ''}</span>`;
    }).join('') + '<span class="sk-shine"></span>';
  };
  let busy = false;
  const jump = el => {
    if (VR.lenis) { VR.lenis.scrollTo(el.id === 'inicio' ? 0 : el, { immediate: true, force: true }); }
    root.style.scrollBehavior = 'auto';
    if (!VR.lenis) el.id === 'inicio' ? scrollTo(0, 0) : el.scrollIntoView();
    try { history.replaceState(null, '', '#' + el.id); } catch { /* visor sin historial */ }
  };
  document.addEventListener('click', async e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || a.target === '_blank' || a.classList.contains('skip') || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const el = document.getElementById(a.hash.slice(1));
    if (!el) return;
    e.preventDefault();
    if (busy) return;
    if (Math.abs(el.getBoundingClientRect().top) < innerHeight * .3) { VR.lenis ? VR.lenis.scrollTo(el) : el.scrollIntoView(); return; }
    busy = true;
    paint(el.id);
    warp.className = 'warp cover';
    await wait(560);
    VR.covered = true;
    jump(el);
    await wait(430);
    warp.className = 'warp leave';
    VR.flush();
    await wait(640);
    warp.className = 'warp';
    root.style.scrollBehavior = '';
    busy = false;
  });
})();
