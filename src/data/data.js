// Armado en México — Copyright (C) 2026 Saulo Flores León
// SPDX-License-Identifier: AGPL-3.0-or-later
// Software libre bajo AGPL-3.0. Sujeto además a los términos adicionales
// (§7 c, e) de TERMINOS-ADICIONALES.md, en la raíz del repositorio.
//
// LOS DATOS de este fichero —la selección, la estructura y los textos
// divulgativos— se ofrecen ADEMÁS bajo CC BY-SA 4.0; los hechos que contiene
// no son de nadie (art. 14 fr. X LFDA). Detalle: LICENCIA-CONTENIDO.md.

// Armado en México — base de datos oficial DCAM/SEDENA
// Fuente: Catálogo de existencias DCAM al 3 de octubre de 2025
// Clasificación legal según Ley Federal de Armas de Fuego y Explosivos.

window.CATEGORIES = {
  tipo: [
    { id: 'pistola',  label: 'Pistolas',    icon: '◢' },
    { id: 'revolver', label: 'Revólveres',  icon: '◉' },
    { id: 'rifle',    label: 'Rifles',      icon: '━' },
    { id: 'escopeta', label: 'Escopetas',   icon: '═' },
    { id: 'carabina', label: 'Carabinas',   icon: '╌' },
  ],
  calibre: [
    { id: '.22 LR',           label: '.22 LR' },
    { id: '.380 ACP',         label: '.380 ACP' },
    { id: '.38 Special',      label: '.38 Special' },
    { id: '.38 Super',        label: '.38 Super' },
    { id: '9mm Parabellum',   label: '9mm Parabellum' },
    { id: '.40 S&W',          label: '.40 S&W' },
    { id: '.22-250 Rem',      label: '.22-250 Rem' },
    { id: '.223 Rem',         label: '.223 Rem' },
    { id: '.243 Winchester',  label: '.243 Win' },
    { id: '.270 Winchester',  label: '.270 Win' },
    { id: '.308 Winchester',  label: '.308 Win' },
    { id: '.30-06 Sprg',      label: '.30-06' },
    { id: '7mm Rem Mag',      label: '7mm Mag' },
    { id: '.300 Win Mag',     label: '.300 Win' },
    { id: '6.5 Creedmoor',    label: '6.5 Creedmoor' },
    { id: '6.5 PRC',          label: '6.5 PRC' },
    { id: '12 GA',            label: 'Cal. 12' },
    { id: '16 GA',            label: 'Cal. 16' },
    { id: '20 GA',            label: 'Cal. 20' },
    { id: '.410 Bore',        label: 'Cal. .410' },
    { id: '5.56x45mm',        label: '5.56 OTAN' },
    { id: '7.62x39mm',        label: '7.62x39' },
    { id: '7.62x51mm',        label: '7.62 OTAN' },
  ],
  uso: [
    { id: 'domicilio', label: 'Defensa hogar', icon: '⌂' },
    { id: 'club',      label: 'Tiro deportivo', icon: '◎' },
    { id: 'caza',      label: 'Cacería',        icon: '⤧' },
    { id: 'militar',   label: 'Militar / Táctico', icon: '☆' },
  ],
  // Estos colores se usan como TEXTO sobre superficie clara (el contador de la
  // home, `legalTit` en la ficha, el título del panel Legalidad), así que tienen
  // que pasar AA por sí solos. Los originales estaban calibrados para el tema
  // oscuro y sobre el lienzo claro se caían: #4FAE5C 2.42:1 · #F5C518 1.42:1
  // (invisible) · #C0392B 4.73:1. Los de ahora, medidos con
  // .claude/skills/fidelidad-diseno/scripts/contraste.mjs sobre crema #F3EFE4:
  // 5.59:1 · 5.10:1 · 5.96:1 — y siguen pasando sobre el papel frío #E7EAE4
  // (5.28 · 4.82 · 5.63) por si la §5.1b cambia de lienzo.
  // OJO: no son los mismos que `tierColor` de data-traumaticas.js, que sí se usan
  // como RELLENO con texto encima y allí los valores claros son los correctos.
  disponibilidad: [
    { id: 'dcam',      label: 'Uso civil',           desc: 'Adquisición directa para civiles en DCAM con registro SEDENA.', color: '#2F6B33' },
    { id: 'seguridad', label: 'Policía / Seguridad', desc: 'Restringido a corporaciones de seguridad pública y privada con licencia colectiva.', color: '#7D6108' },
    { id: 'ejercito',  label: 'Exclusivo Ejército',  desc: 'Uso exclusivo de las Fuerzas Armadas de México.', color: '#A3341F' },
  ],
};

// ──────────────────────────────────────────────────────────────
// Helpers
// ──────────────────────────────────────────────────────────────
const _statsFor = (tipo, calibre) => {
  const c = calibre || '';
  if (tipo === 'pistola' || tipo === 'revolver') {
    if (/\.22/.test(c))               return { alcance:35, precision:62, retroceso:18, capacidad:55, manejo:90, poder:25 };
    if (/\.380/.test(c))              return { alcance:48, precision:65, retroceso:36, capacidad:55, manejo:84, poder:48 };
    if (/\.38 Sp/i.test(c))           return { alcance:55, precision:70, retroceso:46, capacidad:30, manejo:74, poder:60 };
    if (/9 ?mm|9X19/i.test(c))        return { alcance:60, precision:72, retroceso:48, capacidad:75, manejo:75, poder:65 };
    if (/\.40/.test(c))               return { alcance:62, precision:70, retroceso:62, capacidad:70, manejo:68, poder:78 };
    if (/\.38 Sup/i.test(c))          return { alcance:66, precision:76, retroceso:55, capacidad:55, manejo:64, poder:82 };
  }
  if (tipo === 'rifle' || tipo === 'carabina') {
    if (/\.22-250|\.223/.test(c))    return { alcance:85, precision:90, retroceso:42, capacidad:45, manejo:70, poder:72 };
    if (/\.22/.test(c))               return { alcance:58, precision:78, retroceso:14, capacidad:45, manejo:82, poder:32 };
    if (/6\.5 PRC|\.300/.test(c))     return { alcance:95, precision:92, retroceso:70, capacidad:30, manejo:50, poder:92 };
    if (/7mm/.test(c))                return { alcance:92, precision:90, retroceso:68, capacidad:30, manejo:52, poder:88 };
    if (/\.30-06|\.308/.test(c))      return { alcance:90, precision:88, retroceso:68, capacidad:35, manejo:55, poder:88 };
    if (/\.270|\.243/.test(c))        return { alcance:85, precision:90, retroceso:55, capacidad:40, manejo:62, poder:80 };
    if (/5\.56/.test(c))              return { alcance:82, precision:85, retroceso:48, capacidad:88, manejo:75, poder:70 };
    if (/7\.62x39/.test(c))           return { alcance:78, precision:80, retroceso:62, capacidad:78, manejo:68, poder:82 };
    if (/7\.62x51|7\.62 OTAN/.test(c))return { alcance:90, precision:88, retroceso:72, capacidad:75, manejo:60, poder:92 };
  }
  if (tipo === 'escopeta') {
    if (/410|\.410/.test(c))          return { alcance:35, precision:55, retroceso:30, capacidad:25, manejo:78, poder:62 };
    if (/20/.test(c))                 return { alcance:48, precision:65, retroceso:55, capacidad:35, manejo:72, poder:80 };
    return                                   { alcance:55, precision:68, retroceso:75, capacidad:42, manejo:64, poder:92 };
  }
  return { alcance:50, precision:60, retroceso:40, capacidad:50, manejo:60, poder:50 };
};

const _legalFor = (avail) => {
  if (avail === 'dcam') return {
    availLabel: "Uso civil — DCAM",
    legalTit:   "Civil — Adquisición directa en DCAM",
    legalDesc:  "Adquisición legal para civiles mayores de edad con permiso extraordinario de adquisición vigente (DEFENSA-02-040), que expide la SEDENA y pide, entre otros, identificación oficial, comprobante de domicilio, constancia de antecedentes penales y certificado de salud mental. Compra exclusiva en DCAM Campo Militar No. 1-D (Naucalpan, Edo. Méx.) u OTCA (Monterrey, N.L., solo para el público que radica en Coahuila, Nuevo León, San Luis Potosí y Tamaulipas).",
    disponibilidad: ["DCAM Campo Militar No. 1-D — Naucalpan, Edo. Méx.","OTCA — Monterrey, N.L."],
  };
  if (avail === 'seguridad') return {
    availLabel: "Policía / Seguridad",
    legalTit:   "Restringido — Seguridad pública/privada",
    legalDesc:  "Únicamente se distribuye a corporaciones de seguridad pública o privada con licencia colectiva vigente expedida por SEDENA. No se entrega a particulares. Las pistolas de cañón largo en calibre .380 también están restringidas a este uso.",
    disponibilidad: ["DCAM con licencia colectiva vigente"],
  };
  return {
    availLabel: "Exclusivo Ejército",
    legalTit:   "Exclusivo — Fuerzas Armadas",
    legalDesc:  "Calibre y modelo restringido al uso exclusivo de las Fuerzas Armadas de México (Ejército, Fuerza Aérea, Armada). No disponible para civiles ni corporaciones de seguridad privada.",
    disponibilidad: ["DCAM con autorización SEDENA (uso militar)"],
  };
};

const _priceLvl = (p) => p < 10000 ? 1 : p < 20000 ? 2 : p < 50000 ? 3 : p < 100000 ? 4 : 5;

const _usesFor = (tipo, avail, calibre) => {
  if (avail === 'ejercito') return ['militar'];
  if (avail === 'seguridad') return ['militar'];
  if (tipo === 'pistola' || tipo === 'revolver') return ['domicilio','club'];
  if (tipo === 'rifle') return /\.22/.test(calibre) ? ['club'] : ['caza','club'];
  if (tipo === 'carabina') return ['militar'];
  if (tipo === 'escopeta') return ['caza','club'];
  return [];
};

// Builder
const mk = (id, nombre, marca, tipo, pais, calibre, capacidad, peso, longitud, mecanismo, anio, avail, dcamRef, img, historia) => {
  const stats = _statsFor(tipo, calibre);
  const legal = _legalFor(avail);
  const precios = window.AMX_ARMAS_PRECIOS || {};
  const priceN = precios[id] || 0;
  return {
    id, nombre, marca, tipo, pais, calibre, capacidad, peso, longitud, mecanismo, anio,
    // anio null = año sin verificar con el fabricante: sin era, para no caer en «clásico»
    era: anio == null ? '' : anio >= 2015 ? 'vanguardia' : anio >= 1990 ? 'moderno' : 'clasico',
    img: img || '',
    historia,
    avail, ...legal,
    uses: _usesFor(tipo, avail, calibre),
    priceLvl: _priceLvl(priceN), priceExact: priceN ? `$${priceN.toLocaleString('es-MX',{minimumFractionDigits:2,maximumFractionDigits:2})} MXN` : '',
    dcamRef,
    stats,
  };
};

// ──────────────────────────────────────────────────────────────
// CATÁLOGO ARMADO EN MÉXICO — 2025
// Basado en existencias DCAM-SEDENA al 3 de octubre de 2025
// ──────────────────────────────────────────────────────────────
const W = "https://commons.wikimedia.org/wiki/Special:FilePath/";

