# Runbook del solucionador DCAM — fallos conocidos y su arreglo

Cada entrada: **síntoma** (lo que ves en `conciliar.log` o en el mapeo), **causa**,
**arreglo**, **comprobación**. Ordenadas por frecuencia. Si el fallo de hoy no
está, añádelo al final cuando lo resuelvas.

`$S` = `.claude/skills/conciliar-inventario/scripts`, `$W` = `/tmp/dcam-pipeline-<FECHA>`.
Los PDFs de días anteriores están en `$DCAM_DIR/archivo/<AAAA-MM-DD>/`.

## A. Herramientas

- **Ligas** (`$S/ligas-<cat>.json`): `{"<nombre exacto del renglón>": fichaId|null}`.
  Ganan sobre la cadena de precios y son permanentes: sobreviven a días sin el
  producto. Todos los renglones homónimos van a la misma ficha (variantes).
- **Referencia** (`$S/referencia-<cat>.json`): foto del último PDF conciliado con su
  `fichaId` por renglón. La regenera el pipeline al cerrar (`--update-ref --ligas`).
- **Texto DCAM en el catálogo**: cada `mk(...)` (data.js), `mun(...)`
  (data-municiones.js) y `amx(...)` (data-accesorios.js) guarda el texto original
  del PDF. Buscar el renglón normalizado (mayúsculas, sin signos) en la línea del
  constructor y la siguiente es la prueba más fuerte de que ya existe ficha.
- `aplicar-mecanico.py --rehacer`: re-aplica el día sin borrar fichas nuevas.
- `verificar-cierre.py`: compuerta final (mapeo limpio + saltos de precio).

## B. Renglones «sin ficha» que no son nuevos (el fallo más común)

Antes de crear una ficha, descarta en este orden:

1. **Regreso de un agotado.** El producto no vino en los últimos PDFs; la
   referencia lo perdió. **Desde el 09-oct-2026 el paso 1 los liga solo**
   (`mapear-existencias.py --regresos`, campo `regresos` del mapeo) cuando el
   nombre es el `dcamRef` de una sola ficha y su precio cuadra con el aumento
   general o con el de su tramo. Si te llega uno, el script lo rechazó: mira
   `regresosRechazados` del mapeo, que dice por qué (dcamRef compartido, precio
   que no cuadra, sin registro previo). Ese «no cuadra» es la pista de un
   registro ajeno en el historial (C13) o de una variante.
   También liga solo (15-oct-2026) dos casos más: el **gemelo** (segundo renglón
   con el mismo nombre exacto y precio ±0.005 que uno ya ligado; solo si todos los
   ligados con ese nombre van a la misma ficha; campo `gemelos`, suma qty sin tocar
   el precio) y el **regreso renombrado** (el PDF cambió la notación del calibre:
   `0.22`/`.22`/`CAL22`/`CAL 22`; solo si apunta a UNA ficha sin renglón y el precio
   cuadra igual). Un renombre que no cuadra sale en `regresosRechazados` con
   `fichaId` y «posible renombre de …»: esa es la ficha a revisar.
   A mano: busca su texto en el catálogo y en los PDFs archivados
   (`pdftotext -layout $DCAM_DIR/archivo/<fecha>/*ARMAS*.pdf - | grep -i …`).
   Comprueba: su precio de hoy / su último precio ≈ el aumento acumulado de las
   fichas que sí estuvieron (mismas fechas). Igual a 4–6 decimales = misma ficha.
   *Caso*: PT59 (ficha 3), ausente 25-sep → 01-oct, x1.066694 como las fichas 1, 2 y 38.
2. **Liga perdida tras una corrida fallida.** Las referencias solo se actualizan
   al cerrar; tras días fallidos quedan viejas. Mismo método: texto en catálogo.
   *Caso*: 6 cartuchos Saga/Rio (2061, 2066, 2067, 2072, 2074, 2096) perdidos
   entre el 18 y el 25-sep.
3. **Variante de una ficha existente** (otro acabado, otra longitud de cañón).
   Precedente del catálogo: los acabados de un modelo comparten ficha (PT58 inox →
   ficha 2; Jericho II C4.4 → ficha 38); en cartuchos, cada gramaje y cada
   perdigón es ficha propia.
