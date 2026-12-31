// Regresión del 28-30-dic-2026: el `git pull` del vigía (ExecStartPre con flock sobre
// conciliar.lock) lanzaba `gc --auto` en segundo plano, ese proceso heredaba el
// candado y el conciliador —disparado segundos después por la señal— lo encontraba
// tomado y salía sin conciliar. Contrato del servicio:
//   1. Cuando el ExecStartPre del pull termina, el candado está LIBRE aunque git deje
//      procesos en segundo plano (flock -o: git no hereda el descriptor).
//   2. git corre con gc.autoDetach=false y maintenance.autoDetach=false (la limpieza
//      termina en primer plano, antes de que el vigía escriba la señal).
// Se ejecuta la línea REAL del .service con un git falso que imita al gc desprendido.
// DCAM_VIGIA_UNIT permite apuntar a otra copia (p. ej. la de origin/main).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const UNIT = process.env.DCAM_VIGIA_UNIT || path.join(AQUI, 'systemd', 'dcam-vigia.service');

function lineaPull() {
  const lineas = fs.readFileSync(UNIT, 'utf8').split('\n')
    .filter((l) => /^ExecStartPre=/.test(l) && / pull /.test(l));
  assert.equal(lineas.length, 1, 'debe haber exactamente un ExecStartPre con pull');
  return lineas[0].replace(/^ExecStartPre=-?/, '');
}

// git falso: anota sus argumentos y deja un hijo vivo 3 s en segundo plano (como el
// gc desprendido), con la salida cerrada para no retener los pipes del test.
const GIT_FALSO = `#!/usr/bin/env bash
echo "$*" >>"$T/git-args"
( sleep 3 ) </dev/null >/dev/null 2>&1 &
exit 0
`;

function correrPull() {
  const t = fs.mkdtempSync(path.join(os.tmpdir(), 'dcam-vigia-'));
  fs.writeFileSync(path.join(t, 'git'), GIT_FALSO);
  const lock = path.join(t, 'conciliar.lock');
  // Mismo comando del .service con rutas del sandbox de prueba. El git falso va por
  // bash (en la jaula /tmp es noexec).
  const cmd = lineaPull()
    .replaceAll('/srv/dcam/conciliar.lock', lock)
    .replace('/usr/bin/git', `/usr/bin/env bash ${path.join(t, 'git')}`)
    .replaceAll('/srv/dcam/repo', t);
  const r = spawnSync('bash', ['-c', cmd], { encoding: 'utf8', env: { ...process.env, T: t } });
  assert.equal(r.status, 0, `el pull falso debe salir 0: ${r.stderr}`);
  // Justo como el conciliador: flock -n sobre el mismo candado.
  const c = spawnSync('flock', ['-n', lock, 'true']);
  const args = fs.existsSync(path.join(t, 'git-args')) ? fs.readFileSync(path.join(t, 'git-args'), 'utf8') : '';
  return { libre: c.status === 0, args };
}

test('al terminar el pull, el candado queda libre aunque git deje procesos en segundo plano', () => {
  const { libre } = correrPull();
  assert.ok(libre, 'el conciliador encontraría el candado tomado (falta flock -o)');
});

test('git corre sin desprender la limpieza automática', () => {
  const { args } = correrPull();
  assert.match(args, /-c gc\.autoDetach=false/);
  assert.match(args, /-c maintenance\.autoDetach=false/);
  assert.match(args, /pull --ff-only origin main/);
});
