/* DATOS DEL NEGOCIO
   Único lugar donde se editan. Todo salió de fuentes públicas (21/12/2026) y
   está PENDIENTE DE CONFIRMAR con el dueño antes de publicar.
   Si un dato queda en null, la web muestra "A confirmar" y los botones de
   reserva llevan a la sección Ubicación. */
window.VR_CONFIG = {
  direccion: 'Azcuénaga 70, Luján de Cuyo, Mendoza',       // Google Maps y Linktree
  mapa: 'https://maps.app.goo.gl/jjVdNNFTnRAnqGag8',       // ficha de Google Maps
  horarios: 'Todos los días, de 16 a 00\u00a0h',                // Google Maps
  whatsapp: { numero: '5492613733749', visible: '261 373-3749' }, // Linktree, "Hacé tu reserva"
  mensaje: 'Hola, quiero reservar una experiencia en Virtual Race.',
  cumple: {                                                // Linktree, "Celebra tu cumpleaños"
    numero: '5492612094951',
    mensaje: 'Hola, quiero consultar por un cumpleaños en Virtual Race.'
  },
  /* Cuando cierre la inscripción, cambiar "torneo" a null y el bloque se oculta solo */
  torneo: {                                                // Formulario del local, abierto al 21/12/2026
    estado: 'PREINSCRIPCIÓN ABIERTA',
    nombre: 'TORNEO INTERLOCAL DE TURISMO NACIONAL, CLASE 3',
    link: 'https://forms.gle/DgvLUvmc74pUCmic8'
  },
  instagram: 'virtualrace01'                               // Linktree
};
