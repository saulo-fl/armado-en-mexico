// Prueba de functions/api/append/[domain].js. Corre en `npm test`; vive en scripts/ para
// no viajar dentro de functions/, que es lo que despliega Pages.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { onRequestPost } from '../functions/api/append/[domain].js';
import { d1EnMemoria } from './d1-en-memoria.mjs';

const request = (body) => new Request('https://armado.mx/api/append/reports', {
  method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
});

// Turnstile simulado: siempre pasa con la acción de la denuncia (las propiedades prueban el resto).
const CAPTCHA_OK = {
  env: { TURNSTILE_SECRET: 'secreta' },
  fetchFn: async () => Response.json({ success: true, action: 'denuncia', hostname: 'armado.mx' }),
};

const REPORTE_VALIDO = {
  reviewId: 'r_47', tipo: 'arma', entidadId: 47, entidadNombre: 'Ruger LCP',
  reviewExcerpt: 'Una reseña pública breve', motivo: 'datos',
  detalle: 'La reseña contiene el teléfono de una tercera persona.',
  email: 'ana@example.com', extra: 'no debe persistir',
};

test('un reporte inválido devuelve 400 antes de leer o escribir D1', async () => {
  let calls = 0;
  const DB = { prepare() { calls++; throw new Error('D1 no debe tocarse'); } };
  const res = await onRequestPost({
    request: request({ tipo: 'arma', motivo: 'inventado', detalle: 'x'.repeat(30) }),
    env: { DB }, params: { domain: 'reports' },
  });
  assert.equal(res.status, 400);
  assert.equal(calls, 0);
});

test('un reporte válido escribe una sola versión saneada como pendiente', async () => {
  const writes = [];
  const DB = {
    prepare(sql) {
      return {
        bind(...args) {
          if (sql.startsWith('SELECT')) return { first: async () => null };
          writes.push(args);
          return { run: async () => ({ success: true, meta: { changes: 1 } }) };
        },
      };
    },
  };
  const res = await onRequestPost({
    request: request({ ...REPORTE_VALIDO, turnstile: 't' }), env: { DB, ...CAPTCHA_OK.env }, params: { domain: 'reports' },
    fetchFn: CAPTCHA_OK.fetchFn,
  });
  assert.equal(res.status, 200);
  assert.equal(writes.length, 1);
  const persisted = JSON.parse(writes[0][1]);
  assert.equal(persisted.length, 1);
  assert.equal(persisted[0].status, 'pending');
  assert.equal(persisted[0].extra, undefined);
  assert.equal(persisted[0].turnstile, undefined, 'el token no se guarda');
});

test('envíos simultáneos no se pisan: ninguno se pierde', async () => {
  const DB = d1EnMemoria();
  const N = 20;
  const res = await Promise.all(Array.from({ length: N }, (_, i) => onRequestPost({
    request: request({ ...REPORTE_VALIDO, turnstile: 't', detalle: `Denuncia número ${i} con detalle suficiente.` }),
    env: { DB, ...CAPTCHA_OK.env }, params: { domain: 'reports' }, fetchFn: CAPTCHA_OK.fetchFn,
  })));
  const ok = res.filter((r) => r.status === 200).length;
  const persistidos = JSON.parse(DB.filas.get('reports').data);
  // Lo que respondió 200 tiene que estar guardado; lo que no, respondió 503 visible.
  assert.equal(persistidos.length, ok);
  assert.ok(res.every((r) => r.status === 200 || r.status === 503));
  assert.ok(ok >= N * 0.9, `casi todo entra pese a la contención (${ok}/${N})`);
});
