// Armado en México — Copyright (C) 2026 Saulo Flores León
// SPDX-License-Identifier: AGPL-3.0-or-later
// Software libre bajo AGPL-3.0. Sujeto además a los términos adicionales
// (§7 c, e) de TERMINOS-ADICIONALES.md, en la raíz del repositorio.

// GET /api/resenas?tipo=arma&id=47&n=5&antes=<cursor> — reseñas APROBADAS de una ficha (#529).
// Público y de solo lectura. Responde { up, down, total, lista, siguiente }: el conteo
// completo de la ficha y una página de la más reciente a la más antigua. `siguiente` es el
// cursor de la página que sigue, o null. La tabla no guarda correos (se quitan al aprobar).
// Caché de 60 s en el navegador: una reseña recién aprobada tarda a lo mucho un minuto.
import { json } from './_lib.js';
import { paginaResenas, leerCursor, RESENAS_POR_PAGINA, RESENAS_MAX_PAGINA } from './_resenas.js';

const TIPOS = ['arma', 'accesorio', 'municion', 'campo', 'curso'];

export async function onRequestGet({ request, env }) {
  const q = new URL(request.url).searchParams;
  const tipo = q.get('tipo');
  if (!TIPOS.includes(tipo)) return json({ error: 'tipo_invalido' }, 400);
  const id = q.get('id');
  if (!/^\d{1,9}$/.test(id || '')) return json({ error: 'entidad_invalida' }, 400);
  const antes = leerCursor(q.get('antes'));
  if (antes === undefined) return json({ error: 'cursor_invalido' }, 400);
  const pedido = parseInt(q.get('n'), 10);
  const n = Number.isFinite(pedido) ? Math.min(RESENAS_MAX_PAGINA, Math.max(1, pedido)) : RESENAS_POR_PAGINA;
  if (!env.DB) return json({ error: 'sin_backend' }, 503);
  try {
    const pagina = await paginaResenas(env.DB, { tipo, entidadId: Number(id), n, antes });
    return json(pagina, 200, { 'Cache-Control': 'public, max-age=60' });
  } catch (e) {
    console.error('GET /api/resenas:', e && e.message);
    return json({ error: 'sin_tabla' }, 503, { 'Cache-Control': 'no-store' });
  }
}
