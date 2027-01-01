// Armado en México — Copyright (C) 2026 Saulo Flores León
// SPDX-License-Identifier: AGPL-3.0-or-later
// Software libre bajo AGPL-3.0. Sujeto además a los términos adicionales
// (§7 c, e) de TERMINOS-ADICIONALES.md, en la raíz del repositorio.
//
// LOS DATOS de este fichero —la selección, la estructura y los textos
// divulgativos— se ofrecen ADEMÁS bajo CC BY-SA 4.0; los hechos que contiene
// no son de nadie (art. 14 fr. X LFDA). Detalle: LICENCIA-CONTENIDO.md.

// Armado en México — ACCESORIOS DCAM
// =============================================================================
// Catálogo divulgativo de accesorios de armamento de adquisición legal a través
// de la DCAM-SEDENA. NO los comercializamos (las únicas que vendemos son las 3
// armas traumáticas). Solo información con precio oficial de referencia DCAM,
// citando el PDF fuente — mismo encuadre de transparencia que las armas.
//
// ── INVENTARIOS OFICIALES (PDFs) ─────────────────────────────────────────────
// Dos inventarios publicados por la DCAM/SEDENA en gob.mx. El de 3-oct-2025 es
// el PRINCIPAL (precio actual); el de 26-sep-2025 es ANTERIOR. Los enlaces
// "Ver PDF" abren los documentos oficiales reales.
//
//   ⚠ DATOS DE CATÁLOGO: muestra realista basada en la taxonomía de accesorios
//   de la DCAM (cargadores, ópticas, fundas, etc.). Las referencias y precios se
//   conciliarán contra el contenido tabular de los PDFs (mismo flujo que
//   data-precios.js — ver CLAUDE.md). La ESTRUCTURA es la definitiva.
//
// Modelo de cada accesorio:
//   { id, nombre, marca, pais, categoria, avail, compatibilidad:[…], specs:[[k,v]…],
//     descripcion, priceExact, priceLvl, dcamRef, priceManualId, img }
//   avail: 'dcam' (civil) | 'seguridad' | 'ejercito'  (mismos colores que armas)
// =============================================================================

// ── Inventarios (PDFs oficiales gob.mx) ──────────────────────────────────────
window.ACCESORIOS_MANUALES = [
  {
    id: 'man_acc_2026_12_31',
    nombre: 'Existencias de accesorios DCAM · 31 de diciembre 2026',
    autoridad: 'DCAM',
    fecha: '2026-12-31',
    url: 'inventarios/dcam-accesorios-2026-12-31.pdf',
    fileName: 'dcam-accesorios-2026-12-31.pdf',
    primary: true,
  },
  {
    id: 'man_acc_2026_12_30',
    nombre: 'Existencias de accesorios DCAM · 30 de diciembre 2026',
    autoridad: 'DCAM',
    fecha: '2026-12-30',
    url: 'inventarios/dcam-accesorios-2026-12-30.pdf',
    fileName: 'dcam-accesorios-2026-12-30.pdf',
    primary: false,
  },
  {
    id: 'man_acc_2026_12_29',
    nombre: 'Existencias de accesorios DCAM · 29 de diciembre 2026',
    autoridad: 'DCAM',
    fecha: '2026-12-29',
    url: 'inventarios/dcam-accesorios-2026-12-29.pdf',
    fileName: 'dcam-accesorios-2026-12-29.pdf',
    primary: false,
  },
  {
    id: 'man_acc_2026_12_28',
    nombre: 'Existencias de accesorios DCAM · 28 de diciembre 2026',
    autoridad: 'DCAM',
    fecha: '2026-12-28',
    url: 'inventarios/dcam-accesorios-2026-12-28.pdf',
    fileName: 'dcam-accesorios-2026-12-28.pdf',
    primary: false,
  },
  {
    id: 'man_acc_2026_12_24',
    nombre: 'Existencias de accesorios DCAM · 24 de diciembre 2026',
    autoridad: 'DCAM',
    fecha: '2026-12-24',
    url: 'inventarios/dcam-accesorios-2026-12-24.pdf',
    fileName: 'dcam-accesorios-2026-12-24.pdf',
    primary: false,
  },
  {
    id: 'man_acc_2026_12_23',
    nombre: 'Existencias de accesorios DCAM · 23 de diciembre 2026',
    autoridad: 'DCAM',
    fecha: '2026-12-23',
    url: 'inventarios/dcam-accesorios-2026-12-23.pdf',
    fileName: 'dcam-accesorios-2026-12-23.pdf',
    primary: false,
  },
  {
    id: 'man_acc_2026_12_22',
    nombre: 'Existencias de accesorios DCAM · 22 de diciembre 2026',
    autoridad: 'DCAM',
    fecha: '2026-12-22',
    url: 'inventarios/dcam-accesorios-2026-12-22.pdf',
    fileName: 'dcam-accesorios-2026-12-22.pdf',
    primary: false,
  },
  {
    id: 'man_acc_2026_12_21',
    nombre: 'Existencias de accesorios DCAM · 21 de diciembre 2026',
    autoridad: 'DCAM',
    fecha: '2026-12-21',
    url: 'inventarios/dcam-accesorios-2026-12-21.pdf',
    fileName: 'dcam-accesorios-2026-12-21.pdf',
    primary: false,
  },
  {
    id: 'man_acc_2026_12_18',
    nombre: 'Existencias de accesorios DCAM · 18 de diciembre 2026',
    autoridad: 'DCAM',
    fecha: '2026-12-18',
    url: 'inventarios/dcam-accesorios-2026-12-18.pdf',
    fileName: 'dcam-accesorios-2026-12-18.pdf',
    primary: false,
  },
  {
    id: 'man_acc_2026_12_17',
    nombre: 'Existencias de accesorios DCAM · 17 de diciembre 2026',
    autoridad: 'DCAM',
    fecha: '2026-12-17',
    url: 'inventarios/dcam-accesorios-2026-12-17.pdf',
    fileName: 'dcam-accesorios-2026-12-17.pdf',
    primary: false,
  },
  {
    id: 'man_acc_2026_12_16',
    nombre: 'Existencias de accesorios DCAM · 16 de diciembre 2026',
    autoridad: 'DCAM',
    fecha: '2026-12-16',
    url: 'inventarios/dcam-accesorios-2026-12-16.pdf',
    fileName: 'dcam-accesorios-2026-12-16.pdf',
    primary: false,
  },
  {
    id: 'man_acc_2026_12_15',
    nombre: 'Existencias de accesorios DCAM · 15 de diciembre 2026',
    autoridad: 'DCAM',
    fecha: '2026-12-15',
    url: 'inventarios/dcam-accesorios-2026-12-15.pdf',
    fileName: 'dcam-accesorios-2026-12-15.pdf',
    primary: false,
  },
  {
    id: 'man_acc_2026_12_14',
    nombre: 'Existencias de accesorios DCAM · 14 de diciembre 2026',
    autoridad: 'DCAM',
    fecha: '2026-12-14',
    url: 'inventarios/dcam-accesorios-2026-12-14.pdf',
    fileName: 'dcam-accesorios-2026-12-14.pdf',
    primary: false,
  },
  {
    id: 'man_acc_2026_12_11',
    nombre: 'Existencias de accesorios DCAM · 11 de diciembre 2026',
    autoridad: 'DCAM',
    fecha: '2026-12-11',
    url: 'inventarios/dcam-accesorios-2026-12-11.pdf',
    fileName: 'dcam-accesorios-2026-12-11.pdf',
    primary: false,
  },
  {
    id: 'man_acc_2026_12_10',
    nombre: 'Existencias de accesorios DCAM · 10 de diciembre 2026',
    autoridad: 'DCAM',
    fecha: '2026-12-10',
    url: 'inventarios/dcam-accesorios-2026-12-10.pdf',
    fileName: 'dcam-accesorios-2026-12-10.pdf',
    primary: false,
  },
  {
    id: 'man_acc_2026_12_09',
    nombre: 'Existencias de accesorios DCAM · 9 de diciembre 2026',
    autoridad: 'DCAM',
    fecha: '2026-12-09',
    url: 'inventarios/dcam-accesorios-2026-12-09.pdf',
    fileName: 'dcam-accesorios-2026-12-09.pdf',
    primary: false,
  },
  {
    id: 'man_acc_2026_12_08',
    nombre: 'Existencias de accesorios DCAM · 8 de diciembre 2026',
    autoridad: 'DCAM',
    fecha: '2026-12-08',
    url: 'inventarios/dcam-accesorios-2026-12-08.pdf',
    fileName: 'dcam-accesorios-2026-12-08.pdf',
    primary: false,
  },
  {
    id: 'man_acc_2026_12_07',
    nombre: 'Existencias de accesorios DCAM · 7 de diciembre 2026',
    autoridad: 'DCAM',
    fecha: '2026-12-07',
    url: 'inventarios/dcam-accesorios-2026-12-07.pdf',
    fileName: 'dcam-accesorios-2026-12-07.pdf',
    primary: false,
  },
  {
    id: 'man_acc_2026_12_04',
    nombre: 'Existencias de accesorios DCAM · 4 de diciembre 2026',
    autoridad: 'DCAM',
    fecha: '2026-12-04',
    url: 'inventarios/dcam-accesorios-2026-12-04.pdf',
    fileName: 'dcam-accesorios-2026-12-04.pdf',
    primary: false,
  },
  {
    id: 'man_acc_2026_12_03',
    nombre: 'Existencias de accesorios DCAM · 3 de diciembre 2026',
    autoridad: 'DCAM',
    fecha: '2026-12-03',
    url: 'inventarios/dcam-accesorios-2026-12-03.pdf',
    fileName: 'dcam-accesorios-2026-12-03.pdf',
    primary: false,
  },
  {
    id: 'man_acc_2026_12_02',
    nombre: 'Existencias de accesorios DCAM · 2 de diciembre 2026',
    autoridad: 'DCAM',
    fecha: '2026-12-02',
    url: 'inventarios/dcam-accesorios-2026-12-02.pdf',
    fileName: 'dcam-accesorios-2026-12-02.pdf',
    primary: false,
  },
  {
    id: 'man_acc_2026_12_01',
    nombre: 'Existencias de accesorios DCAM · 1 de diciembre 2026',
    autoridad: 'DCAM',
    fecha: '2026-12-01',
    url: 'inventarios/dcam-accesorios-2026-12-01.pdf',
    fileName: 'dcam-accesorios-2026-12-01.pdf',
    primary: false,
  },
  {
    id: 'man_acc_2026_11_27',
    nombre: 'Existencias de accesorios DCAM · 27 de noviembre 2026',
    autoridad: 'DCAM',
    fecha: '2026-11-27',
    url: 'inventarios/dcam-accesorios-2026-11-27.pdf',
    fileName: 'dcam-accesorios-2026-11-27.pdf',
    primary: false,
  },
  {
    id: 'man_acc_2026_11_26',
    nombre: 'Existencias de accesorios DCAM · 26 de noviembre 2026',
    autoridad: 'DCAM',
    fecha: '2026-11-26',
    url: 'inventarios/dcam-accesorios-2026-11-26.pdf',
    fileName: 'dcam-accesorios-2026-11-26.pdf',
    primary: false,
  },
  {
    id: 'man_acc_2026_11_25',
    nombre: 'Existencias de accesorios DCAM · 25 de noviembre 2026',
    autoridad: 'DCAM',
    fecha: '2026-11-25',
    url: 'inventarios/dcam-accesorios-2026-11-25.pdf',
    fileName: 'dcam-accesorios-2026-11-25.pdf',
    primary: false,
  },
  {
    id: 'man_acc_2026_11_24',
    nombre: 'Existencias de accesorios DCAM · 24 de noviembre 2026',
    autoridad: 'DCAM',
    fecha: '2026-11-24',
    url: 'inventarios/dcam-accesorios-2026-11-24.pdf',
    fileName: 'dcam-accesorios-2026-11-24.pdf',
    primary: false,
  },
  {
    id: 'man_acc_2026_11_23',
    nombre: 'Existencias de accesorios DCAM · 23 de noviembre 2026',
    autoridad: 'DCAM',
    fecha: '2026-11-23',
    url: 'inventarios/dcam-accesorios-2026-11-23.pdf',
    fileName: 'dcam-accesorios-2026-11-23.pdf',
    primary: false,
  },
  {
    id: 'man_acc_2026_11_20',
    nombre: 'Existencias de accesorios DCAM · 20 de noviembre 2026',
    autoridad: 'DCAM',
    fecha: '2026-11-20',
    url: 'inventarios/dcam-accesorios-2026-11-20.pdf',
    fileName: 'dcam-accesorios-2026-11-20.pdf',
    primary: false,
  },
  {
    id: 'man_acc_2026_11_19',
    nombre: 'Existencias de accesorios DCAM · 19 de noviembre 2026',
    autoridad: 'DCAM',
    fecha: '2026-11-19',
    url: 'inventarios/dcam-accesorios-2026-11-19.pdf',
    fileName: 'dcam-accesorios-2026-11-19.pdf',
    primary: false,
  },
  {
    id: 'man_acc_2026_11_18',
    nombre: 'Existencias de accesorios DCAM · 18 de noviembre 2026',
    autoridad: 'DCAM',
    fecha: '2026-11-18',
    url: 'inventarios/dcam-accesorios-2026-11-18.pdf',
    fileName: 'dcam-accesorios-2026-11-18.pdf',
    primary: false,
  },
  {
    id: 'man_acc_2026_11_17',
    nombre: 'Existencias de accesorios DCAM · 17 de noviembre 2026',
    autoridad: 'DCAM',
    fecha: '2026-11-17',
    url: 'inventarios/dcam-accesorios-2026-11-17.pdf',
    fileName: 'dcam-accesorios-2026-11-17.pdf',
    primary: false,
  },
  {
    id: 'man_acc_2026_11_13',
    nombre: 'Existencias de accesorios DCAM · 13 de noviembre 2026',
    autoridad: 'DCAM',
    fecha: '2026-11-13',
    url: 'inventarios/dcam-accesorios-2026-11-13.pdf',
    fileName: 'dcam-accesorios-2026-11-13.pdf',
    primary: false,
  },
  {
    id: 'man_acc_2026_11_12',
    nombre: 'Existencias de accesorios DCAM · 12 de noviembre 2026',
    autoridad: 'DCAM',
    fecha: '2026-11-12',
    url: 'inventarios/dcam-accesorios-2026-11-12.pdf',
    fileName: 'dcam-accesorios-2026-11-12.pdf',
    primary: false,
  },
  {
    id: 'man_acc_2026_11_11',
    nombre: 'Existencias de accesorios DCAM · 11 de noviembre 2026',
    autoridad: 'DCAM',
    fecha: '2026-11-11',
    url: 'inventarios/dcam-accesorios-2026-11-11.pdf',
    fileName: 'dcam-accesorios-2026-11-11.pdf',
    primary: false,
  },
  {
    id: 'man_acc_2026_11_10',
    nombre: 'Existencias de accesorios DCAM · 10 de noviembre 2026',
    autoridad: 'DCAM',
    fecha: '2026-11-10',
    url: 'inventarios/dcam-accesorios-2026-11-10.pdf',
    fileName: 'dcam-accesorios-2026-11-10.pdf',
    primary: false,
  },
  {
    id: 'man_acc_2026_11_09',
    nombre: 'Existencias de accesorios DCAM · 9 de noviembre 2026',
    autoridad: 'DCAM',
    fecha: '2026-11-09',
    url: 'inventarios/dcam-accesorios-2026-11-09.pdf',
    fileName: 'dcam-accesorios-2026-11-09.pdf',
    primary: false,
  },
  {
    id: 'man_acc_2026_11_06',
    nombre: 'Existencias de accesorios DCAM · 6 de noviembre 2026',
    autoridad: 'DCAM',
    fecha: '2026-11-06',
    url: 'inventarios/dcam-accesorios-2026-11-06.pdf',
    fileName: 'dcam-accesorios-2026-11-06.pdf',
    primary: false,
  },
  {
    id: 'man_acc_2026_11_05',
    nombre: 'Existencias de accesorios DCAM · 5 de noviembre 2026',
    autoridad: 'DCAM',
    fecha: '2026-11-05',
    url: 'inventarios/dcam-accesorios-2026-11-05.pdf',
    fileName: 'dcam-accesorios-2026-11-05.pdf',
    primary: false,
  },
  {
    id: 'man_acc_2026_11_04',
    nombre: 'Existencias de accesorios DCAM · 4 de noviembre 2026',
    autoridad: 'DCAM',
    fecha: '2026-11-04',
    url: 'inventarios/dcam-accesorios-2026-11-04.pdf',
    fileName: 'dcam-accesorios-2026-11-04.pdf',
    primary: false,
  },
  {
    id: 'man_acc_2026_11_03',
    nombre: 'Existencias de accesorios DCAM · 3 de noviembre 2026',
    autoridad: 'DCAM',
    fecha: '2026-11-03',
    url: 'inventarios/dcam-accesorios-2026-11-03.pdf',
    fileName: 'dcam-accesorios-2026-11-03.pdf',
    primary: false,
  },
  {
    id: 'man_acc_2026_10_30',
    nombre: 'Existencias de accesorios DCAM · 30 de octubre 2026',
    autoridad: 'DCAM',
    fecha: '2026-10-30',
    url: 'inventarios/dcam-accesorios-2026-10-30.pdf',
    fileName: 'dcam-accesorios-2026-10-30.pdf',
    primary: false,
  },
  {
    id: 'man_acc_2026_10_27',
    nombre: 'Existencias de accesorios DCAM · 27 de octubre 2026',
    autoridad: 'DCAM',
    fecha: '2026-10-27',
    url: 'inventarios/dcam-accesorios-2026-10-27.pdf',
    fileName: 'dcam-accesorios-2026-10-27.pdf',
    primary: false,
  },
  {
    id: 'man_acc_2026_10_26',
    nombre: 'Existencias de accesorios DCAM · 26 de octubre 2026',
    autoridad: 'DCAM',
    fecha: '2026-10-26',
    url: 'inventarios/dcam-accesorios-2026-10-26.pdf',
    fileName: 'dcam-accesorios-2026-10-26.pdf',
    primary: false,
  },
  {
    id: 'man_acc_2026_10_23',
    nombre: 'Existencias de accesorios DCAM · 23 de octubre 2026',
    autoridad: 'DCAM',
    fecha: '2026-10-23',
    url: 'inventarios/dcam-accesorios-2026-10-23.pdf',
    fileName: 'dcam-accesorios-2026-10-23.pdf',
    primary: false,
  },
  {
    id: 'man_acc_2026_10_22',
    nombre: 'Existencias de accesorios DCAM · 22 de octubre 2026',
    autoridad: 'DCAM',
    fecha: '2026-10-22',
    url: 'inventarios/dcam-accesorios-2026-10-22.pdf',
    fileName: 'dcam-accesorios-2026-10-22.pdf',
    primary: false,
  },
  {
    id: 'man_acc_2026_10_21',
    nombre: 'Existencias de accesorios DCAM · 21 de octubre 2026',
    autoridad: 'DCAM',
    fecha: '2026-10-21',
    url: 'inventarios/dcam-accesorios-2026-10-21.pdf',
    fileName: 'dcam-accesorios-2026-10-21.pdf',
    primary: false,
  },
  {
    id: 'man_acc_2026_10_20',
    nombre: 'Existencias de accesorios DCAM · 20 de octubre 2026',
    autoridad: 'DCAM',
    fecha: '2026-10-20',
    url: 'inventarios/dcam-accesorios-2026-10-20.pdf',
    fileName: 'dcam-accesorios-2026-10-20.pdf',
    primary: false,
  },
  {
    id: 'man_acc_2026_10_19',
    nombre: 'Existencias de accesorios DCAM · 19 de octubre 2026',
    autoridad: 'DCAM',
    fecha: '2026-10-19',
    url: 'inventarios/dcam-accesorios-2026-10-19.pdf',
    fileName: 'dcam-accesorios-2026-10-19.pdf',
    primary: false,
  },
  {
    id: 'man_acc_2026_10_16',
    nombre: 'Existencias de accesorios DCAM · 16 de octubre 2026',
    autoridad: 'DCAM',
    fecha: '2026-10-16',
    url: 'inventarios/dcam-accesorios-2026-10-16.pdf',
    fileName: 'dcam-accesorios-2026-10-16.pdf',
    primary: false,
  },
  {
    id: 'man_acc_2026_10_15',
    nombre: 'Existencias de accesorios DCAM · 15 de octubre 2026',
    autoridad: 'DCAM',
    fecha: '2026-10-15',
    url: 'inventarios/dcam-accesorios-2026-10-15.pdf',
    fileName: 'dcam-accesorios-2026-10-15.pdf',
    primary: false,
  },
  {
    id: 'man_acc_2026_10_13',
    nombre: 'Existencias de accesorios DCAM · 13 de octubre 2026',
    autoridad: 'DCAM',
    fecha: '2026-10-13',
    url: 'inventarios/dcam-accesorios-2026-10-13.pdf',
    fileName: 'dcam-accesorios-2026-10-13.pdf',
    primary: false,
  },
  {
    id: 'man_acc_2026_10_09',
    nombre: 'Existencias de accesorios DCAM · 9 de octubre 2026',
    autoridad: 'DCAM',
    fecha: '2026-10-09',
    url: 'inventarios/dcam-accesorios-2026-10-09.pdf',
    fileName: 'dcam-accesorios-2026-10-09.pdf',
    primary: false,
  },
  {
    id: 'man_acc_2026_10_07',
    nombre: 'Existencias de accesorios DCAM · 7 de octubre 2026',
    autoridad: 'DCAM',
    fecha: '2026-10-07',
    url: 'inventarios/dcam-accesorios-2026-10-07.pdf',
    fileName: 'dcam-accesorios-2026-10-07.pdf',
    primary: false,
  },
  {
    id: 'man_acc_2026_10_06',
    nombre: 'Existencias de accesorios DCAM · 6 de octubre 2026',
    autoridad: 'DCAM',
    fecha: '2026-10-06',
    url: 'inventarios/dcam-accesorios-2026-10-06.pdf',
    fileName: 'dcam-accesorios-2026-10-06.pdf',
    primary: false,
  },
  {
    id: 'man_acc_2026_10_05',
    nombre: 'Existencias de accesorios DCAM · 5 de octubre 2026',
    autoridad: 'DCAM',
    fecha: '2026-10-05',
    url: 'inventarios/dcam-accesorios-2026-10-05.pdf',
    fileName: 'dcam-accesorios-2026-10-05.pdf',
    primary: false,
  },
  {
    id: 'man_acc_2026_10_02',
    nombre: 'Existencias de accesorios DCAM · 2 de octubre 2026',
    autoridad: 'DCAM',
    fecha: '2026-10-02',
    url: 'inventarios/dcam-accesorios-2026-10-02.pdf',
    fileName: 'dcam-accesorios-2026-10-02.pdf',
    primary: false,
  },
  {
    id: 'man_acc_2026_10_01',
    nombre: 'Existencias de accesorios DCAM · 1 de octubre 2026',
    autoridad: 'DCAM',
    fecha: '2026-10-01',
    url: 'inventarios/dcam-accesorios-2026-10-01.pdf',
    fileName: 'dcam-accesorios-2026-10-01.pdf',
    primary: false,
  },
  {
    id: 'man_acc_2026_09_29',
    nombre: 'Existencias de accesorios DCAM · 29 de septiembre 2026',
    autoridad: 'DCAM',
    fecha: '2026-09-29',
    url: 'inventarios/dcam-accesorios-2026-09-29.pdf',
    fileName: 'dcam-accesorios-2026-09-29.pdf',
    primary: false,
  },
  {
    id: 'man_acc_2026_09_25',
    nombre: 'Existencias de Accesorios.',
    autoridad: 'DCAM',
    fecha: '2026-09-25',
    url: 'inventarios/dcam-accesorios-2026-09-25.pdf',
    fileName: 'dcam-accesorios-2026-09-25.pdf',
    primary: false,
  },
  {
    id: 'man_acc_2026_09_22',
    nombre: 'Existencias de accesorios DCAM · 22 de septiembre 2026',
    autoridad: 'DCAM',
    fecha: '2026-09-22',
    url: 'inventarios/dcam-accesorios-2026-09-22.pdf',
    fileName: 'dcam-accesorios-2026-09-22.pdf',
    primary: false,
  },
  {
    id: 'man_acc_2026_09_18',
    nombre: 'Existencias de accesorios DCAM · 18 de septiembre 2026',
    autoridad: 'DCAM',
    fecha: '2026-09-18',
    url: 'inventarios/dcam-accesorios-2026-09-18.pdf',
    fileName: 'dcam-accesorios-2026-09-18.pdf',
    primary: false,
  },
  {
    id: 'man_acc_2026_09_15',
    nombre: 'Existencias de accesorios DCAM · 15 de septiembre 2026',
    autoridad: 'DCAM',
    fecha: '2026-09-15',
    url: 'inventarios/dcam-accesorios-2026-09-15.pdf',
    fileName: 'dcam-accesorios-2026-09-15.pdf',
    primary: false,
  },
  {
    id: 'man_acc_2026_09_14',
    nombre: 'Existencias de accesorios DCAM · 14 de septiembre 2026',
    autoridad: 'DCAM',
    fecha: '2026-09-14',
    url: 'inventarios/dcam-accesorios-2026-09-14.pdf',
    fileName: 'dcam-accesorios-2026-09-14.pdf',
    primary: false,
  },
  {
    id: 'man_acc_2026_09_11',
    nombre: 'Existencias de accesorios DCAM · 11 de septiembre 2026',
    autoridad: 'DCAM',
    fecha: '2026-09-11',
    url: 'inventarios/dcam-accesorios-2026-09-11.pdf',
    fileName: 'dcam-accesorios-2026-09-11.pdf',
    primary: false,
  },
  {
    id: 'man_acc_2026_07_06',
    nombre: 'Existencias de accesorios DCAM · 6 de julio 2026',
    autoridad: 'DCAM',
    fecha: '2026-07-06',
    url: 'inventarios/dcam-existencias-2026-07-06.pdf',
    fileName: 'dcam-existencias-2026-07-06.pdf',
    primary: false,
  },
  {
    id: 'man_acc_2026_06_18',
    nombre: 'Existencias de accesorios OTCA · 18 de junio 2026',
    autoridad: 'OTCA',
    fecha: '2026-06-18',
    url: 'inventarios/otca-stock-2026-06-18.pdf',
    fileName: 'otca-stock-2026-06-18.pdf',
    primary: false,
  },
  {
    id: 'man_acc_2026_06_16',
    nombre: 'Existencias de accesorios DCAM · 16 de junio 2026',
    autoridad: 'DCAM',
    fecha: '2026-06-16',
    url: 'inventarios/dcam-existencias-2026-06-16.pdf',
    fileName: 'dcam-existencias-2026-06-16.pdf',
    primary: false,
  },
  {
    id: 'man_acc_2025_10_03',
    nombre: 'Existencias de accesorios DCAM · 3 de octubre 2025',
    autoridad: 'DCAM',
    fecha: '2025-10-03',
    url: 'inventarios/dcam-accesorios-2025-10-03.pdf',
    fileName: 'dcam-accesorios-2025-10-03.pdf',
    primary: false,
  },
  {
    id: 'man_acc_2025_09_26',
    nombre: 'Stock OTCA · 26 de septiembre 2025',
    autoridad: 'OTCA',
    fecha: '2025-09-26',
    url: 'inventarios/otca-stock-2025-09-26.pdf',
    fileName: 'otca-stock-2025-09-26.pdf',
    primary: false,
  },
  {
    id: 'man_acc_otca_2026_10_30',
    nombre: 'Existencias de accesorios OTCA · 30 de octubre 2026',
    autoridad: 'OTCA',
    fecha: '2026-10-30',
    url: 'inventarios/otca-stock-2026-10-30.pdf',
    fileName: 'otca-stock-2026-10-30.pdf',
    primary: false,
  },
  {
    id: 'man_acc_otca_2026_11_06',
    nombre: 'Existencias de accesorios OTCA · 6 de noviembre 2026',
    autoridad: 'OTCA',
    fecha: '2026-11-06',
    url: 'inventarios/otca-stock-2026-11-06.pdf',
    fileName: 'otca-stock-2026-11-06.pdf',
    primary: false,
  },
  {
    id: 'man_acc_otca_2026_11_13',
    nombre: 'Existencias de accesorios OTCA · 13 de noviembre 2026',
    autoridad: 'OTCA',
    fecha: '2026-11-13',
    url: 'inventarios/otca-stock-2026-11-13.pdf',
    fileName: 'otca-stock-2026-11-13.pdf',
    primary: false,
  },
  {
    id: 'man_acc_otca_2026_11_20',
    nombre: 'Existencias de accesorios OTCA · 20 de noviembre 2026',
    autoridad: 'OTCA',
    fecha: '2026-11-20',
    url: 'inventarios/otca-stock-2026-11-20.pdf',
    fileName: 'otca-stock-2026-11-20.pdf',
    primary: false,
  },
  {
    id: 'man_acc_otca_2026_11_27',
    nombre: 'Existencias de accesorios OTCA · 27 de noviembre 2026',
    autoridad: 'OTCA',
    fecha: '2026-11-27',
    url: 'inventarios/otca-stock-2026-11-27.pdf',
    fileName: 'otca-stock-2026-11-27.pdf',
    primary: false,
  },
  {
    id: 'man_acc_otca_2026_12_04',
    nombre: 'Existencias de accesorios OTCA · 4 de diciembre 2026',
    autoridad: 'OTCA',
    fecha: '2026-12-04',
    url: 'inventarios/otca-stock-2026-12-04.pdf',
    fileName: 'otca-stock-2026-12-04.pdf',
    primary: false,
  },
  {
    id: 'man_acc_otca_2026_12_11',
    nombre: 'Existencias de accesorios OTCA · 11 de diciembre 2026',
    autoridad: 'OTCA',
    fecha: '2026-12-11',
    url: 'inventarios/otca-stock-2026-12-11.pdf',
    fileName: 'otca-stock-2026-12-11.pdf',
    primary: false,
  },
  {
    id: 'man_acc_otca_2026_12_18',
    nombre: 'Existencias de accesorios OTCA · 18 de diciembre 2026',
    autoridad: 'OTCA',
    fecha: '2026-12-18',
    url: 'inventarios/otca-stock-2026-12-18.pdf',
    fileName: 'otca-stock-2026-12-18.pdf',
    primary: false,
  },
  {
    id: 'man_acc_otca_2026_12_24',
    nombre: 'Existencias de accesorios OTCA · 24 de diciembre 2026',
    autoridad: 'OTCA',
    fecha: '2026-12-24',
    url: 'inventarios/otca-stock-2026-12-24.pdf',
    fileName: 'otca-stock-2026-12-24.pdf',
    primary: false,
  },
  {
    id: 'man_acc_otca_2026_12_31',
    nombre: 'Existencias de accesorios OTCA · 31 de diciembre 2026',
    autoridad: 'OTCA',
    fecha: '2026-12-31',
    url: 'inventarios/otca-stock-2026-12-31.pdf',
    fileName: 'otca-stock-2026-12-31.pdf',
    primary: false,
  },
];

// Autoridad emisora del inventario: DCAM (nacional) u OTCA (Monterrey, catálogo propio)
window.AUTORIDADES = {
  DCAM: { sigla: 'DCAM', nombre: 'Dirección de Comercialización de Armamento y Municiones', color: '#F5C518' },
  OTCA: { sigla: 'OTCA', nombre: 'Organismo de Comercialización de Armamento (Monterrey)', color: '#4FAE5C' },
};
window.manualAutoridad = function (m) {
  if (!m) return null;
  const sig = m.autoridad || (/(^|\b)OTCA\b/i.test(m.nombre || '') ? 'OTCA' : 'DCAM');
  return window.AUTORIDADES[sig] || window.AUTORIDADES.DCAM;
};

// ── Taxonomía de categorías (derivada del inventario DCAM) ───────────────────
window.ACCESORIO_CATEGORIES = {
  categoria: [
    { id: 'cargadores',      label: 'Cargadores',                 icon: '◫' },
    { id: 'opticas',         label: 'Miras y ópticas',            icon: '◎' },
    { id: 'fundas',          label: 'Fundas y pistoleras',        icon: '▭' },
    { id: 'limpieza',        label: 'Limpieza y mantenimiento',   icon: '⌗' },
    { id: 'bipodes',         label: 'Bípodes y monopies',         icon: '⋀' },
    { id: 'estuches',        label: 'Estuches y maletas',         icon: '▣' },
    { id: 'refacciones',     label: 'Refacciones y repuestos',    icon: '◈' },
    { id: 'portacargadores', label: 'Portacargadores y cananas',  icon: '☰' },
    { id: 'empunaduras',     label: 'Empuñaduras y culatas',      icon: '⊓' },
    { id: 'linternas',       label: 'Linternas y láser',          icon: '✸' },
  ],
  disponibilidad: [
    { id: 'dcam',      label: 'Uso civil',           desc: 'Adquisición directa para civiles en DCAM con registro SEDENA.', color: '#2F6B33' },
    { id: 'seguridad', label: 'Policía / Seguridad', desc: 'Restringido a corporaciones de seguridad pública o privada con licencia colectiva.', color: '#7D6108' },
    { id: 'ejercito',  label: 'Exclusivo Ejército',  desc: 'Uso exclusivo de las Fuerzas Armadas de México.', color: '#A3341F' },
  ],
};

// ── Imagen de respaldo por categoría ─────────────────────────────────────────
// El respaldo de todo accesorio sin fotografía propia (la foto va en ACC_FOTO,
// más abajo).
//
// Antes construía aquí un SVG en `data:` URI con fondo #1A1A1A y acentos
// #F5C518: colores del TEMA OSCURO que el sitio abandonó en agosto. Sobre el
// lienzo claro era un rectángulo negro con amarillo, y en el modo oscuro nuevo
// tampoco encajaba porque su negro no es el del tema. Saulo mandó retirar los
// SVG generados el 8-sep-2026.
//
// Ahora devuelve la SILUETA de la categoría, el mismo lenguaje que usan las
// armas: negro sobre alfa, pintado como máscara, así que el color lo pone el
// CSS y sigue al tema. Las categorías sin silueta propia caen en la del
// cargador, que es la más representada (31 de los 36).
// PENDIENTE (8-sep-2026): faltan por generar `silueta-empunadura` y
// `silueta-refaccion`. Se agotó el límite de uso de Codex a mitad del lote, así
// que esas dos categorías van de momento a la silueta más cercana que SÍ existe:
// empuñaduras y fundas a la pistola —son parte de una— y refacciones, limpieza
// y bípodes al cargador. Afecta a 3 accesorios de 36 (1 empuñadura, 2
// refacciones). Cuando se generen, basta añadirlas aquí.
window.accesorioPlaceholder = function (acc) {
  const POR_CATEGORIA = {
    cargadores: 'cargador', portacargadores: 'cargador', estuches: 'cargador',
    opticas: 'optica', linternas: 'optica',
    empunaduras: 'pistola', fundas: 'pistola',
    refacciones: 'cargador', limpieza: 'cargador', bipodes: 'cargador',
  };
  const s = (acc && POR_CATEGORIA[acc.categoria]) || 'cargador';
  return 'imagenes/silueta-' + s + '.webp';
};

// ¿Este accesorio tiene fotografía propia? Misma señal que en las armas: si el
// `src` apunta a una silueta, no es una foto suya. Reconoce también el `data:`
// del placeholder anterior, porque D1 puede servir registros ya sembrados.
window.accesorioSinFoto = function (acc) {
  if (!acc || !acc.img) return true;
  const img = String(acc.img);
  return img.slice(0, 5) === 'data:' || img.indexOf('/silueta-') >= 0;
};

const _accPriceLvl = (p) => p < 2000 ? 1 : p < 8000 ? 2 : p < 25000 ? 3 : p < 60000 ? 4 : 5;
const _accFmt = (n) => `$${Number(n).toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} MXN`;

// Builder: amx(id, nombre, marca, pais, categoria, avail, precioActualMXN, dcamRef,
//              compatibilidad[], specs[[k,v]], descripcion)
const amx = (id, nombre, marca, pais, categoria, avail, precio, dcamRef, compatibilidad, specs, descripcion) => ({
  id, nombre, marca, pais, categoria, avail,
  compatibilidad: compatibilidad || [],
  specs: specs || [],
  descripcion: descripcion || '',
  priceExact: _accFmt(precio),
  priceLvl: _accPriceLvl(precio),
  dcamRef: dcamRef || '',
  priceManualId: 'man_acc_2025_10_03',
  img: '',
});

