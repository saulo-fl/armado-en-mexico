// Armado en México — Copyright (C) 2026 Saulo Flores León
// SPDX-License-Identifier: AGPL-3.0-or-later
// Software libre bajo AGPL-3.0. Sujeto además a los términos adicionales
// (§7 c, e) de TERMINOS-ADICIONALES.md, en la raíz del repositorio.

// Fotos de ACCESORIO aportadas por la comunidad (dic-2026, sobre #536) —
// `node --test scripts/fotos-accesorios.test.mjs`.
// Los ids de accesorio (101-134, 201…) CHOCAN con los de arma: el accesorio 113 (Cargador .380
// ACP · Česká CZ) no es el arma 113. Aquí se fija que la entidad viaja con el id de punta a
// punta: validación (functions/api/_fotos.js), D1 (columna `entidad`, y el caso de que la
// migración aún no esté aplicada), admin, el aviso de la ficha y /aporta-fotos.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { transformSync } from '@babel/core';
import { onRequestPost as append } from '../functions/api/append/[domain].js';
import { onRequestGet as adminGet, onRequestPost as adminPost } from '../functions/api/admin/fotos.js';
import {
  CABECERA, FOTO_MIN_BYTES, ACC_ID_MIN, ACC_ID_MAX, ENTIDADES,
  accesorioIdValido, piezaDeMeta, normalizarMetaFoto,
} from '../functions/api/_fotos.js';
import { armaIdValido } from '../functions/api/_visitas.js';
import { d1Sqlite } from './d1-sqlite.mjs';

const ruta = (r) => fileURLToPath(new URL('../' + r, import.meta.url));
const leer = (r) => readFileSync(ruta(r), 'utf8');
const AHORA = Date.parse('2026-12-17T12:00:00.000Z');

// ── El catálogo real ─────────────────────────────────────────────────────────
function mundo() {
  const win = {};
  const ctx = vm.createContext({ window: win, console, URLSearchParams });
  ctx.global = win;
  for (const f of ['data-precios.js', 'data.js', 'data-accesorios.js', 'data-fotos-pendientes.js',
    'data-fotos-pendientes-accesorios.js', 'data-fotos-creditos.js', 'data-fotos-creditos-accesorios.js']) {
    vm.runInContext(leer('src/data/' + f), ctx, { filename: f });
  }
  vm.runInContext(leer('src/lib/fotos-credito.js'), ctx, { filename: 'fotos-credito.js' });
  return win;
}

test('el rango de ids de accesorio cubre todo el catálogo y el 113 choca de verdad con un arma', () => {
  const w = mundo();
  assert.ok(w.ACCESORIOS.length > 30, 'no se cargó data-accesorios.js');
  const fuera = [...w.ACCESORIOS.filter((a) => accesorioIdValido(a.id) !== a.id).map((a) => a.id)];
  assert.deepEqual(fuera, [], `ids de accesorio fuera de ${ACC_ID_MIN}-${ACC_ID_MAX}: amplía el rango en _fotos.js`);
  assert.ok(w.DB.some((a) => a.id === 113), 'el arma 113 existe');
  assert.ok(w.ACCESORIOS.some((a) => a.id === 113), 'el accesorio 113 existe');
  assert.equal(armaIdValido(113), 113);
  assert.equal(accesorioIdValido(113), 113);
});

test('accesorioIdValido: enteros del rango, nada más', () => {
  for (const bueno of [ACC_ID_MIN, 113, '113', ACC_ID_MAX]) assert.equal(accesorioIdValido(bueno), Number(bueno));
  for (const malo of [ACC_ID_MIN - 1, ACC_ID_MAX + 1, 0, -113, 113.5, '113abc', '', null, undefined, true, false, [113], {}, NaN, Infinity]) {
    assert.equal(accesorioIdValido(malo), null, `rechaza ${JSON.stringify(malo)}`);
  }
});

