// Store.addReview espera al servidor (#530): la pantalla solo dice «en revisión» si el
// servidor la aceptó. Antes la copia local y el aviso iban por delante y el envío salía
// con fetch(...).catch(() => {}), sin mirar la respuesta.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const storeFile = fileURLToPath(new URL('../src/lib/store.js', import.meta.url));
const soporteFile = fileURLToPath(new URL('../src/lib/soporte.js', import.meta.url));
const COLA = 'amx_reviewsq_v1';

// Carga store.js en un sandbox; `responder(n)` decide la respuesta del n-ésimo envío.
function cargarStore(responder) {
  const mapa = new Map();
  const localStorage = {
    getItem: (k) => (mapa.has(k) ? mapa.get(k) : null),
    setItem: (k, v) => mapa.set(k, String(v)),
    removeItem: (k) => mapa.delete(k),
  };
  const envios = [];
  const fetch = async (url, init = {}) => {
    if (String(url).endsWith('/state')) return { ok: true, status: 200, json: async () => ({}) };
    envios.push({ url: String(url), body: JSON.parse(init.body) });
    return responder(envios.length);
  };
  const window = {
    DB: [], AMX_PRICE_HISTORY_SEED: {}, armaPlaceholder: () => '', addEventListener: () => {},
    localStorage, location: { protocol: 'https:', origin: 'https://armado.mx' }, fetch,
  };
  const sandbox = { console, URL, localStorage, location: window.location, fetch, setTimeout, clearTimeout, window };
  vm.createContext(sandbox);
  vm.runInContext(readFileSync(soporteFile, 'utf8'), sandbox, { filename: soporteFile });
  vm.runInContext(readFileSync(storeFile, 'utf8'), sandbox, { filename: storeFile });
  return { Store: window.Store, cola: () => JSON.parse(localStorage.getItem(COLA) || '[]'), envios };
}

function mulberry32(a) {
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const elegir = (r, xs) => xs[Math.floor(r() * xs.length)];
const RESENA = {
  tipo: 'arma', entidadId: 47, entidadNombre: 'Glock 19', recomienda: true,
  texto: 'Buena pistola para empezar, fácil de mantener y con repuestos en todos lados. '.repeat(2), autor: 'Ana', email: 'ana@example.com',
};

test('addReview: la copia local y el aviso existen ⇔ el servidor respondió 2xx', async () => {
  const r = mulberry32(Number(process.env.PROPIEDADES_SEMILLA || 530));
  const RESPUESTAS = [
    () => ({ ok: true, status: 200, json: async () => ({ ok: true, domain: 'reviewsQueue' }) }),
    () => ({ ok: false, status: 400, json: async () => ({ error: 'captcha_invalido' }) }),
    () => ({ ok: false, status: 400, json: async () => ({ error: 'texto_invalido' }) }),
    () => ({ ok: false, status: 429, json: async () => { throw new Error('sin json'); } }),
    () => ({ ok: false, status: 503, json: async () => ({ error: 'cola_llena' }) }),
    () => ({ ok: false, status: 503, json: async () => ({ error: 'captcha_no_disponible' }) }),
    () => { throw new TypeError('Failed to fetch'); },
  ];
  const casos = Array.from({ length: 200 }, () => elegir(r, RESPUESTAS));
  const { Store, cola, envios } = cargarStore((n) => casos[n - 1]());
  await new Promise((ok) => setImmediate(ok));
  let avisos = 0;
  Store._notify = () => { avisos++; };
  let aceptadas = 0;
  for (let i = 0; i < casos.length; i++) {
    const res = await Store.addReview({ ...RESENA, turnstile: 'token-' + i });
    const respuestaOk = (() => { try { return casos[i]().ok === true; } catch { return false; } })();
    assert.equal(res.ok, respuestaOk, `caso ${i}: ok del Store = ok del servidor`);
    if (res.ok) aceptadas++;
    assert.equal(cola().length, aceptadas, `caso ${i}: la copia local solo crece con 2xx`);
    assert.equal(avisos, aceptadas, `caso ${i}: solo se avisa a la pantalla con 2xx`);
    if (!res.ok) assert.ok(typeof res.error === 'string' && res.error, `caso ${i}: error con motivo`);
    assert.equal(envios[i].body.turnstile, 'token-' + i, 'el token viaja con la reseña');
    assert.ok(envios[i].url.endsWith('/append/reviewsQueue'));
  }
  assert.ok(aceptadas > 10 && aceptadas < 190, `aceptadas ${aceptadas}/200`);
});

test('addReview: sin texto válido ni voto no sale nada a la red', async () => {
  const { Store, envios } = cargarStore(() => ({ ok: true, status: 200, json: async () => ({}) }));
  await new Promise((ok) => setImmediate(ok));
  assert.equal((await Store.addReview({ ...RESENA, texto: 'corta' })).error, 'texto_invalido');
  assert.equal((await Store.addReview({ ...RESENA, recomienda: 'si' })).error, 'recomienda_invalido');
  assert.equal(envios.length, 0);
});
