# Backend compartido — Cloudflare Pages Functions + D1

La app sigue siendo estática (HTML + JSX en el navegador). El "backend" añade una
capa **opcional y no intrusiva** para que lo editado en el admin deje de vivir solo
en `localStorage` y se comparta entre todos los visitantes.

- **Sin backend** (GitHub Pages, `file://`, o antes de aprovisionar): la app funciona
  igual que siempre, con los _seeds_ del código + `localStorage` por navegador.
- **Con backend** (Cloudflare Pages con Functions + D1): al arrancar, la app **hidrata**
  el estado compartido (`GET /api/state`) y, a partir de ahí, cada cambio se sincroniza:
  el admin con `PUT` (protegido por Cloudflare Access) y el público con `POST /append`.

El render de la app **no cambió**: sigue siendo síncrono; la hidratación solo refresca
el cache local y dispara un re-render.

## Arquitectura

```
functions/
  api/
    _lib.js                     utilidades (JSON, allowlists, verificación de Access JWT)
    _visitas.js                 visitas por día + ranking «Más visitadas» (no es ruta)
    _issues.js                  reportes sin cuenta → issue de GitHub (no es ruta)
    _formatos.js                GENERADO desde .github/ISSUE_TEMPLATE/*.yml (npm run formatos)
    state.js                    GET  /api/state                 → snapshot público (read, con caché)
    append/[domain].js          POST /api/append/:domain         → escritura pública (merge atómico)
    admin/state/[domain].js     PUT  /api/admin/state/:domain    → reemplazo de dominio (solo admin)
    admin/moderar.js            POST /api/admin/moderar          → mueve UNA reseña o denuncia (solo admin)
    admin/reportes.js           GET/POST /api/admin/reportes     → reportes web: listar, reintentar, retirar, sincronizar
scripts/sql/schema.sql          tabla `state(domain, data, updated_at)` — un blob JSON por dominio
                                y tabla `visitas_dia(dia, arma_id, n)` — contador de visitas
                                y tabla `reportes_web` — una fila por reporte sin cuenta
wrangler.toml                   binding D1 (env.DB) + config de Pages
```

**Modelo de datos:** un *document store* por **dominio**. Cada dominio que store.js ya
maneja (`armas`, `pages`, `promos`, `favorites`, `appConfig`, `manuales`, `priceHist`,
`rejected`, `reviews`, `reviewsQueue`, `reports`, más `masVisitadas`, que calcula el servidor;
lista canónica en `ALL_DOMAINS` de `functions/api/_lib.js`) es **una fila** con su JSON,
con el mismo shape que en `localStorage`. La contraseña/sesión (`admin`) **nunca** viaja.

**Las visitas son la excepción (nov-2026):** no son un blob sino la tabla `visitas_dia`, un
contador por arma y día (UTC). Antes el blob `visits` guardaba una marca por visita (35 mil,
~500 KB), viajaba en cada `GET /api/state` y cada visita lo reescribía entero: pasó del límite
de 10 ms de CPU del plan gratis. El ranking «Más visitadas» (30 días) se recalcula **una vez
al día** con la primera visita del día y se guarda en la fila `masVisitadas`
(`{dia, dias, top: [[armaId, visitas], ...]}`), que sí viaja en el snapshot. El blob histórico
se migró con `scripts/migrar-visitas.mjs` y quedó renombrado como `visits_respaldo_<fecha>`.

- **Escritura admin** (`PUT /api/admin/state/:domain`): reemplaza el blob del dominio.
  La usa el panel para editar páginas/promos/catálogo/favoritos/branding/inventarios.
  **Los dominios que escribe el servidor** (el público por `/append`, la moderación por
  `/admin/moderar`; `DOMINIOS_MODERADOS` en `_lib.js`:
  `reviewsQueue`, `rejected`, `reports`, `visits`, `masVisitadas`) **responden 409 `dominio_moderado`**: un
  reemplazo con la copia del navegador borraría lo que llegó después de abrir el panel.
