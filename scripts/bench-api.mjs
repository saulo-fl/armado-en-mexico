// Armado en México — Copyright (C) 2026 Saulo Flores León
// SPDX-License-Identifier: AGPL-3.0-or-later

// Banco de CPU de las Functions públicas: mide el tiempo de CPU de los handlers REALES
// (functions/api/state.js y append/[domain].js) contra un snapshot de producción,
// sobre D1 en SQLite (d1-sqlite.mjs) y una Cache API falsa.
//
//   npm run bench:api                          # descarga https://armado.mx/api/state
//   npm run bench:api -- --fixture estado.json # snapshot guardado (p. ej. uno con el blob de visitas)
//
// Escala: con el código anterior (6-nov-2026) este banco daba ~10 ms en GET /api/state y ~5 ms
// por visita en HEFESTO, y el dashboard de Cloudflare 10.6 ms de mediana: la escala es parecida.
// El límite del plan gratis es 10 ms de CPU por petición; la meta es p99 < 10 ms.
// No mide el arranque del isolate.
import { readFileSync } from 'node:fs';
import { d1Sqlite, cacheFalsa } from './d1-sqlite.mjs';

const args = process.argv.slice(2);
const iFix = args.indexOf('--fixture');
const N = 200;

async function snapshot() {
  if (iFix >= 0) return JSON.parse(readFileSync(args[iFix + 1], 'utf8'));
  const res = await fetch('https://armado.mx/api/state');
  if (!res.ok) throw new Error('no se pudo descargar /api/state: ' + res.status);
  return res.json();
}

function sembrar(estado) {
  const DB = d1Sqlite();
  DB.sqlite.exec('CREATE TABLE IF NOT EXISTS visitas_dia (dia TEXT NOT NULL, arma_id INTEGER NOT NULL, ' +
    'n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (dia, arma_id))');
  for (const [dominio, valor] of Object.entries(estado)) DB.sembrar(dominio, valor, '2026-11-01 20:00:00');
  // Las visitas, además, en su tabla (para el código nuevo), agregadas por día.
  const ins = DB.sqlite.prepare('INSERT INTO visitas_dia (dia, arma_id, n) VALUES (?, ?, 1) ' +
    'ON CONFLICT(dia, arma_id) DO UPDATE SET n = n + 1');
  for (const [id, marcas] of Object.entries(estado.visits || {})) {
    for (const t of marcas) ins.run(new Date(t).toISOString().slice(0, 10), Number(id));
  }
  return DB;
}

async function cpu(nombre, fn, n = N) {
  for (let i = 0; i < 10; i++) await fn(i);
  const t0 = process.cpuUsage();
  for (let i = 0; i < n; i++) await fn(i);
  const d = process.cpuUsage(t0);
  const ms = (d.user + d.system) / n / 1000;
  console.log(`  ${nombre.padEnd(46)} ${ms.toFixed(2).padStart(7)} ms`);
  return ms;
}

const estado = await snapshot();
const kb = (s) => (Buffer.byteLength(s) / 1024).toFixed(0) + ' KB';
console.log(`Snapshot: ${kb(JSON.stringify(estado))} · dominios: ${Object.keys(estado).join(', ')}`);

const { onRequestGet } = await import('../functions/api/state.js');
const { onRequestPost } = await import('../functions/api/append/[domain].js');
const ctx = (request, DB) => {
  const pendientes = [];
  return { request, env: { DB }, params: {}, waitUntil: (p) => pendientes.push(p), pendientes };
};
const get = (headers = {}) => new Request('https://armado.mx/api/state', { headers });

