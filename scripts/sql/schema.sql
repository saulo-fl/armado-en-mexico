-- Armado en México — esquema de la base D1 (Cloudflare)
-- =============================================================================
-- El backend usa un "document store" por DOMINIO: cada dominio de contenido editable que
-- hoy vive en localStorage (páginas, promos, favoritos, branding, catálogo,
-- historial de precios, inventarios, reseñas, denuncias)
-- se guarda como UNA fila con su JSON. Esto refleja exactamente la forma que ya
-- maneja store.js, así que la sincronización es trivial y la API es mínima.
--
-- Aplicar con:
--   wrangler d1 create armado-en-mexico       # crea la base, copia el database_id a wrangler.toml
--   wrangler d1 execute armado-en-mexico --remote --file=./scripts/sql/schema.sql
-- (o --local para pruebas con `wrangler pages dev`).
-- =============================================================================

CREATE TABLE IF NOT EXISTS state (
  domain     TEXT PRIMARY KEY,   -- 'pages' | 'promos' | 'armas' | 'reviewsQueue' | ... (las reseñas aprobadas: tabla resenas)
  data       TEXT NOT NULL,      -- JSON serializado del dominio (mismo shape que localStorage)
  updated_at TEXT NOT NULL       -- ISO timestamp del último cambio
);

-- Visitas a las fichas: un contador por arma y día (UTC). Desde nov-2026 no van en un blob de
-- `state`: el blob guardaba una marca por visita, viajaba en cada GET /api/state y cada visita lo
-- leía y reescribía entero (~500 KB) — pasó del límite de 10 ms de CPU del plan gratis. Aquí una
-- visita es un solo UPSERT. El ranking «Más visitadas» se precalcula una vez al día en la fila
-- `masVisitadas` de `state` (functions/api/_visitas.js). Tabla sola en scripts/sql/visitas-dia.sql.
CREATE TABLE IF NOT EXISTS visitas_dia (
  dia      TEXT    NOT NULL,     -- 'YYYY-MM-DD' (UTC)
  arma_id  INTEGER NOT NULL,
  n        INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (dia, arma_id)     -- dia primero: el ranking y la limpieza filtran por rango de días
);

-- Reportes de corrección y de fallo hechos desde armado.mx sin cuenta de GitHub (nov-2026).
-- Una fila por reporte; NO viaja en GET /api/state (llevan correo y metadata privados).
-- Al recibirse se publican solos como issue (functions/api/_issues.js). Tabla sola en
-- scripts/sql/reportes-web.sql. Diseño: Documentos de Proyecto/2026-11-23-reportes-internos-plan.md.
CREATE TABLE IF NOT EXISTS reportes_web (
  id          TEXT PRIMARY KEY,     -- folio que ve quien reporta: 'AMX-' + 6 caracteres
  formato     TEXT NOT NULL,        -- id del Issue Form: 'correccion' | 'fallo'
  titulo      TEXT NOT NULL,        -- título completo del issue, con su prefijo
  campos      TEXT NOT NULL,        -- JSON { idCampo: valor } ya validado contra el formato
  firma       TEXT NOT NULL,        -- nombre o apodo (público en el issue)
  github      TEXT,                 -- usuario de GitHub opcional (el issue lo menciona)
  email       TEXT,                 -- opcional y PRIVADO: nunca sale a GitHub
  metadata    TEXT,                 -- JSON del dispositivo solo si lo aceptó; NULL si no. Nunca sale a GitHub
  estado      TEXT NOT NULL,        -- 'publicando' | 'pendiente' | 'publicado' | 'retirado' | 'cerrado'
  repo        TEXT NOT NULL,        -- repo destino, decidido por el host de la petición
  issue_num   INTEGER,
  issue_url   TEXT,
  error       TEXT,                 -- último motivo por el que quedó pendiente (github_401, tope_diario…)
  creado      TEXT NOT NULL,
  publicado   TEXT,
  actualizado TEXT NOT NULL,
  atendido    TEXT,                 -- cuándo lo revisó Saulo o lo mandó a Hermes; NULL = sin atender (aviso en el admin)
  atendido_via TEXT                 -- 'revisado' | 'hermes'
);
CREATE INDEX IF NOT EXISTS reportes_web_estado ON reportes_web (estado, creado);

-- Reseñas APROBADAS, una fila por reseña (#529, dic-2026). Desde la fase 3 es la única copia:
-- el dominio `reviews` de `state` ya no existe (functions/api/_resenas.js).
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
