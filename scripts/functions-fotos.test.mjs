// Armado en México — Copyright (C) 2026 Saulo Flores León
// SPDX-License-Identifier: AGPL-3.0-or-later

// Pruebas de las fotos de la comunidad (#536): POST /api/append/fotos (functions/api/_fotos.js)
// y /api/admin/fotos. D1 sobre SQLite real (d1-sqlite.mjs), R2 y Turnstile de mentira.
// `node --test scripts/functions-fotos.test.mjs`
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { onRequestPost as append } from '../functions/api/append/[domain].js';
import { onRequestGet as adminGet, onRequestPost as adminPost } from '../functions/api/admin/fotos.js';
import {
  CABECERA, TOPE_PENDIENTES, FOTOS_POR_ENVIO, FOTO_MAX_BYTES, FOTO_MIN_BYTES, TICKET_VIGENCIA_MS, NOTA_MAX,
  normalizarMetaFoto, tipoPorBytes,
} from '../functions/api/_fotos.js';
import { FIRMA_MIN, FIRMA_MAX } from '../functions/api/_issues.js';
import { d1Sqlite } from './d1-sqlite.mjs';

const AHORA = Date.parse('2026-12-07T12:00:00.000Z');
const SECRETO = 'secreto-de-prueba';

// R2 de mentira con el contrato que usa el código: put() acepta el stream de la petición y
// devuelve el tamaño guardado; get() admite un rango y devuelve { body, arrayBuffer() }.
function r2Falso() {
  const objetos = new Map();
  return {
    objetos,
    async put(clave, valor, opciones) {
      const bytes = valor instanceof ReadableStream ? new Uint8Array(await new Response(valor).arrayBuffer()) : new Uint8Array(valor);
      objetos.set(clave, { bytes, opciones });
      return { key: clave, size: bytes.length };
    },
    async get(clave, opciones = {}) {
      const o = objetos.get(clave);
      if (!o) return null;
      const r = opciones.range;
      const bytes = r ? o.bytes.slice(r.offset, r.offset + r.length) : o.bytes;
      return { body: bytes, arrayBuffer: async () => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) };
    },
    async delete(clave) { objetos.delete(clave); },
  };
}

// Turnstile: cuenta las llamadas y responde con la acción que se le diga.
function turnstile(accion = 'foto') {
  const f = async () => { f.llamadas++; return Response.json({ success: true, action: accion, hostname: 'armado.mx' }); };
  f.llamadas = 0;
  return f;
}

const jpeg = (n = FOTO_MIN_BYTES + 1000) => { const b = new Uint8Array(n); b.set([0xff, 0xd8, 0xff, 0xe0]); return b; };
const png = (n = FOTO_MIN_BYTES + 1000) => { const b = new Uint8Array(n); b.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]); return b; };
const META = { armaId: 47, firma: 'Tirador MX', propia: true, licencia: true, turnstile: 'tok' };

function entorno() {
  return { DB: d1Sqlite(), FOTOS: r2Falso(), TURNSTILE_SECRET: SECRETO, ALLOW_INSECURE_ADMIN: '1' };
}

async function subir(env, meta, { cuerpo = jpeg(), tipo = 'image/jpeg', fetchFn = turnstile(), ahora = AHORA, cabecera, largo } = {}) {
  const headers = { 'Content-Type': tipo, 'Content-Length': String(largo !== undefined ? largo : cuerpo.length) };
  const valor = cabecera !== undefined ? cabecera : encodeURIComponent(JSON.stringify(meta));
  if (valor !== null) headers[CABECERA] = valor;
  const request = new Request('https://armado.mx/api/append/fotos', { method: 'POST', headers, body: cuerpo });
  const res = await append({ request, env, params: { domain: 'fotos' }, fetchFn, ahora });
  return { status: res.status, body: await res.json() };
}

