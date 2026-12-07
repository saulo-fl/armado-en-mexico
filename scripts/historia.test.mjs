// Armado en México — Copyright (C) 2026 Saulo Flores León
// SPDX-License-Identifier: AGPL-3.0-or-later
// Software libre bajo AGPL-3.0. Sujeto además a los términos adicionales
// (§7 c, e) de TERMINOS-ADICIONALES.md, en la raíz del repositorio.

// Historia de las armas con fuentes (#531) — `node --test scripts/historia.test.mjs`
// Las fichas que ya tienen fuentes cumplen lo que decidió Saulo (6-dic-2026): 2-3 párrafos
// cortos (~600-1,000 caracteres), solo historia (sin trámites ni precios) y una lista de
// fuentes con enlace. Viven en src/data/data-historias.js (AMX_HISTORIAS), fuera de data.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

globalThis.window = globalThis;
for (const f of ['data-precios.js', 'data.js', 'data-historias.js']) {
  const archivo = fileURLToPath(new URL('../src/data/' + f, import.meta.url));
  vm.runInThisContext(readFileSync(archivo, 'utf8'), { filename: archivo });
}
const ARMAS = new Map(window.DB.map((a) => [a.id, a]));
const HISTORIAS = window.AMX_HISTORIAS;
const CON_FUENTES = Object.keys(HISTORIAS).map(Number);

// Lo que va en otros paneles de la ficha, el vocabulario prohibido (skill fidelidad-diseno)
// y el copy de relleno.
const PROHIBIDO = /dossier|curadur|adquisici[oó]n civil|libre adquisici|LFAFE|art[ií]culo \d|\$\s?\d|\bMXN\b|descubre|fascinante|leyenda/i;

test('historiaParrafos parte por línea en blanco y tolera un solo párrafo', () => {
  assert.deepEqual(window.historiaParrafos('Uno.\n\nDos.\n \nTres.'), ['Uno.', 'Dos.', 'Tres.']);
  assert.deepEqual(window.historiaParrafos('Solo uno.\nCon salto simple.'), ['Solo uno.\nCon salto simple.']);
  assert.deepEqual(window.historiaParrafos(''), []);
});

test('cada historia es de un arma del catálogo y cada arma tiene la suya', () => {
  for (const id of CON_FUENTES) assert.ok(ARMAS.has(id), `AMX_HISTORIAS[${id}] no es un arma`);
  const sin = [...ARMAS.keys()].filter((id) => !HISTORIAS[id]);
  assert.deepEqual(sin, [], 'armas sin historia en data-historias.js');
});

test('data.js no lleva el texto: viajaría en data.js y en /api/state a cada visita', () => {
  const con = window.DB.filter((a) => a.historia).map((a) => a.id);
  assert.deepEqual(con, []);
});

for (const id of CON_FUENTES) {
  const a = ARMAS.get(id);
  if (!a) continue;
  test(`${id} ${a.nombre}: 2-3 párrafos, ~600-1,000 caracteres, solo historia`, () => {
    const ps = window.historiaParrafos(HISTORIAS[id].texto);
    assert.ok(ps.length >= 2 && ps.length <= 3, `${ps.length} párrafos`);
    const n = ps.join(' ').length;
    assert.ok(n >= 550 && n <= 1100, `${n} caracteres`);
    const m = HISTORIAS[id].texto.match(PROHIBIDO);
    assert.equal(m, null, m && `contiene «${m[0]}»`);
  });
  test(`${id} ${a.nombre}: 2-4 fuentes con título y enlace https, sin repetir`, () => {
    const fs = HISTORIAS[id].fuentes;
    assert.ok(fs.length >= 2 && fs.length <= 4, `${fs.length} fuentes`);
    for (const f of fs) {
      assert.ok(f.titulo && f.titulo.trim(), 'falta el título');
      assert.match(f.url, /^https:\/\/\S+$/);
    }
    assert.equal(new Set(fs.map((f) => f.url)).size, fs.length, 'URL repetida');
  });
}
