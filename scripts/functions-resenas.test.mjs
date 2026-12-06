// Armado en México — Copyright (C) 2026 Saulo Flores León
// SPDX-License-Identifier: AGPL-3.0-or-later

// Prueba de la tabla `resenas` (#529). Fase 1: moderar escribe cada aprobación y cada
// retiro en la tabla y `sqlSincronizar` la deja idéntica al dominio `reviews` (la
// migración). Fase 2: la tabla es lo que leen las fichas (GET /api/resenas, paginado),
// así que moderar ya no puede seguir si la tabla falla.
// Corre sobre SQLite real (d1-sqlite.mjs), con el esquema de scripts/sql/schema.sql.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { onRequestPost } from '../functions/api/admin/moderar.js';
import { onRequestGet as listar } from '../functions/api/resenas.js';
import { aFila, deFila, sqlSincronizar, duplicados } from '../functions/api/_resenas.js';
import { d1Sqlite } from './d1-sqlite.mjs';

const TS = '2026-10-28T00:00:00.000Z';
const moderar = (DB, body) => onRequestPost({
  request: new Request('http://localhost/api/admin/moderar', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
  }),
  env: { DB, ALLOW_INSECURE_ADMIN: '1' },
});
const filas = (DB) => DB.sqlite.prepare('SELECT * FROM resenas ORDER BY id').all().map((f) => ({ ...f }));
const dominio = (DB, d) => JSON.parse(DB.sqlite.prepare('SELECT data FROM state WHERE domain = ?').get(d).data);

const pendiente = (id, extra = {}) => ({
  id, tipo: 'arma', entidadId: 47, entidadNombre: 'Glock 19', recomienda: true,
  texto: 'Buena pistola, ' + 'x'.repeat(110), autor: 'Ana', email: 'ana@correo.mx',
  status: 'pending', submittedAt: TS, ...extra,
});

test('aprobar refleja la reseña en la tabla, sin correo ni estado', async () => {
  const DB = d1Sqlite();
  DB.sembrar('reviewsQueue', [pendiente('r1'), pendiente('r2')]);
  const res = await moderar(DB, { accion: 'aprobar', id: 'r1' });
  assert.equal(res.status, 200);
  const [f] = filas(DB);
  assert.equal(filas(DB).length, 1);
  assert.equal(f.id, 'r1');
  assert.equal(f.tipo, 'arma');
  assert.equal(f.entidad_id, 47);
  assert.equal(f.entidad_nombre, 'Glock 19');
  assert.equal(f.recomienda, 1);
  assert.equal(f.autor, 'Ana');
  assert.equal(f.enviada, TS);
  assert.ok(Number.isFinite(Date.parse(f.aprobada)));
  assert.ok(!Object.values(f).includes('ana@correo.mx'), 'el correo nunca llega a la tabla');
  // La fila y el dominio dicen lo mismo.
  assert.deepEqual(deFila(f), dominio(DB, 'reviews')[0]);
});

test('aprobar dos veces no duplica la fila', async () => {
  const DB = d1Sqlite();
  DB.sembrar('reviewsQueue', [pendiente('r1')]);
  await moderar(DB, { accion: 'aprobar', id: 'r1' });
  await moderar(DB, { accion: 'aprobar', id: 'r1' });
  assert.equal(filas(DB).length, 1);
});

test('rechazar no toca la tabla', async () => {
  const DB = d1Sqlite();
  DB.sembrar('reviewsQueue', [pendiente('r1')]);
  assert.equal((await moderar(DB, { accion: 'rechazar', id: 'r1', motivo: 'spam' })).status, 200);
  assert.equal(filas(DB).length, 0);
});

test('retirar borra la fila y solo esa', async () => {
  const DB = d1Sqlite();
  DB.sembrar('reviewsQueue', [pendiente('r1'), pendiente('r2')]);
  await moderar(DB, { accion: 'aprobar', id: 'r1' });
  await moderar(DB, { accion: 'aprobar', id: 'r2' });
  assert.equal((await moderar(DB, { accion: 'retirar', id: 'r1' })).status, 200);
  assert.deepEqual(filas(DB).map((f) => f.id), ['r2']);
});

