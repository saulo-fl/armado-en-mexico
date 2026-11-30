// Armado en México — Copyright (C) 2026 Saulo Flores León
// SPDX-License-Identifier: AGPL-3.0-or-later
// Software libre bajo AGPL-3.0. Sujeto además a los términos adicionales
// (§7 c, e) de TERMINOS-ADICIONALES.md, en la raíz del repositorio.

// POST /api/append/:domain — escritura PÚBLICA por "append".
// Sirve para: enviar una reseña a moderación (reviewsQueue), denunciar
// (reports) y registrar visita (visits). En reseñas y denuncias el servidor hace
// el read-modify-write con escritura condicional (writeDomainIf) y reintenta si
// otro envío se le adelantó: así dos envíos simultáneos no se pisan.
// Las visitas NO pasan por ahí desde nov-2026: son un upsert de un contador en
// `visitas_dia` (_visitas.js), sin leer ni reescribir ningún blob.
// Los reportes sin cuenta (`issues`) tampoco: van a su tabla `reportes_web` y se publican
// como issue de GitHub (_issues.js). Viven bajo /api/append/* para heredar la regla de
// rate limit de la zona, que es la única que permite el plan gratis.
import { json, APPEND_DOMAINS, MAX_BODY, normalizeReport, normalizeReview, actualizarDominio, mergeAppend } from '../_lib.js';
import { armaIdValido, registrarVisita } from '../_visitas.js';
import { recibirReporte } from '../_issues.js';

export async function onRequestPost(context) {
  const { request, env, params } = context;
  const domain = params.domain;
  if (domain === 'issues') return recibirReporte(context);
  if (!APPEND_DOMAINS.includes(domain)) return json({ error: 'dominio_invalido' }, 400);
  if (!env.DB) return json({ error: 'sin_backend' }, 503);

  const raw = await request.text();
  if (raw.length > MAX_BODY) return json({ error: 'payload_demasiado_grande' }, 413);
  let item;
  try { item = JSON.parse(raw); } catch { return json({ error: 'json_invalido' }, 400); }
  if (item == null || typeof item !== 'object') return json({ error: 'json_invalido' }, 400);
  if (domain === 'visits') {
    // La marca la pone el servidor: el `ts` que manda el cliente se ignora.
    const armaId = armaIdValido(item.armaId);
    if (armaId == null) return json({ error: 'arma_invalida' }, 400);
    const esperar = typeof context.waitUntil === 'function' ? (p) => context.waitUntil(p) : undefined;
    try {
      await registrarVisita(env.DB, armaId, { esperar });
    } catch {
      // p. ej. la tabla aún no existe en esta base: visible, no silencioso.
      return json({ error: 'visitas_no_disponible' }, 503);
    }
    return json({ ok: true, domain });
  }
  // Lo inválido responde 400 con su motivo ANTES de leer D1. (Hasta el 30-nov-2026 una
  // reseña inválida recibía 200 y mergeAppend la descartaba en silencio, reescribiendo
  // la fila igual.)
  const normalized = (domain === 'reports' ? normalizeReport : normalizeReview)(item);
  if (!normalized.ok) return json({ error: normalized.error }, 400);
  item = normalized.value;

  const res = await actualizarDominio(env.DB, domain, (actual) => mergeAppend(domain, actual, item));
  if (res === 'ok') return json({ ok: true, domain });
  // Contención sostenida: mejor un error visible que perder el envío en silencio.
  return json({ error: 'ocupado_reintenta' }, 503, { 'Retry-After': '1' });
}
