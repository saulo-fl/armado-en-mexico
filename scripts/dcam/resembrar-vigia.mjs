#!/usr/bin/env node
// Vigía de resembrado D1 — Armado en México (APOLO, cada 15 min por systemd --user).
//
// Problema: D1 (dominio `armas`) PISA a data.js al hidratar. Publicar un inventario
// no basta; había que resembrar a mano tras cada merge.
//
// Cómo decide, sin git y sin adivinar cuándo terminó el deploy:
//   1. Baja los data-precios.js + data.js que armado.mx SIRVE HOY. Si el deploy de
//      Pages no ha terminado, sigue sirviendo el viejo y no hay nada nuevo que hacer.
//   2. Si ese código publicado es el mismo que la última vez que resembramos
//      (estado en resembrar-vigia.json), no toca nada: cualquier diferencia con D1
//      es una edición hecha desde el admin y es de Saulo.
//   3. Si el código publicado es NUEVO, compara arma por arma contra D1 (leída por la API de
//      Cloudflare: /api/state puede ir hasta 20 h atrás por su caché, ver functions/api/state.js).
//      Resiembra si las diferencias son de inventario (priceExact, priceLvl, armas
//      nuevas). Otros campos (nombre, img, historia…) también se resiembran, pero
//      SOLO si D1 no se tocó desde el panel: para cada (ficha, campo) que difiere,
//      D1 debe tener exactamente lo que escribimos la última vez (la foto guardada en
//      resembrar-vigia-base.json). Si algún campo difiere de esa foto (edición del
//      panel), no hay foto, o hay ids que existen solo en D1 → NO escribe, avisa por
//      Telegram una vez y espera a Saulo.
//   4. Tras escribir, relee D1 y exige que coincida con el código, y guarda
//      lo escrito como la nueva foto base.
//
// Solo el dominio `armas`. `pages` NUNCA (D1 tiene una página `legal` que el código no).
// Misma transformación que .claude/skills/sincronizar-d1/scripts/resembrar.js.
//
// Uso:  resembrar-vigia.mjs            (lo que corre el timer)
//       resembrar-vigia.mjs --simular  (dice qué haría; no escribe ni guarda estado)
//       resembrar-vigia.mjs --base     (marca el código publicado actual como ya
//                                       resembrado y guarda su foto base, sin
//                                       escribir en D1)
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import crypto from 'node:crypto';
import { pathToFileURL } from 'node:url';

const DIR = process.env.DCAM_DIR || '/home/saulo/apps/armadomx/dcam-bot';
const SITIO = 'https://armado.mx';
const CUENTA = '093b05ab8c36ac3d4c79e73b7e4b5d5b';   // no es secreto
const BASE_D1 = '0b044863-4127-44c5-a6b9-0f72607a0c08'; // wrangler.toml → database_id
const ESTADO = path.join(DIR, 'resembrar-vigia.json');
const FOTO = path.join(DIR, 'resembrar-vigia-base.json'); // armas que escribimos la última vez
const LOG = path.join(DIR, 'resembrar-vigia.log');
const CAMPOS_INVENTARIO = new Set(['priceExact', 'priceLvl']);
const simular = process.argv.includes('--simular');
const soloBase = process.argv.includes('--base');

