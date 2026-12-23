// Armado en México — Copyright (C) 2026 Saulo Flores León
// SPDX-License-Identifier: AGPL-3.0-or-later
// Software libre bajo AGPL-3.0. Sujeto además a los términos adicionales
// (§7 c, e) de TERMINOS-ADICIONALES.md, en la raíz del repositorio.

// Crédito de las fotos aportadas por la comunidad (#536, PR 4) —
// `node --test scripts/fotos-creditos.test.mjs`. El mapa window.AMX_FOTOS_CREDITO lo escribe
// `fotos.py aplicar` (src/data/data-fotos-creditos.js); la ficha lo muestra bajo la foto y
// /aporta-fotos lo lista. `traer.py comunidad` (D1 + R2 → fotos-fuente/) se prueba con su
// propio `autocheck`, que corre aquí con Python sobre un wrangler de mentira.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { transformSync } from '@babel/core';

const ruta = (r) => fileURLToPath(new URL('../' + r, import.meta.url));
const leer = (r) => readFileSync(ruta(r), 'utf8');

// Un mundo `window` con los datos reales, para cada prueba.
function mundo(creditos) {
  const win = {};
  const ctx = vm.createContext({ window: win, console, URLSearchParams });
  ctx.global = win;
  for (const f of ['src/data/data-precios.js', 'src/data/data.js']) vm.runInContext(leer(f), ctx, { filename: f });
  vm.runInContext(leer('src/data/data-fotos-creditos.js'), ctx, { filename: 'data-fotos-creditos.js' });
  if (creditos) win.AMX_FOTOS_CREDITO = creditos;
  vm.runInContext(leer('src/lib/fotos-credito.js'), ctx, { filename: 'fotos-credito.js' });
  return win;
}

const sinFoto = (a) => !String(a.img || '').startsWith('imagenes/') || String(a.img).includes('/silueta-');

// Lo que se exige a un mapa de créditos; se usa con el real y, para probar que sabe fallar,
// con uno roto a propósito.
function problemas(mapa, db) {
  const porId = new Map(db.map((a) => [a.id, a]));
  const malos = [];
  for (const [clave, c] of Object.entries(mapa)) {
    const arma = porId.get(Number(clave));
    if (!arma) { malos.push(`${clave}: no existe en data.js`); continue; }
    if (sinFoto(arma)) malos.push(`${clave}: ${arma.nombre} no tiene foto propia (${arma.img})`);
    if (!String(c.firma || '').trim()) malos.push(`${clave}: sin firma`);
    if (!/^AMX-[A-Z0-9]+/.test(String(c.folio || ''))) malos.push(`${clave}: folio inválido (${c.folio})`);
    if (c.github && !/^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/.test(c.github)) malos.push(`${clave}: github inválido`);
  }
  return malos;
}

test('el mapa real: cada id existe en data.js, tiene foto propia, firma y folio', () => {
  const win = mundo();
  assert.equal(typeof win.AMX_FOTOS_CREDITO, 'object', 'data-fotos-creditos.js no define AMX_FOTOS_CREDITO');
  assert.deepEqual(problemas(win.AMX_FOTOS_CREDITO, win.DB), []);
});

test('el validador sabe fallar: id inexistente, arma sin foto, sin firma, github raro', () => {
  const win = mundo();
  const sin = win.DB.find(sinFoto);
  const con = win.DB.find((a) => !sinFoto(a));
  assert.ok(sin && con, 'el catálogo debe tener armas con y sin foto');
  const malos = problemas({
    999999: { firma: 'A', folio: 'AMX-AAAAAA' },
    [sin.id]: { firma: 'B', folio: 'AMX-BBBBBB' },
    [con.id]: { firma: ' ', folio: 'AMX-CCCCCC', github: '../x' },
  }, win.DB);
  assert.equal(malos.length, 4, malos.join('\n'));
  assert.deepEqual(problemas({ [con.id]: { firma: 'Ana', github: 'ana-gh', folio: 'AMX-AAAAAA-1' } }, win.DB), []);
});

