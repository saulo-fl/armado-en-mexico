// Armado en México — Copyright (C) 2026 Saulo Flores León
// SPDX-License-Identifier: AGPL-3.0-or-later
// Software libre bajo AGPL-3.0. Sujeto además a los términos adicionales
// (§7 c, e) de TERMINOS-ADICIONALES.md, en la raíz del repositorio.
//
// GALERÍA DE LA FICHA — «tira de contactos» (diseño aprobado por Saulo el 10-dic-2026).
// Sección propia con su cinta Dymo, después de la carpeta (historial de precios) y antes de
// «Munición y accesorios». Arriba la foto grande con su crédito; abajo una tira de negativo
// con las miniaturas, la actual marcada con plumón rojo. Se cambia de foto tocando una
// miniatura, deslizando la foto grande o con las flechas del teclado.
// Datos: window.amxGaleria (src/lib/galeria-fotos.js). Sin fotos no se pinta nada.
// Sirve igual en la ficha de arma (`armaId`), de accesorio y de munición (`id` + `coleccion`).
(function () {
  const { useState, useRef } = React;
  const DESLIZ = 40;   // px de recorrido horizontal para que un deslizamiento cuente

  function GaleriaFicha({ armaId, id, coleccion, estilo }) {
    const fotos = window.amxGaleria ? window.amxGaleria(id != null ? id : armaId, coleccion) : [];
    const [activa, setActiva] = useState(0);
    const toque = useRef(null);
    if (!fotos.length) return null;
    const i = Math.min(activa, fotos.length - 1);
    const f = fotos[i];
    const ir = (n) => setActiva((n + fotos.length) % fotos.length);

    const onKeyDown = (e) => {
      if (fotos.length < 2) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); ir(i + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); ir(i - 1); }
    };
    const onTouchStart = (e) => { const t = e.touches[0]; toque.current = { x: t.clientX, y: t.clientY }; };
    const onTouchEnd = (e) => {
      const ini = toque.current; toque.current = null;
      if (!ini || fotos.length < 2) return;
      const t = e.changedTouches[0];
      const dx = t.clientX - ini.x, dy = t.clientY - ini.y;
      if (Math.abs(dx) > DESLIZ && Math.abs(dx) > Math.abs(dy)) ir(i + (dx < 0 ? 1 : -1));
    };

    const quien = f.autor + (f.fuente ? ' · ' + f.fuente : '');
    // Misma salida que el aviso «Ayúdanos a verificar» de la ficha: abre el formulario del pie.
    const corregir = () => {
      window.dispatchEvent(new CustomEvent('amx-aportar-fuente'));
      const pie = document.querySelector('.amx-reportar-error');
      if (pie) pie.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    return (
      <section style={estilo} aria-labelledby="ficha-galeria" onKeyDown={onKeyDown}>
        <window.CintaDymo id="ficha-galeria">Galería</window.CintaDymo>
        <div className="amx-galeria">
          <figure className="amx-galeria-grande" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
            <img key={f.img} src={f.src} srcSet={f.srcset} sizes="(max-width: 700px) 100vw, 1100px"
              alt={f.alt} decoding="async" />
            <figcaption className="amx-galeria-credito">
              {'Fuente: '}<b>{f.tipoTexto}</b>{' · '}
              {f.href
                ? <a href={f.href} target="_blank" rel="noopener noreferrer nofollow">{quien}</a>
                : quien}
            </figcaption>
          </figure>
          {f.nota &&
            <p className="amx-galeria-nota" role="note">
              <b>Variante por verificar.</b>{' '}{f.nota}{' '}
              <button type="button" className="amx-galeria-nota-boton" onClick={corregir}>
                ¿Sabes cuál es? Ayúdanos a corregirla
              </button>
            </p>}
          {fotos.length > 1 &&
            <div className="amx-galeria-tira" role="group" aria-label="Fotos de la galería">
              {fotos.map((x, k) =>
                <button key={x.img} type="button" className="amx-galeria-cuadro"
                  aria-pressed={k === i ? 'true' : 'false'}
                  aria-label={`Foto ${k + 1} de ${fotos.length}: ${x.tipoTexto}, ${x.autor}${x.nota ? ', variante por verificar' : ''}`}
                  onClick={() => ir(k)}>
                  <img src={x.miniatura} alt="" loading="lazy" decoding="async" />
                  <span aria-hidden="true">{k + 1}A ▸</span>
                </button>)}
            </div>}
        </div>
      </section>
    );
  }

  window.GaleriaFicha = GaleriaFicha;
})();
