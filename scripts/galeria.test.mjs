// Armado en México — Copyright (C) 2026 Saulo Flores León
// SPDX-License-Identifier: AGPL-3.0-or-later
// Software libre bajo AGPL-3.0. Sujeto además a los términos adicionales
// (§7 c, e) de TERMINOS-ADICIONALES.md, en la raíz del repositorio.

// Galería de la ficha (tira de contactos, 10-dic-2026) — `node --test scripts/galeria.test.mjs`.
// Datos: src/data/data-galeria.js (window.AMX_GALERIA); forma: src/lib/galeria-fotos.js;
// componente: src/components/galeria.jsx.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { transformSync } from '@babel/core';

const ruta = (r) => fileURLToPath(new URL('../' + r, import.meta.url));
const leer = (r) => readFileSync(ruta(r), 'utf8');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Un `window` con los datos reales; `galeria` sustituye el mapa de armas si se da, y `otros`
// ({ acc, mun }) los de accesorios y municiones.
function mundo(galeria, otros = {}) {
  const win = {};
  const ctx = vm.createContext({ window: win, console, URL });
  for (const f of ['src/data/data-precios.js', 'src/data/data.js', 'src/data/data-accesorios.js',
    'src/data/data-municiones.js', 'src/data/data-galeria.js', 'src/data/data-galeria-accesorios.js',
    'src/data/data-galeria-municiones.js']) {
    vm.runInContext(leer(f), ctx, { filename: f });
  }
  if (galeria) win.AMX_GALERIA = galeria;
  if (otros.acc) win.AMX_GALERIA_ACC = otros.acc;
  if (otros.mun) win.AMX_GALERIA_MUN = otros.mun;
  vm.runInContext(leer('src/lib/galeria-fotos.js'), ctx, { filename: 'galeria-fotos.js' });
  return win;
}

// Lo que se exige al mapa; se usa con el real y, para probar que sabe fallar, con uno roto.
function problemas(mapa, db, existe) {
  const ids = new Set(db.map((a) => a.id));
  const malos = [];
  const vistas = new Set();
  for (const [clave, lista] of Object.entries(mapa)) {
    if (!ids.has(Number(clave))) { malos.push(`${clave}: no existe en data.js`); continue; }
    if (!Array.isArray(lista) || !lista.length) { malos.push(`${clave}: lista vacía`); continue; }
    let yaComunidad = false;
    lista.forEach((f, k) => {
      const q = `${clave}[${k}]`;
      if (!/^galeria\/[a-z0-9][a-z0-9-]*\.(webp|jpg|png)$/.test(String(f.img || ''))) malos.push(`${q}: img inválida (${f.img})`);
      else {
        if (!existe('public/imagenes/' + f.img)) malos.push(`${q}: falta public/imagenes/${f.img}`);
        if (!existe('public/imagenes/400/' + f.img)) malos.push(`${q}: falta la miniatura 400/${f.img}`);
        if (vistas.has(f.img)) malos.push(`${q}: ${f.img} repetida`);
        vistas.add(f.img);
      }
      if (!String(f.autor || '').trim()) malos.push(`${q}: sin autor`);
      if (!String(f.alt || '').trim()) malos.push(`${q}: sin alt`);
      if (f.nota != null && !(typeof f.nota === 'string' && f.nota.trim().length >= 20 && f.nota.length <= 200)) {
        malos.push(`${q}: nota de 20 a 200 caracteres`);
      }
      if (f.tipo === 'fabricante') {
        if (yaComunidad) malos.push(`${q}: fabricante después de comunidad (van primero las del fabricante)`);
        if (!/^https:\/\/[^\s]+$/.test(String(f.url || ''))) malos.push(`${q}: fabricante sin url https de origen`);
        if (!['prensa', 'producto'].includes(f.origen)) malos.push(`${q}: origen debe ser prensa o producto`);
      } else if (f.tipo === 'comunidad') {
        yaComunidad = true;
        if (!/^AMX-[A-Z0-9]{6}$/.test(String(f.folio || ''))) malos.push(`${q}: comunidad sin folio AMX-XXXXXX`);
        if (f.github && !/^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/.test(f.github)) malos.push(`${q}: github inválido`);
      } else malos.push(`${q}: tipo inválido (${f.tipo})`);
    });
  }
  return malos;
}

const existeEnRepo = (r) => existsSync(ruta(r));

