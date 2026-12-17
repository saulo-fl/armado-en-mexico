// Armado en México — Copyright (C) 2026 Saulo Flores León
// SPDX-License-Identifier: AGPL-3.0-or-later
// Software libre bajo AGPL-3.0. Sujeto además a los términos adicionales
// (§7 c, e) de TERMINOS-ADICIONALES.md, en la raíz del repositorio.

// /api/admin/fotos — la pestaña FOTOS del admin: moderar las fotos de la comunidad (#536).
// Cada foto lleva `entidad` ('arma' | 'accesorio') y su id en `arma_id` (los ids de accesorio
// chocan con los de arma: sin `entidad`, el 113 sería ambiguo).
//   GET  ?estado=pendiente|aprobada|rechazada|retirada|todas → { fotos: [...], conteo: { estado: n } }
//        (cada foto con `entidad` y su id en `arma_id`)
//   GET  ?id=AMX-XXXXXX-1&imagen=1                         → la imagen, desde el R2 privado
//   POST { accion: 'aprobar', id }
//   POST { accion: 'rechazar', id, motivo }   motivo de MOTIVOS_RECHAZO; borra la foto de R2
//   POST { accion: 'retirar', id, nota? }     pendiente o aprobada que su autor pide quitar; borra de R2
// Las fotos llegan por POST /api/append/fotos (functions/api/_fotos.js). Aprobar no publica
// nada: la foto aprobada entra al catálogo por el pipeline de fotos-producto, en un PR.
//
// SEGURIDAD: bajo /api/admin/* (Cloudflare Access) y con requireAdmin en cada método. Aquí sí
// viaja el correo: es el único sitio donde se ve. El hash del ticket no sale nunca.
import { json, requireAdmin } from '../_lib.js';

export const ESTADOS = ['pendiente', 'aprobada', 'rechazada', 'retirada'];
export const MOTIVOS_RECHAZO = Object.freeze({
  'otro-modelo': 'Es otro modelo',
  'otro-acabado': 'Es otro acabado o variante',
  encuadre: 'No es de perfil, el cañón no va a la derecha o el arma sale cortada',
  calidad: 'Borrosa, oscura, con tinte o muy chica',
  fondo: 'Fondo con objetos, personas o manos',
  'numero-de-serie': 'Se ve el número de serie',
  'no-propia': 'No parece una foto propia (catálogo, tienda o marca de agua)',
  otro: 'Otro motivo',
});
const ID = /^AMX-[A-Z0-9]{6}-[1-9]$/;
const LIMITE = 300;
const COLUMNAS = 'id, folio, n, arma_id, firma, github, email, nota, tipo, bytes, estado, motivo, creado, actualizado, clave IS NOT NULL AS tiene_imagen';
const SIN_ENTIDAD = /no such column:? *entidad/i;

// SELECT de las columnas públicas con `entidad`. Si D1 aún no tiene la columna (la migración
// scripts/sql/fotos-comunidad-entidad.sql va aparte del deploy), repite sin ella: todas las
// fotos de antes son de arma.
async function seleccionar(db, resto, binds, metodo) {
  const correr = (cols) => db.prepare(`SELECT ${cols} FROM fotos_comunidad ${resto}`).bind(...binds)[metodo]();
  try {
    return await correr(COLUMNAS + ', entidad');
  } catch (e) {
    if (!SIN_ENTIDAD.test(String(e && e.message))) throw e;
    const r = await correr(COLUMNAS);
    const conEntidad = (f) => (f ? { ...f, entidad: 'arma' } : f);
    return metodo === 'all' ? { ...r, results: r.results.map(conEntidad) } : conEntidad(r);
  }
}

const leerFila = (db, id) => db.prepare('SELECT * FROM fotos_comunidad WHERE id = ?').bind(id).first();
const publica = (db, id) => seleccionar(db, 'WHERE id = ?', [id], 'first');

