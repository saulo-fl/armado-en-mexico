// Armado en México — Copyright (C) 2026 Saulo Flores León
// SPDX-License-Identifier: AGPL-3.0-or-later
//
// Fotos de ACCESORIO que la comunidad puede mejorar (dic-2026). Archivo aparte de
// data-fotos-pendientes.js a propósito: aquel lo GENERA `fotos.py pendientes --exportar` y es por
// id de ARMA; los ids de accesorio (101-134, 201…) chocan con los de arma, así que no se mezclan.
// Este se edita A MANO, con una línea por accesorio y la razón al lado.
//
// Los accesorios SIN foto (img vacío) no van aquí: la web los detecta sola (accesorioSinFoto) y
// los marca 'sin-foto', igual que armaSinFoto en las armas. Aquí van los que TIENEN foto y no
// sirve. Motivos: 'otro-producto' (la foto es de otra pieza), 'reemplazar', 'resolucion'.
// Lo leen el aviso de la ficha de accesorio y /aporta-fotos (src/components/aporta-foto.jsx).
window.AMX_FOTOS_PENDIENTES_ACC = {
  // Cargador .380 ACP · Česká CZ: la foto es de un cargador Mec-Gar de 9 mm para CZ 75 (lleva
  // grabado «CZ-75-9mm MEC-GAR»). No hay foto pública del cargador .380 de la Shadow 2 (CZ solo
  // publica los de 9x19). La foto actual SE QUEDA hasta que llegue una buena (Saulo, dic-2026).
  // Problema conocido: issue #640.
  113: ['otro-producto'],
};

// El detalle que lee el visitante en el aviso, cuando el motivo solo no lo explica.
window.AMX_FOTOS_DETALLE_ACC = {
  113: 'La foto actual es de un cargador de 9 mm, no del .380',
};
