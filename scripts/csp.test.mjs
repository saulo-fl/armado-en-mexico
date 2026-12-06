// Pruebas de la CSP (#533): scripts/csp.mjs y lo que el build deja en out/_headers.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { huella, analizarHtml, politica, aplicarCsp, cspDeHeaders, MARCADOR, FUENTES } from './csp.mjs';

const HEADERS_FUENTE = readFileSync(new URL('../public/_headers', import.meta.url), 'utf8');

function sitio(paginas, headers = '/*\n  X-Frame-Options: SAMEORIGIN\n  Content-Security-Policy: __CSP__\n') {
  const dir = mkdtempSync(join(tmpdir(), 'amx-csp-'));
  writeFileSync(join(dir, '_headers'), headers);
  for (const [ruta, html] of Object.entries(paginas)) {
    mkdirSync(join(dir, ruta, '..'), { recursive: true });
    writeFileSync(join(dir, ruta), html);
  }
  return dir;
}

test('la huella es la sha256 en base64 del texto que lee el navegador (CRLF → LF)', () => {
  // Vector conocido: sha256("") en base64.
  assert.equal(huella(''), "'sha256-47DEQpj8HBSa+/TImW+5JCeuQeRkm5NMpJWZG3hSuFU='");
  // El parser de HTML normaliza el fin de línea antes de hashear: un .html con CRLF
  // (checkout de Windows) y otro con LF (build de Cloudflare) dan la misma huella.
  assert.equal(huella('a\r\nb\rc'), huella('a\nb\nc'));
  assert.notEqual(huella('a\nb'), huella('a\n b'));
});

test('analizarHtml: huella solo de lo ejecutable; JSON-LD fuera; externos y manejadores detectados', () => {
  const r = analizarHtml([
    '<script>uno()</script>',
    '<script type="application/ld+json">{"a":1}</script>',
    '<script src="app.js?v=1"></script>',
    '<script defer src="https://static.cloudflareinsights.com/beacon.min.js"></script>',
    '<img src="x.png" onerror="alert(1)">',
  ].join('\n'));
  assert.deepEqual(r.huellas, [huella('uno()')]);
  assert.deepEqual(r.externos, ['https://static.cloudflareinsights.com']);
  assert.equal(r.manejadores.length, 1);
});

test('la política no abre la puerta a scripts inline ni a plugins', () => {
  const p = politica({ huellas: [huella('x')], nonce: 'abc' });
  const script = p.split('; ').find((d) => d.startsWith('script-src '));
  assert.ok(!script.includes("'unsafe-inline'"), 'script-src no lleva unsafe-inline');
  assert.ok(!script.includes("'unsafe-eval'"), 'script-src no lleva unsafe-eval');
  assert.ok(script.includes(huella('x')) && script.includes("'nonce-abc'"));
  for (const d of ["object-src 'none'", "base-uri 'self'", "frame-ancestors 'self'", "default-src 'self'"]) {
    assert.ok(p.includes(d), 'falta ' + d);
  }
  assert.ok(p.includes('frame-src https://www.youtube-nocookie.com'), 'los videos de las fichas');
  assert.ok(FUENTES.script.some((o) => new URL(o).host === 'challenges.cloudflare.com'), 'Turnstile del reporte web');
});

test('analizarHtml reconoce cierres </script> con espacios, saltos o mayúsculas', () => {
  // El navegador cierra el script en `</script >`, `</SCRIPT\n>` o `</script\t>`.
  // Si el análisis no lo ve, junta dos scripts en uno y la huella sale mal.
  const cierres = ['</script>', '</script >', '</SCRIPT\n>', '</script\t\t>', '</Script\r\n >'];
  for (const c of cierres) {
    const r = analizarHtml('<script>a()' + c + '<p>x</p><script>b()</script>');
    assert.deepEqual(r.huellas, [huella('a()'), huella('b()')], 'cierre ' + JSON.stringify(c));
  }
});

test('aplicarCsp escribe la política con las huellas de todas las páginas', () => {
  const dir = sitio({ 'index.html': '<script>a()</script>', 'pistolas/glock-19/index.html': '<script>b()</script><script>a()</script>' });
  const r = aplicarCsp(dir, { nonce: 'fijo' });
  assert.equal(r.paginas, 2);
  assert.equal(r.huellas, 2);
  const csp = cspDeHeaders(readFileSync(join(dir, '_headers'), 'utf8'));
  assert.ok(csp.includes(huella('a()')) && csp.includes(huella('b()')));
  assert.ok(!csp.includes(MARCADOR));
});

test('aplicarCsp rompe el build ante lo que la política bloquearía', () => {
  assert.throws(() => aplicarCsp(sitio({ 'a.html': '<button onclick="x()">x</button>' })), /manejador inline/);
  assert.throws(() => aplicarCsp(sitio({ 'a.html': '<script src="https://unpkg.com/x.js"></script>' })), /no está en FUENTES\.script/);
  assert.throws(() => aplicarCsp(sitio({ 'a.html': '<p>x</p>' }, '/*\n  X-Frame-Options: SAMEORIGIN\n')), /marcador/);
  const muchos = Object.fromEntries(Array.from({ length: 40 }, (_, i) => [`p${i}.html`, `<script>f${i}()</script>`]));
  assert.throws(() => aplicarCsp(sitio(muchos)), /2000/);
});

test('public/_headers lleva el marcador una sola vez, dentro del bloque /*', () => {
  const t = HEADERS_FUENTE.replace(/\r\n/g, '\n');
  const lineas = t.split('\n').filter((l) => l.includes('Content-Security-Policy:'));
  assert.equal(lineas.length, 1);
  assert.equal(lineas[0].trim(), 'Content-Security-Policy: ' + MARCADOR);
  const bloque = t.slice(t.indexOf('\n/*\n'), t.indexOf('\n\n', t.indexOf('\n/*\n')));
  assert.ok(bloque.includes(MARCADOR), 'la CSP tiene que aplicar a todo el sitio');
});

// Tras `npm run build` (como canónicos en CI): todo <script> inline servido tiene su huella.
const OUT = new URL('../out/', import.meta.url);
const hayBuild = existsSync(new URL('_headers', OUT)) && existsSync(new URL('index.html', OUT));
test('el build dejó en out/_headers una CSP que cubre cada script inline de out/', { skip: !hayBuild && !process.env.CANONICOS_EXIGE_BUILD }, () => {
  const csp = cspDeHeaders(readFileSync(new URL('_headers', OUT), 'utf8'));
  assert.ok(csp && !csp.includes(MARCADOR), 'out/_headers sin CSP: el build no corrió aplicarCsp');
  const raiz = fileURLToPath(OUT);
  const pendientes = [raiz];
  let n = 0;
  while (pendientes.length) {
    const d = pendientes.pop();
    for (const f of readdirSync(d)) {
      const p = join(d, f);
      if (statSync(p).isDirectory()) { pendientes.push(p); continue; }
      if (!f.endsWith('.html')) continue;
      n++;
      for (const h of analizarHtml(readFileSync(p, 'utf8')).huellas) assert.ok(csp.includes(h), `${p}: script inline sin huella en la CSP`);
    }
  }
  assert.ok(n > 100, `solo ${n} HTML en out/`);
});