const filas = (env) => env.DB.sqlite.prepare('SELECT * FROM fotos_comunidad ORDER BY id').all();
const admin = (env, metodo, { url = 'http://localhost/api/admin/fotos', body } = {}) => {
  const request = new Request(url, metodo === 'GET' ? {} : {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
  });
  return (metodo === 'GET' ? adminGet : adminPost)({ request, env, ahora: AHORA });
};

test('un envío completo: tres fotos de la misma arma con un solo captcha', async () => {
  const env = entorno();
  const ts = turnstile();
  const r1 = await subir(env, { ...META, email: 'a@b.mx', nota: 'acabado pavón' }, { fetchFn: ts });
  assert.equal(r1.status, 200, JSON.stringify(r1.body));
  assert.match(r1.body.folio, /^AMX-[A-Z0-9]{6}$/);
  assert.match(r1.body.ticket, /^[A-Za-z0-9]{24}$/);
  assert.equal(r1.body.restantes, FOTOS_POR_ENVIO - 1);
  const sigue = { armaId: 47, folio: r1.body.folio, ticket: r1.body.ticket };
  const r2 = await subir(env, sigue, { fetchFn: ts, cuerpo: png(), tipo: 'image/png' });
  const r3 = await subir(env, sigue, { fetchFn: ts });
  assert.deepEqual([r2.status, r3.status], [200, 200]);
  assert.equal(r2.body.ticket, undefined, 'el ticket solo se entrega una vez');
  assert.equal(ts.llamadas, 1, 'el captcha se paga una sola vez por envío');
  const r4 = await subir(env, sigue, { fetchFn: ts });
  assert.deepEqual([r4.status, r4.body.error], [409, 'envio_completo']);

  const fs = filas(env);
  assert.deepEqual(fs.map((f) => f.id), [1, 2, 3].map((n) => `${r1.body.folio}-${n}`));
  assert.ok(fs.every((f) => f.estado === 'pendiente' && f.arma_id === 47 && f.firma === 'Tirador MX' && f.email === 'a@b.mx'));
  assert.equal(fs[0].ticket.length, 64, 'en D1 va el hash, no el ticket');
  assert.notEqual(fs[0].ticket, r1.body.ticket);
  assert.equal(fs[1].tipo, 'image/png');
  assert.equal(env.FOTOS.objetos.size, 3);
  for (const f of fs) assert.ok(env.FOTOS.objetos.has(f.clave), 'cada fila apunta a su objeto de R2');
});

test('lo inválido se rechaza sin gastar el captcha y sin tocar D1 ni R2', async () => {
  const casos = [
    [{ cabecera: null }, 400, 'meta_invalida'],
    [{ cabecera: '%E0%A4%A' }, 400, 'meta_invalida'],
    [{ cabecera: 'x'.repeat(7000) }, 400, 'meta_invalida'],
    [{ meta: { ...META, armaId: 0 } }, 400, 'arma_invalida'],
    [{ meta: { ...META, propia: false } }, 400, 'falta_declaracion'],
    [{ meta: { ...META, licencia: 'true' } }, 400, 'falta_declaracion'],
    [{ meta: { ...META, firma: 'x' } }, 400, 'firma_invalida'],
    [{ meta: { ...META, firma: 'mira www.spam.mx' } }, 400, 'firma_invalida'],
    [{ meta: { ...META, email: 'sin-arroba' } }, 400, 'email_invalido'],
    [{ meta: { ...META, github: 'no válido' } }, 400, 'github_invalido'],
    [{ meta: { ...META, nota: 'x'.repeat(NOTA_MAX + 1) } }, 400, 'nota_invalida'],
    [{ tipo: 'text/plain' }, 415, 'tipo_no_admitido'],
    [{ tipo: 'image/gif', cuerpo: jpeg() }, 415, 'tipo_no_admitido'],
    [{ cuerpo: jpeg(FOTO_MIN_BYTES - 1) }, 400, 'foto_demasiado_chica'],
    [{ cuerpo: jpeg(FOTO_MAX_BYTES + 1) }, 413, 'foto_demasiado_grande'],
    [{ largo: 0 }, 411, 'falta_largo'],
    [{ largo: 'x' }, 411, 'falta_largo'],
  ];
  for (const [c, status, error] of casos) {
    const env = entorno();
    const ts = turnstile();
    const r = await subir(env, c.meta || META, { ...c, fetchFn: ts });
    assert.deepEqual([r.status, r.body.error], [status, error], JSON.stringify(c).slice(0, 80));
    assert.equal(ts.llamadas, 0, 'no gasta el captcha: ' + error);
    assert.equal(env.DB.consultas.length, 0, 'no toca D1: ' + error);
    assert.equal(env.FOTOS.objetos.size, 0);
  }
});

