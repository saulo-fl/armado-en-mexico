// Armado en México — Copyright (C) 2026 Saulo Flores León
// SPDX-License-Identifier: AGPL-3.0-or-later
// Software libre bajo AGPL-3.0. Sujeto además a los términos adicionales
// (§7 c, e) de TERMINOS-ADICIONALES.md, en la raíz del repositorio.

// Armado en México — Store (persistencia en localStorage)
// Mantiene catálogo, colas de moderación, contenido editable de páginas y auth admin.
// Compartido entre app pública y admin via mismo origen + localStorage.

(function(){
  const K = {
    armas:       'amx_armas_v2',
    pages:       'amx_pages_v4',
    rejected:    'amx_rejected_v2',
    // v3 desde nov-2026: la v2 guardaba el blob de visitas de TODO el sitio que mandaba el
    // servidor (~500 KB que se parseaban en cada ficha abierta). Ahora solo las de este
    // navegador, como respaldo sin backend; el ranking real llega en masVisitadas.
    visits:      'amx_visits_v3',
    masVisitadas:'amx_masvisitadas_v1',
    priceHist:   'amx_priceHist_v2',
    promos:      'amx_promos_v2',
    favorites:   'amx_favorites_v2',
    reviewsQueue:'amx_reviewsq_v1',
    reports:     'amx_reports_v1',
    appConfig:   'amx_appconfig_v2',
    manuales:    'amx_manuales_v2',
  };

  const DEFAULT_APP_CONFIG = {
    logo: 'logo.png',        // borrador de logo (reemplazable desde admin)
    logoText: 'ARMADO en MX', // texto del header (si no hay logo)
    teamName: 'Armas M&S',   // nombre del equipo para "Favoritos de"
  };

  // limpia versiones anteriores para evitar que un catálogo viejo (con URLs rotas) se quede atascado.
  // Las colas de «Proponer arma» y «Sugerir cambios» (_v2) se retiraron el 13-sep-2026.
  try {
    // amx_admin_v2 guardaba la contraseña local del admin, retirada el
    // 19-oct-2026: se borra para que no quede en ningún navegador.
    // amx_reviews_v1 era la copia de las reseñas aprobadas que traía /api/state; desde el
    // 6-dic-2026 (#529) se piden por ficha a /api/resenas y no se guardan.
    ['amx_reviews_v1', 'amx_armas_v1','amx_pending_v1','amx_pages_v1','amx_admin_v1','amx_rejected_v1','amx_visits_v1','amx_priceHist_v1','amx_promos_v1','amx_suggestions_v1',
     'amx_pending_v2','amx_suggestions_v2','amx_admin_v2','amx_visits_v2']
      .forEach(k => { try { localStorage.removeItem(k); } catch(e) {} });
  } catch(e) {}

  const DEFAULT_PROMOS = [
    {
      id: 'p1',
      eyebrow: '◆ ENCICLOPEDIA TÁCTICA · 2026',
      title: 'Conoce las armas legales en México',
      subtitle: 'Catálogo divulgativo con información oficial DCAM-SEDENA.',
      cta: 'Explorar arsenal',
      ctaTarget: 'catalog',
      bgImage: '',
      bgColor: '#12302A',
      accent: '#DDD5C4',
    },
  ];

  // ── INVENTARIOS OFICIALES (PDFs versionados en el repo) ──────────────
  // Fuente de verdad en data-precios.js (window.AMX_MANUALES_SEED). El
  // arreglo de abajo es solo respaldo por si ese archivo no cargó.
  const DEFAULT_MANUALES = (window.AMX_MANUALES_SEED && window.AMX_MANUALES_SEED.length)
    ? window.AMX_MANUALES_SEED
    : [
    {
      id: 'man_dcam_2025_10_03',
      nombre: 'Existencias de armas DCAM · 3 de octubre 2025',
      fecha: '2025-10-03',
      url: 'inventarios/dcam-existencias-2025-10-03.pdf',
      fileName: 'dcam-existencias-2025-10-03.pdf',
      addedAt: '2025-10-03T12:00:00.000Z',
      primary: true,
    },
  ];
  // Historial de precios sembrado por arma (window.AMX_PRICE_HISTORY_SEED)
  const PRICE_HISTORY_SEED = window.AMX_PRICE_HISTORY_SEED || {};

  const DEFAULT_PAGES = {
    faq: [
      { tema: 'Traumáticas', q: '¿Necesito permiso de la SEDENA para una arma traumática?', a: 'No. Las armas traumáticas (HDP 50, Secure 68P y HDX 68) son dispositivos menos letales accionados por gas CO₂; al no usar pólvora no son armas de fuego y, conforme al Artículo 13 de la LFAFE —que permite dispositivos de hasta 140 Joules de energía—, no requieren permiso ni registro ante la SEDENA. Puedes adquirirlas siendo mayor de edad.' },
      { tema: 'Traumáticas', q: '¿Puedo adquirir una arma traumática directamente con ustedes?', a: 'Sí. Las armas traumáticas son los únicos tres modelos de armamento que comercializamos y puedes adquirirlas directamente en armasmys.com, sin trámite ante la SEDENA. Las armas de fuego del resto de la app se muestran solo con fines informativos y de transparencia.' },
      { tema: 'Traumáticas', q: '¿Las armas traumáticas son legales en todo México?', a: 'Su posesión es legal para mayores de edad por estar muy por debajo del límite de 140 Joules del Artículo 13 de la LFAFE (desarrollan entre 13 y 40 Joules). No obstante, el Artículo 12 remite a los códigos penales de cada estado, por lo que las reglas de traslado pueden variar: algunos estados (como Morelos) reconocen la defensa personal como fin lícito y otros (como la CDMX) exigen acreditar un motivo lícito. Verifica la normativa local antes de trasladarla o usarla.' },
      { tema: 'Canales', q: '¿Puedo comprar un arma en cualquier tienda?', a: 'No. En México un arma de fuego solo puede adquirirse por los canales oficiales: la DCAM (Dirección de Comercialización de Armamento y Municiones de la SEDENA), en el Campo Militar No. 1-D, en Naucalpan, Estado de México (Av. Industria Militar 1111, Col. Lomas de Tecamachalco), y la OTCA, en Monterrey, N.L., que solo atiende al público que radica en Coahuila, Nuevo León, San Luis Potosí y Tamaulipas. Son instituciones distintas: la DCAM no tiene sede en Monterrey.' },
      { tema: 'Costos', q: '¿Cuánto cuesta tramitar el permiso?', a: 'Las cuotas las fija la Ley Federal de Derechos y se actualizan cada 1 de enero. En 2026, el permiso extraordinario para la adquisición de armas de fuego, cartuchos y accesorios (DEFENSA-02-040) cuesta $490 MXN, y el registro de cada arma (DEFENSA-02-062), $201 MXN. Se pagan en el banco con la hoja de ayuda e5cinco y no incluyen el precio del arma.' },
      { tema: 'Calibres', q: '¿Qué calibres puedo tener como civil?', a: 'Para la protección del domicilio, el instructivo del permiso DEFENSA-02-040 fija como calibre máximo, en pistola, el .380 (sin las .38 Súper y .38 Comando ni las de 9 mm) y, en revólver, el .38 Especial (sin el .357 Magnum). La Ley Federal de Armas de Fuego y Explosivos, en las fracciones I y II de su art. 9o., exceptúa además en pistola los calibres .357, .22 Magnum, Hornet y TCM. Las escopetas (hasta calibre 12, con cañón de 635 mm o más) y los rifles de repetición o semiautomáticos no convertibles en automáticos, con las excepciones de calibre que fija la Ley, se autorizan a quienes practican tiro y cacería inscritos en un club o asociación acreditado ante la Secretaría de la Defensa Nacional (art. 10); los ejidatarios, comuneros y jornaleros del campo pueden poseer un rifle .22 o una escopeta (art. 9o.). La Ley Federal de Armas de Fuego y Explosivos reserva las pistolas 9 mm Parabellum al uso exclusivo de la Fuerza Armada Permanente (art. 11); para socios de clubes de tiro y cacería, las pistolas que menciona son las de calibre .22, las de .38 con fines de tiro olímpico o de competencia y las de .380 (art. 10).' },
      { tema: 'Portación', q: '¿Puedo portar mi arma en la vía pública?', a: 'Por regla general NO. El permiso extraordinario de adquisición (DEFENSA-02-040) autoriza la posesión en tu domicilio, no la portación. La portación requiere licencia particular individual de portación (DEFENSA-02-025; muy restrictiva, casi nunca otorgada) o pertenecer a corporación de seguridad con licencia colectiva. Desde el 21 de noviembre de 2026, el Reglamento de la Ley pide para esa licencia un examen médico, un examen psicológico, un examen toxicológico, constancias de antecedentes no penales federal y estatal, y un escrito con las razones por las que necesitas portarla (art. 38).' },
      { tema: 'Exclusivo', q: '¿Por qué hay armas que solo puede tener el ejército?', a: 'La Ley Federal de Armas de Fuego clasifica como uso exclusivo de fuerzas armadas todos los fusiles automáticos, calibres militares de alto poder, explosivos, y subfusiles. Los civiles no pueden poseerlos bajo ninguna circunstancia.' },
      { tema: 'Registro', q: '¿Cuántas armas puedo tener registradas?', a: 'Depende de la modalidad en que se registra cada arma. En protección de domicilio, que no exige pertenecer a un club, la Secretaría de la Defensa Nacional autoriza un arma corta: una pistola de calibre no superior al .380 o un revólver de calibre no superior al .38 Especial. A quien practica tiro y cacería inscrito en un club o asociación acreditado ante la Secretaría, la Ley Federal de Armas de Fuego y Explosivos faculta a la Secretaría a autorizarle hasta 10 armas, en la combinación que quiera de los tipos que enumera su artículo 10 y con los límites de calibre de ese artículo, y a determinar en cada caso la cantidad y el tipo (art. 19). Por actividad, el permiso extraordinario para transportarlas (DEFENSA-02-045) autoriza 10 armas en tiro y en competencia, y nueve armas largas y una corta calibre .22 en cacería. Según la pregunta frecuente 7 del Registro Federal de Armas, un trámite de compra queda «en anomalías» si en el sistema aparecen más de 10 armas registradas a nombre del solicitante; para continuarlo hay que pedir por escrito la actualización del registro, con copia de las bajas de las armas que ya no se poseen. Los ejidatarios, comuneros y jornaleros del campo pueden poseer un rifle .22 o una escopeta y, además, un arma corta en su domicilio. Coleccionistas registrados pueden tener más con el permiso para coleccionista o museo de armas de fuego (DEFENSA-02-032), cuya lista oficial de requisitos pide una relación de la colección con un mínimo de 6 armas registradas (el Reglamento de noviembre de 2026 define la colección como «dos o más armas» y no repite ese mínimo: confírmalo en ventanilla); cada arma nueva para la colección requiere autorización de la Secretaría (art. 22 de la Ley). El Reglamento de la Ley, vigente desde el 21 de noviembre de 2026, pide justificar la necesidad cuando en un mismo domicilio se manifiestan más de dos armas para seguridad y legítima defensa (art. 34).' },
      { tema: 'Municiones', q: '¿Las balas se compran igual?', a: 'En la DCAM, la tabla de requisitos para personal civil distingue por cartucho y modalidad. Cartucho para escopeta (12, 16 y 20 GA y .410), para protección a domicilio o parcela: la hoja de manifestación de registro del arma y una identificación oficial vigente. Cartucho de fuego anular (.22 LR y .22 Short), para actividades cinegéticas, tiro deportivo y caza: lo mismo, más el Volante de Adquisición de Cartuchos del mes, expedido por tu club, y la credencial vigente del club. Cartucho de alto poder y de fuego central (por ejemplo .223, 30-06, .308, .380 y .38 Special): el permiso extraordinario de adquisición vigente y una identificación oficial vigente. Los requisitos de la DCAM para personal militar incluyen además «Cartuchos para Uso Exclusivo de las Fuerzas Armadas: Calibre superior a 9 mm», que no figuran en los de personal civil. Con el permiso extraordinario, las cantidades autorizadas son hasta 1,000 cartuchos por persona para escopeta (12, 16, 20, 28 y .410), hasta 500 por persona para pistolas o rifles calibre .22 (salvo Magnum, Hornet o TCM) y hasta 200 por cada calibre registrado para las otras armas permitidas; se pueden volver a solicitar 1 año después de adquirir lo autorizado en el último permiso en protección a domicilio o parcela, 3 meses después en actividades cinegéticas y 1 mes después en tiro deportivo. Los cartuchos de punta suave, punta hueca o expansivos solo se autorizan a personal militar y a quien tenga licencia de caza y esté inscrito en un club o asociación de caza registrado (art. 75 del Reglamento de la Ley).' },
      { tema: 'Robo', q: '¿Qué pasa si me roban mi arma?', a: 'Tienes 10 días para avisar por escrito a la Secretaría de la Defensa Nacional, adjuntando la Hoja de Manifestación del arma (art. 27 del Reglamento de la Ley, vigente desde el 21 de noviembre de 2026). Primero denuncia el robo o extravío ante el Ministerio Público, porque la denuncia se exhibe al dar el aviso. Después preséntate en el módulo del Registro Federal de Armas de Fuego más cercano a tu domicilio con original y copia de tu identificación vigente con fotografía, comprobante de domicilio y CURP, la copia certificada del acta levantada ante el Ministerio Público (con los datos del arma tal como vienen en su manifestación) y la hoja rosa del registro, la credencial o la copia certificada. No avisar a tiempo tiene sanción administrativa, y puede acarrear responsabilidad legal si el arma es utilizada en un delito. El mismo plazo de 10 días aplica si el arma se destruye, la vendes o te la aseguran o decomisan.' },
      { tema: 'Venta', q: '¿Puedo vender o regalar mi arma a otra persona?', a: 'Sí, pero solo con un permiso extraordinario de la Secretaría de la Defensa Nacional. Desde el 21 de noviembre de 2026, el Reglamento de la Ley (art. 82) pide solicitarlo por escrito y hacer el trámite en persona en la Oficina del Registro Federal de Armas de Fuego y Control de Explosivos más cercana a tu domicilio, presentando el arma descargada y, entre otros documentos, la Hoja de Manifestación, identificación, CURP, comprobante de domicilio, constancia de trabajo, constancias de antecedentes no penales federal y estatal, y certificados médico y psicológico. La venta, donación o permuta solo puede hacerse después de un año de haber registrado el arma. Quienes intervienen en la operación responden de cualquier incumplimiento, y hacerla fuera de estas reglas se sanciona conforme a la Ley.' },
      { tema: 'Domicilio', q: '¿Qué hago si me cambio de casa?', a: 'Avisar a la Secretaría de la Defensa Nacional dentro de los 30 días naturales siguientes al cambio, para que actualice el domicilio de tus armas registradas; si no lo haces, se inicia un procedimiento para sancionarte (art. 13 del Reglamento de la Ley, vigente desde el 21 de noviembre de 2026). Para trasladar las armas al domicilio nuevo existe además el permiso extraordinario de transportación por cambio de domicilio (DEFENSA-02-046).' },
      { tema: 'Términos', q: '¿Cuál es la diferencia entre Licencia y Permiso?', a: 'Para comprar y tener un arma, una persona física tramita el permiso extraordinario para la adquisición de armas de fuego, cartuchos y accesorios (DEFENSA-02-040) y registra cada arma (DEFENSA-02-062). Las licencias son para la portación: la licencia particular individual de portación (DEFENSA-02-025) y las colectivas, para cuerpos de seguridad pública (licencia oficial colectiva) y para empresas de seguridad privada (licencia particular colectiva de portación).' },
    ],
    about: {
      eyebrow: '◆ ACERCA DE',
      title: 'Armado en México',
      mision: 'Divulgar de forma rigurosa la información técnica, histórica y legal sobre las armas de fuego disponibles para civiles en México. Una enciclopedia para el coleccionista, el deportista, el cazador, el aficionado y el ciudadano responsable.',
      autor: 'Saulo Flores',
      empresa: 'Armas M&S',
      bio: 'Catálogo mantenido con base en información oficial de DCAM, SEDENA y publicaciones técnicas de los fabricantes.',
      foto: 'imagenes/saulo-flores.webp', // URL de foto del autor
      aviso: 'Las armas de fuego de este catálogo se muestran únicamente con fines informativos y de transparencia; no se intermedia en su adquisición, que solo puede realizarse por los canales oficiales (DCAM u OTCA). Las únicas que comercializamos directamente son las tres armas traumáticas (menos letales), disponibles en armasmys.com.',
      disclaimerOficial: 'Armas M&S no forma parte de SEDENA, DCAM ni de ninguna dependencia del gobierno mexicano. No comercializamos armas de fuego, municiones ni accesorios para ellas: las armas de fuego se muestran solo con fines informativos y de transparencia. Lo único que comercializamos directamente son las tres armas traumáticas menos letales. Tampoco emitimos licencias, permisos ni trámites administrativos. Armas M&S no presta servicios jurídicos por sí mismo: la asesoría legal sobre el proceso SEDENA es prestada de forma independiente por un abogado externo especializado, bajo su propia cédula profesional. Nuestra función se limita a facilitar el contacto entre el interesado y dicho profesional; los honorarios y términos se acuerdan directamente con el abogado.',
    },
  };

  function read(k, fallback) {
    try {
      const v = localStorage.getItem(k);
      return v == null ? fallback : JSON.parse(v);
    } catch (e) {
      console.warn('[Store] error reading', k, e);
      return fallback;
    }
  }
  function write(k, v) {
    try { localStorage.setItem(k, JSON.stringify(v)); return true; }
    catch (e) { console.warn('[Store] error writing', k, e); return false; }
  }

  // ── Rutas de imagen del seed (data.js) ───────────────────────────────
  // Se capturan al cargar, ANTES de que init() o hydrate() sobrescriban
  // window.DB, para poder reparar catálogos guardados que quedaron con
  // rutas anteriores a la conversión a WebP.
  const SEED_IMG = {};
  (window.DB || []).forEach(s => { if (s && s.img) SEED_IMG[s.id] = s.img; });

  // Repara la imagen de un arma guardada cuando esta vacia, es un placeholder
  // SVG, o apunta a una ruta local distinta de la del seed. Devuelve true si la
  // cambio.
  //
  // En las rutas locales MANDA EL SEED, y no es un capricho: el dominio "armas"
  // vive en D1 y su catalogo pisa a window.DB al hidratar, asi que cambiar una
  // foto en data.js no llegaria a quien ya haya visitado el sitio. Comparar
  // contra SEED_IMG hace que cualquier cambio de foto se propague solo. Antes
  // solo se reparaban las extensiones .jpg/.png de la epoca anterior a WebP, y
  // un .webp cambiado se quedaba viejo para siempre.
  //
  // No toca URLs remotas configuradas desde el admin (no empiezan por
  // "imagenes/"), ni armas que no esten en el seed.
  // ponytail: el admin no puede apuntar un arma a otra ruta LOCAL, se le
  // revertiria al seed. Si hiciera falta, marcar esas ediciones con una
  // bandera en el propio registro.
  function fixArmaImg(a) {
    if (!a || !SEED_IMG[a.id]) return false;
    const img = a.img;
    // «Vacía» es tanto el `data:` URI del placeholder viejo como la silueta de
    // tipo que `armaPlaceholder` asigna ahora: ninguna es una foto del arma, y
    // si el seed tiene una de verdad debe ganar.
    const vacia = !img || (typeof img === 'string' &&
      (img.startsWith('data:image/svg+xml') || img.indexOf('/silueta-') >= 0));
    const stale = typeof img === 'string' && img.startsWith('imagenes/') && img !== SEED_IMG[a.id];
    if (vacia || stale) { a.img = SEED_IMG[a.id]; return true; }
    return false;
  }

  // ── BACKEND COMPARTIDO (Cloudflare Pages Functions + D1) ─────────────
  // La app sigue 100% funcional SIN backend: si /api no responde (GitHub
  // Pages, file://, o antes de aprovisionar D1) opera en modo offline con
  // los seeds + localStorage, igual que antes. Cuando hay backend vivo, este
  // es la fuente compartida: hidratamos al arrancar (GET /api/state) y
  // empujamos los cambios — admin con PUT (protegido por Cloudflare Access),
  // público con POST /append (el server hace el merge atómico).
  // El render de la app es síncrono y NO cambia: la hidratación solo
  // refresca el cache (localStorage) y dispara _notify() para re-renderizar.
  const REMOTE = {
    enabled: (typeof fetch === 'function' && typeof location !== 'undefined' && /^https?:$/.test(location.protocol || '')),
    base: (typeof location !== 'undefined' ? location.origin : '') + '/api',
    ok: false, // true tras una hidratación o escritura exitosa (backend vivo)
  };
  // dominio → clave de localStorage (mismo nombre; 'admin' NO se sincroniza)
  const DOMAIN_K = {
    armas: K.armas, pages: K.pages, promos: K.promos, favorites: K.favorites,
    appConfig: K.appConfig, manuales: K.manuales, priceHist: K.priceHist,
    rejected: K.rejected,
    visits: K.visits, masVisitadas: K.masVisitadas,
    reviewsQueue: K.reviewsQueue, reports: K.reports,
  };
  const SYNCABLE = Object.keys(DOMAIN_K);
  // Dominios que el servidor escribe (público por /append, admin por /admin/moderar).
  // El navegador nunca los sube ni los ignora vacíos: manda el servidor.
  // Espejo de DOMINIOS_MODERADOS en functions/api/_lib.js (lo vigila store-moderar.test.mjs).
  const DEL_SERVIDOR = ['reviewsQueue', 'rejected', 'reports', 'visits', 'masVisitadas'];
  // Versión (ETag) del último snapshot público aplicado entero. Si /api/state responde con la
  // misma, no se vuelve a parsear ni a reescribir localStorage (~360 KB en cada carga). El
  // snapshot del admin no trae ETag: siempre se aplica y borra esta marca.
  const K_STATE_ETAG = 'amx_state_etag_v1';

  // Reseñas de cada ficha leídas de GET /api/resenas (#529), por 'tipo:id':
  // { up, down, total, lista, siguiente, error, cargando }. Vive solo en memoria: la API
  // ya responde con caché de 60 s. Es la única fuente: /api/state ya no trae reseñas.
  const _opiniones = {};
  const OPINIONES_POR_PAGINA = 5;

  const _putTimers = {};
  // Empuje de admin: reemplaza el blob completo del dominio (debounced).
  function adminSync(domain) {
    if (!REMOTE.enabled || !REMOTE.ok) return;
    const k = DOMAIN_K[domain]; if (!k) return;
    clearTimeout(_putTimers[domain]);
    _putTimers[domain] = setTimeout(() => {
      const body = localStorage.getItem(k); if (body == null) return;
      fetch(REMOTE.base + '/admin/state/' + domain, {
        method: 'PUT', headers: { 'Content-Type': 'application/json' },
        body, credentials: 'include',
      }).catch(() => {});
    }, 400);
  }
  // Escritura pública por append (un item; el server hace el merge).
  function publicAppend(domain, item) {
    if (!REMOTE.enabled || !REMOTE.ok) return;
    fetch(REMOTE.base + '/append/' + domain, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(item), credentials: 'include',
    }).catch(() => {});
  }
  // Hidratación: trae el snapshot compartido y refresca el cache local.
  async function hydrate() {
    if (!REMOTE.enabled) return false;
    try {
      const res = await fetch(REMOTE.base + '/state', { credentials: 'include' });
      if (!res.ok) return false;            // 404 (sin Functions) → modo offline
      const etag = (res.headers && typeof res.headers.get === 'function') ? res.headers.get('ETag') : null;
      // Misma versión que la última aplicada (y el catálogo sigue en caché) → nada que hacer.
      if (etag && etag === localStorage.getItem(K_STATE_ETAG) && localStorage.getItem(K.armas)) {
        REMOTE.ok = true;
        return true;
      }
      const data = await res.json();
      REMOTE.ok = true;                     // backend vivo (aunque venga {})
      let todoEscrito = true;
      Object.keys(data || {}).forEach((domain) => {
        const k = DOMAIN_K[domain]; if (!k) return;
        const val = data[domain];
        if (val == null) return;            // dominio aún no sembrado en D1 → conserva seed
        // Un array vacío NO es un estado que deba propagarse. Si se aceptara, un
        // 'armas: []' en D1 (p. ej. una importación de CSV fallida del admin, que
        // hace saveArmas([]) y lo sincroniza) vaciaría el catálogo de TODOS los
        // visitantes: write() cachearía el vacío y, en la carga siguiente, init()
        // vería la clave presente y volvería a leer []. No se recupera solo — hay
        // que borrar localStorage a mano. Ante la duda, conserva el seed.
        // Excepción: los dominios del servidor SÍ pueden estar vacíos (cola vaciada,
        // reseña retirada); si no, el navegador seguiría mostrando lo ya borrado.
        if (Array.isArray(val) && val.length === 0 && !DEL_SERVIDOR.includes(domain)) return;
        if (domain === 'armas' && Array.isArray(val)) {
          // Reparar ANTES de cachear: getArmas() lee de localStorage, no de
          // window.DB, así que escribir primero dejaba el cache (y de ahí el
          // admin, y de ahí el siguiente PUT a D1) con las rutas de imagen viejas.
          val.forEach((a) => { fixArmaImg(a); if (!a.img) a.img = window.armaPlaceholder(a); });
          window.DB.length = 0;
          val.forEach((a) => window.DB.push(a));
        }
        if (!write(k, val)) todoEscrito = false;
      });
      // Solo se recuerda la versión si TODO quedó guardado (p. ej. sin cuota llena); si no,
      // la siguiente carga vuelve a aplicar el snapshot completo.
      try {
        if (etag && todoEscrito) localStorage.setItem(K_STATE_ETAG, etag);
        else localStorage.removeItem(K_STATE_ETAG);
      } catch (e) {}
      Store._notify();
      return true;
    } catch (e) { return false; }           // offline
  }

  const Store = {
    // ─── INIT ─────────────────────────────────────────────
    init() {
      // si no hay armas guardadas, sembrar con DB seed
      if (!localStorage.getItem(K.armas)) {
        write(K.armas, window.DB);
      } else {
        // override window.DB con el array guardado
        const saved = read(K.armas, window.DB);
        // Migración: repara imágenes vacías, placeholder SVG o con ruta
        // anterior a WebP, usando la del seed (data.js) — ver fixArmaImg.
        let migrated = 0;
        saved.forEach(a => {
          if (fixArmaImg(a)) migrated++;
          if (!a.img) a.img = window.armaPlaceholder(a);
        });
        if (migrated > 0) {
          write(K.armas, saved);
          console.log('[Store] migración imágenes:', migrated, 'armas actualizadas con fotos reales');
        }
        // mantener referencia: vaciar y rellenar
        window.DB.length = 0;
        saved.forEach(a => window.DB.push(a));
      }
      // sembrar páginas si no existen
      if (!localStorage.getItem(K.pages)) write(K.pages, DEFAULT_PAGES);
      if (!localStorage.getItem(K.rejected)) write(K.rejected, []);
      if (!localStorage.getItem(K.visits)) write(K.visits, {});
      if (!localStorage.getItem(K.priceHist)) write(K.priceHist, {});
      if (!localStorage.getItem(K.promos)) write(K.promos, DEFAULT_PROMOS);
      if (!localStorage.getItem(K.favorites)) write(K.favorites, []);
      if (!localStorage.getItem(K.reviewsQueue)) write(K.reviewsQueue, []);
      if (!localStorage.getItem(K.reports)) write(K.reports, []);
      if (!localStorage.getItem(K.appConfig)) write(K.appConfig, DEFAULT_APP_CONFIG);
    },

    // ─── ARMAS ────────────────────────────────────────────
    getArmas() { return read(K.armas, window.DB); },
    saveArmas(arr) {
      write(K.armas, arr);
      window.DB.length = 0;
      arr.forEach(a => {
        if (!a.img) a.img = window.armaPlaceholder(a);
        window.DB.push(a);
      });
      Store._notify();
      adminSync('armas');
    },
    upsertArma(arma) {
      const arr = this.getArmas();
      if (!arma.id) {
        const maxId = arr.reduce((m, a) => Math.max(m, a.id || 0), 0);
        arma.id = maxId + 1;
      }
      const idx = arr.findIndex(a => a.id === arma.id);
      // si cambió el precio, guardar en historial
      const prev = idx >= 0 ? arr[idx] : null;
      if (arma.priceExact && (!prev || prev.priceExact !== arma.priceExact)) {
        this.addPriceHistory(arma.id, arma.priceExact, prev ? prev.priceExact : null);
      }
      if (idx >= 0) arr[idx] = arma;
      else arr.push(arma);
      this.saveArmas(arr);
      return arma;
    },
    deleteArma(id) {
      const arr = this.getArmas().filter(a => a.id !== id);
      this.saveArmas(arr);
    },

    // ─── FAVORITOS (curados por admin) ──────────────────────
    getFavorites() { return read(K.favorites, []); },
    setFavorites(ids) { write(K.favorites, (ids || []).map(Number).filter(Boolean)); Store._notify(); adminSync('favorites'); },
    toggleFavorite(id) {
      const f = this.getFavorites();
      this.setFavorites(f.includes(id) ? f.filter(x => x !== id) : [...f, id]);
    },
    getFavoriteArmas() {
      const armas = this.getArmas();
      return this.getFavorites().map(id => armas.find(a => a.id === id)).filter(Boolean);
    },

    // ─── OPINIONES (recomienda sí/no + reseña escrita) ─────
    // Sustituyen a las estrellas de 1-5 (retiradas en ago-2026). Una opinión
    // SIN reseña no existe: el texto es lo que el moderador juzga y lo que da
    // derecho a contar en el agregado.
    //
    // Dos sitios a propósito:
    //   tabla `resenas`  → aprobadas. PÚBLICO, sin correo. De aquí sale el agregado
    //                      (GET /api/resenas, por ficha; GET /api/admin/resenas, el panel).
    //   reviewsQueue     → pendientes. PRIVADO (ver functions/api/state.js).
    // Un solo sitio con un flag `approved` filtrado en cliente publicaría el
    // texto sin moderar en una URL abierta.
    //
    // { up, down, total, lista, siguiente, cargada, error, cargando } — lista de más reciente a
    // más antigua, de 5 en 5. `cargada` es false hasta que llega la primera página: entonces
    // no hay conteo que enseñar (mejor nada que «0 opiniones» mientras carga).
    getOpiniones(tipo, entidadId) {
      const c = _opiniones[tipo + ':' + Number(entidadId)];
      if (c && c.lista) {
        return { up: c.up, down: c.down, total: c.total, lista: c.lista, siguiente: c.siguiente,
          cargada: true, error: !!c.error, cargando: !!c.cargando };
      }
      return { up: 0, down: 0, total: 0, lista: [], siguiente: null,
        cargada: false, error: !!(c && c.error), cargando: !!(c && c.cargando) };
    },
    // Panel: todas las publicadas (GET /api/admin/resenas). { ok, lista } o { ok: false, error }.
    async resenasPublicadas() {
      if (!REMOTE.enabled) return { ok: false, status: 0, error: 'sin_backend' };
      try {
        const res = await fetch(REMOTE.base + '/admin/resenas', { credentials: 'include' });
        let data = {};
        try { data = await res.json(); } catch (e) {}
        return res.ok && Array.isArray(data.lista)
          ? { ok: true, lista: data.lista }
          : { ok: false, status: res.status, error: data.error || 'http_' + res.status };
      } catch (e) { return { ok: false, status: 0, error: 'sin_conexion_o_sesion' }; }
    },
    // Pide la primera página de reseñas de la ficha (o la siguiente, con `mas`). No lanza:
    // si falla, marca `error` y la ficha sigue con lo que tenía. Una sola petición a la vez.
    async cargarOpiniones(tipo, entidadId, mas) {
      if (!REMOTE.enabled) return;
      const clave = tipo + ':' + Number(entidadId);
      const c = _opiniones[clave] || (_opiniones[clave] = {});
      if (c.cargando) return c.cargando;
      if (mas ? !(c.lista && c.siguiente) : !!c.lista) return;
      const url = REMOTE.base + '/resenas?tipo=' + encodeURIComponent(tipo) + '&id=' + Number(entidadId) +
        '&n=' + OPINIONES_POR_PAGINA + (mas ? '&antes=' + encodeURIComponent(c.siguiente) : '');
      c.cargando = (async () => {
        try {
          const res = await fetch(url);
          const j = res.ok ? await res.json() : null;
          if (!j || !Array.isArray(j.lista)) throw new Error('respuesta ' + res.status);
          c.lista = mas ? c.lista.concat(j.lista) : j.lista;
          c.up = Number(j.up) || 0;
          c.down = Number(j.down) || 0;
          c.total = Number(j.total) || 0;
          c.siguiente = j.siguiente || null;
          c.error = false;
        } catch (e) {
          c.error = true;
        } finally {
          c.cargando = null;
          Store._notify();
        }
      })();
      Store._notify();
      return c.cargando;
    },
    // Envía a la cola de moderación. Devuelve false si no cumple el mínimo
    // (el servidor vuelve a comprobarlo: ver mergeAppend en functions/api/_lib.js).
    // Async desde el 30-nov-2026 (#530): espera al servidor y devuelve { ok, status, error }.
    // Antes la pantalla decía «en revisión» aunque el servidor rechazara o no respondiera.
    async addReview(rev) {
      const texto = String((rev && rev.texto) || '').trim();
      if (texto.length < 100 || texto.length > 1200) return { ok: false, status: 0, error: 'texto_invalido' };
      if (typeof rev.recomienda !== 'boolean') return { ok: false, status: 0, error: 'recomienda_invalido' };
      const item = {
        tipo: rev.tipo, entidadId: Number(rev.entidadId),
        entidadNombre: String(rev.entidadNombre || ''),
        recomienda: rev.recomienda, texto: texto,
        autor: String(rev.autor || '').trim(),
        email: String(rev.email || '').trim(),
      };
      if (!REMOTE.enabled || typeof window.amxEnviarReporte !== 'function') {
        return { ok: false, status: 0, error: 'sin_backend' };
      }
      const result = await window.amxEnviarReporte(REMOTE.base + '/append/reviewsQueue',
        Object.assign({ turnstile: String(rev.turnstile || '') }, item), fetch);
      if (!result.ok) return result;
      REMOTE.ok = true;
      // La copia local es solo para que el admin de ESTE navegador la vea sin
      // esperar a hidratar; la del servidor es la buena y lleva otro id.
      const cola = read(K.reviewsQueue, []);
      cola.unshift(Object.assign({
        id: 'r_' + Date.now(), submittedAt: new Date().toISOString(), status: 'pending',
      }, item));
      write(K.reviewsQueue, cola.slice(0, 500));
      Store._notify();
      return result;
    },
    getReviewQueue() { return read(K.reviewsQueue, []); },
    // Moderación (admin): el servidor mueve UNA reseña o denuncia con escritura
    // condicional (POST /api/admin/moderar) y el navegador solo se re-hidrata. No toca
    // el caché antes de la respuesta, así un fallo (sesión de Access caducada, red) no
    // deja una copia local distinta del servidor. Publicar RETIRA el correo (lo hace el servidor).
    // accion: 'aprobar' | 'rechazar' | 'retirar' | 'resolver'.
    async moderar(accion, id, motivo) {
      if (!REMOTE.enabled) return { ok: false, status: 0, error: 'sin_backend' };
      let res;
      try {
        res = await fetch(REMOTE.base + '/admin/moderar', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ accion, id, motivo }), credentials: 'include',
        });
      } catch (e) { return { ok: false, status: 0, error: 'sin_conexion_o_sesion' }; }
      if (!res.ok) {
        let cuerpo = null;
        try { cuerpo = await res.json(); } catch (e) {}
        return { ok: false, status: res.status, error: (cuerpo && cuerpo.error) || 'http_' + res.status };
      }
      // Lo que ya se leyó de las fichas puede haber cambiado (aprobar, retirar).
      Object.keys(_opiniones).forEach((k) => { if (!_opiniones[k].cargando) delete _opiniones[k]; });
      await hydrate();
      Store._notify();
      return { ok: true };
    },

    // ─── REPORTES WEB (admin) ──────────────────────────────
    // Reportes sin cuenta de GitHub (functions/api/admin/reportes.js). No pasan por
    // localStorage ni por /api/state: llevan correo y metadata, solo viven en D1.
    async reportesWeb(estado) {
      if (!REMOTE.enabled) return { ok: false, status: 0, error: 'sin_backend' };
      try {
        const res = await fetch(REMOTE.base + '/admin/reportes?estado=' + encodeURIComponent(estado || 'abiertos'), { credentials: 'include' });
        let data = {};
        try { data = await res.json(); } catch (e) {}
        return res.ok ? { ok: true, data } : { ok: false, status: res.status, error: data.error || 'http_' + res.status };
      } catch (e) { return { ok: false, status: 0, error: 'sin_conexion_o_sesion' }; }
    },
    async accionReporteWeb(accion, id, motivo) {
      if (!REMOTE.enabled) return { ok: false, status: 0, error: 'sin_backend' };
      try {
        const res = await fetch(REMOTE.base + '/admin/reportes', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ accion, id, motivo }), credentials: 'include',
        });
        let data = {};
        try { data = await res.json(); } catch (e) {}
        // Un reintento que GitHub vuelve a rechazar responde 200 con ok:false y la fila al día.
        return res.ok && data.ok !== false
          ? { ok: true, data }
          : { ok: false, status: res.status, error: data.error || 'http_' + res.status, data };
      } catch (e) { return { ok: false, status: 0, error: 'sin_conexion_o_sesion' }; }
    },

    // ─── FOTOS DE LA COMUNIDAD (#536) ──────────────────────
    // Solo el admin (Cloudflare Access). Lista, aprobar, rechazar con motivo y retirar:
    // functions/api/admin/fotos.js. La imagen se pide con fotoComunidadUrl(id).
    fotoComunidadUrl(id) {
      return REMOTE.base + '/admin/fotos?imagen=1&id=' + encodeURIComponent(id);
    },
    async fotosComunidad(estado) {
      if (!REMOTE.enabled) return { ok: false, status: 0, error: 'sin_backend' };
      try {
        const res = await fetch(REMOTE.base + '/admin/fotos?estado=' + encodeURIComponent(estado || 'pendiente'), { credentials: 'include' });
        let data = {};
        try { data = await res.json(); } catch (e) {}
        return res.ok ? { ok: true, data } : { ok: false, status: res.status, error: data.error || 'http_' + res.status };
      } catch (e) { return { ok: false, status: 0, error: 'sin_conexion_o_sesion' }; }
    },
    async accionFotoComunidad(accion, id, motivo) {
      if (!REMOTE.enabled) return { ok: false, status: 0, error: 'sin_backend' };
      try {
        const res = await fetch(REMOTE.base + '/admin/fotos', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ accion, id, motivo }), credentials: 'include',
        });
        let data = {};
        try { data = await res.json(); } catch (e) {}
        return res.ok && data.ok !== false
          ? { ok: true, data }
          : { ok: false, status: res.status, error: data.error || 'http_' + res.status, data };
      } catch (e) { return { ok: false, status: 0, error: 'sin_conexion_o_sesion' }; }
    },

    // ─── DENUNCIAS DE CONTENIDO ────────────────────────────
    async addReport(rep) {
      const item = {
        reviewId: String(rep.reviewId || ''),
        tipo: String(rep.tipo || 'otro'),
        entidadId: String(rep.entidadId == null ? '' : rep.entidadId),
        entidadNombre: String(rep.entidadNombre || ''),
        reviewExcerpt: String(rep.reviewExcerpt || ''),
        motivo: String(rep.motivo || ''),
        detalle: String(rep.detalle || '').trim(),
        email: String(rep.email || '').trim(),
        turnstile: String(rep.turnstile || ''),
      };
      if (!REMOTE.enabled || typeof window.amxEnviarReporte !== 'function') {
        return { ok: false, status: 0, error: 'sin_backend' };
      }
      const result = await window.amxEnviarReporte(REMOTE.base + '/append/reports', item, fetch);
      if (result.ok) REMOTE.ok = true;
      return result;
    },
    getReports() { return read(K.reports, []); },

    // ─── APP CONFIG (logo y branding) ───────────────────────
    getAppConfig() {
      const cfg = Object.assign({}, DEFAULT_APP_CONFIG, read(K.appConfig, {}));
      if (!cfg.logo) cfg.logo = DEFAULT_APP_CONFIG.logo; // logo guardado vacío → usa el borrador
      return cfg;
    },
    setAppConfig(cfg) {
      const cur = this.getAppConfig();
      write(K.appConfig, Object.assign({}, cur, cfg));
      Store._notify();
      adminSync('appConfig');
    },

    // ─── VISITS (tracking 30 días) ────────────────────────
    trackVisit(armaId) {
      if (!armaId) return;
      const v = read(K.visits, {});
      if (!v[armaId]) v[armaId] = [];
      v[armaId].push(Date.now());
      // mantener solo últimos 60 días para no inflar
      const cutoff = Date.now() - 60 * 24 * 60 * 60 * 1000;
      v[armaId] = v[armaId].filter(t => t > cutoff);
      write(K.visits, v);
      publicAppend('visits', { armaId: Number(armaId), ts: Date.now() });
    },
    getVisits() { return read(K.visits, {}); },
    getTopPopular(n = 5, days = 30) {
      // 1) Ranking del servidor (tabla visitas_dia, recalculado una vez al día, 30 días):
      //    `top` = [[armaId, visitas], ...] de mayor a menor. Se completa con el catálogo si
      //    hay menos de n armas con visitas (o si alguna ya no existe).
      const mv = read(K.masVisitadas, null);
      if (mv && Array.isArray(mv.top) && mv.top.length) {
        const armas = this.getArmas();
        const porId = new Map(armas.map(a => [Number(a.id), a]));
        const out = [];
        const usados = new Set();
        const meter = (a) => { if (a && !usados.has(a.id) && out.length < n) { usados.add(a.id); out.push(a); } };
        mv.top.forEach(par => meter(porId.get(Number(Array.isArray(par) ? par[0] : NaN))));
        armas.forEach(meter);
        return out;
      }
      // 2) Sin backend (file://, sin D1): las visitas de este navegador.
      const v = read(K.visits, {});
      const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
      const counts = {};
      Object.keys(v).forEach(id => {
        counts[id] = (v[id] || []).filter(t => t > cutoff).length;
      });
      const armas = this.getArmas();
      // ordenar por visitas; fallback: si nadie ha visitado nada, devolver primeras
      const ranked = armas
        .map(a => ({ a, c: counts[a.id] || 0 }))
        .sort((x, y) => y.c - x.c);
      return ranked.slice(0, n).map(r => r.a);
    },

    // ─── PRICE HISTORY ────────────────────────────────────
    getPriceHistory(armaId) {
      const h = read(K.priceHist, {});
      // 1) edición explícita en este navegador (admin) tiene prioridad
      if (Object.prototype.hasOwnProperty.call(h, armaId)) return h[armaId];
      // 2) historial sembrado en código (data-precios.js)
      if (PRICE_HISTORY_SEED[armaId] && PRICE_HISTORY_SEED[armaId].length) {
        return PRICE_HISTORY_SEED[armaId].slice()
          .sort((a, b) => String(a.date || '').localeCompare(String(b.date || '')));
      }
      // 3) auto: si el arma tiene precio real, atribúyelo al inventario principal
      const arma = (this.getArmas() || []).find(a => a.id === armaId);
      const primary = this.getPrimaryManual();
      if (arma && primary && arma.priceExact && /\d/.test(String(arma.priceExact))) {
        return [{ manualId: primary.id, price: arma.priceExact, date: primary.fecha, note: primary.nombre }];
      }
      return [];
    },
    addPriceHistory(armaId, price, prevPrice) {
      const h = read(K.priceHist, {});
      if (!h[armaId]) h[armaId] = [];
      // si el array está vacío y hay un prevPrice (del estado previo), añadirlo como histórico inicial
      if (h[armaId].length === 0 && prevPrice && prevPrice !== price) {
        h[armaId].push({ price: prevPrice, date: new Date(Date.now() - 86400000).toISOString(), note: 'precio anterior' });
      }
      h[armaId].push({ price, date: new Date().toISOString(), note: '' });
      // máx 24 entradas
      if (h[armaId].length > 24) h[armaId] = h[armaId].slice(-24);
      write(K.priceHist, h);
      adminSync('priceHist');
    },
    setPriceHistory(armaId, arr) {
      const h = read(K.priceHist, {});
      h[armaId] = arr;
      write(K.priceHist, h);
      adminSync('priceHist');
    },

    // ─── MANUALES / INVENTARIOS OFICIALES DCAM-SEDENA ──────
    // Cada manual: { id, nombre, fecha (YYYY-MM-DD del inventario),
    //                url (dataURL o enlace externo al PDF), fileName, addedAt }
    getManuales() {
      const arr = read(K.manuales, DEFAULT_MANUALES);
      // más reciente primero (por fecha del inventario)
      return arr.slice().sort((a, b) => String(b.fecha || '').localeCompare(String(a.fecha || '')));
    },
    // Inventario fuente principal: el marcado como primary, o el más reciente
    getPrimaryManual() {
      const arr = this.getManuales();
      return arr.find(m => m.primary) || arr[0] || null;
    },
    getManual(id) {
      if (!id) return null;
      return read(K.manuales, DEFAULT_MANUALES).find(m => m.id === id) || null;
    },
    saveManuales(arr) { write(K.manuales, arr); Store._notify(); adminSync('manuales'); },
    upsertManual(m) {
      const arr = read(K.manuales, DEFAULT_MANUALES).slice();
      if (!m.id) m.id = 'man_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
      if (!m.addedAt) m.addedAt = new Date().toISOString();
      const idx = arr.findIndex(x => x.id === m.id);
      if (idx >= 0) arr[idx] = Object.assign({}, arr[idx], m);
      else arr.push(m);
      this.saveManuales(arr);
      return m;
    },
    deleteManual(id) {
      this.saveManuales(read(K.manuales, DEFAULT_MANUALES).filter(m => m.id !== id));
    },

    // ─── PROMOS (banners slider) ──────────────────────────
    // Oculta por el momento el promo de asesoría legal con abogado externo.
    // Robusto: no depende del id 'p2' (puede venir distinto desde localStorage);
    // filtra por destino 'legal' o por mención de abogado/asesoría en el texto.
    // Y la de «Proponer arma» (p3, destino 'submit'): esa pantalla se retiró el
    // 13-sep-2026, pero la promo puede seguir guardada en D1 o en el navegador.
    getPromos() {
      return read(K.promos, DEFAULT_PROMOS).filter(p => {
        if (p.id === 'p2') return false;
        if (p.ctaTarget === 'legal' || p.ctaTarget === 'submit') return false;
        const txt = ((p.title || '') + ' ' + (p.subtitle || '') + ' ' + (p.eyebrow || '') + ' ' + (p.cta || '')).toLowerCase();
        if (/abogad|asesor[íi]a/.test(txt)) return false;
        return true;
      });
    },
    savePromos(arr) { write(K.promos, arr); Store._notify(); adminSync('promos'); },
    upsertPromo(promo) {
      const arr = this.getPromos();
      if (!promo.id) promo.id = 'p_' + Date.now();
      const idx = arr.findIndex(p => p.id === promo.id);
      if (idx >= 0) arr[idx] = promo;
      else arr.push(promo);
      this.savePromos(arr);
    },
    deletePromo(id) {
      const arr = this.getPromos().filter(p => p.id !== id);
      this.savePromos(arr);
    },

    getRejected() { return read(K.rejected, []); },

    // ─── PÁGINAS ──────────────────────────────────────────
    getPages() { return Object.assign({}, DEFAULT_PAGES, read(K.pages, {})); },
    savePages(p) { write(K.pages, p); Store._notify(); adminSync('pages'); },
    updatePage(section, fields) {
      const pages = this.getPages();
      pages[section] = Object.assign({}, pages[section], fields);
      this.savePages(pages);
    },

    // ─── AUTH ─────────────────────────────────────────────
    // No hay contraseña local (retirada el 19-oct-2026). La única puerta de
    // /admin es Cloudflare Access, y toda escritura la verifica el servidor
    // (requireAdmin en functions/api/_lib.js).

    // ─── JSON IO ──────────────────────────────────────────
    exportAll() {
      return {
        armas: this.getArmas(),
        pages: this.getPages(),
        rejected: this.getRejected(),
        priceHist: read(K.priceHist, {}),
        promos: this.getPromos(),
        favorites: this.getFavorites(),
        reviewsQueue: this.getReviewQueue(),
        appConfig: this.getAppConfig(),
        exportedAt: new Date().toISOString(),
      };
    },
    importAll(data) {
      if (!data || typeof data !== 'object') throw new Error('JSON inválido');
      if (Array.isArray(data.armas)) this.saveArmas(data.armas);
      if (data.pages) this.savePages(data.pages);
      if (Array.isArray(data.rejected)) write(K.rejected, data.rejected);
      if (data.priceHist) write(K.priceHist, data.priceHist);
      if (Array.isArray(data.promos)) this.savePromos(data.promos);
      if (Array.isArray(data.favorites)) this.setFavorites(data.favorites);
      if (Array.isArray(data.reviewsQueue)) { write(K.reviewsQueue, data.reviewsQueue); Store._notify(); }
      if (data.appConfig) this.setAppConfig(data.appConfig);
    },

    // ─── CSV IMPORT (bulk) ────────────────────────────────
    // Devuelve { added, updated, errors[] }
    importCsv(csvText, mode /* 'merge' | 'replace' */) {
      const lines = csvText.split(/\r?\n/).filter(l => l.trim());
      if (lines.length < 2) throw new Error('CSV vacío o sin filas de datos');
      const headers = parseCsvRow(lines[0]).map(h => h.trim().toLowerCase());
      const out = { added: 0, updated: 0, errors: [] };
      const actuales = this.getArmas();
      const arr = mode === 'replace' ? [] : actuales;

      for (let i = 1; i < lines.length; i++) {
        try {
          const row = parseCsvRow(lines[i]);
          if (row.length === 0 || row.every(c => !c.trim())) continue;
          const obj = {};
          headers.forEach((h, idx) => { obj[h] = (row[idx] || '').trim(); });

          // mapeo de columnas → arma
          const arma = {
            id: obj.id ? Number(obj.id) : undefined,
            nombre: obj.nombre || '',
            marca: obj.marca || '',
            tipo: (obj.tipo || 'pistola').toLowerCase(),
            pais: obj.pais || obj['país'] || '',
            calibre: obj.calibre || '',
            capacidad: obj.capacidad || '',
            peso: obj.peso || '',
            longitud: obj.longitud || '',
            mecanismo: obj.mecanismo || '',
            anio: Number(obj.anio || obj['año'] || new Date().getFullYear()),
            era: (obj.era || 'moderno').toLowerCase(),
            img: obj.img || obj.imagen || '',
            youtube: obj.youtube || obj.video || '',
            historia: obj.historia || '',
            avail: (obj.avail || obj.disponibilidad_legal || 'dcam').toLowerCase(),
            availLabel: obj.availlabel || obj.avail_label || '',
            legalTit: obj.legaltit || obj.legal_titulo || '',
            legalDesc: obj.legaldesc || obj.legal_desc || '',
            priceExact: obj.precio || obj.priceexact || '',
            priceLvl: Number(obj.pricelvl || obj.nivel || 1),
            dcamRef: obj.dcamref || obj.dcam_ref || '',
            disponibilidad: (obj.disponibilidad || '').split(';').map(s => s.trim()).filter(Boolean),
            uses: (obj.uses || obj.usos || 'domicilio;club').split(';').map(s => s.trim()).filter(Boolean),
          };

          if (!arma.nombre || !arma.marca) {
            out.errors.push({ row: i + 1, reason: 'Falta nombre o marca' });
            continue;
          }

          // si tiene id y existe → update; si no → add
          const existingIdx = arma.id ? arr.findIndex(a => a.id === arma.id) : -1;
          if (existingIdx >= 0) {
            arr[existingIdx] = Object.assign({}, arr[existingIdx], arma);
            out.updated++;
          } else {
            // El CSV ya no trae `stats` (si un CSV viejo trae esas columnas, se
            // ignoran). En REPLACE `arr` empieza vacío, así que sin esto el catálogo
            // entero perdería su `stats` —y D1 con él— al reimportarse. Solo si la
            // fila trae su propio id: a una fila sin id no se le hereda nada.
            const previa = mode === 'replace' && arma.id ? actuales.find(a => a.id === arma.id) : null;
            if (previa && previa.stats) arma.stats = previa.stats;
            arma.id = arma.id || (arr.reduce((m, a) => Math.max(m, a.id || 0), 0) + 1);
            arr.push(arma);
            out.added++;
          }
        } catch (e) {
          out.errors.push({ row: i + 1, reason: e.message });
        }
      }
      this.saveArmas(arr);
      return out;
    },

    exportCsv() {
      const armas = this.getArmas();
      const cols = ['id','nombre','marca','tipo','pais','calibre','capacidad','peso','longitud','mecanismo','anio','era','img','youtube','avail','availLabel','priceExact','priceLvl','dcamRef','legalTit','legalDesc','disponibilidad','uses','historia'];
      const esc = (v) => {
        const s = (v == null ? '' : String(v));
        if (/[",\n;]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
        return s;
      };
      const rows = [cols.join(',')];
      armas.forEach(a => {
        rows.push(cols.map(c => {
          if (c === 'disponibilidad') return esc((a.disponibilidad || []).join(';'));
          if (c === 'uses') return esc((a.uses || []).join(';'));
          return esc(a[c]);
        }).join(','));
      });
      return rows.join('\n');
    },
    reset() {
      Object.values(K).forEach(k => localStorage.removeItem(k));
    },

    // ─── BACKEND COMPARTIDO ───────────────────────────────
    // Estado del backend (para la UI del admin).
    remoteStatus() { return { enabled: REMOTE.enabled, ok: REMOTE.ok, base: REMOTE.base }; },
    // Trae el snapshot compartido y refresca el cache local. Se llama solo al
    // arrancar, pero puede invocarse para forzar un refresco.
    hydrate() { return hydrate(); },
    // Sube TODO el estado local actual al servidor (sembrado inicial / migración
    // del contenido editado en este navegador a D1). Requiere sesión admin (Access).
    async pushAllToServer() {
      if (!REMOTE.enabled) throw new Error('Sin backend: ejecuta en el dominio con Functions (no file://).');
      const results = {};
      for (const domain of SYNCABLE) {
        if (DEL_SERVIDOR.includes(domain)) continue; // el servidor manda (el PUT respondería 409)
        const body = localStorage.getItem(DOMAIN_K[domain]);
        if (body == null) { results[domain] = 'vacío'; continue; }
        try {
          const r = await fetch(REMOTE.base + '/admin/state/' + domain, {
            method: 'PUT', headers: { 'Content-Type': 'application/json' },
            body, credentials: 'include',
          });
          if (r.ok) { REMOTE.ok = true; results[domain] = 'ok'; }
          else results[domain] = 'http ' + r.status;
        } catch (e) { results[domain] = 'error'; }
      }
      return results;
    },

    _listeners: [],
    onChange(fn) { Store._listeners.push(fn); return () => { Store._listeners = Store._listeners.filter(f => f !== fn); }; },
    _notify() { Store._listeners.forEach(f => { try { f(); } catch(e){} }); },
  };

  // escuchar cambios cross-tab
  window.addEventListener('storage', (e) => {
    if (e.key && Object.values(K).includes(e.key)) {
      // refrescar window.DB si cambiaron armas
      if (e.key === K.armas) {
        const saved = read(K.armas, []);
        window.DB.length = 0;
        saved.forEach(a => window.DB.push(a));
      }
      Store._notify();
    }
  });

  // parser CSV mínimo (soporta comillas y comas dentro)
  function parseCsvRow(line) {
    const out = [];
    let cur = '', inQ = false;
    for (let i = 0; i < line.length; i++) {
      const c = line[i];
      if (inQ) {
        if (c === '"' && line[i+1] === '"') { cur += '"'; i++; }
        else if (c === '"') { inQ = false; }
        else cur += c;
      } else {
        if (c === ',') { out.push(cur); cur = ''; }
        else if (c === '"') inQ = true;
        else cur += c;
      }
    }
    out.push(cur);
    return out;
  }

  window.Store = Store;
  window.Store.init();

  // Hidratar desde el backend compartido al arrancar (no bloquea el render: la
  // app monta con seeds/cache y se actualiza vía _notify cuando llega el snapshot).
  // Si no hay backend, falla en silencio y queda en modo offline.
  if (REMOTE.enabled) {
    hydrate();
    // Re-hidratar al volver a la pestaña, para ver ediciones hechas en otro lado.
    let _lastHydrate = Date.now();
    window.addEventListener('focus', () => {
      if (Date.now() - _lastHydrate < 15000) return; // no más de 1 vez / 15s
      _lastHydrate = Date.now();
      hydrate();
    });
  }
})();