window.DB = [

  // ═══════════════════════════════════════════════════════════
  //  PISTOLAS .380 ACP — USO CIVIL (DCAM)
  // ═══════════════════════════════════════════════════════════
  mk(1, "Taurus TH380", "Taurus", "pistola", "Brasil", ".380 ACP", "15+1", "725g", "188mm", "Semi-auto, DA/SA", 2019, "dcam", "PISTOLA CAL .380 TAURUS TH380 PAVON", "imagenes/001_Taurus_TH380.webp?v=2", ""),

  mk(2, "Taurus PT58 Plus", "Taurus", "pistola", "Brasil", ".380 ACP", "19+1", "850g", "196mm", "Semi-auto, DA/SA", 2005, "dcam", "PISTOLA CAL .380 TAURUS PT58 PLUS", "imagenes/002_Taurus_PT58_Plus.webp?v=2", ""),

  mk(3, "Taurus PT59", "Taurus", "pistola", "Brasil", ".380 ACP", "16+1", "836g", "200mm", "Semi-auto, DA/SA", 2003, "dcam", "PISTOLA F.C. TAURUS PT 59 CAL .380", "imagenes/003_Taurus_PT59.webp", ""),

  mk(4, "Bersa Thunder 380", "Bersa", "pistola", "Argentina", ".380 ACP", "7+1", "565g", "165mm", "Semi-auto, DA/SA", 1995, "dcam", "PISTOLA CAL .380 BERSA THUNDER", "imagenes/004_Bersa_Thunder_380.webp?v=3", ""),

  mk(5, "Ruger LCP", "Ruger", "pistola", "EE.UU.", ".380 ACP", "6+1", "270g", "133mm", "Semi-auto, DAO subcompacta", 2008, "dcam", "PISTOLA CAL .380 RUGER LCP NEGRO", "imagenes/005_Ruger_LCP.webp?v=2", ""),

  mk(6, "Ruger LCP Max", "Ruger", "pistola", "EE.UU.", ".380 ACP", "10+1", "297g", "137mm", "Semi-auto, DAO subcompacta", 2021, "dcam", "PISTOLA CAL .380 RUGER LCPMAX", "imagenes/006_Ruger_LCP_Max.webp?v=2", ""),

  mk(7, "SIG Sauer P365", "SIG Sauer", "pistola", "EE.UU.", ".380 ACP", "10+1", "498g", "147mm", "Semi-auto, striker-fired micro", 2018, "dcam", "PISTOLA CAL .380 SIG SAUER P365 NIT", "imagenes/007_SIG_Sauer_P365.webp?v=2", ""),

  mk(8, "CZ P-07", "Ceska Zbrojovka", "pistola", "Rep. Checa", ".380 ACP", "15+1", "800g", "185mm", "Semi-auto, DA/SA con Omega trigger", 2012, "dcam", "PISTOLA CAL .380 CESKA CZ P-07", "imagenes/008_CZ_P-07.webp?v=3", ""),

  mk(9, "CZ P-10 C", "Ceska Zbrojovka", "pistola", "Rep. Checa", ".380 ACP", "15+1", "740g", "185mm", "Semi-auto, striker-fired", 2017, "dcam", "PISTOLA CAL .380 CESKA CZ P-10 C 15C", "imagenes/009_CZ_P-10_C.webp?v=3", ""),

  mk(10, "CZ Shadow 2", "Ceska Zbrojovka", "pistola", "Rep. Checa", ".380 ACP", "17+1", "1270g", "206mm", "Semi-auto, DA/SA armazón metálico", 2016, "dcam", "PISTOLA CAL .380 CESKA CZ SHADOW 2", "imagenes/010_CZ_Shadow_2.webp?v=2", ""),

  mk(11, "Glock 25", "Glock", "pistola", "Austria", ".380 ACP", "15+1", "560g", "172mm", "Semi-auto, Safe Action striker", 1995, "dcam", "PISTOLA CAL .380 GLOCK MOD. 25", "imagenes/011_Glock_25.webp?v=2", ""),

  mk(12, "Glock 28", "Glock", "pistola", "Austria", ".380 ACP", "10+1", "496g", "160mm", "Semi-auto, Safe Action striker", 1997, "dcam", "PISTOLA CAL .380 GLOCK MOD. 28", "imagenes/012_Glock_28.webp", ""),

  mk(13, "Beretta 80x Cheetah", "Beretta", "pistola", "Italia", ".380 ACP", "13+1", "780g", "182mm", "Semi-auto, DA/SA", 2023, "dcam", "PISTOLA CAL .380 BERETTA 80X NEGRO", "imagenes/Beretta_80x_Cheetah.webp", ""),

  mk(14, "Browning 1911-380", "Browning", "pistola", "EE.UU.", ".380 ACP", "8+1", "453g", "190mm", "Semi-auto, SA estilo 1911", 2011, "dcam", "PISTOLA 380 ACP BROWNING 1911-380", "imagenes/014_Browning_1911-380.webp?v=3", ""),

  // ═══════════════════════════════════════════════════════════
  //  PISTOLAS .380 CAÑÓN LARGO — RESTRINGIDAS (SEGURIDAD)
  // ═══════════════════════════════════════════════════════════
  mk(15, "Mendoza HM-7", "Mendoza", "pistola", "México", ".380 ACP", "12+1", "1100g", "280mm", "Semi-auto cañón largo, blow-back", 2010, "seguridad", "PISTOLA C/LARGO 380 MENDOZA HM-7", "imagenes/022_Mendoza_HM-7.webp?v=2", ""),

  // ═══════════════════════════════════════════════════════════
  //  PISTOLAS .22 LR — USO CIVIL (DCAM)
  // ═══════════════════════════════════════════════════════════
  mk(16, "Browning 1911-22", "Browning", "pistola", "EE.UU.", ".22 LR", "10+1", "440g", "190mm", "Semi-auto, SA estilo 1911", 2011, "dcam", "PIST. SEMIA. CAL .22 L.R. BROWNING 1911", "imagenes/015_Browning_1911-22.webp?v=3", ""),

  mk(17, "Browning Buck Mark", "Browning", "pistola", "EE.UU.", ".22 LR", "10+1", "964g", "240mm", "Semi-auto, blow-back competición", 1985, "dcam", "PISTOLA 22 L.R. BROWNING BUCKMARK", "imagenes/016_Browning_Buck_Mark.webp?v=3", ""),

  mk(18, "SIG Sauer P322", "SIG Sauer", "pistola", "EE.UU.", ".22 LR", "20+1", "478g", "188mm", "Semi-auto, blow-back", 2022, "dcam", "PISTOLA 22 LR SIG SAUER P322 NIT NEG", "imagenes/017_SIG_Sauer_P322.webp?v=2", ""),

  // ═══════════════════════════════════════════════════════════
  //  REVÓLVERES .38 SPECIAL — USO CIVIL (DCAM)
  // ═══════════════════════════════════════════════════════════
  mk(19, "Taurus 856 Acero Inox", "Taurus", "revolver", "Brasil", ".38 Special", "6", "626g", "190mm", "Revólver DA/SA cañón 3\"", 2018, "dcam", "REVOLVER TAURUS 856 CAÑÓN 3\" CAL .38 SPL AC INOX", "imagenes/018_Taurus_856_Acero_Inox.webp?v=3", ""),

  mk(20, "Taurus 856 Pavón Mate", "Taurus", "revolver", "Brasil", ".38 Special", "6", "626g", "190mm", "Revólver DA/SA cañón 3\"", 2018, "dcam", "REVOLVER TAURUS 856 CAÑÓN 3\" CAL .38 SPL PV MT", "imagenes/019_Taurus_856_Pavon_Mate.webp?v=3", ""),

  mk(21, "Taurus 856 Tungsten", "Taurus", "revolver", "Brasil", ".38 Special", "6", "626g", "190mm", "Revólver DA/SA cañón 3\"", 2020, "dcam", "REVOLVER TAURUS 856 CAÑÓN 3\" CAL .38 SPL TUNGSTENO", "imagenes/020_Taurus_856_Tungsten.webp", ""),

  mk(22, "Ruger Wrangler", "Ruger", "revolver", "EE.UU.", ".22 LR", "6", "850g", "267mm", "Revólver SA single-action", 2019, "dcam", "REVOLVER CAL .22 RUGER", "imagenes/021_Ruger_Wrangler.webp?v=2", ""),

  // ═══════════════════════════════════════════════════════════
  //  PISTOLAS 9MM — EXCLUSIVO EJÉRCITO / SEGURIDAD
  // ═══════════════════════════════════════════════════════════
  mk(23, "Taurus TS9", "Taurus", "pistola", "Brasil", "9mm Parabellum", "17+1", "780g", "192mm", "Semi-auto, striker-fired", 2019, "ejercito", "PISTOLA CAL 9mm TAURUS TS9 PAVON", "imagenes/069_Taurus_TS9.webp?v=2", ""),

  mk(24, "Taurus GX4", "Taurus", "pistola", "Brasil", "9mm Parabellum", "11+1", "530g", "158mm", "Semi-auto, striker-fired", 2021, "ejercito", "PISTOLA CAL 9mm TAURUS GX4", "imagenes/070_Taurus_GX4.webp?v=2", ""),

  mk(25, "Taurus GX4 XL", "Taurus", "pistola", "Brasil", "9mm Parabellum", "13+1", "570g", "175mm", "Semi-auto, striker-fired", 2022, "ejercito", "PISTOLA CAL 9mm TAURUS GX4XL", "imagenes/071_Taurus_GX4_XL.webp?v=2", ""),

  mk(26, "Taurus GX4 Carry", "Taurus", "pistola", "Brasil", "9mm Parabellum", "13+1", "552g", "171mm", "Semi-auto, striker-fired", 2023, "ejercito", "PISTOLA F.C. TAURUS GX4 CARRY CAL 9MM", "imagenes/072_Taurus_GX4_Carry.webp?v=2", ""),

  mk(27, "Taurus PT92", "Taurus", "pistola", "Brasil", "9mm Parabellum", "17+1", "975g", "217mm", "Semi-auto, DA/SA full-size", 1983, "ejercito", "PISTOLA F.C. TAURUS PT 92 AF-D CAL 9 MM", "imagenes/073_Taurus_PT92.webp?v=2", ""),

  mk(28, "CZ P-10 S", "Ceska Zbrojovka", "pistola", "Rep. Checa", "9mm Parabellum", "12+1", "680g", "169mm", "Semi-auto, striker-fired subcompacta", 2018, "ejercito", "PISTOLA CAL 9mm CESKA MOD P-10 S", "imagenes/074_CZ_P-10_S.webp?v=2", ""),

  mk(29, "CZ P-10 C 9mm", "Ceska Zbrojovka", "pistola", "Rep. Checa", "9mm Parabellum", "15+1", "740g", "185mm", "Semi-auto, striker-fired", 2017, "ejercito", "PISTOLA 9mm CESKA CZ P-10 C", "imagenes/075_CZ_P-10_C_9mm.webp?v=2", ""),

  mk(30, "CZ P-10 F", "Ceska Zbrojovka", "pistola", "Rep. Checa", "9mm Parabellum", "19+1", "800g", "204mm", "Semi-auto, striker-fired full-size", 2018, "ejercito", "PISTOLA 9mm CESKA CZ P-10 F", "imagenes/076_CZ_P-10_F.webp?v=3", ""),

  mk(31, "CZ P-09", "Ceska Zbrojovka", "pistola", "Rep. Checa", "9mm Parabellum", "19+1", "870g", "207mm", "Semi-auto, DA/SA Omega", 2013, "ejercito", "PISTOLA 9mm CESKA CZ P-09", "imagenes/077_CZ_P-09.webp?v=2", ""),

  mk(32, "CZ P-07 9mm", "Ceska Zbrojovka", "pistola", "Rep. Checa", "9mm Parabellum", "15+1", "800g", "185mm", "Semi-auto, DA/SA Omega", 2012, "ejercito", "PISTOLA 9mm CESKA CZ P-07", "imagenes/078_CZ_P-07_9mm.webp", ""),

  mk(33, "Canik METE SFX", "Canik", "pistola", "Turquía", "9mm Parabellum", "20+1", "850g", "210mm", "Semi-auto, striker-fired", 2021, "ejercito", "PISTOLA 9 MM CANIK MOD. METE SFX", "imagenes/079_Canik_METE_SFX.webp?v=3", ""),

  mk(34, "Canik TP9 SF", "Canik", "pistola", "Turquía", "9mm Parabellum", "18+1", "750g", "196mm", "Semi-auto, striker-fired", 2018, "ejercito", "PISTOLA 9 MM CANIK TP9SF MOD. 2", "imagenes/080_Canik_TP9_SF.webp", ""),

  mk(35, "Canik SFX Rival", "Canik", "pistola", "Turquía", "9mm Parabellum", "18+1", "1020g", "216mm", "Semi-auto, striker-fired competición", 2022, "ejercito", "PISTOLA 9 MM CANIK MOD. SFX RIVAL", "imagenes/081_Canik_SFX_Rival.webp", ""),

  mk(36, "Springfield XD-M", "Springfield", "pistola", "Croacia", "9mm Parabellum", "19+1", "800g", "198mm", "Semi-auto, striker-fired", 2008, "ejercito", "PISTOLA SEMI 9mm SPRINGFIELD XD-M", "imagenes/082_Springfield_XD-M.webp", ""),

  mk(37, "IWI Masada", "IWI", "pistola", "Israel", "9mm Parabellum", "17+1", "740g", "192mm", "Semi-auto, striker-fired modular", 2019, "ejercito", "PISTOLA 9MM IWI MOD. MASADA", "imagenes/083_IWI_Masada.webp", ""),

  mk(38, "IWI Jericho II Polymer", "IWI", "pistola", "Israel", "9mm Parabellum", "16+1", "820g", "205mm", "Semi-auto, DA/SA polímero", 2018, "ejercito", "PISTOLA 9MM IWI MOD JERICHO II C4.4", "imagenes/084_IWI_Jericho_II_Polymer.webp?v=2", ""),

  mk(39, "IWI Jericho F (acero)", "IWI", "pistola", "Israel", "9mm Parabellum", "16+1", "1100g", "207mm", "Semi-auto, DA/SA armazón metal", 1990, "ejercito", "PIST. IWI JERICHO F CAL 9X19MM", "imagenes/085_IWI_Jericho_F_acero.webp?v=2", ""),

  mk(40, "Glock 19", "Glock", "pistola", "Austria", "9mm Parabellum", "15+1", "670g", "187mm", "Semi-auto, Safe Action striker", 1988, "ejercito", "PISTOLA CAL 9X19MM GLOCK MODELO 19", "imagenes/086_Glock_19.webp?v=2", ""),

  mk(41, "SIG P320 Full Size", "SIG Sauer", "pistola", "EE.UU.", "9mm Parabellum", "17+1", "830g", "203mm", "Semi-auto, striker-fired modular", 2014, "ejercito", "PISTOLA CAL 9MM SIG SAUER P320 FULL", "imagenes/087_SIG_P320_Full_Size.webp", ""),

  mk(42, "SIG P320 Carry", "SIG Sauer", "pistola", "EE.UU.", "9mm Parabellum", "17+1", "740g", "190mm", "Semi-auto, striker-fired", 2014, "ejercito", "PISTOLA CAL 9MM SIG SAUER P320 CARRY", "imagenes/088_SIG_P320_Carry.webp?v=2", ""),

  mk(43, "SIG P320 X-Five FS", "SIG Sauer", "pistola", "EE.UU.", "9mm Parabellum", "21+1", "1050g", "224mm", "Semi-auto, striker competición", 2018, "ejercito", "PISTOLA 9MM SIG SAUER P320 X-FIVE FS", "imagenes/089_SIG_P320_X-Five_FS.webp", ""),

  mk(44, "SIG P320 Coyote", "SIG Sauer", "pistola", "EE.UU.", "9mm Parabellum", "17+1", "830g", "203mm", "Semi-auto, striker-fired", 2017, "ejercito", "PISTOLA 9MM COYOTE SIG SAUER P320", "imagenes/090_SIG_P320_Coyote.webp?v=2", ""),

  mk(45, "Beretta PX4 Storm 9mm", "Beretta", "pistola", "Italia", "9mm Parabellum", "17+1", "785g", "192mm", "Semi-auto, DA/SA cañón rotativo", 2004, "ejercito", "PISTOLA CAL 9 MM BERETTA M PX4", "imagenes/091_Beretta_PX4_Storm_9mm.webp", ""),

  mk(46, "System Defence 9mm", "System Defence", "pistola", "Israel", "9mm Parabellum", "15+1", "780g", "188mm", "Semi-auto, striker-fired", 2020, "ejercito", "PISTOLA CAL 9mm SYSTEM DEFENCE", "imagenes/092_System_Defence_9mm.webp?v=2", ""),

  // ═══════════════════════════════════════════════════════════
  //  PISTOLAS .40 S&W — EXCLUSIVO EJÉRCITO
  // ═══════════════════════════════════════════════════════════
  mk(47, "Glock 22", "Glock", "pistola", "Austria", ".40 S&W", "15+1", "780g", "204mm", "Semi-auto, Safe Action striker", 1990, "ejercito", "PISTOLA CAL .40 S&W GLOCK MOD. 22", "imagenes/093_Glock_22.webp?v=2", ""),

  mk(48, "Beretta PX4 .40", "Beretta", "pistola", "Italia", ".40 S&W", "14+1", "820g", "192mm", "Semi-auto, DA/SA cañón rotativo", 2004, "ejercito", "PISTOLA CAL .40 S&W BERETTA PX4", "imagenes/094_Beretta_PX4_.40.webp", ""),

  // ═══════════════════════════════════════════════════════════
  //  PISTOLA .38 SUPER — EXCLUSIVO EJÉRCITO
  // ═══════════════════════════════════════════════════════════
  mk(49, "Colt Government .38 Super", "Colt", "pistola", "EE.UU.", ".38 Super", "9+1", "1100g", "216mm", "Semi-auto, SA estilo 1911", 1929, "ejercito", "PISTOLA .38\" SUPER COLT GOVERNMENT", "imagenes/095_Colt_Government_.38_Super.webp?v=2", ""),

  // ═══════════════════════════════════════════════════════════
  //  RIFLES .22 LR — USO CIVIL
  // ═══════════════════════════════════════════════════════════
  mk(50, "Mendoza RM22-6000 Nogal", "Mendoza", "rifle", "México", ".22 LR", "10+1", "2700g", "1010mm", "Semi-auto, culata de nogal", 2015, "dcam", "RIFLE 22 MENDOZA RM22-6000 NOGAL", "imagenes/023_Mendoza_RM22-6000_Nogal.webp?v=2", ""),

  mk(51, "Mendoza RM22-6000 Black", "Mendoza", "rifle", "México", ".22 LR", "10+1", "2700g", "1010mm", "Semi-auto, sintético negro", 2017, "dcam", "RIFLE 22 MENDOZA RM22-6000 A.", "imagenes/024_Mendoza_RM22-6000_Black.webp?v=2", ""),

  mk(52, "Mendoza RM22-6000 Squad", "Mendoza", "rifle", "México", ".22 LR", "10+1", "2750g", "1010mm", "Semi-auto, presentación táctica", 2019, "dcam", "RIFLE 22 MENDOZA RM22-6000 A. SQUAD", "imagenes/025_Mendoza_RM22-6000_Squad.webp?v=2", ""),

  mk(53, "Mendoza RM22-6000 Safari", "Mendoza", "rifle", "México", ".22 LR", "10+1", "2750g", "1010mm", "Semi-auto, camo safari", 2020, "dcam", "RIFLE 22 MENDOZA RM22-6000 A. SAFARI", "imagenes/026_Mendoza_RM22-6000_Safari.webp?v=4", ""),

  // capacidad: «Magazine: Tubular 17 rounds», https://www.mendozafa.com/en-us/productss/rm22-3000 (#161)
  mk(54, "Mendoza RM22-3000 Ergonómico", "Mendoza", "rifle", "México", ".22 LR", "17", "2850g", "1020mm", "Semi-auto, culata ergonómica", 2021, "dcam", "RIFLE 22 MENDOZA RM22-3000 ERG", "imagenes/027_Mendoza_RM22-3000_Ergonomico.webp?v=2", ""),

  mk(55, "Mendoza RM22-1000", "Mendoza", "rifle", "México", ".22 LR", "10+1", "2500g", "990mm", "Semi-auto, entrada de gama", 2014, "dcam", "RIFLE SEMI CAL 22 RM22-1000", "imagenes/028_Mendoza_RM22-1000.webp?v=2", ""),

  mk(56, "Mendoza Centenario", "Mendoza", "rifle", "México", ".22 LR", "10+1", "2700g", "1010mm", "Semi-auto edición conmemorativa", 2011, "dcam", "RIFLE SEMI CAL .22 MENDOZA CENTENARIO", "imagenes/029_Mendoza_Centenario.webp", ""),

  // 57 = CZ 457 American (+ American LH, que suma). Las demás líneas de la serie 457 son
  // modelos, como las vende CZ (Saulo, 14-sep-2026, #161): Varmint MTR 227, Synthetic 228, Stainless 229;
  // y desde #180: Lux 235, Premium 236, Varmint 237, Varmint Synthetic 238, LRP Black 239, MDT 240,
  // Thumbhole 241, AT-ONE 242, Training Rifle XII 243.
  mk(57, "CZ 457", "Ceska Zbrojovka", "rifle", "Rep. Checa", ".22 LR", "5", "2750g", "1010mm", "Cerrojo de precisión", 2019, "dcam", "RIFLE CAL.0.22\" L.R CESKA CZ 457 AMERICA", "imagenes/030_CZ_457.webp?v=3", ""),

  // ═══════════════════════════════════════════════════════════
  //  RIFLES DE CACERÍA — USO CIVIL
  // ═══════════════════════════════════════════════════════════
  mk(58, "CZ 600 Alpha .243", "Ceska Zbrojovka", "rifle", "Rep. Checa", ".243 Winchester", "5", "2900g", "1080mm", "Cerrojo bolt-action", 2022, "dcam", "RIFLE CESKA Z. CZ 600 ALPHA CAL .243", "imagenes/031_CZ_600_Alpha_.243.webp?v=3", ""),

  mk(59, "CZ 600 American", "Ceska Zbrojovka", "rifle", "Rep. Checa", ".308 Winchester", "5", "3100g", "1030mm", "Cerrojo bolt-action", 2023, "dcam", "RIFLE CESKA CZ 600 AMERICAN", "imagenes/032_CZ_600_American.webp?v=3", ""),

  mk(60, "Franchi Horizon Elite", "Franchi", "rifle", "Italia", ".243 Winchester", "3+1", "2700g", "1080mm", "Cerrojo bolt-action", 2018, "dcam", "RIFLE 243 WIN FRANCHI HORIZON ELITE", "imagenes/033_Franchi_Horizon_Elite.webp?v=2", ""),

  mk(61, "Weatherby Vanguard .243", "Weatherby", "rifle", "EE.UU.", ".243 Winchester", "5", "3100g", "1100mm", "Cerrojo bolt-action", 2008, "dcam", "RIFLE 243 WIN WEATHERBY VANGUARD", "imagenes/034_Weatherby_Vanguard_.243.webp?v=2", ""),

  mk(62, "Weatherby Vanguard .300", "Weatherby", "rifle", "EE.UU.", ".300 Win Mag", "3+1", "3300g", "1120mm", "Cerrojo bolt-action magnum", 2010, "dcam", "RIFLE CRJ WEATHERBY VANGUARD CAL .300", "imagenes/035_Weatherby_Vanguard_.300.webp?v=3", ""),

  mk(63, "Weatherby Vanguard 7mm", "Weatherby", "rifle", "EE.UU.", "7mm Rem Mag", "3+1", "3300g", "1120mm", "Cerrojo bolt-action magnum", 2010, "dcam", "RIFLE CRJ WEATHERBY VANGUARD CAL 7MM", "imagenes/036_Weatherby_Vanguard_7mm.webp?v=2", ""),

  mk(64, "Weatherby Vanguard 6.5 PRC", "Weatherby", "rifle", "EE.UU.", "6.5 PRC", "3+1", "3200g", "1110mm", "Cerrojo bolt-action moderno", 2020, "dcam", "RIFLE 6.5PRC WEATHERBY VANGUARD", "imagenes/037_Weatherby_Vanguard_6.5_PRC.webp?v=2", ""),

  mk(65, "Winchester XPR Thumb .243", "Winchester", "rifle", "EE.UU.", ".243 Winchester", "3+1", "3000g", "1100mm", "Cerrojo, culata thumbhole", 2017, "dcam", "RIFLE WINCHESTER XPR V. THUMB L. CAL .243", "imagenes/038_Winchester_XPR_Thumb_.243.webp?v=3", ""),

  mk(66, "Winchester XPR Sintético .270", "Winchester", "rifle", "EE.UU.", ".270 Winchester", "3+1", "2950g", "1100mm", "Cerrojo bolt-action", 2015, "dcam", "RIFLE WINCHESTER XPR V. SINT. CAL .270", "imagenes/039_Winchester_XPR_Sintetico_.270.webp?v=3", ""),

  mk(67, "Winchester XPR Sintético .308", "Winchester", "rifle", "EE.UU.", ".308 Winchester", "3+1", "3000g", "1100mm", "Cerrojo bolt-action", 2015, "dcam", "RIFLE WINCHESTER XPR V. SINT. CAL .308", "imagenes/040_Winchester_XPR_Sintetico_.308.webp?v=3", ""),

  mk(68, "Winchester XPR Sintético .30-06", "Winchester", "rifle", "EE.UU.", ".30-06 Sprg", "3+1", "3050g", "1100mm", "Cerrojo bolt-action", 2015, "dcam", "RIFLE WINCHESTER XPR V. SINT. CAL .30-06", "imagenes/041_Winchester_XPR_Sintetico_.30-06.webp?v=3", ""),

  // ═══════════════════════════════════════════════════════════
  //  RIFLES MILITARES (5.56, 7.62) — EXCLUSIVO EJÉRCITO
  // ═══════════════════════════════════════════════════════════
  mk(69, "Ruger AR-556", "Ruger", "carabina", "EE.UU.", "5.56x45mm", "30", "3200g", "850mm", "Semi-auto, plataforma AR-15", 2015, "ejercito", "RIFLE CAL 5.56X45 MM RUGER M AR-556", "imagenes/099_Ruger_AR-556.webp?v=3", ""),

  mk(70, "SIG MCX", "SIG Sauer", "carabina", "EE.UU.", "5.56x45mm", "30", "3300g", "830mm", "Semi-auto, pistón corto", 2015, "ejercito", "RIFLE 5.56X45 mm SIG SAUER M SIG MCX", "imagenes/100_SIG_MCX.webp", ""),

  mk(71, "SIG M400", "SIG Sauer", "carabina", "EE.UU.", "5.56x45mm", "30", "3200g", "910mm", "Semi-auto, AR-15", 2010, "ejercito", "RIFLE 5.56 SIG SAUER SIG M400", "imagenes/101_SIG_M400.webp", ""),

  mk(72, "SIG 516", "SIG Sauer", "carabina", "EE.UU.", "5.56x45mm", "30", "3500g", "780mm", "Semi-auto, pistón corto", 2010, "ejercito", "RIFLE 5.56X45 SIG SAUER M SIG 516", "imagenes/102_SIG_516.webp?v=3", ""),

  mk(73, "Rock River Arms LAR-15", "Rock River Arms", "carabina", "EE.UU.", "5.56x45mm", "30", "3000g", "730mm", "Semi-auto, AR-15 corto", 2012, "ejercito", "FUSIL 5.56X45 ROCK RIVER ARMS C 10.5\"", "imagenes/103_Rock_River_Arms_LAR-15.webp", ""),

  mk(74, "IWI Galil ACE 52", "IWI", "carabina", "Israel", "7.62x51mm", "20", "4000g", "950mm", "Semi-auto, basado en AK", 2010, "ejercito", "FUSIL CAL 7.62X51 mm GALIL IWI ACE 52", "imagenes/104_IWI_Galil_ACE_52.webp?v=3", ""),

  mk(75, "IWI Galil ACE 31", "IWI", "carabina", "Israel", "7.62x39mm", "30", "3500g", "780mm", "Semi-auto, basado en AK", 2014, "ejercito", "FUSIL 7.62X39 mm IWI M GALIL ACE 31", "imagenes/105_IWI_Galil_ACE_31.webp?v=3", ""),

  mk(76, "IWI X95", "IWI", "carabina", "Israel", "5.56x45mm", "30", "3300g", "590mm", "Semi-auto, bullpup", 2009, "ejercito", "FUSIL 5.56X45 mm IWI MOD X95", "imagenes/106_IWI_X95.webp", ""),

  mk(77, "CZ BREN 2", "Ceska Zbrojovka", "carabina", "Rep. Checa", "5.56x45mm", "30", "3600g", "700mm", "Semi-auto, pistón corto", 2015, "ejercito", "RIFLE CAL 5.56X45 mm CESKA BREN 2", "imagenes/107_CZ_BREN_2.webp?v=3", ""),

  mk(78, "IWI ARAD 5.56", "IWI", "carabina", "Israel", "5.56x45mm", "30", "3200g", "780mm", "Semi-auto, plataforma AR", 2022, "ejercito", "FUSIL 5.56X45MM IWI ARAD", "imagenes/108_IWI_ARAD_5.56.webp?v=3", ""),

  mk(79, "IWI ARAD 7", "IWI", "carabina", "Israel", "7.62x51mm", "20", "3800g", "920mm", "Semi-auto, plataforma AR-10", 2023, "ejercito", "FUSIL 7.62x51 MM IWI ARAD 7", "imagenes/109_IWI_ARAD_7.webp?v=2", ""),

  // ═══════════════════════════════════════════════════════════
  //  RIFLES TIPPMANN — EXCLUSIVO OFICIALES (Ejército)
  // ═══════════════════════════════════════════════════════════
  mk(80, "Tippmann M4-22 Elite", "Tippmann", "rifle", "EE.UU.", ".22 LR", "25", "2800g", "850mm", "Semi-auto, réplica AR-15", 2019, "ejercito", "RIFLE 0.22 L.R. TIPPMANN M4-22 ELITE", "imagenes/096_Tippmann_M4-22_Elite.webp?v=3", ""),

  mk(81, "Tippmann M4-22 Redline", "Tippmann", "rifle", "EE.UU.", ".22 LR", "25", "2800g", "850mm", "Semi-auto, edición Redline", 2021, "ejercito", "RIFLE 0.22 TIPPMANN M4-22 REDLINE", "imagenes/097_Tippmann_M4-22_Redline.webp?v=3", ""),

  mk(82, "Tippmann M4-22 OD-Green", "Tippmann", "rifle", "EE.UU.", ".22 LR", "25", "2800g", "850mm", "Semi-auto, edición OD-Green", 2020, "ejercito", "RIFLE CAL 22 TIPPMANN M4-22 OD-GREEN", "imagenes/098_Tippmann_M4-22_OD-Green.webp?v=3", ""),

  // ═══════════════════════════════════════════════════════════
  //  SUBAMETRALLADORAS — EXCLUSIVO EJÉRCITO
  // ═══════════════════════════════════════════════════════════
  mk(83, "Emtan MZ-9S", "Emtan", "carabina", "Israel", "9mm Parabellum", "32", "2700g", "550mm", "Subametralladora, blow-back", 2017, "ejercito", "SUBAMETRALLADORA 9X19mm EMTAN MZ-9S", "imagenes/110_Emtan_MZ-9S.webp?v=3", ""),

  mk(84, "IWI UZI Pro", "IWI", "carabina", "Israel", "9mm Parabellum", "20", "2300g", "470mm", "Subametralladora, blow-back compacta", 2010, "ejercito", "SUBAMETRALLADORA 9X19 I.W.I UZI PRO", "imagenes/111_IWI_UZI_Pro.webp?v=2", ""),

  // ═══════════════════════════════════════════════════════════
  //  ESCOPETAS — USO CIVIL (DCAM)
  // ═══════════════════════════════════════════════════════════
  mk(85, "Stoeger SP312", "Stoeger", "escopeta", "Turquía", "12 GA", "4+1", "3200g", "1240mm", "Semi-auto, pistón inercia", 2016, "ejercito", "ESCOPETA CAL 12 GA STOEGER SP312", "imagenes/042_Stoeger_SP312.webp", ""),

  mk(86, "AYA Yuxtapuesta cal 12", "AYA", "escopeta", "España", "12 GA", "2", "3300g", "1180mm", "Yuxtapuesta, hecho a mano", 1995, "dcam", "ESCOPETA CAL 12 YUXTAPUESTA AYA", "imagenes/043_AYA_Yuxtapuesta_cal_12.webp?v=3", ""),

  mk(87, "AYA Yuxtapuesta cal 20", "AYA", "escopeta", "España", "20 GA", "2", "2900g", "1160mm", "Yuxtapuesta, hecho a mano", 1995, "dcam", "ESCOPETA CAL 20 YUXTAPUESTA AYA", "imagenes/044_AYA_Yuxtapuesta_cal_20.webp?v=3", ""),

  mk(88, "AYA Sobre Legend cal 20", "AYA", "escopeta", "España", "20 GA", "2", "3000g", "1170mm", "Superpuesta, hecho a mano", 2010, "dcam", "ESCOPETA CAL 20 SOBRE AYA LEGEND", "imagenes/045_AYA_Sobre_Legend_cal_20.webp?v=2", ""),

  mk(89, "AYA Sobre cal 12", "AYA", "escopeta", "España", "12 GA", "2", "3400g", "1200mm", "Superpuesta, hecho a mano", 2005, "dcam", "ESCOPETA CAL 12 SOBRE AYA", "imagenes/046_AYA_Sobre_cal_12.webp?v=2", ""),

  mk(90, "AYA Senax DL C32", "AYA", "escopeta", "España", "12 GA", "2", "3500g", "1200mm", "Superpuesta premium", 2018, "dcam", "ESCOPETA CAL 12 SOBRE AYA SENAX DL C32", "imagenes/047_AYA_Senax_DL_C32.webp?v=2", ""),

  mk(91, "Armsan P612 ASN", "Armsan", "escopeta", "Turquía", "12 GA", "5+1", "2900g", "1230mm", "Acción de bomba (corredera)", 2013, "dcam", "ESCOPETA CAL 12 ARMSAN P612 ASN", "imagenes/048_Armsan_P612_ASN.webp?v=3", ""),

  mk(92, "Armsan P612 AC", "Armsan", "escopeta", "Turquía", "12 GA", "5+1", "2900g", "1230mm", "Acción de bomba (corredera)", 2013, "dcam", "ESCOPETA CAL 12 ARMSAN P612 AC", "imagenes/049_Armsan_P612_AC.webp?v=2", ""),

  mk(93, "Browning Maxus", "Browning", "escopeta", "Bélgica/EE.UU.", "12 GA", "4+1", "3200g", "1270mm", "Semi-auto, gas-operada", 2009, "dcam", "ESCOPETA SEMI BROWNING MAXUS CAL 12", "imagenes/050_Browning_Maxus.webp?v=3", ""),

  mk(94, "Winchester SX4", "Winchester", "escopeta", "Italia", "12 GA", "4+1", "3200g", "1240mm", "Semi-auto, gas-operada", 2016, "dcam", "ESCOPETA SEMI WINCHESTER SX4 CAL 12", "imagenes/051_Winchester_SX4.webp?v=3", ""),

  mk(95, "Breda Astro cal 20", "Breda", "escopeta", "Italia", "20 GA", "4+1", "2700g", "1180mm", "Semi-auto un cañón", 2018, "dcam", "ESCOPETA SEMI 1 CAÑÓN BREDA ASTRO CAL 20", "imagenes/052_Breda_Astro_cal_20.webp?v=3", ""),

  mk(96, "Breda cal 12 (28\")", "Breda", "escopeta", "Italia", "12 GA", "4+1", "3100g", "1180mm", "Semi-auto un cañón 28\"", 2019, "dcam", "ESCOPETA SEMI 1 CAÑÓN 28\" BREDA CAL 12", "imagenes/053_Breda_cal_12_28.webp?v=3", ""),

  mk(97, "Benelli M2 cal 20", "Benelli", "escopeta", "Italia", "20 GA", "4+1", "2800g", "1180mm", "Semi-auto, sistema inercial", 2010, "dcam", "ESCOPETA CAL 20 BENELLI M2 NEGRO", "imagenes/054_Benelli_M2_cal_20.webp?v=2", ""),

  mk(98, "Benelli Executive cal 12", "Benelli", "escopeta", "Italia", "12 GA", "4+1", "3200g", "1240mm", "Semi-auto, edición lujo grabada", 2008, "dcam", "ESCOPETA SEMI 12 BENELLI EXECUTIVE", "imagenes/055_Benelli_Executive_cal_12.webp?v=3", ""),

  mk(99, "Huglu Atrox cal 12 (Bomba)", "Huglu", "escopeta", "Turquía", "12 GA", "5+1", "3100g", "1140mm", "Acción de bomba (pump)", 2018, "dcam", "ESCOPETA BOMBA 12 HUGLU ATROX", "imagenes/056_Huglu_Atrox_cal_12_Bomba.webp?v=3", ""),

  mk(100, "Beretta DT11 Sport", "Beretta", "escopeta", "Italia", "12 GA", "2", "3900g", "1280mm", "Superpuesta competición", 2012, "dcam", "ESCOPETA CAL 12 BERETTA DT11 SPORT", "imagenes/057_Beretta_DT11_Sport.webp?v=3", ""),

  mk(101, "Derya MR-S1", "Derya", "escopeta", "Turquía", "12 GA", "2", "3100g", "1240mm", "Superpuesta (acción quebrada)", 2020, "dcam", "ESCOPETA CAL 12 DERYA MR-S1 C 30\"", "imagenes/058_Derya_MR-S1.webp?v=3", ""),

  mk(102, "Derya MR-100 cal 12", "Derya", "escopeta", "Turquía", "12 GA", "4+1", "3000g", "1200mm", "Semi-auto inercial", 2018, "dcam", "ESCOPETA CAL 12 DERYA MR-100 C 28\"", "imagenes/059_Derya_MR-100_cal_12.webp?v=3", ""),

  mk(103, "Derya AG410 cal .410", "Derya", "escopeta", "Turquía", ".410 Bore", "4+1", "2400g", "1130mm", "Semi-auto, ligera", 2020, "dcam", "ESCOPETA CAL 410 DERYA AG410 C 26\"", "imagenes/060_Derya_AG410_cal_.410.webp?v=3", ""),

  mk(104, "Derya AG20 cal 20", "Derya", "escopeta", "Turquía", "20 GA", "4+1", "2700g", "1160mm", "Semi-auto, ligera", 2020, "dcam", "ESCOPETA CAL 20 DERYA AG20 C 26\"", "imagenes/061_Derya_AG20_cal_20.webp?v=3", ""),

  mk(105, "Derya CR-101 (Bomba)", "Derya", "escopeta", "Turquía", "12 GA", "5+1", "3000g", "1150mm", "Acción de bomba (pump)", 2019, "dcam", "ESCOPETA BOMBA 12 DERYA CR-101 C28\"", "imagenes/062_Derya_CR-101_Bomba.webp?v=2", ""),

  mk(106, "Retay Masai Mara cal 12", "Retay", "escopeta", "Turquía", "12 GA", "4+1", "3200g", "1240mm", "Semi-auto inercial premium", 2017, "dcam", "ESCOPETA CAL 12 RETAY MASAI MARA", "imagenes/063_Retay_Masai_Mara_cal_12.webp?v=3", ""),

  mk(107, "Retay Masai Mara cal 20", "Retay", "escopeta", "Turquía", "20 GA", "4+1", "2900g", "1200mm", "Semi-auto inercial", 2018, "dcam", "ESCOPETA CAL 20 RETAY MASAI MARA", "imagenes/064_Retay_Masai_Mara_cal_20.webp?v=3", ""),

  mk(108, "Retay Gordion cal 12", "Retay", "escopeta", "Turquía", "12 GA", "4+1", "3100g", "1240mm", "Semi-auto inercial", 2016, "dcam", "ESCOPETA SEMI 12 RETAY GORDION MAD", "imagenes/065_Retay_Gordion_cal_12.webp?v=3", ""),

  mk(109, "Retay GPSX (Bomba)", "Retay", "escopeta", "Turquía", "12 GA", "5+1", "3000g", "1150mm", "Acción de bomba (pump)", 2019, "dcam", "ESCOPETA BOMBA CAL 12 RETAY GPSX", "imagenes/066_Retay_GPSX_Bomba.webp?v=2", ""),

  mk(110, "Fair Lincoln G.", "Fair", "escopeta", "Italia", "12 GA", "2", "3300g", "1180mm", "Yuxtapuesta dos cañones", 2015, "dcam", "ESCOPETA 2 CAÑS FAIR LINCOLN G CM CAL 12", "imagenes/067_Fair_Lincoln_G..webp?v=3", ""),

  mk(111, "Fair SLX800P", "Fair", "escopeta", "Italia", "12 GA", "2", "3500g", "1200mm", "Superpuesta premium", 2018, "dcam", "ESCOPETA 2 CAÑS FAIR SLX800P CAL 12", "imagenes/068_Fair_SLX800P.webp?v=3", ""),

  // ── ARMAS OTCA (Monterrey) — inventario 26-sep-2025, no presentes en el catálogo DCAM ──
  mk(112, "IWI Galil ACE 21N", "IWI", "carabina", "Israel", "5.56x45mm", "30+1", "3.3 kg", "845 mm", "Selectivo, pistón de gas", 2012, "ejercito", "FUSIL DE ASALTO CALIBRE 5.56 x 45 mm. (.223\") MARCA I.W.I. MODELO GALIL ACE 21N", "imagenes/IWI_Galil_ACE_21N.webp?v=2", ""),
  mk(113, "CZ Scorpion EVO 3 A1", "Česká Zbrojovka", "carabina", "Rep. Checa", "9mm Parabellum", "20+1", "1.9 kg", "625 mm", "Blowback, selectivo", 2009, "ejercito", "SUBAMETRALLADORA AUTOMATICA CALIBRE 9X19 MM MARCA CESKA ZBROJOVKA MODELO CZ SCORPION EVO 3 A1", "imagenes/CZ_Scorpion_EVO_3_A1.webp?v=2", ""),
  mk(114, "SIG MPX", "SIG Sauer", "carabina", "EE.UU.", "9mm Parabellum", "30+1", "2.7 kg", "660 mm", "Gas, cerrojo cerrado, selectivo", 2015, "ejercito", "SUBAMETRALLADORA CALIBRE 9 X 19 mm MARCA SIG SAUER MODELO SIG MPX, STANDARD", "imagenes/SIG_MPX.webp?v=2", ""),
  mk(115, "Benelli Vinci", "Benelli", "escopeta", "Italia", "12 GA", "3+1", "3.0 kg", "1257 mm", "Semi-auto inercial", 2009, "dcam", "ESCOPETA SEMIAUTOMÁTICA CAL. 12 G.A. MARCA BENELLI MODELO VINCI, SUPERSPORT, CAÑÓN DE 28\", SISTEMA COMFORTECH", "imagenes/Benelli_Vinci.webp?v=2", ""),
  mk(116, "Benelli Super Vinci", "Benelli", "escopeta", "Italia", "12 GA", "3+1", "3.1 kg", "1257 mm", "Semi-auto inercial", 2011, "dcam", "ESCOPETA SEMIAUTOMÁTICA CAL. 12 G.A. MARCA BENELLI MODELO SUPER VINCI, CAÑÓN DE 28\", SISTEMA COMFORTECH", "imagenes/Benelli_Super_Vinci.webp?v=2", ""),
  mk(117, "Benelli Super Black Eagle 3", "Benelli", "escopeta", "Italia", "12 GA", "3+1", "3.1 kg", "1257 mm", "Semi-auto inercial", 2017, "dcam", "ESCOPETA SEMIAUTOMÁTICA CAL. 12 G.A. MARCA BENELLI MODELO SUPER BLACK EAGLE 3, CAÑÓN DE 28\", SISTEMA COMFORTECH", "imagenes/Benelli_Super_Black_Eagle_3.webp?v=2", ""),
  mk(118, "Benelli 828U", "Benelli", "escopeta", "Italia", "12 GA", "2", "3.1 kg", "1190 mm", "Sobrepuesta (acción quebrada)", 2015, "dcam", "ESCOPETA SOBREPUESTA CAL. 12 G.A. MARCA BENELLI MODELO 828 U, TERMINADO SILVER, CAÑÓN DE 28\"", "imagenes/Benelli_828U.webp?v=2", ""),
  mk(119, "Benelli M2 cal 12", "Benelli", "escopeta", "Italia", "12 GA", "3+1", "3.2 kg", "1200 mm", "Semi-auto inercial", 2005, "dcam", "ESCOPETA SEMIAUTOMÁTICA CAL. 12 G.A. MARCA BENELLI MODELO M2, CAÑÓN DE 26\", SISTEMA COMFORTECH", "imagenes/Benelli_M2_cal_12.webp?v=2", ""),
  mk(120, "Benelli Nova", "Benelli", "escopeta", "Italia", "12 GA", "4+1", "3.6 kg", "1257 mm", "Acción de bomba", 1999, "dcam", "ESCOPETA A BOMBA CAL. 12 G.A. MARCA BENELLI MODELO NOVA, CAÑÓN DE 28\", CULATA ESTÁNDAR", "imagenes/Benelli_Nova.webp?v=2", ""),
  mk(121, "Benelli Super Nova", "Benelli", "escopeta", "Italia", "12 GA", "4+1", "3.8 kg", "1257 mm", "Acción de bomba", 2006, "dcam", "ESCOPETA A BOMBA CAL. 12 G.A. MARCA BENELLI MODELO SUPER NOVA, CAÑÓN DE 28\", SISTEMA COMFORTECH", "imagenes/Benelli_Super_Nova.webp?v=2", ""),
  mk(122, "Derya MR-300", "Derya Arms", "escopeta", "Turquía", "12 GA", "2", "3.2 kg", "1190 mm", "Sobrepuesta (acción quebrada)", 2018, "dcam", "ESCOPETA SOBREPUESTA MARCA DERYA, MODELO MR-300, CALIBRE 12, CAÑÓN DE 28\"", "imagenes/Derya_MR-300.webp?v=2", ""),
  mk(123, "Derya AG12", "Derya Arms", "escopeta", "Turquía", "12 GA", "4+1", "3.4 kg", "1200 mm", "Acción de bomba", 2017, "dcam", "ESCOPETA ACCIÓN DE BOMBA MARCA DERYA, MODELO AG12, CALIBRE 12, CAÑÓN DE 28\"", "imagenes/Derya_AG12.webp?v=2", ""),
  mk(124, "Glock 19X", "Glock", "pistola", "Austria", "9mm Parabellum", "17+1", "0.80 kg", "187 mm", "Semi-auto, striker (Safe Action)", 2018, "ejercito", "PISTOLA SEMIAUTOMÁTICA CALIBRE 9X19 MM MARCA GLOCK MODELO 19X, COLOR COYOTE", "imagenes/Glock_19X.webp", ""),
  mk(125, "Springfield Echelon", "Springfield Armory", "pistola", "EE.UU.", "9mm Parabellum", "17+1", "0.74 kg", "203 mm", "Semi-auto, striker", 2023, "ejercito", "PISTOLA SEMIAUTOMÁTICA CALIBRE 9 X 19 mm MARCA SPRINGFIELD ARMORY MODELO ECHELON", "imagenes/Springfield_Echelon.webp", ""),
  mk(126, "Taurus 82S", "Taurus", "revolver", "Brasil", ".38 Special", "6", "0.96 kg", "235 mm", "Revólver, doble acción", 2012, "dcam", "REVOLVER DE FUEGO CENTRAL MARCA TAURUS MODELO 82S, CAÑÓN DE 4\" CALIBRE .38 SPL, 6 CARTUCHOS, ACERO INOXIDABLE", "imagenes/Taurus_82S.webp", ""),
  mk(127, "Grand Power LP380", "Grand Power", "pistola", "Eslovaquia", ".380 ACP", "15+1", "0.66 kg", "168 mm", "Semi-auto, blowback", 2019, "dcam", "PISTOLA SEMIAUTOMÁTICA CALIBRE 0.380\" ACP MARCA GRAND POWER MODELO LP 380", "imagenes/Grand_Power_LP380.webp", ""),

  // ═══════════════════════════════════════════════════════════
  //  IWI ARAD 7 DMR — variante de TIRADOR DESIGNADO (OTCA)
  //  Modelo aparte del ARAD 7 estándar (id 79): build de precisión.
  // ═══════════════════════════════════════════════════════════
  mk(128, "IWI ARAD 7 DMR", "IWI", "carabina", "Israel", "7.62x51mm", "20+1", "≈4.0 kg", "≈1000 mm", "Semiauto de precisión (DMR), gatillo de dos etapas", 2023, "ejercito", "FUSIL DE ASALTO CALIBRE 7.62 X 51 mm MARCA I.W.I. MODELO ARAD 7 DMR, SEMIAUTOMÁTICO", "imagenes/IWI_ARAD_7_DMR.webp?v=2", ""),


  // ── NUEVOS MODELOS — inventario DCAM 16-jun-2026 (no estaban en el catálogo) ──
  mk(129, "Grand Power Stribog SP380", "Grand Power", "pistola", "Eslovaquia", ".380 ACP", "30+1", "1.4 kg", "cañón 8\"", "Semi-auto, blowback, cañón largo con culata plegable", 2021, "seguridad", "PISTOLA CAL .380 ACP GRAND POWER STRIBOG SP380 A2", "imagenes/Grand_Power_Stribog_SP380.webp", ""),
  mk(130, "Beretta 92A1", "Beretta", "pistola", "Italia", "9mm Parabellum", "17+1", "0.95 kg", "217mm", "Semi-auto, DA/SA", 2010, "ejercito", "PISTOLA CAL .9 mm BERETTA 92A1", "imagenes/Beretta_92A1.webp", ""),
  mk(131, "Glock 27", "Glock", "pistola", "Austria", ".40 S&W", "9+1", "0.66 kg", "165mm", "Semi-auto, striker (Safe Action), subcompacta", 2003, "ejercito", "PISTOLA CAL .40 GLOCK MOD. 27", "imagenes/Glock_27.webp", ""),
  mk(132, "Glock 17", "Glock", "pistola", "Austria", "9mm Parabellum", "17+1", "0.71 kg", "204mm", "Semi-auto, striker (Safe Action)", 1988, "ejercito", "PISTOLA 9X19 MM GLOCK 17 GEN4", "imagenes/Glock_17.webp", ""),
  mk(133, "Glock 44", "Glock", "pistola", "Austria", ".22 LR", "10+1", "0.42 kg", "187mm", "Semi-auto, blowback híbrido", 2019, "dcam", "PISTOLA CAL .22 GLOCK MOD. 44", "imagenes/Glock_44.webp", ""),
  mk(134, "Beretta 92FS .22 LR", "Beretta", "pistola", "Italia", ".22 LR", "10+1", "0.92 kg", "217mm", "Semi-auto, DA/SA (entrenador .22)", 2013, "dcam", "PISTOLA CAL .22 LR BERETTA 92 FS", "imagenes/Beretta_92FS_.22_LR.webp", ""),
  mk(135, "Beretta 92FS", "Beretta", "pistola", "Italia", "9mm Parabellum", "15+1", "0.95 kg", "217mm", "Semi-auto, DA/SA", 1989, "ejercito", "PISTOLA 9X19 MM BERETTA 92FS", "imagenes/Beretta_92FS.webp", ""),
  mk(136, "Arex Delta L", "Arex", "pistola", "Eslovenia", "9mm Parabellum", "19+1", "0.78 kg", "cañón 4.5\"", "Semi-auto, striker-fired", 2018, "ejercito", "PISTOLA 9 MM AREX DELTA L", "imagenes/Arex_Delta_L.webp", ""),
  mk(137, "Taurus G3", "Taurus", "pistola", "Brasil", "9mm Parabellum", "17+1", "0.72 kg", "185mm", "Semi-auto, striker-fired", 2019, "ejercito", "PIST. F.C. TAURUS G3 CAL .9 MM", "imagenes/Taurus_G3.webp", ""),
  mk(138, "Taurus G3C", "Taurus", "pistola", "Brasil", "9mm Parabellum", "12+1", "0.62 kg", "168mm", "Semi-auto, striker-fired compacta", 2020, "ejercito", "PIST. F.C. TAURUS G3C CAL .9 MM", "imagenes/Taurus_G3C.webp", ""),
  mk(139, "Taurus G3 Tactical", "Taurus", "pistola", "Brasil", "9mm Parabellum", "17+1", "0.74 kg", "210mm", "Semi-auto, striker-fired, cañón roscado", 2021, "ejercito", "PIST. F.C. TAURUS G3 TAC CAL .9 MM", "imagenes/Taurus_G3_Tactical.webp", ""),
  mk(140, "Taurus TH9", "Taurus", "pistola", "Brasil", "9mm Parabellum", "17+1", "0.82 kg", "210mm", "Semi-auto, DA/SA", 2018, "ejercito", "PIST. F.C. TAURUS TH9 CAL .9 MM", "imagenes/Taurus_TH9.webp", ""),
  mk(141, "Taurus 889", "Taurus", "revolver", "Brasil", ".38 Special", "6", "0.95 kg", "cañón 4\"/6\"", "Revólver DA/SA", 2019, "dcam", "REVL. F.C. TAURUS 889 CAL .38 SPL", "imagenes/Taurus_889.webp", ""),
  mk(142, "Taurus 85S", "Taurus", "revolver", "Brasil", ".38 Special", "5", "0.82 kg", "190mm", "Revólver DA/SA cañón 3\"", 2015, "dcam", "REVL. F.C. TAURUS 85S CAL .38 SPL", "imagenes/Taurus_85S.webp", ""),
  mk(143, "Benelli MR1", "Benelli", "carabina", "Italia", ".223 Rem", "5 / 30", "3.7 kg", "910mm", "Semi-auto, pistón de gas (plataforma AR)", 2009, "ejercito", "RIFLE CAL .223 REM BENELLI MR1", "imagenes/Benelli_MR1.webp?v=2", ""),
  mk(144, "Benelli Argo-E", "Benelli", "rifle", "Italia", ".300 Win Mag", "3+1", "3.2 kg", "1100mm", "Semi-auto, pistón de gas A.R.G.O.", 2003, "dcam", "RIFLE CAL .300 WIN BENELLI ARGO-E", "imagenes/Benelli_Argo-E.webp?v=2", ""),
  mk(145, "Winchester XPERT .22", "Winchester", "rifle", "EE.UU.", ".22 LR", "10+1", "2.6 kg", "1020mm", "Cerrojo, culata sintética", 2021, "dcam", "RIFLE CAL .22 LR WINCHESTER XPERT", "imagenes/Winchester_XPERT_.22.webp?v=2", ""),
  mk(146, "Winchester Ranger .22", "Winchester", "rifle", "EE.UU.", ".22 LR", "15+1", "2.5 kg", "1000mm", "Acción de palanca", 2020, "dcam", "RIFLE CAL .22 LR WINCHESTER RANGER", "imagenes/Winchester_Ranger_.22.webp", ""),
  mk(147, "Winchester XPR 6.5 Creedmoor", "Winchester", "rifle", "EE.UU.", "6.5 Creedmoor", "3+1", "3.2 kg", "1120mm", "Cerrojo", 2019, "dcam", "RIFLE WINCHESTER XPR CAL 6.5 CREEDMOOR", "imagenes/Winchester_XPR_6.5_Creedmoor.webp?v=2", ""),
  mk(148, "Browning BAR MK4", "Browning", "rifle", "Bélgica/EE.UU.", ".308 Winchester", "4+1", "3.5 kg", "1070mm", "Semi-auto, pistón de gas", 2017, "dcam", "RIFLE SEMI BROWNING BAR MK4 CAL .308", "imagenes/Browning_BAR_MK4.webp", ""),
  mk(149, "Winchester SXR2 Pump", "Winchester", "rifle", "EE.UU.", ".308 Winchester", "3+1", "3.3 kg", "1050mm", "Acción de bomba (corredera)", 2018, "dcam", "RIFLE A BOMBA WINCHESTER SXR2 PUMP CAL .308", "imagenes/Winchester_SXR2_Pump.webp", ""),
  mk(150, "IWI US Z-15", "IWI", "carabina", "EE.UU.", "5.56x45mm", "30+1", "3.0 kg", "830mm", "Semi-auto, directo de gas (AR-15)", 2021, "ejercito", "FUSIL CAL .5.56 IWI US Z-15", "imagenes/IWI_US_Z-15.webp", ""),
  mk(151, "Ruger 10/22", "Ruger", "rifle", "EE.UU.", ".22 LR", "10+1", "2.3 kg", "940mm", "Semi-auto, blowback", 1964, "dcam", "RIFLE RUGER 10/22 CAL .22", "imagenes/Ruger_10_22.webp?v=2", ""),
  mk(152, "Weatherby Orion", "Weatherby", "escopeta", "EE.UU.", "12 GA", "2", "3.3 kg", "1170mm", "Sobrepuesta (acción quebrada)", 2018, "dcam", "ESC. SOB. WEATHERBY ORION CAL 12", "imagenes/Weatherby_Orion.webp?v=3", ""),
  mk(153, "Beretta 687 Silver Pigeon III", "Beretta", "escopeta", "Italia", "12 GA", "2", "3.3 kg", "1180mm", "Sobrepuesta (acción quebrada)", 2016, "dcam", "ESC. SOB. BERETTA 687 SILVER PIGEON III", "imagenes/Beretta_687_Silver_Pigeon_III.webp?v=2", ""),
  mk(154, "Beretta 687 Silver Pigeon V", "Beretta", "escopeta", "Italia", "12 GA", "2", "3.4 kg", "1200mm", "Sobrepuesta (acción quebrada)", 2018, "dcam", "ESC. SOB. BERETTA 687 SILVER PIGEON V", "imagenes/Beretta_687_Silver_Pigeon_V.webp", ""),
  mk(155, "Beretta 694 Sporting", "Beretta", "escopeta", "Italia", "12 GA", "2", "3.6 kg", "1200mm", "Sobrepuesta tipo sporting", 2019, "dcam", "ESC. SOB. BERETTA 694 SPORTING", "imagenes/Beretta_694_Sporting.webp?v=2", ""),
  mk(156, "Beretta A400 Xtreme Plus", "Beretta", "escopeta", "Italia", "12 GA", "3+1", "3.4 kg", "1280mm", "Semi-auto (gas Blink), Kick-Off", 2017, "dcam", "ESC. SEMI. BERETTA A400 XTREME PLUS", "imagenes/Beretta_A400_Xtreme_Plus.webp", ""),
  mk(157, "Beretta Ultraleggero", "Beretta", "escopeta", "Italia", "12 GA", "2", "2.9 kg", "1180mm", "Sobrepuesta ultraligera", 2021, "dcam", "ESC. SOB. BERETTA ULTRALEGGERO", "imagenes/Beretta_Ultraleggero.webp", ""),
  mk(158, "Beretta 687 EELL Diamond Pigeon", "Beretta", "escopeta", "Italia", "12 GA", "2", "3.4 kg", "1200mm", "Sobrepuesta de lujo, grabado fino", 2019, "dcam", "ESC. SOB. BERETTA 687 EELL DIAMOND PIGEON", "imagenes/Beretta_687_EELL_Diamond_Pigeon.webp", ""),
  mk(159, "Browning 825 Sporter", "Browning", "escopeta", "Bélgica/EE.UU.", "12 GA", "2", "3.6 kg", "1180mm", "Sobrepuesta (acción quebrada)", 2022, "dcam", "ESC. SOB. BROWNING 825 SPORTER", "imagenes/Browning_825_Sporter.webp?v=2", ""),
  mk(160, "Browning B525 Sporter", "Browning", "escopeta", "Bélgica/EE.UU.", "12 GA", "2", "3.5 kg", "1180mm", "Sobrepuesta (acción quebrada)", 2016, "dcam", "ESC. SOB. BROWNING B525 SPORTER", "imagenes/Browning_B525_Sporter.webp?v=2", ""),
  mk(161, "Winchester SXP", "Winchester", "escopeta", "Turquía", "12 GA", "4+1", "3.2 kg", "1232mm", "Acción de bomba (corredera)", 2009, "dcam", "ESC. A BOMBA WINCHESTER SXP", "imagenes/Winchester_SXP.webp?v=2", ""),
  mk(162, "Benelli M4", "Benelli", "escopeta", "Italia", "12 GA", "5+1", "3.8 kg", "886mm", "Semi-auto, pistón de gas (ARGO), táctica", 1998, "ejercito", "ESC. SEMI. BENELLI M4 CAÑÓN 14\"", "imagenes/Benelli_M4.webp?v=2", ""),
  mk(163, "Caesar Guerini Summit Sporting", "Caesar Guerini", "escopeta", "Italia", "12 GA", "2", "3.6 kg", "1200mm", "Sobrepuesta tipo sporting", 2019, "dcam", "ESC. SOB. CAESAR GUERINI SUMMIT SPORTING", "imagenes/Caesar_Guerini_Summit_Sporting.webp?v=2", ""),
  mk(164, "Caesar Guerini Invictus", "Caesar Guerini", "escopeta", "Italia", "12 GA", "2", "3.7 kg", "1220mm", "Sobrepuesta sporting, báscula Invictus", 2018, "dcam", "ESC. SOB. CAESAR GUERINI INVICTUS SPORTING", "imagenes/Caesar_Guerini_Invictus.webp?v=2", ""),
  mk(165, "Optimum Arms LRT-12", "Optimum Arms", "escopeta", "Turquía", "12 GA", "5+1", "3.4 kg", "920mm", "Acción de palanca (lever)", 2021, "ejercito", "ESC. PALANCA OPTIMUM ARMS LRT 12 AL CAL 12", "imagenes/Optimum_Arms_LRT-12.webp?v=2", ""),
  mk(166, "Optimum Arms OPT-200 Pro", "Optimum Arms", "escopeta", "Turquía", "12 GA", "4+1", "3.2 kg", "1180mm", "Semi-auto", 2021, "ejercito", "ESC. SEMI. OPTIMUM ARMS OPT 200 PRO CAL 12", "imagenes/Optimum_Arms_OPT-200_Pro.webp?v=2", ""),
  mk(167, "Optimum Arms OPT VM G2", "Optimum Arms", "escopeta", "Turquía", "12 GA", "5+1", "3.3 kg", "varía", "Semi-auto", 2022, "ejercito", "ESC. SEMI. OPTIMUM ARMS OPT VM G2", "imagenes/Optimum_Arms_OPT_VM_G2.webp?v=2", ""),
  mk(168, "Optimum Arms OPT-100", "Optimum Arms", "escopeta", "Turquía", "12 GA", "4+1", "3.2 kg", "1170mm", "Acción de bomba (corredera)", 2021, "ejercito", "ESC. A BOMBA OPTIMUM ARMS OPT 100-1 CAL 12", "imagenes/Optimum_Arms_OPT-100.webp?v=2", ""),

  // ═══════════════════════════════════════════════════════════
  //  ALTAS 18-jun-2026 — modelos nuevos DCAM / OTCA
  // ═══════════════════════════════════════════════════════════
  mk(169, "AYA Sena 32", "AYA", "escopeta", "España", "12 GA", "2", "3.6 kg", "1200mm", "Superpuesta sidelock premium", 2019, "dcam", "ESCOPETA CAL 12 SOBRE AYA SENA 32", "imagenes/AYA_Sena_32.webp", ""),

  mk(170, "Beretta A400 Lite", "Beretta", "escopeta", "Italia", "12 GA", "3+1", "2.9 kg", "1240mm", "Semi-auto (gas Blink), ligera", 2019, "dcam", "ESC. SEMI. BERETTA A400 LITE CAL 12", "imagenes/Beretta_A400_Lite.webp?v=2", ""),

  mk(171, "Beretta A400 Upland", "Beretta", "escopeta", "Italia", "12 GA", "3+1", "3.2 kg", "1250mm", "Semi-auto (gas Blink), Kick-Off", 2018, "dcam", "ESC. SEMI. BERETTA A400 UPLAND CAL 12", "imagenes/Beretta_A400_Upland.webp?v=2", ""),

  mk(172, "Weatherby Element", "Weatherby", "escopeta", "Turquía", "12 GA", "4+1", "3.2 kg", "1240mm", "Semi-auto (inercia)", 2020, "dcam", "ESCOPETA SEMI CAL 12 WEATHERBY ELEMENT WATERFOWL", "imagenes/Weatherby_Element.webp?v=3", ""),

  mk(173, "Taurus 838", "Taurus", "revolver", "Brasil", ".38 Special", "8", "0.95 kg", "230 mm", "Revólver doble acción, 8 tiros", 2023, "dcam", "REVOLVER TAURUS 838 CAL .38 SPL 8 TIROS", "imagenes/Taurus_838.webp", ""),

  mk(174, "CZ 600 Alpha .270", "Ceska Zbrojovka", "rifle", "Rep. Checa", ".270 Winchester", "5", "2900g", "1080mm", "Cerrojo bolt-action", 2022, "dcam", "RIFLE CESKA Z. CZ 600 ALPHA CAL .270", "imagenes/CZ_600_Alpha_.270.webp?v=2", ""),

  mk(175, "CZ 600 American .270", "Ceska Zbrojovka", "rifle", "Rep. Checa", ".270 Winchester", "5", "3100g", "1110mm", "Cerrojo bolt-action", 2023, "dcam", "RIFLE CESKA CZ 600 AMERICAN C. 270 WIN", "imagenes/CZ_600_American_.270.webp?v=2", ""),

  mk(176, "Winchester XPR Thumbhole .308", "Winchester", "rifle", "EUA", ".308 Winchester", "3", "3200g", "1120mm", "Cerrojo bolt-action, culata thumbhole laminada", 2021, "dcam", "RIFLE WINCHESTER XPR V. THUMB L. CAL .308", "imagenes/Winchester_XPR_Thumbhole_.308.webp?v=2", ""),

  mk(177, "Winchester XPR Thumbhole .30-06", "Winchester", "rifle", "EUA", ".30-06 Sprg", "3", "3200g", "1120mm", "Cerrojo bolt-action, culata thumbhole laminada", 2021, "dcam", "RIFLE WINCHESTER XPR V. THUMB L. CAL .30-06", "imagenes/Winchester_XPR_Thumbhole_.30-06.webp?v=2", ""),

  mk(178, "Huglu Renova", "Huglu", "escopeta", "Turquía", "12 GA", "4+1", "3.0 kg", "1230mm", "Semi-auto inercial", 2017, "dcam", "ESCOPETA SEMI CAL 12 HUGLU RENOVA VBN", "imagenes/Huglu_Renova.webp?v=2", ""),

  mk(179, "Mendoza RM22-6000 Commander", "Mendoza", "rifle", "México", ".22 LR", "10+1", "2850g", "1020mm", "Semi-auto, acabado camuflaje Commander", 2022, "dcam", "RIFLE 22 MENDOZA RM22-6000 CAMUFLAJE COMMANDER", "imagenes/Mendoza_RM22-6000_Commander.webp?v=2", ""),

  // ── ALTAS del inventario DCAM 6-jul-2026 ─────────────────────────────────
  mk(180, "Stoeger M3000", "Stoeger", "escopeta", "Turquía", "12 GA", "4+1", "3.2 kg", "1240mm", "Semi-auto, sistema inercial", 2015, "dcam", "ESCOPETA 12 STOEGER M3000 PEREG LIN WOOD", "imagenes/Stoeger_M3000.webp?v=2", ""),
  mk(181, "Stoeger P3500", "Stoeger", "escopeta", "Turquía", "12 GA", "4+1", "3.3 kg", "1250mm", "Acción de bomba, recámara 3½ pulgadas", 2015, "dcam", "ESCOPETA BOM 12 STOEGER P3500 LIN WOOD", "imagenes/Stoeger_P3500.webp", ""),
  mk(182, "Weatherby Vanguard .30-06", "Weatherby", "rifle", "EE.UU.", ".30-06 Sprg", "5", "3.2 kg", "1120mm", "Cerrojo bolt-action", 2008, "dcam", "RIF.CRJ.WEATHERBY,VANGUARD,CALIBRE.30-06", "imagenes/Weatherby_Vanguard_.30-06.webp?v=3", ""),
  mk(183, "Weatherby Vanguard .308", "Weatherby", "rifle", "EE.UU.", ".308 Winchester", "5", "3.2 kg", "1100mm", "Cerrojo bolt-action", 2008, "dcam", "RIFLE 308WIN WEATHERBY VANGUARD OBSIDIAN", "imagenes/Weatherby_Vanguard_.308.webp?v=3", ""),
  mk(184, "Weatherby Vanguard .22-250", "Weatherby", "rifle", "EE.UU.", ".22-250 Rem", "5", "3.2 kg", "1140mm", "Cerrojo bolt-action", 2008, "dcam", "RIF.CRJ.WEATHERBY,VANGUARD,CAL.22-250 RE", "imagenes/Weatherby_Vanguard_.22-250.webp?v=3", ""),
  mk(185, "Weatherby Vanguard .223", "Weatherby", "rifle", "EE.UU.", ".223 Rem", "5", "3.2 kg", "1140mm", "Cerrojo bolt-action", 2008, "dcam", "RIFLE 223REM WEATHERBY VANGUARD WEATHERG", "imagenes/Weatherby_Vanguard_.223.webp?v=3", ""),
  mk(186, "Weatherby 307 Range XP 6.5 Creedmoor", "Weatherby", "rifle", "EE.UU.", "6.5 Creedmoor", "4+1", "3.3 kg", "1120mm", "Cerrojo, freno de boca", 2023, "dcam", "RIFLE 6.5CREEDMOORE WEATHERBY RANGEXP 2", "imagenes/Weatherby_307_Range_XP_6.5_Creedmoor.webp?v=3", ""),
  mk(187, "Weatherby 307 Range XP .308", "Weatherby", "rifle", "EE.UU.", ".308 Winchester", "4+1", "3.3 kg", "1120mm", "Cerrojo, freno de boca", 2023, "dcam", "RIFLE 308WIN WEATHERBY 307 RANGEXP 2.0", "imagenes/Weatherby_307_Range_XP_.308.webp?v=3", ""),
  mk(188, "Weatherby 307 Range XP .300 Win Mag", "Weatherby", "rifle", "EE.UU.", ".300 Win Mag", "3+1", "3.4 kg", "1200mm", "Cerrojo magnum, freno de boca", 2023, "dcam", "RIFLE 300WINMAG WEATHERBY 307 RANGEXP 2", "imagenes/Weatherby_307_Range_XP_.300_Win_Mag.webp?v=3", ""),
  mk(189, "Weatherby 307 Range XP .30-06", "Weatherby", "rifle", "EE.UU.", ".30-06 Sprg", "4+1", "3.3 kg", "1160mm", "Cerrojo, freno de boca", 2023, "dcam", "RIFLE 30-06SPRG WEATHERBY 307RANGEXP 2.0", "imagenes/Weatherby_307_Range_XP_.30-06.webp?v=3", ""),
  mk(190, "System Defence SD-15 Combat", "System Defence", "carabina", "Israel", "5.56x45mm", "30", "3.0 kg", "700mm", "Semi-auto, plataforma AR-15", 2022, "ejercito", "FUSIL 5.56 SYSTEM DEFENSE SD-15/COMBAT", "imagenes/System_Defence_SD-15_Combat.webp?v=2", ""),
  mk(191, "System Defence SD-15 Tactical", "System Defence", "carabina", "Israel", "5.56x45mm", "30", "3.1 kg", "780mm", "Semi-auto, plataforma AR-15", 2022, "ejercito", "FUSIL CAL 5.56 X 45mm SD-15TAC SYSTEM D", "imagenes/System_Defence_SD-15_Tactical.webp", ""),
  mk(192, "Taurus GX2", "Taurus", "pistola", "Brasil", "9mm Parabellum", "13+1", "560g", "165mm", "Semi-auto, striker-fired", 2024, "ejercito", "PIST.F.C.TAURUSGX2,CAL.9MM", "imagenes/Taurus_GX2.webp", ""),

  // ── ALTAS del inventario DCAM 11-sep-2026 ────────────────────────────────
  mk(193, "Stoeger M3500", "Stoeger", "escopeta", "Turquía", "12 GA", "4+1", "3.5 kg", "1270mm", "Semi-auto, sistema inercial, recámara 3½ pulgadas", 2011, "dcam", "ESCOPETA 12 STOEGER M3500 LIN SYNTHE", "imagenes/Stoeger_M3500.webp?v=2", ""),
  mk(194, "Beretta 686 Silver Pigeon I", "Beretta", "escopeta", "Italia", "12 GA", "2", "3.4 kg", "1150mm", "Sobrepuesta (acción quebrada)", 1996, "dcam", "ESCOPETA 12 BERETTA 686 SILV PIG I 28\"", "imagenes/Beretta_686_Silver_Pigeon_I.webp?v=2", ""),
  mk(195, "Beretta 688 Black", "Beretta", "escopeta", "Italia", "12 GA", "2", "3.3 kg", "1150mm", "Sobrepuesta (acción quebrada)", 2024, "dcam", "ESCOPETA 12 BERETTA 688 BLACK", "imagenes/Beretta_688_Black.webp?v=2", ""),
  mk(196, "Franchi Affinity 3", "Franchi", "escopeta", "Italia", "12 GA", "4+1", "3.1 kg", "1250mm", "Semi-auto, sistema inercial", 2016, "dcam", "ESCOPETA CAL.12 FRANCHI AFFINITY3 LIN/WO", "imagenes/Franchi_Affinity_3.webp", ""),
  mk(197, "Franchi Affinity 3.5", "Franchi", "escopeta", "Italia", "12 GA", "4+1", "3.2 kg", "1250mm", "Semi-auto inercial, recámara 3½ pulgadas", 2016, "dcam", "ESCOPETA CAL.12 FRANCHI AFFINITY3.5BLA/S", "imagenes/Franchi_Affinity_3.5.webp", ""),
  mk(198, "Franchi Feeling", "Franchi", "escopeta", "Italia", "12 GA", "2", "3.3 kg", "1150mm", "Sobrepuesta (acción quebrada)", 2013, "dcam", "ESCOPETA CAL.12 FRANCHI FEELING LIN/STE", "imagenes/Franchi_Feeling.webp", ""),
  mk(199, "Franchi Horizon .308", "Franchi", "rifle", "Italia", ".308 Winchester", "3+1", "2950g", "1075mm", "Cerrojo bolt-action", 2017, "dcam", "RIFLE CERROJO CAL.308 WIN FRANCHI HORIZ", "imagenes/Franchi_Horizon_.308.webp", ""),
  mk(200, "Franchi Horizon .223", "Franchi", "rifle", "Italia", ".223 Rem", "4+1", "3200g", "1075mm", "Cerrojo bolt-action", 2017, "dcam", "RIFLE CERROJO CAL.223 WIN FRANCHI HORIZ", "imagenes/Franchi_Horizon_.223.webp", ""),
  mk(201, "Franchi Horizon Elite .300 Win Mag", "Franchi", "rifle", "Italia", ".300 Win Mag", "3+1", "2990g", "1125mm", "Cerrojo magnum", 2017, "dcam", "RIFLE .300 WIN MAG. FRANCHI HORIZON WHIT", "imagenes/Franchi_Horizon_Elite_.300_Win_Mag.webp", ""),
  mk(202, "CZ 600 Alpha .308", "Ceska Zbrojovka", "rifle", "Rep. Checa", ".308 Winchester", "5", "3200g", "1020mm", "Cerrojo bolt-action", 2021, "dcam", "RIFLE CESKA CZ600 ALPHA CAL308WIN.", "imagenes/CZ_600_Alpha_.308.webp", ""),
  mk(203, "CZ 600 Alpha .223", "Ceska Zbrojovka", "rifle", "Rep. Checa", ".223 Rem", "5", "3000g", "1096mm", "Cerrojo bolt-action", 2021, "dcam", "RIFLE CESKA CZ 600 ALPHA CAL.223REM", "imagenes/CZ_600_Alpha_.223.webp?v=2", ""),
  mk(204, "CZ 600 Lux .308", "Ceska Zbrojovka", "rifle", "Rep. Checa", ".308 Winchester", "5", "3700g", "1040mm", "Cerrojo bolt-action", 2021, "dcam", "RIFLE CESKA CZ 600 LUX CAL.308 WIN.", "imagenes/CZ_600_Lux_.308.webp", ""),
  mk(205, "CZ 600 Lux .223", "Ceska Zbrojovka", "rifle", "Rep. Checa", ".223 Rem", "5", "3100g", "997mm", "Cerrojo bolt-action", 2021, "dcam", "RIFLE CESKA CZ 600 LUX CAL.223REM.", "imagenes/CZ_600_Lux_.223.webp?v=2", ""),
  mk(206, "CZ 600 Range .308", "Ceska Zbrojovka", "rifle", "Rep. Checa", ".308 Winchester", "5", "4600g", "1140mm", "Cerrojo, cañón pesado", 2021, "dcam", "RIFLE CESKA CZ 600 RANCE CAL308 WIN.", "imagenes/CZ_600_Range_.308.webp", ""),
  mk(207, "CZ 600 Ergo .308", "Ceska Zbrojovka", "rifle", "Rep. Checa", ".308 Winchester", "5", "2900g", "1038mm", "Cerrojo, culata ergonómica", 2021, "dcam", "RIFLE CESKA CZ 600 ERGO CAL.308WIN.", "imagenes/CZ_600_Ergo_.308.webp", ""),
  mk(208, "CZ 600 Ergo .223", "Ceska Zbrojovka", "rifle", "Rep. Checa", ".223 Rem", "5", "2600g", "1013mm", "Cerrojo, culata ergonómica", 2021, "dcam", "RIFLE CESKA CZ 600 ERGO CAL.223 REM.", "imagenes/CZ_600_Ergo_.223.webp", ""),
  mk(209, "CZ 600 American .223", "Ceska Zbrojovka", "rifle", "Rep. Checa", ".223 Rem", "5", "3100g", "1110mm", "Cerrojo bolt-action", 2023, "dcam", "RIFLE CESKA CZ 600 AMERICAN CSL. 223 REM", "imagenes/CZ_600_American_.223.webp?v=2", ""),
  mk(210, "CZ 600 American .243", "Ceska Zbrojovka", "rifle", "Rep. Checa", ".243 Winchester", "5", "3100g", "1030mm", "Cerrojo bolt-action", 2023, "dcam", "RIFLE CESKA CZ 600 AMERICAN, CAL. 243WIN", "imagenes/CZ_600_American_.243.webp?v=2", ""),
  mk(211, "Armsan Phenoma", "Armsan", "escopeta", "Turquía", "12 GA", "5+1", "3.1 kg", "1230mm", "Semi-auto", 2015, "dcam", "ESCOPETA CAL. 12 ARMSAN PHENOMA A.S.N.", "imagenes/Armsan_Phenoma.webp", ""),
  mk(212, "Armsan A612", "Armsan", "escopeta", "Turquía", "12 GA", "5+1", "3.0 kg", "1230mm", "Semi-auto, sistema de gas", 2015, "dcam", "ESCOPETA CAL. 12 ARMSAN P612 A.C.", "imagenes/Armsan_A612.webp?v=2", ""),
  mk(213, "Armsan A620", "Armsan", "escopeta", "Turquía", "20 GA", "5+1", "2.8 kg", "1230mm", "Semi-auto, sistema de gas", 2015, "dcam", "ESCO.SEMI.CAL.20 ARMSAN A620.CA.71MM", "imagenes/Armsan_A620.webp?v=2", ""),
  mk(214, "Armsan A616", "Armsan", "escopeta", "Turquía", "16 GA", "5+1", "2.9 kg", "1230mm", "Semi-auto, sistema de gas", 2018, "dcam", "ESCOPETA CAL. 16 ARMSAN P616 A.C.", "imagenes/Armsan_A616.webp", ""),
  mk(215, "Armsan A636", "Armsan", "escopeta", "Turquía", ".410 Bore", "5+1", "2.7 kg", "1180mm", "Semi-auto, sistema de gas", 2018, "dcam", "ESCO.SEM.A.U. CAL. ARM.A636 CAL. 410 A.C", "imagenes/Armsan_A636.webp", ""),
  mk(216, "Trejo 2GT", "Trejo", "pistola", "México", ".22 LR", "11", "800g", "190mm", "Semi-auto, acción simple", 2017, "dcam", "PISTOLA CAL. 22\" L.R. TREJO MOD. 2GT", "imagenes/Trejo_2GT.webp", ""),
  mk(217, "CZ P-07 Kadet", "Ceska Zbrojovka", "pistola", "Rep. Checa", ".22 LR", "10+1", "560g", "191mm", "Semi-auto, blowback, SA/DA", 2017, "dcam", "PIST.CAL .22 LR CESKA CZ P-07 KADET.", "imagenes/CZ_P-07_Kadet.webp", ""),

  // ── VARIANTES separadas en la revisión del 13-sep-2026 ───────────────────
  // Regla: una ficha = modelo + calibre + variante representativa fija. Cuando
  // la variante de una ficha desaparece del inventario y queda otra, la ficha
  // original queda agotada y la que queda entra aquí con su propio historial.
  mk(218, "Beretta 80X Cheetah Bronce", "Beretta", "pistola", "Italia", ".380 ACP", "13+1", "780g", "182mm", "Semi-auto, DA/SA", 2023, "dcam", "PISTOLA CAL .380 BERETTA 80X BRONCE", "imagenes/013_Beretta_80x_Cheetah.webp?v=3", ""),
  mk(220, "System Defence C9 Compact", "System Defence", "pistola", "Israel", "9mm Parabellum", "15+1", "780g", "188mm", "Semi-auto, striker-fired", 2020, "ejercito", "PISTOLA CAL 9mm SYSTEM DEFENCE C102mm", "imagenes/System_Defence_C9_Compact.webp", ""),
  mk(221, "CZ BREN 2 (fusil automático)", "Ceska Zbrojovka", "carabina", "Rep. Checa", "5.56x45mm", "30", "2990g", "577–807mm", "Selectivo (semi/auto), pistón corto", 2015, "ejercito", "FUSIL 5.56x45 mm CESKA CZ BREN2 C11", "imagenes/CZ_BREN_2_fusil_automatico.webp?v=2", ""),
  mk(222, "Winchester SX4 Field", "Winchester", "escopeta", "Italia", "12 GA", "4+1", "3200g", "1240mm", "Semi-auto, gas-operada", 2016, "dcam", "ESCOP SEMI WINCHESTER SX4 V C CAL12 LC71", "", ""),
  mk(223, "Beretta DT11 Black DLC Pro", "Beretta", "escopeta", "Italia", "12 GA", "2", "3900g", "1280mm", "Superpuesta competición", 2023, "dcam", "ESCOPETA SOB 12 BERETTA DT11 BLACKTRAP", "imagenes/Beretta_DT11_Black_DLC_Pro.webp", ""),
  mk(224, "Beretta 694 Pro 30\" TSK", "Beretta", "escopeta", "Italia", "12 GA", "2", "3.6 kg", "1200mm", "Sobrepuesta tipo sporting", 2019, "dcam", "ESCOPETA SP 12 BERETTA 694 SPO BE B-FAST", "imagenes/Beretta_694_Pro_30_TSK.webp", ""),
  mk(225, "Winchester SXP Camo", "Winchester", "escopeta", "Turquía", "12 GA", "4+1", "3.2 kg", "1232mm", "Acción de bomba (corredera)", 2009, "dcam", "ESC A BOM CAL12 WINCHESTER SXP CAMO 71CM", "imagenes/Winchester_SXP_Camo.webp", ""),
  mk(226, "Huglu Renova Camo", "Huglu", "escopeta", "Turquía", "12 GA", "4+1", "3.0 kg", "1230mm", "Semi-auto inercial", 2017, "dcam", "ESCOPETA SEMIAUT CAL12 HUGLU RENOV CAMO", "imagenes/Huglu_Renova_Camo.webp", ""),

  // ── ALTAS del issue #161 (decisiones de Saulo, 14-sep-2026) ──────────────
  // Specs con el fabricante; "" o año null = sin verificar (no se inventa).
  //  227-229 CZ: https://www.czfirearms.com/en-us/products/rimfire-rifles/cz-457-series/cz-457-mtr
  //    (…/cz-457-synthetic, …/cz-457-stainless). MTR y Synthetic tienen dos cañones en .22 LR y el
  //    PDF no dice cuál: peso y longitud van con el rango de las dos. Año: sin verificar.
  //  230 https://weatherby.com/vanguard-outfitter/ (.243, 24" = 22"+2" de freno, como el PDF). Año: sin verificar.
  //  231 https://www.benelli.it/en/arma/mr1 (cargador de 5; 3,700 g con cañón de 40.6 cm y culata
  //    pistol grip; «Scope mounting rail»). Longitud total y año: sin verificar.
  //  232 https://optimumarms.com.tr/opt-vm-g2-20-compact-desert-sand (20 GA 3", 13", 5+1/10+1, 3,4 kg).
  //    Longitud total, riel y año: sin verificar.
  mk(227, "CZ 457 Varmint MTR", "Ceska Zbrojovka", "rifle", "Rep. Checa", ".22 LR", "5", "3.5–3.7 kg", "859–976mm", "Cerrojo, cañón pesado Varmint Match", null, "dcam", "RIFLE 0.22\" L.R. CESKA CZ 457 VARMINTMTR", "imagenes/CZ_457_Varmint_MTR.webp", ""),
  mk(228, "CZ 457 Synthetic", "Ceska Zbrojovka", "rifle", "Rep. Checa", ".22 LR", "5", "2.3–2.5 kg", "865–977mm", "Cerrojo", null, "dcam", "RIFLE MARCA CESKA ZBROJOVKA MODELO CZ 457 SYNTHETIC CALIBRE 22 LR", "imagenes/CZ_457_Synthetic.webp?v=4", ""),
  mk(229, "CZ 457 Stainless", "Ceska Zbrojovka", "rifle", "Rep. Checa", ".22 LR", "5", "2.5 kg", "977mm", "Cerrojo, cañón de acero inoxidable", null, "dcam", "RIFLE CESKA Z. CZ 457 STAINLESS CAL. 22", "imagenes/CZ_457_Stainless.webp?v=4", ""),
  mk(230, "Weatherby Vanguard Outfitter .243", "Weatherby", "rifle", "EE.UU.", ".243 Winchester", "4+1", "3.1 kg", "1067mm", "Cerrojo bolt-action, freno de boca", null, "dcam", "RIFLE 243WIN WEATHERBY VANGUARD OUTFITTE", "imagenes/Weatherby_Vanguard_Outfitter_.243.webp", ""),
  mk(231, "Benelli MR1 16\" culata fija", "Benelli", "carabina", "Italia", ".223 Rem", "5", "3.7 kg", "", "Semi-auto, pistón de gas (A.R.G.O.)", null, "dcam", "RIFLE BENELLI CAL. 223REM MR1 CAÑ. 16\"", "imagenes/Benelli_MR1_16_culata_fija.webp?v=2", ""),
  mk(232, "Optimum Arms OPT VM G2 cal. 20", "Optimum Arms", "escopeta", "Turquía", "20 GA", "5+1", "3.4 kg", "", "Semi-auto, operada por gas", null, "ejercito", "ESCP.OPTIMUMARMS.OPTVMG2.CAL.20,13\"ND", "imagenes/Optimum_Arms_OPT_VM_G2_cal._20.webp?v=2", ""),

  // ── ALTAS del issue #180, existencias clase B (decisiones de Saulo, 14-sep-2026) ──────
  // Jerarquía de fuentes que fijó Saulo: 1) fabricante, 2) Wikipedia, 3) SEDENA (descripción del PDF).
  // "" o año null = ninguna de las tres lo publica. Dos cañones sin que el PDF diga cuál = rango.
  //  233 https://www.czfirearms.com/en-us/products/pistols/cz-p-09-nocturne-series/cz-p-09-f-nocturne
  //    (19 cart., 830 g, 208 mm, cañón 115 mm como el PDF); año: nota de CZ del 15-ago-2024
  //    (…/news/cz-presents-the-new-cz-p-09-nocturne-series). Sin riel superior: corredera para
  //    mira réflex (RMS / Holosun K); el riel MIL-STD-1913 va bajo el armazón.
  //  234 Winchester vende tres Xpert Thumbhole .22 LR y el PDF no dice cuál: Gray SR y Brown SR
  //    (winchesterguns.com/products/rifles/xpert/xpert-thumbhole-target-sr.html, 2.49 kg, 38¼")
  //    y la europea (winchester.eu/…/xpert/xpert-thumbhole.html, 3.00 kg, sin longitud). Peso en
  //    rango; longitud y riel solo los publica una de las tres: vacíos. País y año: sin publicar.
  //  235-243 CZ 457: https://www.czfirearms.com/products/rimfire-rifles/cz-457-series/cz-457-<línea>
  //    (lux, premium, varmint, varmint-synthetic, lrp-black, mdt, thumbhole, training-rifle-xii;
  //    AT-ONE en /es/productos/carabinas-de-fuego-anular/linea-cz-457/cz-457-at-one). País:
  //    Wikipedia (CZ 457, origin = Czech Republic). Cola de milano de 11 mm (manual CZ 457 05/2025)
  //    salvo LRP Black y MDT, que traen riel Picatinny de 25 MOA. Años: catálogos y noticias de CZ
  //    (Lux/Premium/Varmint 2019, Thumbhole 2020, AT-ONE global 2021, LRP Black y MDT 2022,
  //    Varmint Synthetic 2023); Training Rifle XII sin fecha publicada. Premium y Varmint suman su LH.
  mk(233, "CZ P-09 F Nocturne", "Ceska Zbrojovka", "pistola", "Rep. Checa", "9mm Parabellum", "19+1", "830g", "208mm", "Semi-auto, DA/SA Omega", 2024, "ejercito", "PISTOLA CESKA CZ P-09F NOC CAL. 9MM 115", "imagenes/CZ_P-09_F_Nocturne.webp?v=2", ""),
  mk(234, "Winchester Xpert Thumbhole .22", "Winchester", "rifle", "", ".22 LR", "10+1", "2.49–3.00 kg", "", "Cerrojo, culata thumbhole laminada", null, "dcam", "RIFLE CAL. 22\"LR WINCHESTER XPERT THUMBH", "imagenes/Winchester_Xpert_Thumbhole_.22.webp", ""),
  mk(235, "CZ 457 Lux", "Ceska Zbrojovka", "rifle", "Rep. Checa", ".22 LR", "5", "2.9 kg", "1088mm", "Cerrojo, miras abiertas", 2019, "dcam", "RIFLE CESKA Z. CZ 457 LUX CAL. 0.22 LR", "imagenes/CZ_457_Lux.webp?v=4", ""),
  mk(236, "CZ 457 Premium", "Ceska Zbrojovka", "rifle", "Rep. Checa", ".22 LR", "5", "3.2 kg", "1085mm", "Cerrojo, alza tangente", 2019, "dcam", "RIFLE CESKA Z.,CZ 457 PREMIUM, C. 22 LR", "imagenes/CZ_457_Premium.webp?v=4", ""),
  mk(237, "CZ 457 Varmint", "Ceska Zbrojovka", "rifle", "Rep. Checa", ".22 LR", "5", "3.3 kg", "981mm", "Cerrojo, cañón pesado", 2019, "dcam", "RIFLE CESKA Z. CZ 457 VARMINT CAL. 22 LR", "imagenes/CZ_457_Varmint.webp?v=4", ""),
  mk(238, "CZ 457 Varmint Synthetic", "Ceska Zbrojovka", "rifle", "Rep. Checa", ".22 LR", "5", "2.6–3.0 kg", "865–977mm", "Cerrojo, cañón pesado", 2023, "dcam", "RIFLE CESKA457 VARMINT SYNTET CAL. 22 LR", "imagenes/CZ_457_Varmint_Synthetic.webp", ""),
  mk(239, "CZ 457 LRP Black", "Ceska Zbrojovka", "rifle", "Rep. Checa", ".22 LR", "5", "3.9 kg", "1010mm", "Cerrojo, cañón pesado acanalado, recámara match", 2022, "dcam", "RIFLE CESKA Z. CZ 457 LRP BLACK CAL. 22", "imagenes/CZ_457_LRP_Black.webp?v=2", ""),
  mk(240, "CZ 457 MDT Chassis", "Ceska Zbrojovka", "rifle", "Rep. Checa", ".22 LR", "5", "3.4 kg", "1010mm", "Cerrojo, chasis de aluminio MDT", 2022, "dcam", "RIFLE CESKA Z. CZ 457 MDT CAL. 22 LR", "imagenes/CZ_457_MDT_Chassis.webp?v=2", ""),
  mk(241, "CZ 457 Thumbhole", "Ceska Zbrojovka", "rifle", "Rep. Checa", ".22 LR", "5", "3.2–3.6 kg", "885–997mm", "Cerrojo, cañón pesado, culata thumbhole", 2020, "dcam", "RIFLE .22 CESKA ZBRO M CZ 457 THUMBHOLE", "imagenes/CZ_457_Thumbhole.webp", ""),
  mk(242, "CZ 457 AT-ONE", "Ceska Zbrojovka", "rifle", "Rep. Checa", ".22 LR", "5", "3.5 kg", "935–982mm", "Cerrojo, cañón Varmint Match", 2021, "dcam", "RIFLE CESKA Z. CZ 457 AT-ONE CAL. 22 LR", "imagenes/CZ_457_AT-ONE.webp", ""),
  mk(243, "CZ 457 Training Rifle XII", "Ceska Zbrojovka", "rifle", "Rep. Checa", ".22 LR", "5", "3.1 kg", "1085mm", "Cerrojo, ánima de 12 estrías", null, "dcam", "RIFLE CESKA Z., CZ 457 TRAINING XII C.22", "imagenes/CZ_457_Training_Rifle_XII.webp?v=4", ""),

  // ── ALTAS del inventario DCAM 18-sep-2026 (modelos nuevos sin ficha previa) ──────────
  // Jerarquía de fuentes: 1) fabricante, 2) Wikipedia, 3) SEDENA (descripción del PDF).
  // Sin acceso a internet en el entorno: specs no publicadas por SEDENA quedan "" y año null.
  // Una ficha = modelo + calibre; las versiones de acabado/báscula suman existencias y el
  // precio sigue la versión representativa (báscula negra / primera del renglón).
  mk(244, "Breda EVO cal 12", "Breda", "escopeta", "Italia", "12 GA", "", "", "711mm", "Semi-auto un cañón", null, "dcam", "ESC.SEMI.MOD.EVO.CAL.12.71CM(28\")", "imagenes/Breda_EVO_cal_12.webp", ""),
  mk(245, "Breda Astro cal 12", "Breda", "escopeta", "Italia", "12 GA", "", "", "711mm", "Semi-auto un cañón", null, "dcam", "ESC.SEMI.MOD.AST.CAL.12.CAÑ.71CM.28\"", "imagenes/Breda_Astro_cal_12.webp?v=2", ""),
  mk(246, "Breda B12iT4 cal 12", "Breda", "escopeta", "Italia", "12 GA", "", "", "711mm", "Semi-auto un cañón", null, "dcam", "ESC.SEM.MOD.B12iT4.CAL.12.71CM28\"", "imagenes/Breda_B12iT4_cal_12.webp?v=2", ""),
  mk(247, "Breda B12iS cal 12", "Breda", "escopeta", "Italia", "12 GA", "", "", "711mm", "Semi-auto un cañón", null, "dcam", "ESC.SEM.MOD.B12iS.CAL.12.71CM28\"", "imagenes/Breda_B12iS_cal_12.webp?v=2", ""),
  mk(248, "Breda Echo cal 12", "Breda", "escopeta", "Italia", "12 GA", "", "", "711mm", "Semi-auto un cañón", null, "dcam", "ESC.SEM.MOD.ECHO.CAL.12.71CM.28\"", "imagenes/Breda_Echo_cal_12.webp?v=2", ""),
  mk(249, "Breda Titano L cal 12", "Breda", "escopeta", "Italia", "12 GA", "", "", "711mm", "Semi-auto un cañón", null, "dcam", "ESC.SEM.MOD.TITANO L.71CM.28\"", "imagenes/Breda_Titano_L_cal_12.webp?v=2", ""),
  mk(250, "Breda Titano cal 12", "Breda", "escopeta", "Italia", "12 GA", "", "", "711mm", "Semi-auto un cañón", null, "dcam", "ESC.SEM.MOD.TITANO.CAL.12.71CM28\"", "imagenes/Breda_Titano_cal_12.webp?v=2", ""),
  mk(251, "Breda 930i Sporting cal 12", "Breda", "escopeta", "Italia", "12 GA", "", "", "711mm", "Semi-auto un cañón", null, "dcam", "ESC.SEM.MOD.930i.CAL.12.71CM.28\"", "imagenes/Breda_930i_Sporting_cal_12.webp?v=2", ""),
  mk(252, "Foldar Mobetta CCR", "Foldar Mobetta", "rifle", "", ".223 Wylde", "15/30", "", "", "Automático, cañón corto", 2024, "ejercito", "RIF.CAÑ.COR.CAL.223.W YLDE,.FOL.MOBETTA", "imagenes/Foldar_Mobetta_CCR.webp?v=2", ""),
  mk(253, "Reximex TRX9", "Reximex", "pistola", "", "9mm Parabellum", "15+1", "", "", "Semi-auto", null, "ejercito", "PISTOLA CAL. 9MM REXIMEX MOD. TRX9", "imagenes/Reximex_TRX9.webp", ""),
  mk(254, "Browning B5.25S Sporter", "Browning", "escopeta", "", "12 GA", "", "", "", "Sobrepuesta (acción quebrada)", null, "dcam", "ESC.S.2C,BROWNING.CAL.12.B5.25S.MAD.71CM", "imagenes/Browning_B5.25S_Sporter.webp?v=2", ""),
  mk(255, "Foldar Mobetta FLDR15F", "Foldar Mobetta", "rifle", "", ".223 Wylde", "15/30", "", "", "", null, "ejercito", "RIF.CAÑ.COR.CAL.5.56x45.MOD.FOL.MOFLDR1F", "imagenes/Foldar_Mobetta_FLDR15F.webp?v=2", ""),
  mk(256, "CZ 457 Jaguar XII", "Ceska Zbrojovka", "rifle", "Rep. Checa", ".22 LR", "10", "", "", "", null, "dcam", "RIFLE CESKA Z. CZ 457 JAGUAR XII CAL. 22", "imagenes/CZ_457_Jaguar_XII.webp?v=2", ""),
  mk(257, "Franchi Horizon .243", "Franchi", "rifle", "Italia", ".243 Winchester", "4+1", "", "", "", null, "dcam", "RIFLE 0.243\"WIN FRANCHI HORIZON CAÑ. 22", "imagenes/Franchi_Horizon_.243.webp?v=2", ""),
  mk(258, "Franchi Horizon .270", "Franchi", "rifle", "Italia", ".270 Winchester", "3+1", "", "", "", null, "dcam", "RIFLE CERROJO CAL.270 WIN FRANCHI HORIZ", "imagenes/Franchi_Horizon_.270.webp?v=2", ""),
  mk(259, "Caesar Guerini Summit Black Ascent", "Caesar Guerini", "escopeta", "Italia", "12 GA", "2", "", "", "", null, "dcam", "ESCOPETA CAESAR GUERINI 12 GA SUMMIT BLA", "imagenes/Caesar_Guerini_Summit_Black_Ascent.webp?v=2", ""),
  mk(260, "Caesar Guerini Invictus I Ascent Sporting", "Caesar Guerini", "escopeta", "Italia", "12 GA", "2", "", "", "", null, "dcam", "ESCOPETA CAESAR GUERINI 12GA INVICTUS I", "imagenes/Caesar_Guerini_Invictus_I_Ascent_Sporting.webp?v=2", ""),
  mk(261, "Caesar Guerini Invictus III Ascent Sporting", "Caesar Guerini", "escopeta", "Italia", "12 GA", "2", "", "", "", null, "dcam", "ESCOPETA CAESAR GUERINI 12GA INVICTUSIII", "imagenes/Caesar_Guerini_Invictus_III_Ascent_Sporting.webp?v=2", ""),
  // 01-oct-2026 (#356): alta DCAM. Capacidad, peso y longitud = las del mismo modelo ya
  // catalogado (54); año sin verificar. Las 262 y 263 de ese día eran la 179 y la 52
  // con otro nombre en el PDF: se fundieron en ellas (ligas-armas.json).
  mk(264, "Mendoza RM22-3000 Squad", "Mendoza", "rifle", "México", ".22 LR", "17", "2850g", "1020mm", "Semi-auto", null, "dcam", "MODELO RM22-3000 SQUAD", "imagenes/Mendoza_RM22-3000_Squad.webp?v=2", ""),
  mk(265, "Tippmann M4-22 Elite-L FDE", "Tippmann", "rifle", "EE.UU.", ".22 LR", "25", "2800g", "850mm", "Semi-auto, réplica AR-15", null, "ejercito", "RIF.CAL.22 LR.TIPPM. ARMS, MO.M4-22,ELI", "imagenes/Tippmann_M4-22_Elite-L_FDE.webp?v=2", ""),
  mk(266, "Tippmann M4-22 WMR Magnum Elite", "Tippmann", "rifle", "EE.UU.", ".22 WMR", "15", "", "", "Semi-auto, réplica AR-15", null, "ejercito", "RIF.CAL.22 WMR.TIPP.ARMS, M4-22WMR MAGNU", "imagenes/Tippmann_M4-22_WMR_Magnum_Elite.webp?v=2", ""),
  mk(267, "Tippmann M4-22 LTE Accents Wolf Grey", "Tippmann", "rifle", "EE.UU.", ".22 LR", "25", "2800g", "850mm", "Semi-auto, réplica AR-15", null, "ejercito", "RIF.CAL.22 LR MAR.TIP.ARMS,M4-22VER.LTEA", "imagenes/Tippmann_M4-22_LTE_Accents_Wolf_Grey.webp?v=2", ""),
  mk(268, "Mendoza RM22-3000 Nogal", "Mendoza", "rifle", "México", ".22 LR", "17", "2850g", "1020mm", "Semi-auto", null, "dcam", "MODELO RM22-3000 NOGAL", "imagenes/Mendoza_RM22-3000_Nogal.webp?v=2", ""),
  mk(269, "Browning Maxus Black Gold", "Browning", "escopeta", "Bélgica/EE.UU.", "12 GA", "4+1", "3200g", "1270mm", "Semi-auto, gas-operada", null, "dcam", "ESCOP.SEMI.BROWNING.MAXUS.B.G.CAL12.LC71", "imagenes/Browning_Maxus_Black_Gold.webp?v=2", ""),
  mk(270, "Browning Maxus Camo", "Browning", "escopeta", "Bélgica/EE.UU.", "12 GA", "4+1", "3200g", "1270mm", "Semi-auto, gas-operada", null, "dcam", "ESCOPETA BROWNING MAXUS CAMO2 28\"", "imagenes/Browning_Maxus_Camo.webp?v=2", ""),
  mk(271, "Winchester SX4 Silver Performance", "Winchester", "escopeta", "Italia", "12 GA", "4+1", "3200g", "1240mm", "Semi-auto, gas-operada", null, "dcam", "ESCOPETA 12 WINCHESTER SX4 SILVER", "imagenes/Winchester_SX4_Silver_Performance.webp?v=2", ""),
  mk(272, "Winchester SX4 Camo", "Winchester", "escopeta", "Italia", "12 GA", "4+1", "3200g", "1240mm", "Semi-auto, gas-operada", 2016, "dcam", "ESCOPETA 12 WINCHESTER SX4 CAMO", "imagenes/Winchester_SX4_Camo.webp?v=2", ""),
  mk(273, "Browning Maxus G2 Hunter", "Browning", "escopeta", "Bélgica/EE.UU.", "12 GA", "4+1", "3200g", "1270mm", "Semi-auto, gas-operada", null, "dcam", "ESCOPETA CAL.12 BROWNING MAXUS MAD REF28", "imagenes/Browning_Maxus_G2_Hunter.webp?v=2", ""),
  mk(274, "Browning Maxus G2 Sintética SC", "Browning", "escopeta", "Bélgica/EE.UU.", "12 GA", "4+1", "3200g", "1270mm", "Semi-auto, gas-operada", null, "dcam", "ESC.MOD.MAX.VER.SIN.SC.CAL.12.71CM", "imagenes/Browning_Maxus_G2_Sintetica_SC.webp?v=2", ""),
  mk(275, "Browning Maxus G2 Ultimate", "Browning", "escopeta", "Bélgica/EE.UU.", "12 GA", "4+1", "3200g", "1270mm", "Semi-auto, gas-operada", null, "dcam", "ESCOPETA 12 BROWNING MAXUS ULTIMATE G2", "imagenes/Browning_Maxus_G2_Ultimate.webp?v=2", ""),
  mk(276, "Taurus 970 Tracker", "Taurus", "revolver", "Brasil", ".22 LR", "7", "", "", "Revólver, cañón 6.5\"", null, "dcam", "REVL.F.A.TAURUS970T.,CÑ.6.5” CAL .22 LR", "", ""),
  mk(277, "Benelli Super Black Eagle II ComforTech", "Benelli", "escopeta", "Italia", "12 GA", "3+1", "3.3 kg", "1260 mm", "Semi-auto inercial", 2004, "dcam", "ESCOPETA 12 BENELLI SB EAG II COMFORTECH", "imagenes/Benelli_Super_Black_Eagle_II_ComforTech.webp?v=2", ""),
  mk(278, "Weatherby 307 .243", "Weatherby", "rifle", "EE.UU.", ".243 Winchester", "4+1", "", "", "Cerrojo, freno de boca", null, "dcam", "RIFLE CAL .243 WIN WEATHERBY MOD307", "", ""),
  mk(279, "Taurus TH380 Graphene", "Taurus", "pistola", "Brasil", ".380 ACP", "18", "", "", "Semi-auto, DA/SA", null, "dcam", "PIST. F.C.TAURUS TH380 GRAPHE,CAL.0.380", "", ""),
  mk(280, "Taurus GX4 Carry Graphene .380", "Taurus", "pistola", "Brasil", ".380 ACP", "15+1 estándar / 17+1 extendido", "593g", "166mm", "Semi-auto, striker-fired", null, "dcam", "PIST. DE F.C.TAURGX4 CARR.GRAP,CAL.380", "imagenes/Taurus_GX4_Carry_Graphene_.380.webp", ""),
  mk(281, "Breda Astro Camo cal 12", "Breda", "escopeta", "Italia", "12 GA", "", "", "711mm", "Semi-auto un cañón", 2017, "dcam", "ESC.SEMI.MOD.AST.CAMO.CAL.12.71CM.28\"", "", ""),
  mk(282, "Browning 825 Pro Sport", "Browning", "escopeta", "Bélgica/EE.UU.", "12 GA", "2", "", "", "Sobrepuesta (acción quebrada)", null, "dcam", "ESC.SBP.2C.CAL12.BROWNING.825.PRS.MAD.71", "", ""),
  mk(283, "Winchester Wildcat .22", "Winchester", "rifle", "", ".22 LR", "10", "", "", "Semi-auto", null, "dcam", "RIF.SEMI.,CAL.0.22\" L.R.,1CÑN,WINCHESTER", "", ""),
  mk(284, "Optimum Arms OPT N 212", "Optimum Arms", "escopeta", "Turquía", "12 GA", "2", "", "", "Sobrepuesta (acción quebrada)", null, "dcam", "ESCP.2C.OPTIMUM.ARMS.OPTN212.CAL12,28\"NT", "", ""),
  mk(285, "CZ P-09 C Nocturne", "Ceska Zbrojovka", "pistola", "Rep. Checa", "9mm Parabellum", "15+1", "", "", "Semi-auto, DA/SA", null, "ejercito", "PIS. 9mm CESK ZB. MOD. CZP-09 NOCTU 15 C", "", ""),
  mk(286, "Browning 1911-380 Black Label Medallion", "Browning", "pistola", "EE.UU.", ".380 ACP", "8+1", "", "", "Semi-auto, SA estilo 1911", null, "dcam", "PISTOLA 380\" BROWNING 1911-380 BLACK LAB", "", ""),
  mk(287, "Browning 1911-22 Black Label", "Browning", "pistola", "EE.UU.", ".22 LR", "10+1", "", "", "Semi-auto, SA estilo 1911", null, "dcam", "PIST.SEMIA.CAL. 0.22\"L.R.BROWNING1911-22", "", ""),
  mk(288, "Browning 1911-22 Black Label Medallion", "Browning", "pistola", "EE.UU.", ".22 LR", "10+1", "", "", "Semi-auto, SA estilo 1911", null, "dcam", "PIST.SEMIA.CAL. 0.22\"L.R.BROW 1911-22 ME", "", ""),
  // Alta 09-dic-2026 (Saulo): capacidad de la hermana 196; peso/longitud sin dato (cañón de 30").
  mk(289, "Franchi Affinity 3 Sporting", "Franchi", "escopeta", "Italia", "12 GA", "4+1", "", "", "Semi-auto, sistema inercial", null, "dcam", "ESCOPETA CAL.12 FRANCHI AFFINITY3 LIN/SP", "", ""),
  mk(290, "CZ P-10 F OR", "Ceska Zbrojovka", "pistola", "Rep. Checa", "9mm Parabellum", "19+1", "800g", "204mm", "Semi-auto, striker-fired full-size", null, "ejercito", "PISTOLA 9 mm CESKA CZ P-10 F VERS.OR.", "", ""),
  mk(291, "Browning Buck Mark Hunter", "Browning", "pistola", "EE.UU.", ".22 LR", "10+1", "", "", "Semi-auto, blow-back", null, "dcam", "PISTOLA 22\"L.R. BROWNING BUCKMARK HUNTER", "", ""),
  mk(292, "Browning Buck Mark Contour", "Browning", "pistola", "EE.UU.", ".22 LR", "10+1", "", "", "Semi-auto, blow-back", null, "dcam", "PISTOLA CAL.22 LR BROW BUCK. CONTOUR", "", ""),
  mk(293, "Browning Buck Mark Field Target", "Browning", "pistola", "EE.UU.", ".22 LR", "10+1", "", "", "Semi-auto, blow-back", null, "dcam", "PISTOLA 22\" L.R. BROWNING BUCK TARGET", "", ""),
  mk(294, "Ermox XF-Pro", "Ermox", "pistola", "", "9mm Parabellum", "15", "", "", "Semi-auto, Safe Action", null, "ejercito", "PIS.CAL.9X19MM, MAR.ERMOX,SERI.XF-PRO", "", ""),
];