4. **Renglón a $0**: anomalía del PDF. Liga `null` (o a su ficha, solo para
   existencias). Nunca una ficha nueva. *Caso*: Galil ACE 31 C8.5, 02-oct.

Lo que sobrevive es alta nueva.

## C. Fallos registrados

> **Límite del host (accesorios):** en `data-accesorios.js` los registros de historial
> escritos con constantes (`_h(S25, 613.96, S25d, 4)`) no se pueden borrar, mover ni
> vaciar: el validador rechaza el parche entero. Si una receta de abajo (C2, C11, C13)
> te pide corregir uno de esos, no lo toques: `ok: false` y la corrección en `pendiente`.
> Municiones, armas y los registros literales `{ manualId: … }` sí se corrigen.

### C1. Factor espurio en el paso 1 (02-oct-2026)
- **Síntoma**: `⚠ factor fuera de rango` en el log; decenas de sinFicha; precios
  de cartuchos +10–15 %.
- **Causa**: `find_factors` comparaba todos los precios contra todos y una
  coincidencia casual (x1.155, x0.76) empataba con el aumento real (x1.0166).
  Con ese factor, renglones se emparejaban con productos ajenos.
- **Arreglo (ya en el script)**: factores solo de renglones con el mismo nombre
  en ambos PDFs, rango [0.90, 1.10], mínimo de apoyos. Si reaparece: el factor real
  del día es el mismo en armas, cartuchos y accesorios; usa el de armas.
- **Comprobación**: ningún registro de hoy salta > 3 % contra el anterior.

### C2. Dos fichas comparten un renglón; una se congela (18 → 02-oct)
- **Síntoma**: dos ids con historiales idénticos a partir de cierta fecha; una
  ficha deja de moverse.
- **Causa**: la referencia ligó el renglón de un producto a la ficha de otro.
  *Caso*: la 2101 (Excopesa E.C. M6 34 gr) recibió el renglón de la Saga Sporting
  32 M8 desde el 18-sep, mientras la 2072 (la Sporting real) se congelaba.
- **Arreglo**: liga correcta; mueve los registros mal atribuidos que puedas
  atribuir con certeza (si dos renglones tenían precio idéntico ese día, no los
  muevas y dilo). La ficha despojada vuelve a su último precio real.

### C3. Ficha duplicada (25-sep)
- **Síntoma**: dos fichas con el mismo texto DCAM.
- **Causa**: un alta creada por un agente sin buscar en el catálogo (2104 = 2074).
- **Arreglo**: **no la borras** (decisión de Saulo, 16-oct-2026; el validador del
  host rechaza cualquier ficha borrada: «no se borran fichas: reporta el duplicado en
  pendiente»). Pon `ok: false` y en `pendiente` las dos fichas (ids y `dcamRef`), la
  evidencia de que son el mismo producto y la propuesta de fusión (cuál queda y qué
  historial se mueve). La fusión la hace Saulo: necesita redirección 301, ligas y
  resembrar D1.

### C4. Variante representativa equivocada (29/30-sep)
- **Síntoma**: salto grande en una ficha con varios renglones (acabados).
- **Causa**: el precio salió de otro renglón del modelo.
- **Regla de Saulo**: manda el renglón cuyo texto es igual al `dcamRef` de la
  ficha; si ninguno, el que mejor encadena con el último precio. El script la
  aplica en las tres categorías (`--catalogo`; cartuchos y accesorios desde el
  22-dic-2026, C22); los saltos que no encadenan van a `revisarPrecio` y
  conservan el precio anterior.

### C5. Fechas en dos formatos (01-oct)
- **Síntoma**: `aplicar-mecanico.py` muere con `ValueError … 'OCT'`, o PDFs que dan
  404 en armado.mx.
- **Causa**: la señal trae `01-OCT-2026`; datos y URLs van en ISO.
- **Arreglo**: `$FECHA_ISO` para todo lo que llega a datos o a `public/inventarios/`.

### C6. El paso falla pero el log dice «OK» (30-sep)
- **Síntoma**: PR de inventario sin cambios en `src/data/`.
- **Causa**: el pipeline no corre con `set -e`; un script que muere va seguido de
  commit y «paso N OK».
