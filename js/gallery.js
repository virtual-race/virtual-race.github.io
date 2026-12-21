/* Lightbox: <dialog> nativo, con teclado y gesto táctil */
(() => {
  const $ = id => document.getElementById(id);
  const lb = $('lb'), img = $('lbImg'), items = [...document.querySelectorAll('#galGrid button')];
  let i = 0;
  const show = n => {
    const back = n < i;
    i = (n + items.length) % items.length;
    const s = items[i].querySelector('img');
    const im = img.cloneNode(); im.src = s.getAttribute('src'); im.alt = s.alt; im.className = back ? 'back' : '';
    im.width = s.getAttribute('width'); im.height = s.getAttribute('height');
    lb.querySelector('figure img').replaceWith(im);
    $('lbCap').textContent = s.dataset.cap;
    $('lbN').textContent = `${i + 1} de ${items.length}`;
  };
  items.forEach((b, n) => {
    b.type = 'button';
    b.setAttribute('aria-label', 'Ampliar foto: ' + b.querySelector('img').dataset.cap);
    b.addEventListener('click', () => { i = n; show(n); lb.showModal(); document.documentElement.style.overflow = 'hidden'; });
  });
  $('lbX').onclick = () => lb.close();
  $('lbP').onclick = () => show(i - 1);
  $('lbNx').onclick = () => show(i + 1);
  lb.addEventListener('close', () => { document.documentElement.style.overflow = ''; items[i].focus({ preventScroll: true }); });
  lb.addEventListener('click', e => { if (e.target === lb || e.target.tagName === 'FIGURE') lb.close(); });
  lb.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') show(i - 1);
    if (e.key === 'ArrowRight') show(i + 1);
  });
  let x0 = null;
  lb.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', e => {
    const d = e.changedTouches[0].clientX - x0;
    if (x0 !== null && Math.abs(d) > 50) show(i + (d < 0 ? 1 : -1));
    x0 = null;
  });
})();
