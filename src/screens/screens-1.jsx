// Armado en México — Copyright (C) 2026 Saulo Flores León
// SPDX-License-Identifier: AGPL-3.0-or-later
// Software libre bajo AGPL-3.0. Sujeto además a los términos adicionales
// (§7 c, e) de TERMINOS-ADICIONALES.md, en la raíz del repositorio.

// Armado en México — Pantallas principales
// Home, Catalog (categorías), Category (lista filtrada), Product (ficha), Compare

const { useState, useMemo, useEffect } = React;

// Foto hero 4:5 por categoría (preferencia: con persona o contexto, no fondo blanco).
// Copias con nombre propio: estas cinco eran la MISMA foto que la ficha de un arma
// (008 CZ P-07, 021 Ruger Wrangler, 032 CZ 600, 050 Browning Maxus, 058 Derya MR-S1).
// Al recortarles el fondo a las fichas, la portada se habría quedado con un arma
// flotando. Son fotos de escena: NO se les quita el fondo.
const CATEGORY_HEROS = {
  pistola:  'imagenes/hero-pistola.webp',   // mano sosteniendo pistola en césped
  revolver: 'imagenes/hero-revolver.webp',  // revólver Ruger
  rifle:    'imagenes/hero-rifle.webp',     // cazador apuntando en campo
  escopeta: 'imagenes/hero-escopeta.webp',  // cazador en escena invernal
  carabina: 'imagenes/hero-carabina.webp',  // tiradora con gafas, fondo negro
};
window.CATEGORY_HEROS = CATEGORY_HEROS;

// Secciones congeladas (Campos de tiro, Experiencias): cuatro tarjetas de
// relleno idénticas — llenan el ancho del carrusel sin repetir de más — y la
// etiqueta que sustituye al «Ver todos →» en la cabecera de la sección.
const PROXIMAMENTE_ITEMS = [{ id: 'p1' }, { id: 'p2' }, { id: 'p3' }, { id: 'p4' }];

// Fotos reales para las secciones congeladas: un «Próximamente» con cuatro
// huecos vacíos se lee como un fallo de carga. Vienen difuminadas, desaturadas
// y con el contraste bajado desde el pipeline (no con filter de CSS: estas
// tarjetas viven en un carrusel y un blur en runtime se repinta al hacer
// scroll). Pesan 3-7 KB cada una. Al reactivar la sección, estas listas se
// sustituyen por window.CAMPOS / window.CURSOS — ver PLACEHOLDERS.md.
const FOTOS_CAMPOS = [
  'imagenes/proximamente-campo-1.webp',
  'imagenes/proximamente-campo-2.webp',
  'imagenes/proximamente-campo-3.webp',
  'imagenes/proximamente-campo-4.webp',
];
const FOTOS_EXPERIENCIAS = [
  'imagenes/proximamente-exp-1.webp',
  'imagenes/proximamente-exp-2.webp',
  'imagenes/proximamente-exp-3.webp',
];

// precio numérico (MXN) a partir de priceExact "$10,061.26 MXN"
const parsePrice = (a) => parseFloat(String(a && a.priceExact || '').replace(/[^\d.]/g, '')) || 0;

// ════════════════════════════════════════════════════════════════
// HOME — Mobile-first · Header + Sliders + 3 Carruseles
// ════════════════════════════════════════════════════════════════
// Glock 28, CZ P-10 C, Glock 44, Glock 25, Beretta 80X Cheetah Bronce, Ruger 10/22,
// Benelli MR1, CZ P-07 y Taurus PT59 (Saulo, 27-sep-2026).
const FAVORITOS_MS = [12, 9, 133, 11, 218, 151, 143, 8, 3];

// Las cuatro reglas universales del manejo seguro: título y una descripción
// breve, sin número ni fuentes al pie (Saulo, 29-oct-2026). Van en el código y
// no en D1: el preview las muestra tal cual.
const REGLAS_SEGURIDAD = [
  { titulo: 'Trata toda arma como si estuviera cargada',
    texto: 'Aunque acabes de revisarla y sepas que está vacía.' },
  { titulo: 'Nunca apuntes a nada que no estés dispuesto a destruir',
    texto: 'El cañón siempre hacia una dirección segura, donde un disparo accidental no lastime a nadie ni dañe nada.' },
  { titulo: 'Mantén el dedo fuera del gatillo',
    texto: 'Extendido a lo largo del armazón hasta el momento exacto en que decidas disparar.' },
  { titulo: 'Conoce tu blanco y lo que hay detrás',
    texto: 'Identifícalo bien antes de disparar: una bala puede atravesarlo o rebotar.' },
];

