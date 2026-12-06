// Armado en México — Copyright (C) 2026 Saulo Flores León
// SPDX-License-Identifier: AGPL-3.0-or-later
// Software libre bajo AGPL-3.0. Sujeto además a los términos adicionales
// (§7 c, e) de TERMINOS-ADICIONALES.md, en la raíz del repositorio.

// Que un .jsx COMPILE no prueba que RENDERICE. Un `corpus.tramites.find(...)` que
// devuelve undefined compila igual y revienta al pintar; una prop mal escrita compila y
// sale en blanco. Este arnés transpila las pantallas, las ejecuta con un React de mentira
// que solo recoge el árbol, y comprueba contra los DATOS REALES que sale lo que debe.
//
// No sustituye a mirar la pantalla en el navegador —eso es la revisión final con Saulo—,
// pero caza lo que ahí se vería como una página en blanco sin explicación.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { transformSync } from '@babel/core';

const raiz = (p) => fileURLToPath(new URL('../' + p, import.meta.url));

// Un React mínimo: createElement devuelve el nodo tal cual, y useState devuelve el valor
// inicial con un setter que no hace nada. Basta para el primer pintado, que es donde
// aparecen los errores de datos.
function reactDeMentira() {
  return {
    createElement: (tipo, props, ...hijos) => ({ tipo, props: props || {}, hijos: hijos.flat(Infinity) }),
    Fragment: 'Fragment',
    useState: (inicial) => [inicial, () => {}],
    useEffect: () => {},
    useRef: (v) => ({ current: v }),
    useMemo: (f) => f(),
    useCallback: (f) => f,
    // memo y useDeferredValue: la rejilla del catálogo (fase 4.3 de velocidad).
    memo: (c) => c,
    useDeferredValue: (v) => v,
  };
}

// Aplana el árbol a texto, para poder buscar en él.
function texto(nodo) {
  if (nodo == null || nodo === false || nodo === true) return '';
  if (typeof nodo === 'string' || typeof nodo === 'number') return String(nodo);
  if (Array.isArray(nodo)) return nodo.map(texto).join(' ');
  if (typeof nodo.tipo === 'function') return texto(nodo.tipo(nodo.props));  // baja a la primitiva
  return nodo.hijos ? nodo.hijos.map(texto).join(' ') : '';
}

// Cuenta cuántas veces aparece un tipo de elemento en el árbol, bajando por los hijos.
function contar(nodo, tipo, n) {
  n = n || { v: 0 };
  if (!nodo || typeof nodo !== 'object') return n.v;
  if (Array.isArray(nodo)) { nodo.forEach((x) => contar(x, tipo, n)); return n.v; }
  if (nodo.tipo === tipo) n.v++;
  if (typeof nodo.tipo === 'function') contar(nodo.tipo(nodo.props), tipo, n);
  (nodo.hijos || []).forEach((x) => contar(x, tipo, n));
  return n.v;
}

// Monta el mundo: los datos reales, las librerías reales, las primitivas reales y las
// pantallas, todo en un contexto con el React de mentira.
function montar() {
  const win = {};
  const ctx = vm.createContext({ window: win, console, React: reactDeMentira(), Date });
  ctx.window = win;
  ctx.React = ctx.React;
  for (const f of ['src/data/data-legal.js', 'src/data/data-entrevista.js',
                   'src/lib/legal.js', 'src/lib/entrevista.js']) {
    vm.runInContext(readFileSync(raiz(f), 'utf8'), ctx, { filename: f });
  }
  for (const f of ['src/screens/screens-legalidad.jsx', 'src/screens/screens-entrevista.jsx']) {
    let fuente;
    try { fuente = readFileSync(raiz(f), 'utf8'); } catch (e) { continue; }  // aún no escrita
    const js = transformSync(fuente, { presets: [['@babel/preset-react', { runtime: 'classic' }]], filename: f }).code;
    vm.runInContext(js, ctx, { filename: f });
  }
  return win;
}

const win = montar();

test('el mundo carga: datos, librerías y pantallas', () => {
  assert.ok(win.AMX_LEGAL, 'falta el corpus');
  assert.ok(win.AMX_ENTREVISTA, 'falta el guion');
  assert.ok(typeof win.amxRequisitosDe === 'function', 'falta amxRequisitosDe');
  assert.ok(typeof win.amxEvaluarEntrevista === 'function', 'falta amxEvaluarEntrevista');
});

