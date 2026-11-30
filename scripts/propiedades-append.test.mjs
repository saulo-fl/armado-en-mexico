// Pruebas de propiedad de la escritura pública (/api/append/*), issue #530.
//
// Cada propiedad vigila un bug ya arreglado. En vez de tres o cuatro ejemplos
// escritos a mano, se generan CIENTOS de envíos (bordes de largo, tipos equivocados,
// campos de más, JSON raro) con un generador de semilla fija: la misma semilla da
// siempre los mismos casos, y si uno falla se imprime la semilla y el caso para
// reproducirlo. Sin dependencias nuevas: mulberry32 + node:test.
//
//   PROPIEDADES_SEMILLA=1234 PROPIEDADES_CASOS=2000 node --test scripts/propiedades-append.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { onRequestPost } from '../functions/api/append/[domain].js';
import { normalizeReview, normalizeReport, mergeAppend, RESENA_MIN, RESENA_MAX, REPORT_MIN, REPORT_MAX } from '../functions/api/_lib.js';
import { normalizarReporteWeb } from '../functions/api/_issues.js';
import { verificarTurnstile, ACCIONES } from '../functions/api/_turnstile.js';
import { d1EnMemoria } from './d1-en-memoria.mjs';

const SEMILLA = Number(process.env.PROPIEDADES_SEMILLA || 530);
const CASOS = Number(process.env.PROPIEDADES_CASOS || 300);