// ── CATÁLOGO DE ACCESORIOS (muestra realista · estructura definitiva) ────────
window.ACCESORIOS = [
  // ── cargadores ──
  amx(101, 'Cargador .22 LR · Nordic Components', 'Nordic Components', 'EUA', 'cargadores', 'dcam', 590.63,
    'CARGADOR 22 LR NORDIC COMPONENTS',
    [],
    [['Calibre', '.22 LR'], ['Tipo', 'Fuego anular']],
    'Cargador de repuesto para rifle de fuego anular .22 LR, el calibre de iniciación y entrenamiento más común.'),
  amx(102, 'Cargador .22 LR · Mossberg', 'Mossberg', 'EUA', 'cargadores', 'dcam', 295.32,
    'CARGADOR CAL.22 LR MOSSBERG',
    ['Mossberg 702 Plinkster (cód. 95702)'],
    [['Calibre', '.22 LR'], ['Marca', 'Mossberg']],
    'Cargador de fábrica para rifle Mossberg en .22 LR. Económico y de adquisición civil directa en la DCAM.'),
  amx(103, 'Cargador 5.56x45 · CZ 805', 'Česká Zbrojovka', 'Rep. Checa', 'cargadores', 'ejercito', 123.05,
    'CARG. P/RIFLE 5.56X45 CESKA CZ805',
    ['CZ 805 BREN A1/A2'],
    [['Calibre', '5.56x45 OTAN'], ['Plataforma', 'CZ 805 Bren']],
    'Cargador para fusil CZ 805 Bren en 5.56. Uso exclusivo de las Fuerzas Armadas.'),
  amx(104, 'Cargador · Benelli MR1 (5 cart.)', 'Benelli', 'Italia', 'cargadores', 'seguridad', 1304.78,
    'CARG. P/RIFLE BENELLI MR1 CAP 5 CART',
    [],
    [['Capacidad', '5 cartuchos'], ['Plataforma', 'Benelli MR1']],
    'Cargador de 5 cartuchos para el rifle semiautomático Benelli MR1.'),
  amx(105, 'Cargador .380 ACP · Grand Power', 'Grand Power', 'Eslovaquia', 'cargadores', 'dcam', 320.50,
    'CARGADOR P/PIST. 0.380 GRAND POWER',
    ['Grand Power CP380'],
    [['Calibre', '.380 ACP'], ['Marca', 'Grand Power']],
    'Cargador para pistola Grand Power en .380 ACP, calibre de libre adquisición civil para defensa de domicilio.'),
  amx(106, 'Cargador · IWI Jericho', 'IWI', 'Israel', 'cargadores', 'ejercito', 492.19,
    'CARGADOR PPISTOLA IWI M JERICHO II',
    [],
    [['Plataforma', 'IWI Jericho']],
    'Cargador de repuesto para pistola IWI Jericho en 9mm.'),
  amx(107, 'Cargador 9mm · IWI Masada', 'IWI', 'Israel', 'cargadores', 'ejercito', 492.19,
    'CARGADOR PPISTOLA IWI M MASADA 9mm',
    [],
    [['Calibre', '9mm Parabellum'], ['Plataforma', 'IWI Masada']],
    'Cargador para pistola IWI Masada en 9mm.'),
  amx(108, 'Cargador 9mm · Springfield XD-M', 'Springfield Armory', 'EUA', 'cargadores', 'ejercito', 492.19,
    'CARGADOR SPRINGFIELD CAL. 9 mm XD-M',
    [],
    [['Calibre', '9mm Parabellum'], ['Plataforma', 'XD-M']],
    'Cargador de fábrica para pistola Springfield XD-M en 9mm.'),
  amx(109, 'Cargador 9mm · Springfield', 'Springfield Armory', 'EUA', 'cargadores', 'ejercito', 661.68,
    'CARGADOR SPRINGFIELD CAL. 9 mm',
    [],
    [['Calibre', '9mm Parabellum'], ['Marca', 'Springfield']],
    'Cargador para pistola Springfield en 9mm.'),
  amx(110, 'Cargador 9mm · SIG Sauer P320 (17)', 'SIG Sauer', 'EUA', 'cargadores', 'ejercito', 558.31,
    'CARGADOR CAL.9 mm SIG SAUER P320 17',
    [],
    [['Calibre', '9mm Parabellum'], ['Capacidad', '17 cartuchos'], ['Plataforma', 'P320']],
    'Cargador de 17 cartuchos para pistola SIG Sauer P320 en 9mm.'),
  amx(111, 'Cargador .22 LR · Tippmann (25)', 'Tippmann Arms', 'EUA', 'cargadores', 'dcam', 935.17,
    'CARGADOR TIPPMANN 0.22" L.R. 25 CART.',
    [],
    [['Calibre', '.22 LR'], ['Capacidad', '25 cartuchos']],
    'Cargador de alta capacidad (25 cartuchos) para carabina Tippmann en .22 LR.'),
  amx(112, 'Cargador .380 ACP · Browning 1911', 'Browning', 'Bélgica', 'cargadores', 'dcam', 615.24,
    'CARGADOR P/PIST. 380 BROWNING 1911-',
    [],
    [['Calibre', '.380 ACP'], ['Plataforma', '1911-380']],
    'Cargador para la pistola Browning 1911 en versión .380 ACP.'),
  amx(113, 'Cargador .380 ACP · Česká CZ', 'Česká Zbrojovka', 'Rep. Checa', 'cargadores', 'dcam', 488.85,
    'CARGADOR CAL..380,CESKA  MOD.CZ',
    [],
    [['Calibre', '.380 ACP'], ['Marca', 'Česká Zbrojovka']],
    'Cargador para pistola CZ en .380 ACP.'),
  amx(114, 'Cargador 9mm · AMSAC', 'AMSAC', 'México', 'cargadores', 'ejercito', 368.86,
    'CARGADOR P/PISTOLA 9 MM, AMSAC',
    [],
    [['Calibre', '9mm Parabellum'], ['Origen', 'México']],
    'Cargador para pistola en 9mm, fabricación nacional (AMSAC).'),
  amx(115, 'Cargador 5.56 · polímero', '—', '', 'cargadores', 'ejercito', 546.20,
    'CARGADOR P/FUSIL 5.56 POLIMERO',
    [],
    [['Calibre', '5.56x45'], ['Material', 'Polímero']],
    'Cargador de polímero para fusil en 5.56. Uso exclusivo de las Fuerzas Armadas.'),
  amx(116, 'Sistema C-MAG · HK G36', 'Beta Company', 'EUA', 'cargadores', 'ejercito', 8367.29,
    'SISTEMA C-MAG P/HK G36 MOD. MHGP06',
    ['HK G36'],
    [['Tipo', 'Tambor (C-MAG)'], ['Plataforma', 'HK G36'], ['Calibre', '5.56x45']],
    'Cargador de tambor C-MAG para fusil HK G36. Uso exclusivo de las Fuerzas Armadas.'),
  amx(117, 'Sistema C-MAG · Colt AR15 / M4 / M16', 'Beta Company', 'EUA', 'cargadores', 'ejercito', 6152.42,
    'SISTEMA C-MAG P/COLT AR15/M4M16',
    [],
    [['Tipo', 'Tambor (C-MAG)'], ['Plataforma', 'AR-15 / M4 / M16'], ['Calibre', '5.56x45']],
    'Cargador de tambor C-MAG para plataformas AR-15/M4/M16. Uso exclusivo de las Fuerzas Armadas.'),
  // ── opticas ──
  amx(201, 'Mira réflex · Meprolight MEPRO MOR', 'Meprolight', 'Israel', 'opticas', 'seguridad', 25840.17,
    'MIRA REFLEX MEPROLIGHT MEPRO MOR',
    ['Riel Picatinny'],
    [['Tipo', 'Réflex multi-retícula'], ['Modelo', 'MEPRO MOR'], ['Montura', 'Picatinny']],
    'Mira réflex táctica Meprolight MEPRO MOR con retícula tritio/fibra/punto rojo. Restringida a corporaciones de seguridad.'),
  amx(202, 'Mira réflex · Meprolight MEPRO GLS', 'Meprolight', 'Israel', 'opticas', 'seguridad', 21902.62,
    'MIRA REFLEX MEPROLIGHT MEPRO GLS',
    ['Lanzagranadas'],
    [['Tipo', 'Réflex punto rojo'], ['Modelo', 'MEPRO GLS']],
    'Mira réflex de punto rojo Meprolight MEPRO GLS para adquisición rápida de blanco.'),
  // ── empunaduras ──
  amx(301, 'Culata TSK · Beretta DT11', 'TSK', 'Italia', 'empunaduras', 'dcam', 5723.24,
    'CULATA TSK PARA DT11 CODIGO E02352',
    [],
    [['Tipo', 'Culata de competencia'], ['Plataforma', 'Beretta DT11'], ['Código', 'E02352']],
    'Culata de competencia TSK para escopeta Beretta DT11 de tiro deportivo (plato).'),
  // ── refacciones ──
  amx(401, 'Cañón · escopeta de bomba Mod. 500', 'Mossberg', 'EUA', 'refacciones', 'dcam', 4478.96,
    'CAÑON ESCOPETA BOMBA MOD500',
    ['Mossberg 500'],
    [['Tipo', 'Cañón de repuesto'], ['Plataforma', 'Mossberg 500'], ['Calibre', '12']],
    'Cañón de repuesto para escopeta de acción de bomba Mossberg 500, calibre 12.'),
  amx(402, 'Clips luna · revólver Rhino .38', 'Chiappa', 'Italia', 'refacciones', 'dcam', 715.40,
    'CLIPS P/REVOLVER RHINO 0.38" CHIAPPA',
    ['Chiappa Rhino .38 Special'],
    [['Tipo', 'Moon clips'], ['Calibre', '.38'], ['Plataforma', 'Chiappa Rhino']],
    'Juego de moon clips para recarga rápida del revólver Chiappa Rhino en .38.'),

  // ── OTCA (Monterrey · 26-sep) ──
  { ...amx(118, 'Cargador .380 ACP · Taurus TH380', 'Taurus', 'Brasil', 'cargadores', 'dcam', 521.02,
    'CARGADOR CALIBRE 0.380" MARCA TAURUS PARA PISTOLA MODELO TH380', [], [['Calibre', '.380 ACP'], ['Plataforma', 'Taurus TH380']],
    'Cargador para pistola Taurus TH380 en .380 ACP. Inventario OTCA (Monterrey).'), priceManualId: 'man_acc_2025_09_26' },
  { ...amx(119, 'Cargador .22 LR · CZ P-09', 'Česká Zbrojovka', 'Rep. Checa', 'cargadores', 'dcam', 206.72,
    'CARGADOR P/ PISTOLA CAL. 0.22" L.R. MARCA CESKA ZBROJOVKA MOD. CZ P-09', ['CZ P-09 en .22 LR (kit Kadet)'], [['Calibre', '.22 LR'], ['Plataforma', 'CZ P-09 Kadet']],
    'Cargador para pistola CZ P-09 en conversión .22 LR. Inventario OTCA (Monterrey).'), priceManualId: 'man_acc_2025_09_26' },

  // ── NUEVOS (DCAM · 16-jun-2026) ──
  amx(120, 'Cargador 9mm · Glock 17 (17 cart.)', 'Glock', 'Austria', 'cargadores', 'ejercito', 461.48,
    'CARG. PIST. 9MM GLOCK MOD. 17', [], [['Calibre', '9mm Parabellum'], ['Plataforma', 'Glock 17']],
    'Cargador de fábrica para pistola Glock 17 en 9mm.'),
  amx(121, 'Cargador 9mm · Glock 19 (17 cart.)', 'Glock', 'Austria', 'cargadores', 'ejercito', 461.48,
    'CARG. PIST. 9MM GLOCK MOD. 19', [], [['Calibre', '9mm Parabellum'], ['Plataforma', 'Glock 19']],
    'Cargador de fábrica para pistola Glock 19 en 9mm.'),
  amx(122, 'Cargador .40 S&W · Glock 22 (16 cart.)', 'Glock', 'Austria', 'cargadores', 'dcam', 461.48,
    'CARG. PIST. CAL. 40 GLOCK MOD. 22', [], [['Calibre', '.40 S&W'], ['Plataforma', 'Glock 22']],
    'Cargador de fábrica para pistola Glock 22 en .40 S&W.'),
  amx(123, 'Cargador 9mm · Beretta 92FS (15 cart.)', 'Beretta', 'Italia', 'cargadores', 'ejercito', 570.95,
    'CARGADOR BERETTA 92FS CAL. 9MM 15 CART', [], [['Calibre', '9mm Parabellum'], ['Plataforma', 'Beretta 92FS']],
    'Cargador de 15 cartuchos para pistola Beretta 92FS en 9mm.'),
  amx(124, 'Cargador .22 LR · Beretta 92FS (10 cart.)', 'Beretta', 'Italia', 'cargadores', 'dcam', 530.73,
    'CARG. P/PISTOLA BERETTA 22LR 92FS', [], [['Calibre', '.22 LR'], ['Plataforma', 'Beretta 92FS .22']],
    'Cargador para pistola Beretta 92FS en versión .22 LR (entrenamiento).'),
  amx(125, 'Cargador .22 LR · Browning 1911-22', 'Browning', 'Bélgica', 'cargadores', 'dcam', 615.24,
    'CARG. SEMIA. CAL. .22 L.R. BROWNING 1911-22', [], [['Calibre', '.22 LR'], ['Plataforma', 'Browning 1911-22']],
    'Cargador para pistola Browning 1911 en versión .22 LR.'),
  amx(126, 'Cargador 12 GA · Optimum OPT VM G2 (10 cart.)', 'Optimum Arms', 'Turquía', 'cargadores', 'dcam', 964.70,
    'CARGADOR 10 CARTS CAL. 12 GA OPT VM G2', [], [['Calibre', '12 GA'], ['Capacidad', '10 cartuchos'], ['Plataforma', 'OPT VM G2']],
    'Cargador de 10 cartuchos para escopeta Optimum Arms OPT VM G2 en calibre 12.'),
  amx(127, 'Cargador 20 GA · Optimum OPT VM G2 (10 cart.)', 'Optimum Arms', 'Turquía', 'cargadores', 'dcam', 964.70,
    'CARGADOR 10 CARTS CAL. 20 GA OPT VM G2', [], [['Calibre', '20 GA'], ['Capacidad', '10 cartuchos'], ['Plataforma', 'OPT VM G2']],
    'Cargador de 10 cartuchos para escopeta Optimum Arms OPT VM G2 en calibre 20.'),

  { ...amx(128, "Cargador 9mm · Beretta PX4 (20 cart.)", "Beretta", "Italia", 'cargadores', "ejercito", 619.95,
    "CARGADOR PARA PISTOLA MARCA BERETTA MODELO PX4 CAL. 9x19MM CON CAPACIDAD DE 20 CARTUCHOS", [], [["Calibre","9mm Parabellum"],["Capacidad","20 cartuchos"],["Plataforma","Beretta PX4"]],
    "Cargador de 20 cartuchos para pistola Beretta PX4 Storm en 9mm. Existencia y precio del inventario OTCA 18-jun-2026."), priceManualId: 'man_acc_2026_06_18' },
  { ...amx(129, "Cargador .380 ACP · Taurus PT58 (19 cart.)", "Taurus", "Brasil", 'cargadores', "dcam", 521.02,
    "CARGADOR CALIBRE 0.380\", MARCA TAURUS, PARA PISTOLA MODELO PT 58 HC PLUS, CON CAPACIDAD DE 19 CARTUCHOS", [], [["Calibre",".380 ACP"],["Capacidad","19 cartuchos"],["Plataforma","Taurus PT58 HC Plus"]],
    "Cargador de 19 cartuchos para pistola Taurus PT58 HC Plus en .380 ACP. Existencia y precio del inventario OTCA 18-jun-2026."), priceManualId: 'man_acc_2026_06_18' },
  { ...amx(130, "Cargador .22 LR · Browning Buck Mark (10 cart.)", "Browning", "Bélgica", 'cargadores', "dcam", 615.24,
    "CARGADOR PARA PISTOLA SEMIAUTOMÁTICA CALIBRE 0.22\" L.R., MARCA BROWNING, MODELO BUCKMARK, DE 10 CARTUCHOS DE CAPACIDAD", [], [["Calibre",".22 LR"],["Capacidad","10 cartuchos"],["Plataforma","Browning Buck Mark"]],
    "Cargador de 10 cartuchos para pistola Browning Buck Mark en .22 LR. Existencia y precio del inventario OTCA 18-jun-2026."), priceManualId: 'man_acc_2026_06_18' },
  { ...amx(131, "Cargador .22 LR · CZ 457/512 (10 cart.)", "Ceska Zbrojovka", "Rep. Checa", 'cargadores', "dcam", 1107.44,
    "CARGADOR CALIBRE 22 LR, CON CAPACIDAD DE 10 CARTUCHOS PARA RIFLE MODELO CZ 457/512, MARCA CESKA ZBROJOVKA A.S.", [], [["Calibre",".22 LR"],["Capacidad","10 cartuchos"],["Plataforma","CZ 457 / CZ 512"]],
    "Cargador de 10 cartuchos para rifles Ceska Zbrojovka CZ 457 / CZ 512 en .22 LR. Existencia y precio del inventario OTCA 18-jun-2026."), priceManualId: 'man_acc_2026_06_18' },

  // ── NUEVOS (DCAM · 11-sep-2026) ──
  { ...amx(132, "Cargador .380 ACP · Tanfoglio FT-9-FS (18 cart.)", "Tanfoglio", "Italia", 'cargadores', "dcam", 2.56,
    "CARGADOR 0.380\" TANFOGLIO FT-9-FS CAR SP", ["Tanfoglio FT-9-FS Carry y Sport"], [["Calibre", ".380 ACP"], ["Capacidad", "18 cartuchos"], ["Plataforma", "Tanfoglio FT-9-FS"]],
    "Cargador de 18 cartuchos para pistola Tanfoglio FT-9-FS en versiones Full Size y Carry, calibre .380 ACP."), priceManualId: 'man_acc_2026_09_11' },
  { ...amx(133, "Cargador 5.56x45 · IWI Galil ACE 21/22 (35 cart.)", "IWI", "Israel", 'cargadores', "ejercito", 664.46,
    "CARGADOR P/FUSIL 5.56 P/ACE 21 y ACE 22", ["IWI Galil ACE 21", "IWI Galil ACE 22"], [["Calibre", "5.56x45 OTAN"], ["Capacidad", "35 cartuchos"], ["Plataforma", "Galil ACE 21 / ACE 22"]],
    "Cargador de 35 cartuchos para los fusiles IWI Galil ACE 21 y ACE 22 en 5.56x45. Uso exclusivo de las Fuerzas Armadas."), priceManualId: 'man_acc_2026_09_11' },

  // ── Separado en la revisión del 13-sep-2026: el registro OTCA 26-sep de la 113 era
  //    el cargador de la CZ P-07; la 113 sigue el de la CZ Shadow 2 (DCAM) ──
  { ...amx(134, "Cargador .380 ACP · CZ P-07 (15 cart.)", "Česká Zbrojovka", "Rep. Checa", 'cargadores', "dcam", 666.10,
    "CARGADOR PARA PISTOLA CAL. 0.380\" MARCA CESKA ZBROJOVKA MOD. CZ P-07, CAP. 15 CARTS.", [], [["Calibre", ".380 ACP"], ["Capacidad", "15 cartuchos"], ["Plataforma", "CZ P-07"]],
    "Cargador de 15 cartuchos para pistola Česká Zbrojovka CZ P-07 en .380 ACP. Existencia y precio del inventario OTCA 26-sep-2025 (Monterrey)."), priceManualId: 'man_acc_2025_09_26' },
  // ── ALTA del inventario DCAM 18-sep-2026 ──
  { ...amx(135, "Cargador .22 LR · CZ P-07 Kadet (10 cart.)", "Česká Zbrojovka", "Rep. Checa", 'cargadores', "dcam", 535.91,
    "CARGADOR CALIBRE .22 LR, MARCA CESKA ZBROJOVKA PARA PISTOLA MODELO CZ P-07 KADET, CON CAPACIDAD DE 10 CARTUCHOS.", [], [["Calibre", ".22 LR"], ["Capacidad", "10 cartuchos"], ["Plataforma", "CZ P-07 Kadet"]],
    "Cargador de 10 cartuchos para el kit de conversión .22 LR de la pistola Česká Zbrojovka CZ P-07 Kadet. Existencia y precio del inventario DCAM (18-sep-2026)."), priceManualId: 'man_acc_2026_09_18' },
  // ── ALTA del inventario DCAM 05-nov-2026 (Saulo: va en Cargadores, tramo «Rifles · 40 mm») ──
  amx(136, "Lanzagranadas 40 mm · Colt M203", "Colt", "EUA", 'cargadores', "ejercito", 4051.70,
    "LANZA GRANADAS CAL.40 mm COLT MOD M203", ["Carabina M4", "Rifle M15"], [["Calibre", "40 mm"], ["Plataforma", "M4 / M15"], ["Código", "RO810"]],
    "Lanzagranadas de 40 mm de un solo tiro que se monta bajo el cañón de la carabina M4 o el rifle M15. La DCAM lo publica en su inventario de accesorios. Uso exclusivo de las Fuerzas Armadas."),
  { ...amx(137, "Cargador 9mm · CZ P-10 C (15 cart.)", "Česká Zbrojovka", "Rep. Checa", 'cargadores', "ejercito", 749.80,
    "CARGADOR MARCA CZ, METÁLICO, CON CAPACIDAD DE 15 CARTUCHOS CALIBRE 9 X 19 MM, PARA PISTOLAS CZ P10C", [], [["Calibre", "9mm Parabellum"], ["Capacidad", "15 cartuchos"], ["Material", "Metálico"], ["Plataforma", "CZ P-10 C"]],
    "Cargador metálico de 15 cartuchos para pistola Česká Zbrojovka CZ P-10 C en 9mm. Existencia y precio del inventario DCAM (30-dic-2026)."), priceManualId: 'man_acc_2026_12_30' },
  { ...amx(138, "Cargador 9mm · CZ Scorpion EVO 3 (30 cart.)", "Česká Zbrojovka", "Rep. Checa", 'cargadores', "ejercito", 634.44,
    "CARGADOR MARCA CZ, DE POLÍMERO DE ALTA RESISTENCIA, CON CAPACIDAD DE 30 CARTUCHOS CALIBRE 9 X 19 MM, PARA SUBAMETRALLADORA CZ SCORPION EVO3 A1/S1/S2.", [], [["Calibre", "9mm Parabellum"], ["Capacidad", "30 cartuchos"], ["Material", "Polímero"], ["Plataforma", "CZ Scorpion EVO 3 A1 / S1 / S2"]],
    "Cargador de polímero de 30 cartuchos para la subametralladora Česká Zbrojovka CZ Scorpion EVO 3 (A1, S1 y S2) en 9mm. Existencia y precio del inventario DCAM (30-dic-2026)."), priceManualId: 'man_acc_2026_12_30' },
  { ...amx(139, "Cargador 9mm · CZ P-09 F Nocturne (19 cart.)", "Česká Zbrojovka", "Rep. Checa", 'cargadores', "ejercito", 749.80,
    "CARGADOR MARCA CZ, METÁLICO, CON CAPACIDAD DE 19 CARTUCHOS CALIBRE 9 X 19 MM, PARA PISTOLAS CZ P09 F NOCTURNE", [], [["Calibre", "9mm Parabellum"], ["Capacidad", "19 cartuchos"], ["Material", "Metálico"], ["Plataforma", "CZ P-09 F Nocturne"]],
    "Cargador metálico de 19 cartuchos para pistola Česká Zbrojovka CZ P-09 F Nocturne en 9mm. Existencia y precio del inventario DCAM (30-dic-2026)."), priceManualId: 'man_acc_2026_12_30' },
  { ...amx(140, "Cargador 9mm · CZ P-09 C Nocturne (15 cart.)", "Česká Zbrojovka", "Rep. Checa", 'cargadores', "ejercito", 749.80,
    "CARGADOR MARCA CZ, METÁLICO, CON CAPACIDAD DE 15 CARTUCHOS CALIBRE 9 X 19 MM, PARA PISTOLAS CZ P09 C NOCTURNE", [], [["Calibre", "9mm Parabellum"], ["Capacidad", "15 cartuchos"], ["Material", "Metálico"], ["Plataforma", "CZ P-09 C Nocturne"]],
    "Cargador metálico de 15 cartuchos para pistola Česká Zbrojovka CZ P-09 C Nocturne en 9mm. Existencia y precio del inventario DCAM (30-dic-2026)."), priceManualId: 'man_acc_2026_12_30' },
  { ...amx(141, "Cargador .22 LR · SIG Sauer P322 (20 cart.)", "SIG Sauer", "EUA", 'cargadores', "dcam", 719.57,
    "CARGADOR PARA PISTOLA MARCA SIG SAUER, MODELO P322, CALIBRE .22” LR, CON CAPACIDAD DE 20 CARTUCHOS, COLOR NEGRO.", [], [["Calibre", ".22 LR"], ["Capacidad", "20 cartuchos"], ["Color", "Negro"], ["Plataforma", "SIG Sauer P322"]],
    "Cargador de 20 cartuchos para pistola SIG Sauer P322 en .22 LR. Existencia y precio del inventario DCAM (30-dic-2026)."), priceManualId: 'man_acc_2026_12_30' },
  { ...amx(142, "Cargador .22 LR · SIG Sauer P322 (25 cart.)", "SIG Sauer", "EUA", 'cargadores', "dcam", 719.57,
    "CARGADOR PARA PISTOLAS SIG SAUER, MODELO P322, CALIBRE .22 LR CON CAPACIDAD DE 25 CARTUCHOS, COLOR NEGRO", [], [["Calibre", ".22 LR"], ["Capacidad", "25 cartuchos"], ["Color", "Negro"], ["Plataforma", "SIG Sauer P322"]],
    "Cargador extendido de 25 cartuchos para pistola SIG Sauer P322 en .22 LR. Existencia y precio del inventario DCAM (30-dic-2026)."), priceManualId: 'man_acc_2026_12_30' },
];

// ── COMPATIBILIDAD ACCESORIO ↔ ARMA (14-sep-2026) ────────────────────────────
// Antes iba por tipo+calibre y salían cosas falsas (el cargador de la IWI Masada
// «compatible» con 36 pistolas 9 mm). Ahora hay dos clases:
//  · ESPECÍFICO (cargador, cañón, culata, refacción) → `armas: [ids de ficha]`,
//    sacada de la descripción del PDF DCAM/OTCA y verificada con el fabricante
//    (fuentes en el PR). Lista vacía = no se muestra ninguna: mejor nada que algo
//    falso. El calibre NO cuenta para estos.
//  · UNIVERSAL (óptica de riel) → `tipos` (y `calibres` si aplica); con `riel: true`
//    solo sale en las fichas marcadas `riel` en data.js (verificado con el fabricante).
// Sin entrada tampoco se muestra nada. «Compatible con» (`compatibilidad`) sale de
// los nombres de las fichas de la lista; sin fichas, de la plataforma que nombra el PDF. Al dar de alta un accesorio o una arma,
// actualiza estas listas (skill conciliar-inventario, «Decisiones de producto»);
// auditar.js falla si una lista apunta a un id de arma que no existe.
const ACC_COMPAT = {
  101: { armas: [] },                  // Nordic Components 25: para uppers .22 de AR-15 (NC-22); no hay ficha
  102: { armas: [] },                  // Mossberg 95702: 702/802 Plinkster; no hay ficha
  103: { armas: [] },                  // CZ 805 BREN A1/A2: propio del 805; la BREN 2 usa STANAG
  104: { armas: [143, 231] },          // Benelli MR1 5 cart.: la MR1 trae cargador de 5 (benelli.it/en/arma/mr1), también la 16" (#161)
  105: { armas: [] },                  // Grand Power CP380 (sin capacidad en el PDF): no confirmado en la LP380
  106: { armas: [38, 39] },            // IWI Jericho PL/PSL/II/II M; F-9 según IWI (Saulo, 14-sep)
  107: { armas: [37] },                // IWI Masada
  108: { armas: [36] },                // Springfield XD-M Elite 19+3
  109: { armas: [125] },               // Springfield Echelon 17+3
  110: { armas: [41, 42, 43, 44] },    // SIG P320 Full Size 17
  111: { armas: [80, 81, 82] },        // Tippmann Arms M4-22, 25 cart.
  112: { armas: [14] },                // Browning 1911-380
  113: { armas: [10] },                // CZ Shadow 2 .380
  114: { armas: [] },                  // AMSAC KTGP17: el PDF no dice para qué pistola
  115: { armas: [] },                  // 5.56 polímero A.R.&T.: el PDF no dice para qué fusil
  116: { armas: [] },                  // C-MAG HK G36: no hay ficha
  117: { armas: [69, 70, 71, 72, 73, 150] }, // C-MAG AR-15/M4/M16
  118: { armas: [1] },                 // Taurus TH380
  119: { armas: [] },                  // CZ P-09 Kadet .22: ni la P-09 9 mm (sin adaptador) ni la P-07 Kadet
  120: { armas: [132, 40, 124] },      // Glock 17+2 (19 cart.): G17, G19, G19X
  121: { armas: [40] },                // Glock 19+2 (17 cart.): G19
  122: { armas: [47, 131] },           // Glock 22+1 (16 cart.): G22, G27
  123: { armas: [135, 130] },          // Beretta 92FS 15 cart.: 92FS, 92A1
  124: { armas: [] },                  // Beretta 92 FS .22 LR: Beretta tiene dos cargadores .22 no intercambiables; no se arriesga (Saulo, 14-sep)
  125: { armas: [16] },                // Browning 1911-22
  126: { armas: [167] },               // Optimum Arms OPT VM G2 cal. 12
  127: { armas: [232] },               // OPT VM G2 cal. 20 (alta #161; 5+1/10+1 en optimumarms.com.tr)
  128: { armas: [45] },                // Beretta PX4 9 mm, 20 cart.
  129: { armas: [2] },                 // Taurus PT 58 HC Plus
  130: { armas: [17] },                // Browning Buck Mark
  131: { armas: [57, 227, 228, 229, 235, 236, 237, 238, 239, 240, 241, 242, 243] }, // CZ 457/455/512 .22 LR: CZ-USA SKU 12004 sirve a toda la serie 457 en .22 LR (#161); la MDT Chassis usa los cargadores de fábrica según MDT (#180)
  132: { armas: [] },                  // Tanfoglio FT-9-FS: no hay ficha
  133: { armas: [] },                  // Galil ACE 21/22: la ACE 21N del catálogo usa STANAG
  134: { armas: [8] },                 // CZ P-07 .380
  135: { armas: [217] },               // CZ P-07 Kadet .22 LR
  136: { armas: [] },                  // Colt M203: para M4 / M15; no hay ficha
  137: { armas: [29, 32] },            // CZ P-10 C y P-07 9mm: CZ-USA SKU 11420 «MAG CZ P-10 C REVERSE AND P-07 9MM 15RD»
  138: { armas: [113] },
  139: { armas: [233] },
  140: { armas: [285] },
  141: { armas: [18] },
  142: { armas: [18] },
  201: { tipos: ['carabina','rifle','escopeta'], riel: true }, // MEPRO MOR: óptica de riel Picatinny, solo armas con `riel` (data.js)
  202: { armas: [] },                  // MEPRO GLS: mira de lanzagranadas 40 mm; no hay ficha
  301: { armas: [100, 223] },          // Culata TSK para DT11/DT10
  401: { armas: [] },                  // Cañón Mossberg 500: no hay ficha
  402: { armas: [] },                  // Clips Chiappa Rhino: no hay ficha
};
window.ACCESORIOS.forEach(a => {
  a.compat = ACC_COMPAT[a.id] || {};
  const nombres = (a.compat.armas || []).map(id => (window.DB.find(x => x.id === id) || {}).nombre).filter(Boolean);
  if (nombres.length) a.compatibilidad = nombres;
});

// ── Nombre de letrero (15-sep-2026) ──────────────────────────────────────────
// Lo que va rotulado en el letrero de su puesto en la vitrina de /accesorios: la
// plataforma a la que sirve, con marca si cabe, y el calibre solo para
// desempatar. Máximo 2 renglones a 360 px. Lista propuesta a Saulo; el nombre
// completo sigue en la ficha y en el aria-label del puesto. auditar.js exige uno
// por accesorio y sin repetir: al dar de alta un accesorio, añádelo aquí.
const ACC_CORTO = {
  101: 'Nordic .22 LR',        102: 'Mossberg 702',        103: 'CZ 805 Bren',
  104: 'Benelli MR1',          105: 'Grand Power CP380',   106: 'IWI Jericho',
  107: 'IWI Masada',           108: 'Springfield XD-M',    109: 'Springfield Echelon',
  110: 'SIG P320',             111: 'Tippmann M4-22',      112: 'Browning 1911-380',
  113: 'CZ Shadow 2',          114: 'AMSAC 9mm',           115: '5.56 polímero',
  116: 'C-MAG G36',            117: 'C-MAG AR-15',         118: 'Taurus TH380',
  119: 'CZ P-09 .22',          120: 'Glock 17',            121: 'Glock 19',
  122: 'Glock 22',             123: 'Beretta 92FS',        124: 'Beretta 92FS .22',
  125: 'Browning 1911-22',     126: 'OPT VM G2 12 GA',     127: 'OPT VM G2 20 GA',
  128: 'Beretta PX4',          129: 'Taurus PT58',         130: 'Browning Buck Mark',
  131: 'CZ 457',               132: 'Tanfoglio FT-9',      133: 'IWI Galil ACE',
  134: 'CZ P-07',              135: 'CZ P-07 Kadet',        136: 'Colt M203',
  137: 'CZ P-10 C',            138: 'CZ Scorpion EVO 3',   139: 'CZ P-09 F Nocturne',
  140: 'CZ P-09 C Nocturne',   141: 'SIG P322 · 20',       142: 'SIG P322 · 25',
  201: 'Mepro MOR',            202: 'Mepro GLS',
  301: 'Culata DT11',
  401: 'Mossberg 500',         402: 'Clips Rhino .38',
};
window.ACCESORIOS.forEach(a => { a.corto = ACC_CORTO[a.id] || ''; });

// ── Tramos de los cargadores (16-sep-2026) ───────────────────────────────────
// Saulo: «los cargadores deben tener sub-separaciones ya que son muchos… agrupado
// todo por tipo de arma + calibre». La vitrina parte la sección en tramos con su
// cinta Dymo chica (docs/DESIGN.md §5.7). Tipos: Pistolas, Rifles (los fusiles van
// aquí) y Escopetas; .223 Rem y 5.56 van separados, como dicen los inventarios.
// Los dos que no traen calibre en el dato:
//   106 IWI Jericho  → 9mm      dcam-accesorios-2026-09-11.pdf: «JERICHO II 9mm … CALIBRE 9X19 MM»
//   104 Benelli MR1  → .223 Rem el único rifle MR1 del inventario, «RIFLE CAL.223" REM BENELLI MR1»
//                               (dcam-existencias-2026-09-11.pdf); la línea del cargador no lo dice.
// Al dar de alta un cargador, añade aquí su tramo: auditar.js falla si falta.
const ACC_TRAMO_ARMAS = [['pistola', 'Pistolas'], ['rifle', 'Rifles'], ['escopeta', 'Escopetas']];
const ACC_TRAMO_CALIBRES = ['.22 LR', '.380 ACP', '9mm', '.40 S&W', '.223 Rem', '5.56', '40 mm', '12 GA', '20 GA'];
const ACC_TRAMO = {
  101: ['rifle', '.22 LR'],      102: ['rifle', '.22 LR'],      103: ['rifle', '5.56'],
  104: ['rifle', '.223 Rem'],    105: ['pistola', '.380 ACP'],  106: ['pistola', '9mm'],
  107: ['pistola', '9mm'],       108: ['pistola', '9mm'],       109: ['pistola', '9mm'],
  110: ['pistola', '9mm'],       111: ['rifle', '.22 LR'],      112: ['pistola', '.380 ACP'],
  113: ['pistola', '.380 ACP'],  114: ['pistola', '9mm'],       115: ['rifle', '5.56'],
  116: ['rifle', '5.56'],        117: ['rifle', '5.56'],        118: ['pistola', '.380 ACP'],
  119: ['pistola', '.22 LR'],    120: ['pistola', '9mm'],       121: ['pistola', '9mm'],
  122: ['pistola', '.40 S&W'],   123: ['pistola', '9mm'],       124: ['pistola', '.22 LR'],
  125: ['pistola', '.22 LR'],    126: ['escopeta', '12 GA'],    127: ['escopeta', '20 GA'],
  128: ['pistola', '9mm'],       129: ['pistola', '.380 ACP'],  130: ['pistola', '.22 LR'],
  131: ['rifle', '.22 LR'],      132: ['pistola', '.380 ACP'],  133: ['rifle', '5.56'],
  134: ['pistola', '.380 ACP'],
  135: ['pistola', '.22 LR'],
  136: ['rifle', '40 mm'],
  137: ['pistola', '9mm'],
  138: ['rifle', '9mm'],
  139: ['pistola', '9mm'],
  140: ['pistola', '9mm'],
  141: ['pistola', '.22 LR'],
  142: ['pistola', '.22 LR'],
};
window.ACCESORIOS.forEach((a) => {
  const t = ACC_TRAMO[a.id];
  if (t) { a.arma = t[0]; a.calibreTramo = t[1]; }
});
window.ACCESORIO_TRAMOS = { armas: ACC_TRAMO_ARMAS, calibres: ACC_TRAMO_CALIBRES };

// Los tramos de una sección de cargadores (piezas ya ordenadas por nombre corto):
// por tipo de arma y, dentro, por calibre, en el orden de arriba. Si alguna pieza
// no tiene un tramo válido devuelve null —la sección se pinta entera, como antes—
// para no perderla de la vitrina.
const _accTramos = (piezas) => {
  const valido = (a) => ACC_TRAMO_ARMAS.some(([id]) => id === a.arma) && ACC_TRAMO_CALIBRES.includes(a.calibreTramo);
  if (!piezas.every(valido)) return null;
  const tramos = [];
  ACC_TRAMO_ARMAS.forEach(([arma, nombre]) => ACC_TRAMO_CALIBRES.forEach((cal) => {
    const deTramo = piezas.filter((a) => a.arma === arma && a.calibreTramo === cal);
    if (deTramo.length) {
      tramos.push({ id: arma + '-' + cal.replace(/[^a-z0-9]/gi, '').toLowerCase(), label: nombre + ' · ' + cal, piezas: deTramo });
    }
  }));
  return tramos;
};