test('piezaDeMeta: la entidad decide qué campo de id vale; lo ambiguo se rechaza', () => {
  assert.deepEqual(piezaDeMeta({ armaId: 113 }), { ok: true, entidad: 'arma', id: 113 });
  assert.deepEqual(piezaDeMeta({ entidad: 'arma', armaId: 113 }), { ok: true, entidad: 'arma', id: 113 });
  assert.deepEqual(piezaDeMeta({ entidad: 'accesorio', accesorioId: 113 }), { ok: true, entidad: 'accesorio', id: 113 });
  const casos = [
    [{ entidad: 'municion', armaId: 1 }, 'entidad_invalida'],
    [{ entidad: 'ACCESORIO', accesorioId: 113 }, 'entidad_invalida'],
    [{ entidad: 'accesorio', armaId: 113 }, 'entidad_invalida'],
    [{ entidad: 'accesorio', armaId: 113, accesorioId: 113 }, 'entidad_invalida'],
    [{ armaId: 113, accesorioId: 113 }, 'entidad_invalida'],
    [{ accesorioId: 113 }, 'entidad_invalida'],
    [{ entidad: 'accesorio' }, 'accesorio_invalido'],
    [{ entidad: 'accesorio', accesorioId: 99 }, 'accesorio_invalido'],
    [{ entidad: 'accesorio', accesorioId: 1000 }, 'accesorio_invalido'],
    [{ entidad: 'arma' }, 'arma_invalida'],
  ];
  for (const [meta, error] of casos) assert.deepEqual(piezaDeMeta(meta), { ok: false, error }, JSON.stringify(meta));
  const n = normalizarMetaFoto({ entidad: 'accesorio', accesorioId: 113, firma: 'Fer', propia: true, licencia: true });
  assert.equal(n.ok, true);
  assert.deepEqual([n.value.entidad, n.value.id, n.value.armaId], ['accesorio', 113, undefined]);
});