- **Arreglo**: todo script del pipeline con `|| { log …; return 1; }`.

### C7. Agente cortado por tiempo o por volumen (25-sep, 02-oct)
- **Síntoma**: `cli_overall_timeout`, «sin veredicto legible».
- **Causa**: casi siempre una lista de sinFicha inflada por C1/B. No subas el
  tiempo: encoge la lista.

### C8. Método contradictorio (25-sep)
- **Síntoma**: el agente aborta citando que el SKILL y el prompt piden cosas distintas.
- **Arreglo**: si cambias un método, actualiza SKILL.md, este runbook y el agente
  en el mismo commit.

### C9. Conflictos en `mapeo-*.json` entre PRs de días seguidos
- **Causa**: cada corrida reescribe los tres mapeos de la raíz; si el PR del día
  anterior se mergea después, el nuevo choca.
- **Arreglo**: `git merge origin/main`, quédate con los de la rama (`--ours`),
  comprueba que son iguales a los de `$W`, `jq -e .` cada uno, `auditar.js`. Sin
  push forzado.
- **Prevención (desde oct-2026)**: el pipeline ya no corta la rama mientras siga
  abierto otro PR `auto/inventario-*`; espera hasta 12 h y avisa por Telegram. Si aun
  así ves C9, el PR previo se fusionó tras el tope o se relanzó a mano.

### C10. Historial editado fuera de su bloque
- **Síntoma**: `ACC_TRAMO` u otro mapa con registros de precio dentro.
- **Arreglo**: los historiales se editan solo dentro de su `*_PRICE_HISTORY`.
  Tras aplicar: `grep -c "\['[a-z]*', '[^']*', { manualId" src/data/data-accesorios.js` = 0.

## D. Altas: cómo crear una ficha

- **Armas**: `mk(<siguiente id>, …)` antes del `];` de `window.DB` (data.js), con
  capacidad/peso/longitud del modelo hermano si existe (dilo en `solucion.json` →
  `altas[].motivo`; en `src/data` no se escriben comentarios),
  `avail` por calibre (9mm/.40/5.56/7.62 = ejército; .380 cañón largo = seguridad;
  resto civil), imagen `''`. «Riel Picatinny» en el texto → `ARMAS_CON_RIEL`.
  **Historia:** toda arma necesita la suya en `src/data/data-historias.js`, pero ese archivo no
  sale de la jaula (sin red no hay fuentes que verificar). Añade el id nuevo a
  `.claude/skills/conciliar-inventario/scripts/historias-pendientes.json` (lista de ids) y pon en
  `pendiente` «historia por escribir: <id> <nombre>». `historia.test.mjs` acepta así el alta.
- **Cartuchos**: `{ ...mun(<id>, …) }` en data-municiones.js con el formato de sus
  hermanos de marca; sin `priceManualId`.
- **Accesorios**: `amx(…)` más `ACC_COMPAT`, `ACC_CORTO`, `ACC_TRAMO`.
- Nombre: el producto, no el renglón; si dos fichas quedarían con nombre igual,
  distínguelas por lo que el PDF distingue (línea, gramaje, perdigón).
- Después: liga, re-mapeo, `--rehacer`, compuertas, `npm run build` (la ficha
  debe tener página).

### C11. Registro de precio idéntico a varios renglones, en fichas que no vinieron (02-oct-2026)
- **Síntoma**: una ficha tiene registro de una fecha en que su renglón **no
  aparece** en el PDF archivado; otra ficha, que sí vino, no tiene ese registro.
- **Causa**: el día del registro varios renglones tenían el mismo precio y la
  misma existencia (25-sep: Gold M6, Gold M7.5 y GB Ojeo, los tres 3000 @ 10.24);
  el emparejamiento por precio los repartió entre fichas ajenas (2015, 2078).
- **Arreglo**: si la ficha receptora **no estaba en el PDF** de esa fecha, el
  registro no es suyo: muévelo a la ficha cuyo renglón sí vino y le falta. Como los
  valores son idénticos, el contenido es cierto aunque no sepas qué copia era de
  quién. Si la receptora sí estaba en el PDF, no lo muevas (regla de C2).
