// Armado en México — Copyright (C) 2026 Saulo Flores León
// SPDX-License-Identifier: AGPL-3.0-or-later

// Store.getOpiniones / cargarOpiniones (#529, fase 2): la ficha pide sus reseñas a
// GET /api/resenas, de 5 en 5. Mientras llega la respuesta, o si la API falla, usa el
// dominio `reviews` del snapshot (respaldo hasta la fase 3), sin contar dos veces un id.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const storeFile = fileURLToPath(new URL('../src/lib/store.js', import.meta.url));
const soporteFile = fileURLToPath(new URL('../src/lib/soporte.js', import.meta.url));

const resena = (id, extra = {}) => ({
  tipo: 'arma', entidadId: 134, recomienda: true, texto: 'Texto ' + id, autor: 'A',
  entidadNombre: 'Beretta', id, submittedAt: '2026-10-28T22:49:15.169Z', approvedAt: '2026-10-29T03:59:25.236Z', ...extra,
});

// `responder(url)` decide la respuesta de cada GET /api/resenas.
function cargarStore(responder, { reviews = [], protocolo = 'https:' } = {}) {
  const mapa = new Map([['amx_reviews_v1', JSON.stringify(reviews)]]);
  const localStorage = {
    getItem: (k) => (mapa.has(k) ? mapa.get(k) : null),
    setItem: (k, v) => mapa.set(k, String(v)),
    removeItem: (k) => mapa.delete(k),
  };
  const pedidos = [];
  const fetch = async (url) => {
    if (String(url).endsWith('/state')) return { ok: true, status: 200, json: async () => ({}), headers: { get: () => null } };
    pedidos.push(String(url));
    return responder(String(url), pedidos.length);
  };
  const window = {
    DB: [], AMX_PRICE_HISTORY_SEED: {}, armaPlaceholder: () => '', addEventListener: () => {},
    localStorage, location: { protocol: protocolo, origin: 'https://armado.mx' }, fetch,
  };
  const sandbox = { console, URL, localStorage, location: window.location, fetch, setTimeout, clearTimeout, window, encodeURIComponent };
  vm.createContext(sandbox);
  vm.runInContext(readFileSync(soporteFile, 'utf8'), sandbox, { filename: soporteFile });
  vm.runInContext(readFileSync(storeFile, 'utf8'), sandbox, { filename: storeFile });
  return { Store: window.Store, pedidos };
}

const ok = (cuerpo) => ({ ok: true, status: 200, json: async () => cuerpo });
const plano = (x) => JSON.parse(JSON.stringify(x));

test('sin cargar todavía, usa el snapshot y cuenta una sola vez un id repetido', () => {
  // El caso real de producción: la misma reseña aprobada dos veces el 29-oct-2026.
  const { Store } = cargarStore(() => ok({}), { reviews: [resena('r_1'), resena('r_1', { approvedAt: 'x' }), resena('r_2', { recomienda: false })] });
  const op = plano(Store.getOpiniones('arma', 134));
  assert.equal(op.total, 2);
  assert.equal(op.up, 1);
  assert.equal(op.down, 1);
  assert.deepEqual(op.lista.map((r) => r.id).sort(), ['r_1', 'r_2']);
  assert.equal(op.siguiente, null);
  assert.equal(op.remota, false);
});

test('cargarOpiniones pide la primera página y la ficha pasa a usarla', async () => {
  const pagina = { up: 4, down: 2, total: 6, lista: [resena('r_6'), resena('r_5')], siguiente: 'c1' };
  const { Store, pedidos } = cargarStore(() => ok(pagina), { reviews: [resena('r_1')] });
  let avisos = 0;
  Store.onChange(() => avisos++);
  await Store.cargarOpiniones('arma', 134);
  assert.deepEqual(pedidos, ['https://armado.mx/api/resenas?tipo=arma&id=134&n=5']);
  const op = plano(Store.getOpiniones('arma', 134));
  assert.deepEqual({ up: op.up, down: op.down, total: op.total, siguiente: op.siguiente, remota: op.remota },
    { up: 4, down: 2, total: 6, siguiente: 'c1', remota: true });
  assert.deepEqual(op.lista.map((r) => r.id), ['r_6', 'r_5']);
  assert.ok(avisos >= 1, 'avisa para que la ficha se vuelva a pintar');
  // Ya cargada: otra llamada sin «más» no vuelve a pedir.
  await Store.cargarOpiniones('arma', 134);
  assert.equal(pedidos.length, 1);
});