test('el tipo real se mira en los bytes guardados: lo que no cuadra se borra de R2', async () => {
  const casos = [
    [{ tipo: 'image/jpeg', cuerpo: png() }, 415, 'tipo_no_admitido'],
    [{ tipo: 'image/png', cuerpo: (() => { const b = new TextEncoder().encode('<svg xmlns="http://www.w3.org/2000/svg">'); const c = new Uint8Array(FOTO_MIN_BYTES + 10); c.set(b); return c; })() }, 415, 'tipo_no_admitido'],
  ];
  for (const [c, status, error] of casos) {
    const env = entorno();
    const r = await subir(env, META, c);
    assert.deepEqual([r.status, r.body.error], [status, error]);
    assert.equal(env.FOTOS.objetos.size, 0, 'el disfrazado no se queda en R2');
    assert.equal(filas(env).length, 0, 'ni en D1');
  }
  // Un R2 que guardó menos de lo declarado (cuerpo cortado): tampoco se queda.
  const env = entorno();
  const put = env.FOTOS.put;
  env.FOTOS.put = async (...a) => ({ ...(await put(...a)), size: 10 });
  const r = await subir(env, META);
  assert.deepEqual([r.status, r.body.error], [400, 'foto_incompleta']);
  assert.equal(env.FOTOS.objetos.size, 0);
});

test('el captcha de otro formulario no vale, y sin secreto falla cerrado', async () => {
  let env = entorno();
  let r = await subir(env, META, { fetchFn: turnstile('resena') });
  assert.deepEqual([r.status, r.body.error], [400, 'captcha_invalido']);
  assert.equal(env.FOTOS.objetos.size, 0);
  env = { ...entorno(), TURNSTILE_SECRET: undefined };
  r = await subir(env, META);
  assert.deepEqual([r.status, r.body.error], [503, 'captcha_no_configurado']);
  env = { ...entorno(), FOTOS: undefined };
  r = await subir(env, META);
  assert.deepEqual([r.status, r.body.error], [503, 'sin_backend']);
});

test('el ticket: equivocado, vencido o de otra arma no añade fotos', async () => {
  const env = entorno();
  const { body } = await subir(env, META);
  const sigue = { armaId: 47, folio: body.folio, ticket: body.ticket };
  let r = await subir(env, { ...sigue, ticket: 'A'.repeat(24) });
  assert.deepEqual([r.status, r.body.error], [403, 'ticket_invalido']);
  r = await subir(env, { ...sigue, folio: 'AMX-ZZZZZZ' });
  assert.deepEqual([r.status, r.body.error], [403, 'ticket_invalido']);
  r = await subir(env, sigue, { ahora: AHORA + TICKET_VIGENCIA_MS + 1 });
  assert.deepEqual([r.status, r.body.error], [403, 'ticket_invalido']);
  r = await subir(env, { ...sigue, armaId: 48 });
  assert.deepEqual([r.status, r.body.error], [400, 'arma_distinta']);
  r = await subir(env, { ...sigue, ticket: 'corto' });
  assert.deepEqual([r.status, r.body.error], [400, 'ticket_invalido']);
  r = await subir(env, sigue, { ahora: AHORA + TICKET_VIGENCIA_MS });
  assert.equal(r.status, 200, 'justo en el límite todavía vale');
  assert.equal(filas(env).length, 2);
  assert.equal(env.FOTOS.objetos.size, 2);
});