- **Comprobación**: `pdftotext -layout $DCAM_DIR/archivo/<fecha>/*CART*.pdf - | grep <precio>`
  y el renglón de la receptora ausente.

### C12. Regresos en bloque: escopetas Beretta y otras con ficha exacta (07-oct-2026)
- **Síntoma**: 10 renglones de armas en `sinFicha`, todos con ficha existente;
  cinco con el `dcamRef` idéntico al renglón (194, 195, 206, 224, 254).
- **Causa**: §B.1 en lote. La referencia solo guarda el PDF anterior y el paso 3b
  del mapeador busca el renglón exacto solo para fichas que **ya** tienen renglón
  hoy; una ficha que regresa tras días ausente no entra.
- **Arreglo**: ligas. Prueba por ficha: precio de hoy / último registro de la
  ficha = el factor acumulado de otras fichas en el mismo tramo, a 6 decimales
  (cada tramo tiene su grupo: p. ej. 1.021961 en 10 fichas desde el 15-sep). Las
  variantes (Pigeon V 30" junto a la 28"; Affinity 3 Elite Wood junto a la Wood)
  van a la ficha del modelo; el representante lo elige el script (nombre exacto
  o el que encadena).
- **Automatizado el 09-oct-2026** (`--regresos`, §B.1) como pide el punto
  siguiente: la razón se compara contra el acumulado desde el último registro
  de la ficha (mediana general ±1.5 %, o ≥2 fichas del tramo ±0.0005). Validado
  con los PDFs del 02 al 09-oct: 13 regresos ligados con el precio publicado.
- **Por qué no se tocó el script**: enganchar solo por `dcamRef` pasaría por la
  guardia de saltos, que compara contra el factor **del día**, no contra el
  acumulado; un regreso de semanas acabaría en `revisarPrecio` con el precio
  viejo. Si se automatiza, la guardia debe usar el factor acumulado desde el
  último registro de la ficha.

### C13. Regresos de cartuchos + registro ajeno destapado al encadenar (09-oct-2026)
- **Síntoma**: 3 cartuchos en `sinFicha` (Federal .380 → 2093, Águila 1330 M7.5 →
  2075, Saga Sporting 28 M7.5 → 2079), los tres con `dcamRef` idéntico al renglón.
- **Causa**: §B.1 / C12 en cartuchos. Al comprobar la cadena, la 2079 tenía
  `_mh25(9.54, 3000)` aunque su renglón **no** viene en el PDF del 25-sep: ese
  9.54 × 3000 era de «CART CAL. 12 EG DEL SUR TRAP 28 GR M. 8», renglón que solo
  vino ese día y no tiene ficha (C11 sin receptora).
- **Arreglo**: ligas; el registro ajeno se **borra** (no hay ficha a la que
  moverlo; un renglón de un solo día no justifica alta). Sin él, 9.63/9.40 =
  1.02447 = Saga 2061/2072 desde el 22-sep; con él, el factor no cuadraba.
- **Ojo con el archivo**: las carpetas `archivo/2026-09-15` y `2026-09-16` guardan
  los PDFs del 14 y 15-sep (la carpeta es la fecha de recepción). Mira el nombre
  del PDF, no la carpeta, antes de declarar un registro ajeno.

### C14. Renglones caros que no cambian de precio + renglones sin dueño (21-oct-2026)
- **Síntoma**: la HM-7 (15) en `sinFicha` con el mismo nombre y precio que ayer;
  y, sin aviso, 9 armas y 2 accesorios congelados desde el 25/29-sep (DT11 223,
  Breda 245-251, 193, 256, 257, accesorios 104 y 402).
- **Causa (código, ya corregida)**: (1) `match_rows` tenía un prefiltro de ±2 MXN
  absolutos antes de comparar la razón; con factor ≠ 1 y precio sin cambio, todo
  renglón de más de ~7,000 MXN quedaba sin pareja. (2) Un renglón que encadenaba
  con un renglón de la referencia con `fichaId` null se daba por emparejado y no
  salía en ningún sitio.
