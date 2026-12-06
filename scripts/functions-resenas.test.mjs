// Armado en México — Copyright (C) 2026 Saulo Flores León
// SPDX-License-Identifier: AGPL-3.0-or-later

// Prueba de la tabla `resenas` (#529, fase 1): moderar refleja cada aprobación y cada
// retiro en la tabla, sin que un fallo de la tabla impida moderar, y `sqlSincronizar`
// deja la tabla idéntica al dominio `reviews` (la migración de las que ya existen).
// Corre sobre SQLite real (d1-sqlite.mjs), con el esquema de scripts/sql/schema.sql.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { onRequestPost } from '../functions/api/admin/moderar.js';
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

test('sin la tabla, moderar sigue funcionando con el dominio', async () => {
  // Producción entre el deploy y la creación de la tabla: aprobar no puede fallar.
  const DB = d1Sqlite();
  DB.sqlite.exec('DROP TABLE resenas');
  DB.sembrar('reviewsQueue', [pendiente('r1')]);
  const errores = [];
  const original = console.error;
  console.error = (...a) => errores.push(a.join(' '));
  try {
    assert.equal((await moderar(DB, { accion: 'aprobar', id: 'r1' })).status, 200);
    assert.equal((await moderar(DB, { accion: 'retirar', id: 'r1' })).status, 200);
  } finally {
    console.error = original;
  }
  assert.deepEqual(dominio(DB, 'reviews'), []);
  assert.equal(errores.length, 2, 'cada fallo de la tabla queda en el log');
  assert.match(errores[0], /resenas/);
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
