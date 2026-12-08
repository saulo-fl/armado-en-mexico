-- Armado en México — aviso de reportes web sin atender (dic-2026).
-- Aditiva: el código anterior no lee estas columnas, así que se aplica ANTES de publicar.
--   npx wrangler d1 execute armado-en-mexico --remote --file=./scripts/sql/reportes-web-atendido.sql
-- Una sola vez: SQLite no tiene ADD COLUMN IF NOT EXISTS (repetirla da «duplicate column»).
-- Los reportes que ya existen quedan SIN atender: los abiertos cuentan en el aviso desde el día uno.
ALTER TABLE reportes_web ADD COLUMN atendido TEXT;
ALTER TABLE reportes_web ADD COLUMN atendido_via TEXT;
