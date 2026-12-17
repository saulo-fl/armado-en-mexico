---
name: fotos-producto
description: Prepara fotos de producto para "Armado en México" — quita el fondo con alfa, decontamina el borde, recorta y encuadra, y las integra en el catálogo. Úsalo cuando haya que sustituir la foto de un arma o accesorio, cuando entren fotos nuevas, cuando una ficha muestre un recorte sobre fondo blanco opaco, y para conseguir e integrar las FOTOS DE CAJA de las municiones (fichas de cartucho por marca) cuando entren cartuchos nuevos al inventario o alguno se quede sin caja. Incluye control de calidad automático y una hoja de contactos para la aprobación humana.
---

# Fotos de producto — Armado en México

## El problema que resuelve

Las fotos de arma son recortes sobre **blanco opaco**, y el hero de la ficha es
un degradado oscuro (`#2C2C2C → #1A1A1A`): el blanco se lee como un error. No
tiene salida por CSS — cualquier truco de mezcla que «quite» el blanco rompe las
que ya traen alfa. Es problema de assets.

Estado al 31-ago-2026: **36 de 192 armas con alfa**. Y el cuello de botella no es
el recorte: **81 armas no tienen foto ninguna** (ids 112-192, las altas de OTCA)
y otras 74 tienen una inservible. `fotos.py` solo procesa lo que ya está en
disco; conseguir las fotos no lo hace nadie todavía. Censo en `docs/PLACEHOLDERS.md`.

## Uso

**Empieza siempre por el censo.** Dice qué arma necesita qué, medido contra el disco,
y separa lo que se arregla sin salir de aquí de lo que hay que ir a buscar a la web:

```bash
R=.claude/skills/fotos-producto/scripts
uv run $R/fotos.py pendientes                      # el resumen, y el desglose por marca
uv run $R/fotos.py pendientes --estado RECORTABLE --ids   # para encadenar con --solo
uv run $R/fotos.py pendientes --web --json         # las que hay que buscar: el input del buscador
```