- **Desde la corrección**: no hay prefiltro en pesos; los renglones así pasan por
  regresos y gemelos, y lo que sobra sale en **`sinDueno`** del mapeo (productos
  conocidos sin ficha ni liga). `sinDueno` no bloquea el cierre: decide Saulo si
  son ligas o altas; si lo decide, va en `ligas-<cat>.json` como siempre.
  `referencia-*.json` lleva ahora en `pdfDate` la fecha del último inventario.

### C15. Variantes con nombre corto distinto del `dcamRef` + decisiones de Saulo (23-oct-2026)
- **Síntoma**: 15 renglones en `sinFicha` (8 armas, 7 cartuchos). La jaula rechazó el
  parche entero porque su validador fijado no conocía la clave `sinDueno` (main fijado
  viejo; se actualizó el árbol de root, no es cosa tuya).
- **Decidido por Saulo y ya en `main`** (no lo vuelvas a decidir):
  - La **222** es la **SX4 Field** (su `dcamRef` «SX4 V C» es versión campo): liga
    «ESCOPETA 12 WINCHESTER SX4 FIELD» → 222, renombrada y sin la foto camo. La Camo es
    alta nueva, la **272**. La **273** es la Maxus G2 Hunter de madera.
  - «RIFLE.WINCHESTER.XPR.V.THUMB.L.CAL.243W» → `null` (el PDF se contradice: nombre de
    thumbhole .243, descripción de sintético .270; queda fuera hasta que se aclare).
  - Eley Olympic Blues 32 (2108): los dos renglones («CART. CAL. 12 ELEY EOB 32GR 7.5» y
    «CARTUCHO CAL12 ELEY OLYMPIC 32GR M7.5») van a la 2108; el precio lo fija el que se
    llama como la ficha (10.70) y las existencias se suman.
- **Salto de la 222 que `verificar-cierre` va a marcar** (25,689.39 del 16-jun → 30,776.35,
  x1.198): justifícalo en `saltos` como `armas:222`. Contra su registro del 03-oct-2025
  (28,556.62) la 222 sube x1.0777 y la SX4 sintética 94 x1.0768 (27,447.62 → 29,556.14):
  es la familia SX4 entera, y el registro del 16-jun (−10 %) es el que se salió de la
  línea. Comprueba esas dos razones antes de escribirlo.
- **Código (ya corregido)**: sin `--catalogo` (cartuchos, accesorios) el precio de una
  ficha con varios renglones era el del primero procesado; una liga de variante le robaba
  el precio al renglón bueno. Ahora, si un renglón se llama como el `dcamRef`, manda ese.
- **Para lo demás**: compara la DESCRIPCIÓN larga del PDF con el `dcamRef` y el texto del
  catálogo (la GB Sporting Plus 28 → 2007 solo se reconoce así). Un `dcamRef` abreviado
  («SX4 V C») no prueba el acabado: contrástalo con la razón de precio frente a la ficha
  hermana antes de ligar.

### C16. PDF con nombre abreviado: «ARM3nov26», «CARTS…», «ACC…» (03-nov-2026)

- **Síntoma (antes del arreglo)**: «paso 2-mecanico falló sin motivo», `/trabajo/entrada`
  sin `armas|cartuchos|accesorios.json`, rama con solo el commit de prep. El paso 0
  reconocía la categoría solo por el nombre (ARMAS|CARTUCHO|ACCESORIO).
- **Ya corregido en código**: `categoria_pdf` lee el encabezado de la 1.ª página
  («EXISTENCIA DE ARMAS/MUNICIONES/ACCESORIOS», solo en su renglón) y usa el nombre solo de
  respaldo (también ARM, CARTS, ACC). Si un PDF no se reconoce, el paso 0 falla con motivo
  y no llega a la jaula; los pasos 1 y 2 fallan con motivo si no hay nada que mapear/aplicar.
- **Si vuelve a pasar**: no es trabajo de datos. Cuenta los PDFs de la señal (`.pdfs`) y
  mira el encabezado con `pdftotext -l 1`; reporta el nombre/encabezado nuevo en `pendiente`.

### C17. Salto falso tras una corrida OTCA (10-nov-2026)

