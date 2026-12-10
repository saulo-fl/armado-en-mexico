// Armado en México — Copyright (C) 2026 Saulo Flores León
// SPDX-License-Identifier: AGPL-3.0-or-later
//
// Galería de cada ficha: fotos de ambiente del arma, del fabricante y de la comunidad.
// Plan: Documentos de Proyecto/2026-12-10-galeria-fichas-plan.md (fuera del repo).
//
// POR ID DE ARMA y fuera de data.js: D1 pisa window.DB al hidratar y un campo del arma se
// perdería (mismo criterio que AMX_FOTOS_CREDITO). Un arma sin entrada no pinta la sección.
// Se lee con window.amxGaleria (src/lib/galeria-fotos.js), que además ordena: primero las del
// fabricante y después las de la comunidad (decisión de Saulo, 10-dic-2026).
//
// Cada foto:
//   img     archivo en public/imagenes/galeria/ (lado largo 1600 px, WebP, sin metadatos).
//           Tras agregar o cambiar una: `uv run scripts/miniaturas.py` (genera 400/ y 800/).
//   tipo    'fabricante' | 'comunidad'
//   autor   fabricante: la marca tal como la escribe ella («CZ»); comunidad: la firma que eligió.
//   url     fabricante: la página de donde salió la foto (la etiqueta enlaza a su dominio).
//   origen  fabricante: 'prensa' (sala de prensa / nota de prensa) o 'producto' (página de
//           producto). Se prefieren las de prensa; las de producto se retiran si la marca lo pide.
//   github  comunidad: usuario de GitHub, si lo dio (la etiqueta enlaza a su perfil).
//   folio   comunidad: el folio del envío (AMX-XXXXXX), para poder retirarla si lo pide.
//   alt     qué se ve en la foto, para lectores de pantalla y buscadores.
//
// QUÉ FOTOS ENTRAN (Saulo, 10-dic-2026): una sola arma, la de la ficha, que sale en la toma
// completa o con una parte suya enfocada. Nada de paisajes donde el arma casi no se ve ni de
// fotos de varias armas juntas.
window.AMX_GALERIA = {
  57: [
    { img: 'galeria/57-2.webp', tipo: 'fabricante', autor: 'CZ', origen: 'producto',
      url: 'https://www.czfirearms.com/en-us/products/rimfire-rifles/cz-457-series/cz-457-american',
      alt: 'CZ 457 American vista en tres cuartos, con la boca del cañón hacia el frente' },
    { img: 'galeria/57-3.webp', tipo: 'fabricante', autor: 'CZ', origen: 'producto',
      url: 'https://www.czfirearms.com/en-us/products/rimfire-rifles/cz-457-series/cz-457-american',
      alt: 'CZ 457 American de perfil por el lado izquierdo, culata de nogal con picado' },
    { img: 'galeria/57-1.webp', tipo: 'fabricante', autor: 'CZ', origen: 'producto',
      url: 'https://www.czfirearms.com/en-us/products/rimfire-rifles/cz-457-series/cz-457-american',
      alt: 'Detalle del cerrojo y la empuñadura de nogal con picado de la CZ 457 American' },
  ],
};