test('el mapa real: cada arma existe, cada foto está en disco con su miniatura y su crédito', () => {
  const win = mundo();
  assert.equal(typeof win.AMX_GALERIA, 'object', 'data-galeria.js no define AMX_GALERIA');
  assert.deepEqual([...problemas(win.AMX_GALERIA, win.DB, existeEnRepo)], []);
});

test('accesorios y municiones: su mapa existe, cada id es del catálogo y cada foto lleva su prefijo', () => {
  const win = mundo();
  assert.ok(Array.isArray(win.ACCESORIOS) && win.ACCESORIOS.length > 0, 'data-accesorios.js no cargó');
  assert.ok(Array.isArray(win.MUNICIONES) && win.MUNICIONES.length > 0, 'data-municiones.js no cargó');
  for (const [mapa, db, pref] of [[win.AMX_GALERIA_ACC, win.ACCESORIOS, 'acc-'], [win.AMX_GALERIA_MUN, win.MUNICIONES, 'mun-']]) {
    assert.equal(typeof mapa, 'object');
    assert.deepEqual([...problemas(mapa, db, existeEnRepo)], []);
    for (const [clave, lista] of Object.entries(mapa)) {
      for (const f of lista) assert.ok(String(f.img).startsWith(`galeria/${pref}${clave}-`), `${f.img}: debe llamarse galeria/${pref}${clave}-<n>`);
    }
  }
});

test('amxGaleria por colección: el mismo id lee el mapa que le toca', () => {
  const foto = (img, alt) => ({ img, tipo: 'fabricante', autor: 'X', url: 'https://x.com/p', origen: 'producto', alt });
  const win = mundo({ 101: [foto('galeria/101-1.webp', 'arma')] },
    { acc: { 101: [foto('galeria/acc-101-1.webp', 'accesorio')] }, mun: { 101: [foto('galeria/mun-101-1.webp', 'municion')] } });
  assert.equal(win.amxGaleria(101)[0].alt, 'arma');
  assert.equal(win.amxGaleria(101, 'arma')[0].alt, 'arma');
  assert.equal(win.amxGaleria(101, 'accesorio')[0].alt, 'accesorio');
  assert.equal(win.amxGaleria(101, 'municion')[0].alt, 'municion');
  assert.equal(win.amxGaleria(101, 'otra').length, 0);
  assert.match(win.amxGaleriaHtml(101, esc, 'municion'), /mun-101-1\.webp/);
});

test('la revisión del mapa sabe fallar', () => {
  const win = mundo();
  const roto = {
    999999: [{ img: 'galeria/x.webp', tipo: 'comunidad', autor: 'Ana', folio: 'AMX-AAAAAA', alt: 'x' }],
    57: [
      { img: 'galeria/no-existe.webp', tipo: 'comunidad', autor: 'Ana', folio: 'AMX-AAAAAA', alt: 'x' },
      { img: '../fuera.webp', tipo: 'fabricante', autor: '', url: 'http://x', origen: 'blog' },
      { img: 'galeria/57-1.webp', tipo: 'otro', autor: 'X', alt: 'x' },
      { img: 'galeria/57-2.webp', tipo: 'comunidad', autor: 'Ana', folio: 'AMX-AAAAAA', alt: 'x', nota: 'corta' },
    ],
  };
  const m = problemas(roto, win.DB, existeEnRepo).join('\n');
  for (const r of [/999999: no existe/, /falta public\/imagenes\/galeria\/no-existe/, /img inválida/, /sin autor/,
    /sin alt/, /fabricante después de comunidad/, /sin url https/, /origen debe ser/, /tipo inválido/, /nota de 20 a 200/]) {
    assert.match(m, r);
  }
});

