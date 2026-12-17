// Armado en México — Copyright (C) 2026 Saulo Flores León
// SPDX-License-Identifier: AGPL-3.0-or-later
// Software libre bajo AGPL-3.0. Sujeto además a los términos adicionales
// (§7 c, e) de TERMINOS-ADICIONALES.md, en la raíz del repositorio.

// Fotos de arma y de accesorio aportadas por la comunidad (#536). Archivo con prefijo "_": no es ruta, solo
// se importa (lo usa POST /api/append/fotos). Plan: Documentos de Proyecto/
// 2026-12-06-fotos-comunidad-536-plan.md.
//
// Una petición = UNA foto. La imagen viaja como cuerpo crudo (image/jpeg|png|webp) y los
// campos en la cabecera X-Amx-Foto (JSON con encodeURIComponent). El cuerpo NO se lee en
// JavaScript: pasa en stream de la petición a R2, y luego se piden a R2 solo sus primeros
// bytes para comprobar el tipo real. Leer 5 MB en el handler costaba ~8.5 ms de CPU medidos en
// Node (el límite del plan gratis es 10 ms); el resto del handler cuesta ~1 ms.
//
// ARMA O ACCESORIO (dic-2026): los ids de accesorio (101-134, 201…) chocan con los de arma, así
// que cada foto dice su `entidad` ('arma' por defecto, o 'accesorio' con `accesorioId`) y D1 la
// guarda en la columna `entidad`. Esa columna se añadió después (scripts/sql/
// fotos-comunidad-entidad.sql): mientras no esté en remoto, las fotos de arma siguen entrando con
// el INSERT de siempre (sin nombrarla; su DEFAULT es 'arma') y las de accesorio reciben 503
// `fotos_accesorio_no_disponible`.
//
// Un envío admite hasta FOTOS_POR_ENVIO fotos de la misma pieza (misma entidad, mismo id). La primera paga el captcha
// (Turnstile, acción `foto`) y recibe un `ticket`; las siguientes lo presentan con su folio
// durante TICKET_VIGENCIA_MS. En D1 solo se guarda el hash del ticket.
//
// Orden: campos y tamaño declarado (gratis) → captcha o ticket → tope de cola → R2 → tipo real
// (primeros bytes) → D1. Si el tipo no cuadra o D1 falla, se borra lo subido: no quedan fotos
// huérfanas en R2.
//
// PRIVACIDAD: el bucket es privado; la foto solo se ve en el admin hasta que se aprueba y se
// integra al catálogo por el pipeline de fotos-producto. El correo se queda en D1. Los
// metadatos EXIF (ubicación GPS) los borra el navegador al recodificar la foto antes de subirla.
import { json } from './_lib.js';
import { armaIdValido } from './_visitas.js';
import { ACCIONES, verificarTurnstile } from './_turnstile.js';
import { FIRMA_MIN, FIRMA_MAX, nuevoFolio, limpiarTextoUsuario } from './_issues.js';

