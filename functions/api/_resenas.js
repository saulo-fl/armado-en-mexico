// Armado en México — Copyright (C) 2026 Saulo Flores León
// SPDX-License-Identifier: AGPL-3.0-or-later
// Software libre bajo AGPL-3.0. Sujeto además a los términos adicionales
// (§7 c, e) de TERMINOS-ADICIONALES.md, en la raíz del repositorio.

// Tabla `resenas`: una fila por reseña APROBADA (#529). Plan completo en
// «Documentos de Proyecto/2026-12-06-resenas-tabla-d1-plan.md».
//
// Desde la fase 3 la tabla es la ÚNICA copia de las reseñas publicadas: las fichas la
// leen paginada (GET /api/resenas), el panel entera (GET /api/admin/resenas) y moderar.js
// es lo único que escribe en ella. El dominio `reviews` de `state` ya no existe: dejó de
// viajar en cada GET /api/state.
//
// Sin correo: la reseña llega aquí ya sin `email` ni `status` (los quita moderar).

const COLUMNAS = ['id', 'tipo', 'entidad_id', 'entidad_nombre', 'recomienda', 'texto', 'autor', 'enviada', 'aprobada'];

// Reseña publicada (la forma que usa el cliente) → fila de la tabla.
export function aFila(r) {
  return {
    id: String(r.id), tipo: String(r.tipo), entidad_id: Number(r.entidadId),
    entidad_nombre: String(r.entidadNombre || ''), recomienda: r.recomienda === true ? 1 : 0,
    texto: String(r.texto), autor: String(r.autor || ''),
    enviada: String(r.submittedAt || ''), aprobada: String(r.approvedAt || ''),
  };
}

// Fila → reseña publicada, con las mismas claves y el mismo orden que tenía el dominio `reviews`.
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

// ¿Ya está publicada? Lo usa moderar para dar por terminado un reintento.
export async function existeResena(db, id) {
  return !!(await db.prepare('SELECT 1 AS hay FROM resenas WHERE id = ?').bind(id).first());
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

// ── Lista completa para el panel ─────────────────────────────────────
// Todas las publicadas, la última aprobada primero. Con tope: el panel modera a mano y no
// necesita más; si algún día se acerca, toca paginar también aquí.
export const RESENAS_MAX_ADMIN = 2000;

export async function listarTodas(db, limite = RESENAS_MAX_ADMIN) {
  const { results } = await db.prepare(
    `SELECT ${COLUMNAS.join(', ')} FROM resenas ORDER BY aprobada DESC, id ASC LIMIT ?`
  ).bind(limite).all();
  return (results || []).map(deFila);
}
