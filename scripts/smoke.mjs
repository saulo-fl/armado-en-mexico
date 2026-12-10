// Abre una página de cada familia del sitio en un Chrome de verdad y falla si
// alguna tira un error. Es la revisión que se hizo a mano el 19-sep-2026,
// cuando tres fichas llevaban horas en blanco en armado.mx: la suite pasaba,
// el build sacaba sus 449 páginas y el prerender escribía el HTML, porque
// ninguno de los tres llega a EJECUTAR los componentes. Un navegador sí.
//
//   node scripts/smoke.mjs                      → contra out/, con su servidor
//   node scripts/smoke.mjs https://armado.mx    → contra lo publicado
//
// Las URLs salen del sitemap que acaba de generar el build, una por familia
// (el primer tramo de la ruta), así que no hay lista que se quede vieja: si
// mañana nace /chalecos, entra sola.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { extname } from 'node:path';
import puppeteer from 'puppeteer-core';
import { cspDeHeaders } from './csp.mjs';

const OUT = new URL('../out/', import.meta.url);
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml', '.xml': 'application/xml', '.ico': 'image/x-icon', '.woff2': 'font/woff2' };

// Chrome ya está instalado en las dos máquinas y en el runner de Actions: esto
// no descarga ningún navegador, solo lo encuentra.
function buscarChrome() {
  const candidatos = [process.env.PUPPETEER_EXECUTABLE_PATH, process.env.CHROME_BIN, process.env.CHROME_PATH,
    '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium-browser', '/usr/bin/chromium',
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].filter(Boolean);
  const hallado = candidatos.find((p) => existsSync(p));
  if (!hallado) throw new Error('No encontré Chrome. Pon su ruta en PUPPETEER_EXECUTABLE_PATH.');
  return hallado;
}

// Sirve out/ con el mismo enrutado que Cloudflare Pages: /pistolas/glock-19
// se resuelve a out/pistolas/glock-19/index.html.
// Y con la misma CSP que escribió el build en out/_headers (#533): cualquier cosa
// que la política bloquee sale en consola como «Refused to…» y el smoke falla.
async function servir() {
  const csp = cspDeHeaders(await readFile(new URL('_headers', OUT), 'utf8'));
  if (!csp || csp.includes('__CSP__')) throw new Error('out/_headers no trae la CSP: corre `npm run build` completo.');
  const server = createServer(async (req, res) => {
    const ruta = decodeURIComponent(req.url.split('?')[0]);
    const sinBarra = ruta.endsWith('/') ? ruta.slice(0, -1) : ruta;
    const intentos = extname(ruta) ? [ruta] : [sinBarra + '/index.html', sinBarra + '.html'];
    for (const t of intentos) {
      try {
        const cuerpo = await readFile(new URL('.' + t, OUT));
        const cab = { 'content-type': TIPOS[extname(t)] || 'application/octet-stream' };
        if (extname(t) === '.html') cab['content-security-policy'] = csp;
        res.writeHead(200, cab);
        return res.end(cuerpo);
      } catch { /* siguiente intento */ }
    }
    res.writeHead(404, { 'content-type': 'text/plain' });
    res.end('404');
  });
  return new Promise((ok) => server.listen(0, '127.0.0.1', () => ok({ server, puerto: server.address().port })));
}

// Una URL por familia: la primera de cada primer tramo, más la portada.
async function urlsDelSitemap() {
  const xml = await readFile(new URL('sitemap.xml', OUT), 'utf8');
  const rutas = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)]
    .map((m) => new URL(m[1]).pathname)
    .sort();
  const porFamilia = new Map();
  for (const r of rutas) {
    // Los PDF del sitemap abren el visor de Chrome y abortan la navegación de
    // Puppeteer; este smoke comprueba pantallas HTML. Los PDF tienen su test propio.
    if (/\.pdf$/i.test(r)) continue;
    const tramos = r.split('/').filter(Boolean);
    // La PROFUNDIDAD entra en la clave, y no es un detalle: /pistolas es el
    // listado y /pistolas/glock-19 es la ficha, que son dos pantallas
    // distintas. Agrupando solo por el primer tramo, el listado tapaba a la
    // ficha — y la ficha es justo donde estuvo el bug del 19-sep.
    const familia = (tramos[0] || '(portada)') + '/' + tramos.length;
    if (!porFamilia.has(familia)) porFamilia.set(familia, r);
  }
  if (![...porFamilia.values()].includes('/')) porFamilia.set('(portada)/0', '/');
  return [...porFamilia.values()].sort();
}

