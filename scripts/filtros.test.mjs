// Armado en México — Copyright (C) 2026 Saulo Flores León
// SPDX-License-Identifier: AGPL-3.0-or-later
// Software libre bajo AGPL-3.0. Sujeto además a los términos adicionales
// (§7 c, e) de TERMINOS-ADICIONALES.md, en la raíz del repositorio.

// Pruebas de src/lib/filtros.js — `node --test scripts/filtros.test.mjs`
// Va en scripts/ y no junto al módulo porque copiar-estaticos.mjs publica todo
// src/lib/. Los datos son FIJOS: una conciliación nueva no debe romper estas pruebas.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

globalThis.window = globalThis;
const archivo = fileURLToPath(new URL('../src/lib/filtros.js', import.meta.url));
vm.runInThisContext(readFileSync(archivo, 'utf8'), { filename: archivo });

const ARMAS = { paso: 1000, tope: 100000 };

test('límites: redondea al paso y, con tope, avisa de que hay precios por encima', () => {
  assert.deepEqual(window.amxLimitesPrecio([9927.55, 5293.99, 642032.73], ARMAS), { min: 5000, max: 100000, conTope: true });
  assert.deepEqual(window.amxLimitesPrecio([9927.55, 15413.34], ARMAS), { min: 9000, max: 16000, conTope: false });
  assert.deepEqual(window.amxLimitesPrecio([5.98, 406.19], { paso: 1 }), { min: 5, max: 407, conTope: false });
});

test('límites: sin precios, los precios 0 no cuentan y nunca un rango vacío', () => {
  assert.deepEqual(window.amxLimitesPrecio([], ARMAS), { min: 0, max: 100000, conTope: true });
  assert.deepEqual(window.amxLimitesPrecio([0, 0], { paso: 1 }), { min: 0, max: 1, conTope: false });
  assert.deepEqual(window.amxLimitesPrecio([0, 12000], ARMAS), { min: 12000, max: 13000, conTope: false });
  assert.deepEqual(window.amxLimitesPrecio([150000, 200000], ARMAS), { min: 100000, max: 101000, conTope: true });
});

test('dentro de precio: con el cursor alto en el tope no hay límite superior', () => {
  const conTope = { min: 5000, max: 100000, conTope: true };
  assert.equal(window.amxDentroDePrecio(642032.73, 5000, 100000, conTope), true);
  assert.equal(window.amxDentroDePrecio(642032.73, 5000, 99000, conTope), false);
  assert.equal(window.amxDentroDePrecio(4999, 5000, 100000, conTope), false);
  const sinTope = { min: 5, max: 407, conTope: false };
  assert.equal(window.amxDentroDePrecio(406.19, 5, 407, sinTope), true);
  assert.equal(window.amxDentroDePrecio(60.5, 10, 60, sinTope), false);
});

test('marcas: una mayor cada paso bonito de un quinto del rango, cuatro menores entre mayores, nunca más fino que el paso', () => {
  const armas = window.amxMarcasRegla(5000, 100000, 1000);
  assert.equal(armas.length, 24);
  assert.deepEqual(armas[0], { valor: 8000, mayor: false });
  assert.deepEqual(armas.filter((m) => m.mayor).map((m) => m.valor), [20000, 40000, 60000, 80000, 100000]);
  const cartucho = window.amxMarcasRegla(5, 407, 1);
  assert.deepEqual(cartucho.filter((m) => m.mayor).map((m) => m.valor), [100, 200, 300, 400]);
  assert.equal(cartucho.length, 20);
  assert.deepEqual(window.amxMarcasRegla(0, 12500, 1000).filter((m) => m.mayor).map((m) => m.valor), [0, 5000, 10000]);
  assert.deepEqual(window.amxMarcasRegla(10, 10, 1), []);

  // Rangos angostos: el paso bonito no debe repetir ni mentir etiquetas
  // (Bersa, Grand Power y .38 Special de la revisión final, 16-sep-2026).
  const bersa = window.amxMarcasRegla(12000, 13000, 1000).filter((m) => m.mayor).map((m) => m.valor);
  assert.deepEqual(bersa, [12000, 13000]);
  const grandPower = window.amxMarcasRegla(17000, 29000, 1000).filter((m) => m.mayor).map((m) => m.valor);
  assert.deepEqual(grandPower, [20000, 25000]);
  const calibre38 = window.amxMarcasRegla(13, 14, 1).filter((m) => m.mayor).map((m) => m.valor);
  assert.deepEqual(calibre38, [13, 14]);

  const limites = { conTope: false };
  for (const [valores, formato] of [[bersa, 'miles'], [grandPower, 'miles'], [calibre38, 'pesos']]) {
    const etiquetas = valores.map((v) => window.amxNumeroMarca(v, limites, formato));
    assert.equal(new Set(etiquetas).size, etiquetas.length, 'etiquetas de marca sin duplicados');
  }
});