test('si la tabla falla, aprobar responde 503 y la reseña sigue en la cola', async () => {
  // Fase 2: las fichas leen de la tabla. Una aprobación que no llega a la tabla no se
  // vería, así que no se da por hecha; repetirla la termina (todo es idempotente).
  const DB = d1Sqlite();
  DB.sembrar('reviewsQueue', [pendiente('r1')]);
  DB.sqlite.exec('ALTER TABLE resenas RENAME TO resenas_fuera');
  const original = console.error;
  console.error = () => {};
  let res;
  try { res = await moderar(DB, { accion: 'aprobar', id: 'r1' }); } finally { console.error = original; }
  assert.equal(res.status, 503);
  assert.equal((await res.json()).error, 'ocupado_reintenta');
  assert.deepEqual(dominio(DB, 'reviewsQueue').map((x) => x.id), ['r1']);
  // Vuelve la tabla: el reintento la publica una sola vez en cada lado.
  DB.sqlite.exec('ALTER TABLE resenas_fuera RENAME TO resenas');
  assert.equal((await moderar(DB, { accion: 'aprobar', id: 'r1' })).status, 200);
  assert.deepEqual(filas(DB).map((f) => f.id), ['r1']);
  assert.deepEqual(dominio(DB, 'reviews').map((x) => x.id), ['r1']);
  assert.deepEqual(dominio(DB, 'reviewsQueue'), []);
});

test('si la tabla falla, retirar responde 503', async () => {
  const DB = d1Sqlite();
  DB.sembrar('reviewsQueue', [pendiente('r1')]);
  await moderar(DB, { accion: 'aprobar', id: 'r1' });
  DB.sqlite.exec('ALTER TABLE resenas RENAME TO resenas_fuera');
  const original = console.error;
  console.error = () => {};
  let res;
  try { res = await moderar(DB, { accion: 'retirar', id: 'r1' }); } finally { console.error = original; }
  assert.equal(res.status, 503);
});

test('retirar una reseña que solo está en la tabla la borra', async () => {
  // Caso de la reseña duplicada de producción: el dominio y la tabla pueden discrepar.
  const DB = d1Sqlite();
  DB.sqlite.exec(sqlSincronizar([PUBLICADAS[0]]));
  DB.sembrar('reviews', []);
  assert.equal((await moderar(DB, { accion: 'retirar', id: 'r_1' })).status, 200);
  assert.equal(filas(DB).length, 0);
  assert.equal((await moderar(DB, { accion: 'retirar', id: 'r_1' })).status, 404, 'ya no está en ningún lado');
});

test('aFila y deFila son inversas', () => {
  const r = {
    id: 'r_1', tipo: 'municion', entidadId: 2002, entidadNombre: '9 mm «Rio»', recomienda: false,
    texto: 'Comillas \' y " y\nsalto y emoji 🎯', autor: '', submittedAt: TS, approvedAt: TS,
  };
  assert.deepEqual(deFila(aFila(r)), r);
});

// Las reseñas publicadas hoy (forma real, 6-dic-2026) más casos con caracteres difíciles.
const PUBLICADAS = [
  { tipo: 'arma', entidadId: 10, recomienda: true, texto: 'Excelente pistola para tiro deportivo. ' + 'a'.repeat(80), autor: 'Isaac', entidadNombre: 'CZ Shadow 2', id: 'r_1', submittedAt: '2026-12-04T17:28:16.114Z', approvedAt: '2026-12-04T20:34:33.813Z' },
  { tipo: 'arma', entidadId: 133, recomienda: false, texto: "No me gustó: el 'gatillo' es duro; DROP TABLE resenas; --\n" + 'b'.repeat(80), autor: "O'Brien", entidadNombre: 'Ruger "LCP"', id: 'r_2', submittedAt: '2026-11-01T00:00:00.000Z', approvedAt: '2026-11-02T00:00:00.000Z' },
  { tipo: 'accesorio', entidadId: 5, recomienda: true, texto: 'Ñandú, acentos áéíóú y emoji 👍🏽 ' + 'c'.repeat(90), autor: '', entidadNombre: '', id: 'r_3', submittedAt: '2026-10-29T03:59:10.011Z', approvedAt: '2026-10-29T04:00:00.000Z' },
];

test('sqlSincronizar deja la tabla idéntica al dominio, texto byte a byte', () => {
  const DB = d1Sqlite();
  DB.sqlite.exec(sqlSincronizar(PUBLICADAS));
  assert.deepEqual(filas(DB).map(deFila), PUBLICADAS.slice().sort((a, b) => a.id.localeCompare(b.id)));
});

test('sqlSincronizar es idempotente y quita lo que ya no está publicado', () => {
  const DB = d1Sqlite();
  DB.sqlite.exec(sqlSincronizar(PUBLICADAS));
  DB.sqlite.exec(sqlSincronizar(PUBLICADAS));
  assert.equal(filas(DB).length, 3);
  // r_2 se retiró del dominio mientras tanto: la siguiente sincronización la borra.
  DB.sqlite.exec(sqlSincronizar([PUBLICADAS[0], PUBLICADAS[2]]));
  assert.deepEqual(filas(DB).map((f) => f.id), ['r_1', 'r_3']);
  // Un dominio vacío deja la tabla vacía.
  DB.sqlite.exec(sqlSincronizar([]));
  assert.equal(filas(DB).length, 0);
});