export async function onRequestGet({ request, env }) {
  const denied = await requireAdmin(request, env);
  if (denied) return denied;
  if (!env.DB || !env.FOTOS) return json({ error: 'sin_backend' }, 503);
  const q = new URL(request.url).searchParams;

  if (q.get('imagen') === '1') {
    const id = q.get('id') || '';
    if (!ID.test(id)) return json({ error: 'id_invalido' }, 400);
    const fila = await leerFila(env.DB, id);
    if (!fila) return json({ error: 'no_encontrado' }, 404);
    if (!fila.clave) return json({ error: 'imagen_borrada' }, 410);
    const obj = await env.FOTOS.get(fila.clave);
    if (!obj) return json({ error: 'imagen_borrada' }, 410);
    return new Response(obj.body, {
      headers: {
        'Content-Type': fila.tipo,
        'Cache-Control': 'private, no-store',
        'X-Content-Type-Options': 'nosniff',
        'Content-Security-Policy': "default-src 'none'",
      },
    });
  }

  const filtro = q.get('estado') || 'pendiente';
  let estados;
  if (filtro === 'todas') estados = ESTADOS;
  else if (ESTADOS.includes(filtro)) estados = [filtro];
  else return json({ error: 'estado_invalido' }, 400);
  try {
    const marcas = estados.map(() => '?').join(', ');
    const { results } = await seleccionar(env.DB,
      `WHERE estado IN (${marcas}) ORDER BY creado DESC, n LIMIT ${LIMITE}`, estados, 'all');
    const conteo = {};
    const { results: grupos } = await env.DB.prepare('SELECT estado, COUNT(*) AS c FROM fotos_comunidad GROUP BY estado').all();
    for (const g of grupos) conteo[g.estado] = g.c;
    return json({ fotos: results, conteo, motivos: MOTIVOS_RECHAZO });
  } catch {
    return json({ error: 'fotos_no_disponible' }, 503);
  }
}

export async function onRequestPost(context) {
  const { request, env } = context;
  const ahora = context.ahora || Date.now();
  const denied = await requireAdmin(request, env);
  if (denied) return denied;
  if (!env.DB || !env.FOTOS) return json({ error: 'sin_backend' }, 503);

  const raw = await request.text();
  if (raw.length > 4096) return json({ error: 'payload_demasiado_grande' }, 413);
  let body;
  try { body = JSON.parse(raw); } catch { return json({ error: 'json_invalido' }, 400); }
  if (body == null || typeof body !== 'object' || Array.isArray(body)) return json({ error: 'json_invalido' }, 400);
  const { accion, id } = body;
  if (!['aprobar', 'rechazar', 'retirar'].includes(accion)) return json({ error: 'accion_invalida' }, 400);
  if (typeof id !== 'string' || !ID.test(id)) return json({ error: 'id_invalido' }, 400);
  if (accion === 'rechazar' && !Object.prototype.hasOwnProperty.call(MOTIVOS_RECHAZO, body.motivo)) {
    return json({ error: 'motivo_invalido' }, 400);
  }

  const db = env.DB;
  const fila = await leerFila(db, id);
  if (!fila) return json({ error: 'no_encontrado' }, 404);
  const marca = new Date(ahora).toISOString();
  const desde = accion === 'retirar' ? ['pendiente', 'aprobada'] : ['pendiente'];
  const nuevo = { aprobar: 'aprobada', rechazar: 'rechazada', retirar: 'retirada' }[accion];
  const motivo = accion === 'rechazar' ? body.motivo
    : accion === 'retirar' && typeof body.nota === 'string' ? body.nota.replace(/\s+/g, ' ').trim().slice(0, 300) || null
      : null;

  // Escritura condicional: dos moderadores (o dos clics) no deciden dos veces la misma foto.
  const borrar = accion !== 'aprobar';
  const r = await db.prepare(`UPDATE fotos_comunidad SET estado = ?, motivo = ?, actualizado = ?${borrar ? ', clave = NULL' : ''}
      WHERE id = ? AND estado IN (${desde.map(() => '?').join(', ')})`)
    .bind(nuevo, motivo, marca, id, ...desde).run();
  if (!r.meta || r.meta.changes !== 1) return json({ error: 'no_moderable', estado: fila.estado }, 409);
  // La foto rechazada o retirada no se guarda: el bucket solo conserva lo que puede publicarse.
  if (borrar && fila.clave) await env.FOTOS.delete(fila.clave).catch(() => {});
  return json({ ok: true, foto: await publica(db, id) });
}