test('rótulos del rango: la cinta del chip, la lectura grande y el número de la marca', () => {
  const conTope = { min: 5000, max: 100000, conTope: true };
  assert.equal(window.amxRotuloRango(10000, 30000, conTope, 'miles'), '$10k–$30k');
  assert.equal(window.amxRotuloRango(10000, 100000, conTope, 'miles'), '$10k–$100k+');
  assert.equal(window.amxRotuloRango(10, 60, { min: 5, max: 407, conTope: false }, 'pesos'), '$10–$60');
  assert.equal(window.amxLecturaRango(10000, 30000, conTope), '$10,000 — $30,000');
  assert.equal(window.amxLecturaRango(5000, 100000, conTope), '$5,000 — $100,000+');
  assert.equal(window.amxNumeroMarca(20000, conTope, 'miles'), '20k');
  assert.equal(window.amxNumeroMarca(100000, conTope, 'miles'), '100k+');
  assert.equal(window.amxNumeroMarca(100, { min: 5, max: 407, conTope: false }, 'pesos'), '$100');
});

test('conteo: singular y plural de verdad (antes decía «1 activos»)', () => {
  const armas = ['arma', 'armas'];
  assert.deepEqual(window.amxTextoConteo(242, 0, armas), { cifra: '242', resto: 'armas' });
  assert.deepEqual(window.amxTextoConteo(1, 1, armas), { cifra: '1', resto: 'arma · 1 filtro' });
  assert.deepEqual(window.amxTextoConteo(227, 2, armas), { cifra: '227', resto: 'armas · 2 filtros' });
  assert.deepEqual(window.amxTextoConteo(1234, 0, ['cartucho', 'cartuchos']), { cifra: '1,234', resto: 'cartuchos' });
});

test('precio numérico de un texto de inventario', () => {
  assert.equal(window.amxPrecioNumero('$9,927.55 MXN'), 9927.55);
  assert.equal(window.amxPrecioNumero('$26.08 MXN'), 26.08);
  assert.equal(window.amxPrecioNumero(''), 0);
  assert.equal(window.amxPrecioNumero(undefined), 0);
});

// ─── Los filtros del catálogo en la dirección (15-dic-2026, reporte web) ───
// Al volver de una ficha se perdían el calibre y la clasificación: ahora viajan en
// la consulta (?calibre=…). Ida y vuelta tienen que dar la misma selección.
const VALIDOS = {
  tipo: ['pistola', 'revolver', 'rifle'], calibre: ['.380 ACP', '9mm Parabellum', '.40 S&W', '12 GA'],
  sucursal: ['DCAM', 'OTCA'], disponible: ['si', 'no'], uso: ['domicilio', 'club'],
  avail: ['dcam', 'seguridad', 'ejercito'], marca: ['Glock', 'Smith & Wesson', 'Beretta'],
  mecanismo: ['semi', 'cerrojo'], era: ['clasico', 'moderno'],
};
const BASE_PISTOLAS = {
  query: '', tipo: 'pistola', calibre: 'all', sucursal: 'all', disponible: 'all', uso: 'all',
  avail: 'all', marca: 'all', mecanismo: 'all', era: 'all',
};

test('dirección: el caso del reporte (.380 ACP + uso civil en /pistolas) va y vuelve', () => {
  const sel = { ...BASE_PISTOLAS, calibre: '.380 ACP', avail: 'dcam', precio: null };
  const q = window.amxFiltrosAUrl(sel, BASE_PISTOLAS);
  assert.equal(q, '?calibre=.380+ACP&clasificacion=dcam');
  assert.deepEqual(window.amxFiltrosDeUrl(q, BASE_PISTOLAS, VALIDOS), sel);
});