// Bloqueos de la CSP (#533) contados por el propio navegador. La consola no basta:
// el aviso de un iframe bloqueado puede salir atribuido a la URL del iframe, y el
// paso del video ignora los mensajes de YouTube.
async function vigilarCsp(pagina) {
  await pagina.evaluateOnNewDocument(() => {
    window.__amxCsp = [];
    document.addEventListener('securitypolicyviolation', (e) => {
      window.__amxCsp.push(`CSP bloqueó ${e.blockedURI || 'inline'} (${e.effectiveDirective})`);
    });
  });
}
const bloqueosCsp = (pagina) => pagina.evaluate(() => window.__amxCsp || []).catch(() => []);

const base = process.argv[2];
const local = base ? null : await servir();
const raiz = base ? base.replace(/\/$/, '') : `http://127.0.0.1:${local.puerto}`;
const navegador = await puppeteer.launch({ executablePath: buscarChrome(), headless: true, args: ['--no-sandbox'] });
const fallos = [];
let revisadas = 0;

try {
  for (const ruta of await urlsDelSitemap()) {
    const pagina = await navegador.newPage();
    await vigilarCsp(pagina);
    const suyos = [];
    // `pageerror` es la excepción sin capturar que tumba React — el fallo que
    // nos ocupa. `console.error` recoge además lo que el boundary reporta.
    pagina.on('pageerror', (e) => suyos.push(String(e.message).split('\n')[0]));
    pagina.on('console', (m) => {
      if (m.type() !== 'error') return;
      // La URL del recurso viaja aparte del texto: sin ella no se distingue el
      // /api/state que falta contra el build local de un fallo de verdad.
      const donde = (m.location() && m.location().url) || '';
      suyos.push(m.text().split('\n')[0] + (donde ? ' ← ' + donde : ''));
    });
    try {
      await pagina.goto(raiz + ruta, { waitUntil: 'networkidle2', timeout: 30000 });
      // El aviso del cortafuegos es un fallo aunque no quede nada en consola.
      if (await pagina.$('[role=alert]')) suyos.push('la pantalla cayó en el aviso de PantallaRota');
      // Una página que se queda sin texto es el síntoma clásico del árbol caído.
      const largo = await pagina.evaluate(() => document.body.innerText.trim().length);
      if (largo < 200) suyos.push(`se renderizó casi vacía (${largo} caracteres)`);
      suyos.push(...await bloqueosCsp(pagina));
    } catch (e) {
      suyos.push('no cargó: ' + e.message.split('\n')[0]);
    }
    await pagina.close();
    revisadas++;
    // Contra el build local no hay Worker, así que /api/* falta por diseño.
    // Contra lo publicado sí cuenta: ahí ese 404 sería una caída de verdad.
    const reales = suyos.filter((s) => !(local && /\/api\//.test(s)));
    if (reales.length) fallos.push({ ruta, motivos: [...new Set(reales)] });
    process.stdout.write(reales.length ? 'x' : '.');
  }

  // El formulario de reporte no existe hasta que alguien pulsa el botón: cargar la página no
  // lo ejecuta. Se abre en una ficha y en Soporte y se exige que pinte todos sus campos.
  // Los errores que vengan del iframe de Turnstile (challenges.cloudflare.com) no son nuestros.
  const rutas = await urlsDelSitemap();
  const ficha = rutas.find((r) => /^\/pistolas\/[^/]+$/.test(r)) || rutas.find((r) => r.split('/').length === 3);
  for (const [ruta, boton, minimo] of [[ficha, '.amx-reportar-error .amx-reportar-error-boton', 9], ['/soporte', '.amx-soporte-fallo .amx-reportar-error-boton', 8]]) {
    if (!ruta) continue;
    const pagina = await navegador.newPage();
    await vigilarCsp(pagina);
    const suyos = [];
    pagina.on('pageerror', (e) => suyos.push(String(e.message).split('\n')[0]));
    pagina.on('console', (m) => {
      if (m.type() !== 'error') return;
      const donde = (m.location() && m.location().url) || '';
      if (/challenges\.cloudflare\.com/.test(donde)) return;
      suyos.push(m.text().split('\n')[0] + (donde ? ' ← ' + donde : ''));
    });
    try {
      await pagina.goto(raiz + ruta, { waitUntil: 'networkidle2', timeout: 30000 });
      await pagina.waitForSelector(boton, { timeout: 10000 });
      await pagina.$eval(boton, (b) => { b.scrollIntoView(); b.click(); });
      await pagina.waitForSelector('form.amx-reporte', { timeout: 10000 });
      const campos = await pagina.$$eval('form.amx-reporte .amx-reporte-campo, form.amx-reporte .amx-reporte-casillas', (xs) => xs.length);
      if (campos < minimo) suyos.push(`el formulario pintó ${campos} campos (esperaba ≥ ${minimo})`);
      await new Promise((ok) => setTimeout(ok, 1500));   // Turnstile carga su script al abrir
      suyos.push(...await bloqueosCsp(pagina));
    } catch (e) {
      suyos.push('formulario de reporte: ' + e.message.split('\n')[0]);
    }
    await pagina.close();
    revisadas++;
    const reales = suyos.filter((s) => !(local && /\/api\//.test(s)));
    if (reales.length) fallos.push({ ruta: ruta + ' (formulario de reporte)', motivos: [...new Set(reales)] });
    process.stdout.write(reales.length ? 'x' : '.');
  }

  // Aportar fotos (#536): el formulario no existe hasta elegir un arma. Se parte del aviso de una
  // ficha SIN foto (la Taurus GX4 Carry Graphene .380 hasta que la comunidad la aporte; si ya
  // la tiene, de /aporta-fotos) y se exige: el aviso, el formulario con sus campos, el selector
  // de archivos y que Turnstile entregue su token sin bloqueos de la CSP.
  {
    const sinFoto = '/pistolas/taurus-gx4-carry-graphene-380';
    const pagina = await navegador.newPage();
    await vigilarCsp(pagina);
    const suyos = [];
    pagina.on('pageerror', (e) => suyos.push(String(e.message).split('\n')[0]));
    pagina.on('console', (m) => {
      if (m.type() !== 'error') return;
      const donde = (m.location() && m.location().url) || '';
      if (/challenges\.cloudflare\.com/.test(donde)) return;
      suyos.push(m.text().split('\n')[0] + (donde ? ' ← ' + donde : ''));
    });
    try {
      await pagina.goto(raiz + sinFoto, { waitUntil: 'networkidle2', timeout: 30000 });
      if (await pagina.$('.amx-foto-aviso')) {
        await pagina.$eval('.amx-foto-aviso a', (a) => { a.scrollIntoView(); a.click(); });
      } else {
        await pagina.goto(raiz + '/aporta-fotos', { waitUntil: 'networkidle2', timeout: 30000 });
        await pagina.waitForSelector('.amx-aporta-fila button', { timeout: 10000 });
        await pagina.$eval('.amx-aporta-fila button', (b) => { b.scrollIntoView(); b.click(); });
      }
      await pagina.waitForSelector('form.amx-foto-form', { timeout: 10000 });
      const hay = await pagina.evaluate(() => ({
        archivo: !!document.querySelector('form.amx-foto-form input[type=file][multiple]'),
        casillas: document.querySelectorAll('form.amx-foto-form input[type=checkbox]').length,
        firma: !!document.querySelector('form.amx-foto-form input[autocomplete=nickname]'),
        filas: document.querySelectorAll('.amx-aporta-fila').length,
      }));
      if (!hay.archivo) suyos.push('el formulario de fotos no tiene el selector de archivos');
      if (hay.casillas !== 2) suyos.push(`el formulario de fotos pintó ${hay.casillas} casillas (esperaba 2)`);
      if (!hay.firma) suyos.push('el formulario de fotos no tiene la firma');
      if (hay.filas < 5) suyos.push(`/aporta-fotos listó ${hay.filas} armas (esperaba ≥ 5)`);
      if (local) {
        await pagina.waitForFunction(() => {
          const i = document.querySelector('form.amx-foto-form [name="cf-turnstile-response"]');
          return i && i.value;
        }, { timeout: 20000 });
      }
      suyos.push(...await bloqueosCsp(pagina));
    } catch (e) {
      suyos.push('aportar foto: ' + e.message.split('\n')[0]);
    }
    await pagina.close();
    revisadas++;
    const reales = suyos.filter((s) => !(local && /\/api\//.test(s)));
    if (reales.length) fallos.push({ ruta: '/aporta-fotos (formulario de foto)', motivos: [...new Set(reales)] });
    process.stdout.write(reales.length ? 'x' : '.');
  }

  // Videos (#533): el iframe de YouTube solo existe tras pulsar «reproducir», así que
  // cargar la página no prueba que la CSP lo deje entrar (frame-src). Se pulsa en la
  // Glock 19, que tiene despiece de World of Guns, y se exige el iframe sin errores.
  // Lo que pase DENTRO del iframe (anuncios, cookies de YouTube) no es nuestro.
  // Ruta fija a propósito: `rutas` trae una ficha por familia, no todas. Si la Glock 19
  // cambia de URL o pierde su video, este paso falla: cambia aquí la ficha.
  const conVideo = '/pistolas/glock-19';
  if (conVideo) {
    const pagina = await navegador.newPage();
    await vigilarCsp(pagina);
    const suyos = [];
    pagina.on('pageerror', (e) => suyos.push(String(e.message).split('\n')[0]));
    pagina.on('console', (m) => {
      if (m.type() !== 'error') return;
      const donde = (m.location() && m.location().url) || '';
      if (/youtube(-nocookie)?\.com|ytimg\.com|googlevideo\.com/.test(donde)) return;
      suyos.push(m.text().split('\n')[0] + (donde ? ' ← ' + donde : ''));
    });
    try {
      await pagina.goto(raiz + conVideo, { waitUntil: 'networkidle2', timeout: 30000 });
      await pagina.waitForSelector('.amx-video-simple-boton', { timeout: 10000 });
      await pagina.$eval('.amx-video-simple-boton', (b) => { b.scrollIntoView(); b.click(); });
      await pagina.waitForSelector('.amx-video-simple-cuadro iframe[src*="youtube-nocookie.com/embed/"]', { timeout: 10000 });
      await new Promise((ok) => setTimeout(ok, 1500));   // deja que el navegador decida si lo bloquea
      suyos.push(...await bloqueosCsp(pagina));
    } catch (e) {
      suyos.push('video: ' + e.message.split('\n')[0]);
    }
    await pagina.close();
    revisadas++;
    const reales = suyos.filter((s) => !(local && /\/api\//.test(s)));
    if (reales.length) fallos.push({ ruta: conVideo + ' (video)', motivos: [...new Set(reales)] });
    process.stdout.write(reales.length ? 'x' : '.');
  }

  // Galería de la ficha (10-dic-2026): la sección con su foto grande cargada de verdad
  // (naturalWidth > 0) y su crédito. La CZ 457 tiene galería; si la pierde, cambia aquí la ficha.
  const conGaleria = '/rifles/cz-457';
  {
    const pagina = await navegador.newPage();
    await vigilarCsp(pagina);
    const suyos = [];
    pagina.on('pageerror', (e) => suyos.push(String(e.message).split('\n')[0]));
    pagina.on('console', (m) => {
      if (m.type() !== 'error') return;
      const donde = (m.location() && m.location().url) || '';
      suyos.push(m.text().split('\n')[0] + (donde ? ' ← ' + donde : ''));
    });
    try {
      await pagina.goto(raiz + conGaleria, { waitUntil: 'networkidle2', timeout: 30000 });
      await pagina.waitForSelector('.amx-galeria-grande img', { timeout: 10000 });
      await pagina.$eval('.amx-galeria', (g) => g.scrollIntoView());
      await pagina.waitForFunction(() => {
        const img = document.querySelector('.amx-galeria-grande img');
        return img && img.complete && img.naturalWidth > 0;
      }, { timeout: 10000 });
      const credito = await pagina.$eval('.amx-galeria-credito', (c) => c.textContent);
      if (!/^Fuente: (Fabricante|Comunidad) · /.test(credito)) throw new Error(`crédito inesperado: «${credito}»`);
      suyos.push(...await bloqueosCsp(pagina));
    } catch (e) {
      suyos.push('galería: ' + e.message.split('\n')[0]);
    }
    await pagina.close();
    revisadas++;
    const reales = suyos.filter((s) => !(local && /\/api\//.test(s)));
    if (reales.length) fallos.push({ ruta: conGaleria + ' (galería)', motivos: [...new Set(reales)] });
    process.stdout.write(reales.length ? 'x' : '.');
  }

  // Videos propios con más de uno (#527): la fila de miniaturas bajo el reproductor.
  // Se pulsa la segunda y se exige que el reproductor cambie a ESE video (iframe con
  // su id) y que quede marcada. La Ruger 10/22 tiene dos reviews de Armas M&S; si
  // pierde una, cambia aquí la ficha.
  const conLista = { ruta: '/rifles/ruger-10-22', segundo: 'DrFCGoNxJwE' };
  {
    const pagina = await navegador.newPage();
    await vigilarCsp(pagina);
    const suyos = [];
    pagina.on('pageerror', (e) => suyos.push(String(e.message).split('\n')[0]));
    pagina.on('console', (m) => {
      if (m.type() !== 'error') return;
      const donde = (m.location() && m.location().url) || '';
      if (/youtube(-nocookie)?\.com|ytimg\.com|googlevideo\.com/.test(donde)) return;
      suyos.push(m.text().split('\n')[0] + (donde ? ' ← ' + donde : ''));
    });
    try {
      await pagina.goto(raiz + conLista.ruta, { waitUntil: 'networkidle2', timeout: 30000 });
      await pagina.waitForSelector('.amx-video-miniatura', { timeout: 10000 });
      const n = await pagina.$$eval('.amx-video-miniatura', (bs) => bs.length);
      if (n < 2) throw new Error(`esperaba 2 miniaturas o más y hay ${n}`);
      await pagina.$$eval('.amx-video-miniatura', (bs) => { bs[1].scrollIntoView(); bs[1].click(); });
      await pagina.waitForSelector(`.amx-video-lista iframe[src*="youtube-nocookie.com/embed/${conLista.segundo}"]`, { timeout: 10000 });
      const marcada = await pagina.$$eval('.amx-video-miniatura', (bs) => bs[1].getAttribute('aria-pressed'));
      if (marcada !== 'true') throw new Error('la miniatura elegida no queda marcada (aria-pressed)');
      await new Promise((ok) => setTimeout(ok, 1500));
      suyos.push(...await bloqueosCsp(pagina));
    } catch (e) {
      suyos.push('videos: ' + e.message.split('\n')[0]);
    }
    await pagina.close();
    revisadas++;
    const reales = suyos.filter((s) => !(local && /\/api\//.test(s)));
    if (reales.length) fallos.push({ ruta: conLista.ruta + ' (miniaturas de video)', motivos: [...new Set(reales)] });
    process.stdout.write(reales.length ? 'x' : '.');
  }

  // Reseña y denuncia (#530): el widget solo existe tras votar o empezar a escribir, así que
  // cargar la página no lo prueba. Se exige que Turnstile entregue su token (en local, la
  // clave de prueba de Cloudflare siempre lo da) y que no haya bloqueos de la CSP.
  for (const [ruta, accion, contenedor, nombre] of [
    [ficha, (p) => p.$eval('.amx-sello-voto--si', (b) => { b.scrollIntoView(); b.click(); }), '.amx-comentarios .amx-reporte-turnstile', 'reseña'],
    ['/soporte', (p) => p.$eval('#soporte-detalle', (t) => { t.scrollIntoView(); t.focus(); }), '.amx-soporte-denuncia .amx-reporte-turnstile', 'denuncia'],
  ]) {
    if (!ruta) continue;
    const pagina = await navegador.newPage();
    await vigilarCsp(pagina);
    const suyos = [];
    pagina.on('pageerror', (e) => suyos.push(String(e.message).split('\n')[0]));
    pagina.on('console', (m) => {
      if (m.type() !== 'error') return;
      const donde = (m.location() && m.location().url) || '';
      if (/challenges\.cloudflare\.com/.test(donde)) return;
      suyos.push(m.text().split('\n')[0] + (donde ? ' ← ' + donde : ''));
    });
    try {
      await pagina.goto(raiz + ruta, { waitUntil: 'networkidle2', timeout: 30000 });
      await accion(pagina);
      await pagina.waitForSelector(contenedor, { timeout: 10000 });
      if (local) {
        await pagina.waitForFunction((sel) => {
          const i = document.querySelector(sel + ' [name="cf-turnstile-response"]');
          return i && i.value;
        }, { timeout: 20000 }, contenedor);
      }
      suyos.push(...await bloqueosCsp(pagina));
    } catch (e) {
      suyos.push(`${nombre}: ` + e.message.split('\n')[0]);
    }
    await pagina.close();
    revisadas++;
    const reales = suyos.filter((s) => !(local && /\/api\//.test(s)));
    if (reales.length) fallos.push({ ruta: `${ruta} (${nombre})`, motivos: [...new Set(reales)] });
    process.stdout.write(reales.length ? 'x' : '.');
  }
} finally {
  await navegador.close();
  if (local) local.server.close();
}

console.log(`\nsmoke: ${revisadas} páginas en ${raiz}`);
if (fallos.length) {
  for (const f of fallos) console.error(`  ✖ ${f.ruta}\n      ${f.motivos.join('\n      ')}`);
  console.error(`\n${fallos.length} de ${revisadas} con errores.`);
  process.exit(1);
}
console.log('sin errores de consola.');