console.log('\nGET /api/state');
{
  const DB = sembrar(estado);
  delete globalThis.caches;
  const r = await onRequestGet(ctx(get(), DB));
  console.log(`  respuesta: ${kb(await r.text())} · cache-control: ${r.headers.get('cache-control')} · etag: ${r.headers.get('etag') || '—'}`);
  // El cuerpo no se lee: en Cloudflare el runtime lo transmite fuera de JavaScript. Leerlo aquí
  // mediría la conversión texto↔bytes de Node, no el handler.
  const sinLeer = async (res) => { if (res.body) await res.body.cancel(); };
  await cpu('sin caché (cada petición arma el snapshot)', async () => { const c = ctx(get(), DB); await sinLeer(await onRequestGet(c)); await Promise.all(c.pendientes); });

  globalThis.caches = { default: cacheFalsa() };
  const c0 = ctx(get(), DB);
  const r0 = await onRequestGet(c0); await r0.text(); await Promise.all(c0.pendientes);
  const etag = r0.headers.get('etag');
  await cpu('con caché caliente (copia guardada)', async () => { const c = ctx(get(), DB); await sinLeer(await onRequestGet(c)); await Promise.all(c.pendientes); });
  if (etag) await cpu('navegador con la misma versión (304)', async () => { const c = ctx(get({ 'If-None-Match': etag }), DB); await sinLeer(await onRequestGet(c)); await Promise.all(c.pendientes); });
  // Reconstrucción tras un cambio pequeño (reseña, ranking del día): la versión y la copia del
  // snapshot caducan, pero las piezas de cada dominio siguen en caché (si el código las tiene).
  const cacheBanco = globalThis.caches.default;
  const caducar = () => { for (const k of [...cacheBanco.guardado.keys()]) if (/__version|__snapshot/.test(k)) cacheBanco.guardado.delete(k); };
  await cpu('reconstruir tras un cambio pequeño', async () => { caducar(); const c = ctx(get(), DB); await sinLeer(await onRequestGet(c)); await Promise.all(c.pendientes); });
  delete globalThis.caches;
}

console.log('\nPOST /api/append/visits');
{
  const DB = sembrar(estado);
  const ids = Object.keys(estado.visits || { 1: [] }).map(Number);
  await cpu('una visita a una ficha', async (i) => {
    const c = ctx(new Request('https://armado.mx/api/append/visits', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ armaId: ids[i % ids.length], ts: Date.now() }),
    }), DB);
    c.params.domain = 'visits';
    const r = await onRequestPost(c);
    if (!r.ok) throw new Error('append visits respondió ' + r.status);
    await Promise.all(c.pendientes);
  });
}

console.log('\nPOST /api/append/reviewsQueue y reports');
{
  // Peor caso ACEPTADO: la cola cerca de su tope de bytes (512 KB) y textos al máximo, así cada
  // envío lee, normaliza y reescribe el blob completo. 300 y no más: desde #530, una reseña que
  // ya no cabe se rechaza (cola_llena) y eso no mide la escritura.
  const texto = 'Opinión con detalle suficiente para la moderación. '.repeat(23).slice(0, 1200);
  const resena = { tipo: 'arma', entidadId: 47, entidadNombre: 'Glock 19', recomienda: true, texto, autor: 'Banco', email: 'banco@example.com' };
  const denuncia = { reviewId: 'r_47', tipo: 'arma', entidadId: 47, entidadNombre: 'Glock 19', reviewExcerpt: texto.slice(0, 240), motivo: 'datos', detalle: texto, email: 'banco@example.com' };
  const llena = (item, prefijo) => Array.from({ length: 300 }, (_, i) => ({ ...item, id: prefijo + i, submittedAt: '2026-11-30T00:00:00.000Z', status: 'pending' }));
  for (const [domain, item, prefijo, nombre] of [['reviewsQueue', resena, 'r_', 'una reseña con la cola casi llena'], ['reports', denuncia, 'd_', 'una denuncia con la cola casi llena']]) {
    const DB = sembrar({ ...estado, [domain]: llena(item, prefijo) });
    // Cada vuelta parte de la misma cola: si no, las reseñas aceptadas la llenan y las
    // siguientes vueltas medirían el rechazo. (Restaurarla cuesta algo de CPU y se suma.)
    const inicial = JSON.stringify(llena(item, prefijo));
    const restaurar = DB.sqlite.prepare("UPDATE state SET data = ? WHERE domain = ?");
    const cuerpo = JSON.stringify({ ...item, turnstile: 'token' });
    const accion = domain === 'reviewsQueue' ? 'resena' : 'denuncia';
    const captcha = async () => Response.json({ success: true, action: accion, hostname: 'armado.mx' });
    await cpu(nombre, async () => {
      restaurar.run(inicial, domain);
      const c = ctx(new Request('https://armado.mx/api/append/' + domain, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: cuerpo,
      }), DB);
      c.params.domain = domain;
      c.env = { DB, TURNSTILE_SECRET: 's' };
      c.fetchFn = captcha;
      const r = await onRequestPost(c);
      if (!r.ok) throw new Error(`append ${domain} respondió ${r.status} ` + await r.text());
    });
  }
}