test('amxGaleria: fabricante primero, descarta lo mal formado, enlaces y dominio', () => {
  const win = mundo({
    5: [
      { img: 'galeria/c1.webp', tipo: 'comunidad', autor: 'Ana', github: 'ana-gh', folio: 'AMX-AAAAAA', alt: 'a' },
      { img: 'galeria/f1.webp', tipo: 'fabricante', autor: 'CZ', url: 'https://www.czfirearms.com/p', origen: 'prensa', alt: 'b' },
      { img: 'galeria/c2.webp', tipo: 'comunidad', autor: 'Beto', github: 'no válido!', folio: 'AMX-BBBBBB' },
      { img: '../../etc.webp', tipo: 'fabricante', autor: 'X', url: 'https://x.com' },
      { img: 'galeria/f2.webp', tipo: 'fabricante', autor: '  ', url: 'https://x.com' },
      { img: 'galeria/f3.webp', tipo: 'fabricante', autor: 'CZ', url: 'https://czub.cz/a', origen: 'producto' },
    ],
  });
  const g = win.amxGaleria(5);
  assert.deepEqual([...g].map((f) => f.img), ['galeria/f1.webp', 'galeria/f3.webp', 'galeria/c1.webp', 'galeria/c2.webp']);
  assert.equal(g[0].fuente, 'czfirearms.com');
  assert.equal(g[0].href, 'https://www.czfirearms.com/p');
  assert.equal(g[0].tipoTexto, 'Fabricante');
  assert.equal(g[0].src, 'imagenes/galeria/f1.webp');
  assert.equal(g[0].miniatura, 'imagenes/400/galeria/f1.webp');
  assert.equal(g[2].href, 'https://github.com/ana-gh');
  assert.equal(g[2].fuente, '');
  assert.equal(g[3].href, null, 'github inválido: sin enlace');
  assert.equal(g[3].alt, 'Foto de Beto', 'sin alt usa uno genérico');
  assert.equal(win.amxGaleria(77777).length, 0);
});

test('el HTML del prerender: figura por foto, crédito escapado; nada si no hay fotos', () => {
  const win = mundo({
    5: [{ img: 'galeria/c1.webp', tipo: 'comunidad', autor: 'Ana <script>', folio: 'AMX-AAAAAA', alt: 'a "b"' }],
  });
  const h = win.amxGaleriaHtml(5, esc);
  assert.match(h, /<h2>Galería<\/h2>/);
  assert.match(h, /<img src="\/imagenes\/galeria\/c1\.webp" alt="a &quot;b&quot;" loading="lazy">/);
  assert.match(h, /Fuente: Comunidad · Ana &lt;script&gt;/);
  assert.doesNotMatch(h, /<script\b/i);
  assert.equal(win.amxGaleriaHtml(77777, esc), '');
});

const NOTA = 'La foto es la versión de EE. UU. con miras <AmeriGlo>; la ficha es la de punto rojo.';

test('nota de fiabilidad: viaja en amxGaleria, sale en el prerender escapada y en la ficha con su botón', () => {
  const datos = {
    5: [
      { img: 'galeria/f1.webp', tipo: 'fabricante', autor: 'Taurus', url: 'https://www.taurususa.com/p', origen: 'producto', alt: 'uno', nota: NOTA },
      { img: 'galeria/f2.webp', tipo: 'fabricante', autor: 'Taurus', url: 'https://www.taurususa.com/p', origen: 'producto', alt: 'dos' },
    ],
  };
  const win = mundo(datos);
  const g = win.amxGaleria(5);
  assert.equal(g[0].nota, NOTA);
  assert.equal(g[1].nota, null);
  const h = win.amxGaleriaHtml(5, esc);
  assert.match(h, /Variante por verificar: La foto es la versión de EE\. UU\. con miras &lt;AmeriGlo&gt;/);
  assert.equal((h.match(/Variante por verificar/g) || []).length, 1);

  const f = montar(datos)({ armaId: 5 });
  const nota = () => buscar(f.arbol(), (n) => n.tipo === 'p' && n.props.className === 'amx-galeria-nota')[0];
  assert.match(texto(nota()), /^Variante por verificar\. La foto es la versión de EE\. UU\..*¿Sabes cuál es\? Ayúdanos a corregirla/);
  assert.equal(buscar(nota(), (n) => n.tipo === 'button').length, 1);
  const cuadros = buscar(f.arbol(), (n) => n.tipo === 'button' && n.props.className === 'amx-galeria-cuadro');
  assert.match(cuadros[0].props['aria-label'], /variante por verificar$/);
  cuadros[1].props.onClick();
  assert.equal(nota(), undefined, 'la foto sin nota no pinta el aviso');
});

