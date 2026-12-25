/* Hero, línea de carrera, tarjetas y circuito animado */
(() => {
  const $ = s => document.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  /* Parallax del hero y de las fotos marcadas con data-parallax */
  const media = $('#heroMedia'), pics = [...document.querySelectorAll('[data-parallax]')];
  let mx = 0, my = 0, cx = 0, cy = 0, moving = false;
  VR.pointer = { x: 0, y: 0, live: false };   // la usan las escenas 3D
  if (fine) addEventListener('pointermove', e => { VR.pointer.x = e.clientX / innerWidth - .5; VR.pointer.y = e.clientY / innerHeight - .5; VR.pointer.live = true; }, { passive: true });
  const paint = () => {
    cx += (mx - cx) * .07; cy += (my - cy) * .07;
    if (scrollY < innerHeight) media.style.transform = `translate3d(${-cx * 16}px,${-cy * 10 + scrollY * .16}px,0) scale(${1 + scrollY / innerHeight * .07})`;
    for (const p of pics) {
      const r = p.parentElement.getBoundingClientRect();
      if (r.bottom > 0 && r.top < innerHeight) p.style.transform = `translateY(${-clamp((innerHeight - r.top) / (innerHeight + r.height), 0, 1) * 10.7}%)`;
    }
    moving = Math.abs(mx - cx) + Math.abs(my - cy) > .002;
    if (moving) requestAnimationFrame(paint);
  };
  const kick = () => { if (!moving) { moving = true; requestAnimationFrame(paint); } };
  if (!reduce) { addEventListener('scroll', kick, { passive: true }); kick(); }

  /* Lectura digital: posición real del cursor dentro del hero */
  if (fine) {
    const hx = $('#hx'), hy = $('#hy');
    $('.hero').addEventListener('pointermove', e => {
      const x = e.clientX / innerWidth, y = e.clientY / innerHeight;
      hx.textContent = (x * 100).toFixed(1).padStart(5, '0');
      hy.textContent = (y * 100).toFixed(1).padStart(5, '0');
      if (!reduce) { mx = x - .5; my = y - .5; kick(); }
    });
    document.querySelectorAll('.card').forEach(c => c.addEventListener('pointermove', e => {
      const r = c.getBoundingClientRect();
      c.style.setProperty('--mx', e.clientX - r.left + 'px');
      c.style.setProperty('--my', e.clientY - r.top + 'px');
    }));
  }

  /* La línea del logo recorre la página: baja por un margen y cruza
     en el límite entre secciones con el mismo ángulo de la V */
  const course = $('#course'), svg = $('#racingLine');
  const [base, glow, core] = svg.querySelectorAll('path'), head = svg.querySelector('circle');
  let total = 0, table = [], cur = 0, running = false;
  const build = () => {
    const W = course.clientWidth, H = course.clientHeight;
    const gut = parseFloat(getComputedStyle($('.intro .wrap')).paddingLeft);
    const extra = Math.max(0, (W - 1680) / 2);
    const m = W < 761 ? 9 : extra + gut * .42;
    const c = W < 761 ? 16 : 36, L = m, R = W - m;
    const cuts = [...course.querySelectorAll('section')].slice(1).map(s => s.offsetTop);
    let right = false, d = `M${W / 2} 0V24L${W / 2 - c / 2} ${24 + c}H${L + c / 2}L${L} ${24 + c * 2}`;
    for (const y of cuts) {
      const a = right ? R : L, b = right ? L : R, s = right ? -1 : 1;
      d += `V${y - c}L${a + s * c / 2} ${y}H${b - s * c / 2}L${b} ${y + c}`;
      right = !right;
    }
    const a = right ? R : L, s = right ? -1 : 1;
    d += `V${H - c * 2}L${a + s * c / 2} ${H - c}H${W / 2 - s * c / 2}L${W / 2} ${H}`;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    for (const p of [base, glow, core]) p.setAttribute('d', d);
    total = core.getTotalLength();
    table = [];
    for (let i = 0; i <= 600; i++) { const l = total * i / 600; table.push([l, core.getPointAtLength(l).y]); }
    draw(cur = reduce ? total : Math.min(cur, total));
    go();
  };
  const target = () => {
    const y = innerHeight * .62 - course.getBoundingClientRect().top;
    if (y <= 0) return 0;
    let r = 0;
    for (const [l, py] of table) if (py <= y) r = l; else break;
    return r;
  };
  const draw = l => {
    for (const p of [glow, core]) p.style.strokeDasharray = `${l} ${total + 10}`;
    const pt = core.getPointAtLength(l);
    head.setAttribute('cx', pt.x); head.setAttribute('cy', pt.y);
    head.style.opacity = l > 4 && l < total - 4 && !reduce ? 1 : 0;
  };
  const chase = () => {
    const d = target() - cur;
    if (Math.abs(d) < .6) { running = false; return; }
    cur += clamp(d * .09, -170, 170);
    draw(cur);
    requestAnimationFrame(chase);
  };
  const go = () => { if (!running && !reduce && total) { running = true; requestAnimationFrame(chase); } };
  addEventListener('scroll', go, { passive: true });
  const size = new ResizeObserver(build);
  size.observe(course);

  if (VR.gl) return;                 // con WebGL manda track3d.js; esto es el respaldo
  /* Circuito 3D: trazado propio, no reproduce ninguna pista real */
  const cv = $('#track'), g = cv.getContext('2d');
  const P = [[-7, 1.5], [-6.2, -2.4], [-3.4, -3.6], [-1.6, -1.4], [.8, -1.2], [2, -3.8], [5.6, -4], [7.2, -1.4], [5, .4], [6.4, 2.8], [3.4, 4.2], [.4, 2.2], [-2.4, 4], [-5.4, 3.8]];
  const N = 520, path = [];
  for (let i = 0; i < N; i++) {
    const f = i / N * P.length, k = Math.floor(f), t = f - k, q = o => P[(k + o + P.length) % P.length];
    const cr = j => { const a = q(-1)[j], b = q(0)[j], c = q(1)[j], d = q(2)[j]; return .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t); };
    path.push([cr(0), cr(1)]);
  }
  const edge = w => path.map((p, i) => {
    const a = path[(i + N - 1) % N], b = path[(i + 1) % N], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1;
    return [p[0] - dz / l * w, p[1] + dx / l * w];
  });
  const inner = edge(-.3), outer = edge(.3), lanes = [edge(.11), edge(-.11)];
  let W = 0, H = 0, F = 0, sin = 0, cos = 1, boost = 0, want = 0, dist = [0, N * .47], last = 0, on = false;
  const TILT = .46, ct = Math.cos(TILT), st = Math.sin(TILT);
  const proj = (x, y, z) => {
    const X = x * cos - z * sin, Z = x * sin + z * cos;
    const d = 12.5 + Z * ct - y * st;
    return [W / 2 + X * F / d, H * .56 + (-Z * st - y * ct) * F / d, d];
  };
  const fit = () => {
    const r = Math.min(devicePixelRatio || 1, 1.5);
    W = cv.clientWidth; H = cv.clientHeight; cv.width = W * r; cv.height = H * r; g.setTransform(r, 0, 0, r, 0, 0);
    F = Math.max(W * .92, H * .95);
  };
  const loop = pts => { g.beginPath(); pts.forEach((p, i) => { const q = proj(p[0], 0, p[1]); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); g.closePath(); };
  const frame = t => {
    const dt = Math.min(50, t - last || 16); last = t;
    boost += (want - boost) * .05;
    const a = Math.sin(t * .00009) * .5; sin = Math.sin(a); cos = Math.cos(a);
    g.clearRect(0, 0, W, H);
    g.lineWidth = 1; g.strokeStyle = 'rgba(73,150,190,.13)'; g.beginPath();
    for (let i = -10; i <= 10; i++) for (const [u, v] of [[[i, -8], [i, 8]], [[-10, i * .8], [10, i * .8]]]) {
      const p = proj(u[0], 0, u[1]), q = proj(v[0], 0, v[1]); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]);
    }
    g.stroke();
    g.fillStyle = 'rgba(5,9,15,.92)'; loop(outer); g.fill();
    g.strokeStyle = 'rgba(73,190,230,.62)'; g.lineWidth = 1.6; loop(outer); g.stroke(); loop(inner); g.stroke();
    /* estelas de luz */
    g.globalCompositeOperation = 'lighter';
    lanes.forEach((lane, c) => {
      dist[c] = (dist[c] + dt * (.034 + c * .0035) * (1 + boost * 1.7)) % N;
      const T = 120, col = c ? '190,225,255' : '0,217,255', at = d => { const i = Math.floor(d), f = d - i, p = lane[(i + N) % N], q = lane[(i + 1 + N) % N]; return [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f]; };
      let prev;
      for (let i = 0; i <= T; i++) {
        const p = at(dist[c] + N - T + i), k = i / T, lo = proj(p[0], 0, p[1]), hi = proj(p[0], .42 + boost * .2, p[1]);
        if (prev) {
          g.fillStyle = `rgba(${col},${k * k * .5})`;
          g.beginPath(); g.moveTo(prev[0][0], prev[0][1]); g.lineTo(lo[0], lo[1]); g.lineTo(hi[0], hi[1]); g.lineTo(prev[1][0], prev[1][1]); g.fill();
          g.strokeStyle = `rgba(${col},${k * k})`; g.lineWidth = 2.4;
          g.beginPath(); g.moveTo(prev[1][0], prev[1][1]); g.lineTo(hi[0], hi[1]); g.stroke();
        }
        prev = [lo, hi];
      }
      const [x, y] = prev[1], r = 46 + boost * 26, s = g.createRadialGradient(x, y, 0, x, y, r);
      s.addColorStop(0, 'rgba(255,255,255,.95)'); s.addColorStop(.1, `rgba(${col},.7)`); s.addColorStop(1, `rgba(${col},0)`);
      g.fillStyle = s; g.fillRect(x - r, y - r, r * 2, r * 2);
    });
    g.globalCompositeOperation = 'source-over';
    if (on && !reduce) requestAnimationFrame(frame);
  };
  const cvSize = new ResizeObserver(() => { fit(); if (!on || reduce) frame(last); });
  cvSize.observe(cv);
  const vis = new IntersectionObserver(([e]) => {
    const was = on; on = e.isIntersecting;
    if (on && !was && !reduce) requestAnimationFrame(frame);
  });
  vis.observe(cv);
  /* El botón acelera los autos */
  const b = $('#ctaBtn');
  for (const ev of ['pointerenter', 'focus']) b.addEventListener(ev, () => { want = 1; });
  for (const ev of ['pointerleave', 'blur']) b.addEventListener(ev, () => { want = 0; });
})();