- **Síntoma (antes del arreglo)**: verificar-cierre marca `accesorios:<id>` con un «anterior»
  de la misma fecha que una corrida OTCA y un precio ~4 % distinto (10-nov: ficha 125,
  652.10 OTCA del 06-nov contra 675.33 de hoy, cuando el DCAM del 06-nov era 678.41 = x0.9955,
  el aumento general).
- **Causa**: el prefijo DCAM de accesorios `man_acc_` también casaba con `man_acc_otca_`.
- **Ya corregido en código**: `es_dcam()` en `verificar-cierre.py` excluye todo manualId con
  `otca` (registro anterior y mediana general); prueba en `scripts/test_verificar_cierre.py`.
- **Si vuelve a pasar**: no es trabajo de datos; compara con el `man_acc_<fecha>` DCAM y
  repórtalo en `pendiente`.

### C18. Variante publicada cuando falta el renglón de la ficha (11-nov-2026)

- **Síntoma (antes del arreglo)**: verificar-cierre marca un salto en una ficha con varios
  renglones el día en que no viene el de su dcamRef (11-nov: 196 Affinity 3, la variante
  ELI/WO publicaba 26,782.08 = +7.2 % sobre 24,990.49).
- **Causa**: el paso 3b de `mapear-existencias.py` daba por bueno (`ok = True`) cualquier
  renglón de la ficha que no fuera libre, aunque llegara por liga de variante o encadenara
  consigo mismo y no con el precio publicado.
- **Ya corregido en código**: `era_representante()` limita la excepción al renglón cuya
  pareja en la referencia se llamaba como la ficha o tenía su último precio (±0.2 %); los
  demás pasan por la guardia y van a `revisarPrecio` con el último precio. Prueba en
  `scripts/test_representante.py`.
- **Si vuelve a pasar**: arreglo de datos de la regla C4 (`precios[<id>]` = último precio en
  `mapeo-<cat>.json`, entrada en `revisarPrecio`, `--rehacer`) y repórtalo en `pendiente`.

### C19. PDF del día anterior conciliado con la fecha de hoy (19-nov-2026)
- **Síntoma (antes del arreglo)**: dos corridas con la misma fecha; la segunda trae factores ~1 %
  en todo el catálogo y el mecánico no mueve los precios de armas (19-nov: 3 de 137 cambiaron).
- **Causa**: gob.mx publicó los PDFs del 18 después de las 20:00 del 18; el vigía los vio a las
  10:00 del 19 y la señal llevó la fecha de lectura. En la segunda corrida (PDFs del 19 real),
  `aplicar-mecanico.py` saltó por idempotencia los registros `*_2026_11_19` ya existentes y la
  regla del precio principal («último registro») devolvió los precios del 18. Pasó antes igual el
  31-oct (PDF del 30) y el 10-nov (PDF del 9), sin segunda corrida que lo destapara.
- **Ya corregido en código**: el vigía fecha la señal con el encabezado de los PDFs
  (`fecha_senal`, «al cierre del día dd/ mm/ aaaa»); el paso 0 del pipeline frena con motivo un PDF
  cuyo encabezado no coincide con la señal (`fecha_pdf`); y el mecánico rehace solo si ya hay
  registros de esa fecha (`rehacer_si_ya_hay`). Pruebas en `conciliar-pipeline-categoria.test.mjs`,
  `scripts/dcam/test_vigia.py` y `test_mecanico_rehacer.py`.
- **Si vuelve a pasar**: re-mapeo + `aplicar-mecanico --rehacer` con los PDFs correctos; re-registrar
  el día real con su fecha (copiar los registros del commit anterior, renombrar el manualId y
  publicar sus PDFs) y justificar saltos contra el último registro real.

### C20. Liga de versión con salto en una ficha de renglón único (04-dic-2026)

- **Qué pasó**: vinieron tres renglones Browning «Black Label» (1911-380 y 1911-22) sin la versión
  base. El renglón de la 1911-22 Black Label encadenó por casualidad de precio con la 67 (XPR .308,
  ausente ese día) y le dio un registro y 20 existencias ajenas; el solucionador lo ligó a la 16 y
  la 1911-380 Black Label a la 14. La 14 tenía un solo renglón, así que la guardia del paso 3b (que
  solo miraba fichas con 2+ renglones) publicaba x1.22 y solo la atajó `verificar-cierre`.
