// Armado en México — Copyright (C) 2026 Saulo Flores León
// SPDX-License-Identifier: AGPL-3.0-or-later
// Software libre bajo AGPL-3.0. Sujeto además a los términos adicionales
// (§7 c, e) de TERMINOS-ADICIONALES.md, en la raíz del repositorio.

// Pruebas de la lista de fotos que se piden a la comunidad (#536) —
// `node --test scripts/fotos-pendientes.test.mjs`. El archivo lo GENERA
// `fotos.py pendientes --exportar`; si una de estas falla tras cambiar fotos o fichas,
// regenéralo en vez de editarlo a mano.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

globalThis.window = globalThis;
for (const f of ['data-precios.js', 'data.js', 'data-fotos-pendientes.js']) {
  const archivo = fileURLToPath(new URL('../src/data/' + f, import.meta.url));
  vm.runInThisContext(readFileSync(archivo, 'utf8'), { filename: archivo });
}
const PENDIENTES = window.AMX_FOTOS_PENDIENTES;
const MOTIVOS = new Set(['reemplazar', 'izquierda', 'resolucion']);
const porId = new Map(window.DB.map((a) => [a.id, a]));
const sinFoto = (a) => !String(a.img || '').startsWith('imagenes/') || String(a.img).includes('/silueta-');

test('la lista existe y no está vacía', () => {
  assert.equal(typeof PENDIENTES, 'object');
  assert.ok(Object.keys(PENDIENTES).length > 0, 'AMX_FOTOS_PENDIENTES vacío: ¿se exportó?');
});

test('cada entrada lleva motivos conocidos, sin repetir', () => {
  for (const [id, motivos] of Object.entries(PENDIENTES)) {
    assert.ok(Array.isArray(motivos) && motivos.length > 0, `#${id} sin motivos`);
    assert.equal(new Set(motivos).size, motivos.length, `#${id} repite un motivo`);
    for (const m of motivos) assert.ok(MOTIVOS.has(m), `#${id}: motivo desconocido «${m}»`);
  }
});

test('cada arma de la lista existe en data.js', () => {
  const faltan = Object.keys(PENDIENTES).map(Number).filter((id) => !porId.has(id));
  assert.deepEqual(faltan, [], 'armas en la lista que no están en el catálogo: regenera con --exportar');
});

test('las armas sin foto no van en la lista: la web las detecta sola', () => {
  const conSilueta = Object.keys(PENDIENTES).map(Number).filter((id) => porId.has(id) && sinFoto(porId.get(id)));
  assert.deepEqual(conSilueta, [], 'estas ya no tienen foto propia: regenera con --exportar');
});