const ahora = () => new Date().toISOString();
const log = (m) => { const l = `${ahora()} ${m}`; console.log(l); if (!simular) fs.appendFileSync(LOG, l + '\n'); };
const leerEnv = (f) => Object.fromEntries(
  fs.readFileSync(path.join(DIR, f), 'utf8').split('\n')
    .map((l) => l.trim()).filter((l) => l && !l.startsWith('#') && l.includes('='))
    .map((l) => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1).replace(/^["']|["']$/g, '')]));
const leerEstado = () => { try { return JSON.parse(fs.readFileSync(ESTADO, 'utf8')); } catch { return {}; } };
const guardarEstado = (e) => { if (!simular) fs.writeFileSync(ESTADO, JSON.stringify(e, null, 2) + '\n'); };
// La foto solo vale si es del mismo código que el estado dice haber resembrado.
const leerFoto = (huella) => {
  try {
    const f = JSON.parse(fs.readFileSync(FOTO, 'utf8'));
    return f && f.huella === huella && Array.isArray(f.armas) ? f.armas : null;
  } catch { return null; }
};
const guardarFoto = (huella, armas) => {
  if (simular) return;
  const tmp = FOTO + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify({ huella, fecha: ahora(), armas }) + '\n');
  fs.renameSync(tmp, FOTO);
};
const sha = (s) => crypto.createHash('sha256').update(s).digest('hex').slice(0, 16);

async function bajar(ruta) {
  // Solo para probar: VIGIA_CODIGO_DIR=<dir con data-precios.js y data.js> sustituye
  // al código publicado (p. ej. el de un commit viejo). Nunca en el timer.
  const prueba = process.env.VIGIA_CODIGO_DIR;
  if (prueba && ruta.startsWith('/data')) return fs.readFileSync(path.join(prueba, ruta.slice(1)), 'utf8');
  const r = await fetch(`${SITIO}${ruta}${ruta.includes('?') ? '&' : '?'}vigia=${Date.now()}`,
    { headers: { 'cache-control': 'no-cache' }, signal: AbortSignal.timeout(30000) });
  if (!r.ok) throw new Error(`${ruta} → HTTP ${r.status}`);
  return r.text();
}

// Relee D1 tras escribir; se reintenta cada 10 s hasta 2 min antes de dar el aviso (Saulo,
// 07-nov-2026). Desde el 10-dic-2026 se lee D1 y no /api/state: este recuerda su versión 10 min, o
// 20 h tras un cambio, así que un resembrado se ve en armado.mx hasta que esa caché venza.
// Devuelve cuántas lecturas hicieron falta, o -1 si nunca coincidió.
const ESPERA_COINCIDA_S = Number(process.env.VIGIA_ESPERA_S ?? 120);
const PASO_COINCIDA_S = Number(process.env.VIGIA_PASO_S ?? 10);
export async function esperarCoincida(leer, json, { total = ESPERA_COINCIDA_S, paso = PASO_COINCIDA_S, dormir } = {}) {
  dormir = dormir || ((s) => new Promise((r) => setTimeout(r, s * 1000)));
  const intentos = Math.floor(total / paso) + 1;
  for (let i = 1; i <= intentos; i++) {
    try {
      if (JSON.stringify(await leer()) === json) return i;
    } catch { /* un fallo de red en medio no es la respuesta final */ }
    if (i < intentos) await dormir(paso);
  }
  return -1;
}

async function telegram(texto) {
  if (simular) { console.log('[telegram simulado]\n' + texto); return; }
  try {
    const { TG_TOKEN, TG_CHAT_ID } = leerEnv('telegram.env');
    const r = await fetch(`https://api.telegram.org/bot${TG_TOKEN}/sendMessage`, {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ chat_id: TG_CHAT_ID, text: texto, disable_web_page_preview: true }),
      signal: AbortSignal.timeout(20000),
    });
    if (!r.ok) log(`telegram HTTP ${r.status}`);
  } catch (e) { log(`telegram falló: ${e.message}`); }
}

// Las armas que DEBERÍA tener D1, sacadas del código publicado (igual que el navegador:
// data-precios.js antes que data.js; las sin foto van con img vacía).
export function armasDelCodigo(precios, datos) {
  const ctx = vm.createContext({ console: { log() {}, warn() {}, error() {} } });
  ctx.window = ctx;
  vm.runInContext(precios, ctx, { filename: 'data-precios.js', timeout: 10000 });
  vm.runInContext(datos, ctx, { filename: 'data.js', timeout: 10000 });
  const db = ctx.DB;
  if (!Array.isArray(db) || db.length < 50) throw new Error(`data.js no dio un catálogo válido (${db?.length})`);
  return JSON.parse(JSON.stringify(db.map((a) => {
    const c = Object.assign({}, a);
    if (String(c.img || '').startsWith('data:')) c.img = '';
    return c;
  })));
}

// Igualdad profunda sin depender del orden de las claves.
const canon = (v) => JSON.stringify(v, (_k, x) => (x && typeof x === 'object' && !Array.isArray(x)
  ? Object.fromEntries(Object.keys(x).sort().map((k) => [k, x[k]])) : x));
const igual = (a, b) => canon(a) === canon(b);