// ── Generador ────────────────────────────────────────────────────────────────
function mulberry32(a) {
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const elegir = (r, xs) => xs[Math.floor(r() * xs.length)];
const LETRAS = 'abcdefghijklmnñopqrstuvwxyzáéíóú ABC0123456789.,;!?¿¡\n\t—«»😀';
const cadena = (r, n) => Array.from({ length: n }, () => elegir(r, [...LETRAS])).join('');
// Texto de EXACTAMENTE n unidades de largo tras trim(): sin emoji (cuenta 2 en JavaScript)
// y sin espacio en las puntas. Sin esto los bordes 1200/1201 casi nunca salían exactos y
// una mutación «acepta 1201» pasaba sin que la prueba lo notara (medido el 30-nov-2026).
const SIN_ASTRALES = [...LETRAS].filter((c) => c.length === 1);
const textoDeLargo = (r, n) => {
  const s = Array.from({ length: n }, () => elegir(r, SIN_ASTRALES));
  if (n > 0) { s[0] = 'x'; s[n - 1] = 'x'; }
  return s.join('');
};
// Largos alrededor de cada borde: es donde viven los errores de «menor o igual».
const largoCerca = (r, ...bordes) => Math.max(0, elegir(r, bordes) + elegir(r, [-2, -1, 0, 1, 2]));
const relleno = (r) => elegir(r, ['', '', ' ', '  ', '\n', '\t ']);

// Cada campo es válido casi siempre y a veces cae en un borde o en basura: así cada
// caso suele tener a lo más un campo malo y salen bien repartidos válidos e inválidos.
const casiSiempre = (r, bueno, malos) => (r() < 0.85 ? bueno() : elegir(r, malos));

function genResena(r) {
  if (r() < 0.05) return elegir(r, [[], [1, 2], 'texto', 7, true, null]);
  const item = {
    tipo: casiSiempre(r, () => elegir(r, ['arma', 'accesorio', 'municion', 'campo', 'curso']), ['inventado', '', 'ARMA', undefined, 3]),
    entidadId: casiSiempre(r, () => elegir(r, [47, 1, 0, -3, '47', '47abc', 1.9, 1e21]), ['abc', '', null, undefined]),
    recomienda: casiSiempre(r, () => elegir(r, [true, false]), ['si', 1, 0, null, undefined]),
    // Con frecuencia justo en un borde (99, 100, 101, 1199, 1200, 1201…), a veces en medio.
    texto: relleno(r) + textoDeLargo(r, r() < 0.5 ? largoCerca(r, RESENA_MIN, RESENA_MAX) : 100 + Math.floor(r() * 1101)) + relleno(r),
  };
  if (r() < 0.1) item.texto = elegir(r, [null, 123, ['x'.repeat(200)], undefined]);
  if (r() < 0.8) item.autor = cadena(r, Math.floor(r() * 90));
  if (r() < 0.8) item.email = cadena(r, Math.floor(r() * 200));
  if (r() < 0.8) item.entidadNombre = cadena(r, Math.floor(r() * 160));
  // Campos que el cliente NO debe poder fijar ni colar.
  if (r() < 0.3) Object.assign(item, { id: 'falso', status: 'approved', submittedAt: '2000-01-01', extra: 'x'.repeat(50000) });
  return item;
}

function genDenuncia(r) {
  if (r() < 0.05) return elegir(r, [[], 'texto', 7, null]);
  const item = {
    reviewId: casiSiempre(r, () => cadena(r, Math.floor(r() * 30)), [cadena(r, largoCerca(r, 80)), undefined]),
    tipo: casiSiempre(r, () => elegir(r, ['arma', 'accesorio', 'municion', 'campo', 'curso', 'otro']), ['inventado', '', undefined]),
    entidadId: casiSiempre(r, () => elegir(r, [47, '47', '', null, undefined]), [cadena(r, largoCerca(r, 80))]),
    entidadNombre: casiSiempre(r, () => cadena(r, Math.floor(r() * 100)), [cadena(r, largoCerca(r, 120))]),
    reviewExcerpt: casiSiempre(r, () => cadena(r, Math.floor(r() * 200)), [cadena(r, largoCerca(r, 240))]),
    motivo: casiSiempre(r, () => elegir(r, ['ilegal', 'irrespetuoso', 'fuera-de-tema', 'comercial', 'manipulacion', 'datos', 'otro']), ['inventado', '']),
    detalle: relleno(r) + textoDeLargo(r, casiSiempre(r, () => 20 + Math.floor(r() * 500), [largoCerca(r, REPORT_MIN, REPORT_MAX)])) + relleno(r),
    email: casiSiempre(r, () => elegir(r, ['', 'ana@example.com', undefined]), ['sin-arroba', 'a@b', 'x'.repeat(170) + '@ex.com']),
  };
  if (r() < 0.3) Object.assign(item, { id: 'falso', status: 'resuelta', extra: { anidado: 'x'.repeat(20000) } });
  return item;
}

// Ejecuta `casos` veces; al fallar dice la semilla y el caso, para reproducirlo.
async function propiedad(nombre, gen, comprobar, { semilla = SEMILLA, casos = CASOS } = {}) {
  const r = mulberry32(semilla);
  for (let i = 0; i < casos; i++) {
    const caso = gen(r);
    try {
      await comprobar(caso, r);
    } catch (e) {
      e.message = `${nombre} — semilla ${semilla}, caso ${i}: ${JSON.stringify(caso)?.slice(0, 400)}\n${e.message}`;
      throw e;
    }
  }
}

// D1 en memoria que cuenta cuántas veces se le habló.
function dbContada() {
  const db = d1EnMemoria();
  const contada = { filas: db.filas, toques: 0, prepare(sql) { contada.toques++; return db.prepare(sql); } };
  return contada;
}
const enviar = (domain, item, DB, extra = {}) => onRequestPost({
  request: new Request(`https://armado.mx/api/append/${domain}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(item),
  }),
  env: { DB, ...extra.env }, params: { domain }, ...extra.ctx,
});
// Acción de Turnstile de cada dominio público con texto.
const ACCION_DE = { reviewsQueue: 'resena', reports: 'denuncia' };
// Cloudflare simulado que responde `respuesta` y cuenta las consultas.
function cloudflare(respuesta) {
  const red = { llamadas: 0 };
  red.fetchFn = async (url) => {
    if (!String(url).startsWith('https://challenges.cloudflare.com/')) throw new Error('red no esperada: ' + url);
    red.llamadas++;
    return Response.json(respuesta);
  };
  return red;
}
const conToken = (item) => (item != null && typeof item === 'object' && !Array.isArray(item) ? { ...item, turnstile: 'token' } : item);
const sinSello = ({ id, submittedAt, status, ...resto }) => resto;

// ── Bug 1: una reseña inválida respondía 200 y se perdía en silencio ─────────
for (const [domain, gen, normalizar] of [['reviewsQueue', genResena, normalizeReview], ['reports', genDenuncia, normalizeReport]]) {
  test(`${domain}: 200 ⇔ válido ⇔ la cola crece en 1, guardado = lo normalizado; 4xx no toca D1`, async () => {
    let validos = 0;
    await propiedad(domain, gen, async (crudo) => {
      const item = conToken(crudo);
      const DB = dbContada();
      const red = cloudflare({ success: true, action: ACCION_DE[domain], hostname: 'armado.mx' });
      const res = await enviar(domain, item, DB, { env: { TURNSTILE_SECRET: 'secreta-real' }, ctx: { fetchFn: red.fetchFn } });
      const cuerpo = await res.json();
      const recibido = JSON.parse(JSON.stringify(item) ?? 'null');   // lo que viaja por la red
      if (recibido == null || typeof recibido !== 'object') {
        assert.equal(res.status, 400);
        assert.equal(cuerpo.error, 'json_invalido');
        assert.equal(DB.toques, 0);
        return;
      }
      const n = normalizar(recibido);
      if (!n.ok) {
        assert.equal(res.status, 400, 'lo inválido responde 400, nunca 200');
        assert.equal(cuerpo.error, n.error, 'con el motivo del normalizador');
        assert.equal(DB.toques, 0, 'y sin leer ni escribir D1');
        assert.equal(red.llamadas, 0, 'ni gastar el captcha, que es de un solo uso');
        return;
      }
      validos++;
      assert.equal(red.llamadas, 1, 'lo válido consulta el captcha una vez');
      assert.equal(res.status, 200);
      const cola = JSON.parse(DB.filas.get(domain).data);
      assert.equal(cola.length, 1, 'entra exactamente una');
      assert.deepEqual(sinSello(cola[0]), n.value, 'se guarda lo normalizado, ni más ni menos');
      assert.equal(cola[0].status, 'pending', 'el estado lo fija el servidor');
      assert.notEqual(cola[0].id, 'falso', 'el id lo fija el servidor');
    });
    // Que el generador no se quede todo en un lado: la propiedad necesita ambos.
    assert.ok(validos > CASOS * 0.05 && validos < CASOS * 0.95, `válidos generados: ${validos}/${CASOS}`);
  });
}

// ── La regla de la reseña, escrita aparte y en llano ─────────────────────────
// La propiedad de arriba compara el endpoint contra normalizeReview; esta compara
// normalizeReview contra la regla publicada en /soporte, para que un `<` por `<=` en
// un borde (99, 100, 1200, 1201) no pase porque los dos lados se equivocan igual.
test('normalizeReview acepta exactamente lo que dice la regla', async () => {
  const TIPOS = ['arma', 'accesorio', 'municion', 'campo', 'curso'];
  await propiedad('regla reseña', genResena, (item) => {
    const objeto = item != null && typeof item === 'object' && !Array.isArray(item);
    const largo = objeto && typeof item.texto === 'string' ? item.texto.trim().length : -1;
    const regla = objeto
      && (item.recomienda === true || item.recomienda === false)
      && largo >= 100 && largo <= 1200
      && /^\s*[+-]?\d/.test(String(item.entidadId))
      && TIPOS.includes(item.tipo);
    assert.equal(normalizeReview(item).ok, regla);
  });
  assert.equal(RESENA_MIN, 100, 'si cambia el mínimo publicado, cambia esta prueba y /soporte');
  assert.equal(RESENA_MAX, 1200);
});

// ── Las reglas viven en UN normalizador: aplicarlo dos veces da lo mismo ─────
test('normalizeReview y normalizeReport son idempotentes', async () => {
  for (const [gen, normalizar] of [[genResena, normalizeReview], [genDenuncia, normalizeReport]]) {
    await propiedad(normalizar.name, gen, (item) => {
      const n = normalizar(item);
      if (!n.ok) return;
      const otra = normalizar(n.value);
      assert.equal(otra.ok, true);
      assert.deepEqual(otra.value, n.value);
    });
  }
});

// ── mergeAppend (la red de seguridad) solo deja entrar lo que pasa el normalizador ──
test('mergeAppend: cualquier secuencia deja una cola de válidos, pendientes y con ids únicos', async () => {
  for (const [domain, gen, normalizar] of [['reviewsQueue', genResena, normalizeReview], ['reports', genDenuncia, normalizeReport]]) {
    let cola = [];
    await propiedad(domain + ' secuencia', gen, (item) => {
      const antes = cola;
      cola = mergeAppend(domain, antes, item);
      const n = item != null && typeof item === 'object' ? normalizar(item) : { ok: false };
      if (!n.ok) {
        assert.deepEqual(cola, antes, 'lo inválido no cambia la cola');
        return;
      }
      assert.deepEqual(sinSello(cola[0]), n.value, 'lo válido entra primero, normalizado');
      // Dos topes: 1000 elementos y 512 KB serializados; al pasarse se van los más viejos.
      assert.ok(cola.length <= Math.min(1000, antes.length + 1));
      assert.ok(JSON.stringify(cola).length <= 512 * 1024, 'el blob no pasa de 512 KB');
      assert.deepEqual(cola.slice(1), antes.slice(0, cola.length - 1), 'el resto es la cola anterior, en orden');
    });
    for (const el of cola) {
      assert.equal(normalizar(sinSello(el)).ok, true, 'nada inválido en la cola');
      assert.equal(el.status, 'pending');
    }
    assert.equal(new Set(cola.map((e) => e.id)).size, cola.length, 'ids únicos');
  }
});

// ── Turnstile: pasa SOLO con éxito + la acción de ese formulario + un host nuestro ──
test('verificarTurnstile: ok ⇔ success, misma acción y host de armado.mx', async () => {
  const NUESTROS = ['armado.mx', 'www.armado.mx', 'armado-en-mexico.pages.dev', 'develop.armado-en-mexico.pages.dev', 'a1b2c3.armado-en-mexico.pages.dev'];
  const AJENOS = ['armado.mx.evil.example', 'evilarmado.mx', 'xarmado-en-mexico.pages.dev', 'localhost', '', 'ARMADO.MX'];
  const acciones = Object.values(ACCIONES);
  await propiedad('turnstile', (r) => ({
    accion: elegir(r, acciones),
    respuesta: {
      success: elegir(r, [true, true, false, 'true', 1, undefined]),
      action: elegir(r, [...acciones, 'otra', '', undefined]),
      hostname: elegir(r, [...NUESTROS, ...AJENOS, undefined, 5]),
    },
  }), async ({ accion, respuesta }) => {
    const fetchFn = async () => Response.json(respuesta);
    const v = await verificarTurnstile({ token: 't', secret: 'secreta-real', accion, fetchFn });
    const esperado = respuesta.success === true && respuesta.action === accion && NUESTROS.includes(respuesta.hostname);
    assert.equal(v.ok, esperado);
    if (!v.ok) assert.equal(v.error, 'captcha_invalido');
  });
});

// ── Bug 3: un formulario mal llenado no debe gastar el captcha (que es de un solo uso) ──
// y sin captcha válido D1 no se toca. Se prueba sobre el reporte web, que ya tiene captcha.
test('reporte web: inválido no llama a Cloudflare; captcha que falla no toca D1', async () => {
  const BASE = {
    formato: 'correccion', firma: 'otreblA07', turnstile: 'token',
    campos: {
      pagina: 'https://armado.mx/escopetas/derya-mr-s1', tipo: 'Arma', nombre: 'Derya MR-S1',
      dato_actual: 'En capacidad dice 4+1 y es superpuesta.', correccion: 'Capacidad 2',
      fuentes: 'https://deryaarms.com/urun/meriva-sport-mr-s1', relacion: 'Ninguna',
      pull_request: 'Tal vez, necesito orientación', derechos: [true],
    },
  };
  let validos = 0;
  await propiedad('reporte web', (r) => {
    const item = structuredClone(BASE);
    const mutar = [
      () => { item.formato = elegir(r, ['fallo', 'otro', '', undefined]); },
      () => { item.firma = cadena(r, largoCerca(r, 0, 2, 40)); },
      () => { delete item.campos[elegir(r, Object.keys(item.campos))]; },
      () => { item.campos.pagina = elegir(r, ['https://evil.example/x', 'javascript:alert(1)', '', 'https://armado.mx/x']); },
      () => { item.campos.derechos = elegir(r, [[false], [], 'si', [true]]); },
      () => { item.email = elegir(r, ['ana@example.com', 'mal', '']); },
      () => { item.github = elegir(r, ['otreblA07', '-mal-', 'x'.repeat(50), '']); },
      () => {},
    ];
    for (let k = 0; k < 1 + Math.floor(r() * 2); k++) elegir(r, mutar)();
    return { item, captcha: elegir(r, [{ success: false }, { success: true, action: 'resena', hostname: 'armado.mx' }, { success: true, action: 'reporte', hostname: 'evil.example' }]) };
  }, async ({ item, captcha }) => {
    let aCloudflare = 0;
    const fetchFn = async (url) => {
      if (String(url).startsWith('https://challenges.cloudflare.com/')) { aCloudflare++; return Response.json(captcha); }
      throw new Error('red no esperada: ' + url);
    };
    const DB = dbContada();
    const res = await enviar('issues', item, DB, { env: { TURNSTILE_SECRET: 'secreta-real' }, ctx: { fetchFn } });
    const n = normalizarReporteWeb(item);
    if (n.ok) validos++;
    assert.equal(aCloudflare, n.ok ? 1 : 0, 'Cloudflare solo se consulta con el formulario bien llenado');
    assert.equal(res.status, 400);
    assert.equal(DB.toques, 0, 'sin captcha válido no se lee ni escribe D1');
  });
  assert.ok(validos > CASOS * 0.05 && validos < CASOS * 0.95, `válidos generados: ${validos}/${CASOS}`);
});

// ── #530: sin captcha válido, la reseña y la denuncia no tocan D1 ─────────────
test('reviewsQueue y reports: un captcha que no pasa (o es de otro formulario) no toca D1', async () => {
  for (const [domain, gen, normalizar] of [['reviewsQueue', genResena, normalizeReview], ['reports', genDenuncia, normalizeReport]]) {
    let probados = 0;
    await propiedad(domain + ' captcha', (r) => ({
      item: gen(r),
      token: elegir(r, ['token', '', undefined, 'x'.repeat(3000), 5]),
      respuesta: elegir(r, [
        { success: false }, { success: true, action: ACCION_DE[domain], hostname: 'evil.example' },
        { success: true, action: elegir(r, ['reporte', 'resena', 'denuncia'].filter((a) => a !== ACCION_DE[domain])), hostname: 'armado.mx' },
        { success: 'true', action: ACCION_DE[domain], hostname: 'armado.mx' }, 'caida',
      ]),
    }), async ({ item, token, respuesta }) => {
      if (item == null || typeof item !== 'object' || Array.isArray(item) || !normalizar(item).ok) return;
      probados++;
      const DB = dbContada();
      const red = respuesta === 'caida'
        ? { fetchFn: async () => { throw new TypeError('fetch failed'); } }
        : cloudflare(respuesta);
      const res = await enviar(domain, { ...item, turnstile: token }, DB, { env: { TURNSTILE_SECRET: 'secreta-real' }, ctx: { fetchFn: red.fetchFn } });
      assert.ok(res.status === 400 || res.status === 503, `status ${res.status}`);
      assert.match((await res.json()).error, /^captcha_/);
      assert.equal(DB.toques, 0, 'sin captcha válido D1 no se toca');
    });
    assert.ok(probados > CASOS * 0.3, `${domain}: casos válidos probados ${probados}`);
  }
  // Sin la clave secreta configurada, falla cerrado.
  const DB = dbContada();
  const res = await enviar('reviewsQueue', { ...genResenaValida(), turnstile: 't' }, DB, { env: {} });
  assert.equal(res.status, 503);
  assert.equal((await res.json()).error, 'captcha_no_configurado');
  assert.equal(DB.toques, 0);
});

// ── #530, decisión de Saulo: con la cola llena se rechaza la nueva y NO se borra ninguna ──
function genResenaValida(r = Math.random) {
  return {
    tipo: 'arma', entidadId: 1 + Math.floor(r() * 300), recomienda: r() < 0.5,
    texto: textoDeLargo(r, 100 + Math.floor(r() * 1101)), autor: 'Ana', email: 'ana@example.com', entidadNombre: 'Glock 19',
  };
}
test('reviewsQueue: ninguna reseña pendiente desaparece al llegar al tope', async () => {
  const r = mulberry32(SEMILLA);
  // Cola cerca del tope de bytes (512 KB): se llena con mergeAppend, como en producción.
  let cola = [];
  while (JSON.stringify(cola).length < 500 * 1024) cola = mergeAppend('reviewsQueue', cola, genResenaValida(r));
  const DB = dbContada();
  DB.filas.set('reviewsQueue', { data: JSON.stringify(cola), updated_at: '2026-11-30T00:00:00.000Z' });
  const red = cloudflare({ success: true, action: 'resena', hostname: 'armado.mx' });
  let rechazadas = 0;
  await propiedad('cola llena', (rr) => genResenaValida(rr), async (item) => {
    const antes = JSON.parse(DB.filas.get('reviewsQueue').data);
    const res = await enviar('reviewsQueue', { ...item, turnstile: 't' }, DB, { env: { TURNSTILE_SECRET: 'secreta-real' }, ctx: { fetchFn: red.fetchFn } });
    const despues = JSON.parse(DB.filas.get('reviewsQueue').data);
    const ids = new Set(despues.map((e) => e.id));
    for (const e of antes) assert.ok(ids.has(e.id), 'una pendiente desapareció');
    if (res.status === 200) {
      assert.equal(despues.length, antes.length + 1);
    } else {
      rechazadas++;
      assert.equal(res.status, 503);
      assert.equal((await res.json()).error, 'cola_llena');
      assert.equal(res.headers.get('Retry-After'), '3600');
      assert.deepEqual(despues, antes, 'rechazada: la cola queda igual');
    }
  }, { casos: Math.min(CASOS, 120) });
  assert.ok(rechazadas > 0, 'la prueba tiene que llegar al tope');
});
