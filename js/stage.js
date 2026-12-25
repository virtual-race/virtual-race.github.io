/* Base común de las escenas 3D: se crean al acercarse, se pausan fuera de
   pantalla y bajan resolución solas si el equipo no llega. */
(() => {
  const root = document.documentElement;
  VR.gl = (() => {
    if (!window.THREE || matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    if (navigator.connection && navigator.connection.saveData) return false;
    try { const c = document.createElement('canvas').getContext('webgl2'); c.getExtension('WEBGL_lose_context').loseContext(); return true; } catch { return false; }
  })();
  if (!VR.gl) return;
  root.classList.add('gl');

  VR.stage = (canvas, make, { alpha = true, max = 1.5 } = {}) => {
    let r, scene, dpr = Math.min(devicePixelRatio || 1, max), on = false, last = 0, slow = 0, frames = 0, dead = false;
    const size = () => {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return;
      r.setPixelRatio(dpr); r.setSize(w, h, false); scene.resize(w, h, dpr);
    };
    const fail = e => { dead = true; on = false; canvas.classList.remove('live'); if (scene && scene.fail) scene.fail(e); };
    const tick = t => {
      if (!on || dead) return;
      const dt = Math.min(.05, (t - last) / 1000 || .016);
      if (last && t - last < 400 && frames++ > 12) {          // regulador de calidad
        slow += ((t - last > 26) ? 1 : -.6); slow = Math.max(0, slow);
        if (slow > 28 && dpr > .7) { dpr = Math.max(.7, dpr * .75); slow = 0; frames = 0; size(); }
      }
      last = t;
      try { scene.frame(t / 1000, dt); } catch (e) { return fail(e); }
      canvas.classList.add('live');
      requestAnimationFrame(tick);
    };
    const start = () => {
      if (r) return;
      try {
        r = new THREE.WebGLRenderer({ canvas, alpha, antialias: dpr < 2, powerPreference: 'high-performance' });
        scene = make(r);
        const ro = new ResizeObserver(size); ro.observe(canvas); size();
      } catch (e) { fail(e); }
    };
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); fail(e); });
    const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) { start(); near.disconnect(); } }, { rootMargin: '70% 0px' });
    const view = new IntersectionObserver(([e]) => {
      const was = on; on = e.isIntersecting && !dead;
      if (on && !was) { start(); last = 0; requestAnimationFrame(tick); }
    });
    near.observe(canvas); view.observe(canvas);
  };
})();
