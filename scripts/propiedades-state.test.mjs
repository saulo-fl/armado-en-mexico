// Propiedades de GET /api/state público (functions/api/state.js).
//
// Desde el 30-nov-2026 la reconstrucción del snapshot se arma en BYTES (para bajar la CPU de
// 8.7 a 4.4 ms). Estas propiedades vigilan que eso no cambie NADA de lo que recibe el
// visitante: con cualquier contenido (acentos, emoji, comillas, filas corruptas), cualquier
// mezcla de piezas en caché y cualquier secuencia de escrituras, el cuerpo es idéntico byte a
// byte al que arma el algoritmo de referencia escrito aparte, nunca trae datos viejos y nunca
// trae un dominio privado.
//
//   PROPIEDADES_SEMILLA=7 PROPIEDADES_CASOS=500 node --test scripts/propiedades-state.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { onRequestGet, DOMINIOS_SNAPSHOT_PUBLICO } from '../functions/api/state.js';
import { ALL_DOMAINS } from '../functions/api/_lib.js';
import { d1Sqlite, cacheFalsa } from './d1-sqlite.mjs';

const SEMILLA = Number(process.env.PROPIEDADES_SEMILLA || 530);
const CASOS = Number(process.env.PROPIEDADES_CASOS || 150);

function mulberry32(a) {
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const elegir = (r, xs) => xs[Math.floor(r() * xs.length)];
// Lo que rompe una conversión texto↔bytes mal hecha: multibyte, emoji (par sustituto), comillas,
// barras, saltos de línea, el separador U+2028 y el carácter nulo escapado.
const LETRAS = [...'aZ09 ñáéíóúÜ«»—€¿¡', '😀', '🇲🇽', '"', '\\', '\n', '\u2028', '\u0000', '{', '}', ',', ':'];
const cadena = (r, n) => Array.from({ length: n }, () => elegir(r, LETRAS)).join('');
function valor(r, prof = 0) {
  const k = r();
  if (prof > 2 || k < 0.3) return elegir(r, [cadena(r, Math.floor(r() * 30)), Math.floor(r() * 1e6) / 100, true, null]);
  if (k < 0.65) return Array.from({ length: Math.floor(r() * 5) }, () => valor(r, prof + 1));
  return Object.fromEntries(Array.from({ length: Math.floor(r() * 5) }, () => [cadena(r, 1 + Math.floor(r() * 8)), valor(r, prof + 1)]));
}
// Texto de una fila: casi siempre JSON (objeto o array, a veces con espacios alrededor) y a veces
// basura que el servidor debe omitir.
function fila(r) {
  if (r() < 0.08) return elegir(r, ['', 'x', '"suelto"', '42', 'null', '{sin cerrar', '[1,2', ' ']);
  const v = r() < 0.5 ? [valor(r), valor(r)] : { a: valor(r), b: valor(r) };
  return elegir(r, ['', ' ', '\n']) + JSON.stringify(v) + elegir(r, ['', ' ', '\n']);
}
const pareceJson = (s) => {
  const a = s.trimStart()[0]; const z = s.trimEnd().slice(-1);
  return s.length >= 2 && ((a === '{' && z === '}') || (a === '[' && z === ']'));
};

// Referencia escrita aparte: el snapshot público como TEXTO, en orden de dominio, omitiendo lo
// que no parece JSON. Es el algoritmo de antes del 30-nov-2026.
function referencia(filas) {
  const partes = [...filas.entries()]
    .filter(([d, f]) => DOMINIOS_SNAPSHOT_PUBLICO.includes(d) && pareceJson(f.data))
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    .map(([d, f]) => JSON.stringify(d) + ':' + f.data);
  return Buffer.from('{' + partes.join(',') + '}', 'utf8');
}

async function pedir(DB, cache) {
  globalThis.caches = cache ? { default: cache } : undefined;
  const pendientes = [];
  const res = await onRequestGet({
    request: new Request('https://armado.mx/api/state'), env: { DB }, params: {}, waitUntil: (p) => pendientes.push(p),
  });
  const cuerpo = Buffer.from(await res.arrayBuffer());
  await Promise.all(pendientes);
  return { cuerpo, cacheHeader: res.headers.get('X-Amx-Cache') };
}

test('el snapshot público es idéntico byte a byte a la referencia, con cualquier caché y escrituras', async () => {
  const r = mulberry32(SEMILLA);
  let reconstrucciones = 0;
  let conPiezasEnCache = 0;
  for (let caso = 0; caso < CASOS; caso++) {
    const DB = d1Sqlite();
    const cache = r() < 0.9 ? cacheFalsa() : null; // a veces sin Cache API
    const filas = new Map();
    let reloj = 0;
    const escribir = (d) => {
      const f = { data: fila(r), updated_at: '2026-11-30T00:00:' + String(reloj++).padStart(2, '0') + '.000Z' };
      filas.set(d, f);
      DB.sembrar(d, f.data, f.updated_at);
    };
    // Dominios presentes: un subconjunto cualquiera, públicos y privados.
    for (const d of ALL_DOMAINS) if (r() < 0.7) escribir(d);
    const pasos = 1 + Math.floor(r() * 6);
    for (let paso = 0; paso < pasos; paso++) {
      // Lo que pasa entre dos visitas: nada, una escritura, la versión caduca (60 s) o la caché se vacía.
      const evento = elegir(r, ['nada', 'escritura', 'escritura', 'caduca', 'vacia']);
      if (evento === 'escritura') escribir(elegir(r, ALL_DOMAINS));
      if (cache && (evento === 'caduca' || evento === 'escritura')) {
        // En producción la escritura no purga nada: la versión vive 60 s. Se simula que pasaron.
        for (const k of [...cache.guardado.keys()]) if (k.includes('__version')) cache.guardado.delete(k);
      }
      if (cache && evento === 'vacia') cache.guardado.clear();
      const piezasAntes = cache ? [...cache.guardado.keys()].filter((k) => k.includes('__pieza')).length : 0;
      const { cuerpo, cacheHeader } = await pedir(DB, cache);
      const esperado = referencia(filas);
      try {
        assert.equal(cuerpo.compare(esperado), 0, 'cuerpo distinto de la referencia');
        const json = JSON.parse(cuerpo.toString('utf8'));
        for (const d of Object.keys(json)) assert.ok(DOMINIOS_SNAPSHOT_PUBLICO.includes(d), `dominio privado servido: ${d}`);
      } catch (e) {
        e.message = `semilla ${SEMILLA}, caso ${caso}, paso ${paso} (${evento}, ${cacheHeader}): ${e.message}\n`
          + `esperado ${esperado.toString('utf8').slice(0, 300)}\nrecibido ${cuerpo.toString('utf8').slice(0, 300)}`;
        throw e;
      }
      if (cacheHeader === 'MISS') { reconstrucciones++; if (piezasAntes) conPiezasEnCache++; }
    }
  }
  // Que la prueba de verdad pase por la ruta nueva, y con piezas de caché mezcladas con D1.
  assert.ok(reconstrucciones > CASOS, `reconstrucciones: ${reconstrucciones}`);
  assert.ok(conPiezasEnCache > CASOS / 3, `reconstrucciones con piezas en caché: ${conPiezasEnCache}`);
});

test('la copia guardada en caché es independiente de la respuesta', async () => {
  // Si la respuesta y la caché compartieran el búfer, leer o soltar una no debe alterar la otra.
  const DB = d1Sqlite();
  DB.sembrar('armas', JSON.stringify([{ nombre: 'Glock 19 «Gen 5» 😀' }]), '2026-11-30T00:00:00.000Z');
  DB.sembrar('pages', '{"faq":"¿Qué?"}', '2026-11-30T00:00:01.000Z');
  const cache = cacheFalsa();
  const primero = await pedir(DB, cache);
  assert.equal(primero.cacheHeader, 'MISS');
  const segundo = await pedir(DB, cache);
  assert.equal(segundo.cacheHeader, 'HIT');
  assert.equal(segundo.cuerpo.compare(primero.cuerpo), 0);
  assert.deepEqual(JSON.parse(segundo.cuerpo.toString('utf8')).armas[0].nombre, 'Glock 19 «Gen 5» 😀');
});