// ──────────────────────────────────────────────────────────────
// Placeholder SVG por tipo (silueta táctica detallada)
// ──────────────────────────────────────────────────────────────
// Imagen de respaldo de un arma sin fotografía propia (62 de 192).
// Devuelve la SILUETA del tipo, el mismo asset que usa la polaroid de la ficha,
// así que el catálogo y el expediente hablan el mismo idioma.
//
// Antes construía aquí un SVG en `data:` URI —una cámara tachada con «Sin
// imagen disponible por el momento»— y arrastraba además cinco siluetas
// dibujadas a mano que ya nadie leía, muertas tras un `void SIL`. Saulo
// descartó esos SVG generados el 8-sep-2026; las siluetas de `imagenes/` las
// sustituyen. Un `data:` URI, además, viajaba entero dentro de cada registro.
//
// OJO: `armaSinFoto` (ui.jsx) y `fixArmaImg` (store.js) reconocen esta ruta
// para saber que un arma no tiene foto propia. Si cambias el nombre del
// archivo, cámbialo en los tres sitios.
window.armaPlaceholder = function (arma) {
  const TIPOS = ['pistola', 'revolver', 'rifle', 'escopeta', 'carabina'];
  const t = arma && TIPOS.indexOf(arma.tipo) >= 0 ? arma.tipo : 'pistola';
  return 'imagenes/silueta-' + t + '.webp';
};