test('amxCreditoFoto: firma, enlace a GitHub solo con usuario válido, licencia', () => {
  const win = mundo({ 5: { firma: ' Ana ', github: 'ana-gh', folio: 'AMX-A' }, 6: { firma: 'Beto', folio: 'AMX-B' },
    7: { firma: 'Cris', github: '../evil?x', folio: 'AMX-C' }, 8: { firma: '', folio: 'AMX-D' } });
  const ana = win.amxCreditoFoto(5);
  assert.equal(ana.firma, 'Ana');
  assert.equal(ana.href, 'https://github.com/ana-gh');
  assert.equal(ana.licencia.nombre, 'CC BY-SA 4.0');
  assert.equal(win.amxCreditoFoto(6).href, null, 'sin usuario de GitHub no hay enlace');
  assert.equal(win.amxCreditoFoto(7).href, null, 'un usuario con barras no se enlaza');
  assert.equal(win.amxCreditoFoto(8), null, 'sin firma no hay crédito');
  assert.equal(win.amxCreditoFoto(9999), null, 'una foto que no es de la comunidad no lleva crédito');
});

test('el HTML del prerender lleva el crédito y escapa la firma', () => {
  const win = mundo({ 5: { firma: 'Ana <script>x</script>', github: 'ana-gh', folio: 'AMX-A' }, 6: { firma: 'Beto', folio: 'AMX-B' } });
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const h5 = win.amxCreditoFotoHtml(5, esc);
  assert.match(h5, /Foto: <a href="https:\/\/github\.com\/ana-gh"[^>]*>Ana &lt;script&gt;x&lt;\/script&gt;<\/a>/);
  assert.match(h5, /CC BY-SA 4\.0/);
  assert.doesNotMatch(h5, /<script\b/i);
  assert.match(win.amxCreditoFotoHtml(6, esc), /Foto: Beto/);
  assert.equal(win.amxCreditoFotoHtml(77777, esc), '');
});

// ── Los componentes de React, ejecutados con un React de mentira ─────────────
function componentes(creditos) {
  const win = mundo(creditos);
  const React = {
    createElement: (tipo, props, ...hijos) => ({ tipo, props: props || {}, hijos: hijos.flat(Infinity) }),
    Fragment: 'Fragment', useState: (v) => [typeof v === 'function' ? v() : v, () => {}], useEffect: () => {},
    useRef: (v) => ({ current: v }), useMemo: (f) => f(), useId: () => ':r0:', useCallback: (f) => f,
  };
  win.React = React;
  win.useViewport = () => ({ isDesktop: false });
  win.amxSlugIndex = () => ({ slugPorA: Object.fromEntries(win.DB.map((a) => [a.id, 'ficha-' + a.id])) });
  const { code } = transformSync(leer('src/components/aporta-foto.jsx'), { filename: 'aporta-foto.jsx', configFile: ruta('babel.config.json') });
  vm.runInContext(code, vm.createContext(Object.assign(win, { window: win, console, URLSearchParams, document: {}, navigator: {} })));
  return win;
}
const aplana = (n) => (n == null || n === false || n === true) ? '' : (typeof n === 'string' || typeof n === 'number') ? String(n)
  : Array.isArray(n) ? n.map(aplana).join('') : (typeof n.tipo === 'function' ? aplana(n.tipo(n.props)) : (n.hijos || []).map(aplana).join(''));
const enlaces = (n, a = []) => {
  if (!n || typeof n !== 'object') return a;
  if (Array.isArray(n)) { n.forEach((x) => enlaces(x, a)); return a; }
  if (n.tipo === 'a') a.push(n.props.href);
  if (typeof n.tipo === 'function') enlaces(n.tipo(n.props), a);
  (n.hijos || []).forEach((x) => enlaces(x, a));
  return a;
};

test('la ficha: «Foto: <firma>» enlazada a GitHub, o sin enlace si no dio usuario; nada si no es de la comunidad', () => {
  const w = componentes({ 5: { firma: 'Ana', github: 'ana-gh', folio: 'AMX-A' }, 6: { firma: 'Beto', folio: 'AMX-B' } });
  const ana = w.CreditoFoto({ armaId: 5 });
  assert.match(aplana(ana), /^Foto: Ana · CC BY-SA 4\.0$/);
  assert.deepEqual(enlaces(ana), ['https://github.com/ana-gh', 'https://creativecommons.org/licenses/by-sa/4.0/deed.es']);
  const beto = w.CreditoFoto({ armaId: 6 });
  assert.match(aplana(beto), /^Foto: Beto/);
  assert.deepEqual(enlaces(beto), ['https://creativecommons.org/licenses/by-sa/4.0/deed.es']);
  assert.equal(w.CreditoFoto({ armaId: 12345 }), null);
});