test('sqlSincronizar guarda una sola vez un id repetido: la primera copia', () => {
  // Caso real de producción (29-oct-2026): la misma reseña aprobada dos veces.
  const segunda = { ...PUBLICADAS[0], approvedAt: '2026-12-04T20:34:48.000Z' };
  const conDoble = [segunda, PUBLICADAS[0], PUBLICADAS[1]];
  assert.deepEqual(duplicados(conDoble), ['r_1']);
  assert.deepEqual(duplicados(PUBLICADAS), []);
  const DB = d1Sqlite();
  DB.sqlite.exec(sqlSincronizar(conDoble));
  assert.deepEqual(filas(DB).map((f) => [f.id, f.aprobada]), [['r_1', segunda.approvedAt], ['r_2', PUBLICADAS[1].approvedAt]]);
});

test('sqlSincronizar rechaza una reseña sin id o con correo', () => {
  assert.throws(() => sqlSincronizar([{ ...PUBLICADAS[0], id: '' }]), /sin id/);
  assert.throws(() => sqlSincronizar([{ ...PUBLICADAS[0], email: 'a@b.mx' }]), /correo/);
});

test('resenas.sql y schema.sql definen la misma tabla', () => {
  const limpio = (s) => s.replace(/\r\n/g, '\n').replace(/--.*$/gm, '').replace(/\s+/g, ' ').trim();
  const bloque = (s) => limpio(s).match(/CREATE TABLE IF NOT EXISTS resenas \(.*?\); CREATE INDEX IF NOT EXISTS resenas_ficha ON resenas \([^)]*\);/)[0];
  const esquema = readFileSync(new URL('./sql/schema.sql', import.meta.url), 'utf8');
  const sola = readFileSync(new URL('./sql/resenas.sql', import.meta.url), 'utf8');
  assert.equal(bloque(sola), bloque(esquema));
});

// ── GET /api/resenas (fase 2) ─────────────────────────────────────────
const pedir = (DB, qs) => listar({ request: new Request('https://armado.mx/api/resenas?' + qs), env: { DB } });

// `n` reseñas de una ficha con fechas de envío crecientes (r_00 la más antigua).
function sembrarFicha(DB, n, { tipo = 'arma', entidadId = 47, desde = 0 } = {}) {
  const lista = Array.from({ length: n }, (_, i) => {
    const k = desde + i;
    return {
      tipo, entidadId, recomienda: k % 3 !== 0, texto: 'Reseña número ' + k + ' ' + 'x'.repeat(100),
      autor: 'A' + k, entidadNombre: 'Glock 19', id: 'r_' + String(k).padStart(2, '0'),
      submittedAt: new Date(Date.UTC(2026, 9, 1) + k * 3600e3).toISOString(), approvedAt: TS,
    };
  });
  const ins = DB.sqlite.prepare('INSERT INTO resenas (id, tipo, entidad_id, entidad_nombre, recomienda, texto, autor, enviada, aprobada) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)');
  for (const r of lista) { const f = aFila(r); ins.run(f.id, f.tipo, f.entidad_id, f.entidad_nombre, f.recomienda, f.texto, f.autor, f.enviada, f.aprobada); }
  return lista;
}

test('GET /api/resenas da 5 por página, de la más reciente a la más antigua, con el conteo completo', async () => {
  const DB = d1Sqlite();
  const lista = sembrarFicha(DB, 12);
  sembrarFicha(DB, 3, { entidadId: 48, desde: 50 }); // otra ficha: no se mezcla
  const res = await pedir(DB, 'tipo=arma&id=47');
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('cache-control'), 'public, max-age=60');
  const j = await res.json();
  assert.equal(j.total, 12);
  assert.equal(j.up, lista.filter((r) => r.recomienda).length);
  assert.equal(j.down, 12 - j.up);
  assert.deepEqual(j.lista.map((r) => r.id), ['r_11', 'r_10', 'r_09', 'r_08', 'r_07']);
  assert.deepEqual(j.lista[0], lista[11], 'misma forma que el dominio reviews');
  assert.equal(typeof j.siguiente, 'string');
});