function HomeScreen({ onNav, onOpenArma, onOpenAccesorio, onOpenMunicion }) {
  const vp = window.useViewport();
  const [promoIdx, setPromoIdx] = useState(0);
  const [homeQuery, setHomeQuery] = useState('');
  // La dependencia de las listas es el CONTADOR, no el setter: el setter nunca cambia
  // y las cuatro listas se quedaban con los datos del primer pintado (27-sep-2026).
  const [cambios, forceRender] = useState(0);
  useEffect(() => window.Store && window.Store.onChange(() => forceRender((x) => x + 1)), []);

  // Promo slides (editables desde admin). Ya no se pintan en el inicio —el
  // mockup abre con buscador y arma destacada— pero el dato se conserva porque
  // el panel de admin sigue editándolo.
  const promos = useMemo(() => window.Store ? window.Store.getPromos() : [], [cambios]);

  // Armas destacadas (DESIGN.md §5.1). La PRIMERA es fija en la CZ Shadow 2
  // (id 10): Saulo la puso el 1-nov-2026 en lugar de la CZ P-09 (id 31) del
  // mockup. No debe cambiar según los favoritos que tenga el visitante.
  //
  // La SEGUNDA existe desde el tablero del 8-sep-2026 —«en el sitio de
  // escritorio caben al menos dos armas destacadas para no desaprovechar el
  // espacio»— y también va fija, por el mismo motivo que la primera. El id 55
  // es provisional: se eligió para que la portada enseñe las dos caras del
  // sello (una CIVIL y una EXCLUSIVO), pero la pieza la decide Saulo y cambiarla
  // es tocar este array y nada más.
  //
  // Si un id desapareciera del catálogo se rellena con las primeras armas que
  // queden, para no dejar el hueco.
  const IDS_DESTACADAS = [10, 55];
  const destacadas = useMemo(() => {
    const db = window.DB || [];
    const elegidas = IDS_DESTACADAS
      .map((id) => db.find((a) => a.id === id))
      .filter(Boolean);
    for (const a of db) {
      if (elegidas.length >= IDS_DESTACADAS.length) break;
      if (!elegidas.includes(a)) elegidas.push(a);
    }
    return elegidas;
  }, [cambios]);
  useEffect(() => {
    if (promos.length < 2) return;
    const t = setInterval(() => setPromoIdx((i) => (i + 1) % promos.length), 6500);
    return () => clearInterval(t);
  }, [promos.length]);

  // Tres listas curadas / dinámicas
  // Favoritos de Armas M&S: siempre estas nueve y en orden aleatorio (Saulo,
  // 27-sep-2026). El orden se sortea UNA vez por visita (Fisher-Yates: todas las
  // permutaciones igual de probables) y las fichas se leen del Store, para que
  // lleguen con los datos de D1.
  const [ordenFavoritos] = useState(() => {
    const ids = FAVORITOS_MS.slice();
    for (let i = ids.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [ids[i], ids[j]] = [ids[j], ids[i]];
    }
    return ids;
  });
  const favoritos = useMemo(() => {
    const armas = window.Store ? window.Store.getArmas() : [];
    return ordenFavoritos.map((id) => armas.find((a) => String(a.id) === String(id))).filter(Boolean);
  }, [cambios, ordenFavoritos]);
  const masVisitadas = useMemo(() => window.Store ? window.Store.getTopPopular(10, 30) : [], [cambios]);

  const PAD = 16;
  const containerMax = { maxWidth: 1280, margin: '0 auto', width: '100%' };
  const teamName = (window.Store ? window.Store.getAppConfig().teamName : 'Armas M&S') || 'Armas M&S';

  // Sugerencias para secciones aún vacías — carrusel swipeable en lugar de barra de aviso
  const db = window.DB || [];
  const sugerencias = (offset) => db.slice(offset, offset + 10);
  const renderSugerencia = (a) => <window.ArmaCard arma={a} onClick={() => onOpenArma(a.id)} />;
  const doHomeSearch = () => { const q = homeQuery.trim(); if (q) onNav('category', { mode: 'search', value: q }); };

  return (
    <div style={{ paddingBottom: 24 }}>
      {/* 1 ▸ BUSCADOR — DESIGN.md §5. El slider promocional se retiró: el
             mockup abre con búsqueda y una pieza destacada, no con un carrusel.
             La banda verde va a TODO el ancho: queda FUERA de containerMax y el
             ancho lo limita el div de dentro. Así la curva de .amx-banda-marca
             cierra de borde a borde y el corte de color cae justo entre el
             buscador y el bloque de Arma destacada. El padding —incluido el
             inferior, mayor— lo pone la clase; por eso aquí no hay ninguno. */}
      <div className="amx-banda-marca">
        <div style={containerMax}>
          {/* Píldora de cristal. Icono, input y placeholder heredan `color:
              var(--crema)` de .amx-buscador: 10.83:1 sobre el verde plano y
              6.69:1 en el punto más claro del cristal (medido en estilo.css).
              Los <button> no heredan color, así que va explícito. */}
          <div className="amx-buscador">
            <span aria-hidden="true" style={{ fontSize: 17, lineHeight: 1 }}>⌕</span>
            <input value={homeQuery}
              onChange={(e) => setHomeQuery(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') doHomeSearch(); }}
              placeholder="Buscar armas, calibres, marcas…"
              aria-label="Buscar armas, calibres, marcas" />
            {homeQuery &&
              <button onClick={() => setHomeQuery('')} aria-label="Limpiar búsqueda" style={{
                background: 'none', border: 'none', cursor: 'pointer',
                color: PALETTE.sobreMarca, fontSize: 16,
                width: 44, minHeight: 44, borderRadius: 999
              }}>✕</button>
            }
            <button onClick={doHomeSearch} aria-label="Buscar" style={{
              background: 'none', border: 'none', cursor: 'pointer',
              color: PALETTE.sobreMarca, fontSize: 18,
              width: 44, minHeight: 44, borderRadius: 999
            }}>⌕</button>
          </div>
        </div>
      </div>

      {/* 1.2 ▸ Las 4 reglas de seguridad, lo primero tras el buscador (Saulo,
          29-oct-2026). */}
      <ReglasSeguridad />

      {/* 1.5 ▸ ARMAS DESTACADAS — DESIGN.md §5.1 y tablero del 8-sep-2026.
          Ya no es una tarjeta verde con dos botones debajo: es el mismo folder
          del resto del sitio, abierto, con las especificaciones mecanografiadas
          a la izquierda y la copia a la derecha. El rótulo «ARMA DESTACADA» que
          iba suelto sobre el lienzo ahora es la pestaña del folder, que es
          donde se rotula un expediente. */}
      {destacadas.length > 0 &&
      <div style={{ ...containerMax, padding: `16px ${PAD}px 4px` }}>
        <div className="amx-dest-lista">
          {destacadas.map((a) =>
            <window.ArmaDestacada key={a.id} arma={a}
              onOpen={() => onOpenArma(a.id)} />)}
        </div>
      </div>}

      {/* 2 ▸ Carrusel: Favoritos de Armas M&S */}
      <CarouselSection
        title={`Favoritos de ${teamName}`}
        items={favoritos}
        fallbackItems={sugerencias(0)}
        fallbackRender={renderSugerencia}
        renderItem={(a, i) =>
        <FavCard arma={a} onClick={() => onOpenArma(a.id)} />
        } />
      

      {/* 3 ▸ Carrusel: Las más visitadas */}
      <CarouselSection
        title="Las más visitadas"
        items={masVisitadas}
        fallbackItems={sugerencias(10)}
        fallbackRender={renderSugerencia}
        renderItem={(a, i) =>
        <VisitedCard arma={a} onClick={() => onOpenArma(a.id)} />
        } />
      

      {/* 4 ▸ Cuestionario de requisitos. Cambió de sitio con las reglas de
          seguridad (Saulo, 29-oct-2026): las placas suben tras el buscador y el
          cuestionario baja al hueco de la fila de altas recientes, que salió porque
          un arma recién llegada aún no tiene datos ni foto fiables. */}
      {window.HomeEntrevistaBloque &&
        <window.HomeEntrevistaBloque onNav={onNav} />}

      {/* 5 ▸ Calibres · guía enciclopédica */}
      <CarouselSection
        title="Calibres"
        action={
        // El estilo del enlace de acción sale de estiloAccion: rojo #A3341F
        // (5.96:1 sobre el lienzo) y área táctil de 44px. Antes iba a mano en
        // PALETTE.amber, que es el VERDE de marca y no distinguía enlace de rótulo.
        <button onClick={() => onNav('calibres')} style={window.estiloAccion(false)}>Ver guía →</button>
        }
        items={(window.CALIBRES || [])}
        renderItem={(c) =>
        <CaliberMiniCard cal={c} onClick={() => onNav('calibres')} />
        } />

      {/* 8 ▸ Categorías — cartas de lotería */}
      <div style={{ ...containerMax, padding: `8px ${PAD}px 0` }}>
        <SectionHeader action={
        // Mismo enlace de acción que «Ver guía»: rojo por estiloAccion, no el
        // verde de marca.
        <button onClick={() => onNav('catalog')} style={window.estiloAccion(false)}>Ver Todas →</button>
        }>Categorías</SectionHeader>

        {/* Cinco cartas de arma con ilustración completa estilo Lotería mexicana
            (carta-*.png) y detrás las de accesorio. Las ilustraciones reemplazan
            la estructura de lámina + silueta + número + nombre por una sola imagen
            que contiene todo el diseño. */}
        <div className="amx-loteria-mesa" style={{ marginBottom: 22 }}>
          {window.CATEGORIES.tipo.map((c) => {
            const cuenta = window.DB.filter((a) => a.tipo === c.id).length;
            const ilustracion = `imagenes/carta-${c.id}.webp`;
            return (
              <window.CartaLoteria key={c.id}
                nombre={c.label}
                cuenta={cuenta}
                unidad="armas"
                ilustracion={ilustracion}
                onClick={() => onNav('category', { mode: 'tipo', value: c.id })} />
            );
          })}
          {/* 8.5 ▸ Las categorías de accesorio, en la misma mesa */}
          {window.HomeAccesoriosSection &&
            <window.HomeAccesoriosSection onNav={onNav} />
          }
        </div>
      </div>

      {/* 8.6 ▸ Municiones DCAM/OTCA — por calibre */}
      {window.HomeMunicionesSection &&
        <window.HomeMunicionesSection onNav={onNav} />
      }

      {/* 9 ▸ Armas traumáticas (defensa menos letal) — al final del feed de inicio */}
      <window.HomeTraumaBanner onNav={onNav} />

      {/* 6 y 7 ▸ Campos de tiro y Experiencias — CONGELADAS hasta el lanzamiento.
          Anuncian la sección sin dejar llegar a ella: el «Ver todos →» es ahora
          una etiqueta, y las tarjetas no son window.CAMPOS/CURSOS (datos de
          relleno) sino ProximamenteCard. Para reactivarlas, ver PLACEHOLDERS.md.
          Van al FINAL del inicio: lo que todavía no existe no puede ocupar el
          sitio del catálogo real. Son autocontenidas —no leen nada del scope del
          componente— así que mover el bloque no arrastra dependencias. */}
      <CarouselSection
        title="Campos de tiro"
        items={FOTOS_CAMPOS}
        renderItem={(f, i) => <window.ProximamenteCard img={f} i={i} />} />

      <CarouselSection
        title="Experiencias"
        items={FOTOS_EXPERIENCIAS}
        renderItem={(f, i) => <window.ProximamenteCard img={f} i={i + 2} />} />

      {/* 7 ▸ Disclaimer — MUDADO AL PIE (window.PieDeSitio, en ui.jsx) el
          9-sep-2026. Era un aviso de SITIO viviendo en una sola pantalla: solo
          lo veía quien entrase por la portada, y en las 321 páginas
          prerenderizadas —las que recibe el buscador— no aparecía. El texto se
          fue LITERAL, no reescrito. No lo devuelvas aquí: quedaría duplicado. */}
    </div>);

}
window.HomeScreen = HomeScreen;

// ════════════════════════════════════════════════════════════════
// CAROUSEL SECTION — sección con título + carrusel horizontal
// ════════════════════════════════════════════════════════════════
function CarouselSection({ title, items, renderItem, emptyText, action, fallbackItems, fallbackRender }) {
  const vp = window.useViewport();
  const PAD = 16;
  const usingFallback = (!items || !items.length) && fallbackItems && fallbackItems.length > 0;
  const list = usingFallback ? fallbackItems : items;
  const render = usingFallback ? (fallbackRender || renderItem) : renderItem;
  return (
    <div style={{ marginBottom: 20, maxWidth: 1280, marginLeft: 'auto', marginRight: 'auto' }}>
      <div style={{ padding: `0 ${PAD}px`, margin: '25px 0 10px' }}>
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 12 }}>
          <div style={{
            fontFamily: 'Archivo, sans-serif',
            fontWeight: 700, fontSize: 21,
            color: PALETTE.text,
            textTransform: 'uppercase',
            letterSpacing: '0.04em',
            flex: '1 1 auto', minWidth: 0, whiteSpace: 'nowrap'
          }}>{title}</div>
          {action}
        </div>
      </div>
      <window.HCarousel
        items={list}
        renderItem={render}
        itemWidth={vp.isDesktop ? 340 : 300}
        padX={PAD}
        emptyText={emptyText} />
      
    </div>);

}
window.CarouselSection = CarouselSection;

