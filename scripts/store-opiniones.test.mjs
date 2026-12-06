// Armado en México — Copyright (C) 2026 Saulo Flores León
// SPDX-License-Identifier: AGPL-3.0-or-later

// Store.getOpiniones / cargarOpiniones (#529): la ficha pide sus reseñas a GET /api/resenas,
// de 5 en 5. Es la única fuente desde la fase 3: mientras llega la primera página no hay
// conteo (`cargada: false`) y si falla se marca el error para que la ficha deje reintentar.
// También Store.resenasPublicadas (el panel) y que moderar olvide lo ya leído.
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
function cargarStore(responder, { protocolo = 'https:' } = {}) {
  const mapa = new Map();
  const localStorage = {
    getItem: (k) => (mapa.has(k) ? mapa.get(k) : null),
    setItem: (k, v) => mapa.set(k, String(v)),
    removeItem: (k) => mapa.delete(k),
  };
  const pedidos = [];
  const fetch = async (url) => {
    if (String(url).endsWith('/state')) return { ok: true, status: 200, json: async () => ({}), headers: { get: () => null } };
    if (String(url).endsWith('/admin/moderar')) return { ok: true, status: 200, json: async () => ({ ok: true }) };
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

test('sin cargar todavía no hay conteo ni lista', () => {
  const { Store } = cargarStore(() => ok({}));
  assert.deepEqual(plano(Store.getOpiniones('arma', 134)),
    { up: 0, down: 0, total: 0, lista: [], siguiente: null, cargada: false, error: false, cargando: false });
});

test('cargarOpiniones pide la primera página y la ficha pasa a usarla', async () => {
  const pagina = { up: 4, down: 2, total: 6, lista: [resena('r_6'), resena('r_5')], siguiente: 'c1' };
  const { Store, pedidos } = cargarStore(() => ok(pagina));
  let avisos = 0;
  Store.onChange(() => avisos++);
  await Store.cargarOpiniones('arma', 134);
  assert.deepEqual(pedidos, ['https://armado.mx/api/resenas?tipo=arma&id=134&n=5']);
  const op = plano(Store.getOpiniones('arma', 134));
  assert.deepEqual({ up: op.up, down: op.down, total: op.total, siguiente: op.siguiente, cargada: op.cargada },
    { up: 4, down: 2, total: 6, siguiente: 'c1', cargada: true });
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

test('si la primera página falla, marca el error y el reintento la carga', async () => {
  for (const fallo of [
    () => ({ ok: false, status: 503, json: async () => ({ error: 'sin_tabla' }) }),
    () => { throw new Error('sin red'); },
    () => ok({ lista: 'no es una lista' }),
  ]) {
    let n = 0;
    const { Store, pedidos } = cargarStore(() => (++n === 1 ? fallo() : ok({ up: 1, down: 0, total: 1, lista: [resena('r_1')], siguiente: null })));
    await Store.cargarOpiniones('arma', 134);
    let op = plano(Store.getOpiniones('arma', 134));
    assert.equal(op.cargada, false);
    assert.equal(op.total, 0);
    assert.equal(op.error, true);
    await Store.cargarOpiniones('arma', 134);
    op = plano(Store.getOpiniones('arma', 134));
    assert.equal(op.cargada, true);
    assert.equal(op.total, 1);
    assert.equal(op.error, false);
    assert.equal(pedidos.length, 2);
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
  assert.equal(op.cargada, true);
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
  const { Store, pedidos } = cargarStore(() => ok({}), { protocolo: 'file:' });
  await Store.cargarOpiniones('arma', 134);
  assert.equal(pedidos.length, 0);
  assert.equal(Store.getOpiniones('arma', 134).total, 0);
  assert.equal((await Store.resenasPublicadas()).error, 'sin_backend');
});

test('resenasPublicadas lee /api/admin/resenas y avisa del error', async () => {
  let { Store, pedidos } = cargarStore(() => ok({ lista: [resena('r_1')], total: 1 }));
  assert.deepEqual(plano(await Store.resenasPublicadas()), { ok: true, lista: [resena('r_1')] });
  assert.deepEqual(pedidos, ['https://armado.mx/api/admin/resenas']);
  ({ Store } = cargarStore(() => ({ ok: false, status: 401, json: async () => ({ error: 'no_autenticado' }) })));
  assert.deepEqual(plano(await Store.resenasPublicadas()), { ok: false, status: 401, error: 'no_autenticado' });
  ({ Store } = cargarStore(() => { throw new Error('sin red'); }));
  assert.equal((await Store.resenasPublicadas()).error, 'sin_conexion_o_sesion');
});

test('moderar olvida las reseñas ya leídas de las fichas', async () => {
  let total = 1;
  const { Store, pedidos } = cargarStore(() => ok({ up: total, down: 0, total, lista: [], siguiente: null }));
  await Store.cargarOpiniones('arma', 134);
  assert.equal(Store.getOpiniones('arma', 134).total, 1);
  total = 2;
  assert.equal((await Store.moderar('aprobar', 'r_9')).ok, true);
  assert.equal(Store.getOpiniones('arma', 134).cargada, false);
  await Store.cargarOpiniones('arma', 134);
  assert.equal(Store.getOpiniones('arma', 134).total, 2);
  assert.equal(pedidos.length, 2, 'la ficha se vuelve a pedir tras moderar');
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
