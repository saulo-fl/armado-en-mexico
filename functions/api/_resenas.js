// Armado en México — Copyright (C) 2026 Saulo Flores León
// SPDX-License-Identifier: AGPL-3.0-or-later
// Software libre bajo AGPL-3.0. Sujeto además a los términos adicionales
// (§7 c, e) de TERMINOS-ADICIONALES.md, en la raíz del repositorio.

// Tabla `resenas`: una fila por reseña APROBADA (#529). Plan completo en
// «Documentos de Proyecto/2026-12-06-resenas-tabla-d1-plan.md».
//
// FASE 1 (este archivo hoy): la tabla es un ESPEJO del dominio `reviews`, que sigue
// siendo la fuente de verdad y lo que leen las fichas. moderar.js refleja cada
// aprobación y cada retiro; si la tabla falla (p. ej. aún no existe en D1 remoto),
// se registra y la moderación sigue. `sqlSincronizar` repara cualquier desfase y es
// la migración de las reseñas que ya existían.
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

// Refleja en la tabla. Nunca lanza: devuelve true si escribió, false si falló.
export async function reflejarAprobada(db, resena) {
  try {
    const f = aFila(resena);
    await db.prepare(INSERTAR).bind(...COLUMNAS.map((c) => f[c])).run();
    return true;
  } catch (e) {
    console.error('resenas: no se reflejó la aprobación de', resena && resena.id, '-', e && e.message);
    return false;
  }
}

export async function reflejarRetirada(db, id) {
  try {
    await db.prepare('DELETE FROM resenas WHERE id = ?').bind(id).run();
    return true;
  } catch (e) {
    console.error('resenas: no se reflejó el retiro de', id, '-', e && e.message);
    return false;
  }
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