// ════════════════════════════════════════════════════════════════
// CARDS para los tres carruseles
// ════════════════════════════════════════════════════════════════
function FavCard({ arma, onClick }) {
  // El formato de tarjeta es UNO SOLO (tablero de Saulo, 8-sep-2026): aquí solo
  // se añade el distintivo. Antes esta función repetía entera la maquetación de
  // ArmaCard y declaraba un `getRating` que no usaba nadie.
  return <window.ArmaExpediente arma={arma} onClick={onClick}
    distintivo={<span className="amx-exp-distintivo">★ TOP</span>} />;
}
window.FavCard = FavCard;


function VisitedCard({ arma, onClick }) {
  // Sin distintivo: el contador de visitas se calculaba y no se pintaba.
  return <window.ArmaExpediente arma={arma} onClick={onClick} />;
}
window.VisitedCard = VisitedCard;

// Las cuatro reglas como placas de advertencia esmaltadas, en cuadrícula: 2×2 en
// móvil para que se vean las cuatro sin deslizar, en fila en escritorio (Saulo,
// 29-oct-2026). Es el único elemento de metal pintado del sitio, a propósito. Sin
// número a la vista; el <ol> ya numera para el lector de pantalla.
function ReglasSeguridad() {
  return (
    <section className="amx-reglas" aria-labelledby="reglas-seguridad-tit">
      <h2 id="reglas-seguridad-tit" className="amx-reglas-tit">Reglas de seguridad</h2>
      <ol className="amx-reglas-lista">
        {REGLAS_SEGURIDAD.map((regla, i) =>
          <li key={i} className="amx-placa">
            <span className="amx-placa-tit">{regla.titulo}</span>
            <span className="amx-placa-texto">{regla.texto}</span>
          </li>)}
      </ol>
    </section>);
}
window.ReglasSeguridad = ReglasSeguridad;


