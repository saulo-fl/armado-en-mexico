-- Armado en México — fotos de la comunidad: columna `entidad` (fotos de ACCESORIO, dic-2026).
-- Aditiva: las filas que ya existen quedan como 'arma' por el DEFAULT, que es lo que son.
-- UNA SOLA VEZ (SQLite no tiene ADD COLUMN IF NOT EXISTS: la segunda corrida falla con
-- «duplicate column name», sin dañar nada). Comprobar antes y después:
--   npx wrangler@4 d1 execute armado-en-mexico --remote --command "SELECT name FROM pragma_table_info('fotos_comunidad')"
-- Aplicar (requiere el OK de Saulo):
--   npx wrangler@4 d1 execute armado-en-mexico --remote --yes --file=./scripts/sql/fotos-comunidad-entidad.sql
-- Mientras no se aplique, functions/api/_fotos.js sigue aceptando fotos de ARMA (su INSERT no
-- nombra la columna) y responde 503 `fotos_accesorio_no_disponible` a las de accesorio.
ALTER TABLE fotos_comunidad ADD COLUMN entidad TEXT NOT NULL DEFAULT 'arma';