// ── El componente, con un React de mentira que sí guarda estado ─────────────
function montar(galeria) {
  const win = mundo(galeria);
  let estado = [], pos = 0, raiz = null, props = null;
  const React = {
    createElement: (tipo, p, ...hijos) => ({ tipo, props: p || {}, hijos: hijos.flat(Infinity) }),
    Fragment: 'Fragment',
    useState: (v) => {
      const k = pos++;
      if (!(k in estado)) estado[k] = v;
      return [estado[k], (n) => { estado[k] = typeof n === 'function' ? n(estado[k]) : n; pintar(); }];
    },
    useRef: (v) => { const k = pos++; if (!(k in estado)) estado[k] = { current: v }; return estado[k]; },
  };
  win.React = React;
  win.CintaDymo = ({ children, id }) => ({ tipo: 'h2', props: { id }, hijos: [children] });
  const { code } = transformSync(leer('src/components/galeria.jsx'), { filename: 'galeria.jsx', configFile: ruta('babel.config.json') });
  vm.runInContext(code, vm.createContext(Object.assign(win, { window: win, console })));
  const expandir = (n) => {
    if (n == null || typeof n !== 'object') return n;
    if (typeof n.tipo === 'function') return expandir(n.tipo(n.props));
    return { ...n, hijos: (n.hijos || []).map(expandir) };
  };
  function pintar() { pos = 0; raiz = expandir(win.GaleriaFicha(props)); }
  return (p) => { props = p; pintar(); return { arbol: () => raiz }; };
}
const buscar = (n, f, a = []) => {
  if (!n || typeof n !== 'object') return a;
  if (f(n)) a.push(n);
  (n.hijos || []).forEach((x) => buscar(x, f, a));
  return a;
};
const texto = (n) => (n == null || n === false) ? '' : typeof n !== 'object' ? String(n) : (n.hijos || []).map(texto).join('');

const TRES = {
  5: [
    { img: 'galeria/f1.webp', tipo: 'fabricante', autor: 'CZ', url: 'https://www.czfirearms.com/p', origen: 'prensa', alt: 'uno' },
    { img: 'galeria/f2.webp', tipo: 'fabricante', autor: 'CZ', url: 'https://www.czfirearms.com/q', origen: 'producto', alt: 'dos' },
    { img: 'galeria/c1.webp', tipo: 'comunidad', autor: 'Ana', folio: 'AMX-AAAAAA', alt: 'tres' },
  ],
};

test('el componente: miniatura marcada, cambia de foto al tocar, con flechas y al deslizar', () => {
  const g = montar(TRES)({ armaId: 5 })
  const grande = () => buscar(g.arbol(), (n) => n.tipo === 'img' && n.props.srcSet)[0];
  const cuadros = () => buscar(g.arbol(), (n) => n.tipo === 'button');
  const seccion = () => g.arbol();

  assert.equal(seccion().tipo, 'section');
  assert.equal(grande().props.alt, 'uno');
  assert.equal(cuadros().length, 3);
  assert.deepEqual(cuadros().map((b) => b.props['aria-pressed']), ['true', 'false', 'false']);
  assert.match(texto(buscar(g.arbol(), (n) => n.tipo === 'figcaption')[0]), /^Fuente: Fabricante · CZ · czfirearms\.com$/);

  cuadros()[2].props.onClick();
  assert.equal(grande().props.alt, 'tres');
  assert.deepEqual(cuadros().map((b) => b.props['aria-pressed']), ['false', 'false', 'true']);
  assert.match(texto(buscar(g.arbol(), (n) => n.tipo === 'figcaption')[0]), /^Fuente: Comunidad · Ana$/);
  assert.equal(buscar(g.arbol(), (n) => n.tipo === 'a').length, 0, 'sin GitHub no hay enlace');

  const tecla = (key) => seccion().props.onKeyDown({ key, preventDefault() {} });
  tecla('ArrowRight');
  assert.equal(grande().props.alt, 'uno', 'de la última a la primera');
  tecla('ArrowLeft');
  assert.equal(grande().props.alt, 'tres');

  const fig = () => buscar(g.arbol(), (n) => n.tipo === 'figure')[0];
  const deslizar = (dx, dy = 0) => {
    fig().props.onTouchStart({ touches: [{ clientX: 200, clientY: 100 }] });
    fig().props.onTouchEnd({ changedTouches: [{ clientX: 200 + dx, clientY: 100 + dy }] });
  };
  deslizar(-80);
  assert.equal(grande().props.alt, 'uno', 'deslizar a la izquierda = siguiente');
  deslizar(80);
  assert.equal(grande().props.alt, 'tres', 'deslizar a la derecha = anterior');
  deslizar(-20);
  assert.equal(grande().props.alt, 'tres', 'un toque corto no cambia');
  deslizar(-60, 120);
  assert.equal(grande().props.alt, 'tres', 'un desplazamiento vertical no cambia');
});

