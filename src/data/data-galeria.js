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
  10: [
    { img: 'galeria/10-1.webp', tipo: 'fabricante', autor: 'CZ', origen: 'producto',
      url: 'https://www.czfirearms.com/products/pistols/cz-shadow-2-series',
      alt: 'Detalle de la empuñadura de la CZ Shadow 2 por el lado izquierdo, cachas azules con picado y logotipo «CZ Shadow 2», gatillo plateado, retén de cargador y base de cargador «PLUS 2»' },
    { img: 'galeria/10-2.webp', tipo: 'fabricante', autor: 'CZ', origen: 'producto',
      url: 'https://www.czfirearms.com/products/pistols/cz-shadow-2-series/cz-shadow-2',
      alt: 'Detalle en diagonal de la corredera de la CZ Shadow 2 por el lado derecho, ventana de expulsión, alza ajustable y estrías traseras, con parte de la cacha azul' },
    { img: 'galeria/10-3.webp', tipo: 'fabricante', autor: 'CZ', origen: 'producto',
      url: 'https://czfirearms.com/products/pistols/cz-shadow-2-series/cz-shadow-2',
      alt: 'CZ Shadow 2 de perfil por el lado derecho, acabado negro, cachas azules con picado y logotipo «CZ Shadow 2», gatillo plateado y mira frontal roja' },
  ],
  13: [
    { img: 'galeria/13-1.webp', tipo: 'fabricante', autor: 'Beretta', origen: 'producto',
      url: 'https://www.beretta.com/it-it/product/80x-cheetah-P0067',
      alt: 'Beretta 80X Cheetah negra de perfil por el lado izquierdo, corredera con estrías y marca Beretta, cachas negras con el medallón de Beretta' },
    { img: 'galeria/13-2.webp', tipo: 'fabricante', autor: 'Beretta', origen: 'producto',
      url: 'https://www.beretta.com/it-it/product/80x-cheetah-P0067',
      alt: 'Beretta 80X Cheetah negra vista desde arriba, con la boca del cañón al frente, la placa para mira óptica y el alza sobre la corredera' },
  ],
  133: [
    { img: 'galeria/133-1.webp', tipo: 'fabricante', autor: 'GLOCK', origen: 'producto',
      url: 'https://eu.glock.com/en/products/pistols/g44',
      alt: 'Glock 44 vista por el lado izquierdo en ligero tres cuartos sobre fondo negro, corredera con el marcaje «44 USA 22 l.r.» y empuñadura texturizada' },
  ],
  218: [
    { img: 'galeria/218-1.webp', tipo: 'fabricante', autor: 'Beretta', origen: 'producto',
      url: 'https://www.beretta.com/it-it/azienda/news/novita/nuova-beretta-80x-cheetah-launch-edition',
      alt: 'Beretta 80X Cheetah Bronce de perfil por el lado derecho, armazón color bronce, corredera negra y cañón de acero inoxidable, cachas negras con el medallón de Beretta' },
  ],
  231: [
    { img: 'galeria/231-1.webp', tipo: 'fabricante', autor: 'Benelli', origen: 'producto',
      url: 'https://benelli.it/en/arma/mr1',
      alt: 'Benelli MR1 en acercamiento por el lado derecho, en blanco y negro: cajón con el grabado «MR1» y «BENELLI ARMI», manija de carga, riel superior, culata fija de polímero con pistolete, guardamonte y cargador' },
  ],
  280: [
    // Aportadas por Leonel (folio AMX-DQN5YC, 17-dic-2026, aprobadas por Saulo en el admin).
    // Él mismo tapó el número de serie antes de enviarlas. La portada es la de su otro envío.
    { img: 'galeria/280-1.webp', tipo: 'comunidad', autor: 'Leonel', folio: 'AMX-DQN5YC',
      alt: 'Taurus GX4 Carry Graphene .380 de perfil por el lado derecho sobre una tabla blanca: corredera gris Graphene con estrías, armazón negro, gatillo plano y cargador extendido' },
    { img: 'galeria/280-2.webp', tipo: 'comunidad', autor: 'Leonel', folio: 'AMX-DQN5YC',
      alt: 'Taurus GX4 Carry Graphene .380 por el lado izquierdo: corredera gris con el grabado «TAURUS GX4 CARRY GRAPHENE» y «D.C.A.M., Cd. Mx.», empuñadura texturizada con el logo del toro y cargador extendido' },
  ],
};