// ════════════════════════════════════════════════════════════════
// PROMO SLIDER — banner editable arriba de la Home
// ════════════════════════════════════════════════════════════════
function PromoSlider({ promos, idx, setIdx, onNav, vp }) {
  if (!promos || !promos.length) return null;
  const p = promos[idx % promos.length];
  const bgColor = p.bgColor || PALETTE.bgElev;
  const accent = p.accent || PALETTE.amber;
  // Dimensiones UNIFORMES (no varían según contenido)
  const SLIDER_HEIGHT = vp.isDesktop ? 330 : 285;
  // Swipe táctil (móvil) — desliza entre slides sin bloquear el scroll vertical
  const touch = React.useRef({ x: 0, y: 0, active: false });
  const onTouchStart = (e) => {
    const t = e.touches[0];
    touch.current = { x: t.clientX, y: t.clientY, active: true };
  };
  const onTouchEnd = (e) => {
    if (!touch.current.active || promos.length < 2) return;
    touch.current.active = false;
    const t = e.changedTouches[0];
    const dx = t.clientX - touch.current.x;
    const dy = t.clientY - touch.current.y;
    // sólo si el gesto fue predominantemente horizontal y con recorrido suficiente
    if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy)) return;
    if (dx < 0) setIdx((i) => (i + 1) % promos.length);
    else setIdx((i) => (i - 1 + promos.length) % promos.length);
  };
  return (
    <div
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      style={{
      position: 'relative',
      background: bgColor,
      borderBottom: `2px solid ${accent}`,
      overflow: 'hidden',
      height: SLIDER_HEIGHT, // ← altura fija
      maxWidth: 1280,
      margin: '0 auto',
      touchAction: 'pan-y'
    }}>
      {/* imagen de fondo (opcional) */}
      {p.bgImage &&
      <div style={{
        position: 'absolute', inset: 0,
        backgroundImage: `linear-gradient(180deg, ${window.amxAlfa(bgColor, 80)} 0%, ${window.amxAlfa(bgColor, 60)} 60%, ${window.amxAlfa(bgColor, 94)} 100%), url("${p.bgImage}")`,
        backgroundSize: 'cover', backgroundPosition: 'center'
      }} />
      }
      {/* cuadrícula táctica */}
      <div style={{
        position: 'absolute', inset: 0,
        backgroundImage: `linear-gradient(${window.amxAlfa(accent, 7)} 1px, transparent 1px), linear-gradient(90deg, ${window.amxAlfa(accent, 7)} 1px, transparent 1px)`,
        backgroundSize: '32px 32px',
        maskImage: 'radial-gradient(ellipse at center, black 30%, transparent 80%)'
      }} />

      {/* contenido — centrado vertical y horizontal */}
      <div style={{
        position: 'absolute', inset: 0,
        padding: vp.isDesktop ? '40px 56px 56px' : '24px 22px 44px',
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        textAlign: 'center'
      }}>
        <div style={{
          fontFamily: 'JetBrains Mono, monospace',
          fontSize: 14.5, color: accent,
          letterSpacing: '0.25em', textTransform: 'uppercase',
          marginBottom: 10,
          height: 18, lineHeight: '18px', // altura fija para evitar saltos
          overflow: 'hidden'
        }}>{p.eyebrow || ' '}</div>

        <div style={{
          fontFamily: 'Archivo, sans-serif',
          fontSize: vp.isDesktop ? 38 : 25,
          fontWeight: 700, color: PALETTE.text,
          textTransform: 'uppercase',
          letterSpacing: '0.02em', lineHeight: 1.05,
          marginBottom: 10,
          maxWidth: 720,
          // altura fija de 2 líneas
          height: vp.isDesktop ? 80 : 56,
          display: '-webkit-box',
          WebkitBoxOrient: 'vertical',
          WebkitLineClamp: 2,
          overflow: 'hidden'
        }}>{p.title}</div>

        <div style={{
          ...window.amxProsa({ fontSize: vp.isDesktop ? 18 : 16, lineHeight: 1.55 }),
          maxWidth: 560,
          marginBottom: 18,
          // altura fija de 2 líneas
          height: vp.isDesktop ? 48 : 42,
          display: '-webkit-box',
          WebkitBoxOrient: 'vertical',
          WebkitLineClamp: 2,
          overflow: 'hidden'
        }}>{p.subtitle || ' '}</div>

        {p.cta ?
        <button onClick={() => onNav(p.ctaTarget || 'catalog')} style={{
          background: accent, color: '#000', border: 'none',
          padding: vp.isDesktop ? '12px 24px' : '10px 20px',
          fontFamily: 'Archivo, sans-serif', fontWeight: 700,
          fontSize: vp.isDesktop ? 15 : 14,
          letterSpacing: '0.18em', textTransform: 'uppercase',
          cursor: 'pointer',
          display: 'inline-flex', gap: 10, alignItems: 'center',
          whiteSpace: 'nowrap'
        }}>{p.cta} <span>→</span></button> :

        // espacio vacío con misma altura para mantener consistencia
        <div style={{ height: vp.isDesktop ? 44 : 40 }} />
        }
      </div>

      {/* navegación */}
      {promos.length > 1 &&
      <React.Fragment>
          <div style={{
          position: 'absolute', bottom: 14, right: 14,
          display: 'flex', gap: 6, alignItems: 'center',
          background: 'rgba(0,0,0,0.55)',
          padding: '5px 8px',
          zIndex: 2
        }}>
            <button onClick={(e) => {e.stopPropagation();setIdx((i) => (i - 1 + promos.length) % promos.length);}}
          style={promoBtnStyle()}>‹</button>
            <span style={{
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: 14.5, color: PALETTE.text,
            letterSpacing: '0.15em', margin: '0 4px',
            minWidth: 28, textAlign: 'center'
          }}>{String(idx + 1).padStart(2, '0')}/{String(promos.length).padStart(2, '0')}</span>
            <button onClick={(e) => {e.stopPropagation();setIdx((i) => (i + 1) % promos.length);}}
          style={promoBtnStyle()}>›</button>
          </div>

          {/* dots centrados abajo */}
          <div style={{
          position: 'absolute', bottom: 14, left: 0, right: 0,
          display: 'flex', justifyContent: 'center', gap: 5,
          zIndex: 2
        }}>
            {promos.map((_, i) =>
          <button key={i} onClick={(e) => {e.stopPropagation();setIdx(i);}} style={{
            // El punto activo se ensancha con transform, no con `width`: animar
            // width provoca relayout de la fila en cada frame. El hueco queda
            // fijo en 20px y el inactivo se comprime a 6px con scaleX(.3).
            width: 20, height: 4,
            transform: i === idx ? 'none' : 'scaleX(0.3)',
            background: i === idx ? accent : 'rgba(255,255,255,0.25)',
            border: 'none', cursor: 'pointer',
            transition: 'transform 0.25s, background 0.25s',
            padding: 0
          }} />
          )}
          </div>
        </React.Fragment>
      }
    </div>);

}
function promoBtnStyle() {
  return {
    background: 'transparent', color: PALETTE.text,
    border: `1px solid ${PALETTE.border}`,
    width: 24, height: 24, cursor: 'pointer',
    fontSize: 16, lineHeight: 1,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    padding: 0
  };
}