// ── Foto de la pieza (15-sep-2026) ───────────────────────────────────────────
// La pieza sola, recortada con alfa sobre lienzo 1:1, aprobada por Saulo en la hoja
// de contactos. El bloque lo reescribe `accesorios.py aplicar` (skill fotos-producto)
// con lo que hay en imagenes/accesorios/. Sin entrada, la vitrina y la ficha caen a
// la silueta de su categoría.
/* ↓ generado por accesorios.py · no editar a mano ↓ */
const ACC_FOTO = {
  101: 'imagenes/accesorios/101.webp?v=8db6cb96',
  102: 'imagenes/accesorios/102.webp?v=230009c4',
  103: 'imagenes/accesorios/103.webp?v=21ece5d3',
  104: 'imagenes/accesorios/104.webp?v=3c67d500',
  105: 'imagenes/accesorios/105.webp?v=de005847',
  106: 'imagenes/accesorios/106.webp?v=0638a236',
  107: 'imagenes/accesorios/107.webp?v=b36d6d6d',
  108: 'imagenes/accesorios/108.webp?v=7405378f',
  109: 'imagenes/accesorios/109.webp?v=81aeb852',
  110: 'imagenes/accesorios/110.webp?v=d3d7f6ad',
  111: 'imagenes/accesorios/111.webp?v=4aa5c1f1',
  112: 'imagenes/accesorios/112.webp?v=6acdc49a',
  113: 'imagenes/accesorios/113.webp?v=7ed29c48',
  114: 'imagenes/accesorios/114.webp?v=d2a39d8e',
  115: 'imagenes/accesorios/115.webp?v=41823319',
  116: 'imagenes/accesorios/116.webp?v=9f4eb61d',
  117: 'imagenes/accesorios/117.webp?v=23a14219',
  118: 'imagenes/accesorios/118.webp?v=9be4b000',
  119: 'imagenes/accesorios/119.webp?v=d8adde0e',
  120: 'imagenes/accesorios/120.webp?v=729b2552',
  121: 'imagenes/accesorios/121.webp?v=0b82ae28',
  122: 'imagenes/accesorios/122.webp?v=43c8d903',
  123: 'imagenes/accesorios/123.webp?v=c625952b',
  124: 'imagenes/accesorios/124.webp?v=c1f04d2c',
  125: 'imagenes/accesorios/125.webp?v=39a93a42',
  126: 'imagenes/accesorios/126.webp?v=346a557e',
  127: 'imagenes/accesorios/127.webp?v=346a557e',
  128: 'imagenes/accesorios/128.webp?v=ec2888ff',
  129: 'imagenes/accesorios/129.webp?v=30bd6adf',
  130: 'imagenes/accesorios/130.webp?v=95cfa5ef',
  131: 'imagenes/accesorios/131.webp?v=91ec2a41',
  132: 'imagenes/accesorios/132.webp?v=9549f157',
  133: 'imagenes/accesorios/133.webp?v=98cf239a',
  134: 'imagenes/accesorios/134.webp?v=7856567c',
  135: 'imagenes/accesorios/135.webp?v=4bd1689a',
  136: 'imagenes/accesorios/136.webp?v=ad4597ec',
  201: 'imagenes/accesorios/201.webp?v=4b9973e6',
  202: 'imagenes/accesorios/202.webp?v=86025915',
  301: 'imagenes/accesorios/301.webp?v=a2b71673',
  401: 'imagenes/accesorios/401.webp?v=252e45e6',
  402: 'imagenes/accesorios/402.webp?v=754ce715',
};
/* ↑ fin generado por accesorios.py ↑ */
window.ACCESORIOS.forEach(a => { if (ACC_FOTO[a.id]) a.img = ACC_FOTO[a.id]; });

// ── La vitrina del catálogo (15-sep-2026) ────────────────────────────────────
// Las secciones de /accesorios: solo categorías con piezas, en el orden de
// ACCESORIO_CATEGORIES, y dentro de cada una por nombre corto. Si `categoria` no
// es una sección con piezas ('all', vacía, desconocida) devuelve todas. Pura:
// sin DOM ni React. Los cargadores llevan además sus tramos (_accTramos); las demás, tramos: null.
// Prueba: scripts/vitrina.test.mjs.
window.accesoriosVitrina = function (categoria, lista = window.ACCESORIOS, cats = window.ACCESORIO_CATEGORIES.categoria) {
  const todas = cats
    .map((c) => {
      const piezas = lista.filter((a) => a.categoria === c.id)
        .sort((x, y) => String(x.corto).localeCompare(String(y.corto), 'es'));
      return { id: c.id, label: c.label, piezas, tramos: c.id === 'cargadores' ? _accTramos(piezas) : null };
    })
    .filter((s) => s.piezas.length);
  const una = todas.filter((s) => s.id === categoria);
  return una.length ? una : todas;
};

// ¿el accesorio es compatible con esta arma? (determinista, sin invención)
window.accesorioFitsArma = function (acc, arma) {
  if (!acc || !arma) return false;
  const c = acc.compat || {};
  if (c.armas) return c.armas.includes(Number(arma.id));
  if (c.riel && !arma.riel) return false;
  if (c.universal) return true;
  const hasCal = c.calibres && c.calibres.length;
  const hasTipo = c.tipos && c.tipos.length;
  const calOk = hasCal ? c.calibres.includes(arma.calibre) : null;
  const tipoOk = hasTipo ? c.tipos.includes(arma.tipo) : null;
  if (hasCal && hasTipo) return calOk && tipoOk;
  if (hasCal) return calOk;
  if (hasTipo) return tipoOk;
  return false;
};
window.getAccesoriosCompatibles = function (arma) {
  return (window.ACCESORIOS || []).filter(a => window.accesorioFitsArma(a, arma));
};
window.getArmasCompatibles = function (acc) {
  return (window.DB || []).filter(arma => window.accesorioFitsArma(acc, arma));
};

// ¿la fuente es una imagen real (no placeholder)? — para mostrar "sin imagen"
window.isRealImage = function (src) {
  return typeof src === 'string' && src.trim() !== '' && !src.startsWith('data:image/svg');
};

// ── Historial de precios por accesorio (cronológico; el último = actual) ─────
// accesorioId -> [{ manualId, price, date, qty }]
// qty = existencias marcadas en ESE inventario (dato histórico, no en tiempo real).
// Los que aparecen en ambos inventarios traen 2 registros (sep → oct).
// errata (opcional): el precio TAL COMO lo publicó la DCAM cuando es una errata
// evidente; `price` es entonces el que se publica (el último conocido o, si no
// hay, el mismo del PDF) y la ficha avisa junto al precio.
const _h = (mid, price, date, qty, errata) => ({ manualId: mid, price: _accFmt(price), date, qty: (qty == null ? null : qty), ...(errata == null ? {} : { errata: _accFmt(errata) }) });
const SEP = 'man_acc_2025_09_26', OCT = 'man_acc_2025_10_03', JUN = 'man_acc_2026_06_16';
const SEPd = '2025-09-26', OCTd = '2025-10-03', JUNd = '2026-06-16';
const JUN18 = 'man_acc_2026_06_18', JUN18d = '2026-06-18';
const JUL = 'man_acc_2026_07_06', JULd = '2026-07-06';
const S11 = 'man_acc_2026_09_11', S11d = '2026-09-11';
const S14 = 'man_acc_2026_09_14', S14d = '2026-09-14';
const S15 = 'man_acc_2026_09_15', S15d = '2026-09-15';
const S18 = 'man_acc_2026_09_18', S18d = '2026-09-18';
const S22 = 'man_acc_2026_09_22', S22d = '2026-09-22';
const S25 = 'man_acc_2026_09_25', S25d = '2026-09-25';

