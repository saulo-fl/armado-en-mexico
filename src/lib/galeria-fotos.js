// Armado en México — Copyright (C) 2026 Saulo Flores León
// SPDX-License-Identifier: AGPL-3.0-or-later
// Software libre bajo AGPL-3.0. Sujeto además a los términos adicionales
// (§7 c, e) de TERMINOS-ADICIONALES.md, en la raíz del repositorio.
//
// Galería de la ficha: lee window.AMX_GALERIA (data-galeria.js) y le da forma, igual en el
// navegador (src/components/galeria.jsx) que en el prerender (build-prerender.mjs).
(function () {
  const TIPOS = { fabricante: 'Fabricante', comunidad: 'Comunidad' };
  const ORDEN = { fabricante: 0, comunidad: 1 };
  const GITHUB_USUARIO = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/;
  const IMG = /^galeria\/[a-z0-9][a-z0-9-]*\.(webp|jpg|png)$/;

  const dominio = (url) => {
    try { return new URL(url).hostname.replace(/^www\./, ''); } catch (e) { return ''; }
  };

  // `nota` (opcional, Saulo 28-dic-2026): la foto es del modelo pero no sabemos si de la variante
  // de la ficha. Va con la foto y pide ayuda a la comunidad en vez de dejar la ficha sin galería.
  const NOTA_MAX = 200;

  // Un mapa por colección (28-dic-2026: también accesorios y municiones). Cada uno en su data-*.js.
  const MAPAS = { arma: 'AMX_GALERIA', accesorio: 'AMX_GALERIA_ACC', municion: 'AMX_GALERIA_MUN' };

  // [{ img, src, srcset, tipo, tipoTexto, autor, fuente, href, alt, nota }] ya ordenadas; [] si no hay.
  // Una entrada mal formada se descarta en silencio (la prueba galeria.test.mjs la señala).
  // `coleccion`: 'arma' (por omisión), 'accesorio' o 'municion'.
  window.amxGaleria = function (id, coleccion) {
    const lista = (window[MAPAS[coleccion || 'arma']] || {})[id];
    if (!Array.isArray(lista)) return [];
    return lista
      .map((f, i) => ({ f, i }))
      .filter(({ f }) => f && IMG.test(String(f.img || '')) && TIPOS[f.tipo] && String(f.autor || '').trim())
      .sort((a, b) => ORDEN[a.f.tipo] - ORDEN[b.f.tipo] || a.i - b.i)
      .map(({ f }) => {
        const autor = String(f.autor).trim();
        const fab = f.tipo === 'fabricante';
        const github = !fab && f.github && GITHUB_USUARIO.test(String(f.github)) ? String(f.github) : null;
        const fuente = fab && f.url ? dominio(f.url) : '';
        return {
          img: f.img,
          src: 'imagenes/' + f.img,
          // Como la foto de la ficha: la de 400 y el original. La de 800 solo existe para
          // originales de más de 1300 px (miniaturas.py), así que no se puede pedir siempre.
          srcset: `imagenes/400/${f.img} 400w, imagenes/${f.img} 1200w`,
          miniatura: 'imagenes/400/' + f.img,
          tipo: f.tipo, tipoTexto: TIPOS[f.tipo], autor, fuente,
          href: fab ? (fuente ? f.url : null) : (github ? 'https://github.com/' + github : null),
          alt: String(f.alt || '').trim() || `Foto de ${autor}`,
          nota: String(f.nota || '').trim().slice(0, NOTA_MAX) || null,
        };
      });
  };

  // HTML de la galería para el prerender (la ficha de React la pinta con su propio JSX).
  window.amxGaleriaHtml = function (id, esc, coleccion) {
    const fotos = window.amxGaleria(id, coleccion);
    if (!fotos.length) return '';
    const fig = (f) => {
      const quien = esc(f.autor) + (f.fuente ? ' · ' + esc(f.fuente) : '');
      const credito = f.href ? `<a href="${esc(f.href)}" rel="noopener nofollow">${quien}</a>` : quien;
      const nota = f.nota ? `<br>Variante por verificar: ${esc(f.nota)}` : '';
      return `<figure><img src="/${esc(f.src)}" alt="${esc(f.alt)}" loading="lazy">` +
        `<figcaption>Fuente: ${esc(f.tipoTexto)} · ${credito}${nota}</figcaption></figure>`;
    };
    return `<section><h2>Galería</h2>\n${fotos.map(fig).join('\n')}\n</section>`;
  };
})();
