// Pruebas de limpiar_build_viejo (scripts/dcam/conciliar-pipeline.sh): antes de
// npm test el paso 4 borra un out/ que haya quedado en el checkout, porque las
// suites que auditan el build (csp, canonicos) probarían un sitio viejo
// (01-DIC-2026). Sin out/ no hace nada. DCAM_PIPELINE apunta a otra copia.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const SCRIPT = process.env.DCAM_PIPELINE || path.join(AQUI, 'conciliar-pipeline.sh');

function correr(conOut) {
  const t = fs.mkdtempSync(path.join(os.tmpdir(), 'dcam-out-'));
  if (conOut) {
    fs.mkdirSync(path.join(t, 'out', 'armas'), { recursive: true });
    fs.writeFileSync(path.join(t, 'out', '_headers'), '/*\n');
  }
  const fn = execFileSync('awk', ['/^limpiar_build_viejo\\(\\)\\{/,/^}/', SCRIPT], { encoding: 'utf8' });
  const arnes = `set -uo pipefail
cd "$T"; LOG="$T/log"; MOTIVO=""
log(){ echo "$*" >>"$LOG"; }
${fn}
declare -F limpiar_build_viejo >/dev/null || { echo "SIN_FUNCION"; exit 99; }
limpiar_build_viejo; echo "rc=$?"
`;
  const r = spawnSync('bash', ['-c', arnes], { encoding: 'utf8', env: { ...process.env, T: t } });
  const log = fs.existsSync(path.join(t, 'log')) ? fs.readFileSync(path.join(t, 'log'), 'utf8') : '';
  return { out: r.stdout, hayOut: fs.existsSync(path.join(t, 'out')), log };
}

test('borra un out/ viejo antes de npm test y lo anota', () => {
  const r = correr(true);
  assert.match(r.out, /rc=0/);
  assert.equal(r.hayOut, false);
  assert.match(r.log, /out\/ viejo borrado/);
});

test('sin out/ no hace nada ni escribe en el log', () => {
  const r = correr(false);
  assert.match(r.out, /rc=0/);
  assert.equal(r.log, '');
});

test('el paso 4 llama a limpiar_build_viejo antes de npm test', () => {
  const s = fs.readFileSync(SCRIPT, 'utf8');
  const paso = s.slice(s.indexOf('step_audit() {'));
  const i = paso.indexOf('limpiar_build_viejo');
  const j = paso.indexOf('npm test 2>&1');
  assert.ok(i > 0 && j > i, 'limpiar_build_viejo debe ir antes de npm test');
});