test('con la cola llena se rechaza la foto nueva y no se borra ninguna pendiente', async () => {
  const env = entorno();
  const ins = env.DB.sqlite.prepare(`INSERT INTO fotos_comunidad (id, folio, n, arma_id, firma, clave, tipo, bytes, estado, creado, actualizado)
    VALUES (?, ?, 1, 1, 'x', 'k', 'image/jpeg', 1, ?, 't', 't')`);
  for (let i = 0; i < TOPE_PENDIENTES; i++) ins.run(`AMX-P${String(i).padStart(5, '0')}-1`, `AMX-P${String(i).padStart(5, '0')}`, 'pendiente');
  let r = await subir(env, META);
  assert.deepEqual([r.status, r.body.error], [503, 'cola_llena']);
  assert.equal(env.FOTOS.objetos.size, 0);
  assert.equal(filas(env).length, TOPE_PENDIENTES);
  env.DB.sqlite.prepare("UPDATE fotos_comunidad SET estado = 'aprobada' WHERE id = 'AMX-P00000-1'").run();
  r = await subir(env, META);
  assert.equal(r.status, 200, 'al moderar una, vuelve a entrar');
});

test('si D1 falla después de subir a R2, la foto se borra de R2', async () => {
  const env = entorno();
  const real = env.DB.prepare;
  env.DB.prepare = (sql) => {
    if (/INSERT INTO fotos_comunidad/.test(sql)) throw new Error('D1 caída');
    return real(sql);
  };
  const r = await subir(env, META);
  assert.deepEqual([r.status, r.body.error], [503, 'fotos_no_disponible']);
  assert.equal(env.FOTOS.objetos.size, 0, 'no quedan fotos huérfanas en R2');
});

test('admin: sin sesión de Access no entra', async () => {
  const env = { ...entorno(), ALLOW_INSECURE_ADMIN: undefined, CF_ACCESS_TEAM_DOMAIN: 'x.cloudflareaccess.com', CF_ACCESS_AUD: 'aud' };
  for (const metodo of ['GET', 'POST']) {
    const res = await admin(env, metodo, { url: 'https://armado.mx/api/admin/fotos', body: { accion: 'aprobar', id: 'AMX-AAAAAA-1' } });
    assert.equal(res.status, 401, metodo);
  }
  assert.equal(env.DB.consultas.length, 0);
});