test('los créditos de /aporta-fotos: lista por arma con su autor; vacío sin fotos de la comunidad', () => {
  const w = componentes({ 5: { firma: 'Ana', github: 'ana-gh', folio: 'AMX-A' } });
  const arma5 = w.DB.find((a) => a.id === 5);
  const sec = w.CreditosFotos();
  assert.match(aplana(sec), new RegExp(`${arma5.nombre.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} — foto de Ana`));
  assert.ok(enlaces(sec).includes('/ficha-5') && enlaces(sec).some((u) => u === 'https://github.com/ana-gh'));
  const vacia = componentes({}).CreditosFotos();
  assert.match(aplana(vacia), /Todavía no hay fotos aportadas/);
});

// ── Que todo esté cableado ───────────────────────────────────────────────────
test('la ficha pinta el crédito bajo la foto; el prerender lo lleva; index y _headers lo conocen', () => {
  assert.match(leer('src/screens/screens-2.jsx'), /<window\.CreditoFoto armaId=\{arma\.id\} \/>/);
  const pre = leer('scripts/build-prerender.mjs');
  assert.match(pre, /win\.amxCreditoFotoHtml\(a\.id, esc\)/, 'la ficha prerenderizada no lleva el crédito');
  assert.match(pre, /'data-fotos-creditos\.js'/);
  assert.match(pre, /fotos-credito\.js/);
  assert.match(pre, /renderAportaFotosHtml\(\)/);
  const idx = leer('src/pages/index.html');
  const pos = (f) => idx.search(new RegExp(`src="${f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\?v=\\d{8}[a-z]"`));
  for (const f of ['data-fotos-creditos.js', 'fotos-credito.js']) assert.ok(pos(f) > 0, `index.html no carga ${f} con ?v=`);
  assert.ok(pos('data-fotos-creditos.js') < pos('aporta-foto.js') && pos('fotos-credito.js') < pos('aporta-foto.js'));
  const cabeceras = leer('public/_headers').replace(/\r\n/g, '\n');
  for (const f of ['/data-fotos-creditos.js', '/fotos-credito.js'])
    assert.ok(cabeceras.includes(f + '\n  Cache-Control: public, max-age=0, must-revalidate'), `_headers no revalida ${f}`);
});

test('fotos.py aplicar escribe el crédito, lo quita al cambiar de foto y sube el ?v=', () => {
  const py = leer('.claude/skills/fotos-producto/scripts/fotos.py');
  assert.match(py, /actualizar_creditos\(porid, aplicadas\)/);
  assert.match(py, /subir_version\(/);
  // `fotos.py autocheck` (necesita numpy/Pillow, que CI no instala) fija credito_de, creditos_texto y subir_version.
  assert.match(py, /credito_de\(de_ellos\(280, "280\.png"\), reg\) is None/);
});

// ── traer.py comunidad ───────────────────────────────────────────────────────
function python() {
  for (const [cmd, args] of [['python3', []], ['python', []], ['py', ['-3']]]) {
    const r = spawnSync(cmd, [...args, '--version'], { encoding: 'utf8' });
    if (!r.error && r.status === 0) return [cmd, args];
  }
  return null;
}

test('traer.py comunidad: parseo de D1, idempotencia, solo lectura y --local por defecto (autocheck con wrangler de mentira)', (t) => {
  const py = python();
  if (!py) return t.skip('no hay Python en el PATH');
  const r = spawnSync(py[0], [...py[1], ruta('.claude/skills/fotos-producto/scripts/traer.py'), 'autocheck'],
    { encoding: 'utf8', env: { ...process.env, PYTHONIOENCODING: 'utf-8' } });
  assert.equal(r.status, 0, `autocheck falló:\n${r.stdout}\n${r.stderr}`);
  assert.match(r.stdout, /comunidad: autocheck OK/);
  assert.match(r.stdout, /ya traída/, 'la segunda corrida debe saltar la foto ya traída');
  assert.doesNotMatch(r.stdout, /REMOTOS/, 'el autocheck no debe tocar lo remoto');
});

test('traer.py comunidad: por defecto lee lo local y lo remoto exige --remote', () => {
  const src = leer('.claude/skills/fotos-producto/scripts/traer.py');
  assert.match(src, /modo = "--remote" if "--remote" in sys\.argv else "--local"/);
  assert.match(src, /def comunidad\(destino=None, modo="--local"/);
  // Lo que no puede escribir (put/delete en R2, UPDATE/DELETE en D1) lo rechaza `_solo_lectura`,
  // y el autocheck de arriba lo comprueba con cada comando prohibido.
  assert.match(src, /def _solo_lectura\(args\)/);
  assert.match(src, /_solo_lectura\(args\)\s+r = subprocess\.run/, '_wrangler debe validar antes de lanzar');
});