// si un arma no tiene imagen, asigna su placeholder al cargar
window.DB.forEach(a => { if (!a.img) a.img = window.armaPlaceholder(a); });

// `riel`: trae de fábrica riel Picatinny/Weaver superior (integrado o base incluida),
// verificado con el fabricante el 14-sep-2026 (fuentes en el PR #164). Sin verificar =
// sin riel. Solo con riel salen las ópticas universales (MEPRO MOR, data-accesorios.js).
// Al dar de alta un arma, decide aquí su riel.
const ARMAS_CON_RIEL = [50, 51, 52, 53, 54, 58, 69, 70, 71, 72, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83, 84,
  112, 113, 114, 128, 143, 150, 151, 162, 174, 179, 190, 191, 202, 203, 221,
  231, // MR1 16": PDF «riel Picatinny» + Benelli «Scope mounting rail», mismas fuentes que la 143 (#161)
  239, 240, // CZ 457 LRP Black y MDT Chassis: «Picatinny mounting rail with 25 MOA inclination» (czfirearms.com, #180)
  264, 268, 290]; // Mendoza RM22-3000 Squad (01-oct-2026): el PDF dice «riel Picatinny», igual que sus hermanos 50-54
window.DB.forEach(a => { a.riel = ARMAS_CON_RIEL.includes(a.id); });

