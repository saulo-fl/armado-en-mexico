// Armado en México — Copyright (C) 2026 Saulo Flores León
// SPDX-License-Identifier: AGPL-3.0-or-later
// Software libre bajo AGPL-3.0. Sujeto además a los términos adicionales
// (§7 c, e) de TERMINOS-ADICIONALES.md, en la raíz del repositorio.

// ══════════════════════════════════════════════════════════════
// APORTA FOTOS (#536) — fotos de arma aportadas por la comunidad
// · AvisoFoto: el aviso «¿Tienes esta arma? Ayúdanos con su foto» de la ficha.
// · AportaFotosScreen: la página /aporta-fotos (especificaciones + lista de armas que
//   necesitan foto + el formulario).
// · FormularioFoto: hasta 3 fotos, firma, usuario de GitHub y correo opcionales, las dos
//   casillas (la foto es mía / licencia CC BY-SA 4.0) y Turnstile con la acción `foto`.
//
// PRIVACIDAD: cada foto se VUELVE A CODIFICAR con un canvas antes de salir del navegador.
// Así se borran los metadatos EXIF, entre ellos la ubicación GPS de quien la tomó. No es
// opcional: no hay camino de envío que mande el archivo original.
//
// Lo recibe POST /api/append/fotos (functions/api/_fotos.js): UNA foto por petición, como
// cuerpo crudo, y los campos en la cabecera X-Amx-Foto. La primera paga el captcha y
// devuelve folio + ticket; la 2.ª y la 3.ª los presentan.
// Plan: Documentos de Proyecto/2026-12-06-fotos-comunidad-536-plan.md
// ══════════════════════════════════════════════════════════════
(function () {
  const { useState, useRef, useEffect, useId, useMemo } = React;

  const URL_FOTOS = '/api/append/fotos';
  // Los mismos topes que functions/api/_fotos.js (FOTOS_POR_ENVIO, FOTO_MAX_BYTES, FOTO_MIN_BYTES).
  const FOTOS_POR_ENVIO = 3;
  const FOTO_MAX_BYTES = 15 * 1024 * 1024;
  const FOTO_MIN_BYTES = 20 * 1024;
  // Lo que se acepta de entrada. Lo que sale siempre es JPEG, recodificado.
  const TIPOS_ENTRADA = ['image/jpeg', 'image/png', 'image/webp'];
  const ORIGINAL_MAX_BYTES = 40 * 1024 * 1024;   // una foto de teléfono pesa 3-8 MB; esto es holgura
  const LADO_MIN = 900;                          // por debajo, la ficha no la puede usar
  const LADO_RECOMENDADO = 2000;
  const LADO_MAX = 4096;                         // se reduce al recodificar: pesa menos y no hace falta más
  const CALIDADES = [0.92, 0.85, 0.75, 0.6];

  const SPECS = [
    ['De perfil, lado derecho del arma, con el cañón hacia la derecha.', 'El arma completa, sin cortar por el borde.'],
    ['Fondo liso y claro', '(sábana, cartulina, pared). El fondo lo quitamos nosotros.'],
    ['Sin personas ni manos,', 'sin cargador suelto al lado ni otros objetos.'],
    ['Luz pareja y sin tinte:', 'de día junto a una ventana o con luz blanca; sin flash directo.'],
    ['Al menos 2000 px de lado mayor', '(cualquier teléfono actual), sin filtros, zoom digital ni marca de agua.'],
    ['Arma descargada,', 'y sin el número de serie visible.'],
    ['Del modelo y acabado exactos de la ficha.', 'El acabado viene en la referencia DCAM, p. ej. «PAVÓN» o «COLOR COYOTE».'],
    ['La foto es tuya', 'y aceptas publicarla con licencia CC BY-SA 4.0, con tu crédito.'],
  ];

  const MOTIVO_TEXTO = {
    'sin-foto': 'todavía no tiene foto',
    reemplazar: 'la foto actual no sirve (fondo, encuadre o tamaño)',
    izquierda: 'la foto actual mira a la izquierda',
    resolucion: 'la foto actual es de baja resolución',
  };
  const MOTIVO_CORTO = {
    'sin-foto': 'Sin foto', reemplazar: 'Foto por cambiar', izquierda: 'Mira a la izquierda', resolucion: 'Resolución baja',
  };
  const TIPO_PLURAL = { pistola: 'Pistolas', revolver: 'Revólveres', rifle: 'Rifles', escopeta: 'Escopetas', carabina: 'Carabinas' };

  // Qué le falta a la foto de un arma: [] si está completa. Las que no tienen foto las detecta
  // la web sola (armaSinFoto); el resto sale de data-fotos-pendientes.js (fotos.py pendientes).
  function motivosFoto(arma) {
    if (!arma) return [];
    if (window.armaSinFoto && window.armaSinFoto(arma)) return ['sin-foto'];
    const lista = (window.AMX_FOTOS_PENDIENTES || {})[arma.id];
    return Array.isArray(lista) ? lista.slice() : [];
  }
  window.amxMotivosFoto = motivosFoto;

  const mayuscula = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  const frase = (motivos) => motivos.map((m) => MOTIVO_TEXTO[m] || m).join(' · ');

  // ── Recodificado: lo que quita el EXIF ────────────────────────────────────
  function leerImagen(archivo) {
    if (typeof createImageBitmap === 'function') {
      // 'from-image': aplica la orientación del EXIF ANTES de borrarlo (si no, saldría de lado).
      return createImageBitmap(archivo, { imageOrientation: 'from-image' }).catch(() => cargarConImg(archivo));
    }
    return cargarConImg(archivo);
  }
  function cargarConImg(archivo) {
    return new Promise((ok, mal) => {
      const url = URL.createObjectURL(archivo);
      const img = new Image();
      img.onload = () => { URL.revokeObjectURL(url); ok(img); };
      img.onerror = () => { URL.revokeObjectURL(url); mal(new Error('ilegible')); };
      img.src = url;
    });
  }
  const aBlob = (canvas, calidad) => new Promise((ok) => canvas.toBlob(ok, 'image/jpeg', calidad));

  // Devuelve { blob, ancho, alto }. Lanza Error con `.codigo` para el mensaje al visitante.
  async function recodificarFoto(archivo) {
    if (!TIPOS_ENTRADA.includes(archivo.type)) throw Object.assign(new Error('tipo'), { codigo: 'tipo' });
    if (archivo.size > ORIGINAL_MAX_BYTES) throw Object.assign(new Error('pesada'), { codigo: 'pesada' });
    let img;
    try { img = await leerImagen(archivo); } catch (e) { throw Object.assign(new Error('ilegible'), { codigo: 'ilegible' }); }
    const w0 = img.naturalWidth || img.width;
    const h0 = img.naturalHeight || img.height;
    if (!w0 || !h0) throw Object.assign(new Error('ilegible'), { codigo: 'ilegible' });
    if (Math.max(w0, h0) < LADO_MIN) {
      if (img.close) img.close();
      throw Object.assign(new Error('chica'), { codigo: 'chica', ancho: w0, alto: h0 });
    }
    const k = Math.min(1, LADO_MAX / Math.max(w0, h0));
    const ancho = Math.round(w0 * k);
    const alto = Math.round(h0 * k);
    const canvas = document.createElement('canvas');
    canvas.width = ancho;
    canvas.height = alto;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';              // un PNG con transparencia no debe salir negro en JPEG
    ctx.fillRect(0, 0, ancho, alto);
    ctx.drawImage(img, 0, 0, ancho, alto);
    if (img.close) img.close();
    let blob = null;
    for (const q of CALIDADES) {
      blob = await aBlob(canvas, q);
      if (blob && blob.size <= FOTO_MAX_BYTES) break;
    }
    canvas.width = canvas.height = 0;       // suelta la memoria del lienzo
    if (!blob || blob.size > FOTO_MAX_BYTES) throw Object.assign(new Error('pesada'), { codigo: 'pesada' });
    if (blob.size < FOTO_MIN_BYTES) throw Object.assign(new Error('liviana'), { codigo: 'liviana' });
    return { blob, ancho, alto };
  }
  window.amxRecodificarFoto = recodificarFoto;

  const MENSAJE_LECTURA = {
    tipo: 'Solo se aceptan fotos JPG, PNG o WebP.',
    pesada: 'La foto pesa demasiado (máximo 40 MB). Usa una más ligera.',
    ilegible: 'No pudimos abrir esta foto. Si viene de un iPhone en formato HEIC, expórtala a JPG.',
    chica: 'La foto es muy chica: pide al menos 900 px de lado mayor, y lo ideal son 2000 px.',
    liviana: 'La foto pesa muy poco para ser original de la cámara. Usa la foto sin reducir.',
  };

  // Mensajes de cada error del servidor (functions/api/_fotos.js).
  const MENSAJES = {
    falta_declaracion: 'Marca las dos casillas: la foto es tuya y aceptas la licencia.',
    firma_invalida: 'Firma con un nombre o apodo de 2 a 40 caracteres, sin enlaces.',
    github_invalido: 'Ese no parece un usuario de GitHub. Déjalo vacío si no tienes.',
    email_invalido: 'Revisa el correo, o déjalo vacío.',
    nota_invalida: 'La nota es demasiado larga (máximo 300 caracteres).',
    arma_invalida: 'No reconocemos esa arma. Recarga la página y elígela de nuevo.',
    tipo_no_admitido: 'Ese tipo de archivo no se admite. Usa JPG, PNG o WebP.',
    foto_demasiado_grande: 'La foto pesa más de 15 MB.',
    foto_demasiado_chica: 'La foto pesa muy poco para ser original de la cámara. Usa la foto sin reducir.',
    foto_incompleta: 'La foto no llegó completa. Reintenta.',
    falta_largo: 'No se pudo enviar esta foto desde tu navegador. Prueba con otro.',
    captcha_invalido: 'La verificación anti-bots no pasó. Complétala de nuevo y reintenta.',
    cola_llena: 'La revisión va atrasada y por ahora no recibimos fotos nuevas. Inténtalo en unos días.',
    fotos_no_disponible: 'El servicio de fotos no está disponible ahora. Inténtalo más tarde.',
    ticket_invalido: 'Pasaron más de 15 minutos desde la primera foto. Las que faltan se mandarán como un envío nuevo.',
    envio_completo: 'Este envío ya tiene sus 3 fotos.',
    arma_distinta: 'Las fotos de un envío deben ser de la misma arma.',
    http_429: 'Demasiados envíos seguidos. Espera unos segundos y reintenta.',
  };
  const CAMPO_DE_ERROR = { firma_invalida: 'firma', github_invalido: 'github', email_invalido: 'email', nota_invalida: 'nota' };
  const FALLO_GENERAL = 'No pudimos enviar las fotos ahora. Lo que escribiste sigue aquí para que reintentes.';

  const kb = (n) => (n >= 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.round(n / 1024) + ' KB');

  // Una petición = una foto. Devuelve { ok, data } o { ok:false, status, error }.
  async function enviarUnaFoto(blob, meta) {
    try {
      const res = await fetch(URL_FOTOS, {
        method: 'POST',
        headers: { 'Content-Type': 'image/jpeg', 'X-Amx-Foto': encodeURIComponent(JSON.stringify(meta)) },
        body: blob, credentials: 'include',
      });
      let data = {};
      try { data = await res.json(); } catch (e) { /* sin cuerpo */ }
      return res.ok ? { ok: true, data } : { ok: false, status: res.status, error: data.error || 'http_' + res.status };
    } catch (e) {
      return { ok: false, status: 0, error: 'red_no_disponible' };
    }
  }

  // ── El formulario ─────────────────────────────────────────────────────────
  let _seq = 0;
  function FormularioFoto({ arma, onCerrar }) {
    const base = useId();
    const [fotos, setFotos] = useState([]);   // { clave, nombre, estado, blob, url, ancho, alto, error, enviada }
    const [firma, setFirma] = useState('');
    const [github, setGithub] = useState('');
    const [email, setEmail] = useState('');
    const [nota, setNota] = useState('');
    const [propia, setPropia] = useState(false);
    const [licencia, setLicencia] = useState(false);
    const [errores, setErrores] = useState({});
    const [estado, setEstado] = useState({ kind: 'idle' });
    const cap = window.amxTurnstile.useTurnstile('foto', true);
    const { token, estado: captcha } = cap;
    const envio = useRef(null);                // { folio, ticket } tras la primera foto
    const camposRef = useRef({});
    const fotosRef = useRef(fotos);
    fotosRef.current = fotos;

    // Suelta las vistas previas al desmontar.
    useEffect(() => () => { fotosRef.current.forEach((f) => f.url && URL.revokeObjectURL(f.url)); }, []);

    const idDe = (c) => `${base}-${c}`;
    const registrar = (c) => (el) => { camposRef.current[c] = el; };
    const enfocar = (c) => requestAnimationFrame(() => { const el = camposRef.current[c]; if (el && el.focus) el.focus(); });
    const marcar = (campo, error, texto) => {
      setErrores({ [campo]: texto || MENSAJES[error] || 'Revisa este dato.' });
      enfocar(campo);
    };
    const actualizar = (clave, cambios) => setFotos((p) => p.map((f) => (f.clave === clave ? Object.assign({}, f, cambios) : f)));

    const elegir = async (e) => {
      const archivos = Array.from(e.target.files || []);
      e.target.value = '';                     // permite volver a elegir el mismo archivo
      if (!archivos.length) return;
      const cupo = FOTOS_POR_ENVIO - fotosRef.current.length;
      const nuevos = archivos.slice(0, Math.max(0, cupo)).map((a) => ({ clave: ++_seq, nombre: a.name, estado: 'procesando', archivo: a }));
      if (archivos.length > cupo) setErrores({ fotos: `Máximo ${FOTOS_POR_ENVIO} fotos por envío.` });
      else setErrores({});
      if (!nuevos.length) return;
      setFotos((p) => p.concat(nuevos.map(({ archivo, ...resto }) => resto)));
      for (const n of nuevos) {
        try {
          const r = await recodificarFoto(n.archivo);
          actualizar(n.clave, { estado: 'lista', blob: r.blob, url: URL.createObjectURL(r.blob), ancho: r.ancho, alto: r.alto });
        } catch (err) {
          actualizar(n.clave, { estado: 'error', error: MENSAJE_LECTURA[err.codigo] || MENSAJE_LECTURA.ilegible });
        }
      }
    };
    const quitar = (clave) => {
      setFotos((p) => {
        const f = p.find((x) => x.clave === clave);
        if (f && f.url) URL.revokeObjectURL(f.url);
        return p.filter((x) => x.clave !== clave);
      });
      setErrores({});
    };

    const validar = () => {
      const listas = fotos.filter((f) => f.estado === 'lista');
      if (fotos.some((f) => f.estado === 'procesando')) return ['fotos', 'Espera a que terminen de prepararse las fotos.'];
      if (!listas.length && !fotos.some((f) => f.enviada)) return ['fotos', 'Elige al menos una foto.'];
      if (!envio.current) {
        const f = firma.trim();
        if (f.length < 2 || f.length > 40 || /https?:|www\.|[<>]/i.test(f)) return ['firma', MENSAJES.firma_invalida];
        if (github.trim() && !/^@?[A-Za-z0-9][A-Za-z0-9-]{0,38}$/.test(github.trim())) return ['github', MENSAJES.github_invalido];
        if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return ['email', MENSAJES.email_invalido];
        if (!propia || !licencia) return ['declaracion', MENSAJES.falta_declaracion];
      }
      return null;
    };

    const enviar = async (e) => {
      e.preventDefault();
      if (estado.kind === 'enviando') return;
      const malo = validar();
      if (malo) { marcar(malo[0], null, malo[1]); setEstado({ kind: 'idle' }); return; }
      if (!envio.current && !token) {
        setEstado({ kind: 'error', mensaje: window.amxMensajeSinCaptcha ? window.amxMensajeSinCaptcha(captcha) : 'Espera a que termine la verificación anti-bots.' });
        return;
      }
      setErrores({});
      setEstado({ kind: 'enviando', texto: 'Enviando…' });
      const pendientes = fotosRef.current.filter((f) => f.estado === 'lista' && !f.enviada);
      let k = 0;
      for (const f of pendientes) {
        k += 1;
        setEstado({ kind: 'enviando', texto: `Enviando foto ${k} de ${pendientes.length}…` });
        const primera = !envio.current;
        const meta = primera
          ? { armaId: arma.id, firma: firma.trim(), github: github.trim().replace(/^@/, ''), email: email.trim(),
            nota: nota.trim(), propia: true, licencia: true, turnstile: token }
          : { armaId: arma.id, folio: envio.current.folio, ticket: envio.current.ticket };
        const r = await enviarUnaFoto(f.blob, meta);
        if (primera) cap.gastar();             // el token es de un solo uso, pase lo que pase
        if (!r.ok) {
          // Un ticket vencido: lo que falte irá como envío nuevo (con su captcha).
          if (r.error === 'ticket_invalido' || r.error === 'envio_completo') envio.current = null;
          const campo = CAMPO_DE_ERROR[r.error];
          if (campo) { marcar(campo, r.error); setEstado({ kind: 'error', mensaje: 'Revisa el dato marcado y vuelve a enviar.' }); return; }
          const clave = r.status === 429 ? 'http_429' : r.error;
          const texto = MENSAJES[clave] || (window.amxMensajeEnvio && window.amxMensajeEnvio(r)) || FALLO_GENERAL;
          setEstado({ kind: 'error', mensaje: envio.current && fotosRef.current.some((x) => x.enviada)
            ? texto + ' Las fotos ya enviadas se conservan: solo se reintentan las que faltan.' : texto });
          return;
        }
        if (primera) envio.current = { folio: r.data.folio, ticket: r.data.ticket };
        actualizar(f.clave, { enviada: true });
        fotosRef.current = fotosRef.current.map((x) => (x.clave === f.clave ? Object.assign({}, x, { enviada: true }) : x));
      }
      setEstado({ kind: 'exito', folio: envio.current ? envio.current.folio : '', n: fotosRef.current.filter((x) => x.enviada).length });
    };

    if (estado.kind === 'exito') {
      return (
        <div className="amx-reporte-exito" role="status" aria-live="polite">
          <p className="amx-reporte-exito-tit">✓ {estado.n === 1 ? 'Foto recibida' : estado.n + ' fotos recibidas'} · folio <b>{estado.folio}</b></p>
          <p>Gracias. Una persona del equipo la revisará antes de publicarla; hasta entonces no se ve en el sitio.
            Guarda tu folio por si quieres preguntar por ella.</p>
          <p>Si la aprobamos, entrará a la ficha de {arma.nombre} con licencia CC BY-SA 4.0 y tu firma como crédito.</p>
          {onCerrar && <p><button type="button" className="amx-enlace-tinta" onClick={onCerrar}>Aportar otra foto</button></p>}
        </div>
      );
    }

    const quedan = FOTOS_POR_ENVIO - fotos.length;
    const err = (c) => errores[c];
    return (
      <form className="amx-reporte amx-foto-form" onSubmit={enviar} noValidate aria-label={'Aportar foto de ' + arma.nombre}>
        <div className="amx-reporte-advertencia" role="note">
          <p className="amx-reporte-advertencia-tit">Antes de subirla</p>
          <p>La foto se vuelve a guardar en tu navegador antes de enviarse, así que no viaja su ubicación ni los datos de tu cámara.
            Pasa por revisión y no se publica hasta que se aprueba. Tu correo no se publica nunca.</p>
        </div>

        <fieldset className="amx-foto-fotos">
          <legend className="amx-reporte-sub">Fotos de {arma.nombre}</legend>
          <p className="amx-renglon-ayuda" id={idDe('fotos-ayuda')}>
            Hasta {FOTOS_POR_ENVIO} fotos, JPG, PNG o WebP, de lo más grande que tengas (ideal 2000 px o más).
          </p>
          <label className={'amx-foto-elegir' + (quedan <= 0 ? ' es-inactivo' : '')}>
            <input type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={quedan <= 0 || estado.kind === 'enviando'}
              ref={registrar('fotos')} aria-describedby={idDe('fotos-ayuda')} onChange={elegir} />
            <span>{fotos.length ? (quedan > 0 ? `Añadir otra (caben ${quedan} más)` : 'Máximo de fotos alcanzado') : 'Elegir fotos'}</span>
          </label>
          {err('fotos') && <p className="amx-reporte-err" role="alert">{err('fotos')}</p>}
          {fotos.length > 0 && (
            <ul className="amx-foto-subidas">
              {fotos.map((f) => (
                <li key={f.clave} className={'amx-foto-subida es-' + f.estado}>
                  <div className="amx-foto-subida-img">
                    {f.url ? <img src={f.url} alt={'Vista previa de ' + f.nombre} /> : <span className="amx-foto-subida-vacio">{f.estado === 'error' ? '✕' : '…'}</span>}
                  </div>
                  <div className="amx-foto-subida-datos">
                    <span className="amx-foto-subida-nombre">{f.nombre}</span>
                    {f.estado === 'procesando' && <span>Preparando…</span>}
                    {f.estado === 'lista' && (
                      <span>{f.ancho} × {f.alto} px · {kb(f.blob.size)}
                        {Math.max(f.ancho, f.alto) < LADO_RECOMENDADO ? ' · menos de 2000 px' : ''}</span>
                    )}
                    {f.estado === 'error' && <span className="amx-reporte-err">{f.error}</span>}
                    {f.enviada
                      ? <b className="amx-foto-subida-ok">✓ Enviada</b>
                      : <button type="button" className="amx-enlace-tinta" disabled={estado.kind === 'enviando'}
                        onClick={() => quitar(f.clave)}>Quitar</button>}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </fieldset>

        {!envio.current && (
          <>
            <fieldset className="amx-reporte-firma">
              <legend className="amx-reporte-sub">Tu crédito</legend>
              <p className="amx-renglon-ayuda">Así te acreditamos si publicamos tu foto. No hace falta cuenta.</p>
              <div className="amx-renglones-2">
                <div className="amx-reporte-campo">
                  <label className="amx-renglon-etq" htmlFor={idDe('firma')}>Nombre o apodo<span className="amx-soporte-req"> *</span></label>
                  <input id={idDe('firma')} ref={registrar('firma')} className="amx-renglon" value={firma} maxLength={40}
                    autoComplete="nickname" aria-required="true" aria-invalid={err('firma') ? 'true' : undefined}
                    onChange={(e) => { setFirma(e.target.value); if (errores.firma) setErrores({}); }} />
                  {err('firma') && <p className="amx-reporte-err">{err('firma')}</p>}
                </div>
                <div className="amx-reporte-campo">
                  <label className="amx-renglon-etq" htmlFor={idDe('github')}>Usuario de GitHub (opcional)</label>
                  <input id={idDe('github')} ref={registrar('github')} className="amx-renglon" value={github} maxLength={40}
                    placeholder="para enlazar tu perfil" autoCapitalize="none" spellCheck="false"
                    aria-invalid={err('github') ? 'true' : undefined}
                    onChange={(e) => { setGithub(e.target.value); if (errores.github) setErrores({}); }} />
                  {err('github') && <p className="amx-reporte-err">{err('github')}</p>}
                </div>
              </div>
              <div className="amx-reporte-campo">
                <label className="amx-renglon-etq" htmlFor={idDe('email')}>Correo (opcional, privado)</label>
                <input id={idDe('email')} ref={registrar('email')} className="amx-renglon" type="email" value={email} maxLength={160}
                  autoComplete="email" placeholder="solo lo ve el equipo"
                  aria-invalid={err('email') ? 'true' : undefined}
                  onChange={(e) => { setEmail(e.target.value); if (errores.email) setErrores({}); }} />
                {err('email') && <p className="amx-reporte-err">{err('email')}</p>}
              </div>
              <div className="amx-reporte-campo">
                <label className="amx-renglon-etq" htmlFor={idDe('nota')}>Nota (opcional)</label>
                <input id={idDe('nota')} ref={registrar('nota')} className="amx-renglon" value={nota} maxLength={300}
                  placeholder="p. ej. el acabado exacto de tu arma"
                  aria-invalid={err('nota') ? 'true' : undefined}
                  onChange={(e) => { setNota(e.target.value); if (errores.nota) setErrores({}); }} />
                {err('nota') && <p className="amx-reporte-err">{err('nota')}</p>}
              </div>
            </fieldset>

            <fieldset className="amx-reporte-casillas" aria-describedby={err('declaracion') ? idDe('decl-err') : undefined}>
              <legend className="amx-renglon-etq">Tus declaraciones<span className="amx-soporte-req"> *</span></legend>
              <label className="amx-reporte-casilla">
                <input type="checkbox" checked={propia} ref={registrar('declaracion')} onChange={(e) => { setPropia(e.target.checked); setErrores({}); }} />
                <span>La foto es mía: yo la tomé, de esta arma, y no sale nadie.</span>
              </label>
              <label className="amx-reporte-casilla">
                <input type="checkbox" checked={licencia} onChange={(e) => { setLicencia(e.target.checked); setErrores({}); }} />
                <span>Acepto que se publique con la licencia <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.es" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>, con mi crédito.</span>
              </label>
              {err('declaracion') && <p className="amx-reporte-err" id={idDe('decl-err')}>{err('declaracion')}</p>}
            </fieldset>
          </>
        )}
        {/* Un solo contenedor, siempre montado: si cambiara de elemento a media subida, Turnstile se perdería. */}
        <div className="amx-reporte-turnstile" ref={cap.ref} />
        {captcha === 'cargando' && !envio.current && <p className="amx-renglon-ayuda">Cargando la verificación anti-bots…</p>}

        <div className="amx-reporte-acciones">
          <button type="submit" className="amx-boton-tinta" disabled={estado.kind === 'enviando'}>
            {estado.kind === 'enviando' ? estado.texto : estado.kind === 'error' ? 'Reintentar' : 'Enviar a revisión'}
          </button>
          {onCerrar && <button type="button" className="amx-enlace-tinta" onClick={onCerrar} disabled={estado.kind === 'enviando'}>Cancelar</button>}
        </div>
        {estado.kind === 'error' && <p className="amx-reporte-err amx-reporte-err--general" role="alert">{estado.mensaje}</p>}
      </form>
    );
  }
  window.FormularioFoto = FormularioFoto;

  // ── El aviso de la ficha ──────────────────────────────────────────────────
  function irAPortar(id, onNav) {
    window.amxFotoPreseleccion = id;
    if (onNav) onNav('aporta-fotos');
  }

  function AvisoFoto({ arma, onNav }) {
    const motivos = motivosFoto(arma);
    if (!motivos.length) return null;
    const href = '/aporta-fotos?arma=' + arma.id;
    return (
      <aside className="amx-foto-aviso" aria-label="Aportar una foto de esta arma">
        <strong className="amx-foto-aviso-tit">¿Tienes esta arma? Ayúdanos con su foto</strong>
        <p className="amx-foto-aviso-texto">
          {motivos[0] === 'sin-foto'
            ? 'Esta ficha todavía no tiene foto.'
            : 'Esta ficha pide una foto mejor: ' + frase(motivos) + '.'}
          {' '}Si es tuya, puedes aportarla sin crear cuenta; se revisa antes de publicarla.
        </p>
        <a className="amx-reportar-error-boton" href={href}
          onClick={(e) => { if (onNav) { e.preventDefault(); irAPortar(arma.id, onNav); } }}>
          Aportar mi foto
        </a>
      </aside>
    );
  }
  window.AvisoFoto = AvisoFoto;

  // ── El crédito bajo la foto de la ficha ───────────────────────────────────
  // Solo en las armas cuya foto aportó la comunidad (window.AMX_FOTOS_CREDITO, por id de arma).
  function CreditoFoto({ armaId }) {
    const c = window.amxCreditoFoto(armaId);
    if (!c) return null;
    return (
      <p className="amx-copia-credito">
        Foto: {c.href
          ? <a href={c.href} target="_blank" rel="noopener noreferrer nofollow">{c.firma}</a>
          : <span>{c.firma}</span>}
        {' · '}<a href={c.licencia.url} target="_blank" rel="noopener noreferrer license">{c.licencia.nombre}</a>
      </p>
    );
  }
  window.CreditoFoto = CreditoFoto;

  // ── Créditos: las fotos de la comunidad que ya están en el catálogo ───────
  function CreditosFotos() {
    const fotos = window.amxFotosConCredito();
    const slugs = window.amxSlugIndex ? window.amxSlugIndex().slugPorA : {};
    return (
      <section className="amx-aporta-seccion" id="creditos" aria-labelledby="aporta-creditos">
        <h2 id="aporta-creditos" className="amx-aporta-h2">Fotos de la comunidad</h2>
        {fotos.length === 0
          ? <p className="amx-renglon-ayuda">Todavía no hay fotos aportadas en el catálogo. La tuya puede ser la primera.</p>
          : <>
            <p className="amx-renglon-ayuda">Estas fotos las tomaron personas como tú y se publican con su crédito, bajo
              {' '}<a href="https://creativecommons.org/licenses/by-sa/4.0/deed.es" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>.</p>
            <ul className="amx-aporta-creditos">
              {fotos.map(({ arma, credito }) => (
                <li key={arma.id}>
                  <a href={'/' + (slugs[arma.id] || 'arsenal')}>{arma.nombre}</a>
                  {' — foto de '}
                  {credito.href
                    ? <a href={credito.href} target="_blank" rel="noopener noreferrer nofollow">{credito.firma}</a>
                    : <b>{credito.firma}</b>}
                </li>
              ))}
            </ul>
          </>}
      </section>
    );
  }
  window.CreditosFotos = CreditosFotos;

  // ── /aporta-fotos ─────────────────────────────────────────────────────────
  const POR_PAGINA = 30;
  const EJEMPLO_BIEN = 24;   // Taurus GX4: de perfil, cañón a la derecha, fondo transparente
  const EJEMPLO_MAL = 5;     // Ruger LCP: el cañón apunta a la izquierda

  function armasQueNecesitanFoto() {
    return (window.DB || []).map((a) => ({ arma: a, motivos: motivosFoto(a) })).filter((x) => x.motivos.length)
      .sort((x, y) => (Number(y.motivos[0] === 'sin-foto') - Number(x.motivos[0] === 'sin-foto')) || x.arma.nombre.localeCompare(y.arma.nombre, 'es'));
  }

  function AportaFotosScreen({ onNav }) {
    const vp = window.useViewport();
    const lista = useMemo(armasQueNecesitanFoto, []);
    const [tipo, setTipo] = useState('');
    const [marca, setMarca] = useState('');
    const [visibles, setVisibles] = useState(POR_PAGINA);
    const [elegida, setElegida] = useState(() => {
      let id = window.amxFotoPreseleccion;
      window.amxFotoPreseleccion = null;
      if (id == null) id = new URLSearchParams(window.location.search).get('arma');
      const arma = id != null && (window.DB || []).find((a) => String(a.id) === String(id));
      return arma || null;
    });
    const zonaForm = useRef(null);
    useEffect(() => { if (elegida && zonaForm.current) zonaForm.current.scrollIntoView({ block: 'start' }); }, [elegida]);

    const tipos = [...new Set(lista.map((x) => x.arma.tipo))].filter((t) => TIPO_PLURAL[t]);
    const marcas = [...new Set(lista.filter((x) => !tipo || x.arma.tipo === tipo).map((x) => x.arma.marca))].sort((a, b) => String(a).localeCompare(String(b), 'es'));
    const filtradas = lista.filter((x) => (!tipo || x.arma.tipo === tipo) && (!marca || x.arma.marca === marca));
    const sinFoto = lista.filter((x) => x.motivos[0] === 'sin-foto').length;
    const ejemplo = (id) => (window.DB || []).find((a) => a.id === id);
    const bien = ejemplo(EJEMPLO_BIEN);
    const mal = ejemplo(EJEMPLO_MAL);
    const padX = vp.isDesktop ? 28 : 16;

    return (
      <main className="amx-aporta" style={{ padding: `${vp.isDesktop ? 26 : 14}px ${padX}px 90px` }}>
        <window.CintaDymo nivel={1} id="aporta-titulo">Aporta fotos</window.CintaDymo>
        {/* Todo va sobre una hoja de oficio: en el tema oscuro la página es oscura y las tintas
            de papel (--manila-tinta, --oficio-tinta-2) no se leerían directamente sobre ella. */}
        <div className="amx-aporta-caja">
        <p className="amx-aporta-entrada">
          El catálogo se completa con fotos de quien tiene el arma. Si tienes una de las que faltan,
          puedes aportarla aquí, sin crear cuenta. Se revisa antes de publicarse y sale con tu crédito.
        </p>

        <section className="amx-aporta-seccion" aria-labelledby="aporta-specs">
          <div className="amx-aporta-specs-caja">
            <h2 id="aporta-specs" className="amx-aporta-h2">Cómo debe ser la foto</h2>
            <ol className="amx-aporta-specs">
              {SPECS.map(([a, b], i) => <li key={i}><b>{a}</b> {b}</li>)}
            </ol>
          </div>
          {bien && mal && (
            <div className="amx-aporta-ejemplos">
              <figure className="amx-aporta-ejemplo es-bien">
                <window.ArmaPolaroid arma={bien} pie="ninguno" sizes="(max-width: 720px) 80vw, 320px" />
                <figcaption><b>✓ Así sí:</b> de perfil, el cañón a la derecha, el arma entera.</figcaption>
              </figure>
              <figure className="amx-aporta-ejemplo es-mal">
                <window.ArmaPolaroid arma={mal} pie="ninguno" sizes="(max-width: 720px) 80vw, 320px" />
                <figcaption><b>✕ Así no:</b> el cañón apunta a la izquierda.</figcaption>
              </figure>
            </div>
          )}
        </section>

        {elegida && (
          <section className="amx-aporta-seccion" aria-labelledby="aporta-form" ref={zonaForm}>
            <h2 id="aporta-form" className="amx-aporta-h2">Tu foto de {elegida.nombre}</h2>
            <p className="amx-renglon-ayuda">{mayuscula(frase(motivosFoto(elegida))) || 'Ya tiene foto; si la tuya es mejor, también la revisamos'}.
              {' '}<button type="button" className="amx-enlace-tinta" onClick={() => setElegida(null)}>Elegir otra arma</button></p>
            <window.FormularioFoto key={elegida.id} arma={elegida} onCerrar={() => setElegida(null)} />
          </section>
        )}

        <section className="amx-aporta-seccion" aria-labelledby="aporta-lista">
          <h2 id="aporta-lista" className="amx-aporta-h2">Armas que necesitan foto</h2>
          <p className="amx-renglon-ayuda">{lista.length} armas piden una foto mejor: {sinFoto} no tienen ninguna.
            Elige la tuya y se abre el formulario.</p>
          <div className="amx-aporta-filtros amx-renglones-2">
            <div className="amx-reporte-campo">
              <label className="amx-renglon-etq" htmlFor="aporta-tipo">Tipo</label>
              <select id="aporta-tipo" className="amx-renglon" value={tipo}
                onChange={(e) => { setTipo(e.target.value); setMarca(''); setVisibles(POR_PAGINA); }}>
                <option value="">Todos</option>
                {tipos.map((t) => <option key={t} value={t}>{TIPO_PLURAL[t]}</option>)}
              </select>
            </div>
            <div className="amx-reporte-campo">
              <label className="amx-renglon-etq" htmlFor="aporta-marca">Marca</label>
              <select id="aporta-marca" className="amx-renglon" value={marca}
                onChange={(e) => { setMarca(e.target.value); setVisibles(POR_PAGINA); }}>
                <option value="">Todas</option>
                {marcas.map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
          </div>
          <p className="amx-renglon-ayuda" role="status" aria-live="polite">{filtradas.length === lista.length ? `${lista.length} armas` : `${filtradas.length} de ${lista.length} armas`}</p>
          <ul className="amx-aporta-lista">
            {filtradas.slice(0, visibles).map(({ arma, motivos }) => (
              <li key={arma.id} className="amx-aporta-fila">
                <div className="amx-aporta-fila-datos">
                  <span className="amx-aporta-fila-nombre">{arma.nombre}</span>
                  <span className="amx-aporta-fila-meta">{TIPO_PLURAL[arma.tipo] || arma.tipo} · {arma.marca}</span>
                  <span className="amx-aporta-fila-motivos">
                    {motivos.map((m) => <span key={m} className={'amx-aporta-motivo' + (m === 'sin-foto' ? ' es-falta' : '')}>{MOTIVO_CORTO[m] || m}</span>)}
                  </span>
                </div>
                <button type="button" className="amx-reportar-error-boton" onClick={() => setElegida(arma)}
                  aria-label={'Aportar foto de ' + arma.nombre}>Aportar foto</button>
              </li>
            ))}
          </ul>
          {filtradas.length > visibles && (
            <p><button type="button" className="amx-reportar-error-boton" onClick={() => setVisibles((v) => v + POR_PAGINA)}>
              Ver más ({filtradas.length - visibles})</button></p>
          )}
          {filtradas.length === 0 && <p className="amx-renglon-ayuda">Ninguna arma coincide con ese filtro.</p>}
        </section>

        <CreditosFotos />

        <p className="amx-renglon-ayuda">
          Las fotos aportadas se publican con licencia <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.es" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>.
          Más en <a href="/soporte" onClick={(e) => { if (onNav) { e.preventDefault(); onNav('soporte'); } }}>Soporte y normas</a>.
        </p>
        </div>
      </main>
    );
  }
  window.AportaFotosScreen = AportaFotosScreen;
})();