console.log('\nPOST /api/append/issues');
{
  // Reporte de corrección con los textos casi al tope (peor caso). Turnstile y GitHub van
  // simulados: su espera es red, no CPU. Se vacía la tabla en cada vuelta para medir siempre
  // la ruta completa (validar, captcha, contar topes, insertar, armar el issue, marcarlo).
  const DB = sembrar(estado);
  const largo = 'Dato con fuente verificable. '.repeat(130);
  const cuerpo = JSON.stringify({
    formato: 'correccion', firma: 'Banco de CPU', turnstile: 'token', email: 'banco@example.com',
    campos: {
      pagina: 'https://armado.mx/pistolas/glock-19', tipo: 'Arma', nombre: 'Glock 19',
      dato_actual: largo, correccion: largo, fuentes: largo, relacion: 'Ninguna',
      pull_request: 'No', derechos: [true],
    },
    adjuntarMetadata: true, metadata: { navegador: 'Chrome 142', ventana: '412x915', errores: ['TypeError: x'] },
  });
  let n = 0;
  const fetchFn = async (url) => (String(url).startsWith('https://challenges.cloudflare.com/')
    ? Response.json({ success: true, action: 'reporte', hostname: 'armado.mx' })
    : Response.json({ number: ++n, html_url: 'https://github.com/x/y/issues/' + n }, { status: 201 }));
  await cpu('un reporte publicado en GitHub', async () => {
    DB.sqlite.exec('DELETE FROM reportes_web');
    const c = ctx(new Request('https://armado.mx/api/append/issues', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: cuerpo,
    }), DB);
    c.params.domain = 'issues';
    c.env = { DB, TURNSTILE_SECRET: 's', GITHUB_TOKEN_ISSUES: 't' };
    c.fetchFn = fetchFn;
    const r = await onRequestPost(c);
    if (!r.ok) throw new Error('append issues respondió ' + r.status + ' ' + await r.text());
  });
}