- **Decisión de Saulo**: cada versión Black Label es ficha propia (286, 287, 288); la 14 y la 16 se
  quedan como estaban. El tramo x1.1237 del grupo Browning 825 / Wildcat (159, 282, 283) se publica.
- **Ya corregido en código**: un renglón único que llega por liga pasa por la misma guardia; si
  vuelve tras faltar días, su salto se mide contra el catálogo desde su último registro
  (`cuadra_regreso`, como un regreso). Prueba: `test_guardia_liga_unica.py`.
- **Si vuelve a pasar**: una ficha que recibe un registro cuyo renglón de hoy tiene otro texto y otra
  descripción = encadenado por casualidad: liga el renglón a su ficha real. Un tramo de una línea de
  producto (varias fichas con la misma razón) que la guardia retiene se justifica en `saltos` y se
  propone publicar a Saulo.

### C21. Variante única que encadena con una referencia ya mal guardada (09-dic-2026)

- **Qué pasó**: a la 211 (Armsan Phenoma, dcamRef A.S.N.) solo le llegó la variante camo (A.C.), ~23 %
  más cara. La referencia del 08-dic ya guardaba la A.C. con fichaId 211, así que hoy encadenó contra
  ella y, por ser renglón único emparejado por la cadena, se saltó la guardia: x1.236 publicado.
- **Ya corregido en código (C18b)**: el renglón único por la cadena solo se salta la guardia si su
  renglón de la referencia era el representante (`era_representante`: se llama como el dcamRef o su
  precio es el último publicado). Si no, pasa por `elegir_representante` y, si no encadena con el
  último precio, va a `revisarPrecio`. Prueba: `test_guardia_liga_unica.py`.
- **Altas de arma desde la jaula**: ver § D (historia en `historias-pendientes.json`).
- **Decisiones de Saulo del día**: alta 289 Franchi Affinity 3 Sporting (LIN/SP); Browning 160 y
  254 se quedan retenidas con su último precio hasta ver otro PDF con el mismo precio.

### C22. Cartucho que encadena con una referencia mal guardada: sin guardia fuera de armas (21-dic-2026)

- **Qué pasó**: la 2023 (.308 Win Águila, dcamRef «CART. CAL. 308 WIN AGUILA 150GR SP») se retuvo
  el 18-dic en `revisarPrecio` con 24.14, pero la referencia guardó el renglón
  «CART.CALI.308WIN150GR,SOFTPOIN.AGUI» (57.78) con fichaId 2023. El 21-dic vino a 58.27, encadenó
  contra él y se publicó x2.41: `cargar_catalogo` solo leía armas y el pipeline pasaba `--catalogo`
  solo en armas, así que en cartuchos y accesorios la guardia del paso 3b no corría (solo la atajó
  `verificar-cierre`).
- **Ya corregido en código**: `cargar_catalogo(data_dir, antes_de, cat)` lee `MUNICIONES` /
  `ACCESORIOS` y su último registro DCAM por fecha (sin `man_*_otca_*`); la categoría sale del nombre
  de la referencia. El paso 1 del pipeline y `verificar-cierre.py` pasan `--catalogo src/data` en las
  tres. Las fichas retenidas siguen contando con su precio del PDF para medir el catálogo (mediana y
  tramos de regresos), así un regreso no pierde su tramo porque la guardia retuvo a sus vecinas.
  `cargar_historial` (regresos) tampoco cuenta ya los registros OTCA de accesorios.
  Prueba: `test_guardia_cartuchos_accesorios.py`.
- **Qué esperar**: un cartucho/accesorio que vuelve tras semanas con un salto que no cuadra con la
  mediana desde su último registro (±1.5 %) ni con un tramo se retiene igual que un arma (27-nov:
  Saga 32 gr M8 2072 x1.028 y Eley EOB 28 gr 2123 x1.030 contra una mediana de x1.049/x1.054).
  Si es una subida real de su línea, justifícalo en `saltos`, publica el precio del PDF en el mapeo y
  dilo en `pendiente` para Saulo.
