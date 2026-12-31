// Pruebas del aviso con candado tomado (candado_ocupado en
// scripts/dcam/conciliar-pipeline.sh). Contrato: si otro proceso tiene el candado
// y hay señal pendiente, se avisa por Telegram con la fecha de la señal; sin señal,
// solo se anota en el log. DCAM_PIPELINE permite apuntar a otra copia.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const SCRIPT = process.env.DCAM_PIPELINE || path.join(AQUI, 'conciliar-pipeline.sh');

function correr(senal) {
  const t = fs.mkdtempSync(path.join(os.tmpdir(), 'dcam-candado-'));
  if (senal !== undefined) fs.writeFileSync(path.join(t, 'senal.json'), senal);
  const fn = execFileSync('awk', ['/^candado_ocupado\\(\\)\\{/,/^}/', SCRIPT], { encoding: 'utf8' });
  const arnes = `set -uo pipefail
LOG="$T/log"; SENAL="$T/senal.json"
log(){ echo "$*" >>"$LOG"; }
telegram(){ echo "$*" >>"$T/tg"; }
${fn}
declare -F candado_ocupado >/dev/null || { echo "SIN_FUNCION"; exit 99; }
candado_ocupado; echo "rc=$?"
`;
  const r = spawnSync('bash', ['-c', arnes], { encoding: 'utf8', env: { ...process.env, T: t } });
  const leer = (f) => (fs.existsSync(path.join(t, f)) ? fs.readFileSync(path.join(t, f), 'utf8') : '');
  return { out: r.stdout, tg: leer('tg').trim().split('\n').filter(Boolean), log: leer('log') };
}

test('con señal pendiente avisa por Telegram con la fecha', () => {
  const r = correr(JSON.stringify({ fecha: '30-DIC-2026', pdfs: [] }));
  assert.match(r.out, /rc=0/);
  assert.equal(r.tg.length, 1);
  assert.match(r.tg[0], /30-DIC-2026/);
  assert.match(r.tg[0], /NO arrancó/);
  assert.match(r.log, /otro pipeline en curso/);
});

test('sin señal no avisa, solo anota', () => {
  const r = correr();
  assert.match(r.out, /rc=0/);
  assert.equal(r.tg.length, 0);
  assert.match(r.log, /otro pipeline en curso/);
});

test('señal ilegible: avisa igual, con fecha desconocida', () => {
  const r = correr('{no es json');
  assert.match(r.out, /rc=0/);
  assert.equal(r.tg.length, 1);
  assert.match(r.tg[0], /DCAM \? pero/);
});