**El estado mide solo el alfa.** Una foto «LISTA» puede mirar a la izquierda, no ser 1:1
o quedarse bajo 900 px. Por eso `pendientes` imprime además dos bloques (desde el
6-dic-2026, #536): **lienzo no 1:1** (se reencuadra aquí, sin foto nueva) y **con foto que
no cumple** (`reemplazar` · `izquierda` · `resolucion`), que es lo que se pide a la
comunidad. `--exportar` escribe esa lista en `src/data/data-fotos-pendientes.js`
(generado, no se edita a mano; lo vigila `scripts/fotos-pendientes.test.mjs`). **Regenéralo
en cada PR que cambie fotos de arma.** Las armas sin foto no van en ese archivo: la web las
detecta sola con `armaSinFoto`.

El detector de orientación se equivoca en AR, subfusiles y rifles con mira (mide el grosor
de cada mitad). Lo que diga se revisa en una hoja de contacto y se anota en
`.claude/skills/fotos-producto/excepciones.json`: `derecha` (el detector se equivocó) o
`izquierda-aceptada` (el fabricante no publica la lateral derecha). Cada entrada lleva la
`img` revisada y deja de valer en cuanto la ficha cambia de foto.

Los estados, de menor a mayor coste: `LISTA` · `POR_PROCESAR` (su origen ya está en
`fotos-fuente/`, solo falta `preparar`) · `RECORTABLE` (**hay original externo ≥900:
no hace falta buscar nada**) · `RECOMPRIMIR` (solo el WebP servido llega a 900;
último recurso) · `RESUSTITUIR` y `SIN_FOTO` (**hace falta conseguir la foto**).

```bash
uv run $R/fotos.py preparar --tipo pistola
# --solo manda sobre --tipo: una tanda puede cruzar tipos. Desde el 22-sep
# informe.json ACUMULA entre corridas, así que ya no hace falta procesarlo todo de
# una sentada para tener una sola hoja — pero SOLO UNA corrida a la vez: dos
# procesos escribiendo el mismo informe corren carrera, y la inferencia es
# CPU-bound, así que dos a la vez tampoco irían más rápido.
uv run $R/fotos.py preparar --solo 24,50,58,62,78
uv run $R/fotos.py aplicar --aprobar 13,33,11
uv run $R/fotos.py aplicar --decisiones decisiones.json
uv run $R/fotos.py verificar --tipo pistola
uv run $R/fotos.py autocheck                       # los umbrales, fijados con asserts
```

**Conseguir las fotos** (lo que `fotos.py` no hace: solo procesa lo que hay en disco):

```bash
uv run $R/traer.py listar https://benelli.it/en/arma/vinci-black   # candidatas MEDIDAS, por área
uv run $R/traer.py bajar 115 https://benelli.it/uploads/abc123.png
# Un manifiesto entero, con su procedencia, en una sola llamada. Es la vía para una
# tanda grande: rellena `archivo` y `px` con lo medido y degrada a RESUSTITUIR lo que
# no llegue a 900. Formato: el de los procedencia-g*.json de accesorios.
uv run $R/traer.py manifiesto ".../fotos-fuente/procedencia-2026-09-22.json"
uv run $R/traer.py manifiesto ".../accesorios-fuente/proc.json" --carpeta ".../accesorios-fuente"
```

**La búsqueda en tanda la hace el workflow `buscar-fotos-armas`** (`.claude/workflows/`),
con `args: {fecha: "AAAA-MM-DD", ids?: [...]}` (sin `ids`, todas las `SIN_FOTO` del censo).
Un buscador por marca, un revisor escéptico que abre cada candidata y la tumba si no es la
variante de `dcamRef`, y una segunda vuelta para lo que quede sin nada. Deja en
`galeria-fuente/armas/tanda-<fecha>/` las aceptadas, su `procedencia.json` y `elegir.html`.
**No toca `fotos-fuente/` ni el repo**: Saulo elige en la hoja; la elegida se copia a
`fotos-fuente/<id>.<ext>`, las demás se mueven a `galeria-fuente/armas/<id>/`, y de ahí
sigue `preparar --solo` → hoja de contactos → `aplicar` → D1. Sin navegador y sin rodear
anti-bot (`curl_cffi` sigue pendiente de Saulo): lo bloqueado sale como `SIN_FOTO` con el porqué.

`traer.py listar` es además **el juez de si una marca es accesible**: mide cada
candidata con Pillow, así que un «ninguna descargable» significa que esa marca va por
Chrome o por otra fuente. No te fíes de un grep sobre el HTML (ver bitácora, 22-sep).

`uv` monta un venv efímero con las dependencias declaradas en la cabecera PEP 723
del propio `.py`: no toca los Python del sistema. La primera vez descarga el
modelo (~928 MB a `%USERPROFILE%\.rembg`).

Carpeta de trabajo **fuera del repo**, en `Catalogo de Armas/fotos-trabajo/`:
`2-master/` (PNG a resolución completa, para recodificar sin volver a inferir),
`3-final/` (los WebP que entran al repo), `informe.json`, `hoja-de-contactos.html`.

## El estándar acordado

**Lateral sobre lienzo 1:1.** De perfil, arma centrada con margen uniforme.
Cañón a la derecha **cuando exista esa foto**.

La orientación **nunca se corrige con proceso**: espejar una foto invierte las
inscripciones y el lado de la ventana de expulsión, que en una ficha divulgativa
es un error de dato. Y una vista 3/4 no se obtiene rotando una lateral. Eso no
se negocia.

Lo que sí cambió (31-ago-2026, decisión de Saulo): apuntar a la izquierda
**avisa, no bloquea**. Hay fabricantes que solo publican de ese lado — las seis
Mendoza RM22 son foto oficial de 5906×1329 y las seis miran a la izquierda; no
existe una lateral derecha oficial que buscar. Si el fabricante tiene lateral
derecha se usa esa; si no, entra así. **Lo decide el humano en la hoja**, no el
script: el script solo lo marca en ámbar.

## Cinco cosas que NO se tocan

1. **El modelo va siempre explícito** (`birefnet-general`). El de por defecto de
   `rembg` es hoy `bria-rmbg`, que es **CC BY-NC**: no vale para este sitio.
2. **El orden es** máscara → decontaminar → recortar → escalar → comprimir.
   Comprimir antes de decontaminar deja el halo blanco fijado en el WebP.
3. **Nunca se escala hacia arriba.** Por debajo de 900 px se marca `RESUSTITUIR`.
   La Bersa Thunder (188 px) y la Glock 19 (384 px) no se arreglan con ningún
   escalador.
4. **La máscara no se binariza** (nada de `post_process_mask`): sobre el hero
   oscuro un alfa binario se ve aserrado.
5. **La GPU no se usa y no se pelea.** `onnxruntime-gpu` de PyPI no trae kernels
   `sm_120` y en la RTX 5070 (Blackwell) el proveedor CUDA **cae a CPU en
   silencio**; el `torch 2.5.1+cu121` tampoco sirve. ~25 s por foto en CPU.
   **La que sí sirve es la RTX 3090 de APOLO** (26-sep: 0.4 s por foto, 104 armas en
   ~5 min). Hay que descargar antes el modelo del router de llama.cpp
   (`POST localhost:8090/models/unload`) y fijar `onnxruntime-gpu<1.23`: el 1.30 pide
   CUDA 13 y, con las libs de CUDA 12, **cae a CPU en silencio** (rembg solo avisa con un
   RuntimeWarning). Se corre el MISMO `.py` con una copia de `repo/<wt>` + `Catalogo de
   Armas/` en la misma estructura, así `REPO`/`PROY` se resuelven solos:
   ```bash
   uv run --no-project --python 3.12 --with "rembg[gpu,cli]" --with "onnxruntime-gpu>=1.22,<1.23" \
     --with pillow --with numpy --with nvidia-cudnn-cu12 --with nvidia-cublas-cu12 \
     --with nvidia-cuda-runtime-cu12 --with nvidia-cufft-cu12 --with nvidia-curand-cu12 \
     --with nvidia-cuda-nvrtc-cu12 python -c "import onnxruntime as o,runpy,sys,os; o.preload_dlls(); \
     sys.argv=sys.argv[1:]; sys.path.insert(0,os.path.dirname(os.path.abspath(sys.argv[0]))); \
     runpy.run_path(sys.argv[0],run_name='__main__')" fotos.py preparar --solo ...
   ```
   Comprueba que `session.inner_session.get_providers()` empiece por `CUDAExecutionProvider`.

## Al integrar: tres pasos que no son opcionales

- **Miniaturas** (desde el 6-nov-2026): `uv run scripts/miniaturas.py`. Las tarjetas,
  el catálogo y las cartas piden `imagenes/400/<ruta>` (y `800/` si el original pasa de
  1300 px) por `srcset`. Sin este paso, `npm test` falla en `miniaturas.test.mjs`; si
  se publicara así, la tarjeta reintenta con el original (lento) o muestra la miniatura
  vieja. Las miniaturas y `scripts/miniaturas.json` van en el mismo commit que la foto.

- **`?v=` en la ruta.** `_headers` da `max-age=31536000` a `imagenes/*`: el mismo
  nombre de archivo no lo vuelve a pedir nadie que ya haya entrado. Lo hace
  `aplicar` solo.
- **Resembrar D1** (skill `sincronizar-d1`). El catálogo de D1 pisa a `data.js`.
  Desde el 27-ago `fixArmaImg` repara las rutas locales contra el seed, así que
  la foto llega igual — pero D1 queda desincronizado y conviene arreglarlo.

## Control de calidad

Once métricas sobre la máscara y el RGB. **Rojo** no se propone aprobar; solo
ámbar se propone marcado; todo verde se preselecciona.

Rojo: `huecos_internos = 0` (un arma sin hueco de guardamonte es una máscara
rellenada) · `mordida < 0.93` · `halo < -25` (borde ennegrecido) o `> 120` ·
`llenado < 20%` · `alpha_pct > 92` · `borde_recortado > 0.5%` ·
`fondo_sigma > 25` · `resolucion < 900`.

Ámbar: `canon = izquierda` · `fondo_sigma > 12` (fondo con textura) ·
`huecos_rel < 1%` · `dureza_borde` fuera de [0.8, 6] · `halo > 18` ·
`peso > 140 KB` · `luminancia_sujeto < 45`.

**Dos umbrales se miden contra el arma, no contra el lienzo** (recalibrado el
31-ago; ver bitácora). `llenado` es el % del *bbox del arma* que es arma, y
`huecos_rel` el % *del arma* que es hueco. Medido sobre el lienzo, ambos miden el
aspecto del arma en vez de la calidad del recorte, y toda arma larga salía roja.

**El halo alto avisa, no bloquea.** Un objeto oscuro sobre fondo claro tiene un
borde antialias intrínsecamente más claro que el objeto: es muestreo, no un
defecto. Recortes impecables marcan +68.

**Ya no existe la rama `mordida > 1.10`.** Desde el 31-ago numerador y
denominador salen del mismo conjunto, así que la razón está acotada a 1 por
construcción. «La máscara dejó fondo» lo cubren `alpha_pct > 92` y `llenado`.

Lo que las métricas **no** ven, y por eso la revisión humana no es opcional —
todos estos casos son reales, del lote del 31-ago: que la foto sea de otro modelo
o de otra variante · **tintes de color** (la Ruger LCP salía azul entera y la CZ
P-10 C dorada, con métricas impecables) · que el sujeto **no sea el arma** (dos
«Retay Masai Mara» eran la culata y el guardamanos sueltos) · un cargador suelto
flotando al lado del arma · un recorte técnicamente perfecto sobre una escena.

## Antes de tocar una foto de arma: ¿es hero de categoría?

`screens-1.jsx` (`CATEGORY_HEROS`) usa fotos **con persona y contexto** para las
portadas. Hasta el 27-ago eran las mismas que la ficha de cinco armas; ya están
separadas en `imagenes/hero-<tipo>.webp`. Si vuelve a apuntarse una foto de arma
como hero, recortarla dejaría la portada con un arma flotando.

## Fotos aportadas por la comunidad (#536)

Los visitantes mandan fotos en `/aporta-fotos`; llegan a un R2 privado y a la tabla D1
`fotos_comunidad`, y Saulo las modera en el admin (pestaña **FOTOS**: `pendiente` → `aprobada`
o `rechazada`). **Aprobar no publica nada**: una foto «aprobada» es una foto lista para el
catálogo. Este es el camino de ahí al repo, con su crédito:

```bash
R=.claude/skills/fotos-producto/scripts
# 1. Traer las aprobadas a fotos-fuente/. SOLO LEE (D1 y R2); no cambia su estado en el admin.
uv run $R/traer.py comunidad --lista        # qué traería, sin bajar nada (lee lo LOCAL)
uv run $R/traer.py comunidad                # lo LOCAL: el D1 y el R2 de `wrangler pages dev`
uv run $R/traer.py comunidad --remote       # lo REAL: solo con el OK de Saulo en la conversación
# 2. El pipeline de siempre, con los ids que imprimió «siguiente:»
uv run $R/fotos.py preparar --solo 280
uv run $R/fotos.py aplicar --aprobar 280    # tras la hoja de contactos y la aprobación humana
uv run scripts/miniaturas.py                # las miniaturas van en el mismo commit que la foto
uv run $R/fotos.py pendientes --exportar    # la lista de lo que aún se pide a la comunidad
```

- **Seguro por defecto.** Sin bandera lee lo local; lo real exige `--remote` escrito.
  `traer.py` rechaza cualquier comando de wrangler que no sea un `SELECT` o un
  `r2 object get`, así que no puede modificar el bucket ni la tabla.
- **Idempotente.** Deja `fotos-fuente/<arma_id>.<ext>` (la extensión sale de los bytes, no del
  nombre) y su procedencia —firma, github, folio, fecha— en
  `fotos-fuente/procedencia-comunidad.json`. Una foto ya traída (su id está en el manifiesto y
  su archivo en disco) se salta. Comprueba además que el tamaño coincida con el de D1.
- **No pisa nada.** Si ya hay otro origen para esa arma en `fotos-fuente/` (de fabricante, o
  otra foto de la comunidad todavía sin aplicar), la salta y lo dice; `--reemplazar` la cambia
  cuando la que vale es esta. La elección entre dos fotos buenas es de Saulo, en la hoja.
- **Crédito.** `aplicar` mira el ORIGEN que usó `preparar`: si salió de
  `procedencia-comunidad.json`, escribe `{ firma, github?, folio }` en
  `src/data/data-fotos-creditos.js` (`window.AMX_FOTOS_CREDITO`, **por id de arma**, como
  `ARMAS_FOTO_ILUSTRATIVA`: D1 pisa `window.DB` al hidratar y un campo del arma se perdería) y
  sube su `?v=` en `src/pages/index.html`. Si la foto publicada es otra (la de fabricante que
  sustituye a una de la comunidad), **quita** ese crédito. No se edita a mano.
- **Dónde se ve.** Bajo la foto de la ficha: «Foto: <firma> · CC BY-SA 4.0», con la firma
  enlazada a `github.com/<usuario>` si lo dio; también en el HTML prerenderizado de la ficha. Y
  la sección «Fotos de la comunidad» de `/aporta-fotos` (`#creditos`) lista todas con su autor.
- **Después de publicar.** Resembrar D1 (skill `sincronizar-d1`) como con cualquier foto. El
  estado `aprobada` del admin no se toca: es la constancia de qué se aprobó.
- **Retirar una foto** (la pide su autora/autor): pestaña FOTOS → retirar; en el repo, un PR
  que vuelva la ficha a su foto anterior y quite su línea de `data-fotos-creditos.js`. Lo
  que estuvo en `public/imagenes/` queda en el historial de git (`LICENCIA-CONTENIDO.md`).
- **Pruebas:** `uv run $R/traer.py autocheck` (parseo, idempotencia, solo lectura, con un
  wrangler de mentira) y `fotos.py autocheck` (el crédito); la suite
  `scripts/fotos-creditos.test.mjs` corre el primero.

### Fotos de ACCESORIO aportadas

Los ids de accesorio (101-134, 201…) CHOCAN con los de arma: cada foto de la comunidad lleva su
`entidad` en D1 (`'arma'` | `'accesorio'`; ver docs/BACKEND.md) y nunca comparten carpeta ni mapa.

```bash
uv run $R/traer.py comunidad                # las de arma → fotos-fuente/, las de accesorio → accesorios-fuente/
uv run $R/accesorios.py preparar --solo 113 # los ids que imprimió «accesorios:»
uv run $R/accesorios.py aplicar --aprobar 113
```

- `traer.py` deja en `accesorios-fuente/<id>.<ext>` la foto y su procedencia en
  `accesorios-fuente/procedencia-comunidad.json` (con `"entidad": "accesorio"`). `--carpeta-acc`
  cambia la carpeta. Si D1 aún no tiene la columna `entidad`, lee sin ella y todo es arma.
- `accesorios.py aplicar`, si la candidata aplicada es la de la comunidad (mismo `archivo` en ese
  manifiesto), escribe su crédito en `src/data/data-fotos-creditos-accesorios.js`
  (`window.AMX_FOTOS_CREDITO_ACC`, por id de ACCESORIO) y sube su `?v=`; si es otra, lo quita.
  La ficha de accesorio pinta «Foto: <firma>» bajo la foto.
- Qué se pide: los accesorios sin foto los detecta la web; los que tienen una foto que no sirve
  van **a mano** en `src/data/data-fotos-pendientes-accesorios.js` con su razón (`otro-producto`
  + el detalle que lee el visitante). Cuando llegue la buena, se quita su línea.
- Pruebas: `uv run $R/accesorios.py autocheck` y `scripts/fotos-accesorios.test.mjs`.

## Cajas de munición — `cajas.py`

**El PNG del cartucho es del CALIBRE, no del producto.** `imagenes/cartuchos/*.webp`
manda en la home de calibres y en la guía educativa, donde lo que se enseña es el
calibre. Pero la tarjeta y la ficha de una munición son de una **marca**: ahí lo
que identifica al producto es su **caja**, que es como se compra y como se
reconoce en el mostrador. Sin caja, la ficha cae al PNG del calibre (`munFoto()`
en `screens-municiones.jsx`), que sigue siendo correcto — nunca al de otra marca.

### La clave: `marca__calibre`

`aguila__380acp`, `pmc__9mmparabellum`, `rio__12ga`. **Una caja sirve a todas las
municiones de esa marca y ese calibre**, que es como se venden: el inventario OTCA
tiene cinco Rio 12 GA de líneas distintas y una sola caja las cubre. Ventaja que
importa para el mantenimiento: **un cartucho nuevo de una marca+calibre que ya
tiene caja la hereda solo** — basta correr `aplicar`, no hay que buscar nada.

Cuando una munición concreta necesite SU foto, el archivo se llama con su id
(`2054.webp`) y pisa a la de marca+calibre. El slug (`_slug()` en
`data-municiones.js` y `slug()` en `cajas.py`) tiene que dar lo mismo en los dos
lados; si tocas uno, toca el otro.

**Regla que no se negocia: la caja tiene que ser del calibre de la ficha.** Una
caja lleva el calibre impreso; poner la de 12 GA en una munición de 20 GA es un
error de dato, no una aproximación. La línea comercial sí puede no coincidir
(Rio Game Load por Rio Star Evo): la caja es de la marca y del calibre correctos.

### El ciclo

```bash
uv run .claude/skills/fotos-producto/scripts/cajas.py pendientes     # qué falta y con qué buscarlo
uv run .claude/skills/fotos-producto/scripts/cajas.py listar <url>   # candidatas de una página, medidas
uv run .claude/skills/fotos-producto/scripts/cajas.py bajar aguila__380acp <url-imagen>
uv run .claude/skills/fotos-producto/scripts/cajas.py procesar [--solo clave,clave]
uv run .claude/skills/fotos-producto/scripts/cajas.py aplicar        # reescribe MUNICION_CAJAS
uv run .claude/skills/fotos-producto/scripts/cajas.py verificar
```

Buscar la foto **lo hace el agente, no el script**: `pendientes` imprime la marca,
el calibre y la línea comercial del inventario DCAM (`GB CLUB`, `STAR EVO`,
`TRAP AMERICAN`) — sin esa línea, «GB 12 GA» no encuentra ninguna caja. Con eso se
busca la web del fabricante, y `listar` ordena las imágenes de la página por
tamaño: la caja casi siempre es la mayor.

`aplicar` reescribe el bloque `MUNICION_CAJAS` de `data-municiones.js` a partir de
lo que HAY en `imagenes/municiones/` — es idempotente y no hay que tocarlo a mano.
Pone el `?v=` con la fecha del archivo (`imagenes/*` va con `max-age` de un año).
No hace falta resembrar D1: `resembrar.js` solo siembra `armas` y `pages`; las
municiones viven en el `.js`.

### Dónde se busca (lo que ya funcionó)

| Fuente | Cómo |
|---|---|
| `aguilaammo.com` | `sitemap-products.xml` → la página del producto → `og:image` (PNG 2000² con alfa) |
| `pmcammo.com` | `wp-sitemap-posts-product-1.xml` → `og:image` (tope 500², es lo que publican) |
| `hornady.com` | `static.hornady.media/presscenter/thumbs/{photos,illustrations}/…` |
| Demandware (Remington, Federal, Speer, Fiocchi) | quita `?sw=800` o usa la ruta `on/demandware.static/…` sin el proxy `dw/image/v2` → sale el original |
| WordPress (Saga, GB, CorBon, Rio) | `listar` y el archivo sin sufijo `-300x200` |
| Escopeta europea (Trust, J&G, EG del Sur, Bornaghi) | el fabricante no publica catálogo web; tiendas que sí lo hacen: `cosasdecaza.es` (categorías por marca), `armeriasabater.com`, `armeriarossetti.it` (`area/prod/img000<id>A.jpg`) |

**`--compressed` en curl no es opcional.** hornady.com sirve gzip aunque no se
pida, y sin eso el HTML llega binario y la página parece «sin imágenes». Ya está
puesto en `cajas.py` y en `traer.py`.

**Dos trampas que el QC no ve y hay que mirar:**

- En Hornady, `…/illustrations/…` **no siempre es la caja**: en las líneas de rifle
  es el CARTUCHO suelto tumbado (salió así en .22-250 y en 6mm Rem, y es justo lo
  que estamos quitando de la ficha). La caja está en `…/photos/…`. Mira la foto
  antes de aplicar.
- Las fotos de tienda suelen traer el **reflejo** de la caja debajo; rembg lo da por
  objeto y en la tarjeta queda un bloque blanco flotando. Se corta en el ORIGEN
  (recorta el alto del jpg de `cajas-fuente/` y vuelve a `procesar`), no a mano
  sobre el WebP.

### Diferencias con el pipeline de arma

- **Se infiere siempre**, aunque la foto traiga alfa. Los renders de fabricante
  (Águila) meten una nube de polvo y una sombra DENTRO del alfa; `_alfa_de_fabrica()`
  la daría por buena y la tarjeta saldría con la nube. rembg la quita limpia.
- **Recorte ajustado, no lienzo 1:1** (`cuadrado=False`). La caja es apaisada y el
  hueco de la tarjeta también: en 1:1 la caja se queda en un tercio del ancho.
- **El semáforo de `fotos.py` no aplica**: mide huecos internos (el guardamonte), y
  una caja no tiene ninguno — saldría roja siempre. Aquí el QC son tres avisos:
  **esquinas opacas > 75 %** (quedó fondo), menos del 8 % de la imagen opaca (se
  comió la caja) y resolución por debajo de 600 px. El aviso de fondo se mide en
  las **cuatro esquinas**, no en el total: con recorte ajustado, «% de píxeles
  opacos» mide la forma de la caja y no el recorte — la Remington UMC, casi de
  frente y perfectamente recortada, marcaba 92 % de opacidad y 58 % de esquinas.
  Lo que las métricas no ven —caja de otra marca, de otro calibre, con el logo de
  la tienda encima— lo ve el humano en `hoja-cajas.html`.
- **Ancho 900 px** (la ficha da ~470 CSS px al ancho de la caja, ×2 de DPR).

### Estado al 8-sep-2026

Primer barrido: **37 cajas para 60 de las 71 municiones**. Sin caja quedan 11, que
caen al PNG del calibre; **no hay nada que arreglar a mano** — el día que aparezca
la foto, basta `bajar` + `procesar` + `aplicar`:

- `bornaghi__12ga` (2), `bornaghi__20ga`, `bornaghi__28ga` — **descartadas a
  propósito**: bornaghi.it solo publica un PDF de catálogo, y las únicas fotos de
  caja que hay en tienda (armeriarossetti.it) llevan **el logo de la tienda
  encima**. Una marca ajena en la ficha no entra.
- `bullet__12ga` (1), `partizan__300winmag`, `sb__9x18makarov`, `egdelsur__20ga` —
  el fabricante no publica foto de caja de ese calibre y no la encontré en tienda.
  («Bullet» es el nombre del DCAM para cartuchos J&G Excopesa: las 8 fichas cuyos
  modelo, gramaje y perdigón cruzan con el catálogo J&G ya van como J&G Excopesa.
  Queda la 2055, T-4 Caza con perdigón 9, que J&G no fabrica en T4.)
- `__243win` y `__270win` (ids 2021 y 2022): el inventario los trae **sin marca**
  (`marca: '—'`). No hay caja posible mientras no se les asigne marca; si algún día
  se identifican, heredan la de su marca sin tocar una sola foto.

Cajas correctas pero **blandas**, a resustituir si el fabricante publica algo
mejor: `saga__*` y `sagasporting__12ga` (la caja sale a ~200 px porque 431×287 es
el tope de saga.es), `egdelsur__12ga` (168×276), los cuatro `pmc__*` (~400 px; 500²
es todo lo que publica pmcammo.com). Se quedan porque **son la línea comercial
correcta**, y en la ficha la foto la limita el alto del panel, no el ancho: el
reescalado real es de ~1.6×, no de 2.6×. No se escalan hacia arriba nunca (regla 3).

## Accesorios — `accesorios.py`

La pieza sola, recortada con alfa sobre **lienzo 1:1** (mismo encuadre que las armas), que
la vitrina de `/accesorios` y la ficha muestran en vez de la silueta de su categoría.

```bash
uv run .claude/skills/fotos-producto/scripts/accesorios.py preparar [--solo 101,120_1]
uv run .claude/skills/fotos-producto/scripts/accesorios.py aplicar --aprobar 104,121_2
uv run .claude/skills/fotos-producto/scripts/accesorios.py verificar
```

- **Carpeta propia: `Catalogo de Armas/accesorios-fuente/<id>.<ext>`.** Los ids de accesorio
  (101-134, 201, 202…) **chocan con los de arma**: en `fotos-fuente/` la foto del cargador 120
  se la llevaría el arma 120.
- **Buscar la foto lo hace el agente** (como en las cajas): web del fabricante primero, del
  modelo, calibre y capacidad del registro, ≥900 px, sin logo de tienda. Si el registro es
  ambiguo, no se elige: se bajan candidatas `<id>_1`, `<id>_2` y decide Saulo en la hoja.
  La procedencia va en `accesorios-fuente/procedencia-*.json` y sale en la hoja.
- `preparar` deja `fotos-trabajo/accesorios/{2-master,3-final}` y `fotos-trabajo/hoja-accesorios.html`.
- `aplicar` copia la aprobada como `imagenes/accesorios/<id>.webp` y reescribe el bloque
  `ACC_FOTO` de `data-accesorios.js` con lo que HAY en esa carpeta (idempotente, no se edita a
  mano). El `?v=` es el hash del archivo. Tras aplicar: subir el `?v=` de `data-accesorios.js`
  en `src/pages/index.html`. No hace falta resembrar D1: los accesorios viven en el `.js`.
- **Semáforo:** el de `fotos.py` con dos reglas apagadas, que son de arma: «sin huecos
  internos» (un cargador no tiene guardamonte: saldría rojo siempre) y «cañón a la izquierda».

Lo que el QC no ve y salió en la primera tanda (15-sep-2026):

- **El alfa de fábrica puede traer TEXTO.** La culata TSK de Beretta (301_2) venía recortada
  con «SPORTING / RIGHT HAND / TG SMALL» dentro del alfa: `_alfa_de_fabrica()` la da por buena.
- **Marca de agua de la tienda del propio fabricante** (`prodejna.czub.cz`, CZ) cruzando la
  pieza: sobrevive al recorte. Se marcó a resustituir; lo decide Saulo.
- **Casi todo sale ámbar por halo** (+18…+80): cargadores negros sobre blanco. Es el borde
  antialias intrínseco que ya documenta el semáforo, no un defecto.
- **«Foto de escena» con fondo gris degradado** (IWI Masada, σ 38.8) y **«cortada en el
  origen»** cuando la pieza toca el borde de la foto (Browning 1911-22) salieron rojos con el
  recorte bien. Mírala antes de descartar.
- **Registros que no cuadran con la pieza real** (los destapa la búsqueda): capacidades que
  solo existen con base extendida (Glock 19 «17», Glock 22 «16»), MEPRO GLS descrita como réflex
  (es mira de lanzagranadas 40 mm), «Culata» TSK cuyo código es la empuñadura.

Dónde se buscó: fabricante sirvió en Browning, IWI (`iwi.us`), Springfield (`store.`), SIG,
Tippmann, Magpul, Meprolight; `dam.beretta.com` sirve las imágenes aunque `beretta.com` bloquee.
Tienda cuando el fabricante no publica: eurooptic, galatiinternational (C-MAG), cheaperthandirt.
Bloquean curl: mossberg.com (Cloudflare), beretta.com (Incapsula), gunmagwarehouse. **Pendiente
de Saulo:** en la tanda del 15-sep algunos agentes pasaron esos anti-bot con `curl_cffi`
imitando a Chrome (Meprolight, Chiappa, B&H, Beretta); falta decidir si esas fuentes valen.

## Bitácora

- **2026-08-27** — piloto de pistolas. Cuatro pasadas de calibración:
  (1) Pillow aplana RGBA contra **negro** en `.convert("RGB")`, así que en las
  fotos que ya traían alfa la decontaminación **aclaraba** el borde — se aplana
  sobre blanco; (2) la división por alfa baja sacaba bordes negros — la
  corrección se desvanece por debajo de α=0.35; (3) el halo se medía contra el
  arma entera en vez de contra los píxeles vecinos; (4) y sin ponderar por alfa,
  el blanco residual de la cola casi transparente contaba como si fuera opaco.
- **2026-08-27** — el hero de la ficha es muy apaisado (1200×380): una foto 1:1
  la limita siempre el alto. Con `maxHeight: 75%` el arma quedaba en 272 px
  teniendo 1200 disponibles. Subido a 96 % en `screens-2.jsx`.
- **2026-09-08** — cajas de munición (`cajas.py`). Tres cosas que costaron y no se
  ven en el código: (1) hornady.com manda gzip sin pedirlo y el HTML llegaba
  binario — `--compressed`; (2) `node -e` escupe UTF-8 y `subprocess(text=True)` lo
  decodifica en cp1252 en Windows: «Águila» reventaba `catalogo()`; (3) el alfa que
  traen los PNG de Águila incluye la nube de polvo del render, así que aquí se
  infiere siempre en vez de confiar en el alfa de fábrica.
- **2026-09-22 — la silueta pasaba por foto del arma.** Desde el 8-sep `data.js` no
  deja `img` vacío: al cargar asigna `imagenes/silueta-<tipo>.webp` a cada arma sin
  foto. `fotos.py` lee el catálogo con node, así que recibía la silueta y la trataba
  como foto porque solo preguntaba `startswith("imagenes/")`. Y **las ocho siluetas
  miden exactamente 900 px de lado mayor**, o sea que `MIN_LADO` no las paraba
  (`900 < 900` es False). Tres fallos silenciosos a la vez: `mejor_origen()` la
  aceptaba como origen y habría recortado la silueta; `aplicar()` tomaba la rama de
  sustitución y **`shutil.copy2` habría pisado el placeholder compartido de las 22
  pistolas sin foto**; y `verificar()` las contaba como «con alfa» (la silueta tiene
  alfa), diciendo «180 con alfa» y tapando 123 huecos. Ahora hay un predicado único,
  `sin_foto_propia()`, en los tres sitios, y `autocheck` lo fija con asserts. Si
  añades un cuarto sitio que mire rutas de imagen, úsalo; es el mismo criterio que
  `armaSinFoto` (ui.jsx) y `fixArmaImg` (store.js).
- **2026-09-22 — un 200 no prueba nada, y el tamaño del HTML tampoco.** Sondeando
  19 dominios de fabricante salieron dos trampas distintas, las dos con código 200:
  (1) **Beretta** sirve su portada normal pero una página de *producto* devuelve
  200 con **954 bytes** de pantalla de Incapsula y cero imágenes; (2) **CZ**
  (`czub.cz`, `cz-usa.com` y `czfirearms.com` son el MISMO Next.js) devuelve su HTML
  de 374 017 bytes para **cualquier** ruta, incluida `/robots.txt` y cualquier URL de
  imagen inventada — un `curl -o foto.jpg` deja un HTML con extensión `.jpg`.
  **La única prueba de que una fuente sirve es que los bytes se abran como imagen.**
  `traer.py listar` ya lo hace —mide cada candidata con Pillow— así que *es* el juez
  de accesibilidad de una marca: si dice «ninguna descargable», esa marca va por
  Chrome o por otra fuente. Un grep sobre el HTML miente.
- **2026-09-22 — «no publica foto» y «no publica foto grande» son cosas distintas.**
  CZ, la marca con más huecos del catálogo, publica todo a **750×750**: derivados
  Strapi `medium_1080_nahled_*.jpg`, y el original y los demás derivados dan 404 (XML
  de bucket, o sea 404 de verdad). Por debajo de los 900 de `MIN_LADO`, así que para
  esa marca **el fabricante no es una vía** y hay que ir a Commons o a distribuidor.
  Comprobar la resolución *en la receta de la marca* cuesta una medición; no hacerlo
  cuesta treinta búsquedas inútiles.
- **2026-09-22 — Wikimedia Commons, por API, da tamaño y licencia de una vez.**
  `commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=<modelo>`
  `&gsrnamespace=6&gsrlimit=5&prop=imageinfo&iiprop=url|size|extmetadata&format=json`
  devuelve px y `LicenseShortName` por resultado, así que la decisión de licencia se
  toma antes de bajar nada. Hay material bueno (CZ 457 Lux 3980×1417 **CC0**, CZ
  Scorpion EVO 3 A1 3573×1754 CC0). **Pero la búsqueda devuelve basura con
  facilidad**: «CZ 600 rifle» trajo informes militares del cuerpo de ingenieros.
  Siempre hay que mirar la foto. Y si entra material CC BY o CC BY-SA, hay que darle
  crédito: `LICENCIA-CONTENIDO.md` §4 solo contempla fabricantes y Pexels.
- **2026-09-22 — `dcamRef` es el dato que confirma la variante.** Trae la referencia
  de fábrica con el acabado: «PISTOLA CAL .380 TAURUS TH380 **PAVON**», «MODELO 19X,
  **COLOR COYOTE**». `catalogo()` ya lo devuelve. Es lo único que distingue la foto
  correcta de la de otra variante del mismo modelo, que es un fallo que ninguna
  métrica ve y que en la ficha es un error de dato.
- **2026-09-26 — las altas nunca se escribían.** El refactor `0729c06` dejó cada `mk()`
  en una sola línea y `_poner_img()` buscaba `"",` en su propia línea: todas las altas
  salían «no encuentro el hueco». La tanda del 25-sep dejó ~78 WebP en `public/imagenes/`
  sin que ninguna ficha los usara (seguían en silueta). Ya acepta los dos formatos. Tras
  `aplicar`, verifica siempre que ninguna del lote siga con `silueta-`. Además, lo que
  hay en `fotos-fuente/<id>.*` gana sobre el WebP servido aunque sea más chico (es una
  elección), y `preparar --min-lado N` deja pasar fotos elegidas a mano bajo 900 px.
- **2026-11-01 — primera corrida de `buscar-fotos-armas`** (altas 264-275): 11/11 con foto,
  9 de reserva, 21 min. Dos fallos del propio workflow, ya corregidos: (1) el reintento bajaba
  con los mismos nombres `<id>_<n>` y **pisaba** los archivos de la primera vuelta, así que el
  revisor juzgó fotos que no eran las de la URL (#264, #267) — ahora el reintento usa `_r<n>`;
  (2) el revisor tumbaba fotos buenas que solo perdían contra otra mejor (otro lado, otra
  toma), contra la decisión de la galería — ahora hay `reserva`. El aviso «apunta a la
  izquierda» de `fotos.py` dio falso positivo en un AR con guardamanos largo (#267, cañón a la
  derecha). «Squad» en Mendoza es el acabado camuflado (Saulo, 1-nov).
- **Pendiente**: censo de las 61 pistolas con el estándar lateral derecha, y
  adquisición para las que no cumplan. BiRefNet infiere a 1024², así que los
  panorámicos de rifle (1920×500) habrá que recortarlos antes de inferir.
