// Armado en México — Copyright (C) 2026 Saulo Flores León
// SPDX-License-Identifier: AGPL-3.0-or-later
// Software libre bajo AGPL-3.0. Sujeto además a los términos adicionales
// (§7 c, e) de TERMINOS-ADICIONALES.md, en la raíz del repositorio.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

globalThis.window = globalThis;
vm.runInThisContext(
  readFileSync(
    fileURLToPath(new URL('../src/lib/legal.js', import.meta.url)),
    'utf8'
  )
);

// ── Corpus falso para los tests ──────────────────────────────────────
var corpusFalso = {
  fuentes: {
    lfafe: { titulo: 'LFAFE', emisor: 'SCNJ', url: 'http://test/lfafe', fechaConsulta: '2026-09-19' }
  },
  escenarios: [
    { id: 'asalariado', eje: 'ingresos', label: 'Asalariado' },
    { id: 'independiente', eje: 'ingresos', label: 'Independiente' },
    { id: 'ejidatario', eje: 'ingresos', label: 'Ejidatario' },
    { id: 'hombre', eje: 'persona', label: 'Hombre' }
  ],
  normas: [
    { id: 'n1', revisar: true, nota: 'norma pendiente' },
    { id: 'n2', revisar: false }
  ],
  articulos: [
    { id: 'a1', revisar: true, nota: 'artículo pendiente' }
  ],
  tramites: [
    { id: 'tr1', revisar: false }
  ],
  requisitos: [
    // requisito con variantes — casará con ejidatario
    {
      id: 'r1', tramite: 'tr1', orden: 1, nombre: 'Req Ejidatario',
      variantes: [
        { escenario: 'ejidatario', documento: 'Acta ejidal', autoridadLocal: 'Registro Agrario Nacional' }
      ]
    },
    // requisito con variantes — casará con independiente
    {
      id: 'r2', tramite: 'tr1', orden: 2, nombre: 'Req Independiente',
      variantes: [
        { escenario: 'independiente', documento: 'RFC', autoridadLocal: 'contador público' }
      ]
    },
    // requisito con variantes — NO casará con ningún escenario pasado
    {
      id: 'r3', tramite: 'tr1', orden: 3, nombre: 'Req Nadie',
      variantes: [
        { escenario: 'agricultor', documento: 'algo' }
      ]
    },
    // requisito con escenarios ['*'] — siempre entra
    {
      id: 'r4', tramite: 'tr1', orden: 0, nombre: 'Req Universal',
      escenarios: ['*']
    },
    // requisito con tramite diferente — nunca entra
    {
      id: 'r5', tramite: 'trOtro', orden: 0, nombre: 'Req Otro',
      escenarios: ['*']
    }
  ],
  entidades: [
    { id: 'e1', revisar: false, nombre: 'ENTIDAD 1' },
    { id: 'e2', revisar: true, nota: 'entidad pendiente' }
  ]
};

// ── Tests ────────────────────────────────────────────────────────────

test('amxLegalFecha convierte AAAA-MM-DD → DD-MES-AAAA', function () {
  assert.equal(amxLegalFecha('2026-09-19'), '19-SEP-2026');
});

test('amxLegalFecha devuelve "" para formato inválido', function () {
  assert.equal(amxLegalFecha('cualquier cosa'), '');
});

test('amxLegalPublicado: revisar:true → false, sin revisar → true', function () {
  assert.equal(amxLegalPublicado({ revisar: true }), false);
  assert.equal(amxLegalPublicado({}), true);
});

test('amxLegalHuecos encuentra exactamente los 3 huecos del corpus falso', function () {
  var huecos = amxLegalHuecos(corpusFalso);
  // n1 (normas), a1 (articulos), e2 (entidades)
  assert.equal(huecos.length, 3);
  var ids = huecos.map(function (h) { return h.tabla + '/' + h.id; });
  assert.ok(ids.indexOf('normas/n1') !== -1);
  assert.ok(ids.indexOf('articulos/a1') !== -1);
  assert.ok(ids.indexOf('entidades/e2') !== -1);
});

