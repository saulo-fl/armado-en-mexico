// Armado en México — Copyright (C) 2026 Saulo Flores León
// SPDX-License-Identifier: AGPL-3.0-or-later
// Software libre bajo AGPL-3.0. Sujeto además a los términos adicionales
// (§7 c, e) de TERMINOS-ADICIONALES.md, en la raíz del repositorio.

// Política de seguridad de contenido (CSP) — issue #533.
//
// La CSP le dice al navegador de dónde puede cargar cada cosa. Si alguien
// consiguiera colar un <script> de otro sitio o un `onerror=` en la página, el
// navegador se negaría a ejecutarlo.
//
// POR QUÉ SE CALCULA EN EL BUILD Y NO SE ESCRIBE A MANO EN `_headers`
// Las páginas llevan 6 <script> sin `src` (tema, ruteo, tutorial…). La CSP los
// autoriza por su huella (sha256 de su texto exacto). Esa huella cambia con
// cualquier byte: editar un comentario de esos scripts sin actualizarla dejaría
// la portada en blanco. Por eso `public/_headers` solo lleva un marcador y este
// módulo lo sustituye en `out/_headers` con las huellas de los HTML que de verdad
// se van a servir.
//
// TRAMPA DEL FIN DE LÍNEA: el navegador NO hashea los bytes del archivo. El
// parser de HTML convierte CRLF (y CR suelto) en LF antes de leer el script, y
// hashea eso. git saca los .html con CRLF en Windows y con LF en Cloudflare: sin
// normalizar, en HEFESTO todas las huellas salían mal y se bloqueaban los 6
// scripts de cada página (medido con el smoke el 30-nov-2026).
//
// EL NONCE ES PARA CLOUDFLARE, NO PARA NOSOTROS
// La zona tiene Bot Fight Mode, que inyecta en cada HTML un <script> inline
// propio (JavaScript Detections) cuyo texto cambia en cada petición: no hay
// huella posible. Cloudflare lee el nonce de la cabecera CSP y se lo pone a lo
// que inyecta (developers.cloudflare.com/cloudflare-challenges/challenge-types/
// javascript-detections/). Nuestros scripts NO lo usan: van por huella. El nonce
// es fijo por deploy, o sea público; solo autorizaría un <script> metido en el
// HTML que sirve Pages, y ese HTML sale del build, nunca de texto de visitantes
// (React escapa todo y lo que entra por innerHTML no se ejecuta nunca).

import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { createHash, randomBytes } from 'node:crypto';

export const MARCADOR = '__CSP__';
// Pages ignora las líneas de `_headers` de más de 2000 caracteres.
export const LARGO_MAX = 2000;

// Orígenes externos permitidos, con el motivo. Añadir uno aquí es la ÚNICA forma
// de que el sitio cargue algo nuevo de fuera: si no, el navegador lo bloquea y
// `npm run smoke` falla.
export const FUENTES = {
  script: [
    'https://challenges.cloudflare.com',      // Turnstile (turnstile.js lo pide al abrir el formulario)
    'https://static.cloudflareinsights.com',  // Web Analytics: el beacon que inyecta Cloudflare
  ],
  style: ['https://fonts.googleapis.com'],
  font: ['https://fonts.gstatic.com'],
  frame: [
    'https://www.youtube-nocookie.com',       // videos de las fichas (VideoLista y «Despiece»)
    'https://challenges.cloudflare.com',      // el iframe de Turnstile
  ],
  connect: ['https://cloudflareinsights.com'], // el beacon envía ahí sus métricas
};

/** Huella CSP del texto de un script tal como lo ve el navegador (fin de línea LF). */
export function huella(texto) {
  const comoLoLee = texto.replace(/\r\n?/g, '\n');
  return "'sha256-" + createHash('sha256').update(comoLoLee, 'utf8').digest('base64') + "'";
}

/**
 * Lee un HTML y devuelve lo que importa a la CSP: huellas de los <script> inline
 * ejecutables, orígenes de los <script src> externos y atributos `on…=`.
 * Los bloques de datos (`application/ld+json`) no se ejecutan y no cuentan.
 */