export const CABECERA = 'X-Amx-Foto';
export const TOPE_PENDIENTES = 200;     // con la cola llena se rechaza lo NUEVO; nada se borra
export const FOTOS_POR_ENVIO = 3;
export const FOTO_MAX_BYTES = 15 * 1024 * 1024;
export const FOTO_MIN_BYTES = 20 * 1024; // una foto de 2000 px no pesa menos que esto
export const TICKET_VIGENCIA_MS = 15 * 60_000;
export const NOTA_MAX = 300;
export const TIPOS = Object.freeze({ 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' });
export const FOLIO = /^AMX-[A-Z0-9]{6}$/;
export const ENTIDADES = Object.freeze(['arma', 'accesorio']);
// Ids de accesorio: tres cifras por familia (1xx cargadores, 2xx ópticas, 3xx culatas, 4xx
// refacciones…; src/data/data-accesorios.js). Se valida el RANGO y no la lista: el inventario de
// la DCAM da de alta accesorios sin que se toque este archivo. scripts/fotos-accesorios.test.mjs
// falla si algún id del catálogo se sale del rango.
export const ACC_ID_MIN = 100;
export const ACC_ID_MAX = 999;
const META_MAX = 6000;
const TICKET = /^[A-Za-z0-9]{24}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const GITHUB_USUARIO = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/;
const CONTROL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

const fallo = (error) => ({ ok: false, error });

// Id de accesorio válido o null. Number() y no parseInt() ('12abc' no es un id), y solo de un
// número o un texto: Number([113]) también da 113.
export function accesorioIdValido(v) {
  if ((typeof v !== 'number' && typeof v !== 'string') || v === '') return null;
  const n = Number(v);
  return Number.isInteger(n) && n >= ACC_ID_MIN && n <= ACC_ID_MAX ? n : null;
}

// { entidad, id } de la pieza, o un fallo. Sin `entidad` es arma (los clientes de antes). Cada
// entidad lleva SU campo de id y no el de la otra: un envío ambiguo no se adivina.
export function piezaDeMeta(meta) {
  const entidad = meta.entidad == null ? 'arma' : meta.entidad;
  if (!ENTIDADES.includes(entidad)) return fallo('entidad_invalida');
  if (entidad === 'arma') {
    if (meta.accesorioId != null) return fallo('entidad_invalida');
    const id = armaIdValido(meta.armaId);
    return id == null ? fallo('arma_invalida') : { ok: true, entidad, id };
  }
  if (meta.armaId != null) return fallo('entidad_invalida');
  const id = accesorioIdValido(meta.accesorioId);
  return id == null ? fallo('accesorio_invalido') : { ok: true, entidad, id };
}
const texto = (v) => (v == null ? '' : typeof v === 'string' ? v.replace(/\r\n?/g, '\n').replace(CONTROL, '').trim() : null);

// Los campos de la cabecera. Función pura: la prueban las propiedades de functions-fotos.
export function normalizarMetaFoto(meta) {
  if (!meta || typeof meta !== 'object' || Array.isArray(meta)) return fallo('meta_invalida');
  const p = piezaDeMeta(meta);
  if (!p.ok) return p;
  const pieza = { entidad: p.entidad, id: p.id };
  if (meta.folio != null || meta.ticket != null) {
    // Foto 2 o 3 de un envío: la firma y lo demás ya quedaron con la primera.
    if (typeof meta.folio !== 'string' || !FOLIO.test(meta.folio)) return fallo('folio_invalido');
    if (typeof meta.ticket !== 'string' || !TICKET.test(meta.ticket)) return fallo('ticket_invalido');
    return { ok: true, value: { ...pieza, folio: meta.folio, ticket: meta.ticket } };
  }
  if (meta.propia !== true || meta.licencia !== true) return fallo('falta_declaracion');
  const firma = (texto(meta.firma) || '').replace(/\s+/g, ' ');
  if (firma.length < FIRMA_MIN || firma.length > FIRMA_MAX || /https?:|www\.|[<>]/i.test(firma)) {
    return fallo('firma_invalida');
  }
  const github = (texto(meta.github) || '').replace(/^@/, '');
  if (github && !GITHUB_USUARIO.test(github)) return fallo('github_invalido');
  const email = texto(meta.email);
  if (email == null || (email && (email.length > 160 || !EMAIL.test(email)))) return fallo('email_invalido');
  const nota = texto(meta.nota);
  if (nota == null || nota.length > NOTA_MAX) return fallo('nota_invalida');
  return {
    ok: true,
    value: { ...pieza, firma, github: github || null, email: email || null, nota: nota ? limpiarTextoUsuario(nota) : null },
  };
}

// Tipo REAL por los primeros bytes. El Content-Type lo pone el cliente; esto no.
export function tipoPorBytes(b) {
  if (b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'image/jpeg';
  if (b.length >= 8 && [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a].every((x, i) => b[i] === x)) return 'image/png';
  const ascii = (i, s) => [...s].every((c, k) => b[i + k] === c.charCodeAt(0));
  if (b.length >= 12 && ascii(0, 'RIFF') && ascii(8, 'WEBP')) return 'image/webp';
  return null;
}

async function sha256(s) {
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return Array.from(new Uint8Array(h), (x) => x.toString(16).padStart(2, '0')).join('');
}

function aleatorio(n) {
  const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
  return Array.from(crypto.getRandomValues(new Uint8Array(n)), (x) => abc[x % abc.length]).join('');
}

function leerCabecera(request) {
  const crudo = request.headers.get(CABECERA);
  if (!crudo || crudo.length > META_MAX) return null;
  try { return JSON.parse(decodeURIComponent(crudo)); } catch { return null; }
}

// ── POST /api/append/fotos ───────────────────────────────────────────────────
export async function recibirFoto(context) {
  const { request, env } = context;
  const ahora = context.ahora || Date.now();
  if (!env.DB || !env.FOTOS) return json({ error: 'sin_backend' }, 503);

  const meta = leerCabecera(request);
  if (!meta) return json({ error: 'meta_invalida' }, 400);
  const n = normalizarMetaFoto(meta);
  if (!n.ok) return json({ error: n.error }, 400);
  const v = n.value;

  const tipo = (request.headers.get('Content-Type') || '').split(';')[0].trim().toLowerCase();
  if (!TIPOS[tipo]) return json({ error: 'tipo_no_admitido' }, 415);
  // R2 necesita saber el largo de un stream; Cloudflare corta el cuerpo que no lo cumple.
  const largo = Number(request.headers.get('Content-Length'));
  if (!request.body || !Number.isInteger(largo) || largo <= 0) return json({ error: 'falta_largo' }, 411);
  if (largo > FOTO_MAX_BYTES) return json({ error: 'foto_demasiado_grande' }, 413);
  if (largo < FOTO_MIN_BYTES) return json({ error: 'foto_demasiado_chica' }, 400);

  const db = env.DB;
  let folio, num, ticket = null, fila;
  if (v.folio) {
    let primera, cuantas;
    try {
      primera = await db.prepare('SELECT * FROM fotos_comunidad WHERE folio = ? AND n = 1').bind(v.folio).first();
      cuantas = primera
        ? await db.prepare('SELECT COUNT(*) AS c FROM fotos_comunidad WHERE folio = ?').bind(v.folio).first('c')
        : 0;
    } catch {
      return json({ error: 'fotos_no_disponible' }, 503);
    }
    if (!primera || !primera.ticket || primera.ticket !== await sha256(v.ticket)
      || ahora - Date.parse(primera.creado) > TICKET_VIGENCIA_MS) {
      return json({ error: 'ticket_invalido' }, 403);
    }
    // La 2.ª y la 3.ª foto son de la MISMA pieza: ni otra arma, ni el accesorio con el mismo
    // número que un arma (113 de arma ≠ 113 de accesorio). Sin columna `entidad`, todo es arma.
    if ((primera.entidad || 'arma') !== v.entidad || primera.arma_id !== v.id) {
      return json({ error: v.entidad === 'arma' && (primera.entidad || 'arma') === 'arma' ? 'arma_distinta' : 'pieza_distinta' }, 400);
    }
    if (cuantas >= FOTOS_POR_ENVIO) return json({ error: 'envio_completo' }, 409);
    folio = v.folio;
    num = cuantas + 1;
    fila = { firma: primera.firma, github: primera.github, email: primera.email, nota: primera.nota };
  } else {
    const cap = await verificarTurnstile({
      token: meta.turnstile, ip: request.headers.get('CF-Connecting-IP'), secret: env.TURNSTILE_SECRET,
      accion: ACCIONES.foto, fetchFn: context.fetchFn || fetch,
    });
    if (!cap.ok) return json({ error: cap.error }, cap.status);
    try {
      const cola = await db.prepare("SELECT COUNT(*) AS c FROM fotos_comunidad WHERE estado = 'pendiente'").first('c');
      if (cola >= TOPE_PENDIENTES) return json({ error: 'cola_llena' }, 503, { 'Retry-After': '3600' });
    } catch {
      return json({ error: 'fotos_no_disponible' }, 503);
    }
    folio = nuevoFolio();
    num = 1;
    ticket = aleatorio(24);
    fila = v;
  }

  // El sufijo aleatorio impide que un folio repetido pise la foto de otro envío en R2.
  const clave = `fotos/${folio}-${num}-${aleatorio(8)}.${TIPOS[tipo]}`;
  let guardado, cabeza;
  try {
    guardado = await env.FOTOS.put(clave, request.body, { httpMetadata: { contentType: tipo } });
    const trozo = await env.FOTOS.get(clave, { range: { offset: 0, length: 12 } });
    cabeza = trozo ? new Uint8Array(await trozo.arrayBuffer()) : new Uint8Array(0);
  } catch {
    await env.FOTOS.delete(clave).catch(() => {});
    return json({ error: 'fotos_no_disponible' }, 503);
  }
  const bytes = guardado && Number.isInteger(guardado.size) ? guardado.size : largo;
  if (tipoPorBytes(cabeza) !== tipo || bytes !== largo) {
    await env.FOTOS.delete(clave).catch(() => {});
    return bytes !== largo ? json({ error: 'foto_incompleta' }, 400) : json({ error: 'tipo_no_admitido' }, 415);
  }
  const marca = new Date(ahora).toISOString();
  // Arma: el INSERT de siempre, que no nombra `entidad` (vale con o sin la columna; su DEFAULT
  // es 'arma'). Accesorio: la nombra, y si la columna aún no existe en D1 es un 503 claro.
  const acc = v.entidad === 'accesorio';
  try {
    await db.prepare(`INSERT INTO fotos_comunidad
        (id, folio, n, arma_id, firma, github, email, nota, clave, tipo, bytes, ticket, estado, motivo, creado, actualizado${acc ? ', entidad' : ''})
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pendiente', NULL, ?, ?${acc ? ", 'accesorio'" : ''})`)
      .bind(`${folio}-${num}`, folio, num, v.id, fila.firma, fila.github, fila.email, fila.nota,
        clave, tipo, bytes, ticket ? await sha256(ticket) : null, marca, marca)
      .run();
  } catch (e) {
    await env.FOTOS.delete(clave).catch(() => {});
    if (acc && /no column named entidad|no such column:? *entidad/i.test(String(e && e.message))) {
      return json({ error: 'fotos_accesorio_no_disponible' }, 503);
    }
    // Dos fotos del mismo envío a la vez se llevan el mismo número: la segunda reintenta.
    if (/UNIQUE|PRIMARY KEY|constraint/i.test(String(e && e.message))) {
      return json({ error: 'ocupado_reintenta' }, 409, { 'Retry-After': '1' });
    }
    return json({ error: 'fotos_no_disponible' }, 503);
  }
  const respuesta = { ok: true, folio, n: num, restantes: FOTOS_POR_ENVIO - num };
  if (ticket) respuesta.ticket = ticket;
  return json(respuesta);
}