test('amxRequisitosDe con { ingresos:"ejidatario" } devuelve variante con "Registro Agrario Nacional"', function () {
  var reqs = amxRequisitosDe(corpusFalso, 'tr1', { ingresos: 'ejidatario' });
  assert.equal(reqs.length, 2); // solo r4 (escenarios ['*']) y r1 (variante ejidatario)
  // Verificar que r1 tiene variante con Registro Agrario Nacional
  var r1 = reqs.find(function (r) { return r.id === 'r1' });
  assert.ok(r1, 'r1 debe estar en el resultado');
  assert.ok(r1.variante, 'r1 debe tener variante');
  assert.ok(r1.variante.autoridadLocal.indexOf('Registro Agrario Nacional') !== -1);
});

test('amxRequisitosDe con { ingresos:"independiente" } devuelve variante con "contador público", distinto al punto 5', function () {
  var reqs = amxRequisitosDe(corpusFalso, 'tr1', { ingresos: 'independiente' });
  var r2 = reqs.find(function (r) { return r.id === 'r2' });
  assert.ok(r2, 'r2 debe estar en el resultado');
  assert.ok(r2.variante, 'r2 debe tener variante');
  assert.ok(r2.variante.autoridadLocal.indexOf('contador público') !== -1);
  assert.notEqual(r2.variante.autoridadLocal, 'Registro Agrario Nacional');
});

test('un requisito cuyas variantes no casan NO aparece', function () {
  var reqs = amxRequisitosDe(corpusFalso, 'tr1', { ingresos: 'ejidatario' });
  var r3 = reqs.find(function (r) { return r.id === 'r3' });
  assert.equal(r3, undefined);
});

test('un requisito con escenarios:["*"] aparece siempre', function () {
  var reqs = amxRequisitosDe(corpusFalso, 'tr1', { ingresos: 'ejidatario', persona: 'mujer' });
  var r4 = reqs.find(function (r) { return r.id === 'r4' });
  assert.ok(r4, 'r4 con [*] debe aparecer aunque pases escenarios distintos');
});

test('el resultado sale ordenado por orden ascendente', function () {
  var reqs = amxRequisitosDe(corpusFalso, 'tr1', { ingresos: 'ejidatario' });
  var ordenes = reqs.map(function (r) { return r.orden; });
  for (var i = 1; i < ordenes.length; i++) {
    assert.ok(ordenes[i] >= ordenes[i - 1], 'orden debe ser ascendente');
  }
});

test('amxRequisitosDe devuelve copias: mutar el resultado no cambia el corpus', function () {
  var reqs = amxRequisitosDe(corpusFalso, 'tr1', { ingresos: 'ejidatario' });
  // Mutar el resultado
  reqs[0].nombre = 'MODIFICADO';
  // El corpus original debe estar intacto
  var reqsOriginal = amxRequisitosDe(corpusFalso, 'tr1', { ingresos: 'ejidatario' });
  assert.notEqual(reqsOriginal[0].nombre, 'MODIFICADO');
});

test('amxLegalFuente devuelve la fuente o null', function () {
  var f = amxLegalFuente(corpusFalso, 'lfafe');
  assert.ok(f);
  assert.equal(f.titulo, 'LFAFE');
  assert.equal(amxLegalFuente(corpusFalso, 'inexistente'), null);
});

test('amxLegalEntidad devuelve la entidad o null', function () {
  var e = amxLegalEntidad(corpusFalso, 'e1');
  assert.ok(e);
  assert.equal(e.nombre, 'ENTIDAD 1');
  assert.equal(amxLegalEntidad(corpusFalso, 'noexiste'), null);
});