test('LegalidadHub pinta sin reventar, con los datos reales', (t) => {
  if (!win.LegalidadHub) return t.skip('pantalla aún no escrita');
  const arbol = win.LegalidadHub({ onNav: () => {} });
  assert.ok(arbol, 'devolvió vacío');
  const t2 = texto(arbol);
  assert.match(t2, /Legalidad/i);
  // Legalidad v2 (22-sep-2026, hilos 1 y 2): la entrevista va arriba, con su botón, y los
  // huecos del corpus NO se publican: son de desarrollo (check-legal.mjs los sigue
  // contando), y la nota interna de un hueco no puede aparecer en pantalla.
  assert.match(t2, /Puedo comprar un arma/, 'no pinta la llamada a la entrevista');
  assert.match(t2, /Empezar la entrevista/, 'no pinta el botón de la entrevista');
  assert.doesNotMatch(t2, /Contesta \d+ preguntas/, 'siete de las preguntas son condicionales: la cifra inflaría el esfuerzo');
  assert.doesNotMatch(t2, /falta por verificar/i, 'el bloque de huecos volvió al hub');
  const huecos = win.amxLegalHuecos(win.AMX_LEGAL);
  assert.ok(huecos.length > 20, 'el corpus debería traer más de 20 huecos, trae ' + huecos.length);
  for (const h of huecos) {
    if (h.nota) assert.ok(!t2.includes(h.nota.slice(0, 40)), 'la nota interna del hueco ' + h.tabla + '/' + h.id + ' sale en pantalla');
  }
  // UNA SOLA PÁGINA (22-sep-2026): todo está dentro del hub, plegado, y nada manda a
  // otra pantalla. Lo que antes vivía en /legalidad/federal, /estatal, /tramites y
  // /documentos tiene que estar aquí. No se buscan los ROTULOS de los folders: un test
  // atado al rótulo vigila el rótulo, no que el contenido esté.
  const C = win.AMX_LEGAL;
  for (const p of C.explicado.ley) assert.ok(t2.includes(p.pregunta), 'falta la pregunta «' + p.pregunta + '»');
  assert.match(t2, /Elige tu estado/, 'lo estatal no está en el hub');
  assert.match(t2, /Para tener un arma en casa haces dos cosas/, 'los trámites no están en el hub');
  assert.match(t2, /Fuentes/, 'las Fuentes del pie no están en el hub');
  // Lenguaje llano (26-sep-2026): nada de fichas de normas ni de «01 · Constitución».
  assert.doesNotMatch(t2, /\b0\d · /, 'volvieron los peldaños numerados');
  assert.doesNotMatch(t2, /resumen y cita/, 'volvieron las fichas de artículos');
  assert.doesNotMatch(t2, /\{\{/, 'una nota al pie salió cruda, sin convertir');
  // Tres folders exactos y trece plegables dentro (6 preguntas + 6 trámites) más el de
  // «Más documentos» en Fuentes; un solo botón, el de la entrevista (el arnés no carga
  // ui.jsx, así que ReportarError no cuenta).
  const conClase = (nodo, clase, n = { v: 0 }) => {
    if (!nodo || typeof nodo !== 'object') return n.v;
    if (Array.isArray(nodo)) { nodo.forEach((x) => conClase(x, clase, n)); return n.v; }
    if (nodo.props && typeof nodo.props.className === 'string' && nodo.props.className.split(' ').includes(clase)) n.v++;
    if (typeof nodo.tipo === 'function') conClase(nodo.tipo(nodo.props), clase, n);
    (nodo.hijos || []).forEach((x) => conClase(x, clase, n));
    return n.v;
  };
  assert.equal(conClase(arbol, 'amx-leg-folder'), 3, 'el cajón lleva exactamente tres folders');
  assert.equal(conClase(arbol, 'amx-leg-plegable'), 13, 'van trece plegables');
  // Cada nota [n] tiene su entrada en Fuentes, y ninguna entrada sobra.
  const refs = win.amxReferencias(C);
  assert.ok(refs.length >= 5, 'la página cita muy pocas fuentes: ' + refs.length);
  assert.equal(conClase(arbol, 'amx-leg-nota') > 0, true, 'no salió ninguna nota al pie');
  assert.equal(contar(arbol, 'button'), 1, 'el único botón del hub es el de la entrevista');
});

test('LegalidadTramites separa PERMISO de COMPRA, que es el error que corrige', (t) => {
  if (!win.LegalidadTramites) return t.skip('pantalla aún no escrita');
  const t2 = texto(win.LegalidadTramites({ onNav: () => {} }));
  const C = win.AMX_LEGAL;
  const permiso = C.tramites.find((x) => x.id === 'permiso-adquisicion');
  const compra = C.tramites.find((x) => x.id === 'compra-dcam');
  assert.ok(t2.includes(permiso.nombre), 'no sale el trámite del permiso');
  assert.ok(t2.includes(compra.nombre), 'no sale el trámite de la compra');
  // Los tres documentos que van en ORIGINAL tienen que verse como tales.
  assert.match(t2, /ORIGINAL/);
  // Y la variante del ejidatario, que es la que más cuesta encontrar en el formato.
  assert.match(t2, /Registro Agrario Nacional/, 'no sale la variante del ejidatario');
  assert.doesNotMatch(t2, /Requisitos SEDENA/, 'el rótulo equivocado no puede volver');
  // Y lo que antes vivía en Permisos: los seis trámites, cada uno con su paso, su
  // importe y la vigencia de la cuota junto a él (hilos 6 y 7).
  for (const tr of C.tramites) assert.ok(t2.includes(tr.nombre), 'falta el trámite ' + tr.id);
  // Posesión no es portación: la entrada llana lo dice antes de los seis trámites.
  assert.match(t2, /Todo lo demás \(licencia para llevarla contigo/);
  assert.match(t2, /Cuota vigente 2026/, 'la vigencia de la cuota no sale junto al importe');
  assert.match(t2, /\$15,804\.77/, 'el importe va con separador de miles');
  assert.doesNotMatch(t2, /Paso \d+ de \d+/, 'el orden del corpus no es una cronología: nada de «Paso N de M»');
  // Un extranjero tiene que ver el documento de residencia, y saber que es solo para él.
  assert.match(t2, /Solo si: Persona extranjera/);
  // Ningún hueco interno llega a la pantalla: ni requisitos ni variantes en revisión (hilo 2).
  for (const r of C.requisitos) {
    if (r.revisar) assert.ok(!t2.includes(r.nombre), 'el requisito en revisión «' + r.id + '» sale en pantalla');
    for (const v of r.variantes || []) {
      if (v.revisar && v.documento) assert.ok(!t2.includes(v.documento), 'la variante en revisión «' + r.id + '/' + v.escenario + '» sale en pantalla');
    }
  }
});

// Bots y personas ven el mismo checklist: el prerender usa la misma lista que la pantalla.
test('el checklist de cada trámite cuenta lo mismo en pantalla y en el prerender', () => {
  const t2 = texto(win.LegalidadTramites({ onNav: () => {} }));
  const html = renderLegalHtml(win.AMX_LEGAL, 'tramites', helpers);
  const cuenta = (s) => [...s.matchAll(/(\d+) requisitos · checklist/g)].map((m) => Number(m[1]));
  assert.ok(cuenta(t2).length === win.AMX_LEGAL.tramites.length, 'falta el sumario de algún trámite en pantalla');
  assert.deepEqual(cuenta(t2), cuenta(html));
});

// En ventanilla (5-dic-2026): cada práctica sale en la ficha de su trámite, en pantalla y
// en el prerender, con las dos caras y con quien la reportó; nunca un video incrustado.
test('lo que piden en ventanilla sale en su trámite, en pantalla y en el prerender', () => {
  const C = win.AMX_LEGAL;
  const vigentes = (C.practica || []).filter((p) => p.estado === 'vigente' && !p.revisar);
  assert.ok(vigentes.length >= 1, 'el corpus no trae ninguna práctica');
  const t2 = texto(win.LegalidadTramites({ onNav: () => {} })).replace(/\s+/g, ' ');
  const html = renderLegalHtml(C, 'tramites', helpers);
  for (const p of vigentes) {
    for (const s of [t2, html]) {
      assert.ok(s.includes(p.titulo), 'falta «' + p.titulo + '»');
      assert.ok(s.includes(p.piden.slice(0, 80)), 'falta lo que piden en «' + p.id + '»');
      assert.ok(s.includes('Lo que dice la norma'), 'falta la cara de la norma');
      for (const id of p.testimonios) assert.ok(s.includes(C.testimonios[id].autor), 'falta quien reportó «' + p.id + '»');
    }
  }
  assert.doesNotMatch(t2, /\{\{/, 'una nota al pie salió cruda');
  assert.doesNotMatch(html, /<(iframe|video|embed)\b/, 'se incrustó un video: se enlaza, no se incrusta');
  for (const id of Object.keys(C.testimonios || {})) assert.ok(html.includes(C.testimonios[id].url), 'falta el enlace a la publicación original');
});

test('Lo que permite la ley responde cada pregunta en llano, sin publicar huecos', (t) => {
  if (!win.LegalidadFederal) return t.skip('pantalla aún no escrita');
  const t2 = texto(win.LegalidadFederal({ onNav: () => {} }));
  const C = win.AMX_LEGAL;
  assert.ok(C.explicado.ley.length === 6, 'son seis preguntas');
  for (const p of C.explicado.ley) {
    const plano = win.amxPartirCitas(p.texto)[0].texto;
    assert.ok(t2.replace(/\s+/g, ' ').includes(plano.slice(0, 60)), 'no se pinta la respuesta a «' + p.pregunta + '»');
  }
  // Una norma en revisión no publica su resumen ni su nota de vigencia.
  for (const n of C.normas.filter((x) => x.revisar)) {
    if (n.resumen) assert.ok(!t2.includes(n.resumen.slice(0, 40)), 'la norma en revisión «' + n.id + '» publica su resumen');
    if (n.notaVigencia) assert.ok(!t2.includes(n.notaVigencia.slice(0, 40)), 'la norma en revisión «' + n.id + '» publica su nota de vigencia');
  }
  const simpl = C.normas.find((n) => n.id === 'acuerdo-simplificacion');
  if (simpl && simpl.revisar) assert.ok(!t2.includes(simpl.titulo), 'el Acuerdo de simplificación no debe publicarse sin texto');
});

// Cada {{id}} de los textos llanos apunta a una fuente que existe, con enlace, y que no
// está en revisión: una nota que no lleva a ningún lado es una afirmación sin fuente.
test('cada nota al pie de los textos llanos lleva a una fuente publicable', () => {
  const C = win.AMX_LEGAL;
  const textos = C.explicado.ley.map((p) => p.texto).concat([C.explicado.estado, C.explicado.tramites]);
  for (const tx of textos) {
    const ids = win.amxPartirCitas(tx).filter((x) => x.fuente).map((x) => x.fuente);
    assert.ok(ids.length > 0, 'un texto llano sin ninguna fuente: ' + tx.slice(0, 50));
    for (const id of ids) {
      const f = C.fuentes[id];
      assert.ok(f, 'la nota {{' + id + '}} no existe en fuentes');
      assert.ok(f.url, 'la fuente ' + id + ' no tiene enlace');
      assert.ok(!f.revisar, 'la fuente ' + id + ' está en revisión');
    }
  }
});

// La pantalla y el prerender numeran igual: la nota [n] de un bot es la misma que ve
// una persona, y cada una tiene su entrada en la lista.
test('las notas y las Fuentes numeran igual en pantalla y en el prerender', () => {
  const refs = win.amxReferencias(win.AMX_LEGAL);
  for (const seccion of ['federal', 'estatal', 'tramites', 'documentos']) {
    const html = renderLegalHtml(win.AMX_LEGAL, seccion, helpers);
    assert.equal((html.match(/<li id="fuente-\d+"/g) || []).length, refs.length, seccion + ': la lista de Fuentes no trae todas las citadas');
    for (const m of html.matchAll(/href="#fuente-(\d+)"/g)) {
      assert.ok(Number(m[1]) >= 1 && Number(m[1]) <= refs.length, seccion + ': nota [' + m[1] + '] sin entrada');
    }
    assert.doesNotMatch(html, /\{\{/, seccion + ': una nota salió cruda');
  }
});

test('LegalidadEstatal deja en el selector a las entidades sin portal, en gris y avisando', (t) => {
  if (!win.LegalidadEstatal) return t.skip('pantalla aún no escrita');
  const arbol = win.LegalidadEstatal({ onNav: () => {} });
  const t2 = texto(arbol);
  const C = win.AMX_LEGAL;
  const sinPortal = C.entidades.filter((e) => e.antecedentes && e.antecedentes.revisar);
  assert.ok(sinPortal.length > 0, 'el corpus debería traer entidades sin portal');
  for (const e of sinPortal) assert.ok(t2.includes(e.nombre + ' · portal sin verificar'), e.nombre + ' no avisa en el selector');
  assert.equal(contar(arbol, 'option'), C.entidades.length + 1, 'todas las entidades siguen en el selector');
});

test('la entrevista arranca por la primera pregunta y no por otra', (t) => {
  if (!win.EntrevistaScreen) return t.skip('pantalla aún no escrita');
  const arbol = win.EntrevistaScreen({ onNav: () => {} });
  const t2 = texto(arbol);
  const primera = win.AMX_ENTREVISTA.preguntas[0];
  assert.ok(t2.includes(primera.texto), 'no arranca por «' + primera.texto + '»');
  // Radios nativos, no botones con rol: es lo que da flechas de teclado gratis.
  assert.ok(contar(arbol, 'fieldset') >= 1, 'la pregunta no va en un <fieldset>');
  assert.ok(contar(arbol, 'legend') >= 1, 'el <fieldset> no lleva <legend>');
});

test('en el teléfono la entrevista de la portada cabe en pantalla', () => {
  const portada = readFileSync(raiz('src/screens/screens-1.jsx'), 'utf8');
  const estilos = readFileSync(raiz('src/styles/estilo.css'), 'utf8');
  assert.doesNotMatch(portada, /Basado en el formato DEFENSA-02-040/i,
    'la portada no debe repetir el aviso del formato: ya está en Legalidad');
  // El título se retira SOLO con la entrevista empezada. En la primera pregunta
  // es el único contexto que tiene quien llega; a partir de la segunda estorba y
  // empuja la mesa con los documentos fuera de la pantalla.
  assert.match(estilos,
    /\.amx-hent:has\(\.amx-ent-cuerpo:not\(\.amx-ent-cuerpo--compacto\)\) \.amx-hent-tit \{[^}]*clip:/,
    'falta la regla que retira el título una vez empezada la entrevista');
  assert.doesNotMatch(estilos,
    /\.amx-hent:has\(\.amx-ent-cuerpo--compacto\) \.amx-hent-tit \{[^}]*clip:/,
    'el título no debe esconderse en la primera pregunta: ahí es el único contexto');
  // En 390 px los tres renglones reservados del enunciado dejaban 70 px de hueco
  // sobre cada pregunta corta. En tableta y escritorio la reserva se queda.
  assert.match(estilos, /\.amx-v2 \.amx-ent-pregunta legend \{\s*min-height: 0;/,
    'en móvil el enunciado no debe reservar los tres renglones');
});

test('toda la entrevista se sirve sobre la hoja de formato, no en tarjetas', () => {
  const cuerpo = readFileSync(raiz('src/screens/screens-entrevista.jsx'), 'utf8');
  const estilos = readFileSync(raiz('src/styles/estilo.css'), 'utf8');
  // La MISMA hoja que la FAQ y la clasificación, con su membrete: era la única
  // superficie del sitio sin metáfora física. Vale para todas las preguntas,
  // no solo para la primera de la portada.
  assert.match(cuerpo, /className="amx-ent-folder amx-oficio"/,
    'la pregunta debe ir sobre la hoja de oficio');
  assert.match(cuerpo, /amx-oficio-membrete[\s\S]{0,400}DEFENSA-02-040/,
    'falta el membrete del formato');
  assert.match(cuerpo, /className="amx-ent-folio"/, 'falta el folio del renglón');
  // Cada respuesta es un renglón que se marca: casilla, etiqueta y su raya.
  // Sin fondo, sin sombra y sin flecha, que era lo que las hacía botones.
  const base = estilos.match(/\.amx-v2 button\.amx-ent-opcion \{[^}]*\}/);
  assert.ok(base, 'no encuentro la regla base de la respuesta');
  assert.match(base[0], /background: transparent/, 'la respuesta no puede llevar fondo');
  assert.match(base[0], /box-shadow: none/, 'la respuesta no puede llevar sombra');
  assert.match(base[0], /border-bottom: 1px solid/, 'a cada renglón le falta su raya');
  assert.match(estilos, /button\.amx-ent-opcion::before \{[^}]*border: 1\.5px/,
    'las respuestas deben llevar su casilla');
  assert.match(estilos, /button\.amx-ent-opcion::after \{\s*content: none;/,
    'la flecha de botón sobra en una casilla');
});

test('la mesa va arriba de las preguntas y los documentos suben hacia ella', () => {
  const cuerpo = readFileSync(raiz('src/screens/screens-entrevista.jsx'), 'utf8');
  const estilos = readFileSync(raiz('src/styles/estilo.css'), 'utf8');
  // El escritorio se pinta ANTES que la tarjeta: es lo que impide que una
  // pregunta con cuatro respuestas largas lo empuje fuera de la pantalla.
  const escritorio = cuerpo.indexOf('window.EscritorioPapeles');
  const tarjeta = cuerpo.indexOf('className="amx-ent-mesa"');
  assert.ok(escritorio !== -1 && tarjeta !== -1, 'no encuentro el escritorio o la tarjeta');
  assert.ok(escritorio < tarjeta,
    'el escritorio debe ir antes que la tarjeta, también en el orden del DOM');
  // Con la mesa arriba, el documento entra desde ABAJO: parece salir de la
  // respuesta que se acaba de tocar. Una sola dirección en todas las pantallas.
  assert.match(estilos,
    /@keyframes amx-ent-papel-entra \{\s*from \{[^}]*var\(--amx-plaza-y\) \+ 210%\)/,
    'el papel debe entrar desde abajo');
  assert.doesNotMatch(estilos, /amx-ent-papel-entra-escritorio/,
    'sobra el override de escritorio: la dirección es la misma en toda pantalla');
  // Con la mesa encima, contestar la primera pregunta empuja todo hacia abajo:
  // el único empujón de scroll de la entrevista, y solo en la portada.
  assert.match(cuerpo, /contestadas !== 1[\s\S]{0,220}scrollIntoView/,
    'falta el scroll de la primera respuesta, o no está acotado a ella');
  assert.match(cuerpo, /prefers-reduced-motion[\s\S]{0,200}scrollIntoView/,
    'el scroll debe ser instantáneo para quien pide menos movimiento');
});

test('ninguna pantalla promete que el permiso se vaya a otorgar', (t) => {
  const fuentes = ['src/screens/screens-legalidad.jsx', 'src/screens/screens-entrevista.jsx'];
  let miradas = 0;
  for (const f of fuentes) {
    let s;
    try { s = readFileSync(raiz(f), 'utf8'); } catch (e) { continue; }
    miradas++;
    assert.doesNotMatch(s, /s[íi],? (s[íi] )?puedes (comprar|adquirir)/i, f);
    assert.doesNotMatch(s, /(est[áa]s|ser[áa]s|has sido) autorizad/i, f);
    assert.doesNotMatch(s, /podr[áa]s (comprar|adquirir)/i, f);
    // Dentro de un papel no entran las variables de tema: en oscuro serían tinta clara
    // sobre papel claro.
    assert.doesNotMatch(s, /\bPALETTE\b|\bCLARO\b/, f + ' usa tokens de tema sobre papel');
  }
  if (!miradas) t.skip('ninguna pantalla escrita todavía');
});

// El <dt> de las variantes salió una vez con `v.scenario` en vez de `v.escenario`: la
// lista de definiciones se pintaba con los términos EN BLANCO, y compilaba igual. Esta
// prueba fija que el rótulo de cada variante y su autoridad emisora aparecen de verdad.
test('cada variante muestra su escenario y quién expide el documento', (t) => {
  if (!win.LegalidadTramites) return t.skip('pantalla aún no escrita');
  const t2 = texto(win.LegalidadTramites({ onNav: () => {} }));
  for (const e of ['asalariado', 'independiente', 'pensionado', 'ejidatario']) {
    assert.ok(t2.includes(e), 'no sale el rótulo de la variante «' + e + '»');
  }
  assert.match(t2, /Comisariado Ejidal/, 'no dice quién expide el certificado del campo');
  assert.match(t2, /contador público/i, 'no sale la variante del trabajador independiente');
});

// ── El prerender: lo que ven los buscadores y quien no ejecuta JavaScript ───
// Antes de esto, /legalidad se servía como dos líneas de HTML: un bot no veía ni un
// requisito. Estas pruebas no miran el archivo construido —eso obligaría a correr el
// build— sino el renderizador, que es donde está la lógica.
import { renderLegalHtml } from './prerender-legal.mjs';

const helpers = {
  amxLegalFuente: win.amxLegalFuente, amxLegalHuecos: win.amxLegalHuecos,
  amxRequisitosDe: win.amxRequisitosDe, amxLegalFecha: win.amxLegalFecha,
  amxPartirCitas: win.amxPartirCitas, amxReferencias: win.amxReferencias, amxVigenciaCuota: win.amxVigenciaCuota,
  amxImporte: win.amxImporte, amxRotuloEscenarios: win.amxRotuloEscenarios,
  amxPracticaDe: win.amxPracticaDe, amxTestimonioCita: win.amxTestimonioCita, amxConAviso: win.amxConAviso,
};

test('el prerender sirve contenido de verdad, no un esqueleto', () => {
  // El hub es corto a propósito desde que los huecos dejaron de publicarse (22-sep-2026):
  // intro, aviso, la entrevista y las cuatro carpetas con su descripción.
  const minimo = { hub: 2000, tramites: 4000, federal: 4000 };
  for (const seccion of ['hub', 'tramites', 'federal']) {
    const html = renderLegalHtml(win.AMX_LEGAL, seccion, helpers);
    assert.ok(html.length > minimo[seccion], seccion + ': solo ' + html.length + ' caracteres, es un esqueleto');
    assert.equal((html.match(/<h1/g) || []).length, 1, seccion + ': debe haber exactamente un <h1>');
    // Es HTML para bots y para quien no tiene JavaScript: nada operativo.
    for (const tag of ['<form', '<input', '<select', '<button']) {
      assert.ok(!html.includes(tag), seccion + ': no puede llevar ' + tag);
    }
  }
});

test('el prerender de Trámites trae los seis trámites, su checklist y cita sus fuentes', () => {
  const html = renderLegalHtml(win.AMX_LEGAL, 'tramites', helpers);
  const C = win.AMX_LEGAL;
  for (const t of C.tramites) {
    assert.ok(html.includes(t.nombre.slice(0, 40).replace(/&/g, '&amp;')), 'falta el trámite ' + t.id);
  }
  assert.match(html, /<details class="amx-leg-plegable" open>/, 'la checklist del primer trámite viene abierta');
  assert.match(html, /Cuota vigente 2026/, 'la vigencia de la cuota no llega al HTML');
  assert.match(html, /Solo si: Persona extranjera/, 'el requisito solo para extranjeros no dice a quién aplica');
  assert.match(html, /Registro Agrario Nacional/, 'falta la variante del ejidatario');
  assert.match(html, /rel="noopener noreferrer"/, 'los enlaces externos van con rel noopener');
  assert.match(html, /se abre en una pestaña nueva/, 'los enlaces externos lo dicen al lector de pantalla');
});

test('el prerender no publica ningún hueco: ni como afirmación ni como lista', () => {
  const C = win.AMX_LEGAL;
  const huecos = win.amxLegalHuecos(C);
  assert.ok(huecos.length > 20);
  for (const seccion of ['hub', 'tramites', 'federal', 'estatal']) {
    const html = renderLegalHtml(win.AMX_LEGAL, seccion, helpers);
    // Un trámite marcado `revisar` no puede salir como si estuviera verificado…
    for (const t of C.tramites.filter((x) => x.revisar)) {
      assert.ok(!html.includes(t.nombre), seccion + ': el trámite "' + t.id + '" está marcado como hueco y sale afirmado');
    }
    // …y su nota interna tampoco: desde el 22-sep-2026 los huecos son de desarrollo
    // (check-legal.mjs y docs/fuentes/legalidad.md), no del público (hilo 2).
    assert.doesNotMatch(html, /falta por verificar/i, seccion + ': volvió el bloque de huecos');
    // La regla de traumáticas de un estado en revisión tampoco se afirma (CDMX, Morelos).
    for (const e of C.entidades.filter((x) => x.traumaticas && x.traumaticas.revisar)) {
      assert.ok(!html.includes(e.traumaticas.texto.slice(0, 40).replace(/&/g, '&amp;')), seccion + ': traumáticas de ' + e.id + ' está en revisión y sale afirmado');
    }
    for (const h of huecos) {
      if (h.nota) assert.ok(!html.includes(h.nota.slice(0, 40).replace(/&/g, '&amp;')),
        seccion + ': la nota interna del hueco ' + h.tabla + '/' + h.id + ' llega al HTML');
    }
  }
});

// Cada sección del cajón tiene su ruta profunda (/legalidad/<id>), que sigue indexada y
// enlazada y abre el hub con ese folder desplegado. Una sección sin ruta en el router se
// quedaría sin página estática; una ruta sin sección abriría el hub cerrado.
test('cada sección del cajón tiene su ruta profunda en el router', () => {
  const app = readFileSync(raiz('src/app.jsx'), 'utf8');
  const src = readFileSync(raiz('src/screens/screens-legalidad.jsx'), 'utf8');
  const bloque = src.match(/const LEGALIDAD_SECCIONES = \[[\s\S]*?\n\];/);
  assert.ok(bloque, 'no encuentro LEGALIDAD_SECCIONES');
  const ids = [...bloque[0].matchAll(/\bid:\s*'([^']+)'/g)].map((m) => m[1]);
  assert.deepEqual(ids, ['federal', 'estatal', 'tramites']);
  const mapa = app.match(/const SCREEN_TO_PATH = \{[\s\S]*?\n\};/)[0];
  // /legalidad/documentos ya no es folder: lleva a las Fuentes del pie.
  for (const id of ids.concat('documentos')) {
    assert.match(mapa, new RegExp("'legal-" + id + "':\\s*'legalidad/" + id + "'"), 'legal-' + id + ' no tiene ruta en SCREEN_TO_PATH');
    assert.match(app, new RegExp("screen === 'legal-" + id + "'"), 'legal-' + id + ' no se monta en el router');
    assert.match(src, new RegExp('seccion="' + id + '"'), 'la ruta profunda de ' + id + ' no abre su folder');
  }
});

// La descripción de «Estatal» decía «normativa estatal aplicable a la posesión y uso de
// armas». Es falso: las armas son competencia federal y el propio corpus lo dice en
// `noHayEstatal`. Un texto de relleno plausible que contradice al corpus es exactamente
// lo que §6b prohíbe, y en una sección legal es lo más caro que puede pasar.
test('ninguna carpeta afirma que existe normativa estatal de armas', () => {
  const src = readFileSync(raiz('src/screens/screens-legalidad.jsx'), 'utf8');
  const descs = [...src.matchAll(/desc:\s*'([^']+)'/g)].map((m) => m[1]).join(' ');
  assert.doesNotMatch(descs, /normativa estatal/i,
    'una carpeta afirma que hay normativa estatal de armas; el corpus dice lo contrario');
  assert.ok(win.AMX_LEGAL.noHayEstatal && win.AMX_LEGAL.noHayEstatal.length > 80,
    'el corpus tiene que explicar por qué no hay normativa estatal');
});

// Dos fallos que solo se ven mirando la pantalla, no leyendo el codigo:
//   1. `AMX_LEGAL.requisitos` es un ARRAY. Indexarlo con una cadena da undefined, y la
//      carpeta enseniaba los ids crudos —«pa-curp»— en vez de los nombres. Compilaba.
//   2. El titulo se sacaba del dictamen, que no lo tiene, asi que la cinta Dymo decia
//      «Entrevista» en vez de la pregunta que da nombre a la pantalla.
test('la entrevista enseña NOMBRES de documento, no ids, y su título de verdad', (t) => {
  if (!win.EntrevistaScreen) return t.skip('pantalla aún no escrita');
  const t2 = texto(win.EntrevistaScreen({ onNav: () => {} }));
  assert.ok(t2.includes(win.AMX_ENTREVISTA.titulo), 'la cinta no lleva el título del guion');
  // Los documentos que le tocan a todo el mundo salen desde la primera pregunta.
  const C = win.AMX_LEGAL;
  for (const id of win.AMX_ENTREVISTA.siempre) {
    const req = C.requisitos.find((r) => r.id === id);
    assert.ok(req, 'el guion cita un documento que el corpus no tiene: ' + id);
    assert.ok(t2.includes(req.nombre), 'la carpeta no muestra el nombre de «' + id + '»');
    assert.ok(!t2.includes(id), 'la carpeta enseña el id crudo «' + id + '» en vez del nombre');
  }
});

test('ninguna lista memorizada depende del setter de un estado (el setter nunca cambia y la lista se congela)', () => {
  // 27-sep-2026: la portada memorizaba sus cuatro listas con [forceRender] —el setter— y
  // un visitante nuevo veía los datos del primer pintado, no los de D1.
  const dir = raiz('src/screens/');
  for (const f of readdirSync(dir).filter((n) => n.endsWith('.jsx'))) {
    const src = readFileSync(dir + f, 'utf8');
    for (const [, setter] of src.matchAll(/const \[\w*, (\w+)\] = (?:React\.)?use\w*\(/g)) {
      const enDependencias = new RegExp('\\[[^\\]\\[]*\\b' + setter + '\\b[^\\]\\[]*\\]\\);');
      assert.ok(!enDependencias.test(src), f + ': una lista de dependencias usa el setter «' + setter + '»');
    }
  }
});

test('los nueve Favoritos de Armas M&S existen en el catálogo (si un id cambia, la fila se encoge sin avisar)', () => {
  const src = readFileSync(raiz('src/screens/screens-1.jsx'), 'utf8');
  const ids = JSON.parse(src.match(/const FAVORITOS_MS = (\[[^\]]*\])/)[1]);
  const ctx = {}; ctx.window = ctx; vm.createContext(ctx);
  vm.runInContext(readFileSync(raiz('src/data/data.js'), 'utf8'), ctx);
  assert.equal(ids.length, 9, 'son nueve favoritos');
  assert.deepEqual(
    ids.slice().sort((a, b) => a - b),
    [3, 8, 9, 11, 12, 133, 143, 151, 218],
    'conserva los seis anteriores y añade Taurus PT59, CZ P-07 y Benelli MR1',
  );
  for (const id of ids) assert.ok(ctx.DB.some((a) => a.id === id), 'no existe en data.js el arma ' + id);
});

test('la portada enseña las 4 reglas de seguridad arriba y el cuestionario baja a donde estaba «Las más nuevas» (Saulo, 29-oct-2026)', () => {
  const f = 'src/screens/screens-1.jsx';
  const fuente = readFileSync(raiz(f), 'utf8');
  const js = transformSync(fuente, { presets: [['@babel/preset-react', { runtime: 'classic' }]], filename: f }).code;
  const win = {};
  const ctx = vm.createContext({ window: win, console, React: reactDeMentira() });
  vm.runInContext(js, ctx, { filename: f });
  const reglas = vm.runInContext('REGLAS_SEGURIDAD', ctx);
  assert.equal(reglas.length, 4, 'son cuatro reglas');
  const arbol = win.ReglasSeguridad();
  const t = texto(arbol);
  assert.match(t, /Reglas de seguridad/);
  reglas.forEach((r, i) => {
    assert.ok(t.includes(r.titulo), 'no pinta el título de la regla ' + (i + 1));
    assert.ok(t.includes(r.texto), 'no pinta la descripción de la regla ' + (i + 1));
  });
  assert.doesNotMatch(t, /\b0[1-4]\b/, 'el número de la placa volvió (Saulo lo quitó)');
  assert.equal(contar(arbol, 'ol'), 1, 'las reglas van en una lista numerada');
  assert.equal(contar(arbol, 'li'), 4, 'una placa por regla');
  // Acotado a HomeScreen: las placas van justo tras el buscador, antes de todo lo
  // demás, y el cuestionario baja entre «Las más visitadas» y «Calibres».
  const home = fuente.slice(fuente.indexOf('function HomeScreen('), fuente.indexOf('window.HomeScreen ='));
  const pos = (s) => home.indexOf(s);
  assert.ok(pos('<ReglasSeguridad') > pos('amx-buscador'), 'las reglas no van tras el buscador');
  assert.ok(pos('<ReglasSeguridad') < pos('HomeEntrevistaBloque') && pos('<ReglasSeguridad') < pos('destacadas.map'), 'las reglas no van primero');
  assert.ok(pos('HomeEntrevistaBloque') > pos('title="Las más visitadas"') && pos('HomeEntrevistaBloque') < pos('title="Calibres"'), 'el cuestionario no va entre «Las más visitadas» y «Calibres»');
  assert.ok(!home.includes('Las más nuevas'), '«Las más nuevas» volvió a la portada');
});
