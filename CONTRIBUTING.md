# Cómo contribuir

## Formato preferencial para reportar

Hay dos formularios y los dos se llenan igual, en armado.mx o en GitHub.

**Sin cuenta de GitHub (vía preferida):** pulsa **Repórtalo** al final de cada ficha, de Legalidad o de
las preguntas frecuentes, o **Reportar un fallo** en [armado.mx/soporte](https://armado.mx/soporte). Son los
mismos campos de abajo y, al enviarlo, se publica solo como issue desde la cuenta del proyecto con tu
**firma** (nombre o apodo) y un **folio** (`AMX-…`). Si das tu usuario de GitHub, el issue te menciona.
El correo es opcional y no se publica; los datos del dispositivo, si marcas la casilla, solo los ve el
equipo.

**Con cuenta de GitHub:** abre el formulario directamente en *Issues → New issue*.

Elige el formulario que corresponda:

| Qué quieres reportar | Formulario | Título |
|---|---|---|
| Un dato incorrecto de la enciclopedia (ficha, calibre, Legalidad, FAQ) | **Corregir información de la enciclopedia** (`correccion.yml`) | `[Corrección]: <ficha o sección>` |
| Algo del sitio que no carga, se ve mal o no hace lo que debería | **Reportar un fallo del sitio** (`fallo.yml`) | `[Fallo]: <qué falla, en pocas palabras>` |

Las denuncias de reseñas no van aquí: se hacen en privado desde [armado.mx/soporte](https://armado.mx/soporte).
Ningún reporte debe incluir datos personales, tuyos ni de terceros: el issue es público.

### Correcciones, campo por campo

1. **Página exacta:** la URL donde aparece el dato, no la portada ni «la ficha de la Glock».
2. **Tipo de contenido** y **ficha o sección:** el nombre tal como aparece en el sitio.
3. **Dato actual:** cópialo tal cual lo muestra la página.
4. **Corrección propuesta:** el dato correcto y por qué. Una corrección por issue.
5. **Fuentes:** una por línea, con título y URL, siguiendo la jerarquía de fuentes de abajo.
6. **Relación comercial o institucional:** decláralo aunque sea «Ninguna».

Un buen ejemplo es el [#485](https://github.com/saulo-fl/armado-en-mexico/issues/485):

> - **Página exacta:** https://armado.mx/escopetas/derya-mr-s1
> - **Dato actual:** En capacidad dice que es 4+1 y es una escopeta superpuesta. Su capacidad es de 2 cartuchos.
> - **Corrección propuesta:** Capacidad 2 o 1+1.
> - **Fuentes:** https://deryaarms.com/urun/meriva-sport-mr-s1

Uno que no se puede revisar: «El precio de la pistola está mal», sin página, sin el dato que aparece y sin fuente.

### Fallos, campo por campo

1. **Página donde ocurre:** la URL exacta.
2. **¿Qué pasó?:** lo que viste, con el texto exacto de cualquier mensaje de error.
3. **¿Qué esperabas que pasara?**
4. **Pasos para reproducirlo:** numerados y en orden, desde que entraste a la página.
5. **Frecuencia:** siempre, a veces o solo una vez.
6. **Dispositivo y navegador** (opcional, pero ayuda mucho): por ejemplo «iPhone 13 · Safari» o «Windows · Chrome».
7. **Captura o video** (opcional): un enlace donde se vea el fallo.

### Después de enviarlo

1. Revisa personalmente todos los campos. En armado.mx recibes el folio y el enlace al issue; en GitHub, pulsa **Submit new issue**.
2. Espera la revisión editorial. Abrir el issue no garantiza que el cambio sea aceptado.
3. Crea un pull request solo si el cambio fue confirmado o si el issue lo solicita. El PR es opcional.

## Aportar tus propias fotos de armas

Si tienes un arma del catálogo cuya ficha **no tiene foto** (o la foto no cumple: mira a la izquierda o es
muy chica), puedes aportar la tuya **sin cuenta de GitHub** en [armado.mx/aporta-fotos](https://armado.mx/aporta-fotos).
Ahí está la lista de armas que faltan, filtrable por tipo y marca; también aparece el aviso «¿Tienes esta arma?
Ayúdanos con su foto» en la ficha de cada una.

Cuando tu foto se aprueba y entra al catálogo, sale **con tu crédito**: bajo la foto de la ficha verás
«Foto: *tu firma*», enlazada a tu perfil de `github.com/<usuario>` si lo diste en el formulario, y tu nombre
aparece también en la lista «Fotos de la comunidad» de [armado.mx/aporta-fotos](https://armado.mx/aporta-fotos),
con la licencia CC BY-SA 4.0. Tu correo, si lo dejaste, nunca se publica.

Lo que pedimos de la foto:

1. **De perfil, lado derecho del arma, con el cañón hacia la derecha**, el arma completa y sin cortar por el borde.
2. **Fondo liso y claro** (sábana, cartulina, pared): el fondo lo quitamos nosotros.
3. **Sin personas ni manos**, sin cargador suelto al lado ni otros objetos.
4. **Luz pareja y sin tinte**, de día junto a una ventana; sin flash directo.
5. **Al menos 2000 px de lado mayor**, sin filtros, zoom digital ni marca de agua.
6. **Arma descargada** y **sin el número de serie visible**.
7. Del **modelo y acabado exactos** de la ficha (el acabado viene en la referencia DCAM, p. ej. «PAVÓN»).
8. **La foto es tuya** (la tomaste tú) y aceptas publicarla con licencia **CC BY-SA 4.0**, con tu crédito.

Se pueden mandar hasta 3 fotos por envío, con tu firma (nombre o apodo), tu usuario de GitHub y tu correo si
quieres (el correo es privado). Tu navegador **vuelve a guardar cada foto antes de enviarla**, así que no viaja
su ubicación GPS ni los datos de tu cámara. Al enviar recibes un folio (`AMX-…`); la foto no se ve en el sitio
hasta que una persona la revisa y la aprueba, y si la rechaza, se borra del servidor. Si publicamos una foto tuya,
queda bajo [CC BY-SA 4.0](LICENCIA-CONTENIDO.md) con tu crédito.

Si la foto es de otra persona o de un catálogo, tienda o fabricante, no la mandes: ver *Licencias y derechos*.

## Reglas del proyecto

Sigue `AGENTS.md`, `docs/DESIGN.md`, las pruebas y el build del repositorio. Describe qué cambió y cómo verificaste el resultado.

Para evaluar correcciones usamos esta jerarquía de fuentes:

1. Fuente oficial legal.
2. Inventarios DCAM/OTCA.
3. Fabricante o manual oficial.
4. Fuente editorial contrastable.

Publicaciones sociales, capturas, comentarios y tiendas pueden orientar la investigación, pero no bastan por sí solas.

## Licencias y derechos

El código se distribuye bajo **AGPL-3.0-or-later**. Los textos y la estructura del catálogo se distribuyen bajo **CC BY-SA 4.0**.

No aportes fotografías, logotipos, manuales o documentos de terceros sin derechos compatibles: las únicas fotos que aceptamos son las **tuyas**, por el formulario de [armado.mx/aporta-fotos](https://armado.mx/aporta-fotos) (arriba), con licencia CC BY-SA 4.0. No se requiere CLA.