window.ACCESORIOS_PRICE_HISTORY = {
  101: [_h(OCT, 665.4, OCTd, 18), _h(JUL, 608.16, JULd, 8), _h(S11, 590.63, S11d, 4), _h(S14, 590.58, S14d, 4), _h(S15, 596.04, S15d, 4), _h(S18, 598.11, S18d, 4), _h(S22, 599.27, S22d, 4), _h(S25, 613.96, S25d, 4), { manualId: 'man_acc_2026_10_01', price: '$628.81 MXN', date: '2026-10-01', qty: 4 }, { manualId: 'man_acc_2026_10_02', price: '$639.23 MXN', date: '2026-10-02', qty: 4 }, { manualId: 'man_acc_2026_10_05', price: '$633.02 MXN', date: '2026-10-05', qty: 4 }, { manualId: 'man_acc_2026_10_06', price: '$631.07 MXN', date: '2026-10-06', qty: 4 }, { manualId: 'man_acc_2026_10_07', price: '$625.25 MXN', date: '2026-10-07', qty: 4 }, { manualId: 'man_acc_2026_10_09', price: '$630.33 MXN', date: '2026-10-09', qty: 4 }, { manualId: 'man_acc_2026_10_13', price: '$635.25 MXN', date: '2026-10-13', qty: 4 }, { manualId: 'man_acc_2026_10_15', price: '$643.41 MXN', date: '2026-10-15', qty: 4 }, { manualId: 'man_acc_2026_10_16', price: '$641.19 MXN', date: '2026-10-16', qty: 4 }, { manualId: 'man_acc_2026_10_19', price: '$643.56 MXN', date: '2026-10-19', qty: 4 }, { manualId: 'man_acc_2026_10_20', price: '$641.20 MXN', date: '2026-10-20', qty: 4 }, { manualId: 'man_acc_2026_10_21', price: '$641.02 MXN', date: '2026-10-21', qty: 4 }, { manualId: 'man_acc_2026_10_22', price: '$648.76 MXN', date: '2026-10-22', qty: 4 }, { manualId: 'man_acc_2026_10_23', price: '$650.78 MXN', date: '2026-10-23', qty: 4 }, { manualId: 'man_acc_2026_10_26', price: '$649.61 MXN', date: '2026-10-26', qty: 4 }, { manualId: 'man_acc_2026_10_27', price: '$646.58 MXN', date: '2026-10-27', qty: 4 }, { manualId: 'man_acc_2026_10_30', price: '$654.76 MXN', date: '2026-10-30', qty: 4 }, { manualId: 'man_acc_2026_11_03', price: '$654.11 MXN', date: '2026-11-03', qty: 2 }, { manualId: 'man_acc_2026_11_04', price: '$652.82 MXN', date: '2026-11-04', qty: 2 }, { manualId: 'man_acc_2026_11_05', price: '$648.27 MXN', date: '2026-11-05', qty: 2 }, { manualId: 'man_acc_2026_11_06', price: '$651.27 MXN', date: '2026-11-06', qty: 2 }, { manualId: 'man_acc_2026_11_09', price: '$648.31 MXN', date: '2026-11-09', qty: 2 }, { manualId: 'man_acc_2026_11_10', price: '$647.22 MXN', date: '2026-11-10', qty: 2 }, { manualId: 'man_acc_2026_11_11', price: '$649.64 MXN', date: '2026-11-11', qty: 2 }, { manualId: 'man_acc_2026_11_12', price: '$647.95 MXN', date: '2026-11-12', qty: 2 }, { manualId: 'man_acc_2026_11_13', price: '$647.93 MXN', date: '2026-11-13', qty: 2 }, { manualId: 'man_acc_2026_11_17', price: '$645.63 MXN', date: '2026-11-17', qty: 2 }, { manualId: 'man_acc_2026_11_18', price: '$642.68 MXN', date: '2026-11-18', qty: 2 }, { manualId: 'man_acc_2026_11_19', price: '$649.80 MXN', date: '2026-11-19', qty: 2 }, { manualId: 'man_acc_2026_11_20', price: '$662.14 MXN', date: '2026-11-20', qty: 2 }, { manualId: 'man_acc_2026_11_23', price: '$661.99 MXN', date: '2026-11-23', qty: 2 }, { manualId: 'man_acc_2026_11_24', price: '$666.94 MXN', date: '2026-11-24', qty: 2 }, { manualId: 'man_acc_2026_11_25', price: '$673.96 MXN', date: '2026-11-25', qty: 2 }, { manualId: 'man_acc_2026_11_26', price: '$685.70 MXN', date: '2026-11-26', qty: 2 }, { manualId: 'man_acc_2026_11_27', price: '$686.27 MXN', date: '2026-11-27', qty: 2 }, { manualId: 'man_acc_2026_12_01', price: '$686.49 MXN', date: '2026-12-01', qty: 2 }, { manualId: 'man_acc_2026_12_03', price: '$682.52 MXN', date: '2026-12-03', qty: 2 }, { manualId: 'man_acc_2026_12_04', price: '$684.77 MXN', date: '2026-12-04', qty: 2 }, { manualId: 'man_acc_2026_12_07', price: '$687.05 MXN', date: '2026-12-07', qty: 2 }, { manualId: 'man_acc_2026_12_08', price: '$689.72 MXN', date: '2026-12-08', qty: 2 }, { manualId: 'man_acc_2026_12_09', price: '$693.07 MXN', date: '2026-12-09', qty: 2 }, { manualId: 'man_acc_2026_12_10', price: '$687.61 MXN', date: '2026-12-10', qty: 2 }, { manualId: 'man_acc_2026_12_11', price: '$691.49 MXN', date: '2026-12-11', qty: 2 }, { manualId: 'man_acc_2026_12_14', price: '$693.29 MXN', date: '2026-12-14', qty: 2 }, { manualId: 'man_acc_2026_12_15', price: '$691.60 MXN', date: '2026-12-15', qty: 2 }, { manualId: 'man_acc_2026_12_16', price: '$691.60 MXN', date: '2026-12-16', qty: 2 }, { manualId: 'man_acc_2026_12_17', price: '$694.82 MXN', date: '2026-12-17', qty: 2 }, { manualId: 'man_acc_2026_12_18', price: '$693.41 MXN', date: '2026-12-18', qty: 2 }, { manualId: 'man_acc_2026_12_21', price: '$699.23 MXN', date: '2026-12-21', qty: 2 }, { manualId: 'man_acc_2026_12_22', price: '$694.09 MXN', date: '2026-12-22', qty: 2 }, { manualId: 'man_acc_2026_12_23', price: '$694.75 MXN', date: '2026-12-23', qty: 2 }, { manualId: 'man_acc_2026_12_28', price: '$690.81 MXN', date: '2026-12-28', qty: 2 }, { manualId: 'man_acc_2026_12_29', price: '$693.05 MXN', date: '2026-12-29', qty: 2 }, { manualId: 'man_acc_2026_12_30', price: '$692.12 MXN', date: '2026-12-30', qty: 2 }, { manualId: 'man_acc_2026_12_31', price: '$696.23 MXN', date: '2026-12-31', qty: 1 }],
  102: [_h(OCT, 332.7, OCTd, 46), _h(JUL, 304.08, JULd, 44), _h(S11, 295.32, S11d, 44), _h(S14, 295.29, S14d, 44), _h(S15, 298.02, S15d, 44), _h(S18, 299.06, S18d, 44), _h(S22, 299.63, S22d, 44), _h(S25, 306.98, S25d, 42), { manualId: 'man_acc_2026_10_01', price: '$314.40 MXN', date: '2026-10-01', qty: 42 }, { manualId: 'man_acc_2026_10_02', price: '$319.62 MXN', date: '2026-10-02', qty: 42 }, { manualId: 'man_acc_2026_10_05', price: '$316.51 MXN', date: '2026-10-05', qty: 42 }, { manualId: 'man_acc_2026_10_06', price: '$315.54 MXN', date: '2026-10-06', qty: 42 }, { manualId: 'man_acc_2026_10_07', price: '$312.63 MXN', date: '2026-10-07', qty: 42 }, { manualId: 'man_acc_2026_10_09', price: '$315.16 MXN', date: '2026-10-09', qty: 42 }, { manualId: 'man_acc_2026_10_13', price: '$317.62 MXN', date: '2026-10-13', qty: 42 }, { manualId: 'man_acc_2026_10_15', price: '$321.71 MXN', date: '2026-10-15', qty: 42 }, { manualId: 'man_acc_2026_10_16', price: '$320.60 MXN', date: '2026-10-16', qty: 42 }, { manualId: 'man_acc_2026_10_19', price: '$321.78 MXN', date: '2026-10-19', qty: 42 }, { manualId: 'man_acc_2026_10_20', price: '$320.60 MXN', date: '2026-10-20', qty: 42 }, { manualId: 'man_acc_2026_10_21', price: '$320.51 MXN', date: '2026-10-21', qty: 42 }, { manualId: 'man_acc_2026_10_22', price: '$324.38 MXN', date: '2026-10-22', qty: 42 }, { manualId: 'man_acc_2026_10_23', price: '$325.39 MXN', date: '2026-10-23', qty: 42 }, { manualId: 'man_acc_2026_10_26', price: '$324.81 MXN', date: '2026-10-26', qty: 42 }, { manualId: 'man_acc_2026_10_27', price: '$323.29 MXN', date: '2026-10-27', qty: 42 }, { manualId: 'man_acc_2026_10_30', price: '$327.38 MXN', date: '2026-10-30', qty: 42 }, { manualId: 'man_acc_2026_11_03', price: '$327.05 MXN', date: '2026-11-03', qty: 42 }, { manualId: 'man_acc_2026_11_04', price: '$326.41 MXN', date: '2026-11-04', qty: 42 }, { manualId: 'man_acc_2026_11_05', price: '$324.14 MXN', date: '2026-11-05', qty: 42 }, { manualId: 'man_acc_2026_11_06', price: '$325.64 MXN', date: '2026-11-06', qty: 42 }, { manualId: 'man_acc_2026_11_09', price: '$324.16 MXN', date: '2026-11-09', qty: 42 }, { manualId: 'man_acc_2026_11_10', price: '$323.61 MXN', date: '2026-11-10', qty: 42 }, { manualId: 'man_acc_2026_11_11', price: '$324.82 MXN', date: '2026-11-11', qty: 42 }, { manualId: 'man_acc_2026_11_12', price: '$323.97 MXN', date: '2026-11-12', qty: 42 }, { manualId: 'man_acc_2026_11_13', price: '$323.97 MXN', date: '2026-11-13', qty: 42 }, { manualId: 'man_acc_2026_11_17', price: '$322.81 MXN', date: '2026-11-17', qty: 42 }, { manualId: 'man_acc_2026_11_18', price: '$321.34 MXN', date: '2026-11-18', qty: 42 }, { manualId: 'man_acc_2026_11_19', price: '$324.90 MXN', date: '2026-11-19', qty: 42 }, { manualId: 'man_acc_2026_11_20', price: '$331.07 MXN', date: '2026-11-20', qty: 42 }, { manualId: 'man_acc_2026_11_23', price: '$331.00 MXN', date: '2026-11-23', qty: 42 }, { manualId: 'man_acc_2026_11_24', price: '$333.47 MXN', date: '2026-11-24', qty: 42 }, { manualId: 'man_acc_2026_11_25', price: '$336.98 MXN', date: '2026-11-25', qty: 42 }, { manualId: 'man_acc_2026_11_26', price: '$342.85 MXN', date: '2026-11-26', qty: 42 }, { manualId: 'man_acc_2026_11_27', price: '$343.13 MXN', date: '2026-11-27', qty: 42 }, { manualId: 'man_acc_2026_12_01', price: '$343.25 MXN', date: '2026-12-01', qty: 42 }, { manualId: 'man_acc_2026_12_03', price: '$341.26 MXN', date: '2026-12-03', qty: 42 }, { manualId: 'man_acc_2026_12_04', price: '$342.38 MXN', date: '2026-12-04', qty: 42 }, { manualId: 'man_acc_2026_12_07', price: '$343.52 MXN', date: '2026-12-07', qty: 42 }, { manualId: 'man_acc_2026_12_08', price: '$344.86 MXN', date: '2026-12-08', qty: 42 }, { manualId: 'man_acc_2026_12_09', price: '$346.53 MXN', date: '2026-12-09', qty: 42 }, { manualId: 'man_acc_2026_12_10', price: '$343.81 MXN', date: '2026-12-10', qty: 42 }, { manualId: 'man_acc_2026_12_11', price: '$345.74 MXN', date: '2026-12-11', qty: 42 }, { manualId: 'man_acc_2026_12_14', price: '$346.65 MXN', date: '2026-12-14', qty: 42 }, { manualId: 'man_acc_2026_12_15', price: '$345.80 MXN', date: '2026-12-15', qty: 42 }, { manualId: 'man_acc_2026_12_16', price: '$345.80 MXN', date: '2026-12-16', qty: 42 }, { manualId: 'man_acc_2026_12_17', price: '$347.41 MXN', date: '2026-12-17', qty: 42 }, { manualId: 'man_acc_2026_12_18', price: '$346.71 MXN', date: '2026-12-18', qty: 42 }, { manualId: 'man_acc_2026_12_21', price: '$349.61 MXN', date: '2026-12-21', qty: 42 }, { manualId: 'man_acc_2026_12_22', price: '$347.05 MXN', date: '2026-12-22', qty: 42 }, { manualId: 'man_acc_2026_12_23', price: '$347.37 MXN', date: '2026-12-23', qty: 42 }, { manualId: 'man_acc_2026_12_28', price: '$345.41 MXN', date: '2026-12-28', qty: 42 }, { manualId: 'man_acc_2026_12_29', price: '$346.52 MXN', date: '2026-12-29', qty: 42 }, { manualId: 'man_acc_2026_12_30', price: '$346.06 MXN', date: '2026-12-30', qty: 42 }, { manualId: 'man_acc_2026_12_31', price: '$348.12 MXN', date: '2026-12-31', qty: 42 }],
  103: [_h(OCT, 138.62, OCTd, 20), _h(JUL, 126.70, JULd, 20), _h(S11, 123.05, S11d, 20), _h(S14, 123.04, S14d, 20), _h(S15, 124.18, S15d, 20), _h(S18, 124.61, S18d, 20), _h(S22, 124.85, S22d, 20), _h(S25, 127.91, S25d, 20), { manualId: 'man_acc_2026_09_29', price: '$620.88 MXN', date: '2026-09-29', qty: 4 }, { manualId: 'man_acc_2026_10_01', price: '$131.00 MXN', date: '2026-10-01', qty: 20 }, { manualId: 'man_acc_2026_10_02', price: '$133.17 MXN', date: '2026-10-02', qty: 20 }, { manualId: 'man_acc_2026_10_05', price: '$131.88 MXN', date: '2026-10-05', qty: 20 }, { manualId: 'man_acc_2026_10_06', price: '$131.47 MXN', date: '2026-10-06', qty: 20 }, { manualId: 'man_acc_2026_10_07', price: '$130.26 MXN', date: '2026-10-07', qty: 20 }, { manualId: 'man_acc_2026_10_09', price: '$131.32 MXN', date: '2026-10-09', qty: 20 }, { manualId: 'man_acc_2026_10_13', price: '$132.34 MXN', date: '2026-10-13', qty: 20 }, { manualId: 'man_acc_2026_10_15', price: '$134.04 MXN', date: '2026-10-15', qty: 20 }, { manualId: 'man_acc_2026_10_16', price: '$133.58 MXN', date: '2026-10-16', qty: 20 }, { manualId: 'man_acc_2026_10_19', price: '$134.07 MXN', date: '2026-10-19', qty: 20 }, { manualId: 'man_acc_2026_10_20', price: '$133.58 MXN', date: '2026-10-20', qty: 20 }, { manualId: 'man_acc_2026_10_21', price: '$133.55 MXN', date: '2026-10-21', qty: 18 }, { manualId: 'man_acc_2026_10_22', price: '$135.16 MXN', date: '2026-10-22', qty: 18 }, { manualId: 'man_acc_2026_10_23', price: '$135.58 MXN', date: '2026-10-23', qty: 18 }, { manualId: 'man_acc_2026_10_26', price: '$135.34 MXN', date: '2026-10-26', qty: 18 }, { manualId: 'man_acc_2026_10_27', price: '$134.70 MXN', date: '2026-10-27', qty: 18 }, { manualId: 'man_acc_2026_10_30', price: '$136.41 MXN', date: '2026-10-30', qty: 18 }, { manualId: 'man_acc_2026_11_03', price: '$136.27 MXN', date: '2026-11-03', qty: 18 }, { manualId: 'man_acc_2026_11_04', price: '$136.00 MXN', date: '2026-11-04', qty: 18 }, { manualId: 'man_acc_2026_11_05', price: '$135.06 MXN', date: '2026-11-05', qty: 18 }, { manualId: 'man_acc_2026_11_06', price: '$135.68 MXN', date: '2026-11-06', qty: 18 }, { manualId: 'man_acc_2026_11_09', price: '$135.07 MXN', date: '2026-11-09', qty: 18 }, { manualId: 'man_acc_2026_11_10', price: '$134.84 MXN', date: '2026-11-10', qty: 18 }, { manualId: 'man_acc_2026_11_11', price: '$135.34 MXN', date: '2026-11-11', qty: 18 }, { manualId: 'man_acc_2026_11_12', price: '$134.99 MXN', date: '2026-11-12', qty: 18 }, { manualId: 'man_acc_2026_11_13', price: '$134.99 MXN', date: '2026-11-13', qty: 18 }, { manualId: 'man_acc_2026_11_17', price: '$134.51 MXN', date: '2026-11-17', qty: 18 }, { manualId: 'man_acc_2026_11_18', price: '$133.89 MXN', date: '2026-11-18', qty: 18 }, { manualId: 'man_acc_2026_11_19', price: '$135.37 MXN', date: '2026-11-19', qty: 18 }, { manualId: 'man_acc_2026_11_20', price: '$137.95 MXN', date: '2026-11-20', qty: 18 }, { manualId: 'man_acc_2026_11_23', price: '$137.92 MXN', date: '2026-11-23', qty: 18 }, { manualId: 'man_acc_2026_11_24', price: '$138.94 MXN', date: '2026-11-24', qty: 18 }, { manualId: 'man_acc_2026_11_25', price: '$140.41 MXN', date: '2026-11-25', qty: 18 }, { manualId: 'man_acc_2026_11_26', price: '$142.85 MXN', date: '2026-11-26', qty: 18 }, { manualId: 'man_acc_2026_11_27', price: '$142.97 MXN', date: '2026-11-27', qty: 18 }, { manualId: 'man_acc_2026_12_01', price: '$143.02 MXN', date: '2026-12-01', qty: 18 }, { manualId: 'man_acc_2026_12_03', price: '$142.19 MXN', date: '2026-12-03', qty: 18 }, { manualId: 'man_acc_2026_12_04', price: '$142.66 MXN', date: '2026-12-04', qty: 18 }, { manualId: 'man_acc_2026_12_07', price: '$143.13 MXN', date: '2026-12-07', qty: 18 }, { manualId: 'man_acc_2026_12_08', price: '$143.69 MXN', date: '2026-12-08', qty: 18 }, { manualId: 'man_acc_2026_12_09', price: '$144.39 MXN', date: '2026-12-09', qty: 18 }, { manualId: 'man_acc_2026_12_10', price: '$143.25 MXN', date: '2026-12-10', qty: 18 }, { manualId: 'man_acc_2026_12_11', price: '$144.06 MXN', date: '2026-12-11', qty: 18 }, { manualId: 'man_acc_2026_12_14', price: '$144.44 MXN', date: '2026-12-14', qty: 18 }, { manualId: 'man_acc_2026_12_15', price: '$144.08 MXN', date: '2026-12-15', qty: 18 }, { manualId: 'man_acc_2026_12_16', price: '$144.08 MXN', date: '2026-12-16', qty: 18 }, { manualId: 'man_acc_2026_12_17', price: '$144.75 MXN', date: '2026-12-17', qty: 18 }, { manualId: 'man_acc_2026_12_18', price: '$144.46 MXN', date: '2026-12-18', qty: 18 }, { manualId: 'man_acc_2026_12_21', price: '$145.67 MXN', date: '2026-12-21', qty: 18 }, { manualId: 'man_acc_2026_12_22', price: '$144.60 MXN', date: '2026-12-22', qty: 18 }, { manualId: 'man_acc_2026_12_23', price: '$144.74 MXN', date: '2026-12-23', qty: 18 }, { manualId: 'man_acc_2026_12_28', price: '$143.92 MXN', date: '2026-12-28', qty: 18 }, { manualId: 'man_acc_2026_12_29', price: '$144.39 MXN', date: '2026-12-29', qty: 18 }, { manualId: 'man_acc_2026_12_30', price: '$144.19 MXN', date: '2026-12-30', qty: 18 }, { manualId: 'man_acc_2026_12_31', price: '$145.05 MXN', date: '2026-12-31', qty: 18 }],
  104: [_h(OCT, 841.81, OCTd, 39), _h(JUN, 1303.22, JUNd, 20), _h(JUN18, 761.73, JUN18d, 8), _h(JUL, 1304.78, JULd, 20), _h(S18, 743.69, S18d, 30), _h(S22, 745.35, S22d, 24), _h(S25, 756.51, S25d, 20), { manualId: 'man_acc_2026_10_21', price: '$778.32 MXN', date: '2026-10-21', qty: 7 }, { manualId: 'man_acc_2026_10_22', price: '$789.45 MXN', date: '2026-10-22', qty: 3 }, { manualId: 'man_acc_2026_10_23', price: '$790.63 MXN', date: '2026-10-23', qty: 3 }, { manualId: 'man_acc_2026_10_26', price: '$787.88 MXN', date: '2026-10-26', qty: 3 }, { manualId: 'man_acc_2026_10_27', price: '$784.13 MXN', date: '2026-10-27', qty: 1 }, { manualId: 'man_acc_otca_2026_10_30', price: '$833.77 MXN', date: '2026-10-30', qty: 6 }, { manualId: 'man_acc_2026_10_30', price: '$790.32 MXN', date: '2026-10-30', qty: 1 }, { manualId: 'man_acc_otca_2026_11_06', price: '$829.33 MXN', date: '2026-11-06', qty: 6 }, { manualId: 'man_acc_otca_2026_11_13', price: '$825.08 MXN', date: '2026-11-13', qty: 6 }, { manualId: 'man_acc_otca_2026_11_20', price: '$843.17 MXN', date: '2026-11-20', qty: 6 }, { manualId: 'man_acc_otca_2026_11_27', price: '$873.89 MXN', date: '2026-11-27', qty: 6 }, { manualId: 'man_acc_otca_2026_12_04', price: '$871.98 MXN', date: '2026-12-04', qty: 6 }, { manualId: 'man_acc_otca_2026_12_11', price: '$880.54 MXN', date: '2026-12-11', qty: 6 }, { manualId: 'man_acc_otca_2026_12_18', price: '$882.99 MXN', date: '2026-12-18', qty: 6 }, { manualId: 'man_acc_otca_2026_12_24', price: '$884.69 MXN', date: '2026-12-24', qty: 6 }, { manualId: 'man_acc_2026_12_30', price: '$800.67 MXN', date: '2026-12-30', qty: 30 }, { manualId: 'man_acc_2026_12_31', price: '$799.96 MXN', date: '2026-12-31', qty: 30 }, { manualId: 'man_acc_otca_2026_12_31', price: '$882.53 MXN', date: '2026-12-31', qty: 6 }],
  105: [_h(OCT, 362.63, OCTd, 8), _h(JUL, 324.75, JULd, 6), _h(S11, 320.50, S11d, 6), _h(S14, 319.48, S14d, 6), _h(S15, 321.02, S15d, 6), _h(S18, 320.36, S18d, 6), _h(S22, 321.07, S22d, 6), _h(S25, 325.88, S25d, 6), { manualId: 'man_acc_2026_12_01', price: '$349.42 MXN', date: '2026-12-01', qty: 6 }, { manualId: 'man_acc_2026_12_03', price: '$346.19 MXN', date: '2026-12-03', qty: 6 }, { manualId: 'man_acc_2026_12_04', price: '$346.11 MXN', date: '2026-12-04', qty: 6 }, { manualId: 'man_acc_2026_12_07', price: '$346.48 MXN', date: '2026-12-07', qty: 6 }, { manualId: 'man_acc_2026_12_08', price: '$349.87 MXN', date: '2026-12-08', qty: 6 }, { manualId: 'man_acc_2026_12_09', price: '$350.67 MXN', date: '2026-12-09', qty: 6 }, { manualId: 'man_acc_2026_12_10', price: '$348.84 MXN', date: '2026-12-10', qty: 6 }, { manualId: 'man_acc_2026_12_11', price: '$350.51 MXN', date: '2026-12-11', qty: 6 }, { manualId: 'man_acc_2026_12_14', price: '$350.20 MXN', date: '2026-12-14', qty: 6 }, { manualId: 'man_acc_2026_12_15', price: '$347.13 MXN', date: '2026-12-15', qty: 6 }, { manualId: 'man_acc_2026_12_16', price: '$346.36 MXN', date: '2026-12-16', qty: 6 }, { manualId: 'man_acc_2026_12_17', price: '$347.04 MXN', date: '2026-12-17', qty: 6 }, { manualId: 'man_acc_2026_12_18', price: '$346.24 MXN', date: '2026-12-18', qty: 6 }, { manualId: 'man_acc_2026_12_21', price: '$349.59 MXN', date: '2026-12-21', qty: 6 }, { manualId: 'man_acc_2026_12_22', price: '$346.79 MXN', date: '2026-12-22', qty: 6 }, { manualId: 'man_acc_2026_12_23', price: '$346.86 MXN', date: '2026-12-23', qty: 6 }, { manualId: 'man_acc_2026_12_28', price: '$344.67 MXN', date: '2026-12-28', qty: 6 }, { manualId: 'man_acc_2026_12_29', price: '$345.37 MXN', date: '2026-12-29', qty: 6 }, { manualId: 'man_acc_2026_12_30', price: '$344.90 MXN', date: '2026-12-30', qty: 6 }, { manualId: 'man_acc_2026_12_31', price: '$344.60 MXN', date: '2026-12-31', qty: 6 }],
  106: [_h(SEP, 555.08, SEPd, 18), _h(OCT, 554.5, OCTd, 5), _h(JUN18, 498.49, JUN18d, 10), _h(JUL, 506.80, JULd, 9), _h(S11, 492.19, S11d, 5), _h(S14, 492.15, S14d, 5), _h(S15, 496.7, S15d, 5), _h(S18, 498.43, S18d, 3), _h(S22, 499.39, S22d, 3), _h(S25, 511.63, S25d, 3), { manualId: 'man_acc_2026_09_29', price: '$517.40 MXN', date: '2026-09-29', qty: 2 }, { manualId: 'man_acc_2026_10_16', price: '$534.33 MXN', date: '2026-10-16', qty: 20 }, { manualId: 'man_acc_2026_10_19', price: '$536.30 MXN', date: '2026-10-19', qty: 20 }, { manualId: 'man_acc_2026_10_20', price: '$534.33 MXN', date: '2026-10-20', qty: 20 }, { manualId: 'man_acc_2026_10_21', price: '$534.18 MXN', date: '2026-10-21', qty: 20 }, { manualId: 'man_acc_2026_10_22', price: '$540.63 MXN', date: '2026-10-22', qty: 20 }, { manualId: 'man_acc_2026_10_23', price: '$542.31 MXN', date: '2026-10-23', qty: 20 }, { manualId: 'man_acc_2026_10_26', price: '$541.34 MXN', date: '2026-10-26', qty: 20 }, { manualId: 'man_acc_2026_10_27', price: '$538.81 MXN', date: '2026-10-27', qty: 20 }, { manualId: 'man_acc_otca_2026_10_30', price: '$545.63 MXN', date: '2026-10-30', qty: 8 }, { manualId: 'man_acc_2026_10_30', price: '$545.63 MXN', date: '2026-10-30', qty: 20 }, { manualId: 'man_acc_2026_11_03', price: '$545.09 MXN', date: '2026-11-03', qty: 20 }, { manualId: 'man_acc_2026_11_04', price: '$544.02 MXN', date: '2026-11-04', qty: 20 }, { manualId: 'man_acc_2026_11_05', price: '$540.23 MXN', date: '2026-11-05', qty: 20 }, { manualId: 'man_acc_2026_11_06', price: '$542.73 MXN', date: '2026-11-06', qty: 18 }, { manualId: 'man_acc_otca_2026_11_06', price: '$542.72 MXN', date: '2026-11-06', qty: 8 }, { manualId: 'man_acc_2026_11_09', price: '$540.26 MXN', date: '2026-11-09', qty: 18 }, { manualId: 'man_acc_2026_11_10', price: '$539.35 MXN', date: '2026-11-10', qty: 18 }, { manualId: 'man_acc_2026_11_11', price: '$541.37 MXN', date: '2026-11-11', qty: 18 }, { manualId: 'man_acc_2026_11_12', price: '$539.96 MXN', date: '2026-11-12', qty: 18 }, { manualId: 'man_acc_2026_11_13', price: '$539.95 MXN', date: '2026-11-13', qty: 18 }, { manualId: 'man_acc_otca_2026_11_13', price: '$539.94 MXN', date: '2026-11-13', qty: 8 }, { manualId: 'man_acc_2026_11_17', price: '$538.02 MXN', date: '2026-11-17', qty: 17 }, { manualId: 'man_acc_2026_11_18', price: '$535.56 MXN', date: '2026-11-18', qty: 17 }, { manualId: 'man_acc_2026_11_19', price: '$541.50 MXN', date: '2026-11-19', qty: 17 }, { manualId: 'man_acc_2026_11_20', price: '$551.78 MXN', date: '2026-11-20', qty: 17 }, { manualId: 'man_acc_otca_2026_11_20', price: '$551.78 MXN', date: '2026-11-20', qty: 8 }, { manualId: 'man_acc_2026_11_23', price: '$551.66 MXN', date: '2026-11-23', qty: 17 }, { manualId: 'man_acc_2026_11_24', price: '$555.78 MXN', date: '2026-11-24', qty: 17 }, { manualId: 'man_acc_2026_11_25', price: '$561.64 MXN', date: '2026-11-25', qty: 17 }, { manualId: 'man_acc_2026_11_26', price: '$571.42 MXN', date: '2026-11-26', qty: 17 }, { manualId: 'man_acc_2026_11_27', price: '$571.89 MXN', date: '2026-11-27', qty: 17 }, { manualId: 'man_acc_otca_2026_11_27', price: '$571.89 MXN', date: '2026-11-27', qty: 8 }, { manualId: 'man_acc_2026_12_01', price: '$572.08 MXN', date: '2026-12-01', qty: 15 }, { manualId: 'man_acc_2026_12_03', price: '$568.77 MXN', date: '2026-12-03', qty: 15 }, { manualId: 'man_acc_2026_12_04', price: '$570.64 MXN', date: '2026-12-04', qty: 15 }, { manualId: 'man_acc_otca_2026_12_04', price: '$570.64 MXN', date: '2026-12-04', qty: 8 }, { manualId: 'man_acc_2026_12_07', price: '$572.54 MXN', date: '2026-12-07', qty: 15 }, { manualId: 'man_acc_2026_12_08', price: '$574.77 MXN', date: '2026-12-08', qty: 15 }, { manualId: 'man_acc_2026_12_09', price: '$577.56 MXN', date: '2026-12-09', qty: 15 }, { manualId: 'man_acc_2026_12_10', price: '$573.01 MXN', date: '2026-12-10', qty: 15 }, { manualId: 'man_acc_2026_12_11', price: '$576.24 MXN', date: '2026-12-11', qty: 15 }, { manualId: 'man_acc_otca_2026_12_11', price: '$576.24 MXN', date: '2026-12-11', qty: 8 }, { manualId: 'man_acc_otca_2026_12_18', price: '$577.84 MXN', date: '2026-12-18', qty: 8 }, { manualId: 'man_acc_otca_2026_12_24', price: '$578.95 MXN', date: '2026-12-24', qty: 8 }],
  107: [_h(SEP, 555.08, SEPd, 17), _h(OCT, 554.5, OCTd, 51), _h(JUN18, 498.49, JUN18d, 13), _h(JUL, 506.80, JULd, 22), _h(S11, 492.19, S11d, 20), _h(S14, 492.15, S14d, 20), _h(S15, 496.7, S15d, 20), _h(S18, 498.43, S18d, 20), _h(S22, 499.39, S22d, 20), _h(S25, 511.63, S25d, 20), { manualId: 'man_acc_2026_10_01', price: '$524.01 MXN', date: '2026-10-01', qty: 20 }, { manualId: 'man_acc_2026_10_02', price: '$532.70 MXN', date: '2026-10-02', qty: 20 }, { manualId: 'man_acc_2026_10_05', price: '$527.52 MXN', date: '2026-10-05', qty: 20 }, { manualId: 'man_acc_2026_10_06', price: '$525.89 MXN', date: '2026-10-06', qty: 20 }, { manualId: 'man_acc_2026_10_07', price: '$521.04 MXN', date: '2026-10-07', qty: 20 }, { manualId: 'man_acc_2026_10_09', price: '$525.27 MXN', date: '2026-10-09', qty: 20 }, { manualId: 'man_acc_2026_10_13', price: '$529.37 MXN', date: '2026-10-13', qty: 20 }, { manualId: 'man_acc_2026_10_15', price: '$536.18 MXN', date: '2026-10-15', qty: 20 }, { manualId: 'man_acc_2026_10_16', price: '$534.33 MXN', date: '2026-10-16', qty: 20 }, { manualId: 'man_acc_2026_10_19', price: '$536.30 MXN', date: '2026-10-19', qty: 20 }, { manualId: 'man_acc_2026_10_20', price: '$534.33 MXN', date: '2026-10-20', qty: 20 }, { manualId: 'man_acc_2026_10_21', price: '$534.18 MXN', date: '2026-10-21', qty: 20 }, { manualId: 'man_acc_2026_10_22', price: '$540.63 MXN', date: '2026-10-22', qty: 20 }, { manualId: 'man_acc_2026_10_23', price: '$542.31 MXN', date: '2026-10-23', qty: 20 }, { manualId: 'man_acc_2026_10_26', price: '$541.34 MXN', date: '2026-10-26', qty: 20 }, { manualId: 'man_acc_2026_10_27', price: '$538.81 MXN', date: '2026-10-27', qty: 20 }, { manualId: 'man_acc_otca_2026_10_30', price: '$545.63 MXN', date: '2026-10-30', qty: 13 }, { manualId: 'man_acc_2026_10_30', price: '$545.63 MXN', date: '2026-10-30', qty: 18 }, { manualId: 'man_acc_2026_11_03', price: '$545.09 MXN', date: '2026-11-03', qty: 18 }, { manualId: 'man_acc_2026_11_04', price: '$544.02 MXN', date: '2026-11-04', qty: 18 }, { manualId: 'man_acc_2026_11_05', price: '$540.23 MXN', date: '2026-11-05', qty: 18 }, { manualId: 'man_acc_2026_11_06', price: '$542.73 MXN', date: '2026-11-06', qty: 18 }, { manualId: 'man_acc_otca_2026_11_06', price: '$542.72 MXN', date: '2026-11-06', qty: 13 }, { manualId: 'man_acc_2026_11_09', price: '$540.26 MXN', date: '2026-11-09', qty: 18 }, { manualId: 'man_acc_2026_11_10', price: '$539.35 MXN', date: '2026-11-10', qty: 18 }, { manualId: 'man_acc_2026_11_11', price: '$541.37 MXN', date: '2026-11-11', qty: 18 }, { manualId: 'man_acc_2026_11_12', price: '$539.96 MXN', date: '2026-11-12', qty: 18 }, { manualId: 'man_acc_2026_11_13', price: '$539.95 MXN', date: '2026-11-13', qty: 18 }, { manualId: 'man_acc_otca_2026_11_13', price: '$539.94 MXN', date: '2026-11-13', qty: 13 }, { manualId: 'man_acc_2026_11_17', price: '$538.02 MXN', date: '2026-11-17', qty: 18 }, { manualId: 'man_acc_2026_11_18', price: '$535.56 MXN', date: '2026-11-18', qty: 18 }, { manualId: 'man_acc_2026_11_19', price: '$541.50 MXN', date: '2026-11-19', qty: 18 }, { manualId: 'man_acc_2026_11_20', price: '$551.78 MXN', date: '2026-11-20', qty: 18 }, { manualId: 'man_acc_otca_2026_11_20', price: '$551.78 MXN', date: '2026-11-20', qty: 13 }, { manualId: 'man_acc_2026_11_23', price: '$551.66 MXN', date: '2026-11-23', qty: 18 }, { manualId: 'man_acc_2026_11_24', price: '$555.78 MXN', date: '2026-11-24', qty: 18 }, { manualId: 'man_acc_2026_11_25', price: '$561.64 MXN', date: '2026-11-25', qty: 18 }, { manualId: 'man_acc_2026_11_26', price: '$571.42 MXN', date: '2026-11-26', qty: 18 }, { manualId: 'man_acc_2026_11_27', price: '$571.89 MXN', date: '2026-11-27', qty: 18 }, { manualId: 'man_acc_otca_2026_11_27', price: '$571.89 MXN', date: '2026-11-27', qty: 13 }, { manualId: 'man_acc_2026_12_01', price: '$572.08 MXN', date: '2026-12-01', qty: 18 }, { manualId: 'man_acc_2026_12_03', price: '$568.77 MXN', date: '2026-12-03', qty: 18 }, { manualId: 'man_acc_2026_12_04', price: '$570.64 MXN', date: '2026-12-04', qty: 18 }, { manualId: 'man_acc_otca_2026_12_04', price: '$570.64 MXN', date: '2026-12-04', qty: 13 }, { manualId: 'man_acc_2026_12_07', price: '$572.54 MXN', date: '2026-12-07', qty: 18 }, { manualId: 'man_acc_2026_12_08', price: '$574.77 MXN', date: '2026-12-08', qty: 18 }, { manualId: 'man_acc_2026_12_09', price: '$577.56 MXN', date: '2026-12-09', qty: 18 }, { manualId: 'man_acc_2026_12_10', price: '$573.01 MXN', date: '2026-12-10', qty: 18 }, { manualId: 'man_acc_2026_12_11', price: '$576.24 MXN', date: '2026-12-11', qty: 18 }, { manualId: 'man_acc_otca_2026_12_11', price: '$576.24 MXN', date: '2026-12-11', qty: 13 }, { manualId: 'man_acc_otca_2026_12_18', price: '$577.84 MXN', date: '2026-12-18', qty: 13 }, { manualId: 'man_acc_otca_2026_12_24', price: '$578.95 MXN', date: '2026-12-24', qty: 13 }],
  108: [_h(OCT, 554.5, OCTd, 37), _h(JUL, 506.80, JULd, 65), _h(S11, 492.19, S11d, 60), _h(S14, 492.15, S14d, 60), _h(S15, 496.7, S15d, 60), _h(S18, 498.43, S18d, 60), _h(S22, 499.39, S22d, 60), _h(S25, 511.63, S25d, 60), { manualId: 'man_acc_2026_10_01', price: '$524.01 MXN', date: '2026-10-01', qty: 60 }, { manualId: 'man_acc_2026_10_02', price: '$532.70 MXN', date: '2026-10-02', qty: 60 }, { manualId: 'man_acc_2026_10_05', price: '$527.52 MXN', date: '2026-10-05', qty: 60 }, { manualId: 'man_acc_2026_10_06', price: '$525.89 MXN', date: '2026-10-06', qty: 60 }, { manualId: 'man_acc_2026_10_07', price: '$521.04 MXN', date: '2026-10-07', qty: 60 }, { manualId: 'man_acc_2026_10_09', price: '$525.27 MXN', date: '2026-10-09', qty: 60 }, { manualId: 'man_acc_2026_10_13', price: '$529.37 MXN', date: '2026-10-13', qty: 60 }, { manualId: 'man_acc_2026_10_15', price: '$536.18 MXN', date: '2026-10-15', qty: 60 }, { manualId: 'man_acc_2026_10_16', price: '$534.33 MXN', date: '2026-10-16', qty: 60 }, { manualId: 'man_acc_2026_10_19', price: '$536.30 MXN', date: '2026-10-19', qty: 60 }, { manualId: 'man_acc_2026_10_20', price: '$534.33 MXN', date: '2026-10-20', qty: 60 }, { manualId: 'man_acc_2026_10_21', price: '$534.18 MXN', date: '2026-10-21', qty: 60 }, { manualId: 'man_acc_2026_10_22', price: '$540.63 MXN', date: '2026-10-22', qty: 60 }, { manualId: 'man_acc_2026_10_23', price: '$542.31 MXN', date: '2026-10-23', qty: 60 }, { manualId: 'man_acc_2026_10_26', price: '$541.34 MXN', date: '2026-10-26', qty: 60 }, { manualId: 'man_acc_2026_10_27', price: '$538.81 MXN', date: '2026-10-27', qty: 60 }, { manualId: 'man_acc_2026_10_30', price: '$545.63 MXN', date: '2026-10-30', qty: 60 }, { manualId: 'man_acc_2026_11_03', price: '$545.09 MXN', date: '2026-11-03', qty: 60 }, { manualId: 'man_acc_2026_11_04', price: '$544.02 MXN', date: '2026-11-04', qty: 60 }, { manualId: 'man_acc_2026_11_05', price: '$540.23 MXN', date: '2026-11-05', qty: 59 }, { manualId: 'man_acc_2026_11_06', price: '$542.73 MXN', date: '2026-11-06', qty: 59 }, { manualId: 'man_acc_2026_11_09', price: '$540.26 MXN', date: '2026-11-09', qty: 59 }, { manualId: 'man_acc_2026_11_10', price: '$539.35 MXN', date: '2026-11-10', qty: 59 }, { manualId: 'man_acc_2026_11_11', price: '$541.37 MXN', date: '2026-11-11', qty: 59 }, { manualId: 'man_acc_2026_11_12', price: '$539.96 MXN', date: '2026-11-12', qty: 59 }, { manualId: 'man_acc_2026_11_13', price: '$539.95 MXN', date: '2026-11-13', qty: 59 }, { manualId: 'man_acc_2026_11_17', price: '$538.02 MXN', date: '2026-11-17', qty: 59 }, { manualId: 'man_acc_2026_11_18', price: '$535.56 MXN', date: '2026-11-18', qty: 59 }, { manualId: 'man_acc_2026_11_19', price: '$541.50 MXN', date: '2026-11-19', qty: 59 }, { manualId: 'man_acc_2026_11_20', price: '$551.78 MXN', date: '2026-11-20', qty: 59 }, { manualId: 'man_acc_2026_11_23', price: '$551.66 MXN', date: '2026-11-23', qty: 59 }, { manualId: 'man_acc_2026_11_24', price: '$555.78 MXN', date: '2026-11-24', qty: 59 }, { manualId: 'man_acc_2026_11_25', price: '$561.64 MXN', date: '2026-11-25', qty: 59 }, { manualId: 'man_acc_2026_11_26', price: '$571.42 MXN', date: '2026-11-26', qty: 59 }, { manualId: 'man_acc_2026_11_27', price: '$571.89 MXN', date: '2026-11-27', qty: 59 }, { manualId: 'man_acc_2026_12_01', price: '$572.08 MXN', date: '2026-12-01', qty: 59 }, { manualId: 'man_acc_2026_12_03', price: '$568.77 MXN', date: '2026-12-03', qty: 59 }, { manualId: 'man_acc_2026_12_04', price: '$570.64 MXN', date: '2026-12-04', qty: 59 }, { manualId: 'man_acc_2026_12_07', price: '$572.54 MXN', date: '2026-12-07', qty: 59 }, { manualId: 'man_acc_2026_12_08', price: '$574.77 MXN', date: '2026-12-08', qty: 57 }, { manualId: 'man_acc_2026_12_09', price: '$577.56 MXN', date: '2026-12-09', qty: 57 }, { manualId: 'man_acc_2026_12_10', price: '$573.01 MXN', date: '2026-12-10', qty: 57 }, { manualId: 'man_acc_2026_12_11', price: '$576.24 MXN', date: '2026-12-11', qty: 57 }, { manualId: 'man_acc_2026_12_14', price: '$577.74 MXN', date: '2026-12-14', qty: 57 }, { manualId: 'man_acc_2026_12_15', price: '$576.33 MXN', date: '2026-12-15', qty: 57 }, { manualId: 'man_acc_2026_12_16', price: '$576.34 MXN', date: '2026-12-16', qty: 57 }, { manualId: 'man_acc_2026_12_17', price: '$579.01 MXN', date: '2026-12-17', qty: 57 }, { manualId: 'man_acc_2026_12_18', price: '$577.85 MXN', date: '2026-12-18', qty: 55 }, { manualId: 'man_acc_2026_12_21', price: '$582.69 MXN', date: '2026-12-21', qty: 55 }, { manualId: 'man_acc_2026_12_22', price: '$578.41 MXN', date: '2026-12-22', qty: 55 }, { manualId: 'man_acc_2026_12_23', price: '$578.96 MXN', date: '2026-12-23', qty: 53 }, { manualId: 'man_acc_2026_12_28', price: '$575.68 MXN', date: '2026-12-28', qty: 53 }, { manualId: 'man_acc_2026_12_29', price: '$577.54 MXN', date: '2026-12-29', qty: 53 }, { manualId: 'man_acc_2026_12_30', price: '$576.77 MXN', date: '2026-12-30', qty: 51 }, { manualId: 'man_acc_2026_12_31', price: '$580.19 MXN', date: '2026-12-31', qty: 51 }],
  109: [_h(OCT, 723.95, OCTd, 8), _h(JUL, 661.68, JULd, 1), { manualId: 'man_acc_2026_09_29', price: '$517.40 MXN', date: '2026-09-29', qty: 20 }],
  110: [_h(OCT, 621.04, OCTd, 5), _h(JUN18, 558.31, JUN18d, 6), { manualId: 'man_acc_otca_2026_10_30', price: '$611.11 MXN', date: '2026-10-30', qty: 6 }, { manualId: 'man_acc_otca_2026_11_06', price: '$607.86 MXN', date: '2026-11-06', qty: 6 }, { manualId: 'man_acc_otca_2026_11_13', price: '$604.74 MXN', date: '2026-11-13', qty: 6 }, { manualId: 'man_acc_otca_2026_11_20', price: '$618.00 MXN', date: '2026-11-20', qty: 6 }, { manualId: 'man_acc_otca_2026_11_27', price: '$640.52 MXN', date: '2026-11-27', qty: 6 }, { manualId: 'man_acc_otca_2026_12_04', price: '$639.12 MXN', date: '2026-12-04', qty: 6 }, { manualId: 'man_acc_otca_2026_12_11', price: '$645.39 MXN', date: '2026-12-11', qty: 6 }, { manualId: 'man_acc_otca_2026_12_18', price: '$647.19 MXN', date: '2026-12-18', qty: 6 }, { manualId: 'man_acc_otca_2026_12_24', price: '$648.43 MXN', date: '2026-12-24', qty: 6 }, { manualId: 'man_acc_otca_2026_12_31', price: '$646.85 MXN', date: '2026-12-31', qty: 6 }],
  111: [_h(SEP, 1054.65, SEPd, 8), _h(OCT, 1053.55, OCTd, 40), _h(JUN18, 947.12, JUN18d, 4), _h(S11, 935.17, S11d, 26), _h(S14, 935.09, S14d, 26), _h(S15, 943.74, S15d, 26), _h(S18, 947.01, S18d, 26), _h(S22, 948.84, S22d, 22), _h(S25, 972.1, S25d, 22), { manualId: 'man_acc_2026_10_01', price: '$995.61 MXN', date: '2026-10-01', qty: 22 }, { manualId: 'man_acc_2026_10_02', price: '$1,012.12 MXN', date: '2026-10-02', qty: 22 }, { manualId: 'man_acc_2026_10_05', price: '$1,002.29 MXN', date: '2026-10-05', qty: 22 }, { manualId: 'man_acc_2026_10_06', price: '$999.20 MXN', date: '2026-10-06', qty: 22 }, { manualId: 'man_acc_2026_10_07', price: '$989.98 MXN', date: '2026-10-07', qty: 22 }, { manualId: 'man_acc_2026_10_09', price: '$998.02 MXN', date: '2026-10-09', qty: 22 }, { manualId: 'man_acc_2026_10_13', price: '$1,005.81 MXN', date: '2026-10-13', qty: 22 }, { manualId: 'man_acc_2026_10_15', price: '$1,018.73 MXN', date: '2026-10-15', qty: 22 }, { manualId: 'man_acc_2026_10_16', price: '$1,015.22 MXN', date: '2026-10-16', qty: 22 }, { manualId: 'man_acc_2026_10_19', price: '$1,018.96 MXN', date: '2026-10-19', qty: 22 }, { manualId: 'man_acc_2026_10_20', price: '$1,015.23 MXN', date: '2026-10-20', qty: 22 }, { manualId: 'man_acc_2026_10_21', price: '$1,014.94 MXN', date: '2026-10-21', qty: 22 }, { manualId: 'man_acc_2026_10_22', price: '$1,027.20 MXN', date: '2026-10-22', qty: 22 }, { manualId: 'man_acc_2026_10_23', price: '$1,030.40 MXN', date: '2026-10-23', qty: 22 }, { manualId: 'man_acc_2026_10_26', price: '$1,028.55 MXN', date: '2026-10-26', qty: 22 }, { manualId: 'man_acc_2026_10_27', price: '$1,023.75 MXN', date: '2026-10-27', qty: 22 }, { manualId: 'man_acc_otca_2026_10_30', price: '$1,036.70 MXN', date: '2026-10-30', qty: 4 }, { manualId: 'man_acc_2026_10_30', price: '$1,036.70 MXN', date: '2026-10-30', qty: 20 }, { manualId: 'man_acc_2026_11_03', price: '$1,035.67 MXN', date: '2026-11-03', qty: 20 }, { manualId: 'man_acc_2026_11_04', price: '$1,033.63 MXN', date: '2026-11-04', qty: 18 }, { manualId: 'man_acc_2026_11_05', price: '$1,026.43 MXN', date: '2026-11-05', qty: 18 }, { manualId: 'man_acc_2026_11_06', price: '$1,031.18 MXN', date: '2026-11-06', qty: 17 }, { manualId: 'man_acc_otca_2026_11_06', price: '$1,031.18 MXN', date: '2026-11-06', qty: 4 }, { manualId: 'man_acc_2026_11_09', price: '$1,026.50 MXN', date: '2026-11-09', qty: 17 }, { manualId: 'man_acc_2026_11_10', price: '$1,024.77 MXN', date: '2026-11-10', qty: 17 }, { manualId: 'man_acc_2026_11_11', price: '$1,028.60 MXN', date: '2026-11-11', qty: 17 }, { manualId: 'man_acc_2026_11_12', price: '$1,025.92 MXN', date: '2026-11-12', qty: 15 }, { manualId: 'man_acc_2026_11_13', price: '$1,025.90 MXN', date: '2026-11-13', qty: 15 }, { manualId: 'man_acc_otca_2026_11_13', price: '$1,025.90 MXN', date: '2026-11-13', qty: 2 }, { manualId: 'man_acc_2026_11_17', price: '$1,022.24 MXN', date: '2026-11-17', qty: 15 }, { manualId: 'man_acc_2026_11_18', price: '$1,017.57 MXN', date: '2026-11-18', qty: 15 }, { manualId: 'man_acc_2026_11_19', price: '$1,028.84 MXN', date: '2026-11-19', qty: 13 }, { manualId: 'man_acc_2026_11_20', price: '$1,048.39 MXN', date: '2026-11-20', qty: 13 }, { manualId: 'man_acc_otca_2026_11_20', price: '$1,048.39 MXN', date: '2026-11-20', qty: 2 }, { manualId: 'man_acc_2026_11_23', price: '$1,048.16 MXN', date: '2026-11-23', qty: 11 }, { manualId: 'man_acc_2026_11_24', price: '$1,055.98 MXN', date: '2026-11-24', qty: 11 }, { manualId: 'man_acc_2026_11_25', price: '$1,067.11 MXN', date: '2026-11-25', qty: 11 }, { manualId: 'man_acc_2026_11_26', price: '$1,085.69 MXN', date: '2026-11-26', qty: 11 }, { manualId: 'man_acc_2026_11_27', price: '$1,086.59 MXN', date: '2026-11-27', qty: 11 }, { manualId: 'man_acc_otca_2026_11_27', price: '$1,086.59 MXN', date: '2026-11-27', qty: 2 }, { manualId: 'man_acc_2026_12_01', price: '$1,086.95 MXN', date: '2026-12-01', qty: 8 }, { manualId: 'man_acc_2026_12_03', price: '$1,080.66 MXN', date: '2026-12-03', qty: 8 }, { manualId: 'man_acc_2026_12_04', price: '$1,084.21 MXN', date: '2026-12-04', qty: 8 }, { manualId: 'man_acc_otca_2026_12_04', price: '$1,084.21 MXN', date: '2026-12-04', qty: 2 }, { manualId: 'man_acc_2026_12_07', price: '$1,087.82 MXN', date: '2026-12-07', qty: 8 }, { manualId: 'man_acc_2026_12_08', price: '$1,092.05 MXN', date: '2026-12-08', qty: 8 }, { manualId: 'man_acc_2026_12_09', price: '$1,097.36 MXN', date: '2026-12-09', qty: 8 }, { manualId: 'man_acc_2026_12_10', price: '$1,088.72 MXN', date: '2026-12-10', qty: 6 }, { manualId: 'man_acc_2026_12_11', price: '$1,094.85 MXN', date: '2026-12-11', qty: 6 }, { manualId: 'man_acc_otca_2026_12_11', price: '$1,094.85 MXN', date: '2026-12-11', qty: 2 }, { manualId: 'man_acc_2026_12_14', price: '$1,097.71 MXN', date: '2026-12-14', qty: 4 }, { manualId: 'man_acc_2026_12_15', price: '$1,095.03 MXN', date: '2026-12-15', qty: 4 }, { manualId: 'man_acc_2026_12_16', price: '$1,095.04 MXN', date: '2026-12-16', qty: 4 }, { manualId: 'man_acc_2026_12_17', price: '$1,100.13 MXN', date: '2026-12-17', qty: 4 }, { manualId: 'man_acc_2026_12_18', price: '$1,097.91 MXN', date: '2026-12-18', qty: 4 }, { manualId: 'man_acc_otca_2026_12_18', price: '$1,097.91 MXN', date: '2026-12-18', qty: 2 }, { manualId: 'man_acc_2026_12_21', price: '$1,107.11 MXN', date: '2026-12-21', qty: 4 }, { manualId: 'man_acc_2026_12_22', price: '$1,098.98 MXN', date: '2026-12-22', qty: 4 }, { manualId: 'man_acc_2026_12_23', price: '$1,100.02 MXN', date: '2026-12-23', qty: 4 }, { manualId: 'man_acc_otca_2026_12_24', price: '$1,100.02 MXN', date: '2026-12-24', qty: 2 }, { manualId: 'man_acc_2026_12_28', price: '$1,093.79 MXN', date: '2026-12-28', qty: 4 }, { manualId: 'man_acc_2026_12_29', price: '$1,097.33 MXN', date: '2026-12-29', qty: 4 }, { manualId: 'man_acc_2026_12_30', price: '$1,095.86 MXN', date: '2026-12-30', qty: 32 }, { manualId: 'man_acc_2026_12_31', price: '$1,102.37 MXN', date: '2026-12-31', qty: 32 }, { manualId: 'man_acc_otca_2026_12_31', price: '$1,097.33 MXN', date: '2026-12-31', qty: 2 }],
  112: [_h(SEP, 701.44, SEPd, 5), _h(OCT, 693.12, OCTd, 42), _h(S11, 615.24, S11d, 19), _h(S14, 615.19, S14d, 19), _h(S15, 620.88, S15d, 19), _h(S18, 623.04, S18d, 19), _h(S22, 624.24, S22d, 19), _h(S25, 639.54, S25d, 19), { manualId: 'man_acc_2026_09_29', price: '$983.06 MXN', date: '2026-09-29', qty: 22 }, { manualId: 'man_acc_2026_10_01', price: '$655.01 MXN', date: '2026-10-01', qty: 17 }, { manualId: 'man_acc_2026_10_02', price: '$665.87 MXN', date: '2026-10-02', qty: 17 }, { manualId: 'man_acc_2026_10_05', price: '$659.40 MXN', date: '2026-10-05', qty: 17 }, { manualId: 'man_acc_2026_10_06', price: '$657.37 MXN', date: '2026-10-06', qty: 17 }, { manualId: 'man_acc_2026_10_07', price: '$651.30 MXN', date: '2026-10-07', qty: 15 }, { manualId: 'man_acc_2026_10_09', price: '$656.59 MXN', date: '2026-10-09', qty: 15 }, { manualId: 'man_acc_2026_10_13', price: '$661.71 MXN', date: '2026-10-13', qty: 14 }, { manualId: 'man_acc_2026_10_15', price: '$670.22 MXN', date: '2026-10-15', qty: 14 }, { manualId: 'man_acc_2026_10_16', price: '$667.91 MXN', date: '2026-10-16', qty: 14 }, { manualId: 'man_acc_2026_10_19', price: '$670.37 MXN', date: '2026-10-19', qty: 14 }, { manualId: 'man_acc_2026_10_20', price: '$667.92 MXN', date: '2026-10-20', qty: 14 }, { manualId: 'man_acc_2026_10_21', price: '$667.73 MXN', date: '2026-10-21', qty: 14 }, { manualId: 'man_acc_2026_10_22', price: '$675.79 MXN', date: '2026-10-22', qty: 14 }, { manualId: 'man_acc_2026_10_23', price: '$677.89 MXN', date: '2026-10-23', qty: 14 }, { manualId: 'man_acc_2026_10_26', price: '$676.68 MXN', date: '2026-10-26', qty: 14 }, { manualId: 'man_acc_2026_10_27', price: '$673.52 MXN', date: '2026-10-27', qty: 14 }, { manualId: 'man_acc_2026_10_30', price: '$682.04 MXN', date: '2026-10-30', qty: 14 }, { manualId: 'man_acc_2026_11_03', price: '$681.36 MXN', date: '2026-11-03', qty: 14 }, { manualId: 'man_acc_2026_11_04', price: '$680.02 MXN', date: '2026-11-04', qty: 14 }, { manualId: 'man_acc_2026_11_05', price: '$675.28 MXN', date: '2026-11-05', qty: 14 }, { manualId: 'man_acc_2026_11_06', price: '$678.41 MXN', date: '2026-11-06', qty: 14 }, { manualId: 'man_acc_2026_11_09', price: '$675.33 MXN', date: '2026-11-09', qty: 14 }, { manualId: 'man_acc_2026_11_10', price: '$674.19 MXN', date: '2026-11-10', qty: 14 }, { manualId: 'man_acc_2026_11_11', price: '$676.71 MXN', date: '2026-11-11', qty: 14 }, { manualId: 'man_acc_2026_11_12', price: '$674.95 MXN', date: '2026-11-12', qty: 14 }, { manualId: 'man_acc_2026_11_13', price: '$674.93 MXN', date: '2026-11-13', qty: 14 }, { manualId: 'man_acc_2026_11_17', price: '$672.53 MXN', date: '2026-11-17', qty: 14 }, { manualId: 'man_acc_2026_11_18', price: '$669.45 MXN', date: '2026-11-18', qty: 14 }, { manualId: 'man_acc_2026_11_19', price: '$676.87 MXN', date: '2026-11-19', qty: 14 }, { manualId: 'man_acc_2026_11_20', price: '$689.73 MXN', date: '2026-11-20', qty: 14 }, { manualId: 'man_acc_2026_11_23', price: '$689.58 MXN', date: '2026-11-23', qty: 14 }, { manualId: 'man_acc_2026_11_24', price: '$694.72 MXN', date: '2026-11-24', qty: 14 }, { manualId: 'man_acc_2026_11_25', price: '$702.05 MXN', date: '2026-11-25', qty: 14 }, { manualId: 'man_acc_2026_11_26', price: '$714.27 MXN', date: '2026-11-26', qty: 14 }, { manualId: 'man_acc_2026_11_27', price: '$714.86 MXN', date: '2026-11-27', qty: 14 }, { manualId: 'man_acc_2026_12_01', price: '$715.10 MXN', date: '2026-12-01', qty: 14 }, { manualId: 'man_acc_2026_12_02', price: '$712.43 MXN', date: '2026-12-02', qty: 14 }, { manualId: 'man_acc_2026_12_03', price: '$710.96 MXN', date: '2026-12-03', qty: 14 }, { manualId: 'man_acc_2026_12_04', price: '$713.30 MXN', date: '2026-12-04', qty: 14 }, { manualId: 'man_acc_2026_12_07', price: '$715.67 MXN', date: '2026-12-07', qty: 12 }, { manualId: 'man_acc_2026_12_08', price: '$718.46 MXN', date: '2026-12-08', qty: 8 }, { manualId: 'man_acc_2026_12_09', price: '$721.95 MXN', date: '2026-12-09', qty: 8 }, { manualId: 'man_acc_2026_12_10', price: '$716.26 MXN', date: '2026-12-10', qty: 8 }, { manualId: 'man_acc_2026_12_11', price: '$720.30 MXN', date: '2026-12-11', qty: 6 }, { manualId: 'man_acc_2026_12_14', price: '$722.18 MXN', date: '2026-12-14', qty: 6 }, { manualId: 'man_acc_2026_12_15', price: '$720.41 MXN', date: '2026-12-15', qty: 6 }, { manualId: 'man_acc_2026_12_16', price: '$720.42 MXN', date: '2026-12-16', qty: 6 }, { manualId: 'man_acc_2026_12_17', price: '$723.77 MXN', date: '2026-12-17', qty: 6 }, { manualId: 'man_acc_2026_12_18', price: '$722.31 MXN', date: '2026-12-18', qty: 6 }, { manualId: 'man_acc_2026_12_21', price: '$728.36 MXN', date: '2026-12-21', qty: 6 }, { manualId: 'man_acc_2026_12_22', price: '$723.01 MXN', date: '2026-12-22', qty: 4 }, { manualId: 'man_acc_2026_12_23', price: '$723.69 MXN', date: '2026-12-23', qty: 4 }, { manualId: 'man_acc_2026_12_24', price: '$721.64 MXN', date: '2026-12-24', qty: 4 }, { manualId: 'man_acc_2026_12_28', price: '$719.60 MXN', date: '2026-12-28', qty: 4 }, { manualId: 'man_acc_2026_12_30', price: '$720.96 MXN', date: '2026-12-30', qty: 11 }, { manualId: 'man_acc_2026_12_31', price: '$725.24 MXN', date: '2026-12-31', qty: 11 }],
  113: [_h(OCT, 543.41, OCTd, 70), _h(JUN, 488.85, JUNd, 1)],
  114: [_h(OCT, 368.86, OCTd, 36), _h(JUN, 368.86, JUNd, 36), _h(JUL, 368.86, JULd, 36), _h(S11, 368.86, S11d, 36), _h(S14, 368.86, S14d, 36), _h(S15, 368.86, S15d, 36), _h(S18, 368.86, S18d, 36), _h(S22, 368.86, S22d, 36), _h(S25, 368.86, S25d, 36), { manualId: 'man_acc_2026_10_01', price: '$368.86 MXN', date: '2026-10-01', qty: 36 }, { manualId: 'man_acc_2026_10_02', price: '$368.86 MXN', date: '2026-10-02', qty: 36 }, { manualId: 'man_acc_2026_10_05', price: '$368.86 MXN', date: '2026-10-05', qty: 36 }, { manualId: 'man_acc_2026_10_06', price: '$368.86 MXN', date: '2026-10-06', qty: 36 }, { manualId: 'man_acc_2026_10_07', price: '$368.86 MXN', date: '2026-10-07', qty: 36 }, { manualId: 'man_acc_2026_10_09', price: '$368.86 MXN', date: '2026-10-09', qty: 36 }, { manualId: 'man_acc_2026_10_13', price: '$368.86 MXN', date: '2026-10-13', qty: 36 }, { manualId: 'man_acc_2026_10_15', price: '$368.86 MXN', date: '2026-10-15', qty: 36 }, { manualId: 'man_acc_2026_10_16', price: '$368.86 MXN', date: '2026-10-16', qty: 36 }, { manualId: 'man_acc_2026_10_19', price: '$368.86 MXN', date: '2026-10-19', qty: 36 }, { manualId: 'man_acc_2026_10_20', price: '$368.86 MXN', date: '2026-10-20', qty: 36 }, { manualId: 'man_acc_2026_10_21', price: '$368.86 MXN', date: '2026-10-21', qty: 36 }, { manualId: 'man_acc_2026_10_22', price: '$368.86 MXN', date: '2026-10-22', qty: 36 }, { manualId: 'man_acc_2026_10_23', price: '$368.86 MXN', date: '2026-10-23', qty: 36 }, { manualId: 'man_acc_2026_10_26', price: '$368.86 MXN', date: '2026-10-26', qty: 36 }, { manualId: 'man_acc_2026_10_27', price: '$368.86 MXN', date: '2026-10-27', qty: 36 }, { manualId: 'man_acc_2026_10_30', price: '$368.86 MXN', date: '2026-10-30', qty: 36 }, { manualId: 'man_acc_2026_11_03', price: '$368.86 MXN', date: '2026-11-03', qty: 36 }, { manualId: 'man_acc_2026_11_04', price: '$368.86 MXN', date: '2026-11-04', qty: 36 }, { manualId: 'man_acc_2026_11_05', price: '$368.86 MXN', date: '2026-11-05', qty: 36 }, { manualId: 'man_acc_2026_11_06', price: '$368.86 MXN', date: '2026-11-06', qty: 36 }, { manualId: 'man_acc_2026_11_09', price: '$368.86 MXN', date: '2026-11-09', qty: 36 }, { manualId: 'man_acc_2026_11_10', price: '$368.86 MXN', date: '2026-11-10', qty: 36 }, { manualId: 'man_acc_2026_11_11', price: '$368.86 MXN', date: '2026-11-11', qty: 36 }, { manualId: 'man_acc_2026_11_12', price: '$368.86 MXN', date: '2026-11-12', qty: 36 }, { manualId: 'man_acc_2026_11_13', price: '$368.86 MXN', date: '2026-11-13', qty: 36 }, { manualId: 'man_acc_2026_11_17', price: '$368.86 MXN', date: '2026-11-17', qty: 36 }, { manualId: 'man_acc_2026_11_18', price: '$368.86 MXN', date: '2026-11-18', qty: 36 }, { manualId: 'man_acc_2026_11_19', price: '$368.86 MXN', date: '2026-11-19', qty: 36 }, { manualId: 'man_acc_2026_11_20', price: '$368.86 MXN', date: '2026-11-20', qty: 36 }, { manualId: 'man_acc_2026_11_23', price: '$368.86 MXN', date: '2026-11-23', qty: 36 }, { manualId: 'man_acc_2026_11_24', price: '$368.86 MXN', date: '2026-11-24', qty: 36 }, { manualId: 'man_acc_2026_11_25', price: '$368.86 MXN', date: '2026-11-25', qty: 36 }, { manualId: 'man_acc_2026_11_26', price: '$368.86 MXN', date: '2026-11-26', qty: 36 }, { manualId: 'man_acc_2026_11_27', price: '$368.86 MXN', date: '2026-11-27', qty: 36 }, { manualId: 'man_acc_2026_12_01', price: '$368.86 MXN', date: '2026-12-01', qty: 36 }, { manualId: 'man_acc_2026_12_02', price: '$368.86 MXN', date: '2026-12-02', qty: 36 }, { manualId: 'man_acc_2026_12_03', price: '$368.86 MXN', date: '2026-12-03', qty: 36 }, { manualId: 'man_acc_2026_12_04', price: '$368.86 MXN', date: '2026-12-04', qty: 36 }, { manualId: 'man_acc_2026_12_07', price: '$368.86 MXN', date: '2026-12-07', qty: 36 }, { manualId: 'man_acc_2026_12_08', price: '$368.86 MXN', date: '2026-12-08', qty: 36 }, { manualId: 'man_acc_2026_12_09', price: '$368.86 MXN', date: '2026-12-09', qty: 36 }, { manualId: 'man_acc_2026_12_10', price: '$368.86 MXN', date: '2026-12-10', qty: 36 }, { manualId: 'man_acc_2026_12_11', price: '$368.86 MXN', date: '2026-12-11', qty: 36 }, { manualId: 'man_acc_2026_12_14', price: '$368.86 MXN', date: '2026-12-14', qty: 36 }, { manualId: 'man_acc_2026_12_15', price: '$368.86 MXN', date: '2026-12-15', qty: 36 }, { manualId: 'man_acc_2026_12_16', price: '$368.86 MXN', date: '2026-12-16', qty: 36 }, { manualId: 'man_acc_2026_12_17', price: '$368.86 MXN', date: '2026-12-17', qty: 36 }, { manualId: 'man_acc_2026_12_18', price: '$368.86 MXN', date: '2026-12-18', qty: 36 }, { manualId: 'man_acc_2026_12_21', price: '$368.86 MXN', date: '2026-12-21', qty: 36 }, { manualId: 'man_acc_2026_12_22', price: '$368.86 MXN', date: '2026-12-22', qty: 36 }, { manualId: 'man_acc_2026_12_23', price: '$368.86 MXN', date: '2026-12-23', qty: 36 }, { manualId: 'man_acc_2026_12_24', price: '$368.86 MXN', date: '2026-12-24', qty: 36 }, { manualId: 'man_acc_2026_12_28', price: '$368.86 MXN', date: '2026-12-28', qty: 36 }, { manualId: 'man_acc_2026_12_29', price: '$368.86 MXN', date: '2026-12-29', qty: 36 }, { manualId: 'man_acc_2026_12_30', price: '$368.86 MXN', date: '2026-12-30', qty: 36 }, { manualId: 'man_acc_2026_12_31', price: '$368.86 MXN', date: '2026-12-31', qty: 36 }],
  115: [_h(OCT, 546.2, OCTd, 18), _h(JUN, 546.2, JUNd, 18), _h(JUL, 546.20, JULd, 18), _h(S11, 546.20, S11d, 18), _h(S14, 546.20, S14d, 18), _h(S15, 546.2, S15d, 18), _h(S18, 546.20, S18d, 18), _h(S22, 546.2, S22d, 18), _h(S25, 546.2, S25d, 18), { manualId: 'man_acc_2026_09_29', price: '$368.86 MXN', date: '2026-09-29', qty: 36 }, { manualId: 'man_acc_2026_10_01', price: '$546.20 MXN', date: '2026-10-01', qty: 18 }, { manualId: 'man_acc_2026_10_02', price: '$546.20 MXN', date: '2026-10-02', qty: 18 }, { manualId: 'man_acc_2026_10_05', price: '$546.20 MXN', date: '2026-10-05', qty: 18 }, { manualId: 'man_acc_2026_10_06', price: '$546.20 MXN', date: '2026-10-06', qty: 18 }, { manualId: 'man_acc_2026_10_07', price: '$546.20 MXN', date: '2026-10-07', qty: 18 }, { manualId: 'man_acc_2026_10_09', price: '$546.20 MXN', date: '2026-10-09', qty: 18 }, { manualId: 'man_acc_2026_10_13', price: '$546.20 MXN', date: '2026-10-13', qty: 18 }, { manualId: 'man_acc_2026_10_15', price: '$546.20 MXN', date: '2026-10-15', qty: 18 }, { manualId: 'man_acc_2026_10_16', price: '$546.20 MXN', date: '2026-10-16', qty: 18 }, { manualId: 'man_acc_2026_10_19', price: '$546.20 MXN', date: '2026-10-19', qty: 18 }, { manualId: 'man_acc_2026_10_20', price: '$546.20 MXN', date: '2026-10-20', qty: 18 }, { manualId: 'man_acc_2026_10_21', price: '$546.20 MXN', date: '2026-10-21', qty: 18 }, { manualId: 'man_acc_2026_10_22', price: '$546.20 MXN', date: '2026-10-22', qty: 18 }, { manualId: 'man_acc_2026_10_23', price: '$546.20 MXN', date: '2026-10-23', qty: 16 }, { manualId: 'man_acc_2026_10_26', price: '$546.20 MXN', date: '2026-10-26', qty: 16 }, { manualId: 'man_acc_2026_10_27', price: '$546.20 MXN', date: '2026-10-27', qty: 16 }, { manualId: 'man_acc_2026_10_30', price: '$546.20 MXN', date: '2026-10-30', qty: 16 }, { manualId: 'man_acc_2026_11_03', price: '$546.20 MXN', date: '2026-11-03', qty: 16 }, { manualId: 'man_acc_2026_11_04', price: '$546.20 MXN', date: '2026-11-04', qty: 16 }, { manualId: 'man_acc_2026_11_05', price: '$546.20 MXN', date: '2026-11-05', qty: 16 }, { manualId: 'man_acc_2026_11_06', price: '$546.20 MXN', date: '2026-11-06', qty: 16 }, { manualId: 'man_acc_2026_11_09', price: '$546.20 MXN', date: '2026-11-09', qty: 16 }, { manualId: 'man_acc_2026_11_10', price: '$546.20 MXN', date: '2026-11-10', qty: 16 }, { manualId: 'man_acc_2026_11_11', price: '$546.20 MXN', date: '2026-11-11', qty: 16 }, { manualId: 'man_acc_2026_11_12', price: '$546.20 MXN', date: '2026-11-12', qty: 16 }, { manualId: 'man_acc_2026_11_13', price: '$546.20 MXN', date: '2026-11-13', qty: 16 }, { manualId: 'man_acc_2026_11_17', price: '$546.20 MXN', date: '2026-11-17', qty: 16 }, { manualId: 'man_acc_2026_11_18', price: '$546.20 MXN', date: '2026-11-18', qty: 16 }, { manualId: 'man_acc_2026_11_19', price: '$546.20 MXN', date: '2026-11-19', qty: 16 }, { manualId: 'man_acc_2026_11_20', price: '$546.20 MXN', date: '2026-11-20', qty: 16 }, { manualId: 'man_acc_2026_11_23', price: '$546.20 MXN', date: '2026-11-23', qty: 16 }, { manualId: 'man_acc_2026_11_24', price: '$546.20 MXN', date: '2026-11-24', qty: 16 }, { manualId: 'man_acc_2026_11_25', price: '$546.20 MXN', date: '2026-11-25', qty: 16 }, { manualId: 'man_acc_2026_11_26', price: '$546.20 MXN', date: '2026-11-26', qty: 16 }, { manualId: 'man_acc_2026_11_27', price: '$546.20 MXN', date: '2026-11-27', qty: 16 }, { manualId: 'man_acc_2026_12_01', price: '$546.20 MXN', date: '2026-12-01', qty: 16 }, { manualId: 'man_acc_2026_12_02', price: '$546.20 MXN', date: '2026-12-02', qty: 16 }, { manualId: 'man_acc_2026_12_03', price: '$546.20 MXN', date: '2026-12-03', qty: 16 }, { manualId: 'man_acc_2026_12_04', price: '$546.20 MXN', date: '2026-12-04', qty: 16 }, { manualId: 'man_acc_2026_12_07', price: '$546.20 MXN', date: '2026-12-07', qty: 16 }, { manualId: 'man_acc_2026_12_08', price: '$546.20 MXN', date: '2026-12-08', qty: 16 }, { manualId: 'man_acc_2026_12_09', price: '$546.20 MXN', date: '2026-12-09', qty: 16 }, { manualId: 'man_acc_2026_12_10', price: '$546.20 MXN', date: '2026-12-10', qty: 16 }, { manualId: 'man_acc_2026_12_11', price: '$546.20 MXN', date: '2026-12-11', qty: 16 }, { manualId: 'man_acc_2026_12_14', price: '$546.20 MXN', date: '2026-12-14', qty: 16 }, { manualId: 'man_acc_2026_12_15', price: '$546.20 MXN', date: '2026-12-15', qty: 16 }, { manualId: 'man_acc_2026_12_16', price: '$546.20 MXN', date: '2026-12-16', qty: 16 }, { manualId: 'man_acc_2026_12_17', price: '$546.20 MXN', date: '2026-12-17', qty: 16 }, { manualId: 'man_acc_2026_12_18', price: '$546.20 MXN', date: '2026-12-18', qty: 16 }, { manualId: 'man_acc_2026_12_21', price: '$546.20 MXN', date: '2026-12-21', qty: 16 }, { manualId: 'man_acc_2026_12_22', price: '$546.20 MXN', date: '2026-12-22', qty: 16 }, { manualId: 'man_acc_2026_12_23', price: '$546.20 MXN', date: '2026-12-23', qty: 16 }, { manualId: 'man_acc_2026_12_24', price: '$546.20 MXN', date: '2026-12-24', qty: 16 }, { manualId: 'man_acc_2026_12_28', price: '$546.20 MXN', date: '2026-12-28', qty: 16 }, { manualId: 'man_acc_2026_12_29', price: '$546.20 MXN', date: '2026-12-29', qty: 16 }, { manualId: 'man_acc_2026_12_30', price: '$546.20 MXN', date: '2026-12-30', qty: 16 }, { manualId: 'man_acc_2026_12_31', price: '$546.20 MXN', date: '2026-12-31', qty: 16 }],
  116: [_h(OCT, 9426.46, OCTd, 5), _h(JUN, 8479.99, JUNd, 5), _h(JUL, 8615.57, JULd, 5), _h(S11, 8367.29, S11d, 5), _h(S14, 8366.56, S14d, 5), _h(S15, 8443.96, S15d, 5), _h(S18, 8473.29, S18d, 5), _h(S22, 8489.61, S22d, 5), _h(S25, 8697.75, S25d, 5), { manualId: 'man_acc_2026_09_29', price: '$8,795.76 MXN', date: '2026-09-29', qty: 5 }, { manualId: 'man_acc_2026_10_01', price: '$8,908.12 MXN', date: '2026-10-01', qty: 5 }, { manualId: 'man_acc_2026_10_02', price: '$9,055.82 MXN', date: '2026-10-02', qty: 5 }, { manualId: 'man_acc_2026_10_05', price: '$8,967.82 MXN', date: '2026-10-05', qty: 5 }, { manualId: 'man_acc_2026_10_06', price: '$8,940.21 MXN', date: '2026-10-06', qty: 5 }, { manualId: 'man_acc_2026_10_07', price: '$8,857.73 MXN', date: '2026-10-07', qty: 5 }, { manualId: 'man_acc_2026_10_09', price: '$8,929.61 MXN', date: '2026-10-09', qty: 5 }, { manualId: 'man_acc_2026_10_13', price: '$8,999.32 MXN', date: '2026-10-13', qty: 5 }, { manualId: 'man_acc_2026_10_15', price: '$9,114.98 MXN', date: '2026-10-15', qty: 5 }, { manualId: 'man_acc_2026_10_16', price: '$9,083.52 MXN', date: '2026-10-16', qty: 5 }, { manualId: 'man_acc_2026_10_19', price: '$9,117.05 MXN', date: '2026-10-19', qty: 5 }, { manualId: 'man_acc_2026_10_20', price: '$9,083.67 MXN', date: '2026-10-20', qty: 5 }, { manualId: 'man_acc_2026_10_21', price: '$9,081.06 MXN', date: '2026-10-21', qty: 5 }, { manualId: 'man_acc_2026_10_22', price: '$9,190.75 MXN', date: '2026-10-22', qty: 5 }, { manualId: 'man_acc_2026_10_23', price: '$9,219.35 MXN', date: '2026-10-23', qty: 5 }, { manualId: 'man_acc_2026_10_26', price: '$9,202.83 MXN', date: '2026-10-26', qty: 5 }, { manualId: 'man_acc_2026_10_27', price: '$9,159.84 MXN', date: '2026-10-27', qty: 5 }, { manualId: 'man_acc_2026_10_30', price: '$9,275.70 MXN', date: '2026-10-30', qty: 5 }, { manualId: 'man_acc_2026_11_03', price: '$9,266.53 MXN', date: '2026-11-03', qty: 5 }, { manualId: 'man_acc_2026_11_04', price: '$9,248.29 MXN', date: '2026-11-04', qty: 5 }, { manualId: 'man_acc_2026_11_05', price: '$9,183.85 MXN', date: '2026-11-05', qty: 5 }, { manualId: 'man_acc_2026_11_06', price: '$9,226.35 MXN', date: '2026-11-06', qty: 5 }, { manualId: 'man_acc_2026_11_09', price: '$9,184.44 MXN', date: '2026-11-09', qty: 5 }, { manualId: 'man_acc_2026_11_10', price: '$9,168.96 MXN', date: '2026-11-10', qty: 5 }, { manualId: 'man_acc_2026_11_11', price: '$9,203.23 MXN', date: '2026-11-11', qty: 5 }, { manualId: 'man_acc_2026_11_12', price: '$9,179.27 MXN', date: '2026-11-12', qty: 5 }, { manualId: 'man_acc_2026_11_13', price: '$9,179.07 MXN', date: '2026-11-13', qty: 5 }, { manualId: 'man_acc_2026_11_17', price: '$9,146.38 MXN', date: '2026-11-17', qty: 5 }, { manualId: 'man_acc_2026_11_18', price: '$9,104.58 MXN', date: '2026-11-18', qty: 5 }, { manualId: 'man_acc_2026_11_19', price: '$9,205.44 MXN', date: '2026-11-19', qty: 5 }, { manualId: 'man_acc_2026_11_20', price: '$9,380.31 MXN', date: '2026-11-20', qty: 5 }, { manualId: 'man_acc_2026_11_23', price: '$9,378.24 MXN', date: '2026-11-23', qty: 5 }, { manualId: 'man_acc_2026_11_24', price: '$9,448.25 MXN', date: '2026-11-24', qty: 5 }, { manualId: 'man_acc_2026_11_25', price: '$9,547.83 MXN', date: '2026-11-25', qty: 5 }, { manualId: 'man_acc_2026_11_26', price: '$9,714.07 MXN', date: '2026-11-26', qty: 5 }, { manualId: 'man_acc_2026_11_27', price: '$9,722.11 MXN', date: '2026-11-27', qty: 5 }, { manualId: 'man_acc_2026_12_01', price: '$9,725.31 MXN', date: '2026-12-01', qty: 5 }, { manualId: 'man_acc_2026_12_02', price: '$9,689.08 MXN', date: '2026-12-02', qty: 5 }, { manualId: 'man_acc_2026_12_03', price: '$9,669.06 MXN', date: '2026-12-03', qty: 5 }, { manualId: 'man_acc_2026_12_04', price: '$9,700.86 MXN', date: '2026-12-04', qty: 5 }, { manualId: 'man_acc_2026_12_07', price: '$9,733.15 MXN', date: '2026-12-07', qty: 5 }, { manualId: 'man_acc_2026_12_08', price: '$9,771.01 MXN', date: '2026-12-08', qty: 5 }, { manualId: 'man_acc_2026_12_09', price: '$9,818.49 MXN', date: '2026-12-09', qty: 5 }, { manualId: 'man_acc_2026_12_10', price: '$9,741.19 MXN', date: '2026-12-10', qty: 5 }, { manualId: 'man_acc_2026_12_11', price: '$9,796.06 MXN', date: '2026-12-11', qty: 5 }, { manualId: 'man_acc_2026_12_14', price: '$9,821.64 MXN', date: '2026-12-14', qty: 5 }, { manualId: 'man_acc_2026_12_15', price: '$9,797.64 MXN', date: '2026-12-15', qty: 5 }, { manualId: 'man_acc_2026_12_16', price: '$9,797.73 MXN', date: '2026-12-16', qty: 5 }, { manualId: 'man_acc_2026_12_17', price: '$9,843.24 MXN', date: '2026-12-17', qty: 5 }, { manualId: 'man_acc_2026_12_18', price: '$9,823.37 MXN', date: '2026-12-18', qty: 5 }, { manualId: 'man_acc_2026_12_21', price: '$9,905.70 MXN', date: '2026-12-21', qty: 5 }, { manualId: 'man_acc_2026_12_22', price: '$9,832.98 MXN', date: '2026-12-22', qty: 5 }, { manualId: 'man_acc_2026_12_23', price: '$9,842.25 MXN', date: '2026-12-23', qty: 5 }, { manualId: 'man_acc_2026_12_24', price: '$9,814.25 MXN', date: '2026-12-24', qty: 5 }, { manualId: 'man_acc_2026_12_28', price: '$9,786.54 MXN', date: '2026-12-28', qty: 5 }, { manualId: 'man_acc_2026_12_29', price: '$9,818.19 MXN', date: '2026-12-29', qty: 5 }, { manualId: 'man_acc_2026_12_30', price: '$9,805.03 MXN', date: '2026-12-30', qty: 5 }, { manualId: 'man_acc_2026_12_31', price: '$9,863.30 MXN', date: '2026-12-31', qty: 5 }],
  117: [_h(OCT, 6931.22, OCTd, 2), _h(JUN, 6235.29, JUNd, 1), _h(JUL, 6334.98, JULd, 1), _h(S11, 6152.42, S11d, 1), _h(S14, 6151.88, S14d, 1), _h(S15, 6208.79, S15d, 1), _h(S18, 6230.36, S18d, 1), _h(S22, 6242.36, S22d, 1), _h(S25, 6242.36, S25d, 0)],
  201: [_h(OCT, 29111.11, OCTd, 11), _h(JUL, 26606.91, JULd, 11), _h(S11, 25840.17, S11d, 10), _h(S14, 25837.89, S14d, 10), _h(S15, 26076.92, S15d, 10), _h(S18, 26167.51, S18d, 10), _h(S22, 26217.91, S22d, 10), _h(S25, 26860.71, S25d, 9), { manualId: 'man_acc_2026_09_29', price: '$27,163.38 MXN', date: '2026-09-29', qty: 9 }, { manualId: 'man_acc_2026_10_01', price: '$27,510.36 MXN', date: '2026-10-01', qty: 9 }, { manualId: 'man_acc_2026_10_02', price: '$27,966.50 MXN', date: '2026-10-02', qty: 9 }, { manualId: 'man_acc_2026_10_05', price: '$27,694.73 MXN', date: '2026-10-05', qty: 9 }, { manualId: 'man_acc_2026_10_06', price: '$27,609.47 MXN', date: '2026-10-06', qty: 9 }, { manualId: 'man_acc_2026_10_07', price: '$27,354.76 MXN', date: '2026-10-07', qty: 9 }, { manualId: 'man_acc_2026_10_09', price: '$27,576.74 MXN', date: '2026-10-09', qty: 9 }, { manualId: 'man_acc_2026_10_13', price: '$27,792.02 MXN', date: '2026-10-13', qty: 9 }, { manualId: 'man_acc_2026_10_15', price: '$28,149.20 MXN', date: '2026-10-15', qty: 9 }, { manualId: 'man_acc_2026_10_16', price: '$28,052.06 MXN', date: '2026-10-16', qty: 9 }, { manualId: 'man_acc_2026_10_19', price: '$28,155.59 MXN', date: '2026-10-19', qty: 9 }, { manualId: 'man_acc_2026_10_20', price: '$28,052.52 MXN', date: '2026-10-20', qty: 9 }, { manualId: 'man_acc_2026_10_21', price: '$28,044.45 MXN', date: '2026-10-21', qty: 9 }, { manualId: 'man_acc_2026_10_22', price: '$28,383.21 MXN', date: '2026-10-22', qty: 9 }, { manualId: 'man_acc_2026_10_23', price: '$28,471.51 MXN', date: '2026-10-23', qty: 9 }, { manualId: 'man_acc_2026_10_26', price: '$28,420.51 MXN', date: '2026-10-26', qty: 9 }, { manualId: 'man_acc_2026_10_27', price: '$28,287.75 MXN', date: '2026-10-27', qty: 9 }, { manualId: 'man_acc_2026_10_30', price: '$28,645.53 MXN', date: '2026-10-30', qty: 9 }, { manualId: 'man_acc_2026_11_03', price: '$28,617.21 MXN', date: '2026-11-03', qty: 9 }, { manualId: 'man_acc_2026_11_04', price: '$28,560.88 MXN', date: '2026-11-04', qty: 9 }, { manualId: 'man_acc_2026_11_05', price: '$28,361.89 MXN', date: '2026-11-05', qty: 9 }, { manualId: 'man_acc_2026_11_06', price: '$28,493.13 MXN', date: '2026-11-06', qty: 9 }, { manualId: 'man_acc_2026_11_09', price: '$28,363.72 MXN', date: '2026-11-09', qty: 9 }, { manualId: 'man_acc_2026_11_10', price: '$28,315.91 MXN', date: '2026-11-10', qty: 9 }, { manualId: 'man_acc_2026_11_11', price: '$28,421.73 MXN', date: '2026-11-11', qty: 9 }, { manualId: 'man_acc_2026_11_12', price: '$28,347.73 MXN', date: '2026-11-12', qty: 9 }, { manualId: 'man_acc_2026_11_13', price: '$28,347.12 MXN', date: '2026-11-13', qty: 9 }, { manualId: 'man_acc_2026_11_17', price: '$28,246.18 MXN', date: '2026-11-17', qty: 9 }, { manualId: 'man_acc_2026_11_18', price: '$28,117.07 MXN', date: '2026-11-18', qty: 9 }, { manualId: 'man_acc_2026_11_19', price: '$28,428.58 MXN', date: '2026-11-19', qty: 9 }, { manualId: 'man_acc_2026_11_20', price: '$28,968.61 MXN', date: '2026-11-20', qty: 9 }, { manualId: 'man_acc_2026_11_23', price: '$28,962.21 MXN', date: '2026-11-23', qty: 9 }, { manualId: 'man_acc_2026_11_24', price: '$29,178.41 MXN', date: '2026-11-24', qty: 9 }, { manualId: 'man_acc_2026_11_25', price: '$29,485.95 MXN', date: '2026-11-25', qty: 9 }, { manualId: 'man_acc_2026_11_26', price: '$29,999.34 MXN', date: '2026-11-26', qty: 9 }, { manualId: 'man_acc_2026_11_27', price: '$30,024.16 MXN', date: '2026-11-27', qty: 9 }, { manualId: 'man_acc_2026_12_01', price: '$30,034.05 MXN', date: '2026-12-01', qty: 9 }, { manualId: 'man_acc_2026_12_03', price: '$29,860.34 MXN', date: '2026-12-03', qty: 9 }, { manualId: 'man_acc_2026_12_04', price: '$29,958.54 MXN', date: '2026-12-04', qty: 9 }, { manualId: 'man_acc_2026_12_07', price: '$30,058.26 MXN', date: '2026-12-07', qty: 9 }, { manualId: 'man_acc_2026_12_08', price: '$30,175.19 MXN', date: '2026-12-08', qty: 9 }, { manualId: 'man_acc_2026_12_09', price: '$30,321.81 MXN', date: '2026-12-09', qty: 9 }, { manualId: 'man_acc_2026_12_10', price: '$30,083.08 MXN', date: '2026-12-10', qty: 9 }, { manualId: 'man_acc_2026_12_11', price: '$30,252.53 MXN', date: '2026-12-11', qty: 9 }, { manualId: 'man_acc_2026_12_14', price: '$30,331.55 MXN', date: '2026-12-14', qty: 8 }, { manualId: 'man_acc_2026_12_15', price: '$30,257.40 MXN', date: '2026-12-15', qty: 8 }, { manualId: 'man_acc_2026_12_16', price: '$30,257.71 MXN', date: '2026-12-16', qty: 8 }, { manualId: 'man_acc_2026_12_17', price: '$30,398.24 MXN', date: '2026-12-17', qty: 8 }, { manualId: 'man_acc_2026_12_18', price: '$30,336.88 MXN', date: '2026-12-18', qty: 8 }, { manualId: 'man_acc_2026_12_21', price: '$30,591.14 MXN', date: '2026-12-21', qty: 8 }, { manualId: 'man_acc_2026_12_22', price: '$30,366.57 MXN', date: '2026-12-22', qty: 8 }, { manualId: 'man_acc_2026_12_23', price: '$30,395.19 MXN', date: '2026-12-23', qty: 8 }, { manualId: 'man_acc_2026_12_28', price: '$30,223.15 MXN', date: '2026-12-28', qty: 8 }, { manualId: 'man_acc_2026_12_29', price: '$30,320.89 MXN', date: '2026-12-29', qty: 8 }, { manualId: 'man_acc_2026_12_30', price: '$30,280.24 MXN', date: '2026-12-30', qty: 8 }, { manualId: 'man_acc_2026_12_31', price: '$30,460.20 MXN', date: '2026-12-31', qty: 8 }],
  202: [_h(OCT, 24675.13, OCTd, 5), _h(JUL, 22552.52, JULd, 5), _h(S11, 21902.62, S11d, 5), _h(S14, 21900.69, S14d, 5), _h(S15, 22103.3, S15d, 5), _h(S18, 22180.08, S18d, 5), _h(S22, 22222.8, S22d, 5), _h(S25, 22767.65, S25d, 5), { manualId: 'man_acc_2026_09_29', price: '$23,024.20 MXN', date: '2026-09-29', qty: 5 }, { manualId: 'man_acc_2026_10_01', price: '$23,318.30 MXN', date: '2026-10-01', qty: 5 }, { manualId: 'man_acc_2026_10_02', price: '$23,704.94 MXN', date: '2026-10-02', qty: 5 }, { manualId: 'man_acc_2026_10_05', price: '$23,474.58 MXN', date: '2026-10-05', qty: 5 }, { manualId: 'man_acc_2026_10_06', price: '$23,402.31 MXN', date: '2026-10-06', qty: 5 }, { manualId: 'man_acc_2026_10_07', price: '$23,186.41 MXN', date: '2026-10-07', qty: 5 }, { manualId: 'man_acc_2026_10_09', price: '$23,374.57 MXN', date: '2026-10-09', qty: 5 }, { manualId: 'man_acc_2026_10_13', price: '$23,557.05 MXN', date: '2026-10-13', qty: 5 }, { manualId: 'man_acc_2026_10_15', price: '$23,859.80 MXN', date: '2026-10-15', qty: 5 }, { manualId: 'man_acc_2026_10_16', price: '$23,777.46 MXN', date: '2026-10-16', qty: 5 }, { manualId: 'man_acc_2026_10_19', price: '$23,865.22 MXN', date: '2026-10-19', qty: 5 }, { manualId: 'man_acc_2026_10_20', price: '$23,777.85 MXN', date: '2026-10-20', qty: 5 }, { manualId: 'man_acc_2026_10_21', price: '$23,771.01 MXN', date: '2026-10-21', qty: 5 }, { manualId: 'man_acc_2026_10_22', price: '$24,058.15 MXN', date: '2026-10-22', qty: 5 }, { manualId: 'man_acc_2026_10_23', price: '$24,133.00 MXN', date: '2026-10-23', qty: 5 }, { manualId: 'man_acc_2026_10_26', price: '$24,089.76 MXN', date: '2026-10-26', qty: 5 }, { manualId: 'man_acc_2026_10_27', price: '$23,977.23 MXN', date: '2026-10-27', qty: 5 }, { manualId: 'man_acc_2026_10_30', price: '$24,280.50 MXN', date: '2026-10-30', qty: 5 }, { manualId: 'man_acc_2026_11_03', price: '$24,256.50 MXN', date: '2026-11-03', qty: 5 }, { manualId: 'man_acc_2026_11_04', price: '$24,208.75 MXN', date: '2026-11-04', qty: 5 }, { manualId: 'man_acc_2026_11_05', price: '$24,040.08 MXN', date: '2026-11-05', qty: 5 }, { manualId: 'man_acc_2026_11_06', price: '$24,151.32 MXN', date: '2026-11-06', qty: 5 }, { manualId: 'man_acc_2026_11_09', price: '$24,041.63 MXN', date: '2026-11-09', qty: 5 }, { manualId: 'man_acc_2026_11_10', price: '$24,001.11 MXN', date: '2026-11-10', qty: 5 }, { manualId: 'man_acc_2026_11_11', price: '$24,090.80 MXN', date: '2026-11-11', qty: 5 }, { manualId: 'man_acc_2026_11_12', price: '$24,028.08 MXN', date: '2026-11-12', qty: 5 }, { manualId: 'man_acc_2026_11_13', price: '$24,027.56 MXN', date: '2026-11-13', qty: 5 }, { manualId: 'man_acc_2026_11_17', price: '$23,942.00 MXN', date: '2026-11-17', qty: 5 }, { manualId: 'man_acc_2026_11_18', price: '$23,832.57 MXN', date: '2026-11-18', qty: 5 }, { manualId: 'man_acc_2026_11_19', price: '$24,096.60 MXN', date: '2026-11-19', qty: 5 }, { manualId: 'man_acc_2026_11_20', price: '$24,554.34 MXN', date: '2026-11-20', qty: 5 }, { manualId: 'man_acc_2026_11_23', price: '$24,548.92 MXN', date: '2026-11-23', qty: 5 }, { manualId: 'man_acc_2026_11_24', price: '$24,732.17 MXN', date: '2026-11-24', qty: 5 }, { manualId: 'man_acc_2026_11_25', price: '$24,992.86 MXN', date: '2026-11-25', qty: 5 }, { manualId: 'man_acc_2026_11_26', price: '$25,428.01 MXN', date: '2026-11-26', qty: 5 }, { manualId: 'man_acc_2026_11_27', price: '$25,449.05 MXN', date: '2026-11-27', qty: 5 }, { manualId: 'man_acc_2026_12_01', price: '$25,457.44 MXN', date: '2026-12-01', qty: 5 }, { manualId: 'man_acc_2026_12_03', price: '$25,310.19 MXN', date: '2026-12-03', qty: 5 }, { manualId: 'man_acc_2026_12_04', price: '$25,393.43 MXN', date: '2026-12-04', qty: 5 }, { manualId: 'man_acc_2026_12_07', price: '$25,477.95 MXN', date: '2026-12-07', qty: 5 }, { manualId: 'man_acc_2026_12_08', price: '$25,577.06 MXN', date: '2026-12-08', qty: 5 }, { manualId: 'man_acc_2026_12_09', price: '$25,701.34 MXN', date: '2026-12-09', qty: 5 }, { manualId: 'man_acc_2026_12_10', price: '$25,498.99 MXN', date: '2026-12-10', qty: 5 }, { manualId: 'man_acc_2026_12_11', price: '$25,642.62 MXN', date: '2026-12-11', qty: 5 }, { manualId: 'man_acc_2026_12_14', price: '$25,709.60 MXN', date: '2026-12-14', qty: 5 }, { manualId: 'man_acc_2026_12_15', price: '$25,646.75 MXN', date: '2026-12-15', qty: 5 }, { manualId: 'man_acc_2026_12_16', price: '$25,647.01 MXN', date: '2026-12-16', qty: 5 }, { manualId: 'man_acc_2026_12_17', price: '$25,766.12 MXN', date: '2026-12-17', qty: 5 }, { manualId: 'man_acc_2026_12_18', price: '$25,714.12 MXN', date: '2026-12-18', qty: 5 }, { manualId: 'man_acc_2026_12_21', price: '$25,929.63 MXN', date: '2026-12-21', qty: 5 }, { manualId: 'man_acc_2026_12_22', price: '$25,739.28 MXN', date: '2026-12-22', qty: 5 }, { manualId: 'man_acc_2026_12_23', price: '$25,763.54 MXN', date: '2026-12-23', qty: 5 }, { manualId: 'man_acc_2026_12_28', price: '$25,617.72 MXN', date: '2026-12-28', qty: 5 }, { manualId: 'man_acc_2026_12_29', price: '$25,700.57 MXN', date: '2026-12-29', qty: 5 }, { manualId: 'man_acc_2026_12_30', price: '$25,666.11 MXN', date: '2026-12-30', qty: 5 }, { manualId: 'man_acc_2026_12_31', price: '$25,818.65 MXN', date: '2026-12-31', qty: 5 }],
  301: [_h(OCT, 6475.47, OCTd, 1), _h(JUN, 5792.08, JUNd, 1), _h(JUL, 5799.04, JULd, 1), _h(S11, 5723.24, S11d, 1), _h(S14, 5705.00, S14d, 1), _h(S15, 5732.46, S15d, 1), _h(S18, 5720.71, S18d, 1), _h(S22, 5733.47, S22d, 1), _h(S25, 5819.31, S25d, 1), { manualId: 'man_acc_2026_10_01', price: '$5,952.19 MXN', date: '2026-10-01', qty: 1 }, { manualId: 'man_acc_2026_10_02', price: '$6,016.25 MXN', date: '2026-10-02', qty: 1 }, { manualId: 'man_acc_2026_10_05', price: '$5,926.67 MXN', date: '2026-10-05', qty: 1 }, { manualId: 'man_acc_2026_10_06', price: '$5,890.54 MXN', date: '2026-10-06', qty: 1 }, { manualId: 'man_acc_2026_10_07', price: '$5,858.35 MXN', date: '2026-10-07', qty: 1 }, { manualId: 'man_acc_2026_10_09', price: '$5,873.83 MXN', date: '2026-10-09', qty: 1 }, { manualId: 'man_acc_2026_10_13', price: '$5,914.67 MXN', date: '2026-10-13', qty: 1 }, { manualId: 'man_acc_2026_10_15', price: '$6,000.33 MXN', date: '2026-10-15', qty: 1 }, { manualId: 'man_acc_2026_10_16', price: '$5,991.92 MXN', date: '2026-10-16', qty: 1 }, { manualId: 'man_acc_2026_10_19', price: '$6,038.18 MXN', date: '2026-10-19', qty: 1 }, { manualId: 'man_acc_2026_10_20', price: '$5,994.42 MXN', date: '2026-10-20', qty: 1 }, { manualId: 'man_acc_2026_10_21', price: '$5,987.08 MXN', date: '2026-10-21', qty: 1 }, { manualId: 'man_acc_2026_10_22', price: '$6,072.66 MXN', date: '2026-10-22', qty: 1 }, { manualId: 'man_acc_2026_10_23', price: '$6,081.79 MXN', date: '2026-10-23', qty: 1 }, { manualId: 'man_acc_2026_10_26', price: '$6,060.59 MXN', date: '2026-10-26', qty: 1 }, { manualId: 'man_acc_2026_10_27', price: '$6,031.77 MXN', date: '2026-10-27', qty: 1 }, { manualId: 'man_acc_2026_10_30', price: '$6,079.41 MXN', date: '2026-10-30', qty: 1 }, { manualId: 'man_acc_2026_11_03', price: '$6,102.27 MXN', date: '2026-11-03', qty: 1 }, { manualId: 'man_acc_2026_11_04', price: '$6,082.66 MXN', date: '2026-11-04', qty: 1 }, { manualId: 'man_acc_2026_11_05', price: '$6,079.97 MXN', date: '2026-11-05', qty: 1 }, { manualId: 'man_acc_2026_11_06', price: '$6,090.46 MXN', date: '2026-11-06', qty: 1 }, { manualId: 'man_acc_2026_11_09', price: '$6,036.35 MXN', date: '2026-11-09', qty: 1 }, { manualId: 'man_acc_2026_11_10', price: '$6,035.34 MXN', date: '2026-11-10', qty: 1 }, { manualId: 'man_acc_2026_11_11', price: '$6,073.03 MXN', date: '2026-11-11', qty: 1 }, { manualId: 'man_acc_2026_11_12', price: '$6,013.24 MXN', date: '2026-11-12', qty: 1 }, { manualId: 'man_acc_2026_11_13', price: '$5,989.89 MXN', date: '2026-11-13', qty: 1 }, { manualId: 'man_acc_2026_11_17', price: '$5,947.47 MXN', date: '2026-11-17', qty: 1 }, { manualId: 'man_acc_2026_11_18', price: '$5,886.10 MXN', date: '2026-11-18', qty: 1 }, { manualId: 'man_acc_2026_11_19', price: '$5,936.15 MXN', date: '2026-11-19', qty: 1 }, { manualId: 'man_acc_2026_11_20', price: '$6,065.47 MXN', date: '2026-11-20', qty: 1 }, { manualId: 'man_acc_2026_11_23', price: '$6,045.11 MXN', date: '2026-11-23', qty: 1 }, { manualId: 'man_acc_2026_11_24', price: '$6,091.89 MXN', date: '2026-11-24', qty: 1 }, { manualId: 'man_acc_2026_11_25', price: '$6,153.57 MXN', date: '2026-11-25', qty: 1 }, { manualId: 'man_acc_2026_11_26', price: '$6,251.01 MXN', date: '2026-11-26', qty: 1 }, { manualId: 'man_acc_2026_11_27', price: '$6,275.92 MXN', date: '2026-11-27', qty: 1 }, { manualId: 'man_acc_2026_12_01', price: '$6,239.64 MXN', date: '2026-12-01', qty: 1 }, { manualId: 'man_acc_2026_12_02', price: '$6,223.81 MXN', date: '2026-12-02', qty: 1 }, { manualId: 'man_acc_2026_12_03', price: '$6,181.93 MXN', date: '2026-12-03', qty: 1 }, { manualId: 'man_acc_2026_12_04', price: '$6,180.60 MXN', date: '2026-12-04', qty: 1 }, { manualId: 'man_acc_2026_12_07', price: '$6,187.12 MXN', date: '2026-12-07', qty: 1 }, { manualId: 'man_acc_2026_12_08', price: '$6,247.70 MXN', date: '2026-12-08', qty: 1 }, { manualId: 'man_acc_2026_12_09', price: '$6,261.88 MXN', date: '2026-12-09', qty: 1 }, { manualId: 'man_acc_2026_12_10', price: '$6,229.20 MXN', date: '2026-12-10', qty: 1 }, { manualId: 'man_acc_2026_12_11', price: '$6,259.10 MXN', date: '2026-12-11', qty: 1 }, { manualId: 'man_acc_2026_12_14', price: '$6,253.50 MXN', date: '2026-12-14', qty: 1 }, { manualId: 'man_acc_2026_12_15', price: '$6,198.72 MXN', date: '2026-12-15', qty: 1 }, { manualId: 'man_acc_2026_12_16', price: '$6,184.98 MXN', date: '2026-12-16', qty: 1 }, { manualId: 'man_acc_2026_12_17', price: '$6,197.18 MXN', date: '2026-12-17', qty: 1 }, { manualId: 'man_acc_2026_12_18', price: '$6,182.94 MXN', date: '2026-12-18', qty: 1 }, { manualId: 'man_acc_2026_12_21', price: '$6,242.63 MXN', date: '2026-12-21', qty: 1 }, { manualId: 'man_acc_2026_12_22', price: '$6,192.75 MXN', date: '2026-12-22', qty: 1 }, { manualId: 'man_acc_2026_12_23', price: '$6,193.97 MXN', date: '2026-12-23', qty: 1 }, { manualId: 'man_acc_2026_12_24', price: '$6,166.53 MXN', date: '2026-12-24', qty: 1 }, { manualId: 'man_acc_2026_12_28', price: '$6,154.87 MXN', date: '2026-12-28', qty: 1 }, { manualId: 'man_acc_2026_12_29', price: '$6,167.26 MXN', date: '2026-12-29', qty: 1 }, { manualId: 'man_acc_2026_12_30', price: '$6,158.99 MXN', date: '2026-12-30', qty: 1 }, { manualId: 'man_acc_2026_12_31', price: '$6,153.54 MXN', date: '2026-12-31', qty: 1 }],
  401: [_h(OCT, 5045.93, OCTd, 10), _h(JUN, 4539.29, JUNd, 10), _h(JUL, 4611.86, JULd, 10), _h(S11, 4478.96, S11d, 10), _h(S14, 4478.57, S14d, 10), _h(S15, 4520.0, S15d, 10), _h(S18, 4535.70, S18d, 10), _h(S22, 4544.44, S22d, 10), _h(S25, 4655.86, S25d, 10), { manualId: 'man_acc_2026_09_29', price: '$4,708.32 MXN', date: '2026-09-29', qty: 10 }, { manualId: 'man_acc_2026_10_01', price: '$4,768.46 MXN', date: '2026-10-01', qty: 10 }, { manualId: 'man_acc_2026_10_02', price: '$4,847.53 MXN', date: '2026-10-02', qty: 10 }, { manualId: 'man_acc_2026_10_05', price: '$4,800.42 MXN', date: '2026-10-05', qty: 10 }, { manualId: 'man_acc_2026_10_06', price: '$4,785.64 MXN', date: '2026-10-06', qty: 10 }, { manualId: 'man_acc_2026_10_07', price: '$4,741.49 MXN', date: '2026-10-07', qty: 10 }, { manualId: 'man_acc_2026_10_09', price: '$4,779.97 MXN', date: '2026-10-09', qty: 10 }, { manualId: 'man_acc_2026_10_13', price: '$4,817.28 MXN', date: '2026-10-13', qty: 10 }, { manualId: 'man_acc_2026_10_15', price: '$4,879.19 MXN', date: '2026-10-15', qty: 10 }, { manualId: 'man_acc_2026_10_16', price: '$4,862.36 MXN', date: '2026-10-16', qty: 10 }, { manualId: 'man_acc_2026_10_19', price: '$4,880.30 MXN', date: '2026-10-19', qty: 10 }, { manualId: 'man_acc_2026_10_20', price: '$4,862.44 MXN', date: '2026-10-20', qty: 10 }, { manualId: 'man_acc_2026_10_21', price: '$4,861.04 MXN', date: '2026-10-21', qty: 10 }, { manualId: 'man_acc_2026_10_22', price: '$4,919.76 MXN', date: '2026-10-22', qty: 10 }, { manualId: 'man_acc_2026_10_23', price: '$4,935.06 MXN', date: '2026-10-23', qty: 10 }, { manualId: 'man_acc_2026_10_26', price: '$4,926.22 MXN', date: '2026-10-26', qty: 10 }, { manualId: 'man_acc_2026_10_27', price: '$4,903.21 MXN', date: '2026-10-27', qty: 10 }, { manualId: 'man_acc_2026_10_30', price: '$4,965.23 MXN', date: '2026-10-30', qty: 10 }, { manualId: 'man_acc_2026_11_03', price: '$4,960.32 MXN', date: '2026-11-03', qty: 10 }, { manualId: 'man_acc_2026_11_04', price: '$4,950.55 MXN', date: '2026-11-04', qty: 10 }, { manualId: 'man_acc_2026_11_05', price: '$4,916.06 MXN', date: '2026-11-05', qty: 10 }, { manualId: 'man_acc_2026_11_06', price: '$4,938.81 MXN', date: '2026-11-06', qty: 10 }, { manualId: 'man_acc_2026_11_09', price: '$4,916.38 MXN', date: '2026-11-09', qty: 10 }, { manualId: 'man_acc_2026_11_10', price: '$4,908.09 MXN', date: '2026-11-10', qty: 10 }, { manualId: 'man_acc_2026_11_11', price: '$4,926.43 MXN', date: '2026-11-11', qty: 10 }, { manualId: 'man_acc_2026_11_12', price: '$4,913.61 MXN', date: '2026-11-12', qty: 10 }, { manualId: 'man_acc_2026_11_13', price: '$4,913.50 MXN', date: '2026-11-13', qty: 10 }, { manualId: 'man_acc_2026_11_17', price: '$4,896.00 MXN', date: '2026-11-17', qty: 10 }, { manualId: 'man_acc_2026_11_18', price: '$4,873.63 MXN', date: '2026-11-18', qty: 10 }, { manualId: 'man_acc_2026_11_19', price: '$4,927.62 MXN', date: '2026-11-19', qty: 10 }, { manualId: 'man_acc_2026_11_20', price: '$5,021.23 MXN', date: '2026-11-20', qty: 10 }, { manualId: 'man_acc_2026_11_23', price: '$5,020.12 MXN', date: '2026-11-23', qty: 10 }, { manualId: 'man_acc_2026_11_24', price: '$5,057.59 MXN', date: '2026-11-24', qty: 10 }, { manualId: 'man_acc_2026_11_25', price: '$5,110.90 MXN', date: '2026-11-25', qty: 10 }, { manualId: 'man_acc_2026_11_26', price: '$5,199.89 MXN', date: '2026-11-26', qty: 10 }, { manualId: 'man_acc_2026_11_27', price: '$5,204.19 MXN', date: '2026-11-27', qty: 10 }, { manualId: 'man_acc_2026_12_01', price: '$5,205.90 MXN', date: '2026-12-01', qty: 10 }, { manualId: 'man_acc_2026_12_02', price: '$5,186.51 MXN', date: '2026-12-02', qty: 10 }, { manualId: 'man_acc_2026_12_03', price: '$5,175.79 MXN', date: '2026-12-03', qty: 10 }, { manualId: 'man_acc_2026_12_04', price: '$5,192.81 MXN', date: '2026-12-04', qty: 10 }, { manualId: 'man_acc_2026_12_07', price: '$5,210.10 MXN', date: '2026-12-07', qty: 10 }, { manualId: 'man_acc_2026_12_08', price: '$5,230.37 MXN', date: '2026-12-08', qty: 10 }, { manualId: 'man_acc_2026_12_09', price: '$5,255.78 MXN', date: '2026-12-09', qty: 10 }, { manualId: 'man_acc_2026_12_10', price: '$5,214.40 MXN', date: '2026-12-10', qty: 10 }, { manualId: 'man_acc_2026_12_11', price: '$5,243.77 MXN', date: '2026-12-11', qty: 10 }, { manualId: 'man_acc_2026_12_14', price: '$5,257.47 MXN', date: '2026-12-14', qty: 10 }, { manualId: 'man_acc_2026_12_15', price: '$5,244.62 MXN', date: '2026-12-15', qty: 10 }, { manualId: 'man_acc_2026_12_16', price: '$5,244.67 MXN', date: '2026-12-16', qty: 10 }, { manualId: 'man_acc_2026_12_17', price: '$5,269.03 MXN', date: '2026-12-17', qty: 10 }, { manualId: 'man_acc_2026_12_18', price: '$5,258.39 MXN', date: '2026-12-18', qty: 10 }, { manualId: 'man_acc_2026_12_21', price: '$5,302.46 MXN', date: '2026-12-21', qty: 10 }, { manualId: 'man_acc_2026_12_22', price: '$5,263.54 MXN', date: '2026-12-22', qty: 10 }],
  402: [_h(OCT, 809.43, OCTd, 5), _h(JUN, 724.01, JUNd, 5), _h(JUL, 724.88, JULd, 5), _h(S11, 715.40, S11d, 5), _h(S14, 713.12, S14d, 5), _h(S15, 716.56, S15d, 5), _h(S18, 715.09, S18d, 5), _h(S22, 716.68, S22d, 5), _h(S25, 727.41, S25d, 5), { manualId: 'man_acc_2026_10_21', price: '$748.38 MXN', date: '2026-10-21', qty: 5 }, { manualId: 'man_acc_2026_10_22', price: '$759.08 MXN', date: '2026-10-22', qty: 5 }, { manualId: 'man_acc_2026_10_23', price: '$760.22 MXN', date: '2026-10-23', qty: 5 }, { manualId: 'man_acc_2026_10_26', price: '$757.57 MXN', date: '2026-10-26', qty: 5 }, { manualId: 'man_acc_2026_10_27', price: '$753.97 MXN', date: '2026-10-27', qty: 5 }, { manualId: 'man_acc_2026_10_30', price: '$759.93 MXN', date: '2026-10-30', qty: 5 }, { manualId: 'man_acc_2026_11_03', price: '$762.78 MXN', date: '2026-11-03', qty: 5 }, { manualId: 'man_acc_2026_11_04', price: '$760.33 MXN', date: '2026-11-04', qty: 5 }, { manualId: 'man_acc_2026_11_05', price: '$760.00 MXN', date: '2026-11-05', qty: 5 }, { manualId: 'man_acc_2026_11_06', price: '$761.31 MXN', date: '2026-11-06', qty: 5 }, { manualId: 'man_acc_2026_11_09', price: '$754.54 MXN', date: '2026-11-09', qty: 5 }, { manualId: 'man_acc_2026_11_10', price: '$754.42 MXN', date: '2026-11-10', qty: 5 }, { manualId: 'man_acc_2026_11_11', price: '$759.13 MXN', date: '2026-11-11', qty: 5 }, { manualId: 'man_acc_2026_11_12', price: '$751.65 MXN', date: '2026-11-12', qty: 5 }, { manualId: 'man_acc_2026_11_13', price: '$748.74 MXN', date: '2026-11-13', qty: 5 }, { manualId: 'man_acc_2026_11_17', price: '$743.43 MXN', date: '2026-11-17', qty: 5 }, { manualId: 'man_acc_2026_11_18', price: '$735.76 MXN', date: '2026-11-18', qty: 5 }, { manualId: 'man_acc_2026_11_19', price: '$742.02 MXN', date: '2026-11-19', qty: 5 }, { manualId: 'man_acc_2026_11_20', price: '$758.18 MXN', date: '2026-11-20', qty: 5 }, { manualId: 'man_acc_2026_11_23', price: '$755.64 MXN', date: '2026-11-23', qty: 5 }, { manualId: 'man_acc_2026_11_24', price: '$761.49 MXN', date: '2026-11-24', qty: 5 }, { manualId: 'man_acc_2026_11_25', price: '$769.20 MXN', date: '2026-11-25', qty: 5 }, { manualId: 'man_acc_2026_11_26', price: '$781.38 MXN', date: '2026-11-26', qty: 5 }, { manualId: 'man_acc_2026_11_27', price: '$784.49 MXN', date: '2026-11-27', qty: 5 }, { manualId: 'man_acc_2026_12_01', price: '$779.96 MXN', date: '2026-12-01', qty: 5 }, { manualId: 'man_acc_2026_12_02', price: '$777.98 MXN', date: '2026-12-02', qty: 5 }, { manualId: 'man_acc_2026_12_03', price: '$772.74 MXN', date: '2026-12-03', qty: 5 }, { manualId: 'man_acc_2026_12_04', price: '$772.57 MXN', date: '2026-12-04', qty: 5 }, { manualId: 'man_acc_2026_12_07', price: '$773.39 MXN', date: '2026-12-07', qty: 5 }, { manualId: 'man_acc_2026_12_08', price: '$780.96 MXN', date: '2026-12-08', qty: 5 }, { manualId: 'man_acc_2026_12_09', price: '$782.74 MXN', date: '2026-12-09', qty: 5 }, { manualId: 'man_acc_2026_12_10', price: '$778.65 MXN', date: '2026-12-10', qty: 5 }, { manualId: 'man_acc_2026_12_11', price: '$782.39 MXN', date: '2026-12-11', qty: 5 }, { manualId: 'man_acc_2026_12_14', price: '$781.69 MXN', date: '2026-12-14', qty: 5 }, { manualId: 'man_acc_2026_12_15', price: '$774.84 MXN', date: '2026-12-15', qty: 5 }, { manualId: 'man_acc_2026_12_16', price: '$773.12 MXN', date: '2026-12-16', qty: 5 }, { manualId: 'man_acc_2026_12_17', price: '$774.65 MXN', date: '2026-12-17', qty: 5 }, { manualId: 'man_acc_2026_12_18', price: '$772.87 MXN', date: '2026-12-18', qty: 5 }, { manualId: 'man_acc_2026_12_21', price: '$780.33 MXN', date: '2026-12-21', qty: 5 }, { manualId: 'man_acc_2026_12_22', price: '$774.09 MXN', date: '2026-12-22', qty: 5 }, { manualId: 'man_acc_2026_12_23', price: '$774.25 MXN', date: '2026-12-23', qty: 5 }, { manualId: 'man_acc_2026_12_24', price: '$770.82 MXN', date: '2026-12-24', qty: 5 }, { manualId: 'man_acc_2026_12_28', price: '$769.36 MXN', date: '2026-12-28', qty: 5 }, { manualId: 'man_acc_2026_12_29', price: '$770.91 MXN', date: '2026-12-29', qty: 5 }, { manualId: 'man_acc_2026_12_30', price: '$769.87 MXN', date: '2026-12-30', qty: 5 }, { manualId: 'man_acc_2026_12_31', price: '$769.19 MXN', date: '2026-12-31', qty: 5 }],
  // Datos reales del inventario DCAM 3-oct-2025 (EXIST_ACCESORIOS). OTCA 26-sep pendiente de conciliar.
  118: [_h(SEP, 580.17, SEPd, 9), _h(JUN18, 521.02, JUN18d, 3), { manualId: 'man_acc_otca_2026_10_30', price: '$570.29 MXN', date: '2026-10-30', qty: 3 }, { manualId: 'man_acc_otca_2026_11_06', price: '$567.26 MXN', date: '2026-11-06', qty: 3 }, { manualId: 'man_acc_otca_2026_11_13', price: '$564.35 MXN', date: '2026-11-13', qty: 3 }, { manualId: 'man_acc_otca_2026_11_20', price: '$576.72 MXN', date: '2026-11-20', qty: 3 }, { manualId: 'man_acc_otca_2026_11_27', price: '$597.74 MXN', date: '2026-11-27', qty: 3 }, { manualId: 'man_acc_otca_2026_12_04', price: '$596.43 MXN', date: '2026-12-04', qty: 3 }, { manualId: 'man_acc_otca_2026_12_11', price: '$602.28 MXN', date: '2026-12-11', qty: 3 }, { manualId: 'man_acc_otca_2026_12_18', price: '$603.96 MXN', date: '2026-12-18', qty: 3 }, { manualId: 'man_acc_otca_2026_12_24', price: '$605.12 MXN', date: '2026-12-24', qty: 3 }, { manualId: 'man_acc_2026_12_30', price: '$591.07 MXN', date: '2026-12-30', qty: 30 }, { manualId: 'man_acc_2026_12_31', price: '$594.58 MXN', date: '2026-12-31', qty: 30 }, { manualId: 'man_acc_otca_2026_12_31', price: '$603.65 MXN', date: '2026-12-31', qty: 3 }],
  119: [_h(SEP, 233.13, SEPd, 10), _h(JUN, 209.51, JUNd, 23), _h(JUN18, 209.36, JUN18d, 13), _h(JUL, 212.86, JULd, 23), _h(S11, 206.72, S11d, 19), _h(S14, 206.70, S14d, 19), _h(S15, 208.62, S15d, 19), _h(S18, 209.34, S18d, 17), _h(S22, 209.74, S22d, 17), _h(S25, 214.89, S25d, 17), { manualId: 'man_acc_2026_09_29', price: '$217.31 MXN', date: '2026-09-29', qty: 17 }, { manualId: 'man_acc_2026_10_01', price: '$220.08 MXN', date: '2026-10-01', qty: 17 }, { manualId: 'man_acc_2026_10_02', price: '$223.73 MXN', date: '2026-10-02', qty: 17 }, { manualId: 'man_acc_2026_10_05', price: '$221.56 MXN', date: '2026-10-05', qty: 17 }, { manualId: 'man_acc_2026_10_06', price: '$220.88 MXN', date: '2026-10-06', qty: 17 }, { manualId: 'man_acc_2026_10_07', price: '$218.84 MXN', date: '2026-10-07', qty: 15 }, { manualId: 'man_acc_2026_10_09', price: '$220.61 MXN', date: '2026-10-09', qty: 15 }, { manualId: 'man_acc_2026_10_13', price: '$222.34 MXN', date: '2026-10-13', qty: 15 }, { manualId: 'man_acc_2026_10_15', price: '$225.19 MXN', date: '2026-10-15', qty: 15 }, { manualId: 'man_acc_2026_10_16', price: '$224.42 MXN', date: '2026-10-16', qty: 15 }, { manualId: 'man_acc_2026_10_19', price: '$225.24 MXN', date: '2026-10-19', qty: 15 }, { manualId: 'man_acc_2026_10_20', price: '$224.42 MXN', date: '2026-10-20', qty: 15 }, { manualId: 'man_acc_2026_10_21', price: '$224.36 MXN', date: '2026-10-21', qty: 15 }, { manualId: 'man_acc_2026_10_22', price: '$227.07 MXN', date: '2026-10-22', qty: 15 }, { manualId: 'man_acc_2026_10_23', price: '$227.77 MXN', date: '2026-10-23', qty: 15 }, { manualId: 'man_acc_2026_10_26', price: '$227.36 MXN', date: '2026-10-26', qty: 15 }, { manualId: 'man_acc_2026_10_27', price: '$226.30 MXN', date: '2026-10-27', qty: 15 }, { manualId: 'man_acc_otca_2026_10_30', price: '$229.16 MXN', date: '2026-10-30', qty: 13 }, { manualId: 'man_acc_2026_10_30', price: '$229.16 MXN', date: '2026-10-30', qty: 13 }, { manualId: 'man_acc_2026_11_03', price: '$228.94 MXN', date: '2026-11-03', qty: 13 }, { manualId: 'man_acc_2026_11_04', price: '$228.49 MXN', date: '2026-11-04', qty: 13 }, { manualId: 'man_acc_2026_11_05', price: '$226.90 MXN', date: '2026-11-05', qty: 13 }, { manualId: 'man_acc_2026_11_06', price: '$227.95 MXN', date: '2026-11-06', qty: 13 }, { manualId: 'man_acc_otca_2026_11_06', price: '$227.95 MXN', date: '2026-11-06', qty: 13 }, { manualId: 'man_acc_2026_11_09', price: '$226.91 MXN', date: '2026-11-09', qty: 13 }, { manualId: 'man_acc_2026_11_10', price: '$226.53 MXN', date: '2026-11-10', qty: 13 }, { manualId: 'man_acc_2026_11_11', price: '$227.37 MXN', date: '2026-11-11', qty: 13 }, { manualId: 'man_acc_2026_11_12', price: '$226.78 MXN', date: '2026-11-12', qty: 13 }, { manualId: 'man_acc_2026_11_13', price: '$226.78 MXN', date: '2026-11-13', qty: 13 }, { manualId: 'man_acc_otca_2026_11_13', price: '$226.78 MXN', date: '2026-11-13', qty: 13 }, { manualId: 'man_acc_2026_11_17', price: '$225.97 MXN', date: '2026-11-17', qty: 13 }, { manualId: 'man_acc_2026_11_18', price: '$224.94 MXN', date: '2026-11-18', qty: 13 }, { manualId: 'man_acc_2026_11_19', price: '$227.43 MXN', date: '2026-11-19', qty: 13 }, { manualId: 'man_acc_2026_11_20', price: '$231.75 MXN', date: '2026-11-20', qty: 13 }, { manualId: 'man_acc_otca_2026_11_20', price: '$231.75 MXN', date: '2026-11-20', qty: 13 }, { manualId: 'man_acc_2026_11_23', price: '$231.70 MXN', date: '2026-11-23', qty: 13 }, { manualId: 'man_acc_2026_11_24', price: '$233.43 MXN', date: '2026-11-24', qty: 13 }, { manualId: 'man_acc_2026_11_25', price: '$235.89 MXN', date: '2026-11-25', qty: 13 }, { manualId: 'man_acc_2026_11_26', price: '$239.99 MXN', date: '2026-11-26', qty: 13 }, { manualId: 'man_acc_2026_11_27', price: '$240.19 MXN', date: '2026-11-27', qty: 13 }, { manualId: 'man_acc_otca_2026_11_27', price: '$240.19 MXN', date: '2026-11-27', qty: 13 }, { manualId: 'man_acc_2026_12_01', price: '$240.27 MXN', date: '2026-12-01', qty: 13 }, { manualId: 'man_acc_2026_12_02', price: '$239.38 MXN', date: '2026-12-02', qty: 13 }, { manualId: 'man_acc_2026_12_03', price: '$238.88 MXN', date: '2026-12-03', qty: 13 }, { manualId: 'man_acc_2026_12_04', price: '$239.67 MXN', date: '2026-12-04', qty: 13 }, { manualId: 'man_acc_otca_2026_12_04', price: '$239.67 MXN', date: '2026-12-04', qty: 13 }, { manualId: 'man_acc_2026_12_07', price: '$240.47 MXN', date: '2026-12-07', qty: 13 }, { manualId: 'man_acc_2026_12_08', price: '$241.40 MXN', date: '2026-12-08', qty: 13 }, { manualId: 'man_acc_2026_12_09', price: '$242.57 MXN', date: '2026-12-09', qty: 13 }, { manualId: 'man_acc_2026_12_10', price: '$240.66 MXN', date: '2026-12-10', qty: 13 }, { manualId: 'man_acc_2026_12_11', price: '$242.02 MXN', date: '2026-12-11', qty: 13 }, { manualId: 'man_acc_otca_2026_12_11', price: '$242.02 MXN', date: '2026-12-11', qty: 13 }, { manualId: 'man_acc_2026_12_14', price: '$242.65 MXN', date: '2026-12-14', qty: 13 }, { manualId: 'man_acc_2026_12_15', price: '$242.06 MXN', date: '2026-12-15', qty: 13 }, { manualId: 'man_acc_2026_12_16', price: '$242.06 MXN', date: '2026-12-16', qty: 13 }, { manualId: 'man_acc_2026_12_17', price: '$243.19 MXN', date: '2026-12-17', qty: 13 }, { manualId: 'man_acc_2026_12_18', price: '$242.70 MXN', date: '2026-12-18', qty: 13 }, { manualId: 'man_acc_otca_2026_12_18', price: '$242.70 MXN', date: '2026-12-18', qty: 13 }, { manualId: 'man_acc_2026_12_21', price: '$244.73 MXN', date: '2026-12-21', qty: 13 }, { manualId: 'man_acc_2026_12_22', price: '$242.93 MXN', date: '2026-12-22', qty: 13 }, { manualId: 'man_acc_2026_12_23', price: '$243.16 MXN', date: '2026-12-23', qty: 13 }, { manualId: 'man_acc_2026_12_24', price: '$242.47 MXN', date: '2026-12-24', qty: 13 }, { manualId: 'man_acc_otca_2026_12_24', price: '$243.16 MXN', date: '2026-12-24', qty: 13 }, { manualId: 'man_acc_2026_12_28', price: '$241.79 MXN', date: '2026-12-28', qty: 13 }, { manualId: 'man_acc_2026_12_29', price: '$242.57 MXN', date: '2026-12-29', qty: 13 }, { manualId: 'man_acc_2026_12_30', price: '$242.24 MXN', date: '2026-12-30', qty: 13 }, { manualId: 'man_acc_2026_12_31', price: '$243.68 MXN', date: '2026-12-31', qty: 13 }, { manualId: 'man_acc_otca_2026_12_31', price: '$242.57 MXN', date: '2026-12-31', qty: 13 }],
  // ── Nuevos accesorios DCAM 16-jun-2026 ──
  120: [_h(JUN, 467.70, JUNd, 18), _h(JUL, 475.17, JULd, 14), _h(S11, 461.48, S11d, 2), _h(S14, 461.44, S14d, 2), _h(S15, 465.71, S15d, 2), _h(S18, 467.33, S18d, 32), _h(S22, 468.23, S22d, 32), _h(S25, 479.71, S25d, 32), { manualId: 'man_acc_2026_09_29', price: '$485.11 MXN', date: '2026-09-29', qty: 32 }, { manualId: 'man_acc_2026_10_01', price: '$491.31 MXN', date: '2026-10-01', qty: 32 }, { manualId: 'man_acc_2026_10_02', price: '$499.46 MXN', date: '2026-10-02', qty: 32 }, { manualId: 'man_acc_2026_10_05', price: '$494.60 MXN', date: '2026-10-05', qty: 32 }, { manualId: 'man_acc_2026_10_06', price: '$493.08 MXN', date: '2026-10-06', qty: 32 }, { manualId: 'man_acc_2026_10_07', price: '$488.53 MXN', date: '2026-10-07', qty: 32 }, { manualId: 'man_acc_2026_10_09', price: '$492.49 MXN', date: '2026-10-09', qty: 32 }, { manualId: 'man_acc_2026_10_13', price: '$496.34 MXN', date: '2026-10-13', qty: 32 }, { manualId: 'man_acc_2026_10_15', price: '$502.72 MXN', date: '2026-10-15', qty: 32 }, { manualId: 'man_acc_2026_10_16', price: '$500.98 MXN', date: '2026-10-16', qty: 32 }, { manualId: 'man_acc_2026_10_19', price: '$502.83 MXN', date: '2026-10-19', qty: 32 }, { manualId: 'man_acc_2026_10_20', price: '$500.99 MXN', date: '2026-10-20', qty: 32 }, { manualId: 'man_acc_2026_10_21', price: '$500.85 MXN', date: '2026-10-21', qty: 32 }, { manualId: 'man_acc_2026_10_22', price: '$506.90 MXN', date: '2026-10-22', qty: 32 }, { manualId: 'man_acc_2026_10_23', price: '$508.47 MXN', date: '2026-10-23', qty: 32 }, { manualId: 'man_acc_2026_10_26', price: '$507.56 MXN', date: '2026-10-26', qty: 32 }, { manualId: 'man_acc_2026_10_27', price: '$505.19 MXN', date: '2026-10-27', qty: 32 }, { manualId: 'man_acc_otca_2026_10_30', price: '$511.58 MXN', date: '2026-10-30', qty: 10 }, { manualId: 'man_acc_2026_10_30', price: '$511.58 MXN', date: '2026-10-30', qty: 32 }, { manualId: 'man_acc_2026_11_03', price: '$511.08 MXN', date: '2026-11-03', qty: 32 }, { manualId: 'man_acc_2026_11_04', price: '$510.07 MXN', date: '2026-11-04', qty: 32 }, { manualId: 'man_acc_2026_11_05', price: '$506.52 MXN', date: '2026-11-05', qty: 29 }, { manualId: 'man_acc_2026_11_06', price: '$508.86 MXN', date: '2026-11-06', qty: 27 }, { manualId: 'man_acc_otca_2026_11_06', price: '$508.86 MXN', date: '2026-11-06', qty: 10 }, { manualId: 'man_acc_2026_11_09', price: '$506.55 MXN', date: '2026-11-09', qty: 27 }, { manualId: 'man_acc_2026_11_10', price: '$505.70 MXN', date: '2026-11-10', qty: 25 }, { manualId: 'man_acc_2026_11_11', price: '$507.58 MXN', date: '2026-11-11', qty: 25 }, { manualId: 'man_acc_2026_11_12', price: '$506.26 MXN', date: '2026-11-12', qty: 23 }, { manualId: 'man_acc_2026_11_13', price: '$506.25 MXN', date: '2026-11-13', qty: 23 }, { manualId: 'man_acc_otca_2026_11_13', price: '$506.25 MXN', date: '2026-11-13', qty: 10 }, { manualId: 'man_acc_2026_11_17', price: '$504.45 MXN', date: '2026-11-17', qty: 23 }, { manualId: 'man_acc_2026_11_18', price: '$502.14 MXN', date: '2026-11-18', qty: 21 }, { manualId: 'man_acc_2026_11_19', price: '$507.71 MXN', date: '2026-11-19', qty: 18 }, { manualId: 'man_acc_2026_11_20', price: '$517.35 MXN', date: '2026-11-20', qty: 16 }, { manualId: 'man_acc_otca_2026_11_20', price: '$517.35 MXN', date: '2026-11-20', qty: 10 }, { manualId: 'man_acc_2026_11_23', price: '$517.24 MXN', date: '2026-11-23', qty: 16 }, { manualId: 'man_acc_2026_11_24', price: '$521.10 MXN', date: '2026-11-24', qty: 15 }, { manualId: 'man_acc_2026_11_25', price: '$526.59 MXN', date: '2026-11-25', qty: 13 }, { manualId: 'man_acc_2026_11_26', price: '$535.76 MXN', date: '2026-11-26', qty: 12 }, { manualId: 'man_acc_2026_11_27', price: '$536.20 MXN', date: '2026-11-27', qty: 12 }, { manualId: 'man_acc_otca_2026_11_27', price: '$536.20 MXN', date: '2026-11-27', qty: 10 }, { manualId: 'man_acc_2026_12_01', price: '$536.38 MXN', date: '2026-12-01', qty: 10 }, { manualId: 'man_acc_2026_12_02', price: '$534.38 MXN', date: '2026-12-02', qty: 10 }, { manualId: 'man_acc_2026_12_03', price: '$533.28 MXN', date: '2026-12-03', qty: 10 }, { manualId: 'man_acc_2026_12_04', price: '$535.03 MXN', date: '2026-12-04', qty: 10 }, { manualId: 'man_acc_otca_2026_12_04', price: '$535.03 MXN', date: '2026-12-04', qty: 10 }, { manualId: 'man_acc_2026_12_07', price: '$536.81 MXN', date: '2026-12-07', qty: 10 }, { manualId: 'man_acc_2026_12_08', price: '$538.90 MXN', date: '2026-12-08', qty: 10 }, { manualId: 'man_acc_2026_12_09', price: '$541.52 MXN', date: '2026-12-09', qty: 10 }, { manualId: 'man_acc_2026_12_10', price: '$537.26 MXN', date: '2026-12-10', qty: 10 }, { manualId: 'man_acc_2026_12_11', price: '$540.28 MXN', date: '2026-12-11', qty: 10 }, { manualId: 'man_acc_otca_2026_12_11', price: '$540.28 MXN', date: '2026-12-11', qty: 10 }, { manualId: 'man_acc_2026_12_14', price: '$541.69 MXN', date: '2026-12-14', qty: 10 }, { manualId: 'man_acc_2026_12_15', price: '$540.37 MXN', date: '2026-12-15', qty: 10 }, { manualId: 'man_acc_2026_12_16', price: '$540.37 MXN', date: '2026-12-16', qty: 10 }, { manualId: 'man_acc_2026_12_17', price: '$542.88 MXN', date: '2026-12-17', qty: 10 }, { manualId: 'man_acc_2026_12_18', price: '$541.79 MXN', date: '2026-12-18', qty: 10 }, { manualId: 'man_acc_otca_2026_12_18', price: '$541.79 MXN', date: '2026-12-18', qty: 10 }, { manualId: 'man_acc_2026_12_21', price: '$546.33 MXN', date: '2026-12-21', qty: 10 }, { manualId: 'man_acc_2026_12_22', price: '$542.32 MXN', date: '2026-12-22', qty: 10 }, { manualId: 'man_acc_2026_12_23', price: '$542.83 MXN', date: '2026-12-23', qty: 10 }, { manualId: 'man_acc_2026_12_24', price: '$541.28 MXN', date: '2026-12-24', qty: 10 }, { manualId: 'man_acc_otca_2026_12_24', price: '$542.83 MXN', date: '2026-12-24', qty: 10 }, { manualId: 'man_acc_2026_12_28', price: '$539.76 MXN', date: '2026-12-28', qty: 8 }, { manualId: 'man_acc_2026_12_29', price: '$541.50 MXN', date: '2026-12-29', qty: 8 }, { manualId: 'man_acc_2026_12_30', price: '$540.78 MXN', date: '2026-12-30', qty: 7 }, { manualId: 'man_acc_2026_12_31', price: '$543.99 MXN', date: '2026-12-31', qty: 7 }, { manualId: 'man_acc_otca_2026_12_31', price: '$541.50 MXN', date: '2026-12-31', qty: 10 }],
  121: [_h(JUN, 467.70, JUNd, 31), _h(JUL, 475.17, JULd, 29), _h(S11, 461.48, S11d, 20), _h(S14, 461.44, S14d, 20), _h(S15, 465.71, S15d, 20), _h(S18, 467.33, S18d, 48), _h(S22, 468.23, S22d, 46), _h(S25, 479.71, S25d, 46), { manualId: 'man_acc_2026_09_29', price: '$485.11 MXN', date: '2026-09-29', qty: 46 }, { manualId: 'man_acc_2026_10_01', price: '$491.31 MXN', date: '2026-10-01', qty: 46 }, { manualId: 'man_acc_2026_10_02', price: '$499.46 MXN', date: '2026-10-02', qty: 45 }, { manualId: 'man_acc_2026_10_05', price: '$494.60 MXN', date: '2026-10-05', qty: 43 }, { manualId: 'man_acc_2026_10_06', price: '$493.08 MXN', date: '2026-10-06', qty: 43 }, { manualId: 'man_acc_2026_10_07', price: '$488.53 MXN', date: '2026-10-07', qty: 43 }, { manualId: 'man_acc_2026_10_09', price: '$492.49 MXN', date: '2026-10-09', qty: 43 }, { manualId: 'man_acc_2026_10_13', price: '$496.34 MXN', date: '2026-10-13', qty: 41 }, { manualId: 'man_acc_2026_10_15', price: '$502.72 MXN', date: '2026-10-15', qty: 39 }, { manualId: 'man_acc_2026_10_16', price: '$500.98 MXN', date: '2026-10-16', qty: 39 }, { manualId: 'man_acc_2026_10_19', price: '$502.83 MXN', date: '2026-10-19', qty: 37 }, { manualId: 'man_acc_2026_10_20', price: '$500.99 MXN', date: '2026-10-20', qty: 35 }, { manualId: 'man_acc_2026_10_21', price: '$500.85 MXN', date: '2026-10-21', qty: 35 }, { manualId: 'man_acc_2026_10_22', price: '$506.90 MXN', date: '2026-10-22', qty: 35 }, { manualId: 'man_acc_2026_10_23', price: '$508.47 MXN', date: '2026-10-23', qty: 32 }, { manualId: 'man_acc_2026_10_26', price: '$507.56 MXN', date: '2026-10-26', qty: 32 }, { manualId: 'man_acc_2026_10_27', price: '$505.19 MXN', date: '2026-10-27', qty: 32 }, { manualId: 'man_acc_otca_2026_10_30', price: '$511.58 MXN', date: '2026-10-30', qty: 10 }, { manualId: 'man_acc_2026_10_30', price: '$511.58 MXN', date: '2026-10-30', qty: 30 }, { manualId: 'man_acc_2026_11_03', price: '$511.08 MXN', date: '2026-11-03', qty: 29 }, { manualId: 'man_acc_2026_11_04', price: '$510.07 MXN', date: '2026-11-04', qty: 29 }, { manualId: 'man_acc_2026_11_05', price: '$506.52 MXN', date: '2026-11-05', qty: 29 }, { manualId: 'man_acc_2026_11_06', price: '$508.86 MXN', date: '2026-11-06', qty: 27 }, { manualId: 'man_acc_otca_2026_11_06', price: '$508.86 MXN', date: '2026-11-06', qty: 10 }, { manualId: 'man_acc_2026_11_09', price: '$506.55 MXN', date: '2026-11-09', qty: 27 }, { manualId: 'man_acc_2026_11_10', price: '$505.70 MXN', date: '2026-11-10', qty: 25 }, { manualId: 'man_acc_2026_11_11', price: '$507.58 MXN', date: '2026-11-11', qty: 25 }, { manualId: 'man_acc_2026_11_12', price: '$506.26 MXN', date: '2026-11-12', qty: 25 }, { manualId: 'man_acc_2026_11_13', price: '$506.25 MXN', date: '2026-11-13', qty: 25 }, { manualId: 'man_acc_otca_2026_11_13', price: '$506.25 MXN', date: '2026-11-13', qty: 10 }, { manualId: 'man_acc_2026_11_17', price: '$504.45 MXN', date: '2026-11-17', qty: 23 }, { manualId: 'man_acc_2026_11_18', price: '$502.14 MXN', date: '2026-11-18', qty: 23 }, { manualId: 'man_acc_2026_11_19', price: '$507.71 MXN', date: '2026-11-19', qty: 23 }, { manualId: 'man_acc_2026_11_20', price: '$517.35 MXN', date: '2026-11-20', qty: 23 }, { manualId: 'man_acc_otca_2026_11_20', price: '$517.35 MXN', date: '2026-11-20', qty: 10 }, { manualId: 'man_acc_2026_11_23', price: '$517.24 MXN', date: '2026-11-23', qty: 23 }, { manualId: 'man_acc_2026_11_24', price: '$521.10 MXN', date: '2026-11-24', qty: 21 }, { manualId: 'man_acc_2026_11_25', price: '$526.59 MXN', date: '2026-11-25', qty: 21 }, { manualId: 'man_acc_2026_11_26', price: '$535.76 MXN', date: '2026-11-26', qty: 21 }, { manualId: 'man_acc_2026_11_27', price: '$536.20 MXN', date: '2026-11-27', qty: 21 }, { manualId: 'man_acc_otca_2026_11_27', price: '$536.20 MXN', date: '2026-11-27', qty: 10 }, { manualId: 'man_acc_2026_12_01', price: '$536.38 MXN', date: '2026-12-01', qty: 21 }, { manualId: 'man_acc_2026_12_02', price: '$534.38 MXN', date: '2026-12-02', qty: 19 }, { manualId: 'man_acc_2026_12_03', price: '$533.28 MXN', date: '2026-12-03', qty: 19 }, { manualId: 'man_acc_2026_12_04', price: '$535.03 MXN', date: '2026-12-04', qty: 17 }, { manualId: 'man_acc_otca_2026_12_04', price: '$535.03 MXN', date: '2026-12-04', qty: 10 }, { manualId: 'man_acc_2026_12_07', price: '$536.81 MXN', date: '2026-12-07', qty: 17 }, { manualId: 'man_acc_2026_12_08', price: '$538.90 MXN', date: '2026-12-08', qty: 17 }, { manualId: 'man_acc_2026_12_09', price: '$541.52 MXN', date: '2026-12-09', qty: 17 }, { manualId: 'man_acc_2026_12_10', price: '$537.26 MXN', date: '2026-12-10', qty: 17 }, { manualId: 'man_acc_2026_12_11', price: '$540.28 MXN', date: '2026-12-11', qty: 17 }, { manualId: 'man_acc_otca_2026_12_11', price: '$540.28 MXN', date: '2026-12-11', qty: 10 }, { manualId: 'man_acc_2026_12_14', price: '$541.69 MXN', date: '2026-12-14', qty: 16 }, { manualId: 'man_acc_2026_12_15', price: '$540.37 MXN', date: '2026-12-15', qty: 16 }, { manualId: 'man_acc_2026_12_16', price: '$540.37 MXN', date: '2026-12-16', qty: 16 }, { manualId: 'man_acc_2026_12_17', price: '$542.88 MXN', date: '2026-12-17', qty: 16 }, { manualId: 'man_acc_2026_12_18', price: '$541.79 MXN', date: '2026-12-18', qty: 16 }, { manualId: 'man_acc_otca_2026_12_18', price: '$541.79 MXN', date: '2026-12-18', qty: 10 }, { manualId: 'man_acc_2026_12_21', price: '$546.33 MXN', date: '2026-12-21', qty: 16 }, { manualId: 'man_acc_2026_12_22', price: '$542.32 MXN', date: '2026-12-22', qty: 16 }, { manualId: 'man_acc_2026_12_23', price: '$542.83 MXN', date: '2026-12-23', qty: 16 }, { manualId: 'man_acc_2026_12_24', price: '$541.28 MXN', date: '2026-12-24', qty: 16 }, { manualId: 'man_acc_otca_2026_12_24', price: '$542.83 MXN', date: '2026-12-24', qty: 10 }, { manualId: 'man_acc_2026_12_28', price: '$539.76 MXN', date: '2026-12-28', qty: 16 }, { manualId: 'man_acc_2026_12_29', price: '$541.50 MXN', date: '2026-12-29', qty: 16 }, { manualId: 'man_acc_2026_12_30', price: '$540.78 MXN', date: '2026-12-30', qty: 16 }, { manualId: 'man_acc_2026_12_31', price: '$543.99 MXN', date: '2026-12-31', qty: 14 }, { manualId: 'man_acc_otca_2026_12_31', price: '$541.50 MXN', date: '2026-12-31', qty: 10 }],
  122: [_h(JUN, 467.70, JUNd, 44), _h(JUL, 475.17, JULd, 42), _h(S11, 461.48, S11d, 40), _h(S14, 461.44, S14d, 40), _h(S15, 465.71, S15d, 40), _h(S18, 467.33, S18d, 40), _h(S22, 468.23, S22d, 40), _h(S25, 479.71, S25d, 40), { manualId: 'man_acc_2026_09_29', price: '$485.11 MXN', date: '2026-09-29', qty: 38 }, { manualId: 'man_acc_2026_10_01', price: '$491.31 MXN', date: '2026-10-01', qty: 38 }, { manualId: 'man_acc_2026_10_02', price: '$499.46 MXN', date: '2026-10-02', qty: 38 }, { manualId: 'man_acc_2026_10_05', price: '$494.60 MXN', date: '2026-10-05', qty: 38 }, { manualId: 'man_acc_2026_10_06', price: '$493.08 MXN', date: '2026-10-06', qty: 38 }, { manualId: 'man_acc_2026_10_07', price: '$488.53 MXN', date: '2026-10-07', qty: 38 }, { manualId: 'man_acc_2026_10_09', price: '$492.49 MXN', date: '2026-10-09', qty: 38 }, { manualId: 'man_acc_2026_10_13', price: '$496.34 MXN', date: '2026-10-13', qty: 38 }, { manualId: 'man_acc_2026_10_15', price: '$502.72 MXN', date: '2026-10-15', qty: 38 }, { manualId: 'man_acc_2026_10_16', price: '$500.98 MXN', date: '2026-10-16', qty: 38 }, { manualId: 'man_acc_2026_10_19', price: '$502.83 MXN', date: '2026-10-19', qty: 38 }, { manualId: 'man_acc_2026_10_20', price: '$500.99 MXN', date: '2026-10-20', qty: 38 }, { manualId: 'man_acc_2026_10_21', price: '$500.85 MXN', date: '2026-10-21', qty: 38 }, { manualId: 'man_acc_2026_10_22', price: '$506.90 MXN', date: '2026-10-22', qty: 38 }, { manualId: 'man_acc_2026_10_23', price: '$508.47 MXN', date: '2026-10-23', qty: 38 }, { manualId: 'man_acc_2026_10_26', price: '$507.56 MXN', date: '2026-10-26', qty: 38 }, { manualId: 'man_acc_2026_10_27', price: '$505.19 MXN', date: '2026-10-27', qty: 38 }, { manualId: 'man_acc_otca_2026_10_30', price: '$511.58 MXN', date: '2026-10-30', qty: 10 }, { manualId: 'man_acc_2026_10_30', price: '$511.58 MXN', date: '2026-10-30', qty: 38 }, { manualId: 'man_acc_2026_11_03', price: '$511.08 MXN', date: '2026-11-03', qty: 38 }, { manualId: 'man_acc_2026_11_04', price: '$510.07 MXN', date: '2026-11-04', qty: 38 }, { manualId: 'man_acc_2026_11_05', price: '$506.52 MXN', date: '2026-11-05', qty: 38 }, { manualId: 'man_acc_2026_11_06', price: '$508.86 MXN', date: '2026-11-06', qty: 38 }, { manualId: 'man_acc_otca_2026_11_06', price: '$508.86 MXN', date: '2026-11-06', qty: 10 }, { manualId: 'man_acc_2026_11_09', price: '$506.55 MXN', date: '2026-11-09', qty: 38 }, { manualId: 'man_acc_2026_11_10', price: '$505.70 MXN', date: '2026-11-10', qty: 38 }, { manualId: 'man_acc_2026_11_11', price: '$507.58 MXN', date: '2026-11-11', qty: 38 }, { manualId: 'man_acc_2026_11_12', price: '$506.26 MXN', date: '2026-11-12', qty: 38 }, { manualId: 'man_acc_2026_11_13', price: '$506.25 MXN', date: '2026-11-13', qty: 38 }, { manualId: 'man_acc_otca_2026_11_13', price: '$506.25 MXN', date: '2026-11-13', qty: 10 }, { manualId: 'man_acc_2026_11_17', price: '$504.45 MXN', date: '2026-11-17', qty: 38 }, { manualId: 'man_acc_2026_11_18', price: '$502.14 MXN', date: '2026-11-18', qty: 38 }, { manualId: 'man_acc_2026_11_19', price: '$507.71 MXN', date: '2026-11-19', qty: 38 }, { manualId: 'man_acc_2026_11_20', price: '$517.35 MXN', date: '2026-11-20', qty: 38 }, { manualId: 'man_acc_otca_2026_11_20', price: '$517.35 MXN', date: '2026-11-20', qty: 10 }, { manualId: 'man_acc_2026_11_23', price: '$517.24 MXN', date: '2026-11-23', qty: 38 }, { manualId: 'man_acc_2026_11_24', price: '$521.10 MXN', date: '2026-11-24', qty: 38 }, { manualId: 'man_acc_2026_11_25', price: '$526.59 MXN', date: '2026-11-25', qty: 38 }, { manualId: 'man_acc_2026_11_26', price: '$535.76 MXN', date: '2026-11-26', qty: 38 }, { manualId: 'man_acc_2026_11_27', price: '$536.20 MXN', date: '2026-11-27', qty: 38 }, { manualId: 'man_acc_otca_2026_11_27', price: '$536.20 MXN', date: '2026-11-27', qty: 10 }, { manualId: 'man_acc_2026_12_01', price: '$536.38 MXN', date: '2026-12-01', qty: 38 }, { manualId: 'man_acc_2026_12_02', price: '$534.38 MXN', date: '2026-12-02', qty: 38 }, { manualId: 'man_acc_2026_12_03', price: '$533.28 MXN', date: '2026-12-03', qty: 38 }, { manualId: 'man_acc_2026_12_04', price: '$535.03 MXN', date: '2026-12-04', qty: 38 }, { manualId: 'man_acc_otca_2026_12_04', price: '$535.03 MXN', date: '2026-12-04', qty: 10 }, { manualId: 'man_acc_2026_12_07', price: '$536.81 MXN', date: '2026-12-07', qty: 38 }, { manualId: 'man_acc_2026_12_08', price: '$538.90 MXN', date: '2026-12-08', qty: 38 }, { manualId: 'man_acc_2026_12_09', price: '$541.52 MXN', date: '2026-12-09', qty: 38 }, { manualId: 'man_acc_2026_12_10', price: '$537.26 MXN', date: '2026-12-10', qty: 38 }, { manualId: 'man_acc_2026_12_11', price: '$540.28 MXN', date: '2026-12-11', qty: 38 }, { manualId: 'man_acc_otca_2026_12_11', price: '$540.28 MXN', date: '2026-12-11', qty: 10 }, { manualId: 'man_acc_2026_12_14', price: '$541.69 MXN', date: '2026-12-14', qty: 38 }, { manualId: 'man_acc_2026_12_15', price: '$540.37 MXN', date: '2026-12-15', qty: 38 }, { manualId: 'man_acc_2026_12_16', price: '$540.37 MXN', date: '2026-12-16', qty: 38 }, { manualId: 'man_acc_2026_12_17', price: '$542.88 MXN', date: '2026-12-17', qty: 38 }, { manualId: 'man_acc_2026_12_18', price: '$541.79 MXN', date: '2026-12-18', qty: 38 }, { manualId: 'man_acc_otca_2026_12_18', price: '$541.79 MXN', date: '2026-12-18', qty: 10 }, { manualId: 'man_acc_2026_12_21', price: '$546.33 MXN', date: '2026-12-21', qty: 38 }, { manualId: 'man_acc_2026_12_22', price: '$542.32 MXN', date: '2026-12-22', qty: 38 }, { manualId: 'man_acc_2026_12_23', price: '$542.83 MXN', date: '2026-12-23', qty: 38 }, { manualId: 'man_acc_2026_12_24', price: '$541.28 MXN', date: '2026-12-24', qty: 38 }, { manualId: 'man_acc_otca_2026_12_24', price: '$542.83 MXN', date: '2026-12-24', qty: 10 }, { manualId: 'man_acc_2026_12_28', price: '$539.76 MXN', date: '2026-12-28', qty: 38 }, { manualId: 'man_acc_2026_12_29', price: '$541.50 MXN', date: '2026-12-29', qty: 38 }, { manualId: 'man_acc_2026_12_30', price: '$540.78 MXN', date: '2026-12-30', qty: 38 }, { manualId: 'man_acc_2026_12_31', price: '$543.99 MXN', date: '2026-12-31', qty: 36 }, { manualId: 'man_acc_otca_2026_12_31', price: '$541.50 MXN', date: '2026-12-31', qty: 10 }],
  123: [_h(JUN, 577.82, JUNd, 30), _h(JUL, 578.51, JULd, 30), _h(S11, 570.95, S11d, 30), _h(S14, 569.13, S14d, 30), _h(S15, 571.87, S15d, 30), _h(S18, 570.70, S18d, 30), _h(S22, 571.97, S22d, 30), _h(S25, 580.53, S25d, 26), { manualId: 'man_acc_2026_09_29', price: '$587.02 MXN', date: '2026-09-29', qty: 24 }, { manualId: 'man_acc_2026_10_01', price: '$593.79 MXN', date: '2026-10-01', qty: 24 }, { manualId: 'man_acc_2026_10_02', price: '$600.18 MXN', date: '2026-10-02', qty: 24 }, { manualId: 'man_acc_2026_10_05', price: '$591.24 MXN', date: '2026-10-05', qty: 24 }, { manualId: 'man_acc_2026_10_06', price: '$587.64 MXN', date: '2026-10-06', qty: 24 }, { manualId: 'man_acc_2026_10_07', price: '$584.43 MXN', date: '2026-10-07', qty: 24 }, { manualId: 'man_acc_2026_10_09', price: '$585.97 MXN', date: '2026-10-09', qty: 22 }, { manualId: 'man_acc_2026_10_13', price: '$590.05 MXN', date: '2026-10-13', qty: 22 }, { manualId: 'man_acc_2026_10_15', price: '$598.59 MXN', date: '2026-10-15', qty: 22 }, { manualId: 'man_acc_2026_10_16', price: '$597.75 MXN', date: '2026-10-16', qty: 22 }, { manualId: 'man_acc_2026_10_19', price: '$602.37 MXN', date: '2026-10-19', qty: 22 }, { manualId: 'man_acc_2026_10_20', price: '$598.00 MXN', date: '2026-10-20', qty: 22 }, { manualId: 'man_acc_2026_10_21', price: '$597.27 MXN', date: '2026-10-21', qty: 22 }, { manualId: 'man_acc_2026_10_22', price: '$605.81 MXN', date: '2026-10-22', qty: 22 }, { manualId: 'man_acc_2026_10_23', price: '$606.72 MXN', date: '2026-10-23', qty: 22 }, { manualId: 'man_acc_2026_10_26', price: '$604.60 MXN', date: '2026-10-26', qty: 22 }, { manualId: 'man_acc_2026_10_27', price: '$601.73 MXN', date: '2026-10-27', qty: 22 }, { manualId: 'man_acc_2026_10_30', price: '$606.48 MXN', date: '2026-10-30', qty: 20 }, { manualId: 'man_acc_2026_11_03', price: '$608.76 MXN', date: '2026-11-03', qty: 20 }, { manualId: 'man_acc_2026_11_04', price: '$606.81 MXN', date: '2026-11-04', qty: 20 }, { manualId: 'man_acc_2026_11_05', price: '$606.54 MXN', date: '2026-11-05', qty: 20 }, { manualId: 'man_acc_2026_11_06', price: '$607.58 MXN', date: '2026-11-06', qty: 20 }, { manualId: 'man_acc_2026_11_09', price: '$602.19 MXN', date: '2026-11-09', qty: 20 }, { manualId: 'man_acc_2026_11_10', price: '$602.09 MXN', date: '2026-11-10', qty: 20 }, { manualId: 'man_acc_2026_11_11', price: '$605.85 MXN', date: '2026-11-11', qty: 20 }, { manualId: 'man_acc_2026_11_12', price: '$599.88 MXN', date: '2026-11-12', qty: 20 }, { manualId: 'man_acc_2026_11_13', price: '$597.55 MXN', date: '2026-11-13', qty: 20 }, { manualId: 'man_acc_2026_11_17', price: '$593.32 MXN', date: '2026-11-17', qty: 20 }, { manualId: 'man_acc_2026_11_18', price: '$587.20 MXN', date: '2026-11-18', qty: 20 }, { manualId: 'man_acc_2026_11_19', price: '$592.19 MXN', date: '2026-11-19', qty: 20 }, { manualId: 'man_acc_2026_11_20', price: '$605.09 MXN', date: '2026-11-20', qty: 20 }, { manualId: 'man_acc_2026_11_23', price: '$603.06 MXN', date: '2026-11-23', qty: 20 }, { manualId: 'man_acc_2026_11_24', price: '$607.73 MXN', date: '2026-11-24', qty: 20 }, { manualId: 'man_acc_2026_11_25', price: '$613.88 MXN', date: '2026-11-25', qty: 20 }, { manualId: 'man_acc_2026_11_26', price: '$623.60 MXN', date: '2026-11-26', qty: 20 }, { manualId: 'man_acc_2026_11_27', price: '$626.09 MXN', date: '2026-11-27', qty: 20 }, { manualId: 'man_acc_2026_12_01', price: '$622.47 MXN', date: '2026-12-01', qty: 18 }, { manualId: 'man_acc_2026_12_02', price: '$620.89 MXN', date: '2026-12-02', qty: 18 }, { manualId: 'man_acc_2026_12_03', price: '$616.71 MXN', date: '2026-12-03', qty: 18 }, { manualId: 'man_acc_2026_12_04', price: '$616.58 MXN', date: '2026-12-04', qty: 18 }, { manualId: 'man_acc_2026_12_07', price: '$617.23 MXN', date: '2026-12-07', qty: 18 }, { manualId: 'man_acc_2026_12_08', price: '$623.27 MXN', date: '2026-12-08', qty: 18 }, { manualId: 'man_acc_2026_12_09', price: '$624.69 MXN', date: '2026-12-09', qty: 18 }, { manualId: 'man_acc_2026_12_10', price: '$621.42 MXN', date: '2026-12-10', qty: 18 }, { manualId: 'man_acc_2026_12_11', price: '$624.41 MXN', date: '2026-12-11', qty: 18 }, { manualId: 'man_acc_2026_12_14', price: '$623.85 MXN', date: '2026-12-14', qty: 18 }, { manualId: 'man_acc_2026_12_15', price: '$618.38 MXN', date: '2026-12-15', qty: 18 }, { manualId: 'man_acc_2026_12_16', price: '$617.01 MXN', date: '2026-12-16', qty: 18 }, { manualId: 'man_acc_2026_12_17', price: '$618.23 MXN', date: '2026-12-17', qty: 18 }, { manualId: 'man_acc_2026_12_18', price: '$616.81 MXN', date: '2026-12-18', qty: 18 }, { manualId: 'man_acc_2026_12_21', price: '$622.76 MXN', date: '2026-12-21', qty: 18 }, { manualId: 'man_acc_2026_12_22', price: '$617.79 MXN', date: '2026-12-22', qty: 18 }, { manualId: 'man_acc_2026_12_23', price: '$617.91 MXN', date: '2026-12-23', qty: 18 }, { manualId: 'man_acc_2026_12_24', price: '$615.17 MXN', date: '2026-12-24', qty: 18 }, { manualId: 'man_acc_2026_12_28', price: '$614.01 MXN', date: '2026-12-28', qty: 18 }, { manualId: 'man_acc_2026_12_29', price: '$615.25 MXN', date: '2026-12-29', qty: 18 }, { manualId: 'man_acc_2026_12_30', price: '$614.42 MXN', date: '2026-12-30', qty: 18 }, { manualId: 'man_acc_2026_12_31', price: '$613.88 MXN', date: '2026-12-31', qty: 18 }],
  124: [_h(JUN, 530.09, JUNd, 2), _h(JUN18, 529.07, JUN18d, 10), _h(JUL, 530.73, JULd, 2), { manualId: 'man_acc_2026_10_16', price: '$548.38 MXN', date: '2026-10-16', qty: 20 }, { manualId: 'man_acc_2026_10_19', price: '$552.61 MXN', date: '2026-10-19', qty: 20 }, { manualId: 'man_acc_2026_10_20', price: '$548.61 MXN', date: '2026-10-20', qty: 16 }, { manualId: 'man_acc_2026_10_21', price: '$547.94 MXN', date: '2026-10-21', qty: 14 }, { manualId: 'man_acc_2026_10_22', price: '$555.77 MXN', date: '2026-10-22', qty: 9 }, { manualId: 'man_acc_2026_10_23', price: '$556.61 MXN', date: '2026-10-23', qty: 7 }, { manualId: 'man_acc_2026_10_26', price: '$554.67 MXN', date: '2026-10-26', qty: 1 }],
  125: [_h(JUN, 623.53, JUNd, 29), _h(JUN18, 618.96, JUN18d, 1), _h(JUL, 633.50, JULd, 27), _h(S11, 615.24, S11d, 27), _h(S14, 615.19, S14d, 27), _h(S15, 620.88, S15d, 27), _h(S18, 623.04, S18d, 27), _h(S22, 624.24, S22d, 27), _h(S25, 639.54, S25d, 27), { manualId: 'man_acc_2026_10_01', price: '$655.01 MXN', date: '2026-10-01', qty: 27 }, { manualId: 'man_acc_2026_10_02', price: '$665.87 MXN', date: '2026-10-02', qty: 27 }, { manualId: 'man_acc_2026_10_05', price: '$659.40 MXN', date: '2026-10-05', qty: 27 }, { manualId: 'man_acc_2026_10_06', price: '$657.37 MXN', date: '2026-10-06', qty: 27 }, { manualId: 'man_acc_2026_10_07', price: '$651.30 MXN', date: '2026-10-07', qty: 27 }, { manualId: 'man_acc_2026_10_09', price: '$656.59 MXN', date: '2026-10-09', qty: 27 }, { manualId: 'man_acc_2026_10_13', price: '$661.71 MXN', date: '2026-10-13', qty: 27 }, { manualId: 'man_acc_2026_10_15', price: '$670.22 MXN', date: '2026-10-15', qty: 27 }, { manualId: 'man_acc_2026_10_16', price: '$667.91 MXN', date: '2026-10-16', qty: 27 }, { manualId: 'man_acc_2026_10_19', price: '$670.37 MXN', date: '2026-10-19', qty: 27 }, { manualId: 'man_acc_2026_10_20', price: '$667.92 MXN', date: '2026-10-20', qty: 27 }, { manualId: 'man_acc_2026_10_21', price: '$667.73 MXN', date: '2026-10-21', qty: 27 }, { manualId: 'man_acc_2026_10_22', price: '$675.79 MXN', date: '2026-10-22', qty: 27 }, { manualId: 'man_acc_2026_10_23', price: '$677.89 MXN', date: '2026-10-23', qty: 27 }, { manualId: 'man_acc_2026_10_26', price: '$676.68 MXN', date: '2026-10-26', qty: 27 }, { manualId: 'man_acc_2026_10_27', price: '$673.52 MXN', date: '2026-10-27', qty: 27 }, { manualId: 'man_acc_otca_2026_10_30', price: '$650.92 MXN', date: '2026-10-30', qty: 1 }, { manualId: 'man_acc_2026_10_30', price: '$682.04 MXN', date: '2026-10-30', qty: 27 }, { manualId: 'man_acc_2026_11_03', price: '$681.36 MXN', date: '2026-11-03', qty: 27 }, { manualId: 'man_acc_2026_11_04', price: '$680.02 MXN', date: '2026-11-04', qty: 27 }, { manualId: 'man_acc_2026_11_05', price: '$675.28 MXN', date: '2026-11-05', qty: 27 }, { manualId: 'man_acc_2026_11_06', price: '$678.41 MXN', date: '2026-11-06', qty: 27 }, { manualId: 'man_acc_otca_2026_11_06', price: '$652.10 MXN', date: '2026-11-06', qty: 1 }, { manualId: 'man_acc_2026_11_09', price: '$675.33 MXN', date: '2026-11-09', qty: 27 }, { manualId: 'man_acc_2026_11_10', price: '$674.19 MXN', date: '2026-11-10', qty: 27 }, { manualId: 'man_acc_2026_11_11', price: '$676.71 MXN', date: '2026-11-11', qty: 27 }, { manualId: 'man_acc_2026_11_12', price: '$674.95 MXN', date: '2026-11-12', qty: 27 }, { manualId: 'man_acc_2026_11_13', price: '$674.93 MXN', date: '2026-11-13', qty: 27 }, { manualId: 'man_acc_otca_2026_11_13', price: '$641.33 MXN', date: '2026-11-13', qty: 1 }, { manualId: 'man_acc_2026_11_17', price: '$672.53 MXN', date: '2026-11-17', qty: 27 }, { manualId: 'man_acc_2026_11_18', price: '$669.45 MXN', date: '2026-11-18', qty: 27 }, { manualId: 'man_acc_2026_11_19', price: '$676.87 MXN', date: '2026-11-19', qty: 27 }, { manualId: 'man_acc_2026_11_20', price: '$689.73 MXN', date: '2026-11-20', qty: 27 }, { manualId: 'man_acc_otca_2026_11_20', price: '$649.42 MXN', date: '2026-11-20', qty: 1 }, { manualId: 'man_acc_2026_11_23', price: '$689.58 MXN', date: '2026-11-23', qty: 27 }, { manualId: 'man_acc_2026_11_24', price: '$694.72 MXN', date: '2026-11-24', qty: 27 }, { manualId: 'man_acc_2026_11_25', price: '$702.05 MXN', date: '2026-11-25', qty: 27 }, { manualId: 'man_acc_2026_11_26', price: '$714.27 MXN', date: '2026-11-26', qty: 27 }, { manualId: 'man_acc_2026_11_27', price: '$714.86 MXN', date: '2026-11-27', qty: 27 }, { manualId: 'man_acc_otca_2026_11_27', price: '$671.96 MXN', date: '2026-11-27', qty: 1 }, { manualId: 'man_acc_2026_12_01', price: '$715.10 MXN', date: '2026-12-01', qty: 27 }, { manualId: 'man_acc_2026_12_02', price: '$712.43 MXN', date: '2026-12-02', qty: 27 }, { manualId: 'man_acc_2026_12_03', price: '$710.96 MXN', date: '2026-12-03', qty: 27 }, { manualId: 'man_acc_2026_12_04', price: '$713.30 MXN', date: '2026-12-04', qty: 27 }, { manualId: 'man_acc_otca_2026_12_04', price: '$661.75 MXN', date: '2026-12-04', qty: 1 }, { manualId: 'man_acc_2026_12_07', price: '$715.67 MXN', date: '2026-12-07', qty: 27 }, { manualId: 'man_acc_2026_12_08', price: '$718.46 MXN', date: '2026-12-08', qty: 27 }, { manualId: 'man_acc_2026_12_09', price: '$721.95 MXN', date: '2026-12-09', qty: 27 }, { manualId: 'man_acc_2026_12_10', price: '$716.26 MXN', date: '2026-12-10', qty: 27 }, { manualId: 'man_acc_2026_12_11', price: '$720.30 MXN', date: '2026-12-11', qty: 27 }, { manualId: 'man_acc_otca_2026_12_11', price: '$670.16 MXN', date: '2026-12-11', qty: 1 }, { manualId: 'man_acc_2026_12_14', price: '$722.18 MXN', date: '2026-12-14', qty: 27 }, { manualId: 'man_acc_2026_12_15', price: '$720.41 MXN', date: '2026-12-15', qty: 27 }, { manualId: 'man_acc_2026_12_16', price: '$720.42 MXN', date: '2026-12-16', qty: 27 }, { manualId: 'man_acc_2026_12_17', price: '$723.77 MXN', date: '2026-12-17', qty: 27 }, { manualId: 'man_acc_2026_12_18', price: '$722.31 MXN', date: '2026-12-18', qty: 27 }, { manualId: 'man_acc_otca_2026_12_18', price: '$662.00 MXN', date: '2026-12-18', qty: 1 }, { manualId: 'man_acc_2026_12_21', price: '$728.36 MXN', date: '2026-12-21', qty: 27 }, { manualId: 'man_acc_2026_12_22', price: '$723.01 MXN', date: '2026-12-22', qty: 27 }, { manualId: 'man_acc_2026_12_23', price: '$723.69 MXN', date: '2026-12-23', qty: 27 }, { manualId: 'man_acc_2026_12_24', price: '$721.64 MXN', date: '2026-12-24', qty: 27 }, { manualId: 'man_acc_otca_2026_12_24', price: '$663.18 MXN', date: '2026-12-24', qty: 1 }, { manualId: 'man_acc_2026_12_28', price: '$719.60 MXN', date: '2026-12-28', qty: 27 }, { manualId: 'man_acc_2026_12_29', price: '$721.93 MXN', date: '2026-12-29', qty: 27 }, { manualId: 'man_acc_2026_12_30', price: '$720.96 MXN', date: '2026-12-30', qty: 27 }, { manualId: 'man_acc_2026_12_31', price: '$725.24 MXN', date: '2026-12-31', qty: 27 }, { manualId: 'man_acc_otca_2026_12_31', price: '$660.32 MXN', date: '2026-12-31', qty: 1 }],
  126: [_h(JUN, 977.69, JUNd, 20), _h(JUL, 993.32, JULd, 20), _h(S11, 964.70, S11d, 20), _h(S14, 964.61, S14d, 20), _h(S15, 973.54, S15d, 20), _h(S18, 976.92, S18d, 20), _h(S22, 978.8, S22d, 20), _h(S25, 1002.8, S25d, 20), { manualId: 'man_acc_2026_10_01', price: '$1,027.05 MXN', date: '2026-10-01', qty: 20 }, { manualId: 'man_acc_2026_10_02', price: '$1,044.08 MXN', date: '2026-10-02', qty: 20 }, { manualId: 'man_acc_2026_10_05', price: '$1,033.94 MXN', date: '2026-10-05', qty: 20 }, { manualId: 'man_acc_2026_10_06', price: '$1,030.75 MXN', date: '2026-10-06', qty: 20 }, { manualId: 'man_acc_2026_10_07', price: '$1,021.24 MXN', date: '2026-10-07', qty: 20 }, { manualId: 'man_acc_2026_10_09', price: '$1,029.53 MXN', date: '2026-10-09', qty: 20 }, { manualId: 'man_acc_2026_10_13', price: '$1,037.57 MXN', date: '2026-10-13', qty: 20 }, { manualId: 'man_acc_2026_10_15', price: '$1,050.90 MXN', date: '2026-10-15', qty: 20 }, { manualId: 'man_acc_2026_10_16', price: '$1,047.28 MXN', date: '2026-10-16', qty: 20 }, { manualId: 'man_acc_2026_10_19', price: '$1,051.14 MXN', date: '2026-10-19', qty: 20 }, { manualId: 'man_acc_2026_10_20', price: '$1,047.29 MXN', date: '2026-10-20', qty: 20 }, { manualId: 'man_acc_2026_10_21', price: '$1,046.99 MXN', date: '2026-10-21', qty: 20 }, { manualId: 'man_acc_2026_10_22', price: '$1,059.64 MXN', date: '2026-10-22', qty: 20 }, { manualId: 'man_acc_2026_10_23', price: '$1,062.94 MXN', date: '2026-10-23', qty: 20 }, { manualId: 'man_acc_2026_10_26', price: '$1,061.03 MXN', date: '2026-10-26', qty: 20 }, { manualId: 'man_acc_2026_10_27', price: '$1,056.08 MXN', date: '2026-10-27', qty: 20 }, { manualId: 'man_acc_2026_10_30', price: '$1,069.43 MXN', date: '2026-10-30', qty: 20 }, { manualId: 'man_acc_2026_11_03', price: '$1,068.38 MXN', date: '2026-11-03', qty: 20 }, { manualId: 'man_acc_2026_11_04', price: '$1,066.27 MXN', date: '2026-11-04', qty: 20 }, { manualId: 'man_acc_2026_11_05', price: '$1,058.84 MXN', date: '2026-11-05', qty: 20 }, { manualId: 'man_acc_2026_11_06', price: '$1,063.74 MXN', date: '2026-11-06', qty: 20 }, { manualId: 'man_acc_2026_11_09', price: '$1,058.91 MXN', date: '2026-11-09', qty: 20 }, { manualId: 'man_acc_2026_11_10', price: '$1,057.13 MXN', date: '2026-11-10', qty: 20 }, { manualId: 'man_acc_2026_11_11', price: '$1,061.08 MXN', date: '2026-11-11', qty: 20 }, { manualId: 'man_acc_2026_11_12', price: '$1,058.32 MXN', date: '2026-11-12', qty: 20 }, { manualId: 'man_acc_2026_11_13', price: '$1,058.29 MXN', date: '2026-11-13', qty: 20 }, { manualId: 'man_acc_2026_11_17', price: '$1,054.52 MXN', date: '2026-11-17', qty: 20 }, { manualId: 'man_acc_2026_11_18', price: '$1,049.70 MXN', date: '2026-11-18', qty: 20 }, { manualId: 'man_acc_2026_11_19', price: '$1,061.33 MXN', date: '2026-11-19', qty: 20 }, { manualId: 'man_acc_2026_11_20', price: '$1,081.49 MXN', date: '2026-11-20', qty: 20 }, { manualId: 'man_acc_2026_11_23', price: '$1,081.26 MXN', date: '2026-11-23', qty: 20 }, { manualId: 'man_acc_2026_11_24', price: '$1,089.33 MXN', date: '2026-11-24', qty: 20 }, { manualId: 'man_acc_2026_11_25', price: '$1,100.81 MXN', date: '2026-11-25', qty: 20 }, { manualId: 'man_acc_2026_11_26', price: '$1,119.98 MXN', date: '2026-11-26', qty: 20 }, { manualId: 'man_acc_2026_11_27', price: '$1,120.90 MXN', date: '2026-11-27', qty: 20 }, { manualId: 'man_acc_2026_12_01', price: '$1,121.27 MXN', date: '2026-12-01', qty: 20 }, { manualId: 'man_acc_2026_12_02', price: '$1,117.09 MXN', date: '2026-12-02', qty: 20 }, { manualId: 'man_acc_2026_12_03', price: '$1,114.79 MXN', date: '2026-12-03', qty: 20 }, { manualId: 'man_acc_2026_12_04', price: '$1,118.45 MXN', date: '2026-12-04', qty: 20 }, { manualId: 'man_acc_2026_12_07', price: '$1,122.18 MXN', date: '2026-12-07', qty: 20 }, { manualId: 'man_acc_2026_12_08', price: '$1,126.54 MXN', date: '2026-12-08', qty: 20 }, { manualId: 'man_acc_2026_12_09', price: '$1,132.01 MXN', date: '2026-12-09', qty: 20 }, { manualId: 'man_acc_2026_12_10', price: '$1,123.10 MXN', date: '2026-12-10', qty: 20 }, { manualId: 'man_acc_2026_12_11', price: '$1,129.43 MXN', date: '2026-12-11', qty: 20 }, { manualId: 'man_acc_2026_12_14', price: '$1,132.38 MXN', date: '2026-12-14', qty: 20 }, { manualId: 'man_acc_2026_12_15', price: '$1,129.61 MXN', date: '2026-12-15', qty: 20 }, { manualId: 'man_acc_2026_12_16', price: '$1,129.62 MXN', date: '2026-12-16', qty: 20 }, { manualId: 'man_acc_2026_12_17', price: '$1,134.87 MXN', date: '2026-12-17', qty: 20 }, { manualId: 'man_acc_2026_12_18', price: '$1,132.58 MXN', date: '2026-12-18', qty: 20 }, { manualId: 'man_acc_2026_12_21', price: '$1,142.07 MXN', date: '2026-12-21', qty: 20 }, { manualId: 'man_acc_2026_12_22', price: '$1,133.69 MXN', date: '2026-12-22', qty: 20 }, { manualId: 'man_acc_2026_12_23', price: '$1,134.75 MXN', date: '2026-12-23', qty: 20 }, { manualId: 'man_acc_2026_12_24', price: '$1,131.53 MXN', date: '2026-12-24', qty: 20 }, { manualId: 'man_acc_2026_12_28', price: '$1,128.33 MXN', date: '2026-12-28', qty: 20 }, { manualId: 'man_acc_2026_12_29', price: '$1,131.98 MXN', date: '2026-12-29', qty: 20 }, { manualId: 'man_acc_2026_12_30', price: '$1,130.46 MXN', date: '2026-12-30', qty: 20 }, { manualId: 'man_acc_2026_12_31', price: '$1,137.18 MXN', date: '2026-12-31', qty: 20 }],
  127: [_h(JUN, 977.69, JUNd, 6), _h(JUL, 993.32, JULd, 6), _h(S11, 964.70, S11d, 6), _h(S14, 964.61, S14d, 6), _h(S15, 973.54, S15d, 6), _h(S18, 976.92, S18d, 6), _h(S22, 978.8, S22d, 6), _h(S25, 1002.8, S25d, 6), { manualId: 'man_acc_2026_09_29', price: '$646.75 MXN', date: '2026-09-29', qty: 27 }, { manualId: 'man_acc_2026_10_01', price: '$1,027.05 MXN', date: '2026-10-01', qty: 6 }, { manualId: 'man_acc_2026_10_02', price: '$1,044.08 MXN', date: '2026-10-02', qty: 6 }, { manualId: 'man_acc_2026_10_05', price: '$1,033.94 MXN', date: '2026-10-05', qty: 6 }, { manualId: 'man_acc_2026_10_06', price: '$1,030.75 MXN', date: '2026-10-06', qty: 6 }, { manualId: 'man_acc_2026_10_07', price: '$1,021.24 MXN', date: '2026-10-07', qty: 6 }, { manualId: 'man_acc_2026_10_09', price: '$1,029.53 MXN', date: '2026-10-09', qty: 6 }, { manualId: 'man_acc_2026_10_13', price: '$1,037.57 MXN', date: '2026-10-13', qty: 6 }, { manualId: 'man_acc_2026_10_15', price: '$1,050.90 MXN', date: '2026-10-15', qty: 6 }, { manualId: 'man_acc_2026_10_16', price: '$1,047.28 MXN', date: '2026-10-16', qty: 6 }, { manualId: 'man_acc_2026_10_19', price: '$1,051.14 MXN', date: '2026-10-19', qty: 6 }, { manualId: 'man_acc_2026_10_20', price: '$1,047.29 MXN', date: '2026-10-20', qty: 6 }, { manualId: 'man_acc_2026_10_21', price: '$1,046.99 MXN', date: '2026-10-21', qty: 6 }, { manualId: 'man_acc_2026_10_22', price: '$1,059.64 MXN', date: '2026-10-22', qty: 6 }, { manualId: 'man_acc_2026_10_23', price: '$1,062.94 MXN', date: '2026-10-23', qty: 6 }, { manualId: 'man_acc_2026_10_26', price: '$1,061.03 MXN', date: '2026-10-26', qty: 6 }, { manualId: 'man_acc_2026_10_27', price: '$1,056.08 MXN', date: '2026-10-27', qty: 6 }, { manualId: 'man_acc_2026_10_30', price: '$1,069.43 MXN', date: '2026-10-30', qty: 6 }, { manualId: 'man_acc_2026_11_03', price: '$1,068.38 MXN', date: '2026-11-03', qty: 6 }, { manualId: 'man_acc_2026_11_04', price: '$1,066.27 MXN', date: '2026-11-04', qty: 6 }, { manualId: 'man_acc_2026_11_05', price: '$1,058.84 MXN', date: '2026-11-05', qty: 6 }, { manualId: 'man_acc_2026_11_06', price: '$1,063.74 MXN', date: '2026-11-06', qty: 6 }, { manualId: 'man_acc_2026_11_09', price: '$1,058.91 MXN', date: '2026-11-09', qty: 6 }, { manualId: 'man_acc_2026_11_10', price: '$1,057.13 MXN', date: '2026-11-10', qty: 6 }, { manualId: 'man_acc_2026_11_11', price: '$1,061.08 MXN', date: '2026-11-11', qty: 6 }, { manualId: 'man_acc_2026_11_12', price: '$1,058.32 MXN', date: '2026-11-12', qty: 6 }, { manualId: 'man_acc_2026_11_13', price: '$1,058.29 MXN', date: '2026-11-13', qty: 6 }, { manualId: 'man_acc_2026_11_17', price: '$1,054.52 MXN', date: '2026-11-17', qty: 6 }, { manualId: 'man_acc_2026_11_18', price: '$1,049.70 MXN', date: '2026-11-18', qty: 6 }, { manualId: 'man_acc_2026_11_19', price: '$1,061.33 MXN', date: '2026-11-19', qty: 6 }, { manualId: 'man_acc_2026_11_20', price: '$1,081.49 MXN', date: '2026-11-20', qty: 6 }, { manualId: 'man_acc_2026_11_23', price: '$1,081.26 MXN', date: '2026-11-23', qty: 6 }, { manualId: 'man_acc_2026_11_24', price: '$1,089.33 MXN', date: '2026-11-24', qty: 6 }, { manualId: 'man_acc_2026_11_25', price: '$1,100.81 MXN', date: '2026-11-25', qty: 6 }, { manualId: 'man_acc_2026_11_26', price: '$1,119.98 MXN', date: '2026-11-26', qty: 6 }, { manualId: 'man_acc_2026_11_27', price: '$1,120.90 MXN', date: '2026-11-27', qty: 6 }, { manualId: 'man_acc_2026_12_01', price: '$1,121.27 MXN', date: '2026-12-01', qty: 6 }, { manualId: 'man_acc_2026_12_02', price: '$1,117.09 MXN', date: '2026-12-02', qty: 6 }, { manualId: 'man_acc_2026_12_03', price: '$1,114.79 MXN', date: '2026-12-03', qty: 6 }, { manualId: 'man_acc_2026_12_04', price: '$1,118.45 MXN', date: '2026-12-04', qty: 6 }, { manualId: 'man_acc_2026_12_07', price: '$1,122.18 MXN', date: '2026-12-07', qty: 6 }, { manualId: 'man_acc_2026_12_08', price: '$1,126.54 MXN', date: '2026-12-08', qty: 6 }, { manualId: 'man_acc_2026_12_09', price: '$1,132.01 MXN', date: '2026-12-09', qty: 6 }, { manualId: 'man_acc_2026_12_10', price: '$1,123.10 MXN', date: '2026-12-10', qty: 6 }, { manualId: 'man_acc_2026_12_11', price: '$1,129.43 MXN', date: '2026-12-11', qty: 6 }, { manualId: 'man_acc_2026_12_14', price: '$1,132.38 MXN', date: '2026-12-14', qty: 6 }, { manualId: 'man_acc_2026_12_15', price: '$1,129.61 MXN', date: '2026-12-15', qty: 6 }, { manualId: 'man_acc_2026_12_16', price: '$1,129.62 MXN', date: '2026-12-16', qty: 6 }, { manualId: 'man_acc_2026_12_17', price: '$1,134.87 MXN', date: '2026-12-17', qty: 6 }, { manualId: 'man_acc_2026_12_18', price: '$1,132.58 MXN', date: '2026-12-18', qty: 6 }, { manualId: 'man_acc_2026_12_21', price: '$1,142.07 MXN', date: '2026-12-21', qty: 6 }, { manualId: 'man_acc_2026_12_22', price: '$1,133.69 MXN', date: '2026-12-22', qty: 6 }, { manualId: 'man_acc_2026_12_23', price: '$1,134.75 MXN', date: '2026-12-23', qty: 6 }, { manualId: 'man_acc_2026_12_24', price: '$1,131.53 MXN', date: '2026-12-24', qty: 6 }, { manualId: 'man_acc_2026_12_28', price: '$1,128.33 MXN', date: '2026-12-28', qty: 6 }, { manualId: 'man_acc_2026_12_29', price: '$1,131.98 MXN', date: '2026-12-29', qty: 6 }, { manualId: 'man_acc_2026_12_30', price: '$1,130.46 MXN', date: '2026-12-30', qty: 6 }, { manualId: 'man_acc_2026_12_31', price: '$1,137.18 MXN', date: '2026-12-31', qty: 6 }],
  128: [_h(JUN18, 619.95, JUN18d, 16), { manualId: 'man_acc_otca_2026_10_30', price: '$651.96 MXN', date: '2026-10-30', qty: 13 }, { manualId: 'man_acc_otca_2026_11_06', price: '$653.14 MXN', date: '2026-11-06', qty: 13 }, { manualId: 'man_acc_otca_2026_11_13', price: '$642.36 MXN', date: '2026-11-13', qty: 13 }, { manualId: 'man_acc_otca_2026_11_20', price: '$650.46 MXN', date: '2026-11-20', qty: 13 }, { manualId: 'man_acc_otca_2026_11_27', price: '$673.03 MXN', date: '2026-11-27', qty: 13 }, { manualId: 'man_acc_otca_2026_12_04', price: '$662.81 MXN', date: '2026-12-04', qty: 13 }, { manualId: 'man_acc_otca_2026_12_11', price: '$671.23 MXN', date: '2026-12-11', qty: 13 }, { manualId: 'man_acc_otca_2026_12_18', price: '$663.06 MXN', date: '2026-12-18', qty: 13 }, { manualId: 'man_acc_otca_2026_12_24', price: '$664.24 MXN', date: '2026-12-24', qty: 13 }, { manualId: 'man_acc_otca_2026_12_31', price: '$661.38 MXN', date: '2026-12-31', qty: 13 }],
  129: [_h(JUN18, 521.02, JUN18d, 12), _h(S18, 520.96, S18d, 30), _h(S22, 521.96, S22d, 28), _h(S25, 534.76, S25d, 20), { manualId: 'man_acc_2026_10_01', price: '$547.69 MXN', date: '2026-10-01', qty: 12 }, { manualId: 'man_acc_2026_10_02', price: '$556.77 MXN', date: '2026-10-02', qty: 12 }, { manualId: 'man_acc_2026_10_05', price: '$551.36 MXN', date: '2026-10-05', qty: 10 }, { manualId: 'man_acc_2026_10_06', price: '$549.67 MXN', date: '2026-10-06', qty: 10 }, { manualId: 'man_acc_2026_10_07', price: '$544.59 MXN', date: '2026-10-07', qty: 8 }, { manualId: 'man_acc_2026_10_09', price: '$549.01 MXN', date: '2026-10-09', qty: 3 }, { manualId: 'man_acc_2026_10_13', price: '$553.30 MXN', date: '2026-10-13', qty: 3 }, { manualId: 'man_acc_2026_10_15', price: '$560.41 MXN', date: '2026-10-15', qty: 3 }, { manualId: 'man_acc_2026_10_16', price: '$558.48 MXN', date: '2026-10-16', qty: 20 }, { manualId: 'man_acc_2026_10_19', price: '$560.54 MXN', date: '2026-10-19', qty: 20 }, { manualId: 'man_acc_2026_10_20', price: '$558.49 MXN', date: '2026-10-20', qty: 14 }, { manualId: 'man_acc_2026_10_21', price: '$558.32 MXN', date: '2026-10-21', qty: 12 }, { manualId: 'man_acc_2026_10_22', price: '$565.07 MXN', date: '2026-10-22', qty: 12 }, { manualId: 'man_acc_2026_10_23', price: '$566.83 MXN', date: '2026-10-23', qty: 12 }, { manualId: 'man_acc_2026_10_26', price: '$565.81 MXN', date: '2026-10-26', qty: 12 }, { manualId: 'man_acc_2026_10_27', price: '$563.17 MXN', date: '2026-10-27', qty: 12 }, { manualId: 'man_acc_otca_2026_10_30', price: '$570.29 MXN', date: '2026-10-30', qty: 8 }, { manualId: 'man_acc_2026_10_30', price: '$570.29 MXN', date: '2026-10-30', qty: 10 }, { manualId: 'man_acc_2026_11_03', price: '$569.73 MXN', date: '2026-11-03', qty: 10 }, { manualId: 'man_acc_2026_11_04', price: '$568.61 MXN', date: '2026-11-04', qty: 6 }, { manualId: 'man_acc_2026_11_05', price: '$564.64 MXN', date: '2026-11-05', qty: 6 }, { manualId: 'man_acc_2026_11_06', price: '$567.26 MXN', date: '2026-11-06', qty: 4 }, { manualId: 'man_acc_otca_2026_11_06', price: '$567.26 MXN', date: '2026-11-06', qty: 8 }, { manualId: 'man_acc_2026_11_09', price: '$564.68 MXN', date: '2026-11-09', qty: 4 }, { manualId: 'man_acc_2026_11_10', price: '$563.73 MXN', date: '2026-11-10', qty: 4 }, { manualId: 'man_acc_otca_2026_11_13', price: '$564.35 MXN', date: '2026-11-13', qty: 8 }, { manualId: 'man_acc_otca_2026_11_20', price: '$576.72 MXN', date: '2026-11-20', qty: 8 }, { manualId: 'man_acc_otca_2026_11_27', price: '$597.74 MXN', date: '2026-11-27', qty: 8 }, { manualId: 'man_acc_otca_2026_12_04', price: '$596.43 MXN', date: '2026-12-04', qty: 8 }, { manualId: 'man_acc_otca_2026_12_11', price: '$602.28 MXN', date: '2026-12-11', qty: 8 }, { manualId: 'man_acc_otca_2026_12_18', price: '$603.96 MXN', date: '2026-12-18', qty: 8 }, { manualId: 'man_acc_otca_2026_12_24', price: '$605.12 MXN', date: '2026-12-24', qty: 8 }, { manualId: 'man_acc_2026_12_30', price: '$602.84 MXN', date: '2026-12-30', qty: 60 }, { manualId: 'man_acc_2026_12_31', price: '$606.42 MXN', date: '2026-12-31', qty: 60 }, { manualId: 'man_acc_otca_2026_12_31', price: '$603.65 MXN', date: '2026-12-31', qty: 8 }],
  130: [_h(JUN18, 623.11, JUN18d, 13), _h(JUL, 633.50, JULd, 29), _h(S11, 615.24, S11d, 19), _h(S14, 615.19, S14d, 19), _h(S15, 620.88, S15d, 19), _h(S18, 623.04, S18d, 19), _h(S22, 624.24, S22d, 19), _h(S25, 639.54, S25d, 19), { manualId: 'man_acc_2026_09_29', price: '$540.78 MXN', date: '2026-09-29', qty: 14 }, { manualId: 'man_acc_2026_10_01', price: '$655.01 MXN', date: '2026-10-01', qty: 19 }, { manualId: 'man_acc_2026_10_02', price: '$665.87 MXN', date: '2026-10-02', qty: 19 }, { manualId: 'man_acc_2026_10_05', price: '$659.40 MXN', date: '2026-10-05', qty: 19 }, { manualId: 'man_acc_2026_10_06', price: '$657.37 MXN', date: '2026-10-06', qty: 19 }, { manualId: 'man_acc_2026_10_07', price: '$651.30 MXN', date: '2026-10-07', qty: 17 }, { manualId: 'man_acc_2026_10_09', price: '$656.59 MXN', date: '2026-10-09', qty: 17 }, { manualId: 'man_acc_2026_10_13', price: '$661.71 MXN', date: '2026-10-13', qty: 17 }, { manualId: 'man_acc_2026_10_15', price: '$670.22 MXN', date: '2026-10-15', qty: 17 }, { manualId: 'man_acc_2026_10_16', price: '$667.91 MXN', date: '2026-10-16', qty: 17 }, { manualId: 'man_acc_2026_10_19', price: '$670.37 MXN', date: '2026-10-19', qty: 17 }, { manualId: 'man_acc_2026_10_20', price: '$667.92 MXN', date: '2026-10-20', qty: 17 }, { manualId: 'man_acc_2026_10_21', price: '$667.73 MXN', date: '2026-10-21', qty: 17 }, { manualId: 'man_acc_2026_10_22', price: '$675.79 MXN', date: '2026-10-22', qty: 13 }, { manualId: 'man_acc_2026_10_23', price: '$677.89 MXN', date: '2026-10-23', qty: 13 }, { manualId: 'man_acc_2026_10_26', price: '$676.68 MXN', date: '2026-10-26', qty: 13 }, { manualId: 'man_acc_2026_10_27', price: '$673.52 MXN', date: '2026-10-27', qty: 11 }, { manualId: 'man_acc_otca_2026_10_30', price: '$682.04 MXN', date: '2026-10-30', qty: 9 }, { manualId: 'man_acc_2026_10_30', price: '$682.04 MXN', date: '2026-10-30', qty: 11 }, { manualId: 'man_acc_2026_11_03', price: '$681.36 MXN', date: '2026-11-03', qty: 11 }, { manualId: 'man_acc_2026_11_04', price: '$680.02 MXN', date: '2026-11-04', qty: 11 }, { manualId: 'man_acc_2026_11_05', price: '$675.28 MXN', date: '2026-11-05', qty: 11 }, { manualId: 'man_acc_2026_11_06', price: '$678.41 MXN', date: '2026-11-06', qty: 7 }, { manualId: 'man_acc_otca_2026_11_06', price: '$678.41 MXN', date: '2026-11-06', qty: 8 }, { manualId: 'man_acc_2026_11_09', price: '$675.33 MXN', date: '2026-11-09', qty: 7 }, { manualId: 'man_acc_2026_11_10', price: '$674.19 MXN', date: '2026-11-10', qty: 5 }, { manualId: 'man_acc_2026_11_11', price: '$676.71 MXN', date: '2026-11-11', qty: 5 }, { manualId: 'man_acc_2026_11_12', price: '$674.95 MXN', date: '2026-11-12', qty: 5 }, { manualId: 'man_acc_2026_11_13', price: '$674.93 MXN', date: '2026-11-13', qty: 3 }, { manualId: 'man_acc_otca_2026_11_13', price: '$674.94 MXN', date: '2026-11-13', qty: 8 }, { manualId: 'man_acc_2026_11_17', price: '$672.53 MXN', date: '2026-11-17', qty: 3 }, { manualId: 'man_acc_2026_11_18', price: '$669.45 MXN', date: '2026-11-18', qty: 3 }, { manualId: 'man_acc_2026_11_19', price: '$676.87 MXN', date: '2026-11-19', qty: 3 }, { manualId: 'man_acc_2026_11_20', price: '$689.73 MXN', date: '2026-11-20', qty: 3 }, { manualId: 'man_acc_otca_2026_11_20', price: '$689.73 MXN', date: '2026-11-20', qty: 8 }, { manualId: 'man_acc_2026_11_23', price: '$689.58 MXN', date: '2026-11-23', qty: 3 }, { manualId: 'man_acc_2026_11_24', price: '$694.72 MXN', date: '2026-11-24', qty: 3 }, { manualId: 'man_acc_2026_11_25', price: '$702.05 MXN', date: '2026-11-25', qty: 3 }, { manualId: 'man_acc_2026_11_26', price: '$714.27 MXN', date: '2026-11-26', qty: 3 }, { manualId: 'man_acc_2026_11_27', price: '$714.86 MXN', date: '2026-11-27', qty: 3 }, { manualId: 'man_acc_otca_2026_11_27', price: '$714.87 MXN', date: '2026-11-27', qty: 8 }, { manualId: 'man_acc_2026_12_01', price: '$715.10 MXN', date: '2026-12-01', qty: 3 }, { manualId: 'man_acc_2026_12_02', price: '$712.43 MXN', date: '2026-12-02', qty: 3 }, { manualId: 'man_acc_2026_12_03', price: '$710.96 MXN', date: '2026-12-03', qty: 3 }, { manualId: 'man_acc_2026_12_04', price: '$713.30 MXN', date: '2026-12-04', qty: 3 }, { manualId: 'man_acc_otca_2026_12_04', price: '$713.30 MXN', date: '2026-12-04', qty: 8 }, { manualId: 'man_acc_2026_12_07', price: '$715.67 MXN', date: '2026-12-07', qty: 1 }, { manualId: 'man_acc_2026_12_08', price: '$718.46 MXN', date: '2026-12-08', qty: 1 }, { manualId: 'man_acc_2026_12_09', price: '$721.95 MXN', date: '2026-12-09', qty: 1 }, { manualId: 'man_acc_2026_12_10', price: '$716.26 MXN', date: '2026-12-10', qty: 1 }, { manualId: 'man_acc_2026_12_11', price: '$720.30 MXN', date: '2026-12-11', qty: 1 }, { manualId: 'man_acc_otca_2026_12_11', price: '$720.30 MXN', date: '2026-12-11', qty: 8 }, { manualId: 'man_acc_2026_12_14', price: '$722.18 MXN', date: '2026-12-14', qty: 1 }, { manualId: 'man_acc_2026_12_15', price: '$720.41 MXN', date: '2026-12-15', qty: 1 }, { manualId: 'man_acc_2026_12_16', price: '$720.42 MXN', date: '2026-12-16', qty: 1 }, { manualId: 'man_acc_2026_12_17', price: '$723.77 MXN', date: '2026-12-17', qty: 1 }, { manualId: 'man_acc_2026_12_18', price: '$722.31 MXN', date: '2026-12-18', qty: 1 }, { manualId: 'man_acc_otca_2026_12_18', price: '$722.31 MXN', date: '2026-12-18', qty: 8 }, { manualId: 'man_acc_2026_12_21', price: '$728.36 MXN', date: '2026-12-21', qty: 1 }, { manualId: 'man_acc_2026_12_22', price: '$723.01 MXN', date: '2026-12-22', qty: 1 }, { manualId: 'man_acc_otca_2026_12_24', price: '$723.70 MXN', date: '2026-12-24', qty: 8 }, { manualId: 'man_acc_2026_12_30', price: '$720.96 MXN', date: '2026-12-30', qty: 30 }, { manualId: 'man_acc_2026_12_31', price: '$725.24 MXN', date: '2026-12-31', qty: 30 }, { manualId: 'man_acc_otca_2026_12_31', price: '$721.93 MXN', date: '2026-12-31', qty: 8 }],
  131: [_h(JUN18, 1121.59, JUN18d, 16), _h(JUL, 1140.30, JULd, 37), _h(S11, 1107.44, S11d, 11), _h(S14, 1107.34, S14d, 11), _h(S15, 1117.58, S15d, 11), _h(S18, 1121.46, S18d, 20), _h(S22, 1123.62, S22d, 18), _h(S25, 1151.17, S25d, 16), { manualId: 'man_acc_2026_10_01', price: '$1,179.02 MXN', date: '2026-10-01', qty: 11 }, { manualId: 'man_acc_2026_10_02', price: '$1,198.56 MXN', date: '2026-10-02', qty: 10 }, { manualId: 'man_acc_2026_10_05', price: '$1,186.92 MXN', date: '2026-10-05', qty: 10 }, { manualId: 'man_acc_2026_10_06', price: '$1,183.26 MXN', date: '2026-10-06', qty: 10 }, { manualId: 'man_acc_2026_10_07', price: '$1,172.35 MXN', date: '2026-10-07', qty: 10 }, { manualId: 'man_acc_2026_10_09', price: '$1,181.86 MXN', date: '2026-10-09', qty: 8 }, { manualId: 'man_acc_2026_10_13', price: '$1,191.09 MXN', date: '2026-10-13', qty: 8 }, { manualId: 'man_acc_2026_10_15', price: '$1,206.39 MXN', date: '2026-10-15', qty: 8 }, { manualId: 'man_acc_2026_10_16', price: '$1,202.23 MXN', date: '2026-10-16', qty: 8 }, { manualId: 'man_acc_2026_10_19', price: '$1,206.67 MXN', date: '2026-10-19', qty: 6 }, { manualId: 'man_acc_2026_10_20', price: '$1,202.25 MXN', date: '2026-10-20', qty: 5 }, { manualId: 'man_acc_2026_10_21', price: '$1,201.90 MXN', date: '2026-10-21', qty: 5 }, { manualId: 'man_acc_2026_10_22', price: '$1,216.42 MXN', date: '2026-10-22', qty: 5 }, { manualId: 'man_acc_2026_10_23', price: '$1,220.21 MXN', date: '2026-10-23', qty: 5 }, { manualId: 'man_acc_2026_10_26', price: '$1,218.02 MXN', date: '2026-10-26', qty: 5 }, { manualId: 'man_acc_2026_10_27', price: '$1,212.33 MXN', date: '2026-10-27', qty: 3 }, { manualId: 'man_acc_2026_10_30', price: '$1,227.67 MXN', date: '2026-10-30', qty: 1 }, { manualId: 'man_acc_2026_11_03', price: '$1,226.45 MXN', date: '2026-11-03', qty: 1 }, { manualId: 'man_acc_2026_12_11', price: '$1,296.54 MXN', date: '2026-12-11', qty: 2 }, { manualId: 'man_acc_2026_12_14', price: '$1,299.92 MXN', date: '2026-12-14', qty: 2 }, { manualId: 'man_acc_2026_12_15', price: '$1,296.75 MXN', date: '2026-12-15', qty: 2 }, { manualId: 'man_acc_2026_12_16', price: '$1,296.76 MXN', date: '2026-12-16', qty: 2 }, { manualId: 'man_acc_2026_12_17', price: '$1,302.78 MXN', date: '2026-12-17', qty: 2 }, { manualId: 'man_acc_2026_12_18', price: '$1,300.15 MXN', date: '2026-12-18', qty: 18 }, { manualId: 'man_acc_2026_12_21', price: '$1,311.05 MXN', date: '2026-12-21', qty: 18 }, { manualId: 'man_acc_2026_12_22', price: '$1,301.42 MXN', date: '2026-12-22', qty: 16 }, { manualId: 'man_acc_2026_12_23', price: '$1,302.65 MXN', date: '2026-12-23', qty: 16 }, { manualId: 'man_acc_2026_12_28', price: '$1,295.28 MXN', date: '2026-12-28', qty: 12 }, { manualId: 'man_acc_2026_12_29', price: '$1,299.47 MXN', date: '2026-12-29', qty: 12 }, { manualId: 'man_acc_2026_12_30', price: '$1,297.72 MXN', date: '2026-12-30', qty: 11 }, { manualId: 'man_acc_2026_12_31', price: '$1,305.44 MXN', date: '2026-12-31', qty: 11 }],
  // ── Nuevos accesorios DCAM 11-sep-2026 ──
  132: [_h(S11, 2.56, S11d, 3, 2.56), _h(S14, 2.56, S14d, 3, 2.56), _h(S15, 2.58, S15d, 3, 2.58), _h(S18, 2.59, S18d, 3, 2.59), _h(S22, 2.6, S22d, 3, 2.6), _h(S25, 2.66, S25d, 1, 2.66), { manualId: 'man_acc_2026_11_10', price: '$2.80 MXN', date: '2026-11-10', qty: 1 }], // errata DCAM continua ($2.58); sin precio anterior se publica el del PDF
  133: [_h(S11, 664.46, S11d, 15), _h(S14, 664.40, S14d, 15), _h(S15, 670.55, S15d, 15), _h(S18, 672.88, S18d, 15), _h(S22, 674.17, S22d, 15), _h(S25, 690.7, S25d, 15), { manualId: 'man_acc_2026_09_29', price: '$1,164.14 MXN', date: '2026-09-29', qty: 13 }, { manualId: 'man_acc_2026_10_01', price: '$707.41 MXN', date: '2026-10-01', qty: 15 }, { manualId: 'man_acc_2026_10_02', price: '$719.14 MXN', date: '2026-10-02', qty: 15 }, { manualId: 'man_acc_2026_10_05', price: '$712.15 MXN', date: '2026-10-05', qty: 15 }, { manualId: 'man_acc_2026_10_06', price: '$709.96 MXN', date: '2026-10-06', qty: 15 }, { manualId: 'man_acc_2026_10_07', price: '$703.41 MXN', date: '2026-10-07', qty: 15 }, { manualId: 'man_acc_2026_10_09', price: '$709.12 MXN', date: '2026-10-09', qty: 15 }, { manualId: 'man_acc_2026_10_13', price: '$714.65 MXN', date: '2026-10-13', qty: 15 }, { manualId: 'man_acc_2026_10_15', price: '$723.84 MXN', date: '2026-10-15', qty: 15 }, { manualId: 'man_acc_2026_10_16', price: '$721.34 MXN', date: '2026-10-16', qty: 15 }, { manualId: 'man_acc_2026_10_19', price: '$724.00 MXN', date: '2026-10-19', qty: 15 }, { manualId: 'man_acc_2026_10_20', price: '$721.35 MXN', date: '2026-10-20', qty: 15 }, { manualId: 'man_acc_2026_10_21', price: '$721.14 MXN', date: '2026-10-21', qty: 15 }, { manualId: 'man_acc_2026_10_22', price: '$729.85 MXN', date: '2026-10-22', qty: 15 }, { manualId: 'man_acc_2026_10_23', price: '$732.12 MXN', date: '2026-10-23', qty: 15 }, { manualId: 'man_acc_2026_10_26', price: '$730.81 MXN', date: '2026-10-26', qty: 15 }, { manualId: 'man_acc_2026_10_27', price: '$727.40 MXN', date: '2026-10-27', qty: 15 }, { manualId: 'man_acc_2026_10_30', price: '$736.60 MXN', date: '2026-10-30', qty: 15 }, { manualId: 'man_acc_2026_11_03', price: '$735.87 MXN', date: '2026-11-03', qty: 15 }, { manualId: 'man_acc_2026_11_04', price: '$734.42 MXN', date: '2026-11-04', qty: 15 }, { manualId: 'man_acc_2026_11_05', price: '$729.31 MXN', date: '2026-11-05', qty: 15 }, { manualId: 'man_acc_2026_11_06', price: '$732.68 MXN', date: '2026-11-06', qty: 15 }, { manualId: 'man_acc_2026_11_09', price: '$729.35 MXN', date: '2026-11-09', qty: 15 }, { manualId: 'man_acc_2026_11_10', price: '$728.12 MXN', date: '2026-11-10', qty: 15 }, { manualId: 'man_acc_2026_11_11', price: '$730.84 MXN', date: '2026-11-11', qty: 15 }, { manualId: 'man_acc_2026_11_12', price: '$728.94 MXN', date: '2026-11-12', qty: 15 }, { manualId: 'man_acc_2026_11_13', price: '$728.93 MXN', date: '2026-11-13', qty: 15 }, { manualId: 'man_acc_2026_11_17', price: '$726.33 MXN', date: '2026-11-17', qty: 15 }, { manualId: 'man_acc_2026_11_18', price: '$723.01 MXN', date: '2026-11-18', qty: 15 }, { manualId: 'man_acc_2026_11_19', price: '$731.02 MXN', date: '2026-11-19', qty: 15 }, { manualId: 'man_acc_2026_11_20', price: '$744.91 MXN', date: '2026-11-20', qty: 15 }, { manualId: 'man_acc_2026_11_23', price: '$744.74 MXN', date: '2026-11-23', qty: 15 }, { manualId: 'man_acc_2026_11_24', price: '$750.30 MXN', date: '2026-11-24', qty: 15 }, { manualId: 'man_acc_2026_11_25', price: '$758.21 MXN', date: '2026-11-25', qty: 15 }, { manualId: 'man_acc_2026_11_26', price: '$771.41 MXN', date: '2026-11-26', qty: 15 }, { manualId: 'man_acc_2026_11_27', price: '$772.05 MXN', date: '2026-11-27', qty: 15 }, { manualId: 'man_acc_2026_12_01', price: '$772.30 MXN', date: '2026-12-01', qty: 15 }, { manualId: 'man_acc_2026_12_02', price: '$769.43 MXN', date: '2026-12-02', qty: 15 }, { manualId: 'man_acc_2026_12_03', price: '$767.84 MXN', date: '2026-12-03', qty: 15 }, { manualId: 'man_acc_2026_12_04', price: '$770.36 MXN', date: '2026-12-04', qty: 15 }, { manualId: 'man_acc_2026_12_07', price: '$772.93 MXN', date: '2026-12-07', qty: 15 }, { manualId: 'man_acc_2026_12_08', price: '$775.93 MXN', date: '2026-12-08', qty: 15 }, { manualId: 'man_acc_2026_12_09', price: '$779.70 MXN', date: '2026-12-09', qty: 15 }, { manualId: 'man_acc_2026_12_10', price: '$773.56 MXN', date: '2026-12-10', qty: 15 }, { manualId: 'man_acc_2026_12_11', price: '$777.92 MXN', date: '2026-12-11', qty: 15 }, { manualId: 'man_acc_2026_12_14', price: '$779.95 MXN', date: '2026-12-14', qty: 15 }, { manualId: 'man_acc_2026_12_15', price: '$778.05 MXN', date: '2026-12-15', qty: 15 }, { manualId: 'man_acc_2026_12_16', price: '$778.06 MXN', date: '2026-12-16', qty: 13 }, { manualId: 'man_acc_2026_12_17', price: '$781.67 MXN', date: '2026-12-17', qty: 13 }, { manualId: 'man_acc_2026_12_18', price: '$780.09 MXN', date: '2026-12-18', qty: 13 }, { manualId: 'man_acc_2026_12_21', price: '$786.63 MXN', date: '2026-12-21', qty: 13 }, { manualId: 'man_acc_2026_12_22', price: '$780.85 MXN', date: '2026-12-22', qty: 13 }, { manualId: 'man_acc_2026_12_23', price: '$781.59 MXN', date: '2026-12-23', qty: 13 }, { manualId: 'man_acc_2026_12_24', price: '$779.37 MXN', date: '2026-12-24', qty: 13 }, { manualId: 'man_acc_2026_12_28', price: '$777.17 MXN', date: '2026-12-28', qty: 13 }, { manualId: 'man_acc_2026_12_29', price: '$779.68 MXN', date: '2026-12-29', qty: 13 }, { manualId: 'man_acc_2026_12_30', price: '$778.63 MXN', date: '2026-12-30', qty: 13 }, { manualId: 'man_acc_2026_12_31', price: '$783.26 MXN', date: '2026-12-31', qty: 13 }],
  // ── Separado en la revisión del 13-sep-2026 (antes, registro OTCA de la 113) ──
  134: [_h(SEP, 666.1, SEPd, 35), { manualId: 'man_acc_2026_12_30', price: '$692.12 MXN', date: '2026-12-30', qty: 20 }, { manualId: 'man_acc_2026_12_31', price: '$696.23 MXN', date: '2026-12-31', qty: 20 }],
  135: [_h(S18, 535.91, S18d, 20), _h(S22, 536.94, S22d, 16), _h(S25, 550.11, S25d, 3)],
  132: [{ manualId: 'man_acc_2026_10_01', price: '$2.72 MXN', date: '2026-10-01', qty: 1 }, { manualId: 'man_acc_2026_10_02', price: '$2.77 MXN', date: '2026-10-02', qty: 1 }, { manualId: 'man_acc_2026_10_05', price: '$2.74 MXN', date: '2026-10-05', qty: 1 }, { manualId: 'man_acc_2026_10_06', price: '$2.73 MXN', date: '2026-10-06', qty: 1 }, { manualId: 'man_acc_2026_10_07', price: '$2.71 MXN', date: '2026-10-07', qty: 1 }, { manualId: 'man_acc_2026_10_09', price: '$2.73 MXN', date: '2026-10-09', qty: 1 }, { manualId: 'man_acc_2026_10_13', price: '$2.75 MXN', date: '2026-10-13', qty: 1 }, { manualId: 'man_acc_2026_10_15', price: '$2.79 MXN', date: '2026-10-15', qty: 1 }, { manualId: 'man_acc_2026_10_16', price: '$2.78 MXN', date: '2026-10-16', qty: 1 }, { manualId: 'man_acc_2026_10_19', price: '$2.79 MXN', date: '2026-10-19', qty: 1 }, { manualId: 'man_acc_2026_10_20', price: '$2.78 MXN', date: '2026-10-20', qty: 1 }, { manualId: 'man_acc_2026_10_21', price: '$2.78 MXN', date: '2026-10-21', qty: 1 }, { manualId: 'man_acc_2026_10_22', price: '$2.81 MXN', date: '2026-10-22', qty: 1 }, { manualId: 'man_acc_2026_10_23', price: '$2.82 MXN', date: '2026-10-23', qty: 1 }, { manualId: 'man_acc_2026_10_26', price: '$2.81 MXN', date: '2026-10-26', qty: 1 }, { manualId: 'man_acc_2026_10_27', price: '$2.80 MXN', date: '2026-10-27', qty: 1 }, { manualId: 'man_acc_2026_10_30', price: '$2.84 MXN', date: '2026-10-30', qty: 1 }, { manualId: 'man_acc_2026_11_03', price: '$2.83 MXN', date: '2026-11-03', qty: 1 }, { manualId: 'man_acc_2026_11_04', price: '$2.83 MXN', date: '2026-11-04', qty: 1 }, { manualId: 'man_acc_2026_11_05', price: '$2.81 MXN', date: '2026-11-05', qty: 1 }, { manualId: 'man_acc_2026_11_06', price: '$2.82 MXN', date: '2026-11-06', qty: 1 }, { manualId: 'man_acc_2026_11_09', price: '$2.81 MXN', date: '2026-11-09', qty: 1 }, { manualId: 'man_acc_2026_11_11', price: '$2.82 MXN', date: '2026-11-11', qty: 1 }, { manualId: 'man_acc_2026_11_12', price: '$2.81 MXN', date: '2026-11-12', qty: 1 }, { manualId: 'man_acc_2026_11_13', price: '$2.81 MXN', date: '2026-11-13', qty: 1 }, { manualId: 'man_acc_2026_11_17', price: '$2.80 MXN', date: '2026-11-17', qty: 1 }, { manualId: 'man_acc_2026_11_18', price: '$2.78 MXN', date: '2026-11-18', qty: 1 }, { manualId: 'man_acc_2026_11_19', price: '$2.82 MXN', date: '2026-11-19', qty: 1 }, { manualId: 'man_acc_2026_11_20', price: '$2.87 MXN', date: '2026-11-20', qty: 1 }, { manualId: 'man_acc_2026_11_23', price: '$2.87 MXN', date: '2026-11-23', qty: 1 }, { manualId: 'man_acc_2026_11_24', price: '$2.89 MXN', date: '2026-11-24', qty: 1 }, { manualId: 'man_acc_2026_11_25', price: '$2.92 MXN', date: '2026-11-25', qty: 1 }, { manualId: 'man_acc_2026_11_26', price: '$2.97 MXN', date: '2026-11-26', qty: 1 }, { manualId: 'man_acc_2026_11_27', price: '$2.97 MXN', date: '2026-11-27', qty: 1 }],
  136: [{ manualId: 'man_acc_2026_11_05', price: '$4,051.70 MXN', date: '2026-11-05', qty: 1 }],
  137: [{ manualId: 'man_acc_2026_12_30', price: '$749.80 MXN', date: '2026-12-30', qty: 30 }, { manualId: 'man_acc_2026_12_31', price: '$754.25 MXN', date: '2026-12-31', qty: 30 }],
  138: [{ manualId: 'man_acc_2026_12_30', price: '$634.44 MXN', date: '2026-12-30', qty: 5 }, { manualId: 'man_acc_2026_12_31', price: '$638.21 MXN', date: '2026-12-31', qty: 5 }],
  139: [{ manualId: 'man_acc_2026_12_30', price: '$749.80 MXN', date: '2026-12-30', qty: 30 }, { manualId: 'man_acc_2026_12_31', price: '$754.25 MXN', date: '2026-12-31', qty: 30 }],
  140: [{ manualId: 'man_acc_2026_12_30', price: '$749.80 MXN', date: '2026-12-30', qty: 30 }, { manualId: 'man_acc_2026_12_31', price: '$754.25 MXN', date: '2026-12-31', qty: 30 }],
  141: [{ manualId: 'man_acc_2026_12_30', price: '$719.57 MXN', date: '2026-12-30', qty: 30 }, { manualId: 'man_acc_2026_12_31', price: '$723.85 MXN', date: '2026-12-31', qty: 30 }],
  142: [{ manualId: 'man_acc_2026_12_30', price: '$719.57 MXN', date: '2026-12-30', qty: 30 }, { manualId: 'man_acc_2026_12_31', price: '$723.85 MXN', date: '2026-12-31', qty: 28 }],
};

