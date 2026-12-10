// Armado en México — Copyright (C) 2026 Saulo Flores León
// SPDX-License-Identifier: AGPL-3.0-or-later
// Software libre bajo AGPL-3.0. Sujeto además a los términos adicionales
// (§7 c, e) de TERMINOS-ADICIONALES.md, en la raíz del repositorio.

// GET /api/state — snapshot de los dominios de contenido editable.
// La app pública lo lee al arrancar (hydrate) y lo cachea en localStorage.
// Si D1 no está vinculada todavía, devuelve {} → la app opera con sus seeds.
//
// PRIVACIDAD: esta ruta NO exige autenticación, así que el snapshot público
// omite los dominios que contienen datos de terceros — 'rejected' guarda las
// reseñas rechazadas con el correo de quien escribió (y, desde antes del
// 13-sep-2026, propuestas de arma con submitterEmail), y devolverlo aquí
// publicaría esos correos en una URL abierta. 'reviewsQueue' y 'reports' están
// en la misma situación: llevan el correo del autor Y texto SIN MODERAR. Publicarlos aquí saltaría la cola
// entera — cualquiera podría leer lo que aún no ha aprobado nadie.
// El admin autenticado sí recibe el snapshot completo, que es lo que necesita
// para gestionar la cola desde cualquier navegador.
//
// RENDIMIENTO (nov-2026): el plan gratis de Workers corta una petición a los 10 ms de CPU, y
// esta ruta se pide en CADA carga de página. Antes parseaba y re-serializaba ~850 KB por petición
// (9.9 ms medidos con `npm run bench:api`) y pasaba del límite. Ahora:
//   1. El blob de visitas ya no viaja (vive en la tabla visitas_dia; ver _visitas.js).
//   2. El snapshot se arma PEGANDO el texto JSON de cada fila, sin parsear y re-serializar.
//   3. El snapshot público se guarda en la caché de Cloudflare (Cache API) hasta que algo cambie.
//      La clave lleva una VERSIÓN = huella de los `updated_at` de las filas públicas, así que
//      cualquier escritura (admin, moderación, resembrado de las 20:00) la invalida sola, sin
//      purgas. La versión misma se recuerda por centro de datos: 10 min mientras no cambie y
//      20 h justo después de ver una versión NUEVA (ver 7 abajo). El resto de peticiones no toca D1.
//   4. ETag = versión: el navegador que ya la tiene recibe un 304 sin cuerpo.
//   5. Al reconstruir (MISS), cada dominio sale de su PROPIA copia en caché, con clave por su
//      updated_at, y de D1 solo se leen los que cambiaron. Medido con `wrangler tail` el 6-nov:
//      un MISS que leía los ~360 KB de D1 gastaba 11-14 ms de CPU (HIT y 304: 1 ms). Así, una
//      reseña aprobada o el ranking diario solo leen su fila; `armas` (335 KB) se relee solo
//      cuando cambia el catálogo (resembrado de las 20:00 o el panel).
//   6. (30-nov-2026) La reconstrucción se arma en BYTES, no en texto. Antes cada pieza salía de
//      la caché como texto (decodificar ~480 KB) y el snapshot se volvía a codificar dos veces:
//      para responder y para guardarlo. `npm run bench:api` medía 12-13 ms al reconstruir tras un
//      cambio pequeño, sobre el límite; las tres conversiones eran ~6 ms. Ahora las piezas de la
//      caché se pegan tal cual, solo se codifica lo que llega de D1 (una vez) y la misma copia
//      sirve para la respuesta y para la caché. El cuerpo es idéntico byte a byte
//      (scripts/propiedades-state.test.mjs lo compara con armarSnapshot en cientos de casos).
//   7. (10-dic-2026, decisión de Saulo) Medido con `wrangler tail` (373 peticiones): 23 de las 24 que
//      pasaban de 10 ms de CPU eran /api/state tras una pausa > 60 s, o sea, pagando la re-consulta
//      de la versión. El catálogo cambia ~1 vez al día (máx. 5 a la semana), así que:
//        - sin cambios, cada centro de datos re-consulta D1 cada 10 min (VERSION_TTL_S);
//        - si al re-consultar la versión resulta NUEVA, la siguiente consulta es en 20 h
//          (VERSION_TRAS_CAMBIO_S). Costo aceptado: un cambio hecho dentro de esas 20 h tarda en
//          verse hasta que se cumplan. Para forzarlo, sube FORMATO (invalida todas las copias).
//      «Nueva» = distinta de la última que vio ESE centro de datos (clave __vista, 7 días).
//      La primera vez que un centro de datos ve el sitio no cuenta como cambio (10 min).
// El admin no pasa por la caché: recibe siempre lo último de D1 (no-store).
import { json, ALL_DOMAINS, requireAdmin } from './_lib.js';