// CATALOG — Catálogo principal con todos los filtros
// ════════════════════════════════════════════════════════════════
// Los filtros son la tira de chips de TiraFiltros (ui.jsx, docs/DESIGN.md
// §5.10): aquí solo vive el estado de cada filtro y la regla de qué arma pasa.
// La rejilla va aparte y memorizada (fase 4.3 de velocidad, 6-nov-2026): al teclear
// en el buscador, el cuadro de texto se repinta al instante pero las 272 tarjetas no,
// hasta que llega el resultado diferido. Antes cada tecla repintaba todas: borrar una
// letra costaba 272 ms con un Android medio (CPU 4x).
// Cada tarjeta también va memorizada, con callbacks estables: marcar «comparar»
// repintaba las 272 (las funciones de app.jsx son nuevas en cada render); ahora
// solo la que cambió.
const TarjetaRejilla = React.memo(function TarjetaRejilla({ arma, inCompare, abrir, comparar }) {
  return <ArmaCard arma={arma} onClick={() => abrir(arma.id)} onCompare={() => comparar(arma.id)} inCompare={inCompare} />;
});
// RENDER PROGRESIVO (fase 4.4 de velocidad, 6-nov-2026). Al montar se pintan las
// primeras PRIMERAS_TARJETAS y el resto llega en trozos de TROZO_TARJETAS, cada uno
// en una transición pedida en un hueco libre del hilo. Pintar las 272 de una vez
// era el grueso de la carga del catálogo (~1.2 s de React con CPU 4x). Con esto y
// el `content-visibility` de estilo.css (desde la 9ª tarjeta), en un Android medio
// con caché llena: LCP 1.52 → 0.71 s y TBT 1.05 → 0.18 s.
// - `tope` NO se reinicia al filtrar: si ya se pintaron todas, volver a «Todas»
//   no repite la carga por trozos. El conteo sale de `filtered.length`, no de esto.
// - No usar IntersectionObserver para el resto: llevaría el trabajo al scroll y
//   Ctrl+F no encontraría las tarjetas sin pintar.
// - Safari no tiene requestIdleCallback: setTimeout de 16 ms.
const PRIMERAS_TARJETAS = 24;
const TROZO_TARJETAS = 24;
const RejillaCatalogo = React.memo(function RejillaCatalogo({ armas, compareIds, onOpenArma, toggleCompare }) {
  const ultimos = React.useRef(null);
  ultimos.current = { onOpenArma, toggleCompare };
  const abrir = React.useCallback((id) => ultimos.current.onOpenArma(id), []);
  const comparar = React.useCallback((id) => ultimos.current.toggleCompare(id), []);
  const [tope, setTope] = React.useState(PRIMERAS_TARJETAS);
  React.useEffect(() => {
    if (tope >= armas.length) return undefined;
    const pedir = window.requestIdleCallback || ((f) => setTimeout(f, 16));
    const soltar = window.cancelIdleCallback || clearTimeout;
    const id = pedir(() => React.startTransition(() => setTope((t) => t + TROZO_TARJETAS)), { timeout: 300 });
    return () => soltar(id);
  }, [tope, armas.length]);
  const visibles = tope >= armas.length ? armas : armas.slice(0, tope);
  return (
    <div className="amx-catalogo-grid">
      {visibles.map((a) =>
        <TarjetaRejilla key={a.id} arma={a} inCompare={compareIds.includes(a.id)}
          abrir={abrir} comparar={comparar} />
      )}
      {!armas.length && (
        <div className="amx-catalogo-vacio">
          <span aria-hidden="true">◯</span>
          Sin resultados.<br />Ajusta los filtros.
        </div>
      )}
    </div>);
});

// Los valores válidos de cada filtro, para leer la dirección sin aceptar basura.
// El calibre sale también de las armas: la portada filtra por calibres que no
// están en CATEGORIES (.45 ACP, .357 Magnum…).
function validosCatalogo() {
  const ids = (l) => (l || []).map((c) => c.id);
  const C = window.CATEGORIES || {};
  const DB = window.DB || [];
  return {
    tipo: ids(C.tipo), uso: ids(C.uso), avail: ids(C.disponibilidad),
    calibre: Array.from(new Set(ids(C.calibre).concat(DB.map((a) => a.calibre)))),
    marca: Array.from(new Set(DB.map((a) => a.marca))),
    sucursal: ['DCAM', 'OTCA'], disponible: ['si', 'no'],
    mecanismo: ['semi', 'cerrojo', 'bomba', 'revolver', 'sobrepuesta'],
    era: ['clasico', 'moderno', 'vanguardia'],
  };
}

