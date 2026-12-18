-- Armado en México — tabla de fotos de la comunidad (#536). Copia de su bloque en schema.sql,
-- para aplicarla sola en remoto:
--   wrangler d1 execute armado-en-mexico --remote --file=./scripts/sql/fotos-comunidad.sql
-- Fotos de arma aportadas por la comunidad (#536, dic-2026). Una fila por FOTO; un envío
-- (folio) tiene hasta 3. La imagen vive en el bucket R2 privado `armado-fotos-comunidad`
-- (binding FOTOS); aquí solo su clave, que se pone a NULL cuando se rechaza o se retira y la
-- imagen se borra. NO viaja en GET /api/state (lleva correo). functions/api/_fotos.js y
-- functions/api/admin/fotos.js. Tabla sola en scripts/sql/fotos-comunidad.sql.
-- Plan: Documentos de Proyecto/2026-12-06-fotos-comunidad-536-plan.md.
-- `entidad`: 'arma' | 'accesorio' (dic-2026). Los ids de accesorio (101-134, 201…) CHOCAN con los
-- de arma: sin esta columna, una foto del accesorio 113 sería del arma 113. Se añadió después de
-- crear la tabla: en remoto va con scripts/sql/fotos-comunidad-entidad.sql. Este comentario va
-- aquí y no junto a la columna: SQLite < 3.53 (Node 22, el de la jaula DCAM) no puede hacer
-- DROP COLUMN de la última columna si hay un comentario entre ella y la anterior («incomplete
-- input»), y scripts/fotos-accesorios.test.mjs la borra para simular D1 sin migrar.
CREATE TABLE IF NOT EXISTS fotos_comunidad (
  id          TEXT PRIMARY KEY,     -- folio + '-' + n: 'AMX-XXXXXX-1'
  folio       TEXT NOT NULL,        -- el que ve quien aporta
  n           INTEGER NOT NULL,     -- 1..3 dentro del envío
  arma_id     INTEGER NOT NULL,     -- id de la pieza: de arma o de accesorio, según `entidad`
  firma       TEXT NOT NULL,        -- nombre o apodo: el crédito de la foto
  github      TEXT,
  email       TEXT,                 -- opcional y PRIVADO
  nota        TEXT,                 -- p. ej. el acabado; texto ya limpiado
  clave       TEXT,                 -- clave en R2; NULL si la imagen ya se borró
  tipo        TEXT NOT NULL,        -- image/jpeg | image/png | image/webp
  bytes       INTEGER NOT NULL,
  ticket      TEXT,                 -- SHA-256 del ticket del envío (solo en n = 1)
  estado      TEXT NOT NULL,        -- 'pendiente' | 'aprobada' | 'rechazada' | 'retirada'
  motivo      TEXT,                 -- motivo de rechazo (clave de MOTIVOS_RECHAZO) o nota de retiro
  creado      TEXT NOT NULL,
  actualizado TEXT NOT NULL,
  entidad     TEXT NOT NULL DEFAULT 'arma'
);
CREATE INDEX IF NOT EXISTS fotos_comunidad_estado ON fotos_comunidad (estado, creado);
CREATE INDEX IF NOT EXISTS fotos_comunidad_folio ON fotos_comunidad (folio, n);