test('admin: lista, imagen, aprobar, rechazar y retirar', async () => {
  const env = entorno();
  const { body } = await subir(env, { ...META, email: 'a@b.mx' });
  const sigue = { armaId: 47, folio: body.folio, ticket: body.ticket };
  await subir(env, sigue);
  await subir(env, sigue);
  const [id1, id2, id3] = [1, 2, 3].map((n) => `${body.folio}-${n}`);

  let res = await admin(env, 'GET');
  let d = await res.json();
  assert.equal(d.fotos.length, 3);
  assert.equal(d.conteo.pendiente, 3);
  assert.ok(d.fotos.every((f) => !('ticket' in f) && !('clave' in f) && f.tiene_imagen === 1), 'ni ticket ni clave salen del servidor');
  assert.equal(d.fotos[0].email, 'a@b.mx', 'el correo solo se ve aquí');

  res = await admin(env, 'GET', { url: `http://localhost/api/admin/fotos?id=${id1}&imagen=1` });
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('Content-Type'), 'image/jpeg');
  assert.equal(res.headers.get('Cache-Control'), 'private, no-store');
  assert.equal(res.headers.get('Content-Security-Policy'), "default-src 'none'");
  assert.equal((await res.arrayBuffer()).byteLength, FOTO_MIN_BYTES + 1000);

  res = await admin(env, 'POST', { body: { accion: 'aprobar', id: id1 } });
  assert.equal((await res.json()).foto.estado, 'aprobada');
  res = await admin(env, 'POST', { body: { accion: 'aprobar', id: id1 } });
  assert.deepEqual([res.status, (await res.json()).error], [409, 'no_moderable'], 'no se decide dos veces');

  res = await admin(env, 'POST', { body: { accion: 'rechazar', id: id2 } });
  assert.deepEqual([res.status, (await res.json()).error], [400, 'motivo_invalido']);
  res = await admin(env, 'POST', { body: { accion: 'rechazar', id: id2, motivo: 'numero-de-serie' } });
  d = await res.json();
  assert.deepEqual([d.foto.estado, d.foto.motivo, d.foto.tiene_imagen], ['rechazada', 'numero-de-serie', 0]);
  res = await admin(env, 'GET', { url: `http://localhost/api/admin/fotos?id=${id2}&imagen=1` });
  assert.equal(res.status, 410, 'la rechazada ya no está en R2');

  res = await admin(env, 'POST', { body: { accion: 'retirar', id: id1, nota: 'lo pidió su autor' } });
  d = await res.json();
  assert.deepEqual([d.foto.estado, d.foto.motivo], ['retirada', 'lo pidió su autor']);
  res = await admin(env, 'POST', { body: { accion: 'retirar', id: id2 } });
  assert.equal(res.status, 409, 'una rechazada no se retira');
  assert.equal(env.FOTOS.objetos.size, 1, 'solo queda en R2 la pendiente');
  assert.ok(env.FOTOS.objetos.has(filas(env).find((f) => f.id === id3).clave));

  for (const [body, error] of [[{ accion: 'borrar', id: id3 }, 'accion_invalida'], [{ accion: 'aprobar', id: 'x' }, 'id_invalido']]) {
    res = await admin(env, 'POST', { body });
    assert.deepEqual([res.status, (await res.json()).error], [400, error]);
  }
  res = await admin(env, 'GET', { url: 'http://localhost/api/admin/fotos?estado=todas' });
  d = await res.json();
  assert.deepEqual(d.conteo, { pendiente: 1, rechazada: 1, retirada: 1 });
  assert.equal(d.fotos.length, 3);
});

test('tipoPorBytes reconoce JPEG, PNG y WebP y nada más', () => {
  const riff = new Uint8Array(16); riff.set([...'RIFF'].map((c) => c.charCodeAt(0))); riff.set([...'WEBP'].map((c) => c.charCodeAt(0)), 8);
  assert.equal(tipoPorBytes(jpeg(10)), 'image/jpeg');
  assert.equal(tipoPorBytes(png(10)), 'image/png');
  assert.equal(tipoPorBytes(riff), 'image/webp');
  assert.equal(tipoPorBytes(new TextEncoder().encode('<svg xmlns=')), null);
  assert.equal(tipoPorBytes(new TextEncoder().encode('GIF89a')), null);
  assert.equal(tipoPorBytes(new Uint8Array([0xff, 0xd8])), null);
});

// Propiedad: los bordes de firma y nota, contra un oráculo escrito aparte. Semilla impresa si falla.
function mulberry32(a) {
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
test('propiedad: largo de firma y nota en los bordes', () => {
  const semilla = Number(process.env.PROPIEDADES_SEMILLA) || 536;
  const azar = mulberry32(semilla);
  let validas = 0;
  for (let i = 0; i < 400; i++) {
    const lf = [FIRMA_MIN - 1, FIRMA_MIN, FIRMA_MAX, FIRMA_MAX + 1][Math.floor(azar() * 4)];
    const ln = [0, NOTA_MAX, NOTA_MAX + 1][Math.floor(azar() * 3)];
    const firma = 'a'.repeat(lf);
    const nota = 'b'.repeat(ln);
    const esperado = lf >= FIRMA_MIN && lf <= FIRMA_MAX && ln <= NOTA_MAX;
    const r = normalizarMetaFoto({ ...META, firma, nota });
    if (esperado) validas++;
    assert.equal(r.ok, esperado, `semilla ${semilla}, caso ${i}: firma ${lf}, nota ${ln} → ${JSON.stringify(r).slice(0, 60)}`);
  }
  assert.ok(validas > 60 && validas < 340, `generador desbalanceado (${validas} válidas de 400), semilla ${semilla}`);
});