test('dirección: sin cambios no hay consulta y lo que dice la ruta no se repite', () => {
  assert.equal(window.amxFiltrosAUrl({ ...BASE_PISTOLAS, precio: null }, BASE_PISTOLAS), '');
  // Quitar el tipo de la ruta sí se escribe: /pistolas?tipo=all
  assert.equal(window.amxFiltrosAUrl({ ...BASE_PISTOLAS, tipo: 'all', precio: null }, BASE_PISTOLAS), '?tipo=all');
});

test('dirección: búsqueda, precio y caracteres raros (&, espacios, acentos)', () => {
  const sel = { ...BASE_PISTOLAS, query: 'glock 19 & más', marca: 'Smith & Wesson', precio: [12000, 45000] };
  const q = window.amxFiltrosAUrl(sel, BASE_PISTOLAS);
  assert.deepEqual(window.amxFiltrosDeUrl(q, BASE_PISTOLAS, VALIDOS), sel);
});

test('dirección: lo desconocido o mal formado se ignora (enlace viejo o escrito a mano)', () => {
  const r = window.amxFiltrosDeUrl('?calibre=.45+Inventado&clasificacion=dcam&precio=9-1&tipo=<script>&zzz=1',
    BASE_PISTOLAS, VALIDOS);
  assert.deepEqual(r, { ...BASE_PISTOLAS, avail: 'dcam', precio: null });
  assert.deepEqual(window.amxFiltrosDeUrl('', BASE_PISTOLAS, VALIDOS), { ...BASE_PISTOLAS, precio: null });
  assert.deepEqual(window.amxFiltrosDeUrl(undefined, BASE_PISTOLAS, VALIDOS), { ...BASE_PISTOLAS, precio: null });
  assert.equal(window.amxFiltrosDeUrl('?q=' + 'x'.repeat(500), BASE_PISTOLAS, VALIDOS).query.length, 100);
});

// Propiedad: cualquier selección válida, sobre cualquier base, vuelve idéntica; y
// cualquier consulta basura solo produce valores válidos. Semilla impresa si falla.
function mulberry32(a) {
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
test('propiedad: ida y vuelta de los filtros por la dirección', () => {
  const semilla = Number(process.env.PROPIEDADES_SEMILLA) || 1215;
  const azar = mulberry32(semilla);
  const uno = (l) => l[Math.floor(azar() * l.length)];
  const TEXTOS = ['', 'glock', ' 9mm ', 'a&b=c', 'año ñ', '?#%+', 'x'.repeat(100)];
  const elegir = () => {
    const s = { query: uno(TEXTOS) };
    Object.keys(VALIDOS).forEach((k) => { s[k] = azar() < 0.4 ? 'all' : uno(VALIDOS[k]); });
    return s;
  };
  let conPrecio = 0, vacias = 0;
  for (let i = 0; i < 600; i++) {
    const base = elegir();
    // Uno de cada diez es la base tal cual: la consulta tiene que salir vacía.
    const sel = i % 10 === 0 ? { ...base } : elegir();
    // Precio en los bordes: 0, iguales, el tope de la regla y por encima.
    const lo = uno([0, 1000, 5000, 100000]);
    sel.precio = i % 10 === 0 || azar() < 0.5 ? null : [lo, lo + uno([0, 1000, 99000])];
    if (sel.precio) conPrecio++;
    const q = window.amxFiltrosAUrl(sel, base);
    if (!q) vacias++;
    const vuelta = window.amxFiltrosDeUrl(q, base, VALIDOS);
    assert.deepEqual(vuelta, sel, `semilla ${semilla}, caso ${i}: ${q}`);
    // Basura alrededor de la consulta buena: nunca rompe ni mete valores inválidos.
    const sucia = window.amxFiltrosDeUrl(q + '&' + uno(['tipo=ovni', 'precio=abc', 'calibre=', '%E0%A4%A']), base, VALIDOS);
    Object.keys(VALIDOS).forEach((k) => {
      assert.ok(sucia[k] === 'all' || VALIDOS[k].includes(sucia[k]), `semilla ${semilla}, caso ${i}: ${k}=${sucia[k]}`);
    });
  }
  // El generador tiene que cubrir los dos lados (con y sin precio, con y sin consulta).
  assert.ok(conPrecio > 200 && conPrecio < 400, `semilla ${semilla}: ${conPrecio} con precio`);
  assert.ok(vacias > 0, `semilla ${semilla}: ninguna selección igual a su base`);
});