// Lo que no viaja en ningún snapshot: el blob histórico de visitas (ahora es una tabla).
const FUERA_DEL_SNAPSHOT = ['visits'];
// Lo que solo ve el admin: datos de terceros y texto sin moderar (ver PRIVACIDAD arriba).
const SOLO_ADMIN = ['rejected', 'reviewsQueue', 'reports'];

export const DOMINIOS_SNAPSHOT_ADMIN = ALL_DOMAINS.filter((d) => !FUERA_DEL_SNAPSHOT.includes(d));
// Lo que puede ver cualquiera: contenido publicado + 'masVisitadas' (agregado sin identidad).
// Las reseñas aprobadas ya no van aquí: se piden por ficha a GET /api/resenas (#529).
export const DOMINIOS_SNAPSHOT_PUBLICO = DOMINIOS_SNAPSHOT_ADMIN.filter((d) => !SOLO_ADMIN.includes(d));

// Cambia este valor si cambia la FORMA del snapshot: invalida todas las copias guardadas.
const FORMATO = 'state-v4'; // v4 (6-dic-2026): sin el dominio `reviews`
const VERSION_TTL_S = 600;                  // sin cambios: re-consulta la versión cada 10 min
const VERSION_TRAS_CAMBIO_S = 20 * 3600;     // tras ver una versión nueva: la siguiente, en 20 h
const COPIA_TTL_S = 7 * 24 * 3600;  // red de seguridad; al cambiar la versión cambia la clave

const JSON_UTF8 = 'application/json; charset=utf-8';
const UTF8 = new TextEncoder();

export async function onRequestGet(context) {
  const { request, env } = context;
  if (!env.DB) return json({});
  // requireAdmin devuelve null si la petición está autorizada. Aquí no se usa
  // como puerta (esta ruta es pública): solo decide CUÁNTO se devuelve. Sin
  // token sale por el 401 sin tocar el JWKS, así que no cuesta nada.
  const esAdmin = !(await requireAdmin(request, env));
  try {
    if (esAdmin) {
      return new Response(await armarSnapshot(env.DB, DOMINIOS_SNAPSHOT_ADMIN), {
        headers: { 'Content-Type': JSON_UTF8, 'Cache-Control': 'no-store' },
      });
    }
    return await snapshotPublico(context);
  } catch (e) {
    // tabla inexistente / D1 no inicializada → snapshot vacío (modo seed), sin cachear
    return json({});
  }
}