// Propiedad: entidad × id en los bordes, contra un oráculo escrito aparte. Semilla impresa si falla.
function mulberry32(a) {
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
test('propiedad: entidad e id en los bordes (arma 1..5000, accesorio 100..999)', () => {
  const semilla = Number(process.env.PROPIEDADES_SEMILLA) || 113;
  const azar = mulberry32(semilla);
  const elige = (xs) => xs[Math.floor(azar() * xs.length)];
  const IDS = [0, 1, 99, 100, 113, 999, 1000, 5000, 5001, '113', '1e2', 113.5, null, undefined];
  let validas = 0;
  for (let i = 0; i < 600; i++) {
    const entidad = elige([undefined, 'arma', 'accesorio', 'otro']);
    const campo = elige(['armaId', 'accesorioId']);
    const id = elige(IDS);
    const meta = { firma: 'Ana', propia: true, licencia: true };
    if (entidad !== undefined) meta.entidad = entidad;
    if (id !== undefined) meta[campo] = id;
    // Oráculo: la entidad efectiva es 'arma' si no viene; su campo debe ser el suyo, y el id un
    // entero del rango de esa entidad (los ids numéricos en texto valen, '1e2' es 100).
    const ent = entidad === undefined ? 'arma' : entidad;
    const n = typeof id === 'string' ? Number(id) : id;
    const [min, max, suyo] = ent === 'arma' ? [1, 5000, 'armaId'] : [100, 999, 'accesorioId'];
    const esperado = (ent === 'arma' || ent === 'accesorio') && campo === suyo
      && id !== null && id !== undefined && Number.isInteger(n) && n >= min && n <= max;
    const r = normalizarMetaFoto(meta);
    if (esperado) validas++;
    assert.equal(r.ok, esperado, `semilla ${semilla}, caso ${i}: ${JSON.stringify(meta)} → ${JSON.stringify(r).slice(0, 80)}`);
    if (r.ok) assert.deepEqual([r.value.entidad, r.value.id], [ent, n], `semilla ${semilla}, caso ${i}`);
  }
  assert.ok(validas > 60 && validas < 400, `generador desbalanceado (${validas} válidas de 600), semilla ${semilla}`);
});

// ── El endpoint, sobre SQLite real ───────────────────────────────────────────
function r2Falso() {
  const objetos = new Map();
  return {
    objetos,
    async put(clave, valor) {
      const bytes = new Uint8Array(await new Response(valor).arrayBuffer());
      objetos.set(clave, { bytes });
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
const turnstile = async () => Response.json({ success: true, action: 'foto', hostname: 'armado.mx' });
const jpeg = () => { const b = new Uint8Array(FOTO_MIN_BYTES + 500); b.set([0xff, 0xd8, 0xff, 0xe0]); return b; };
const PRIMERA = { firma: 'Fer', propia: true, licencia: true, turnstile: 'tok' };
const ACC113 = { entidad: 'accesorio', accesorioId: 113 };
const ARMA113 = { armaId: 113 };

function entorno({ sinColumna = false } = {}) {
  const DB = d1Sqlite();
  if (sinColumna) DB.sqlite.exec('ALTER TABLE fotos_comunidad DROP COLUMN entidad');   // D1 de producción antes de migrar
  return { DB, FOTOS: r2Falso(), TURNSTILE_SECRET: 's', ALLOW_INSECURE_ADMIN: '1' };
}
async function subir(env, meta) {
  const cuerpo = jpeg();
  const request = new Request('https://armado.mx/api/append/fotos', {
    method: 'POST', body: cuerpo,
    headers: { 'Content-Type': 'image/jpeg', 'Content-Length': String(cuerpo.length), [CABECERA]: encodeURIComponent(JSON.stringify(meta)) },
  });
  const res = await append({ request, env, params: { domain: 'fotos' }, fetchFn: turnstile, ahora: AHORA });
  return { status: res.status, body: await res.json() };
}
const filas = (env) => env.DB.sqlite.prepare('SELECT * FROM fotos_comunidad ORDER BY id').all();
const listar = async (env) => (await adminGet({ request: new Request('http://localhost/api/admin/fotos?estado=todas'), env })).json();

test('el accesorio 113 y el arma 113 quedan como piezas distintas en D1 y en el admin', async () => {
  const env = entorno();
  const a = await subir(env, { ...ARMA113, ...PRIMERA });
  const c = await subir(env, { ...ACC113, ...PRIMERA });
  assert.deepEqual([a.status, c.status], [200, 200], JSON.stringify([a.body, c.body]));
  const porFolio = Object.fromEntries(filas(env).map((f) => [f.folio, f]));
  assert.deepEqual([porFolio[a.body.folio].entidad, porFolio[a.body.folio].arma_id], ['arma', 113]);
  assert.deepEqual([porFolio[c.body.folio].entidad, porFolio[c.body.folio].arma_id], ['accesorio', 113]);
  const d = await listar(env);
  assert.deepEqual(d.fotos.map((f) => f.entidad).sort(), ['accesorio', 'arma'], 'el admin devuelve la entidad');
  assert.ok(d.fotos.every((f) => !('ticket' in f) && !('clave' in f)));
  const apr = await (await adminPost({
    request: new Request('http://localhost/api/admin/fotos', { method: 'POST', body: JSON.stringify({ accion: 'aprobar', id: c.body.folio + '-1' }) }),
    env, ahora: AHORA,
  })).json();
  assert.deepEqual([apr.foto.estado, apr.foto.entidad], ['aprobada', 'accesorio']);
});

test('un envío es de UNA pieza: no se mezclan arma y accesorio con el mismo número, ni dos accesorios', async () => {
  const env = entorno();
  const c = await subir(env, { ...ACC113, ...PRIMERA });
  const sigueAcc = { folio: c.body.folio, ticket: c.body.ticket };
  let r = await subir(env, { ...ARMA113, ...sigueAcc });
  assert.deepEqual([r.status, r.body.error], [400, 'pieza_distinta'], 'folio de accesorio + foto del arma 113');
  r = await subir(env, { entidad: 'accesorio', accesorioId: 114, ...sigueAcc });
  assert.deepEqual([r.status, r.body.error], [400, 'pieza_distinta'], 'otro accesorio');
  r = await subir(env, { ...ACC113, ...sigueAcc });
  assert.equal(r.status, 200, 'la misma pieza sí');

  const a = await subir(env, { ...ARMA113, ...PRIMERA });
  const sigueArma = { folio: a.body.folio, ticket: a.body.ticket };
  r = await subir(env, { ...ACC113, ...sigueArma });
  assert.deepEqual([r.status, r.body.error], [400, 'pieza_distinta'], 'folio de arma + foto del accesorio 113');
  r = await subir(env, { armaId: 114, ...sigueArma });
  assert.deepEqual([r.status, r.body.error], [400, 'arma_distinta'], 'entre armas sigue siendo arma_distinta');
  assert.equal(filas(env).length, 3, 'solo las tres válidas');
  assert.equal(env.FOTOS.objetos.size, 3, 'lo rechazado no se queda en R2');
});

test('D1 sin la columna `entidad` (migración sin aplicar): armas como siempre, accesorios 503 claro', async () => {
  const env = entorno({ sinColumna: true });
  const a = await subir(env, { ...ARMA113, ...PRIMERA });
  assert.equal(a.status, 200, JSON.stringify(a.body));
  const sig = await subir(env, { ...ARMA113, folio: a.body.folio, ticket: a.body.ticket });
  assert.equal(sig.status, 200, 'la 2.ª foto de arma también');
  const c = await subir(env, { ...ACC113, ...PRIMERA });
  assert.deepEqual([c.status, c.body.error], [503, 'fotos_accesorio_no_disponible']);
  assert.equal(filas(env).length, 2);
  assert.equal(env.FOTOS.objetos.size, 2, 'la foto del accesorio no se queda huérfana en R2');
  const d = await listar(env);
  assert.deepEqual(d.fotos.map((f) => f.entidad), ['arma', 'arma'], 'el admin lee sin la columna y todo es arma');
  const apr = await (await adminPost({
    request: new Request('http://localhost/api/admin/fotos', { method: 'POST', body: JSON.stringify({ accion: 'aprobar', id: a.body.folio + '-1' }) }),
    env, ahora: AHORA,
  })).json();
  assert.deepEqual([apr.foto.estado, apr.foto.entidad], ['aprobada', 'arma']);
});

test('otro fallo de D1 al guardar un accesorio sigue siendo fotos_no_disponible (no se confunde con la migración)', async () => {
  const env = entorno();
  const real = env.DB.prepare;
  env.DB.prepare = (sql) => { if (/INSERT INTO fotos_comunidad/.test(sql)) throw new Error('D1 caída'); return real(sql); };
  const r = await subir(env, { ...ACC113, ...PRIMERA });
  assert.deepEqual([r.status, r.body.error], [503, 'fotos_no_disponible']);
  assert.equal(env.FOTOS.objetos.size, 0);
});

test('el esquema y la migración llevan la columna; la migración es aditiva y trae su comando', () => {
  for (const f of ['scripts/sql/schema.sql', 'scripts/sql/fotos-comunidad.sql']) {
    assert.match(leer(f), /entidad +TEXT NOT NULL DEFAULT 'arma'/, f);
  }
  const mig = leer('scripts/sql/fotos-comunidad-entidad.sql');
  assert.match(mig, /^ALTER TABLE fotos_comunidad ADD COLUMN entidad TEXT NOT NULL DEFAULT 'arma';$/m);
  assert.doesNotMatch(mig.replace(/^--.*$/gm, ''), /\b(DROP|DELETE|UPDATE)\b/i, 'solo añade');
  assert.match(mig, /wrangler@4 d1 execute armado-en-mexico --remote --yes --file=\.\/scripts\/sql\/fotos-comunidad-entidad\.sql/);
  assert.deepEqual([...ENTIDADES], ['arma', 'accesorio']);
});

// ── La web: aviso de la ficha, /aporta-fotos ─────────────────────────────────
function componentes() {
  const win = mundo();
  win.React = {
    createElement: (tipo, props, ...hijos) => ({ tipo, props: props || {}, hijos: hijos.flat(Infinity) }),
    Fragment: 'Fragment', useState: (v) => [typeof v === 'function' ? v() : v, () => {}], useEffect: () => {},
    useRef: (v) => ({ current: v }), useMemo: (f) => f(), useId: () => ':r0:', useCallback: (f) => f,
  };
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

test('la lista de accesorios pendientes: ids que existen, motivos conocidos, y el 113 conserva su foto', () => {
  const w = mundo();
  const porId = new Map(w.ACCESORIOS.map((a) => [a.id, a]));
  const MOTIVOS = new Set(['otro-producto', 'reemplazar', 'resolucion']);
  for (const [id, motivos] of Object.entries(w.AMX_FOTOS_PENDIENTES_ACC)) {
    assert.ok(porId.has(Number(id)), `#${id} no es un accesorio`);
    assert.ok(Array.isArray(motivos) && motivos.length && motivos.every((m) => MOTIVOS.has(m)), `#${id}: motivos ${motivos}`);
    assert.ok(!w.accesorioSinFoto(porId.get(Number(id))), `#${id} no tiene foto: ya cuenta como 'sin-foto' solo, sácalo de la lista`);
  }
  assert.deepEqual([...w.AMX_FOTOS_PENDIENTES_ACC[113]], ['otro-producto']);
  assert.equal(w.AMX_FOTOS_DETALLE_ACC[113], 'La foto actual es de un cargador de 9 mm, no del .380');
  assert.match(porId.get(113).img, /^imagenes\/accesorios\/113\.webp/, 'la foto actual del 113 se queda (Saulo)');
  for (const id of Object.keys(w.AMX_FOTOS_DETALLE_ACC)) assert.ok(w.AMX_FOTOS_PENDIENTES_ACC[id], `detalle de #${id} sin motivo`);
});

test('motivosFotoAccesorio: sin foto se detecta solo; la lista de armas no se cruza con la de accesorios', () => {
  const w = componentes();
  const acc113 = w.ACCESORIOS.find((a) => a.id === 113);
  assert.deepEqual([...w.amxMotivosFotoAccesorio(acc113)], ['otro-producto']);
  assert.deepEqual([...w.amxMotivosFotoAccesorio({ ...acc113, id: 114, img: '' })], ['sin-foto'], 'img vacío cuenta como sin foto');
  assert.deepEqual([...w.amxMotivosFotoAccesorio({ ...acc113, img: 'imagenes/silueta-cargador.webp' })], ['sin-foto']);
  const conFoto = w.ACCESORIOS.find((a) => !w.AMX_FOTOS_PENDIENTES_ACC[a.id] && !w.accesorioSinFoto(a));
  assert.deepEqual([...w.amxMotivosFotoAccesorio(conFoto)], [], 'con foto buena no pide nada');
  // Choque de ids: el arma 113 se juzga por la lista de ARMAS, nunca por la de accesorios.
  w.AMX_FOTOS_PENDIENTES = {};
  const arma113 = w.DB.find((a) => a.id === 113);
  assert.deepEqual([...w.amxMotivosFoto(arma113)], w.armaSinFoto && w.armaSinFoto(arma113) ? ['sin-foto'] : []);
  w.AMX_FOTOS_PENDIENTES_ACC = {};
  assert.deepEqual([...w.amxMotivosFotoAccesorio(acc113)], [], 'sin entrada en la lista de accesorios, el 113 no pide nada');
});

test('el aviso de la ficha del accesorio 113: su texto y el enlace con ?accesorio=113', () => {
  const w = componentes();
  const acc113 = w.ACCESORIOS.find((a) => a.id === 113);
  const aviso = w.AvisoFoto({ accesorio: acc113 });
  const texto = aplana(aviso);
  assert.match(texto, /^¿Tienes este accesorio\? Ayúdanos con su foto/);
  assert.match(texto, /La foto actual es de un cargador de 9 mm, no del \.380\./);
  assert.deepEqual(enlaces(aviso), ['/aporta-fotos?accesorio=113']);
  assert.equal(aviso.props['aria-label'], 'Aportar una foto de este accesorio');
  // El de arma no cambia: mismo título y su ?arma=.
  w.AMX_FOTOS_PENDIENTES = { 5: ['izquierda'] };
  const arma5 = w.DB.find((a) => a.id === 5);
  const avisoArma = w.AvisoFoto({ arma: arma5 });
  assert.match(aplana(avisoArma), /^¿Tienes esta arma\? Ayúdanos con su foto.*Esta ficha pide una foto mejor: la foto actual mira a la izquierda\./);
  assert.deepEqual(enlaces(avisoArma), ['/aporta-fotos?arma=5']);
  // Un accesorio con foto buena no pinta nada.
  const conFoto = w.ACCESORIOS.find((a) => !w.AMX_FOTOS_PENDIENTES_ACC[a.id] && !w.accesorioSinFoto(a));
  assert.equal(w.AvisoFoto({ accesorio: conFoto }), null);
});

test('/aporta-fotos: ?accesorio=113 abre el accesorio, no el arma 113 (y al revés)', () => {
  const w = componentes();
  const pre = (p, q) => w.amxPiezaPreseleccionada(p, q, w.DB, w.ACCESORIOS);
  const acc = pre(null, '?accesorio=113');
  assert.deepEqual([acc.entidad, acc.pieza.nombre], ['accesorio', 'Cargador .380 ACP · Česká CZ']);
  const arma = pre(null, '?arma=113');
  assert.deepEqual([arma.entidad, arma.pieza.id, arma.pieza.nombre], ['arma', 113, w.DB.find((a) => a.id === 113).nombre]);
  assert.notEqual(arma.pieza.nombre, acc.pieza.nombre);
  assert.equal(pre({ entidad: 'accesorio', id: 113 }, '').pieza, acc.pieza, 'la preselección del aviso');
  assert.equal(pre(113, '').entidad, 'arma', 'la preselección vieja (un número) es de arma');
  assert.equal(pre(null, '?accesorio=5'), null, 'el accesorio 5 no existe: no abre el arma 5');
  assert.equal(pre(null, '?accesorio='), null);
  assert.equal(pre({ entidad: 'municion', id: 1 }, ''), null);
  assert.equal(pre(null, ''), null);
});

test('/aporta-fotos lista los accesorios que piden foto, con las especificaciones de accesorio', () => {
  const w = componentes();
  w.useViewport = () => ({ isDesktop: false });
  w.CintaDymo = () => null;
  w.ArmaPolaroid = () => null;
  w.FormularioFoto = () => null;
  w.CreditosFotos = () => null;
  w.location = { search: '' };
  const pagina = aplana(w.AportaFotosScreen({}));
  assert.match(pagina, /Accesorios que necesitan foto/);
  // El conteo sale del catálogo (oráculo aparte del componente): cada alta sin foto lo sube.
  const n = w.ACCESORIOS.filter((a) => (w.AMX_FOTOS_PENDIENTES_ACC[a.id] || []).length || w.accesorioSinFoto(a)).length;
  assert.ok(n > 0);
  assert.ok(pagina.includes(`${n} ${n === 1 ? 'accesorio pide' : 'accesorios piden'} una foto`), `esperaba ${n} accesorio(s)`);
  assert.match(pagina, /Cargador \.380 ACP · Česká CZ.*Es otro producto/);
  assert.match(pagina, /Cómo debe ser la foto de un accesorio/);
  for (const spec of ['La pieza sola, sin el arma,', 'Fondo liso y claro', 'Al menos 2000 px de lado mayor', 'sin filtros, zoom digital ni marca de agua',
    'Del modelo y calibre exactos de la ficha.', 'La foto es tuya', 'CC BY-SA 4.0']) {
    assert.ok(pagina.includes(spec), `falta «${spec}»`);
  }
});

test('el formulario de accesorio manda entidad + accesorioId, nunca armaId', () => {
  const jsx = leer('src/components/aporta-foto.jsx');
  assert.match(jsx, /const idMeta = esAcc \? \{ entidad: 'accesorio', accesorioId: pieza\.id \} : \{ armaId: pieza\.id \};/);
  assert.match(jsx, /\? \{ \.\.\.idMeta, firma: firma\.trim\(\)/);
  assert.match(jsx, /: \{ \.\.\.idMeta, folio: envio\.current\.folio, ticket: envio\.current\.ticket \}/);
});

test('créditos de accesorio: mapa aparte, por id de accesorio', () => {
  const w = mundo();
  w.AMX_FOTOS_CREDITO = {};
  w.AMX_FOTOS_CREDITO_ACC = { 113: { firma: 'Fer', github: 'fer-gh', folio: 'AMX-F' } };
  assert.equal(w.amxCreditoFoto(113), null, 'el crédito del accesorio 113 no se le pone al arma 113');
  assert.equal(w.amxCreditoFotoAccesorio(113).href, 'https://github.com/fer-gh');
  assert.deepEqual([...w.amxFotosAccConCredito().map((x) => x.accesorio.id)], [113]);
  assert.match(w.amxCreditoFotoAccesorioHtml(113, (s) => s), /Foto: <a href="https:\/\/github\.com\/fer-gh"/);
  const real = mundo();
  assert.deepEqual({ ...real.AMX_FOTOS_CREDITO_ACC }, {}, 'el mapa real empieza vacío (lo escribe accesorios.py aplicar)');
});

test('todo cableado: ficha de accesorio, index, admin, _headers, prerender', () => {
  const ficha = leer('src/screens/screens-accesorios.jsx');
  assert.match(ficha, /<window\.AvisoFoto accesorio=\{acc\} onNav=\{onNav\} \/>/);
  assert.match(ficha, /<window\.CreditoFoto accesorioId=\{acc\.id\} \/>/);
  const idx = leer('src/pages/index.html');
  const pos = (f) => idx.search(new RegExp(`src="${f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\?v=\\d{8}[a-z]"`));
  for (const f of ['data-fotos-pendientes-accesorios.js', 'data-fotos-creditos-accesorios.js']) {
    assert.ok(pos(f) > 0, `index.html no carga ${f} con ?v=`);
    assert.ok(pos(f) > pos('data-accesorios.js') && pos(f) < pos('aporta-foto.js'), `${f} va tras data-accesorios y antes de aporta-foto`);
  }
  const admin = leer('src/pages/admin.html');
  const apos = (f) => admin.search(new RegExp(`src="${f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\?v=`));
  assert.ok(apos('data-accesorios.js') > apos('data.js') && apos('data-accesorios.js') < apos('admin.js'), 'el admin nombra los accesorios');
  assert.match(leer('src/admin.jsx'), /f\.entidad === 'accesorio'/);
  const cab = leer('public/_headers').replace(/\r\n/g, '\n');
  for (const f of ['/data-fotos-pendientes-accesorios.js', '/data-fotos-creditos-accesorios.js']) {
    assert.ok(cab.includes(f + '\n  Cache-Control: public, max-age=0, must-revalidate'), `_headers no revalida ${f}`);
  }
  const pre = leer('scripts/build-prerender.mjs');
  assert.match(pre, /'data-fotos-creditos-accesorios\.js'/);
  assert.match(pre, /win\.amxCreditoFotoAccesorioHtml\(c\.id, esc\)/);
});

test('traer.py comunidad separa carpetas y accesorios.py escribe el crédito aparte', () => {
  const traer = leer('.claude/skills/fotos-producto/scripts/traer.py');
  assert.match(traer, /FUENTE_ACC = _PROY \/ "Catalogo de Armas" \/ "accesorios-fuente"/);
  assert.match(traer, /carpetas = \{"arma": destino, "accesorio": destino_acc\}/);
  assert.match(traer, /SQL_APROBADAS_SIN_ENTIDAD/);
  assert.match(traer, /\n        comunidad\(carpeta, modo, lista="--lista" in sys\.argv/, 'la CLI llama a comunidad() con --carpeta-acc');
  assert.match(traer, /destino_acc=carpeta_acc\)/);
  const acc = leer('.claude/skills/fotos-producto/scripts/accesorios.py');
  assert.match(acc, /fotos\.creditos_texto\(texto, mapa, "AMX_FOTOS_CREDITO_ACC"\)/);
  assert.match(acc, /cambios = actualizar_creditos\(list\(zip\(stems, ids\)\)\)/);
});
