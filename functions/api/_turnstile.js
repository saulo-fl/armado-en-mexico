// Armado en México — Copyright (C) 2026 Saulo Flores León
// SPDX-License-Identifier: AGPL-3.0-or-later
// Software libre bajo AGPL-3.0. Sujeto además a los términos adicionales
// (§7 c, e) de TERMINOS-ADICIONALES.md, en la raíz del repositorio.

// Verificación de Cloudflare Turnstile para los formularios públicos. Archivo con
// prefijo "_": no es ruta, solo se importa.
//
// Un solo widget («armado.mx · reportes») y una sola TURNSTILE_SECRET para todos
// los formularios; los distingue la ACCIÓN que el cliente pone al montar el widget
// (src/lib/turnstile.js). El servidor exige la acción de SU formulario, así que un
// token sacado en un formulario no sirve en otro.
export const SITEVERIFY = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
export const ACCIONES = Object.freeze({ reporte: 'reporte', resena: 'resena', denuncia: 'denuncia', foto: 'foto' });
// Clave secreta de prueba oficial de Cloudflare (siempre pasa). Responde con otro host y sin
// acción, así que con ella no se comprueban: solo existe en local.
export const CLAVE_PRUEBA_TURNSTILE = '1x0000000000000000000000000000000AA';
const TOKEN_MAX = 2048;

export function hostArmado(host) {
  return host === 'armado.mx' || host === 'www.armado.mx'
    || host === 'armado-en-mexico.pages.dev' || host.endsWith('.armado-en-mexico.pages.dev');
}

// Falla cerrado: sin secreto, sin token, con la red caída o con otra acción/host, no pasa.
export async function verificarTurnstile({ token, ip, secret, accion, fetchFn = fetch }) {
  if (!Object.values(ACCIONES).includes(accion)) throw new Error('verificarTurnstile: accion desconocida ' + accion);
  if (!secret) return { ok: false, error: 'captcha_no_configurado', status: 503 };
  if (typeof token !== 'string' || !token || token.length > TOKEN_MAX) {
    return { ok: false, error: 'captcha_invalido', status: 400 };
  }
  const form = new URLSearchParams({ secret, response: token });
  if (ip) form.set('remoteip', ip);
  let d;
  try {
    const res = await fetchFn(SITEVERIFY, {
      method: 'POST', body: form.toString(),
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    });
    d = await res.json();
  } catch {
    return { ok: false, error: 'captcha_no_disponible', status: 503 };
  }
  if (!d || d.success !== true) return { ok: false, error: 'captcha_invalido', status: 400 };
  if (secret !== CLAVE_PRUEBA_TURNSTILE
    && (d.action !== accion || typeof d.hostname !== 'string' || !hostArmado(d.hostname))) {
    return { ok: false, error: 'captcha_invalido', status: 400 };
  }
  return { ok: true };
}
