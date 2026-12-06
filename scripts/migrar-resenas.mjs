#!/usr/bin/env node
// Armado en México — Copyright (C) 2026 Saulo Flores León
// SPDX-License-Identifier: AGPL-3.0-or-later

// Migración y reparación de la tabla `resenas` (#529): genera el SQL que la deja idéntica
// al dominio `reviews` publicado. No escribe en D1: el SQL se aplica aparte, con
// aprobación de Saulo (escritura remota):
//
//   node scripts/migrar-resenas.mjs --salida resenas-sync.sql            # lee armado.mx
//   node scripts/migrar-resenas.mjs --de state.json --salida x.sql       # o un /api/state guardado
//   npx wrangler d1 execute armado-en-mexico --remote --file=resenas-sync.sql
//   npx wrangler d1 execute armado-en-mexico --remote --command "SELECT COUNT(*) AS n FROM resenas"
//
// Lee del /api/state PÚBLICO a propósito: ahí `reviews` ya viene sin correo, así que el
// SQL no puede llevar datos privados (sqlSincronizar lo comprueba igual).
import { readFileSync, writeFileSync } from 'node:fs';
import { sqlSincronizar, duplicados } from '../functions/api/_resenas.js';

const args = process.argv.slice(2);
const opcion = (nombre) => { const i = args.indexOf(nombre); return i >= 0 ? args[i + 1] : undefined; };
const de = opcion('--de');
const salida = opcion('--salida');
const origen = opcion('--origen') || 'https://armado.mx';

let estado;
if (de) {
  estado = JSON.parse(readFileSync(de, 'utf8'));
} else {
  const res = await fetch(`${origen}/api/state?cb=${Date.now()}`);
  if (!res.ok) throw new Error(`GET ${origen}/api/state → ${res.status}`);
  estado = await res.json();
}
if (!Array.isArray(estado.reviews)) {
  console.error('El estado no trae `reviews`: no genero nada (¿backend en fallback?).');
  process.exit(1);
}

const sql = sqlSincronizar(estado.reviews);
const fichas = new Set(estado.reviews.map((r) => `${r.tipo}:${r.entidadId}`));
if (salida) writeFileSync(salida, sql);
else process.stdout.write(sql);
const repetidos = duplicados(estado.reviews);
const unicas = estado.reviews.length - estado.reviews.filter((r, i, a) => a.findIndex((x) => x.id === r.id) !== i).length;
console.error(`${estado.reviews.length} reseña(s) en el dominio, ${unicas} distintas, en ${fichas.size} ficha(s) → ${salida || 'stdout'}`);
if (repetidos.length) console.error(`AVISO: id repetido en el dominio (la tabla guarda una copia): ${repetidos.join(', ')}`);
