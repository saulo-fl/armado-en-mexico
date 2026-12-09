// Armado en México — Copyright (C) 2026 Saulo Flores León
// SPDX-License-Identifier: AGPL-3.0-or-later
// Software libre bajo AGPL-3.0. Sujeto además a los términos adicionales
// (§7 c, e) de TERMINOS-ADICIONALES.md, en la raíz del repositorio.

// Cloudflare Turnstile para los formularios públicos: el reporte web, la reseña y la
// denuncia. El script de Cloudflare se pide SOLO cuando alguien empieza a usar un
// formulario, nunca en cada página. El servidor (functions/api/_turnstile.js) verifica el
// token con la ACCIÓN de ese formulario y el host de armado.mx: un token sacado en un
// formulario no sirve en otro.
//
// Widget «armado.mx · reportes» (modo Managed, armado.mx + *.armado-en-mexico.pages.dev).
// La site key es pública; la secreta vive en Pages como TURNSTILE_SECRET.
// En localhost se usa la site key de prueba oficial (siempre pasa), que hace pareja con la
// clave secreta de prueba de `wrangler pages dev` (ver docs/BACKEND.md §Reportes).
(function () {
  const SITEKEY = '0x4AAAAAAGPXQUOTWCmKQqAV';
  const SITEKEY_PRUEBA = '1x00000000000000000000AA';
  const SCRIPT = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
  // Las mismas que ACCIONES en functions/api/_turnstile.js (lo vigila reportes-web.test.mjs).
  const ACCIONES = { reporte: 'reporte', resena: 'resena', denuncia: 'denuncia', foto: 'foto' };
  let cargando = null;

  const esLocal = () => /^(localhost|127\.0\.0\.1)$/.test(location.hostname);

  function cargar() {
    if (window.turnstile) return Promise.resolve(window.turnstile);
    if (cargando) return cargando;
    cargando = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = SCRIPT;
      s.async = true;
      s.onload = () => (window.turnstile ? resolve(window.turnstile) : reject(new Error('turnstile_sin_api')));
      s.onerror = () => { cargando = null; s.remove(); reject(new Error('turnstile_no_carga')); };
      document.head.appendChild(s);
    });
    return cargando;
  }

  // Monta el widget en `el` con la acción de su formulario. Devuelve un control { reset, quitar }.
  async function montar(el, { accion, onToken, onCaduca }) {
    if (!ACCIONES[accion]) throw new Error('turnstile: accion desconocida ' + accion);
    const ts = await cargar();
    const id = ts.render(el, {
      sitekey: esLocal() ? SITEKEY_PRUEBA : SITEKEY,
      action: accion,
      language: 'es',
      theme: 'light',
      appearance: 'interaction-only', // invisible salvo que Cloudflare necesite un clic
      callback: (token) => onToken(token),
      'expired-callback': () => onCaduca(),
      'error-callback': () => { onCaduca(); return true; },
    });
    return {
      reset: () => { try { ts.reset(id); } catch (e) {} },
      quitar: () => { try { ts.remove(id); } catch (e) {} },
    };
  }

  // Hook de los tres formularios. Monta el widget en `ref` cuando `activo` pasa a true (el
  // elemento ya tiene que estar en la página) y lo quita al desmontar o desactivar.
  // estado: inactivo | cargando | listo | falla. `gastar()` tras cada envío: el token es de
  // un solo uso, así que se descarta y Cloudflare emite otro.
  function useTurnstile(accion, activo) {
    const ref = React.useRef(null);
    const control = React.useRef(null);
    const [token, setToken] = React.useState('');
    const [estado, setEstado] = React.useState('inactivo');
    React.useEffect(() => {
      if (!activo) return undefined;
      if (!ref.current) { setEstado('falla'); return undefined; }
      let vivo = true;
      setEstado('cargando');
      montar(ref.current, {
        accion,
        onToken: (t) => { if (vivo) setToken(t); },
        onCaduca: () => { if (vivo) setToken(''); },
      }).then((c) => {
        if (!vivo) { c.quitar(); return; }
        control.current = c;
        setEstado('listo');
      }).catch(() => { if (vivo) setEstado('falla'); });
      return () => {
        vivo = false;
        setToken('');
        if (control.current) { control.current.quitar(); control.current = null; }
      };
    }, [accion, activo]);
    const gastar = React.useCallback(() => {
      setToken('');
      if (control.current) control.current.reset();
    }, []);
    return { ref, token, estado, gastar };
  }

  window.amxTurnstile = { SITEKEY, SITEKEY_PRUEBA, ACCIONES, cargar, montar, useTurnstile };
})();
