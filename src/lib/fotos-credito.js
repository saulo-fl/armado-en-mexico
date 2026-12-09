// Armado en México — Copyright (C) 2026 Saulo Flores León
// SPDX-License-Identifier: AGPL-3.0-or-later
// Software libre bajo AGPL-3.0. Sujeto además a los términos adicionales
// (§7 c, e) de TERMINOS-ADICIONALES.md, en la raíz del repositorio.
//
// Crédito de las fotos aportadas por la comunidad (#536). El mapa vive en
// data-fotos-creditos.js (window.AMX_FOTOS_CREDITO, por id de arma: D1 pisa window.DB al
// hidratar y un campo del arma se perdería). Aquí solo se lee y se da forma, igual en el
// navegador (ficha, créditos) que en el prerender (build-prerender.mjs).
(function () {
  const GITHUB_USUARIO = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/;
  const LICENCIA = { nombre: 'CC BY-SA 4.0', url: 'https://creativecommons.org/licenses/by-sa/4.0/deed.es' };

  // { firma, github|null, folio, href|null, licencia } o null si esa foto no es de la comunidad.
  window.amxCreditoFoto = function (armaId) {
    const mapa = window.AMX_FOTOS_CREDITO || {};
    const c = mapa[armaId];
    if (!c || !String(c.firma || '').trim()) return null;
    const github = c.github && GITHUB_USUARIO.test(String(c.github)) ? String(c.github) : null;
    return {
      firma: String(c.firma).trim(), github, folio: c.folio || null,
      href: github ? 'https://github.com/' + github : null, licencia: LICENCIA,
    };
  };

  // Todas las armas con foto aportada, ordenadas por nombre de arma (así las busca quien lee
  // la lista de créditos).
  window.amxFotosConCredito = function () {
    const ids = Object.keys(window.AMX_FOTOS_CREDITO || {}).map(Number);
    const porId = new Map((window.DB || []).map((a) => [a.id, a]));
    return ids.map((id) => ({ arma: porId.get(id), credito: window.amxCreditoFoto(id) }))
      .filter((x) => x.arma && x.credito)
      .sort((x, y) => x.arma.nombre.localeCompare(y.arma.nombre, 'es'));
  };

  // HTML del crédito para el prerender (la ficha de React lo pinta con su propio JSX).
  window.amxCreditoFotoHtml = function (armaId, esc) {
    const c = window.amxCreditoFoto(armaId);
    if (!c) return '';
    const quien = c.href ? `<a href="${esc(c.href)}" rel="noopener nofollow">${esc(c.firma)}</a>` : esc(c.firma);
    return `<p><small>Foto: ${quien} · <a href="${LICENCIA.url}" rel="license noopener">${LICENCIA.nombre}</a></small></p>`;
  };
})();
