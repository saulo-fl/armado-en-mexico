// Armado en México — Copyright (C) 2026 Saulo Flores León
// SPDX-License-Identifier: AGPL-3.0-or-later
// Software libre bajo AGPL-3.0. Sujeto además a los términos adicionales
// (§7 c, e) de TERMINOS-ADICIONALES.md, en la raíz del repositorio.

// Pruebas del lado web de las fotos de la comunidad (#536, PR 3) —
// `node --test scripts/fotos-web.test.mjs`. El formulario vive en
// src/components/aporta-foto.jsx; lo que recibe, en functions/api/_fotos.js. Aquí se vigila
// que no se desacompasen y que la privacidad (recodificar con canvas) no se pueda saltar.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { FOTOS_POR_ENVIO, FOTO_MAX_BYTES, FOTO_MIN_BYTES } from '../functions/api/_fotos.js';

const leer = (r) => readFileSync(new URL('../' + r, import.meta.url), 'utf8');
const jsx = leer('src/components/aporta-foto.jsx');
const servidor = leer('functions/api/_fotos.js');
const num = (nombre) => {
  const m = new RegExp(`const ${nombre} = ([^;]+);`).exec(jsx);
  assert.ok(m, `aporta-foto.jsx no declara ${nombre}`);
  return Function(`return (${m[1]});`)();
};

test('los topes del formulario son los del servidor', () => {
  assert.equal(num('FOTOS_POR_ENVIO'), FOTOS_POR_ENVIO);
  assert.equal(num('FOTO_MAX_BYTES'), FOTO_MAX_BYTES);
  assert.equal(num('FOTO_MIN_BYTES'), FOTO_MIN_BYTES);
});

test('PRIVACIDAD: lo que se envía es el blob recodificado con un canvas, nunca el archivo original', () => {
  assert.match(jsx, /canvas\.toBlob\(ok, 'image\/jpeg'/, 'la foto debe salir de canvas.toBlob (así se borra el EXIF)');
  assert.match(jsx, /drawImage\(img, 0, 0, ancho, alto\)/);
  assert.match(jsx, /body: blob/, 'fetch debe mandar el blob recodificado');
  assert.match(jsx, /enviarUnaFoto\(f\.blob, meta\)/);
  // El File original (`archivo`, `.file`, `e.target.files`) no puede llegar a un fetch/body.
  assert.doesNotMatch(jsx, /body: *(archivo|file|f\.archivo|f\.file)\b/);
  assert.doesNotMatch(jsx, /enviarUnaFoto\((archivo|f\.archivo|f\.file)\b/);
  // La orientación del EXIF se aplica ANTES de borrarlo (si no, la foto saldría de lado).
  assert.match(jsx, /imageOrientation: 'from-image'/);
});

test('Content-Type y cabecera coinciden con lo que lee el servidor', () => {
  const cab = /export const CABECERA = '([^']+)'/.exec(servidor)[1];
  assert.ok(jsx.includes(`'${cab}': encodeURIComponent(JSON.stringify(meta))`), 'la cabecera debe ir con encodeURIComponent(JSON)');
  assert.ok(jsx.includes("'Content-Type': 'image/jpeg'"));
  assert.ok(jsx.includes("'/api/append/fotos'"));
  assert.match(jsx, /useTurnstile\('foto', true\)/);
});

test('los campos de la primera foto y de las siguientes son los que acepta normalizarMetaFoto', () => {
  for (const campo of ['armaId', 'firma', 'github', 'email', 'nota', 'propia: true', 'licencia: true', 'turnstile']) {
    assert.ok(jsx.includes(campo), `falta ${campo} en la primera foto`);
  }
  assert.match(jsx, /folio: envio\.current\.folio, ticket: envio\.current\.ticket/);
});

test('cada error que el servidor puede dar al visitante tiene mensaje en el formulario', () => {
  const errores = new Set([...servidor.matchAll(/error: '([a-z_]+)'/g)].map((m) => m[1]));
  for (const e of ['sin_backend', 'ocupado_reintenta']) errores.delete(e);   // los cubre amxMensajeEnvio (reportes.jsx)
  errores.delete('meta_invalida');
  assert.ok(errores.size > 8, 'no se leyeron los errores del servidor');
  const sinMensaje = [...errores].filter((e) => !new RegExp(`\\b${e}:`).test(jsx));
  assert.deepEqual(sinMensaje, [], 'errores de _fotos.js sin mensaje en aporta-foto.jsx');
});

test('index.html carga los datos y el formulario antes de screens-2, y _headers los revalida', () => {
  const html = leer('src/pages/index.html');
  const pos = (f) => html.search(new RegExp(`<script src="${f.replace('.', '\\.')}\\?v=[^"]+"`));
  for (const f of ['data-fotos-pendientes.js', 'turnstile.js', 'reportes.js', 'aporta-foto.js']) assert.ok(pos(f) > 0, `index.html no carga ${f} con ?v=`);
  assert.ok(pos('data-fotos-pendientes.js') < pos('screens-2.js'));
  assert.ok(pos('reportes.js') < pos('aporta-foto.js'), 'aporta-foto usa amxMensajeEnvio de reportes.js');
  assert.ok(pos('aporta-foto.js') < pos('screens-2.js'));
  const cabeceras = leer('public/_headers').replace(/\r\n/g, '\n');
  for (const f of ['/aporta-foto.js', '/data-fotos-pendientes.js']) assert.ok(cabeceras.includes(f + '\n  Cache-Control: public, max-age=0, must-revalidate'), `_headers no revalida ${f}`);
});

test('admin: la pestaña FOTOS está, con su insignia de pendientes y los motivos del servidor', () => {
  const admin = leer('src/admin.jsx');
  assert.match(admin, /id: 'fotos', +label: 'FOTOS', +badge: stats\.fotos \|\| null/);
  assert.match(admin, /tab === 'fotos' +&& <FotosTab/);
  assert.match(admin, /window\.Store\.accionFotoComunidad\('aprobar'|actuar\('aprobar'/);
  assert.match(admin, /datos\.motivos/, 'los motivos de rechazo salen de la respuesta del servidor, no se duplican');
  const store = leer('src/lib/store.js');
  assert.match(store, /\/admin\/fotos\?imagen=1&id=/);
});

test('/aporta-fotos está en el prerender y el menú; Soporte la enlaza', () => {
  assert.match(leer('scripts/build-prerender.mjs'), /ruta: 'aporta-fotos'[^}]*enSitemap: true/s);
  assert.match(leer('src/app.jsx'), /'aporta-fotos': 'aporta-fotos'/);
  assert.match(leer('src/screens/screens-2.jsx'), /\['aporta-fotos', '◎ Aporta una foto'\]/);
});