async function snapshotPublico(context) {
  const { request, env } = context;
  const cache = cacheDisponible();
  // Guardar en caché no debe retrasar la respuesta: va a waitUntil (llamado como método,
  // para no perder su `this`). Sin waitUntil (pruebas), se espera aquí.
  const despues = (p) => (typeof context.waitUntil === 'function' ? context.waitUntil(p) : p);
  const origen = new URL(request.url).origin;

  // 1) Versión vigente (y el updated_at de cada fila): de la caché del centro de datos
  //    (≤ 60 s) o de D1.
  const claveVersion = new Request(`${origen}/api/state/__version?f=${FORMATO}`);
  let info = null;
  if (cache) {
    const r = await cache.match(claveVersion);
    if (r) { try { info = await r.json(); } catch { info = null; } }
  }
  if (!info || typeof info.v !== 'string' || !Array.isArray(info.filas)) {
    info = await leerVersion(env.DB);
    if (cache) {
      // ¿Es una versión nueva para este centro de datos? Entonces no se vuelve a preguntar en 20 h.
      const claveVista = new Request(`${origen}/api/state/__vista?f=${FORMATO}`);
      const vista = await cache.match(claveVista);
      const anterior = vista ? await vista.text() : null;
      const ttl = anterior && anterior !== info.v ? VERSION_TRAS_CAMBIO_S : VERSION_TTL_S;
      await despues(cache.put(claveVersion, new Response(JSON.stringify(info), {
        headers: { 'Cache-Control': `public, max-age=${ttl}` },
      })));
      if (anterior !== info.v) {
        await despues(cache.put(claveVista, new Response(info.v, {
          headers: { 'Cache-Control': `public, max-age=${COPIA_TTL_S}` },
        })));
      }
    }
  }
  const version = info.v;

  const cabeceras = {
    'Content-Type': JSON_UTF8,
    // no-cache = el navegador guarda la copia pero pregunta cada vez (y recibe 304 si no cambió).
    'Cache-Control': 'no-cache',
    'ETag': `"${version}"`,
  };

  // 2) El navegador ya tiene esta versión → 304 sin cuerpo.
  if (coincideEtag(request.headers.get('If-None-Match'), version)) {
    return new Response(null, { status: 304, headers: { ...cabeceras, 'X-Amx-Cache': 'NOT-MODIFIED' } });
  }

  // 3) Copia guardada de esta versión.
  const claveCopia = new Request(`${origen}/api/state/__snapshot?v=${version}`);
  if (cache) {
    const copia = await cache.match(claveCopia);
    if (copia) return new Response(copia.body, { headers: { ...cabeceras, 'X-Amx-Cache': 'HIT' } });
  }

  // 4) Sin copia: se arma por piezas (de D1 solo lo que cambió) y se guarda. Son bytes: la
  //    caché recibe su propia copia (memcpy, ~0.05 ms) para que nada comparta el búfer.
  const cuerpo = await armarPorPiezas(env.DB, info.filas, cache, origen, despues);
  if (cache) {
    await despues(cache.put(claveCopia, new Response(cuerpo.slice(), {
      headers: { 'Content-Type': JSON_UTF8, 'Cache-Control': `public, max-age=${COPIA_TTL_S}` },
    })));
  }
  return new Response(cuerpo, { headers: { ...cabeceras, 'X-Amx-Cache': 'MISS' } });
}

function cacheDisponible() {
  try { return (typeof caches !== 'undefined' && caches.default) || null; } catch { return null; }
}

// Huella de las filas públicas. NO vale MAX(updated_at): el resembrado escribe
// datetime('now') = '2026-11-06 20:00:00' y las Functions ISO = '2026-11-06T20:00:00.000Z';
// como texto, el espacio pierde siempre contra la 'T' del mismo día y MAX no cambiaría.
// Devuelve { v: huella, filas: [[domain, updated_at], ...] }.
export async function leerVersion(db) {
  const marcas = DOMINIOS_SNAPSHOT_PUBLICO.map(() => '?').join(',');
  const { results } = await db.prepare(
    `SELECT domain, updated_at FROM state WHERE domain IN (${marcas}) ORDER BY domain`
  ).bind(...DOMINIOS_SNAPSHOT_PUBLICO).all();
  const filas = (results || []).map((r) => [r.domain, String(r.updated_at)]);
  const huella = FORMATO + '|' + filas.map(([d, u]) => d + '=' + u).join('|');
  const bytes = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(huella)));
  return { v: Array.from(bytes.slice(0, 12), (b) => b.toString(16).padStart(2, '0')).join(''), filas };
}

