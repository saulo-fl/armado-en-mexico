-- Armado en México — tabla de reseñas aprobadas (migración de dic-2026, #529).
-- Aditiva: el código anterior no la usa, así que puede crearse antes de publicar.
--   npx wrangler d1 execute armado-en-mexico --remote --file=./scripts/sql/resenas.sql
-- Misma definición que en schema.sql (functions-resenas.test.mjs lo comprueba).
-- Reseñas APROBADAS, una fila por reseña (#529, dic-2026). Hasta la fase 3 el dominio
-- `reviews` de `state` sigue siendo la fuente y esta tabla es su espejo (functions/api/_resenas.js).
-- Sin correo: se retira al aprobar. Tabla sola en scripts/sql/resenas.sql.
-- Plan: Documentos de Proyecto/2026-12-06-resenas-tabla-d1-plan.md.
CREATE TABLE IF NOT EXISTS resenas (
  id             TEXT PRIMARY KEY,     -- el mismo 'r_…' que tuvo en la cola
  tipo           TEXT NOT NULL,        -- 'arma' | 'accesorio' | 'municion'
  entidad_id     INTEGER NOT NULL,
  entidad_nombre TEXT NOT NULL,
  recomienda     INTEGER NOT NULL,     -- 1 = sí, 0 = no
  texto          TEXT NOT NULL,
  autor          TEXT NOT NULL,
  enviada        TEXT NOT NULL,        -- submittedAt (ISO)
  aprobada       TEXT NOT NULL         -- approvedAt (ISO)
);
-- Las reseñas de una ficha, de la más reciente a la más antigua (paginación por cursor).
CREATE INDEX IF NOT EXISTS resenas_ficha ON resenas (tipo, entidad_id, enviada DESC, id);