console.log('\nPOST /api/append/fotos (#536)');
{
  // Una foto de 5 MB (lo que deja el navegador al recodificar una de teléfono) y la segunda del
  // mismo envío, con ticket. R2 y Turnstile simulados: su espera es red, no CPU. El handler no lee
  // el cuerpo: lo pasa en stream a R2, que en Cloudflare lo copia fuera de JavaScript. Por eso el
  // R2 falso lo cancela sin leerlo (leerlo aquí mediría los streams de Node: ~8.5 ms con 5 MB).
  const DB = sembrar(estado);
  const MB5 = 5 * 1024 * 1024;
  const foto = new Uint8Array(MB5); foto.set([0xff, 0xd8, 0xff, 0xe0]);
  const cabeza = foto.slice(0, 12);
  const FOTOS = {
    async put(_clave, cuerpo) { await cuerpo.cancel(); return { size: MB5 }; },
    async get() { return { arrayBuffer: async () => cabeza.buffer }; },
    async delete() {},
  };
  const fetchFn = async () => Response.json({ success: true, action: 'foto', hostname: 'armado.mx' });
  const meta = encodeURIComponent(JSON.stringify({
    armaId: 47, firma: 'Banco de CPU', email: 'banco@example.com', nota: 'acabado pavón', propia: true, licencia: true, turnstile: 'token',
  }));
  // En Node, CREAR un Request de 5 MB ya copia el cuerpo (~5-6 ms medidos): eso lo hace el
  // runtime antes del handler y no es código nuestro. Se mide aparte, y la versión con cuerpo de
  // 30 KB (mismo Content-Length declarado) da el costo del handler solo.
  const chica = foto.slice(0, 30 * 1024);
  const subir = async (cabecera, cuerpo = foto) => {
    const c = ctx(new Request('https://armado.mx/api/append/fotos', {
      method: 'POST', headers: { 'Content-Type': 'image/jpeg', 'Content-Length': String(MB5), 'X-Amx-Foto': cabecera }, body: cuerpo,
    }), DB);
    c.params.domain = 'fotos';
    c.env = { DB, FOTOS, TURNSTILE_SECRET: 's' };
    c.fetchFn = fetchFn;
    const r = await onRequestPost(c);
    if (!r.ok) throw new Error('append fotos respondió ' + r.status + ' ' + await r.text());
    return r.json();
  };
  await cpu('referencia: crear el Request de 5 MB (Node)', async () => {
    await new Request('https://armado.mx/', { method: 'POST', body: foto }).body.cancel();
  }, 50);
  await cpu('handler: primera foto (cuerpo de 30 KB)', async () => {
    DB.sqlite.exec('DELETE FROM fotos_comunidad');
    await subir(meta, chica);
  }, 50);
  await cpu('la primera foto de un envío (5 MB)', async () => {
    DB.sqlite.exec('DELETE FROM fotos_comunidad');
    await subir(meta);
  }, 50);
  await cpu('primera + segunda con ticket (2 × 5 MB)', async () => {
    DB.sqlite.exec('DELETE FROM fotos_comunidad');
    const p = await subir(meta);
    await subir(encodeURIComponent(JSON.stringify({ armaId: 47, folio: p.folio, ticket: p.ticket })));
  }, 50);
}

// GET /api/resenas (#529): una ficha con 2 reseñas (lo típico hoy) y otra con 200 (volumen futuro).
// Desde la fase 3 /api/state ya no trae reseñas, así que todas son sintéticas.
{
  const { onRequestGet: resenas } = await import('../functions/api/resenas.js');
  const { aFila } = await import('../functions/api/_resenas.js');
  const DB = sembrar(estado);
  const resena = (entidadId, i) => ({
    tipo: 'arma', entidadId, recomienda: i % 4 !== 0, texto: 'r'.repeat(1200), autor: 'Autor ' + i,
    entidadNombre: 'Ficha de prueba', id: 'r_' + entidadId + '_' + i,
    submittedAt: new Date(Date.UTC(2026, 0, 1) + i * 6e4).toISOString(), approvedAt: '2026-12-01T00:00:00.000Z',
  });
  const ins = DB.sqlite.prepare('INSERT INTO resenas (id, tipo, entidad_id, entidad_nombre, recomienda, texto, autor, enviada, aprobada) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)');
  const todas = [resena(10, 0), resena(10, 1)].concat(Array.from({ length: 200 }, (_, i) => resena(999999, i)));
  for (const r of todas) { const f = aFila(r); ins.run(f.id, f.tipo, f.entidad_id, f.entidad_nombre, f.recomienda, f.texto, f.autor, f.enviada, f.aprobada); }
  const con = { tipo: 'arma', entidadId: 10 };
  console.log('\nGET /api/resenas (una ficha con 2 reseñas y otra con 200)');
  const pedir = (qs) => resenas({ request: new Request('https://armado.mx/api/resenas?' + qs), env: { DB } });
  await cpu('ficha con 2, primera página', async () => {
    const r = await pedir(`tipo=${con.tipo}&id=${con.entidadId}`);
    if (!r.ok) throw new Error('resenas respondió ' + r.status);
    await r.text();
  });
  const p1 = await (await pedir('tipo=arma&id=999999')).json();
  await cpu('ficha con 200, primera página', async () => { await (await pedir('tipo=arma&id=999999')).text(); });
  await cpu('ficha con 200, página siguiente', async () => {
    await (await pedir('tipo=arma&id=999999&antes=' + encodeURIComponent(p1.siguiente))).text();
  });
}
