# Virtual Race · landing page

Propuesta conceptual. HTML, CSS y JavaScript sin frameworks ni instalación: se abre con doble clic en `index.html`.

## Datos del negocio
Se editan solo en `js/config.js`. Salieron de fuentes públicas (Google Maps y Linktree) y hay que confirmarlos con el dueño. Un dato en `null` se muestra como "A confirmar".

## Antes de publicar como sitio oficial
1. Confirmar datos y autorización de uso de fotos y logo.
2. Reemplazar las fotos de `assets/images` por originales en alta, con los mismos nombres. Las actuales son capturas de Google Maps con corrección de color.
3. Reemplazar el logo vectorizado (símbolo `#vr` en `index.html` y `favicon.svg`) si el dueño tiene el vector original.
4. En `index.html`: quitar `noindex`, actualizar la URL de `og:image` si cambia el dominio y borrar la línea "Propuesta conceptual" del footer.

## Estructura
Se suman dos archivos a la pedida: `js/config.js` (datos en un solo lugar) y `js/transitions.js` (skeletons y transición entre secciones). Las Google Fonts están en `assets/fonts`.