export function comparar(codigo, d1) {
  const enD1 = new Map(d1.map((a) => [a.id, a]));
  const ids = new Set(codigo.map((a) => a.id));
  const nuevas = codigo.filter((a) => !enD1.has(a.id)).map((a) => a.nombre || a.name || a.id);
  const soloD1 = d1.filter((a) => !ids.has(a.id)).map((a) => `${a.id} ${a.nombre || a.name || ''}`.trim());
  let precios = 0;
  const otros = {};
  const cambiosFicha = [];   // [{ id, nombre, campo }] de campos que no son de inventario
  for (const a of codigo) {
    const p = enD1.get(a.id);
    if (!p) continue;
    let cambioPrecio = false;
    for (const k of new Set([...Object.keys(a), ...Object.keys(p)])) {
      if (JSON.stringify(a[k]) === JSON.stringify(p[k])) continue;
      if (CAMPOS_INVENTARIO.has(k)) cambioPrecio = true;
      else {
        (otros[k] ||= []).push(a.nombre || a.name || a.id);
        cambiosFicha.push({ id: a.id, nombre: a.nombre || a.name || String(a.id), campo: k });
      }
    }
    if (cambioPrecio) precios++;
  }
  return { nuevas, soloD1, precios, otros, cambiosFicha };
}

// Qué hacer con un código publicado nuevo: 'nada' | 'resembrar' | 'avisar'.
// `base` = las armas que escribimos en D1 la última vez (foto), o null si no hay.
// Un campo que no es de inventario se resiembra solo si D1 sigue teniendo el valor de
// la foto: así sabemos que el cambio viene del código y no de una edición del panel.
export function decidir(codigo, d1, base = null) {
  if (JSON.stringify(codigo) === JSON.stringify(d1)) return { accion: 'nada' };
  const c = comparar(codigo, d1);
  if (c.soloD1.length) return { accion: 'avisar', ...c, fichas: [] };
  if (!c.cambiosFicha.length) return { accion: 'resembrar', ...c, fichas: [] };
  if (!Array.isArray(base)) return { accion: 'avisar', ...c, fichas: [] };
  const enD1 = new Map(d1.map((a) => [a.id, a]));
  const enBase = new Map(base.map((a) => [a.id, a]));
  const editadoEnPanel = c.cambiosFicha.some(({ id, campo }) => {
    const b = enBase.get(id);
    return !b || !igual(enD1.get(id)?.[campo], b[campo]);
  });
  if (editadoEnPanel) return { accion: 'avisar', ...c, fichas: [] };
  const fichas = [...new Map(c.cambiosFicha.map((x) => [x.id, x.nombre])).values()];
  return { accion: 'resembrar', ...c, fichas };
}

async function leerArmasD1(token) {
  const r = await fetch(`https://api.cloudflare.com/client/v4/accounts/${CUENTA}/d1/database/${BASE_D1}/query`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ sql: 'SELECT data FROM state WHERE domain = ?', params: ['armas'] }),
    signal: AbortSignal.timeout(60000),
  }).then((res) => res.json());
  const fila = r.result?.[0]?.results?.[0];
  if (!r.success || !fila) throw new Error(`no pude leer armas de D1: ${JSON.stringify(r.errors)}`);
  const armas = JSON.parse(fila.data);
  if (!Array.isArray(armas)) throw new Error('D1 no trae armas como lista');
  return armas;
}

async function escribirD1(token, armas) {
  const r = await fetch(`https://api.cloudflare.com/client/v4/accounts/${CUENTA}/d1/database/${BASE_D1}/query`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      sql: "UPDATE state SET data = ?, updated_at = datetime('now') WHERE domain = ?",
      params: [JSON.stringify(armas), 'armas'],
    }),
    signal: AbortSignal.timeout(60000),
  }).then((res) => res.json());
  const cambios = r.result?.[0]?.meta?.changes;
  if (!r.success || cambios !== 1) throw new Error(`D1 no aceptó la escritura: ${JSON.stringify(r.errors)} (filas ${cambios})`);
}