// `busqueda` es la consulta de la dirección (?calibre=…) con la que se vuelve a
// este listado; `onBusqueda` recibe la nueva cada vez que cambian los filtros.
function CatalogScreen({ initialFilter, busqueda, onBusqueda, onOpenArma, compareIds, toggleCompare }) {
  // `base` = lo que dice la ruta (/pistolas → tipo pistola); la consulta solo
  // guarda lo que difiere de ella.
  const [base] = useState(() => ({
    query: initialFilter?.mode === 'search' ? initialFilter.value : '',
    tipo: initialFilter?.mode === 'tipo' ? initialFilter.value : 'all',
    avail: initialFilter?.mode === 'avail' ? initialFilter.value : 'all',
    sucursal: initialFilter?.mode === 'sucursal' ? initialFilter.value : (initialFilter?.sucursal || 'all'),
    calibre: initialFilter?.mode === 'calibre' ? initialFilter.value : 'all',
    uso: initialFilter?.mode === 'uso' ? initialFilter.value : 'all',
    marca: 'all', era: 'all', mecanismo: 'all',
    disponible: initialFilter?.mode === 'disponible' ? 'si' : 'all', // 'all' | 'si' | 'no'
  }));
  const [inicio] = useState(() => window.amxFiltrosDeUrl(busqueda, base, validosCatalogo()));
  const [query, setQuery] = useState(inicio.query);
  const buscadorRef = React.useRef(null);
  const [tipo, setTipo] = useState(inicio.tipo);
  const [avail, setAvail] = useState(inicio.avail);
  const [sucursal, setSucursal] = useState(inicio.sucursal);
  const [calibre, setCalibre] = useState(inicio.calibre);
  const [uso, setUso] = useState(inicio.uso);
  const [marca, setMarca] = useState(inicio.marca);
  const [era, setEra] = useState(inicio.era);
  const [mecanismo, setMecanismo] = useState(inicio.mecanismo);
  const [disponible, setDisponible] = useState(inicio.disponible);

  // Los criterios van DIFERIDOS (useDeferredValue): el texto y los chips cambian
  // en el mismo cuadro del toque y la lista se recalcula después, sin bloquearlo.
  const criterios = React.useDeferredValue(useMemo(
    () => ({ query, tipo, avail, sucursal, disponible, calibre, uso, marca, era, mecanismo }),
    [query, tipo, avail, sucursal, disponible, calibre, uso, marca, era, mecanismo]));

  // Conjunto filtrado por TODO excepto el precio (base para los límites dinámicos)
  const baseFiltered = useMemo(() => {
    const { query, tipo, avail, sucursal, disponible, calibre, uso, marca, era, mecanismo } = criterios;
    return window.DB.filter((a) => {
      if (tipo !== 'all' && a.tipo !== tipo) return false;
      if (avail !== 'all' && a.avail !== avail) return false;
      if (sucursal !== 'all') {
        const s = window.getArmaSucursales ? window.getArmaSucursales(a.id) : { dcam: true, otca: false };
        if (sucursal === 'DCAM' && !s.dcam) return false;
        if (sucursal === 'OTCA' && !s.otca) return false;
      }
      if (disponible !== 'all') {
        // Con una armería elegida, las existencias son las de ESA sucursal (Saulo,
        // 15-sep-2026, docs/DESIGN.md §5.9). Con «Todas», las de cualquiera.
        const inStock = window.amxTieneExistencia(a.id, sucursal);
        if (disponible === 'si' && !inStock) return false;
        if (disponible === 'no' && inStock) return false;
      }
      if (calibre !== 'all' && a.calibre !== calibre) return false;
      if (uso !== 'all' && !a.uses.includes(uso)) return false;
      if (marca !== 'all' && a.marca !== marca) return false;
      if (era !== 'all' && a.era !== era) return false;
      if (mecanismo !== 'all') {
        const m = a.mecanismo.toLowerCase();
        if (mecanismo === 'semi' && !m.includes('semi')) return false;
        if (mecanismo === 'cerrojo' && !m.includes('cerrojo')) return false;
        if (mecanismo === 'bomba' && !m.includes('bombeo')) return false;
        if (mecanismo === 'revolver' && !m.includes('revólver')) return false;
        if (mecanismo === 'sobrepuesta' && !m.includes('sobrepuesta')) return false;
      }
      if (query) {
        const q = query.toLowerCase();
        if (!a.nombre.toLowerCase().includes(q) &&
        !a.marca.toLowerCase().includes(q) &&
        !a.calibre.toLowerCase().includes(q) &&
        !a.pais.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [criterios]);

  // Límites de precio DINÁMICOS según lo filtrado; paso $1,000 y tope $100,000 («$100,000+»).
  const precios = useMemo(() => baseFiltered.map(parsePrice), [baseFiltered]);
  const rango = window.useRangoPrecio(precios, 1000, 100000, inicio.precio);
  const filtered = useMemo(() => baseFiltered.filter((a) => rango.deja(parsePrice(a))),
    [baseFiltered, rango.lo, rango.hi, rango.limites]);

  // La selección va a la dirección (la reemplaza app.jsx, sin apilar historial),
  // así volver de una ficha la recupera. Con pausa de 300 ms: al teclear no se
  // reescribe la dirección por letra (Safari limita replaceState).
  const consulta = window.amxFiltrosAUrl(Object.assign({}, criterios,
    { precio: rango.activo ? [rango.lo, rango.hi] : null }), base);
  // La consulta se le pasa a app.jsx al momento (para el historial de la flecha) y
  // la dirección se escribe con la pausa; si se sale antes, al desmontar.
  const avisar = React.useRef(onBusqueda);
  avisar.current = onBusqueda;
  const pendiente = React.useRef(null);
  React.useEffect(() => {
    if (!avisar.current) return undefined;
    avisar.current(consulta, false);
    pendiente.current = consulta;
    const t = setTimeout(() => { pendiente.current = null; avisar.current(consulta, true); }, 300);
    return () => clearTimeout(t);
  }, [consulta]);
  React.useEffect(() => () => {
    if (pendiente.current !== null && avisar.current) avisar.current(pendiente.current, true);
  }, []);

  const marcas = useMemo(() => Array.from(new Set(window.DB.map((a) => a.marca))).sort(), []);
  const filtros = useMemo(() => {
    const de = (lista) => lista.map((c) => ({ id: c.id, label: c.label }));
    return {
      tipo: { label: 'Tipo de arma', chip: 'Tipo', todos: 'Todas', opciones: de(window.CATEGORIES.tipo) },
      calibre: { label: 'Calibre', todos: 'Todos', opciones: de(window.CATEGORIES.calibre) },
      sucursal: { label: 'Armería', todos: 'Todas', opciones: [
        { id: 'DCAM', label: 'DCAM · Estado de México', corto: 'DCAM' },
        { id: 'OTCA', label: 'OTCA · Nuevo León', corto: 'OTCA' }] },
      disponible: { label: 'Disponibilidad', todos: 'Todas', opciones: [
        { id: 'si', label: 'Con existencias' }, { id: 'no', label: 'Agotadas' }] },
      uso: { label: 'Uso', todos: 'Cualquiera', opciones: de(window.CATEGORIES.uso) },
      avail: { label: 'Clasificación legal', todos: 'Todas', opciones: de(window.CATEGORIES.disponibilidad) },
      marca: { label: 'Marca', todos: 'Todas', opciones: marcas.map((m) => ({ id: m, label: m })) },
      mecanismo: { label: 'Mecanismo', todos: 'Todos', opciones: [
        { id: 'semi', label: 'Semi-auto' }, { id: 'cerrojo', label: 'Cerrojo' }, { id: 'bomba', label: 'Bombeo' },
        { id: 'revolver', label: 'Revólver' }, { id: 'sobrepuesta', label: 'Sobrepuesta' }] },
      era: { label: 'Era', todos: 'Cualquiera', opciones: [
        { id: 'clasico', label: 'Clásico' }, { id: 'moderno', label: 'Moderno' }, { id: 'vanguardia', label: 'Vanguardia' }] },
    };
  }, [marcas]);
  const valores = { tipo, calibre, sucursal, disponible, uso, avail, marca, mecanismo, era };
  const setters = { tipo: setTipo, calibre: setCalibre, sucursal: setSucursal, disponible: setDisponible,
    uso: setUso, avail: setAvail, marca: setMarca, mecanismo: setMecanismo, era: setEra };

  // «Limpiar» borra filtros, rango y búsqueda; el ✕ del buscador, solo el texto.
  const clearAll = () => {
    Object.values(setters).forEach((set) => set('all'));
    rango.reiniciar();
    setQuery('');
  };
  const activeCount = Object.values(valores).filter((v) => v !== 'all').length + (rango.activo ? 1 : 0);

  return (
    <div className="amx-catalogo">
      {/* La banda verde, solo con el buscador. Sin sticky (§5.10): en móvil el
          scroll lo lleva el cuerpo de app.jsx y `top: 50` bajaba la banda 50 px. */}
      <div className="amx-banda-busqueda amx-sobre-verde">
        <div className="amx-buscador">
          <span className="amx-buscador-lupa" aria-hidden="true">⌕</span>
          <input ref={buscadorRef} value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Nombre, marca, calibre, país..."
            aria-label="Buscar armas, marcas, calibres" />
          {query &&
            <button type="button" className="amx-buscador-borrar"
              onClick={() => { setQuery(''); buscadorRef.current && buscadorRef.current.focus(); }}
              aria-label="Borrar la búsqueda">✕</button>
          }
        </div>
      </div>

      <window.TiraFiltros uid="catalogo"
        orden={['tipo', 'calibre', 'sucursal', 'disponible', 'precio', 'mas']}
        mas={['uso', 'avail', 'marca', 'mecanismo', 'era']}
        filtros={filtros} valores={valores} onCambiar={(id, v) => setters[id](v)}
        precio={rango} formato="miles" tituloPrecio="Precio"
        conteo={{ n: filtered.length, nombres: ['arma', 'armas'] }}
        activos={activeCount} hayTexto={!!query} onLimpiar={clearAll} />

      {/* Grid de armas — ya vintage (ArmaCard = expediente) */}
      <RejillaCatalogo armas={filtered} compareIds={compareIds}
        onOpenArma={onOpenArma} toggleCompare={toggleCompare} />
    </div>);

}
window.CatalogScreen = CatalogScreen;

// ════════════════════════════════════════════════════════════════
// ARSENAL HUB — al entrar al arsenal se elige una categoría (no lista plana)
// ════════════════════════════════════════════════════════════════
// Polaroid reutilizable para secciones sin enlace de producto
// (Armería, etc.). Reusa los estilos .amx-polaroid de estilo.css y solo
// añade el onClick — la geometría (faldón, marco, giro) ya vive en CSS.
function HubPolaroid({ img, label, sub, onClick, style: extraStyle, pozoStyle }) {
  const [err, setErr] = useState(false);
  return (
    <button className="amx-polaroid amx-polaroid--hub" onClick={onClick} style={extraStyle}>
      <div className="amx-polaroid-pozo" style={pozoStyle}>
        {img && !err ? (
          <img {...window.imgResponsiva(img, 'auto, (max-width: 700px) 360px, 505px')} alt={label} loading="lazy" onError={() => setErr(true)}
            style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center' }} />
        ) : null}
        {/* Velo verde — mismo tratamiento que las fotos de HOME */}
        <div className="amx-polaroid-velo" />{
          /* Silueta/placeholder si la foto no carga */
          (err || !img) && (
            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--hair-hi)', fontSize: 30 }}>▦</div>
          )
        }
      </div>
      <div className="amx-polaroid-pie">
        {sub && <span className="amx-polaroid-datos">{sub}</span>}
        <span className="amx-polaroid-nombre">{label}</span>
      </div>
    </button>
  );
}

// ════════════════════════════════════════════════════════════════
// ARSENAL HUB — Explorador por categorías
// Misma estética que HOME: polaroids para fotos, lotería para cartas.
// ════════════════════════════════════════════════════════════════

// Giro fijo de cada polaroid de armería, distinto para que no se vean gemelas.
const ARMERIA_GIROS = ['-2.5deg', '1.8deg'];

// Fotos de los usos, en polaroid apaisada. De banco libre (licencia Pexels: uso
// comercial, sin atribución obligatoria), elegidas por Saulo el 15-sep-2026 en hoja
// de contactos. La fuente se anota aquí porque no está en ninguna otra parte:
//   domicilio — Terrance Barksdale · pexels.com/photo/gun-with-ammunition-15264966/
//   club      — Artem Zhukov · pexels.com/photo/a-person-aiming-with-a-gun-17314913/
//   caza      — Arian Fernandez · pexels.com/photo/hunter-standing-in-open-field-with-rifle-29374213/
const USO_FOTOS = {
  domicilio: 'imagenes/usos/domicilio.webp',
  club: 'imagenes/usos/club.webp',
  caza: 'imagenes/usos/caza.webp',
};

function ArsenalHubScreen({ onNav = () => {} }) {
  const vp = window.useViewport();
  const DB = window.DB || [];
  const PAD = vp.isDesktop ? 28 : 16;
  const max = { maxWidth: 1100, margin: '0 auto', width: '100%' };

  // Las cuentas (src/lib/arsenal-hub.js y los datos). Militar / Táctico no sale en el hub.
  const tipoCount = (id) => DB.filter((a) => a.tipo === id).length;
  const usoCount = (id) => (id === 'militar' ? 0 : DB.filter((a) => a.uses.includes(id)).length);
  const sucursales = window.amxArsenalSucursales(DB, window.AMX_MANUALES_SEED || []);
  const legal = window.CATEGORIES.disponibilidad
    .map((d) => ({ id: d.id, label: d.label, desc: d.desc, armas: DB.filter((a) => a.avail === d.id).length }))
    .filter((d) => d.armas > 0);
  const calibres = window.amxArsenalCalibres(DB, window.CATEGORIES.calibre, window.CALIBRES || []);

  return (
    <div style={{ ...max, padding: `8px ${PAD}px 90px` }}>
      <h1 className="amx-arsenal-titulo">
        <span>Arsenal</span>
      </h1>

      {/* ── ARMERÍA: dos polaroids con jittering ─────────────────────── */}
      <section className="amx-hub-seccion">
        <window.CintaDymo>Armería</window.CintaDymo>
        <div className="amx-arsenal-armeria">
          <HubPolaroid label="DCAM" sub="Campo Militar No. 1-D, Naucalpan"
            img="imagenes/armeria-dcam.webp" onClick={() => onNav('category', { mode: 'sucursal', value: 'DCAM' })}
            style={{ '--giro': ARMERIA_GIROS[0], width: '100%' }} />
          <HubPolaroid label="OTCA" sub="Nuevo León"
            img="imagenes/armeria-otca.webp" onClick={() => onNav('category', { mode: 'sucursal', value: 'OTCA' })}
            style={{ '--giro': ARMERIA_GIROS[1], width: '100%' }} />
        </div>
      </section>

      {/* ── DISPONIBILIDAD: la tarjeta de almacén, un renglón por sucursal ─ */}
      <section className="amx-hub-seccion">
        <window.CintaDymo>Disponibilidad</window.CintaDymo>
        <window.AlmacenSucursales filas={sucursales} movil={vp.isMobile}
          onAbrir={(sigla) => onNav('category', { mode: 'disponible', value: 'si', sucursal: sigla })} />
      </section>

      {/* ── CLASIFICACIÓN LEGAL: los sellos sobre la hoja de oficio ────── */}
      <section className="amx-hub-seccion">
        <window.CintaDymo>Clasificación legal</window.CintaDymo>
        <window.HojaClasificacion filas={legal}
          onAbrir={(id) => onNav('category', { mode: 'avail', value: id })} />
      </section>

      {/* ── TIPO DE ARMA: lotería con ilustración completa + accesorios ──── */}
      <section className="amx-hub-seccion">
        <window.CintaDymo>Tipo de arma</window.CintaDymo>
        <div className="amx-arsenal-loteria-mesa">
          {window.CATEGORIES.tipo.map((c) => {
            const cuenta = tipoCount(c.id);
            return cuenta
              ? <window.CartaLoteria key={c.id} nombre={c.label} cuenta={cuenta} unidad="armas"
                  ilustracion={`imagenes/carta-${c.id}.webp`}
                  onClick={() => onNav('category', { mode: 'tipo', value: c.id })} />
              : null;
          })}
          {/* Accesorios en la misma mesa */}
          {window.HomeAccesoriosSection &&
            <window.HomeAccesoriosSection onNav={onNav} />
          }
        </div>
      </section>

      {/* ── USO: polaroids apaisadas, solo con el nombre ───────────────── */}
      <section className="amx-hub-seccion">
        <window.CintaDymo>Uso</window.CintaDymo>
        <ul className="amx-hub-usos">
          {window.CATEGORIES.uso.filter((u) => usoCount(u.id)).map((u, i) => (
            <li key={u.id}>
              <button type="button" className="amx-polaroid amx-polaroid--apaisada amx-hub-uso"
                style={{ '--giro': (window.GIROS_COPIA || [])[i % 5] }}
                onClick={() => onNav('category', { mode: 'uso', value: u.id })}>
                <span className="amx-polaroid-pozo">
                  {USO_FOTOS[u.id] && <img src={USO_FOTOS[u.id]} alt="" loading="lazy" />}
                  <span className="amx-polaroid-velo" />
                </span>
                <span className="amx-polaroid-pie">
                  <span className="amx-polaroid-nombre">{u.label}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      {/* ── CALIBRE: el mostrador que se desliza, cartuchos a escala ─────── */}
      <section className="amx-hub-seccion">
        <window.CintaDymo>Calibre</window.CintaDymo>
        <window.MostradorCalibres calibres={calibres}
          onAbrir={(id) => onNav('category', { mode: 'calibre', value: id })} />
      </section>

      {/* ── VER TODO ───────────────────────────────────────────────── */}
      <button className="amx-arsenal-ver-todo" onClick={() => onNav('category', { mode: 'all' })}>
        ▤ Ver todas las armas ({DB.length})
      </button>
    </div>
  );
}
window.ArsenalHubScreen = ArsenalHubScreen;

// ════════════════════════════════════════════════════════════════
// HOME — Bloque de entrevista en la portada
// ════════════════════════════════════════════════════════════════
function HomeEntrevistaBloque() {
  const A = window.AMX_ENTREVISTA;
  if (!A || !A.preguntas || !A.preguntas.length) return null;

  return (
    <section className="amx-hent" aria-labelledby="hent-tit">
      <h2 id="hent-tit" className="amx-hent-tit">Contesta unas preguntas y conoce si cumples los requisitos</h2>
      <window.EntrevistaCuerpo modoPortada />
    </section>
  );
}
window.HomeEntrevistaBloque = HomeEntrevistaBloque;