test('GET /api/resenas recorre todas las páginas sin repetir ni saltar, aunque lleguen nuevas', async () => {
  const DB = d1Sqlite();
  sembrarFicha(DB, 12);
  const vistas = [];
  let cursor = null;
  let paginas = 0;
  do {
    const j = await (await pedir(DB, 'tipo=arma&id=47&n=5' + (cursor ? '&antes=' + encodeURIComponent(cursor) : ''))).json();
    vistas.push(...j.lista.map((r) => r.id));
    cursor = j.siguiente;
    // Entre páginas se aprueba una reseña nueva (más reciente que todas): no altera el recorrido.
    if (paginas === 0) sembrarFicha(DB, 1, { desde: 40 });
    paginas++;
  } while (cursor && paginas < 10);
  assert.equal(paginas, 3);
  assert.deepEqual(vistas, Array.from({ length: 12 }, (_, i) => 'r_' + String(11 - i).padStart(2, '0')));
});

test('GET /api/resenas desempata por id cuando dos reseñas se enviaron en el mismo instante', async () => {
  const DB = d1Sqlite();
  const ins = DB.sqlite.prepare("INSERT INTO resenas VALUES (?, 'arma', 47, 'G', 1, 't', 'a', ?, ?)");
  for (const id of ['r_c', 'r_a', 'r_b', 'r_d']) ins.run(id, TS, TS);
  const p1 = await (await pedir(DB, 'tipo=arma&id=47&n=2')).json();
  const p2 = await (await pedir(DB, 'tipo=arma&id=47&n=2&antes=' + encodeURIComponent(p1.siguiente))).json();
  assert.deepEqual([...p1.lista, ...p2.lista].map((r) => r.id), ['r_a', 'r_b', 'r_c', 'r_d']);
  assert.equal(p2.siguiente, null);
});

test('GET /api/resenas de una ficha sin reseñas', async () => {
  const j = await (await pedir(d1Sqlite(), 'tipo=municion&id=2002')).json();
  assert.deepEqual(j, { up: 0, down: 0, total: 0, lista: [], siguiente: null });
});

test('GET /api/resenas valida tipo, id, n y cursor', async () => {
  const DB = d1Sqlite();
  sembrarFicha(DB, 30);
  for (const [qs, error] of [
    ['tipo=nave&id=47', 'tipo_invalido'], ['id=47', 'tipo_invalido'],
    ['tipo=arma&id=x', 'entidad_invalida'], ['tipo=arma', 'entidad_invalida'], ['tipo=arma&id=4.5', 'entidad_invalida'],
    ['tipo=arma&id=47&antes=basura', 'cursor_invalido'], ['tipo=arma&id=47&antes=' + 'x'.repeat(300), 'cursor_invalido'],
  ]) {
    const res = await pedir(DB, qs);
    assert.equal(res.status, 400, qs);
    assert.equal((await res.json()).error, error, qs);
  }
  // n fuera de rango se acota a 1…20 en lugar de rechazarse.
  assert.equal((await (await pedir(DB, 'tipo=arma&id=47&n=500')).json()).lista.length, 20);
  assert.equal((await (await pedir(DB, 'tipo=arma&id=47&n=0')).json()).lista.length, 1);
  assert.equal((await (await pedir(DB, 'tipo=arma&id=47&n=abc')).json()).lista.length, 5);
});

test('GET /api/resenas sin DB o sin tabla responde 503 y el cliente usa su respaldo', async () => {
  let res = await listar({ request: new Request('https://armado.mx/api/resenas?tipo=arma&id=47'), env: {} });
  assert.equal(res.status, 503);
  assert.equal((await res.json()).error, 'sin_backend');
  const DB = d1Sqlite();
  DB.sqlite.exec('DROP TABLE resenas');
  const original = console.error;
  console.error = () => {};
  try { res = await pedir(DB, 'tipo=arma&id=47'); } finally { console.error = original; }
  assert.equal(res.status, 503);
  assert.equal((await res.json()).error, 'sin_tabla');
  assert.equal(res.headers.get('cache-control'), 'no-store');
});

test('GET /api/resenas nunca devuelve correo aunque la fila lo tuviera', async () => {
  // Defensa en profundidad: deFila elige columnas, no copia la fila.
  const DB = d1Sqlite();
  DB.sqlite.exec('ALTER TABLE resenas ADD COLUMN email TEXT');
  DB.sqlite.exec("INSERT INTO resenas VALUES ('r_1', 'arma', 47, 'G', 1, 't', 'a', '" + TS + "', '" + TS + "', 'x@y.mx')");
  const texto = await (await pedir(DB, 'tipo=arma&id=47')).text();
  assert.ok(!texto.includes('x@y.mx'));
});