// Un hueco no siempre es una entrada entera. Si amxLegalHuecos solo mirara el primer
// nivel, el bloque «que falta por verificar» del hub ensenaria 5 huecos donde hay 32, y
// el sitio pareceria mas verificado de lo que esta: justo lo contrario de para lo que
// existe ese bloque. Esta prueba fija que tambien se recorren fuentes, limites,
// variantes y el portal de antecedentes de cada estado.
test('amxLegalHuecos tambien encuentra los huecos anidados', function () {
  var corpus = {
    fuentes: {
      buena: { titulo: 'Con URL' },
      coja: { titulo: 'Sin URL', revisar: true, nota: 'HUECO en la fuente' },
    },
    normas: [],
    articulos: [],
    tramites: [
      { id: 't1', limites: [
        { id: 'l-ok', texto: 'con fundamento' },
        { id: 'l-hueco', texto: 'sin fundamento', revisar: true, nota: 'HUECO en el limite' },
      ] },
    ],
    requisitos: [
      { id: 'r1', tramite: 't1', orden: 1, variantes: [
        { escenario: 'asalariado', documento: 'Carta' },
        { escenario: 'extranjero', documento: 'FM2', revisar: true, nota: 'HUECO en la variante' },
      ] },
    ],
    entidades: [
      { id: 'mx-que', nombre: 'Queretaro', antecedentes: { dependencia: 'Fiscalia', url: 'https://x.gob.mx' } },
      { id: 'mx-jal', nombre: 'Jalisco', antecedentes: { revisar: true, nota: 'HUECO en el portal' } },
    ],
  };
  var h = amxLegalHuecos(corpus);
  var donde = h.map(function (x) { return x.tabla; }).sort();
  assert.deepEqual(donde, [
    'entidades/antecedentes', 'fuentes', 'requisitos/variantes', 'tramites/limites',
  ], 'deben salir los cuatro tipos de hueco anidado');
  assert.ok(h.every(function (x) { return x.nota; }), 'todo hueco lleva su nota');
  var portal = h.find(function (x) { return x.tabla === 'entidades/antecedentes'; });
  assert.equal(portal.id, 'mx-jal');
  var variante = h.find(function (x) { return x.tabla === 'requisitos/variantes'; });
  assert.equal(variante.id, 'r1/extranjero', 'la variante se identifica por requisito y escenario');
});

// Las notas al pie: {{id}} se parte en trozos de texto y de fuente, y la numeración
// sigue el orden en que la página cita cada fuente por primera vez, sin repetir.
test('amxPartirCitas separa el texto de sus notas, en orden', function () {
  assert.deepEqual(amxPartirCitas('Uno {{a}}. Dos {{b}}{{a}}'),
    [{ texto: 'Uno ' }, { fuente: 'a' }, { texto: '. Dos ' }, { fuente: 'b' }, { fuente: 'a' }]);
  assert.deepEqual(amxPartirCitas('sin notas'), [{ texto: 'sin notas' }]);
  assert.deepEqual(amxPartirCitas(undefined), []);
});

test('amxReferencias numera por primera aparición y descarta ids inexistentes', function () {
  var corpus = {
    fuentes: { a: {}, b: {}, c: {} },
    explicado: { ley: [{ texto: 'x {{b}} y {{a}}' }, { texto: '{{b}} {{nada}}' }], estado: '{{c}}', tramites: '' },
    tramites: [], requisitos: [], escenarios: [],
  };
  assert.deepEqual(amxReferencias(corpus), ['b', 'a', 'c']);
});

// En la práctica (5-dic-2026): lo que piden en ventanilla va con su trámite, la norma
// con la que se contrasta suma su fuente a la numeración, y lo que ya pasó a la norma
// deja de avisarse.
test('amxPracticaDe filtra por trámite, sin revisiones ni lo que ya está en la norma', function () {
  var corpus = {
    practica: [
      { id: 'p1', tramite: 't1', estado: 'vigente' },
      { id: 'p2', tramite: 't2', estado: 'vigente' },
      { id: 'p3', tramite: 't1', estado: 'en-la-norma' },
      { id: 'p4', tramite: 't1', estado: 'vigente', revisar: true },
      { id: 'p5', tramite: 't1', estado: 'vigente' },
    ],
  };
  assert.deepEqual(amxPracticaDe(corpus, 't1').map(function (p) { return p.id; }), ['p1', 'p5']);
  assert.deepEqual(amxPracticaDe({}, 't1'), []);
});