test('el componente: una sola foto sin tira; sin fotos no pinta nada', () => {
  const una = montar({ 5: [TRES[5][0]] })({ armaId: 5 }).arbol();
  assert.equal(buscar(una, (n) => n.tipo === 'button').length, 0);
  assert.equal(buscar(una, (n) => n.tipo === 'img').length, 1);
  assert.equal(montar({})({ armaId: 5 }).arbol(), null);
});

// ── Que todo esté cableado ───────────────────────────────────────────────────
test('la ficha monta la galería antes de la vitrina; prerender, index y _headers la conocen', () => {
  const ficha = leer('src/screens/screens-2.jsx');
  const pg = ficha.indexOf('<window.GaleriaFicha armaId={arma.id}');
  assert.ok(pg > 0, 'la ficha no monta GaleriaFicha');
  assert.ok(pg < ficha.indexOf('id="ficha-vitrina"'), 'la galería va antes de «Munición y accesorios»');
  assert.ok(pg > ficha.indexOf('amx-carpeta-historial'), 'la galería va después de la carpeta');
  const pre = leer('scripts/build-prerender.mjs');
  assert.match(pre, /'data-galeria\.js'/);
  assert.match(pre, /galeria-fotos\.js/);
  assert.match(pre, /win\.amxGaleriaHtml\(a\.id, esc\)/);
  const idx = leer('src/pages/index.html');
  const pos = (f) => idx.search(new RegExp(`src="${f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\?v=\\d{8}[a-z]"`));
  for (const f of ['data-galeria.js', 'galeria-fotos.js', 'galeria.js']) assert.ok(pos(f) > 0, `index.html no carga ${f} con ?v=`);
  assert.ok(pos('data-galeria.js') < pos('galeria-fotos.js') && pos('galeria-fotos.js') < pos('galeria.js'));
  assert.ok(pos('galeria.js') < pos('screens-2.js'));
  const cabeceras = leer('public/_headers').replace(/\r\n/g, '\n');
  for (const f of ['/data-galeria.js', '/galeria-fotos.js', '/galeria.js'])
    assert.ok(cabeceras.includes(f + '\n  Cache-Control: public, max-age=0, must-revalidate'), `_headers no revalida ${f}`);
});

test('accesorios y municiones montan la galería tras su carpeta; prerender, index y _headers la conocen', () => {
  for (const [f, prop] of [['src/screens/screens-accesorios.jsx', 'id={acc.id} coleccion="accesorio"'],
    ['src/screens/screens-municiones.jsx', 'id={mun.id} coleccion="municion"']]) {
    const s = leer(f);
    const pg = s.indexOf(`<window.GaleriaFicha ${prop}`);
    assert.ok(pg > 0, `${f} no monta GaleriaFicha`);
    assert.ok(pg < s.indexOf('id="ficha-opiniones"'), `${f}: la galería va antes de las opiniones`);
  }
  const pre = leer('scripts/build-prerender.mjs');
  assert.match(pre, /'data-galeria-accesorios\.js'/);
  assert.match(pre, /'data-galeria-municiones\.js'/);
  assert.match(pre, /win\.amxGaleriaHtml\(c\.id, esc, 'accesorio'\)/);
  assert.match(pre, /win\.amxGaleriaHtml\(m\.id, esc, 'municion'\)/);
  const idx = leer('src/pages/index.html');
  const pos = (f) => idx.search(new RegExp(`src="${f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\?v=\\d{8}[a-z]"`));
  for (const f of ['data-galeria-accesorios.js', 'data-galeria-municiones.js']) {
    assert.ok(pos(f) > 0, `index.html no carga ${f} con ?v=`);
    assert.ok(pos(f) < pos('galeria-fotos.js'), `${f} va antes de galeria-fotos.js`);
  }
  const cabeceras = leer('public/_headers').replace(/\r\n/g, '\n');
  for (const f of ['/data-galeria-accesorios.js', '/data-galeria-municiones.js'])
    assert.ok(cabeceras.includes(f + '\n  Cache-Control: public, max-age=0, must-revalidate'), `_headers no revalida ${f}`);
});