test('cargarOpiniones con «más» pide desde el cursor y agrega la página', async () => {
  const paginas = [
    { up: 7, down: 0, total: 7, lista: [1, 2, 3, 4, 5].map((i) => resena('r_' + i)), siguiente: '2026-10-28T22:49:15.169Z|r_5' },
    { up: 7, down: 0, total: 7, lista: [6, 7].map((i) => resena('r_' + i)), siguiente: null },
  ];
  const { Store, pedidos } = cargarStore((url, n) => ok(paginas[n - 1]));
  await Store.cargarOpiniones('arma', 134);
  await Store.cargarOpiniones('arma', 134, true);
  assert.equal(pedidos[1], 'https://armado.mx/api/resenas?tipo=arma&id=134&n=5&antes=' + encodeURIComponent('2026-10-28T22:49:15.169Z|r_5'));
  const op = plano(Store.getOpiniones('arma', 134));
  assert.deepEqual(op.lista.map((r) => r.id), ['r_1', 'r_2', 'r_3', 'r_4', 'r_5', 'r_6', 'r_7']);
  assert.equal(op.siguiente, null);
  // Sin siguiente, «más» no pide nada.
  await Store.cargarOpiniones('arma', 134, true);
  assert.equal(pedidos.length, 2);
});

test('dos llamadas simultáneas hacen una sola petición', async () => {
  let soltar;
  const espera = new Promise((r) => { soltar = r; });
  const { Store, pedidos } = cargarStore(async () => { await espera; return ok({ up: 0, down: 0, total: 0, lista: [], siguiente: null }); });
  const a = Store.cargarOpiniones('arma', 134);
  const b = Store.cargarOpiniones('arma', 134);
  soltar();
  await Promise.all([a, b]);
  assert.equal(pedidos.length, 1);
});

test('si la API falla, la ficha sigue con el snapshot y marca el error', async () => {
  for (const responder of [
    () => ({ ok: false, status: 503, json: async () => ({ error: 'sin_tabla' }) }),
    () => { throw new Error('sin red'); },
    () => ok({ lista: 'no es una lista' }),
  ]) {
    const { Store } = cargarStore(responder, { reviews: [resena('r_1')] });
    await Store.cargarOpiniones('arma', 134);
    const op = plano(Store.getOpiniones('arma', 134));
    assert.equal(op.remota, false);
    assert.equal(op.total, 1);
    assert.equal(op.error, true);
  }
});

test('si falla «ver más», conserva lo ya cargado y deja reintentar', async () => {
  let n = 0;
  const { Store, pedidos } = cargarStore(() => (++n === 2
    ? { ok: false, status: 503, json: async () => ({}) }
    : ok({ up: 6, down: 0, total: 6, lista: [resena('r_' + n)], siguiente: n === 1 ? 'c' : null })));
  await Store.cargarOpiniones('arma', 134);
  await Store.cargarOpiniones('arma', 134, true);
  let op = plano(Store.getOpiniones('arma', 134));
  assert.equal(op.remota, true);
  assert.equal(op.lista.length, 1);
  assert.equal(op.siguiente, 'c');
  assert.equal(op.error, true);
  await Store.cargarOpiniones('arma', 134, true);
  op = plano(Store.getOpiniones('arma', 134));
  assert.equal(op.lista.length, 2);
  assert.equal(op.error, false);
  assert.equal(pedidos.length, 3);
});

test('sin backend (file://) no pide nada', async () => {
  const { Store, pedidos } = cargarStore(() => ok({}), { protocolo: 'file:', reviews: [resena('r_1')] });
  await Store.cargarOpiniones('arma', 134);
  assert.equal(pedidos.length, 0);
  assert.equal(Store.getOpiniones('arma', 134).total, 1);
});

test('una ficha no ve las reseñas de otra', async () => {
  const { Store } = cargarStore((url) => ok(url.includes('tipo=arma&')
    ? { up: 1, down: 0, total: 1, lista: [resena('r_1')], siguiente: null }
    : { up: 0, down: 0, total: 0, lista: [], siguiente: null }));
  await Store.cargarOpiniones('arma', 134);
  await Store.cargarOpiniones('accesorio', 134);
  assert.equal(Store.getOpiniones('arma', 134).total, 1);
  assert.equal(Store.getOpiniones('accesorio', 134).total, 0);
});
