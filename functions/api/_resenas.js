// Armado en México — Copyright (C) 2026 Saulo Flores León
// SPDX-License-Identifier: AGPL-3.0-or-later
// Software libre bajo AGPL-3.0. Sujeto además a los términos adicionales
// (§7 c, e) de TERMINOS-ADICIONALES.md, en la raíz del repositorio.

// Tabla `resenas`: una fila por reseña APROBADA (#529). Plan completo en
// «Documentos de Proyecto/2026-12-06-resenas-tabla-d1-plan.md».
//
// FASE 2 (hoy): la tabla es lo que leen las fichas (GET /api/resenas, paginado por
// cursor). moderar.js escribe en ella y, si falla, responde 503 sin dar la acción por
// hecha. El dominio `reviews` se sigue escribiendo hasta la fase 3, como respaldo del
// cliente si la API no responde. `sqlSincronizar` repara un desfase y fue la migración.
//
// Sin correo: la reseña llega aquí ya sin `email` ni `status` (los quita moderar).

const COLUMNAS = ['id', 'tipo', 'entidad_id', 'entidad_nombre', 'recomienda', 'texto', 'autor', 'enviada', 'aprobada'];

// Reseña publicada (forma del dominio `reviews`) → fila de la tabla.
export function aFila(r) {
  return {
    id: String(r.id), tipo: String(r.tipo), entidad_id: Number(r.entidadId),
    entidad_nombre: String(r.entidadNombre || ''), recomienda: r.recomienda === true ? 1 : 0,
    texto: String(r.texto), autor: String(r.autor || ''),
    enviada: String(r.submittedAt || ''), aprobada: String(r.approvedAt || ''),
  };
}

// Fila → reseña publicada, con las mismas claves y el mismo orden que el dominio.
export function deFila(f) {
  return {
    tipo: f.tipo, entidadId: Number(f.entidad_id), recomienda: f.recomienda === 1,
    texto: f.texto, autor: f.autor, entidadNombre: f.entidad_nombre,
    id: f.id, submittedAt: f.enviada, approvedAt: f.aprobada,
  };
}

const INSERTAR = `INSERT OR IGNORE INTO resenas (${COLUMNAS.join(', ')}) VALUES (${COLUMNAS.map(() => '?').join(', ')})`;

// Escritura en la tabla. Lanza si falla: el llamador decide (moderar responde 503).
// INSERT OR IGNORE: aprobar dos veces no duplica.
export async function guardarAprobada(db, resena) {
  const f = aFila(resena);
  await db.prepare(INSERTAR).bind(...COLUMNAS.map((c) => f[c])).run();
}

// Devuelve cuántas filas borró (0 si ya no estaba).
export async function borrarResena(db, id) {
  const res = await db.prepare('DELETE FROM resenas WHERE id = ?').bind(id).run();
  return Number((res && res.meta && res.meta.changes) || 0);
}

// ── Lectura paginada ───────────────────────────────────────────────────
// Por cursor y no por número de página: «antes» es la última reseña vista
// (`enviada|id`). Una reseña aprobada mientras se lee la página 1 no hace que la
// página 2 repita ni salte ninguna. Orden: más reciente primero; empate por id.
// El índice resenas_ficha (tipo, entidad_id, enviada DESC, id) sirve esta consulta tal cual.
export const RESENAS_POR_PAGINA = 5;
export const RESENAS_MAX_PAGINA = 20;

const CURSOR = /^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z)\|([^|]{1,100})$/;
export const cursorDe = (f) => f.enviada + '|' + f.id;
export function leerCursor(s) {
  if (s == null) return null;
  const m = String(s).length <= 140 ? CURSOR.exec(String(s)) : null;
  return m ? { enviada: m[1], id: m[2] } : undefined; // undefined = inválido
}

const SELECT = `SELECT ${COLUMNAS.join(', ')} FROM resenas WHERE tipo = ? AND entidad_id = ?`;

export async function paginaResenas(db, { tipo, entidadId, n = RESENAS_POR_PAGINA, antes = null }) {
  const conteo = await db.prepare(
    'SELECT COUNT(*) AS total, COALESCE(SUM(recomienda), 0) AS up FROM resenas WHERE tipo = ? AND entidad_id = ?'
  ).bind(tipo, entidadId).first();
  const pagina = antes
    ? db.prepare(SELECT + ' AND (enviada < ? OR (enviada = ? AND id > ?)) ORDER BY enviada DESC, id ASC LIMIT ?')
      .bind(tipo, entidadId, antes.enviada, antes.enviada, antes.id, n + 1)
    : db.prepare(SELECT + ' ORDER BY enviada DESC, id ASC LIMIT ?').bind(tipo, entidadId, n + 1);
  const { results } = await pagina.all();
  const filas = (results || []).slice(0, n);
  const total = Number((conteo && conteo.total) || 0);
  const up = Number((conteo && conteo.up) || 0);
  return {
    up, down: total - up, total,
    lista: filas.map(deFila),
    siguiente: (results || []).length > n ? cursorDe(filas[filas.length - 1]) : null,
  };
}

// ── Migración / reparación ─────────────────────────────────────────────
// SQL que deja la tabla idéntica a `publicadas` (el dominio `reviews`): borra las filas
// cuyo id ya no está y vuelve a escribir todas. Idempotente. Para D1 remoto se aplica con
// `wrangler d1 execute --remote --file=` (lo genera scripts/migrar-resenas.mjs).
// Los textos van como literales SQL: comilla simple doblada; nada más se escapa en SQLite.
const lit = (v) => (typeof v === 'number' ? String(v) : "'" + String(v).replace(/'/g, "''") + "'");

// Ids que el dominio trae más de una vez. Pasó en producción: el 29-oct-2026 una reseña
// se aprobó dos veces (antes de que moderar comprobara el id) y la ficha la contaba doble.
export function duplicados(publicadas) {
  const vistos = new Set();
  const repetidos = new Set();
  for (const r of publicadas || []) {
    if (vistos.has(r.id)) repetidos.add(r.id);
    vistos.add(r.id);
  }
  return [...repetidos];
}

export function sqlSincronizar(publicadas) {
  const vistos = new Set();
  const lista = [];
  for (const r of Array.isArray(publicadas) ? publicadas : []) {
    if (!r || !r.id) throw new Error('reseña sin id: no se puede sincronizar');
    if ('email' in r) throw new Error(`la reseña ${r.id} trae correo: no se publica`);
    // Un id repetido se guarda una sola vez: la primera copia, que es la que el dominio
    // muestra primero (el más reciente va delante).
    if (vistos.has(r.id)) continue;
    vistos.add(r.id);
    lista.push(r);
  }
  const ids = lista.map((r) => lit(String(r.id)));
  const lineas = [ids.length
    ? `DELETE FROM resenas WHERE id NOT IN (${ids.join(', ')});`
    : 'DELETE FROM resenas;'];
  for (const r of lista) {
    const f = aFila(r);
    lineas.push(`INSERT OR REPLACE INTO resenas (${COLUMNAS.join(', ')}) VALUES (${COLUMNAS.map((c) => lit(f[c])).join(', ')});`);
  }
  return lineas.join('\n') + '\n';
}