export function analizarHtml(html) {
  const huellas = [];
  const externos = [];
  for (const m of html.matchAll(/<script(\s[^>]*)?>([\s\S]*?)<\/script\b[^>]*>/gi)) {
    const attrs = m[1] || '';
    const src = /\ssrc\s*=\s*["']([^"']+)["']/i.exec(attrs);
    if (src) {
      if (/^https?:\/\//i.test(src[1])) externos.push(new URL(src[1]).origin);
      continue;
    }
    const tipo = (/\stype\s*=\s*["']([^"']+)["']/i.exec(attrs) || [])[1];
    if (tipo && !/^(text|application)\/(java|ecma)script$|^module$/i.test(tipo)) continue;
    huellas.push(huella(m[2]));
  }
  // Un manejador inline (onload=, onclick=) solo se permitiría con 'unsafe-inline',
  // que anularía la política entera. Se cortan de raíz en el build.
  const manejadores = [...html.matchAll(/<[a-z][^>]*\son[a-z]+\s*=/gi)].map((m) => m[0].slice(0, 80));
  return { huellas, externos, manejadores };
}

/** Arma la cabecera a partir de las huellas y el nonce. */
export function politica({ huellas, nonce }) {
  const d = [
    ["default-src", "'self'"],
    ['script-src', "'self'", ...huellas, `'nonce-${nonce}'`, ...FUENTES.script],
    // 'unsafe-inline' en estilos es inevitable: el prerender y React pintan
    // `style="…"` por toda la app. Un estilo no ejecuta código.
    ['style-src', "'self'", "'unsafe-inline'", ...FUENTES.style],
    ['font-src', "'self'", ...FUENTES.font],
    // Imágenes de cualquier https: las fotos pueden venir de D1 (panel) o de
    // fabricantes (cdn.shopify.com) y las miniaturas de YouTube de i.ytimg.com.
    // Una imagen no ejecuta código; restringirlas solo rompería fichas.
    ['img-src', "'self'", 'data:', 'blob:', 'https:'],
    ['connect-src', "'self'", ...FUENTES.connect],
    ['frame-src', ...FUENTES.frame],
    ["object-src", "'none'"],
    ["base-uri", "'self'"],
    ["form-action", "'self'"],
    ["frame-ancestors", "'self'"],
    ['upgrade-insecure-requests'],
  ];
  return d.map((x) => x.join(' ')).join('; ');
}

function htmlsDe(dir) {
  const salida = [];
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) salida.push(...htmlsDe(p));
    else if (f.endsWith('.html')) salida.push(p);
  }
  return salida;
}

/**
 * Recorre todos los HTML de `out`, valida y escribe la CSP en `out/_headers`.
 * Lanza si hay manejadores inline, scripts de un origen no permitido, falta el
 * marcador o la línea excede lo que Pages acepta. Devuelve un resumen.
 */
export function aplicarCsp(out, { nonce = randomBytes(16).toString('base64') } = {}) {
  const huellas = new Set();
  const problemas = [];
  const paginas = htmlsDe(out);
  for (const p of paginas) {
    const r = analizarHtml(readFileSync(p, 'utf8'));
    r.huellas.forEach((h) => huellas.add(h));
    for (const o of r.externos) {
      if (!FUENTES.script.includes(o)) problemas.push(`${p}: <script src> de ${o}, que no está en FUENTES.script`);
    }
    for (const m of r.manejadores) problemas.push(`${p}: manejador inline «${m}…» (usa addEventListener en un .js)`);
  }
  if (problemas.length) {
    throw new Error('csp: el HTML no cabe en la política:\n  ' + problemas.slice(0, 20).join('\n  ')
      + (problemas.length > 20 ? `\n  … y ${problemas.length - 20} más` : ''));
  }
  const rutaHeaders = join(out, '_headers');
  const headers = readFileSync(rutaHeaders, 'utf8');
  const veces = headers.split(MARCADOR).length - 1;
  if (veces !== 1) throw new Error(`csp: out/_headers debe llevar el marcador ${MARCADOR} exactamente una vez (lleva ${veces})`);
  const valor = politica({ huellas: [...huellas].sort(), nonce });
  const linea = headers.split(/\r?\n/).find((l) => l.includes(MARCADOR)).replace(MARCADOR, valor);
  if (linea.length > LARGO_MAX) {
    throw new Error(`csp: la línea mide ${linea.length} caracteres y Pages ignora las de más de ${LARGO_MAX}. `
      + 'Sobran scripts inline: pasa alguno a un .js.');
  }
  writeFileSync(rutaHeaders, headers.replace(MARCADOR, valor));
  return { paginas: paginas.length, huellas: huellas.size, largo: linea.length, valor };
}

/** Lee la CSP ya escrita en `out/_headers` (la usa el smoke para servir con ella). */
export function cspDeHeaders(texto) {
  const m = /^\s*Content-Security-Policy:\s*(.+?)\s*$/m.exec(texto);
  return m ? m[1] : null;
}