test('amxReferencias numera también la norma de lo que piden en ventanilla, tras los requisitos', function () {
  var corpus = {
    fuentes: { a: {}, b: {}, c: {} },
    explicado: { ley: [{ texto: '{{a}}' }], estado: '', tramites: '' },
    tramites: [{ id: 't1', fuente: 'a', requisitos: ['r1'] }],
    requisitos: [{ id: 'r1', tramite: 't1', orden: 1, escenarios: ['*'], fuente: 'b' }],
    practica: [
      { id: 'p1', tramite: 't1', estado: 'vigente', norma: 'dice otra cosa {{c}}' },
      { id: 'p2', tramite: 't1', estado: 'en-la-norma', norma: '{{nada}}' },
    ],
    escenarios: [],
  };
  assert.deepEqual(amxReferencias(corpus), ['a', 'b', 'c']);
});

test('amxTestimonioCita dice quién, dónde y cuándo; amxSinCitas quita las notas sin dejar huecos', function () {
  var corpus = { testimonios: { x: { autor: 'Tom Simio Chaney', medio: 'ADF360MX', cuenta: '@adf',
    plataforma: 'Instagram', fecha: '2026-12-03', url: 'https://www.instagram.com/reel/abc/' } } };
  var c = amxTestimonioCita(corpus, 'x');
  assert.equal(c.texto, 'Lo reportó Tom Simio Chaney, de ADF360MX (@adf), en Instagram el 03-DIC-2026.');
  assert.equal(c.url, 'https://www.instagram.com/reel/abc/');
  assert.equal(amxTestimonioCita(corpus, 'nadie'), null);
  assert.equal(amxSinCitas('Se paga después {{ficha}}.'), 'Se paga después.');
  assert.equal(amxSinCitas('Dos constancias {{a}}{{b}}, la federal'), 'Dos constancias, la federal');
});

test('amxVigenciaCuota dice solo el año de la cuota (lo único que el corpus respalda), y calla sin año', function () {
  assert.equal(amxVigenciaCuota({ monto: 490, moneda: 'MXN', anio: 2026 }), 'Cuota vigente 2026');
  assert.equal(amxImporte(15804.77), '$15,804.77');
  assert.equal(amxImporte(490), '$490');
  assert.equal(amxVigenciaCuota({ monto: 490, moneda: 'MXN' }), '');
  assert.equal(amxVigenciaCuota(null), '');
});

// Un requisito con escenarios propios y sin variantes (la tarjeta de residencia, solo
// para extranjeros) tiene que entrar en el catálogo con su rótulo, y seguir entrando
// solo cuando el escenario casa.
test('un requisito con escenarios propios entra en modo catálogo y filtra por escenario', function () {
  var corpus = {
    escenarios: [{ id: 'extranjero', eje: 'persona', label: 'Persona extranjera' }],
    requisitos: [
      { id: 'residencia', tramite: 't1', orden: 9, nombre: 'Tarjeta de residente', escenarios: ['extranjero'] },
      { id: 'curp', tramite: 't1', orden: 2, nombre: 'CURP', escenarios: ['*'] },
    ],
  };
  var catalogo = amxRequisitosDe(corpus, 't1', {});
  assert.deepEqual(catalogo.map(function (r) { return r.id; }), ['curp', 'residencia']);
  assert.equal(amxRotuloEscenarios(corpus, catalogo[1].escenarios), 'Solo si: Persona extranjera');
  assert.equal(amxRotuloEscenarios(corpus, catalogo[0].escenarios), '');
  assert.deepEqual(amxRequisitosDe(corpus, 't1', { persona: 'extranjero' }).map(function (r) { return r.id; }), ['curp', 'residencia']);
  assert.deepEqual(amxRequisitosDe(corpus, 't1', { persona: 'hombre' }).map(function (r) { return r.id; }), ['curp']);
});