- **Moderación admin** (`POST /api/admin/moderar`, cuerpo `{accion, id, motivo?}` con `accion` =
  `aprobar` | `rechazar` | `retirar` | `resolver`): el servidor lee de D1 lo vigente y mueve ese
  único elemento con la misma escritura condicional (`actualizarDominio`, con reintentos) del
  formulario público. Primero añade al destino y luego quita del origen, así un corte a medias
  deja un duplicado, nunca una pérdida, y repetir la acción lo termina. Aprobar quita el correo.
- **Reseñas publicadas (#529, dic-2026):** viven en la tabla `resenas` (una fila por reseña), no
  en `state`. Las fichas las piden de 5 en 5 a `GET /api/resenas?tipo=&id=&n=&antes=` (cursor,
  caché de 60 s) y el panel entera a `GET /api/admin/resenas`. Aprobar es `INSERT OR IGNORE` en la
  tabla y luego quitar de la cola; retirar es `DELETE`. `/api/state` ya no lleva reseñas.
  Errores: 400 cuerpo/acción/id inválidos, 404 `no_encontrada`, 503 `ocupado_reintenta`
  (con `Retry-After`). El navegador la llama con `Store.moderar` y se re-hidrata; si falla
  (sesión de Access caducada, red) el panel avisa y no cambia su copia local.
- **Escritura pública** (`POST /api/append/:domain`, solo `visits`/`reviewsQueue`/`reports`):
  manda **un item**; el servidor hace el *read-modify-write* para que reseñas y denuncias
  concurrentes no se pisen. Una visita (`{armaId}`) es en cambio **un solo upsert** en
  `visitas_dia`; la fecha la pone el servidor; ids fuera de 1–5000 → 400 `arma_invalida`.
  Una reseña o denuncia inválida responde **400 con su motivo** (`texto_invalido`,
  `recomienda_invalido`, `entidad_invalida`, `tipo_invalido`, `motivo_invalido`,
  `detalle_invalido`…) **sin leer D1**; hasta el 30-nov-2026 una reseña inválida recibía
  200 y se descartaba en silencio. Las reglas viven solo en `normalizeReview` /
  `normalizeReport` (`_lib.js`), y `scripts/propiedades-append.test.mjs` las prueba con
  cientos de envíos generados. Turnstile se verifica en `_turnstile.js`, con una acción
  por formulario (`reporte`, `resena`, `denuncia`).
- **Turnstile en la reseña y la denuncia (#530, 30-nov-2026).** Orden en el servidor:
  campos (400 con motivo) → captcha con la acción del formulario (`captcha_invalido` 400,
  `captcha_no_disponible` / `captcha_no_configurado` 503) → D1. El token no se guarda.
  En el navegador, `amxTurnstile.useTurnstile(accion, activo)` monta el widget al votar
  (reseña) o al empezar a escribir (denuncia), así el script de Cloudflare no se pide en
  cada página. Sin token no se envía (decisión de Saulo: sin Turnstile no hay envío).
- **Cola de reseñas llena → 503 `cola_llena`** (`Retry-After: 3600`): si la nueva no cabe
  en los topes (1000 elementos o 512 KB), se rechaza y **no se borra ninguna pendiente**
  (decisión de Saulo, 30-nov-2026). Las denuncias conservan el recorte de las más viejas.
  `suggestions` y `pending` («Sugerir cambios» y «Proponer arma») se retiraron el 13-sep-2026. Reproduce exactamente el shape que la app espera.

## Rendimiento: `/api/state` con caché por versión (nov-2026)

El plan gratis de Workers corta cada petición a los **10 ms de CPU**, y `/api/state` se pide en
cada carga de página (y al volver a la pestaña). El contenido cambia pocas veces: reseñas
aprobadas unas veces por semana y el resembrado de las 20:00 (L-V) cuando hay inventario.
Por eso el snapshot **público** se sirve desde la Cache API de Cloudflare hasta que algo cambie:

- **Versión** = huella de los `updated_at` de las filas públicas (no `MAX(updated_at)`: el
  resembrado escribe `2026-11-06 20:00:00` y las Functions ISO, y como texto no se comparan
  bien). Cualquier escritura la cambia, venga del panel, de la moderación o del resembrado.
- La versión se recuerda **60 s** por centro de datos; la copia del snapshot, hasta 7 días con
  la versión en la clave. Un cambio tarda **≤ 1 min** en verse en todo el mundo, sin purgas.
- `ETag` = versión y `Cache-Control: no-cache`: el navegador pregunta y recibe **304** sin
  cuerpo; `store.js` además no re-parsea ni reescribe localStorage si el ETag no cambió.
- El **admin** (token de Access válido) no pasa por la caché: `no-store`, siempre de D1.
- Cabecera de diagnóstico `X-Amx-Cache`: `MISS` (se armó y guardó), `HIT`, `NOT-MODIFIED` (304).
- El snapshot se arma **pegando el texto de cada fila** (sin `JSON.parse` + `JSON.stringify` del
  todo); cada fila se valida con un parse solo al reconstruir.
- **Desde el 30-nov-2026 la reconstrucción se arma en bytes.** Las piezas de la caché se pegan tal
  cual (antes se decodificaban a texto, ~480 KB) y el snapshot ya no se codifica dos veces (una
  para responder y otra para guardarlo): la misma copia sirve para las dos. Solo lo que llega de
  D1 se codifica, una vez. El cuerpo es idéntico byte a byte; lo vigila
  `scripts/propiedades-state.test.mjs` contra el algoritmo anterior escrito aparte, con
  contenido multibyte, filas corruptas, mezclas de caché y secuencias de escrituras. Probado
  también en workerd (`wrangler pages dev`): MISS, HIT, 304 y MISS mixto tras un cambio dan
  exactamente lo esperado.

Medido con `npm run bench:api` (handlers reales, snapshot de producción, HEFESTO; con el código
anterior el banco daba ~9 ms y el dashboard 10.6 ms de mediana, la escala es parecida):

| Petición | Antes | Ahora |
|---|---|---|
| `GET /api/state`, copia en caché | 8.7 ms | 0.4 ms |
| `GET /api/state`, misma versión (304) | — | ~0 ms |
| `GET /api/state`, reconstruir (1 vez por cambio y centro de datos) | 8.7 ms | 3.0 ms → 8.7 ms (30-nov) → **4.4 ms** |
| `POST /api/append/visits` | 4.1 ms | 0.07 ms |

**Reconstruir volvió a 8.7 ms (medido el 30-nov-2026, mediana de 16 bloques, viejo y nuevo
intercalados).** En el banco, el snapshot pesa 490 KB y 129 KB son `appConfig.logo`: el logo que
se subió en Admin → BRANDING, guardado como `data:image/svg+xml;base64,…`. Sin ese logo, el
código anterior daba 6.6 ms. Con la reconstrucción en bytes: 4.4 ms con el logo y 3.4 ms sin él.
Si se quiere bajar más, la palanca es servir ese logo como archivo en `public/imagenes/` (en caché
un año) en vez de dentro de `/api/state`, que lo manda a cada visitante en cada versión nueva.
La decisión es de Saulo: el `AppHeader` móvil lo muestra.

Sonda en producción (la segunda debe dar `HIT`, la tercera `304`):

```bash
curl -sD - -o /dev/null https://armado.mx/api/state | grep -iE '^HTTP|etag|x-amx-cache'
curl -sD - -o /dev/null https://armado.mx/api/state | grep -i x-amx-cache
curl -sD - -o /dev/null -H 'If-None-Match: <etag>' https://armado.mx/api/state | grep -i '^HTTP'
```

## Reportes sin cuenta de GitHub (nov-2026)

`POST /api/append/issues` recibe una corrección o un fallo hecho desde armado.mx y lo publica
**solo** como issue de GitHub desde la cuenta de Saulo, acreditando la firma de quien reportó
(`functions/api/_issues.js`; diseño en `Documentos de Proyecto/2026-11-23-reportes-internos-plan.md`).

- **Formato:** el de los Issue Forms. `npm run formatos` los convierte en
  `functions/api/_formatos.js` y `src/lib/formatos-issue.js`; `scripts/formatos-issue.test.mjs`
  falla si se desfasan, y `scripts/functions-issues.test.mjs` exige que una corrección salga
  idéntica, carácter por carácter, al cuerpo del #485 (hecho con el formulario de GitHub).
- **Orden:** valida los campos (sin red ni D1) → Turnstile (`siteverify`, acción `reporte`, host de
  armado.mx o `*.armado-en-mexico.pages.dev`) → fila en `reportes_web` → issue en GitHub (tope 8 s).
  Si GitHub falla, la fila queda `pendiente` con su `error` y la respuesta sigue siendo 200 con el folio.
- **Repo destino por host:** solo `armado.mx` publica en `saulo-fl/armado-en-mexico`; todo lo demás
  (preview, local) en el privado `saulo-fl/armado-reportes-pruebas`. No hay variable que lo cambie.
- **Topes:** 300 reportes sin publicar → `503 cola_llena`; 30 publicaciones automáticas por día UTC,
  el resto queda `pendiente` (`tope_diario`) para el admin. Además, la regla de rate limit de
  `/api/append/*`.
- **Privacidad:** correo y metadata del dispositivo se quedan en D1; el issue solo dice que se adjuntó.
  Las menciones `@usuario` del texto se neutralizan y `<!--` se escapa (no se puede falsificar el
  marcador `<!-- armado-reporte:<folio> -->` que usa el reintento para no duplicar).
- **Secretos de Pages** (production y preview): `TURNSTILE_SECRET` (widget «armado.mx · reportes»,
  site key pública `0x4AAAAAAGPXQUOTWCmKQqAV`) y `GITHUB_TOKEN_ISSUES` (PAT fine-grained de saulo-fl,
  solo Issues: Read and write en los dos repos; **caduca al año**: renovarlo en los dos entornos).
  Sin `TURNSTILE_SECRET` responde `503 captcha_no_configurado`; sin token, guarda y deja `pendiente`.
- **Tabla:** `scripts/sql/reportes-web.sql` (aditiva). Sin ella: `503 reportes_no_disponible`.
- **Admin** (pestaña REPORTES WEB, `functions/api/admin/reportes.js`, con `requireAdmin`):
  `GET ?estado=abiertos|todos|<estado>`; `POST {accion:'reintentar', id}` publica un pendiente
  (sin tope diario; reclama la fila con escritura condicional y busca el marcador antes de crear,
  así que no duplica); `POST {accion:'retirar', id, motivo}` vacía, cierra (*not planned*) y
  bloquea el issue, y D1 guarda el original; `POST {accion:'sincronizar'}` marca `cerrado` o
  `publicado` según el estado en GitHub (listado por etiqueta, una llamada por repo).
  **Retirar no borra el historial de ediciones de GitHub**, que sigue mostrando el texto original:
  borrarlo del todo solo se puede a mano («Delete issue»), y el panel lo avisa con el enlace.
- **Aviso «sin atender» y envío a Hermes (dic-2026):** columnas `atendido`/`atendido_via` (migración
  `scripts/sql/reportes-web-atendido.sql`, una sola vez). El GET devuelve `sin_atender` (abiertos con
  `atendido` NULL) junto a `conteo` —no dentro: «Todos» suma el conteo— y pinta la etiqueta NUEVO.
  **El número de la pestaña son los abiertos** (`pendiente` + `publicando` + `publicado`): solo se
  apaga cuando el issue se cierra en GitHub. Al abrir el admin se lanza una vez `sincronizar`, así
  que un `Closes #N` mergeado a `main` lo baja sin tocar nada. `POST {accion:'revisado', id}` quita
  el NUEVO; `POST {accion:'hermes', id}` manda el texto público del
  issue (sin correo ni metadata) al webhook del Hermes de APOLO con firma HMAC «Generic V2»
  (`X-Webhook-Timestamp` + `X-Webhook-Signature-V2` = hex HMAC-SHA256 de `<ts>.<cuerpo>`) y lo marca
  atendido solo si Hermes acepta. Vars de Pages (production y preview): `HERMES_WEBHOOK_URL`
  (la ruta `/webhooks/armado-reporte` del Funnel de Tailscale de APOLO, puerto 10000) y
  `HERMES_WEBHOOK_SECRET` (el `WEBHOOK_SECRET` del `.env` de Hermes en APOLO; si se rota, cambia en
  los tres sitios). Sin ellas: `503 hermes_no_configurado`. En APOLO la ruta `armado-reporte` vive en
  `platforms.webhook` de `~/.hermes/config.yaml`, solo con herramientas web (el texto es de un
  visitante), contesta por Telegram con `mirror_to_session` y no abre PR: lo hace la sesión de
  Telegram cuando Saulo da su OK.
- **Local:** `wrangler pages dev` con `--binding TURNSTILE_SECRET=1x0000000000000000000000000000000AA`
  (clave de prueba oficial, siempre pasa).

## Fotos de la comunidad (#536, dic-2026)

`POST /api/append/fotos` recibe UNA foto de arma aportada por un visitante
(`functions/api/_fotos.js`; plan en `Documentos de Proyecto/2026-12-06-fotos-comunidad-536-plan.md`).

- **Formato:** el cuerpo es la imagen cruda (`image/jpeg|png|webp`, con `Content-Length`, de 20 KB a
  15 MB); los campos van en la cabecera `X-Amx-Foto` (JSON con `encodeURIComponent`): `armaId`,
  `firma`, `github?`, `email?`, `nota?`, `propia: true`, `licencia: true` y `turnstile`.
- **Hasta 3 fotos por envío:** la primera paga Turnstile (acción `foto`) y devuelve `folio` +
  `ticket`; las otras dos mandan `{armaId, folio, ticket}` durante 15 min. D1 guarda el SHA-256 del
  ticket, no el ticket.
- **CPU:** el cuerpo no se lee en JavaScript: pasa en stream a R2, y luego se piden a R2 sus primeros
  12 bytes para comprobar el tipo real (lo que no cuadra se borra). El handler cuesta ~0.3 ms en
  `bench:api`; leer 5 MB en JavaScript costaba ~8.5 ms en Node.
- **Orden:** campos y tamaño declarado (gratis) → Turnstile o ticket → tope de 200 pendientes
  (`503 cola_llena`, nunca se borra una pendiente) → R2 → tipo real → fila en `fotos_comunidad`. Si
  D1 falla, se borra lo subido.
- **Bucket R2 privado** `armado-fotos-comunidad`, binding `FOTOS` en `wrangler.toml`. **Tiene que
  existir antes del deploy:** `wrangler r2 bucket create armado-fotos-comunidad`. Nada de ahí se
  sirve en público.
- **Tabla:** `scripts/sql/fotos-comunidad.sql` (aditiva). Sin ella: `503 fotos_no_disponible`.
- **Admin** (`functions/api/admin/fotos.js`, con `requireAdmin`): `GET ?estado=pendiente|aprobada|
  rechazada|retirada|todas`; `GET ?id=<id>&imagen=1` sirve la imagen desde R2 (`no-store`, CSP
  `default-src 'none'`); `POST {accion:'aprobar'|'rechazar'|'retirar', id, motivo?|nota?}` con
  escritura condicional. Rechazar exige un motivo de `MOTIVOS_RECHAZO`; rechazar y retirar **borran
  la imagen de R2**. Aprobar no publica nada: la foto entra al catálogo por el pipeline de
  `fotos-producto`, en un PR.
- **Privacidad:** el correo solo vive en D1 y solo lo ve el admin; el ticket no sale nunca.
- **Web (PR 3):** el formulario es `src/components/aporta-foto.jsx` (aviso en la ficha, `/aporta-fotos` y
  `FormularioFoto`). **Cada foto se vuelve a codificar con un canvas a JPEG antes de enviarse**, que borra el
  EXIF (GPS incluido): no hay camino de envío con el archivo original. Reduce a 4096 px de lado mayor y exige
  ≥ 900 px; manda una petición por foto (`Content-Type: image/jpeg`, el cuerpo es el `Blob`). La pestaña
  **FOTOS** de `src/admin.jsx` usa `Store.fotosComunidad` / `accionFotoComunidad` y pinta la imagen con
  `GET /api/admin/fotos?imagen=1&id=…`; su insignia cuenta las pendientes. Prueba local: `wrangler pages dev out`
  con `ALLOW_INSECURE_ADMIN=1` y el R2 simulado `FOTOS`; el objeto guardado en R2 no trae EXIF (comprobado con
  una foto con GPS).
- **De aprobada al catálogo (PR 4):** `traer.py comunidad [--local|--remote]` (skill `fotos-producto`) lee con
  wrangler las `aprobada` de D1 y baja su imagen de R2 a `fotos-fuente/<arma_id>.<ext>`, con la procedencia en
  `procedencia-comunidad.json`. Solo lee (rechaza todo lo que no sea `SELECT` o `r2 object get`); por defecto
  usa el D1 y el R2 locales, y lo real pide `--remote`. No cambia el estado en el admin. El crédito va por id de
  arma en `src/data/data-fotos-creditos.js` (`window.AMX_FOTOS_CREDITO`; lo escribe `fotos.py aplicar`) y se lee
  con `src/lib/fotos-credito.js`: la ficha pinta «Foto: <firma>» y `/aporta-fotos` lista los créditos.
- **Fotos de ACCESORIO (dic-2026).** Los ids de accesorio (101-134, 201…) chocan con los de arma, así que
  cada foto lleva su entidad: la primera manda `{entidad: 'accesorio', accesorioId, …}` (sin `entidad` es
  arma, como siempre) y las siguientes la repiten con su folio. `accesorioIdValido` acepta enteros de
  `ACC_ID_MIN`–`ACC_ID_MAX` (100–999: tres cifras por familia; se valida el rango y no la lista porque el
  inventario da de alta accesorios sin tocar `_fotos.js`; `scripts/fotos-accesorios.test.mjs` falla si un id
  del catálogo se sale). Un envío es de UNA pieza: mezclar arma y accesorio con el mismo número, o dos
  accesorios, da `400 pieza_distinta` (entre armas sigue siendo `arma_distinta`). D1 guarda el id en
  `arma_id` y la entidad en la columna **`entidad TEXT NOT NULL DEFAULT 'arma'`**, que se añadió después:
  `scripts/sql/fotos-comunidad-entidad.sql` (un `ALTER TABLE … ADD COLUMN`, una sola vez, con el OK de Saulo).
  **Mientras no se aplique**, las fotos de arma siguen entrando (su INSERT no nombra la columna) y las de
  accesorio reciben `503 fotos_accesorio_no_disponible` (se borra lo subido a R2); el admin lee sin la columna
  y trata todo como arma. El admin devuelve `entidad` y la pestaña FOTOS pinta ARMA / ACCESORIO con su nombre
  (por eso `admin.html` carga `data-accesorios.js`). Qué accesorios piden foto: los sin foto los detecta la web
  (`accesorioSinFoto`) y los demás van a mano en `src/data/data-fotos-pendientes-accesorios.js`
  (`window.AMX_FOTOS_PENDIENTES_ACC`, con motivo `otro-producto` y su detalle en `AMX_FOTOS_DETALLE_ACC`). El
  crédito va en `src/data/data-fotos-creditos-accesorios.js` (`window.AMX_FOTOS_CREDITO_ACC`, lo escribe
  `accesorios.py aplicar`), y `traer.py comunidad` baja las aprobadas de accesorio a `accesorios-fuente/<id>`.

## Alta (una sola vez)

Requisitos: [`wrangler`](https://developers.cloudflare.com/workers/wrangler/) y el repo ya
desplegado como proyecto de Cloudflare Pages.

```bash
# 1) Crear la base D1 y copiar el database_id que imprime → wrangler.toml
wrangler d1 create armado-en-mexico

# 2) Crear la tabla (remota; usa --local para pruebas con `wrangler pages dev`)
wrangler d1 execute armado-en-mexico --remote --file=./scripts/sql/schema.sql

# 3) Vincular la D1 al proyecto Pages como  DB :
#    Dashboard → Pages → (proyecto) → Settings → Functions → D1 database bindings
#    Variable name: DB   ·   D1 database: armado-en-mexico
#    (o deja el binding en wrangler.toml con el database_id real)
```

### Autenticación del admin (Cloudflare Access)

La escritura de admin se protege con **Cloudflare Access**, igual que `admin.html`:

1. En **Zero Trust → Access → Applications**, asegúrate de que la aplicación que ya cubre
   `armado.mx/admin*` **también** cubra la ruta `armado.mx/api/admin/*` (añade ese path).
   Eso es lo que **realmente** bloquea la escritura en el borde, antes de la Function.
2. Define dos variables en **Pages → Settings → Variables and Secrets** (defensa en profundidad;
   la Function verifica el JWT de Access):
   - `CF_ACCESS_TEAM_DOMAIN` = `tu-equipo.cloudflareaccess.com`
   - `CF_ACCESS_AUD` = *Application Audience (AUD) tag* de esa app de Access.

   Si estas variables **no** están definidas, la API de admin responde `503` (fail-closed):
   nadie puede escribir hasta configurarlas.

### Sembrado inicial

La D1 arranca vacía → `GET /api/state` devuelve `{}` → la app usa sus _seeds_. Para subir la
contenido ya editado en un navegador (el del admin) por primera vez:

- Abre **`/admin.html` → Configuración → Backend compartido → «Sincronizar todo al servidor»**.
  Sube a D1 de una vez los dominios de contenido locales; se salta reseñas, cola, rechazadas,
  denuncias y visitas, que solo escribe el servidor. A partir de ahí, cada cambio se sincroniza solo.

## Desarrollo local

```bash
# Sirve la app + Functions + D1 local. ALLOW_INSECURE_ADMIN salta la verificación de
# Access SOLO en local (nunca en producción).
npm run build   # primero: se sirve out/
wrangler pages dev out --d1 DB=armado-en-mexico --binding ALLOW_INSECURE_ADMIN=1
# crea el esquema en la D1 local una vez:
wrangler d1 execute armado-en-mexico --local --file=./scripts/sql/schema.sql
```

Sin `wrangler` (solo estático, ej. `python3 -m http.server`): la app corre en modo offline;
`/api/*` da 404 y todo cae a `localStorage` — útil para trabajar en la UI sin backend.

## Seguridad y límites (fase 1)

- Lectura pública abierta (`GET /api/state`); es contenido de display.
- Escritura admin verificada por Access (path rule + JWT). Las variables faltantes = fail-closed.
- Reportes sin cuenta (`/api/append/issues`): Turnstile + topes de cola y diario; ver §Reportes.
- Escritura pública acotada: solo 3 dominios *append*, cuerpo ≤ 1 MB, strings recortados,
  arrays con tope, visitas solo para ids 1–5000 (la tabla guarda 60 días), reseñas de 100 a
  1200 caracteres (`RESENA_MIN`/`RESENA_MAX`) que esperan moderación en `reviewsQueue`.
- Concurrencia: el *append* de reseñas y denuncias hace read-modify-write por petición
  (suficiente para este tráfico). Las visitas y las reseñas publicadas ya están en su tabla;
  si crecen las colas, pasarlas también a tablas fila-por-item es la evolución natural.
- "Última escritura gana" en los `PUT` de admin (sin control de versiones) **para los demás
  dominios**: reseñas, denuncias y visitas ya no (ver arriba). El admin re-hidrata
  al enfocar la pestaña.
