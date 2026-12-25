# Virtual Race · landing page

Propuesta conceptual. HTML, CSS y JavaScript sin frameworks ni instalación: se abre con doble clic en `index.html`.

## Datos del negocio
Se editan solo en `js/config.js`. Salieron de fuentes públicas (Google Maps y Linktree) y hay que confirmarlos con el dueño. Un dato en `null` se muestra como "A confirmar".

## Antes de publicar como sitio oficial
1. Confirmar datos y autorización de uso de fotos y logo.
2. Reemplazar las fotos de `assets/images` por originales en alta, con los mismos nombres. Las actuales son capturas de Google Maps con corrección de color.
3. Reemplazar el logo vectorizado (símbolo `#vr` en `index.html` y `favicon.svg`) si el dueño tiene el vector original.
4. En `index.html`: quitar `noindex`, poner la URL absoluta de `og:image` y borrar la línea "Propuesta conceptual" del footer.

## Estructura
Además de lo pedido: `js/config.js` (datos), `js/transitions.js` (skeletons y cortina) y la capa premium:

- `js/stage.js`: base de las escenas 3D. Las pausa fuera de pantalla y baja la calidad si el equipo no llega.
- `js/hero3d.js`: foto con profundidad (`assets/images/hero-depth.png`). Si se cambia la foto del hero, hay que rehacer ese mapa.
- `js/rig3d.js`: simulador en holograma. `js/track3d.js`: persecución en el circuito.
- `js/premium.js` y `css/premium.css`: scroll suave, recorrido horizontal, cursor y sonido.
- `js/vendor/three-lenis.min.js`: three.js 0.186 y Lenis (licencia MIT), solo las partes usadas.

Sin WebGL, con animaciones reducidas o con ahorro de datos, la web muestra la versión sin 3D. Abierta con doble clic, el inicio usa la foto común; el resto funciona igual.