// MODO CATÁLOGO. La pantalla de Requisitos enseña el trámite entero, sin persona a la que
// adaptarlo. Si `amxRequisitosDe` descartara ahí los requisitos con variantes, esa pantalla
// se quedaría sin la carta de trabajo, sin la constancia del contador y sin el certificado
// del comisariado ejidal: justo los tres que más cuesta encontrar en el formato.
test('sin escenarios devuelve el requisito entero, con todas sus variantes', function () {
  var corpus = {
    requisitos: [
      { id: 'ingresos', tramite: 't1', orden: 1, nombre: 'Comprobante de ingresos', variantes: [
        { escenario: 'asalariado', documento: 'Carta de trabajo' },
        { escenario: 'ejidatario', documento: 'Certificado del Comisariado, Registro Agrario Nacional' },
      ] },
      { id: 'curp', tramite: 't1', orden: 2, nombre: 'CURP', escenarios: ['*'] },
    ],
  };
  var todos = amxRequisitosDe(corpus, 't1', {});
  assert.equal(todos.length, 2, 'con {} tienen que salir los dos');
  var ing = todos.find(function (r) { return r.id === 'ingresos'; });
  assert.equal(ing.variantes.length, 2, 'en modo catálogo van TODAS las variantes');
  assert.equal(ing.variante, undefined, 'y ninguna colapsada');

  // Con escenario, en cambio, colapsa a la que toca y quita la lista.
  var uno = amxRequisitosDe(corpus, 't1', { ingresos: 'ejidatario' });
  var ing2 = uno.find(function (r) { return r.id === 'ingresos'; });
  assert.match(ing2.variante.documento, /Registro Agrario Nacional/);
  assert.equal(ing2.variantes, undefined, 'la lista completa se quita al personalizar');

  // Y un escenario que no casa con ninguna variante sigue descartando el requisito.
  var ninguno = amxRequisitosDe(corpus, 't1', { ingresos: 'astronauta' });
  assert.equal(ninguno.length, 1, 'solo debería quedar el de escenarios ["*"]');
  assert.equal(ninguno[0].id, 'curp');
});

// ── Avisos temporales (#539) ─────────────────────────────────────────
// Un aviso transitorio (p. ej. «tienes 30 días hábiles») se publica junto a su texto
// mientras dure el plazo y desaparece solo al día siguiente de `hasta`, sin que nadie
// tenga que acordarse de borrarlo.
test('amxConAviso agrega el aviso hasta su fecha, incluida, y lo quita después', function () {
  var aviso = { texto: 'Aviso {{lfafe}}.', hasta: '2027-01-19' };
  assert.equal(amxConAviso('Base.', aviso, '2026-12-05'), 'Base. Aviso {{lfafe}}.');
  assert.equal(amxConAviso('Base.', aviso, '2027-01-19'), 'Base. Aviso {{lfafe}}.', 'el último día todavía se publica');
  assert.equal(amxConAviso('Base.', aviso, '2027-01-20'), 'Base.', 'al día siguiente ya no');
  assert.equal(amxConAviso('Base.', null, '2026-12-05'), 'Base.');
  assert.equal(amxConAviso('Base.', { texto: 'Sin fecha.' }, '2026-12-05'), 'Base.', 'un aviso sin `hasta` no se publica');
  assert.equal(amxConAviso('', aviso, '2026-12-05'), 'Aviso {{lfafe}}.');
});

test('amxHoyMx da la fecha de la Ciudad de México en AAAA-MM-DD', function () {
  // 06:30 UTC del 6 de diciembre son las 00:30 en CDMX: todavía es día 6 allá…
  assert.equal(amxHoyMx(new Date('2026-12-06T06:30:00Z')), '2026-12-06');
  // …y 05:30 UTC son las 23:30 del día 5: en UTC ya sería 6, en México no.
  assert.equal(amxHoyMx(new Date('2026-12-06T05:30:00Z')), '2026-12-05');
});

test('amxReferencias no numera la fuente de un aviso que ya venció', function () {
  var corpus = {
    fuentes: {
      a: { titulo: 'A', url: 'https://www.gob.mx/a' },
      b: { titulo: 'B', url: 'https://www.gob.mx/b' },
    },
    explicado: { ley: [], estado: '', tramites: 'Texto {{a}}.', tramitesAviso: { texto: 'Plazo {{b}}.', hasta: '2027-01-19' } },
    tramites: [],
  };
  assert.deepEqual([...amxReferencias(corpus, '2027-01-19')], ['a', 'b']);
  assert.deepEqual([...amxReferencias(corpus, '2027-01-20')], ['a']);
});