// `fotoIlustrativa`: la foto es del modelo pero no del acabado que dice el registro
// (camuflaje, madera o color distintos). La ficha lo avisa bajo la foto. Es un sitio
// divulgativo, no una tienda: la comunidad irá afinando estas fotos (Saulo, 26-sep-2026).
// Va por id y no como campo del arma: D1 pisa window.DB al hidratar y el campo se perdería.
window.ARMAS_FOTO_ILUSTRATIVA = [31, 42, 51, 52, 53, 126, 179, 180, 181, 196, 197];

// Historia de cada arma (#531, dic-2026): vive en data-historias.js (AMX_HISTORIAS), no aquí.
// El campo `historia` de mk() queda vacío a propósito: si llevara el texto, viajaría en este
// archivo y otra vez en /api/state (D1) a cada visitante. La ficha pide solo la suya.
window.historiaParrafos = function (texto) {
  return String(texto || '').split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
};
// Historia de una ficha: el build la deja en historias/<id>.json. Promesa con
// { texto, fuentes } o null si no hay o no se pudo leer. Se pide una vez por arma.
const HISTORIAS_CACHE = {};
window.cargarHistoria = function (id) {
  if (!HISTORIAS_CACHE[id]) {
    HISTORIAS_CACHE[id] = fetch('historias/' + id + '.json')
      .then((r) => (r.ok ? r.json() : null))
      .then((h) => (h && typeof h.texto === 'string' ? h : null))
      .catch(() => null)
      .then((h) => { if (!h) delete HISTORIAS_CACHE[id]; return h; });
  }
  return HISTORIAS_CACHE[id];
};

