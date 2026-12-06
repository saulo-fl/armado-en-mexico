// Armado en México — Copyright (C) 2026 Saulo Flores León
// SPDX-License-Identifier: AGPL-3.0-or-later
// Software libre bajo AGPL-3.0. Sujeto además a los términos adicionales
// (§7 c, e) de TERMINOS-ADICIONALES.md, en la raíz del repositorio.

// GET /api/admin/resenas — todas las reseñas publicadas, para la pestaña RESEÑAS del panel
// (solo admin). Responde { lista, total, tope }: la última aprobada primero. Desde #529 las
// publicadas viven en la tabla `resenas` y no viajan en /api/state, así que el panel las pide
// aquí. No llevan correo: se retira al aprobar.
//
// SEGURIDAD: bajo /api/admin/* (Cloudflare Access) y con requireAdmin como defensa en
// profundidad, igual que /api/admin/moderar.
import { json, requireAdmin } from '../_lib.js';
import { listarTodas, RESENAS_MAX_ADMIN } from '../_resenas.js';

export async function onRequestGet({ request, env }) {
  const denied = await requireAdmin(request, env);
  if (denied) return denied;
  if (!env.DB) return json({ error: 'sin_backend' }, 503);
  try {
    const lista = await listarTodas(env.DB, RESENAS_MAX_ADMIN);
    return json({ lista, total: lista.length, tope: RESENAS_MAX_ADMIN }, 200, { 'Cache-Control': 'no-store' });
  } catch (e) {
    console.error('GET /api/admin/resenas:', e && e.message);
    return json({ error: 'sin_tabla' }, 503, { 'Cache-Control': 'no-store' });
  }
}