// Reconstruye el snapshot público EN BYTES: cada dominio sale de su copia en caché (clave = su
// updated_at) o, si no está, de D1 — en UNA consulta con solo los que faltan — y se guarda.
// Devuelve un Uint8Array con el mismo contenido que armarSnapshot (UTF-8), en el orden de `filas`.
async function armarPorPiezas(db, filas, cache, origen, despues) {
  const piezas = new Map(); // domain -> Uint8Array
  const faltan = new Map(); // domain -> clave de su copia
  for (const [dominio, updatedAt] of filas) {
    const clave = new Request(
      `${origen}/api/state/__pieza/${dominio}?f=${FORMATO}&u=${encodeURIComponent(updatedAt)}`);
    const copia = cache ? await cache.match(clave) : null;
    if (copia) piezas.set(dominio, new Uint8Array(await copia.arrayBuffer()));
    else faltan.set(dominio, clave);
  }
  if (faltan.size) {
    const dominios = [...faltan.keys()];
    const { results } = await db.prepare(
      `SELECT domain, data FROM state WHERE domain IN (${dominios.map(() => '?').join(',')})`
    ).bind(...dominios).all();
    for (const row of results || []) {
      if (!faltan.has(row.domain) || !pareceJson(row.data)) continue;
      const bytes = UTF8.encode(row.data); // la única conversión texto→bytes de cada fila
      piezas.set(row.domain, bytes);
      if (cache) {
        await despues(cache.put(faltan.get(row.domain), new Response(bytes.slice(), {
          headers: { 'Content-Type': JSON_UTF8, 'Cache-Control': `public, max-age=${COPIA_TTL_S}` },
        })));
      }
    }
  }
  // `{"dominio":<pieza>,"otro":<pieza>}` — los separadores se codifican aparte (son bytes ASCII
  // salvo el nombre del dominio, que va por JSON.stringify como antes).
  const trozos = [];
  let total = 2;
  for (const [dominio] of filas) {
    if (!piezas.has(dominio)) continue;
    const cabeza = UTF8.encode((trozos.length ? ',' : '') + JSON.stringify(dominio) + ':');
    const pieza = piezas.get(dominio);
    trozos.push(cabeza, pieza);
    total += cabeza.length + pieza.length;
  }
  const cuerpo = new Uint8Array(total);
  let i = 0;
  cuerpo[i++] = 0x7B; // {
  for (const t of trozos) { cuerpo.set(t, i); i += t.length; }
  cuerpo[i] = 0x7D;   // }
  return cuerpo;
}

// Comprobación barata de que una fila es un objeto o array JSON, sin parsearla: el JSON.parse
// de los 335 KB de `armas` era buena parte de la CPU de un MISS. Las escrituras ya validan (el
// PUT del admin hace JSON.parse; las Functions y el resembrado escriben con JSON.stringify).
function pareceJson(texto) {
  if (typeof texto !== 'string' || texto.length < 2) return false;
  const a = texto.trimStart()[0];
  const z = texto.trimEnd().slice(-1);
  return (a === '{' && z === '}') || (a === '[' && z === ']');
}

// Cloudflare debilita el ETag al comprimir (W/"…"), y If-None-Match puede traer una lista.
function coincideEtag(cabecera, version) {
  if (!cabecera) return false;
  return cabecera.split(',').some((e) => e.trim().replace(/^W\//, '') === `"${version}"`);
}

// Pega el JSON de cada fila tal como está guardado: sin JSON.parse + JSON.stringify de todo.
// Lo usa el admin (sin caché). Una fila que no parezca JSON se omite en vez de romper el todo.
export async function armarSnapshot(db, dominios) {
  const marcas = dominios.map(() => '?').join(',');
  const { results } = await db.prepare(
    `SELECT domain, data FROM state WHERE domain IN (${marcas})`
  ).bind(...dominios).all();
  const partes = [];
  for (const row of results || []) {
    if (!dominios.includes(row.domain) || !pareceJson(row.data)) continue; // fila corrupta
    partes.push(JSON.stringify(row.domain) + ':' + row.data);
  }
  return '{' + partes.join(',') + '}';
}