// helper de búsqueda usado por screens / admin
window.findArma = function(id) {
  if (id == null) return null;
  const nid = Number(id);
  return window.DB.find(a => a.id === nid) || null;
};

// helper visual: nivel de precio → cadena de "$" (1-5)
window.starsCost = function(lvl) {
  const n = Math.max(1, Math.min(5, Number(lvl) || 1));
  return '$'.repeat(n) + '·'.repeat(5 - n);
};

// helper: bandera emoji o código corto de país
window.countryFlag = function(pais) {
  const map = {
    'México':'🇲🇽','Mexico':'🇲🇽',
    'Brasil':'🇧🇷','Brazil':'🇧🇷',
    'Argentina':'🇦🇷',
    'EE.UU.':'🇺🇸','EEUU':'🇺🇸','Estados Unidos':'🇺🇸','USA':'🇺🇸',
    'Italia':'🇮🇹','Italy':'🇮🇹',
    'Austria':'🇦🇹',
    'Alemania':'🇩🇪',
    'España':'🇪🇸','Spain':'🇪🇸',
    'Bélgica/EE.UU.':'🇧🇪','Bélgica':'🇧🇪',
    'Rep. Checa':'🇨🇿','República Checa':'🇨🇿','Czech Republic':'🇨🇿',
    'Israel':'🇮🇱',
    'Turquía':'🇹🇷','Turkey':'🇹🇷',
    'Croacia':'🇭🇷',
    'Suiza':'🇨🇭',
    'Rusia':'🇷🇺',
  };
  return map[pais] || '🏳️';
};

// helper: extrae el video ID de una URL de YouTube (o devuelve el ID tal cual)
// Soporta: youtube.com/watch?v=ID, youtu.be/ID, youtube.com/embed/ID, /shorts/ID
window.youtubeId = function(input) {
  if (!input || typeof input !== 'string') return '';
  const s = input.trim();
  if (!s) return '';
  // Si ya parece un ID (11 chars alfanuméricos + _-)
  if (/^[A-Za-z0-9_-]{11}$/.test(s)) return s;
  try {
    const m = s.match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:embed\/|watch\?v=|shorts\/|v\/))([A-Za-z0-9_-]{11})/);
    if (m) return m[1];
  } catch (e) {}
  return '';
};