// ── Helpers (auto-contenidos; no tocan el store de armas) ────────────────────
window.getAccesorioById = function (id) {
  if (id == null) return null;
  const nid = Number(id);
  return (window.ACCESORIOS || []).find(a => a.id === nid) || null;
};
window.getAccesorioManual = function (mid) {
  if (!mid) return null;
  return (window.ACCESORIOS_MANUALES || []).find(m => m.id === mid) || null;
};
window.getAccesorioPrimaryManual = function () {
  const arr = (window.ACCESORIOS_MANUALES || []).slice()
    .sort((a, b) => String(b.fecha).localeCompare(String(a.fecha)));
  return arr.find(m => m.primary) || arr[0] || null;
};
// Historial efectivo: el sembrado, o auto-atribución del precio actual al inventario principal
window.getAccesorioPriceHistory = function (id) {
  const seeded = (window.ACCESORIOS_PRICE_HISTORY || {})[Number(id)];
  if (seeded && seeded.length) {
    return seeded.slice().sort((a, b) => String(a.date).localeCompare(String(b.date)));
  }
  const acc = window.getAccesorioById(id);
  const primary = window.getAccesorioPrimaryManual();
  if (acc && primary && acc.priceExact && /\d/.test(acc.priceExact)) {
    return [{ manualId: primary.id, price: acc.priceExact, date: primary.fecha }];
  }
  return [];
};

// Existencias según el último inventario (qty del registro más reciente) — o null
window.getAccesorioExistencias = function (id) {
  const h = window.getAccesorioPriceHistory(id);
  if (!h.length) return null;
  const last = h[h.length - 1];
  return (last && last.qty != null) ? { qty: last.qty, date: last.date, manualId: last.manualId } : null;
};

// Sin foto real (no está en ACC_FOTO), `img` queda vacío y la vista usa la silueta.
window.ACCESORIOS.forEach(a => { if (!window.isRealImage(a.img)) a.img = ''; });

// Inventario fuente («Ver inventario fuente») = el del ÚLTIMO registro del historial.
// Se deriva aquí y pisa el `priceManualId` escrito a mano en cada ficha: las
// conciliaciones añadían registros sin tocarlo y el botón abría un PDF viejo.
window.ACCESORIOS.forEach(a => {
  const h = window.getAccesorioPriceHistory(a.id);
  if (h.length) a.priceManualId = h[h.length - 1].manualId;
});