async function main() {
  const estado = leerEstado();
  const [precios, datos] = await Promise.all([bajar('/data-precios.js'), bajar('/data.js')]);
  const huella = sha(precios + '\u0000' + datos);
  const codigo = armasDelCodigo(precios, datos);

  if (soloBase) {
    guardarFoto(huella, codigo);
    guardarEstado({ ...estado, codigoResembrado: huella, fecha: ahora(), alertado: null });
    log(`${simular ? "[simulado] " : ""}base marcada: código publicado ${huella} (${codigo.length} armas) y foto base guardada, sin escribir en D1`);
    return;
  }
  if (estado.codigoResembrado === huella) return; // nada nuevo publicado: silencio

  const { CLOUDFLARE_API_TOKEN } = leerEnv('cloudflare.env');
  const enD1 = await leerArmasD1(CLOUDFLARE_API_TOKEN);
  const json = JSON.stringify(codigo);
  const c = decidir(codigo, enD1, leerFoto(estado.codigoResembrado));
  if (c.accion === 'nada') {
    guardarFoto(huella, codigo);
    guardarEstado({ ...estado, codigoResembrado: huella, fecha: ahora(), alertado: null });
    log(`código nuevo ${huella}, D1 ya coincidía — nada que escribir`);
    return;
  }
  const raros = Object.keys(c.otros);
  if (c.accion === 'avisar') {
    if (estado.alertado === huella) return; // ya avisó de este mismo código
    const lineas = ['⚠️ Armado MX: hay código nuevo publicado pero NO resembré D1.', ''];
    if (c.soloD1.length) lineas.push(`Armas que existen solo en D1 (se borrarían): ${c.soloD1.slice(0, 10).join(', ')}${c.soloD1.length > 10 ? '…' : ''}`);
    for (const k of raros) lineas.push(`Cambia «${k}» en ${c.otros[k].length}: ${c.otros[k].slice(0, 5).join(', ')}${c.otros[k].length > 5 ? '…' : ''}`);
    lineas.push('', 'No son cambios de inventario y D1 no coincide con lo último que resembré (o no tengo foto base): puede haber ediciones del panel. Pide a tu agente revisarlo y resembrar a mano.');
    await telegram(lineas.join('\n'));
    guardarEstado({ ...estado, alertado: huella });
    log(`NO resembrado ${huella}: soloD1=${c.soloD1.length} otrosCampos=${raros.join(',')}`);
    return;
  }

  const nf = c.fichas.length;
  const resumen = `${c.precios} precios${c.nuevas.length ? ` y ${c.nuevas.length} armas nuevas` : ''}` +
    (nf ? ` y ${nf} ficha${nf === 1 ? '' : 's'} con nombre/foto/texto: ${c.fichas.slice(0, 5).join(', ')}${nf > 5 ? '…' : ''}` : '');
  if (simular) { console.log(`[simulado] resembraría D1: ${resumen}`); return; }

  await escribirD1(CLOUDFLARE_API_TOKEN, codigo);
  const vueltas = await esperarCoincida(() => leerArmasD1(CLOUDFLARE_API_TOKEN), json);
  if (vueltas < 0) throw new Error(`escribí en D1 pero al releerla sigue sin coincidir con el código tras ${ESPERA_COINCIDA_S} s`);

  guardarFoto(huella, codigo);
  guardarEstado({ codigoResembrado: huella, fecha: ahora(), alertado: null });
  log(`resembrado ${huella}: ${resumen} (${codigo.length} armas)`);
  await telegram(`✅ Armado MX: D1 resembrado solo — ${resumen}.\n${codigo.length} armas; comprobado en D1. armado.mx lo mostrará al vencer su caché (hasta 20 h).` +
    (c.nuevas.length ? `\nNuevas: ${c.nuevas.slice(0, 8).join(', ')}${c.nuevas.length > 8 ? '…' : ''}` : ''));
}

const esPrincipal = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (esPrincipal) main().catch(async (e) => {
  log(`ERROR ${e.message}`);
  const estado = leerEstado();
  const clave = `error:${e.message}`;
  if (estado.alertado !== clave) {   // un aviso por error distinto, no cada 15 min
    await telegram(`❌ Armado MX: falló el resembrado automático de D1.\nMotivo: ${e.message}\nSi el motivo es que D1 no coincide al releerla, revísala antes de resembrar a mano.`);
    guardarEstado({ ...estado, alertado: clave });
  }
  process.exit(1);
});
