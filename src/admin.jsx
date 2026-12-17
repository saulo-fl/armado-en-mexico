// Armado en México — Copyright (C) 2026 Saulo Flores León
// SPDX-License-Identifier: AGPL-3.0-or-later
// Software libre bajo AGPL-3.0. Sujeto además a los términos adicionales
// (§7 c, e) de TERMINOS-ADICIONALES.md, en la raíz del repositorio.

// Armado en México — Admin Panel
// Backend de gestión para Saulo Flores

const { useState, useEffect, useMemo, useRef } = React;

const ADMIN_PALETTE = window.PALETTE || {
  bg: '#0d0f0c', bgElev: '#161a14', bgCard: '#1c211a',
  border: '#2a2f24', amber: '#c9a227', military: '#4a5d3a',
  red: '#a83a2a', blue: '#5a7a9a', green: '#4FAE5C',
  text: '#e8e6e0', textDim: '#a8a59c', textMuted: '#6a685e',
};
const P = ADMIN_PALETTE;

// LOGIN: no hay. /admin lo cierra Cloudflare Access (política «Solo Admins»)
// y el servidor verifica el JWT en cada escritura. La contraseña local que
// había aquí se retiró el 19-oct-2026: vivía en el código público y no
// protegía nada que Access no protegiera ya.

// ════════════════════════════════════════════════════════════════
// SHELL — header + tabs
// ════════════════════════════════════════════════════════════════
function AdminShell({ onLogout, children, tab, setTab, stats }) {
  const tabs = [
    { id: 'reviews',    label: 'RESEÑAS',      badge: stats.reviews },
    { id: 'reports',    label: 'DENUNCIAS',    badge: stats.reports },
    { id: 'reportesWeb', label: 'REPORTES WEB', badge: stats.reportesWeb || null },
    { id: 'fotos',      label: 'FOTOS',        badge: stats.fotos || null },
    { id: 'catalog',    label: 'CATÁLOGO',     badge: null },
    { id: 'manuales',   label: 'INVENTARIOS',  badge: stats.manuales || null },
    { id: 'favorites',  label: 'FAVORITOS',    badge: null },
    { id: 'bulk',       label: 'IMPORT CSV',   badge: null },
    { id: 'promos',     label: 'PROMOS',       badge: null },
    { id: 'pages',      label: 'PÁGINAS',      badge: null },
    { id: 'branding',   label: 'BRANDING',     badge: null },
    { id: 'settings',   label: 'CONFIG',       badge: null },
  ];
  return (
    <div style={{ minHeight: '100vh', background: P.bg, color: P.text }}>
      <div style={{
        position: 'sticky', top: 0, zIndex: 50,
        background: 'rgba(13,15,12,0.95)',
        backdropFilter: 'blur(10px)',
        borderBottom: `1px solid ${P.border}`,
      }}>
        <div style={{
          maxWidth: 1400, margin: '0 auto',
          padding: '8px 28px', minHeight: 64,
          display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap',
        }}>
          <div style={{
            fontFamily: 'Oswald, sans-serif', fontWeight: 700,
            fontSize: 18, color: P.amber,
            letterSpacing: '0.1em', textTransform: 'uppercase',
            display: 'flex', alignItems: 'center', gap: 8,
            flexShrink: 0,
          }}>
            <span style={{
              display: 'inline-block', width: 16, height: 16,
              border: `1.5px solid ${P.amber}`, position: 'relative',
            }}>
              <span style={{ position: 'absolute', inset: 3, background: P.amber }} />
            </span>
            ARMADO·MX
            <span style={{
              fontSize: 10, color: P.red,
              border: `1px solid ${P.red}`,
              padding: '2px 6px', marginLeft: 4,
              letterSpacing: '0.18em',
            }}>ADMIN</span>
          </div>
          {/* Con 12 pestañas la barra no cabe en una pantalla estrecha: se desplaza por dentro
              (y baja a su propia fila) en vez de ensanchar toda la página. */}
          <div style={{ display: 'flex', gap: 4, flex: '1 1 520px', minWidth: 0, justifyContent: 'safe center', overflowX: 'auto' }}>
            {tabs.map(t => (
              <button key={t.id} onClick={() => setTab(t.id)} style={{
                background: 'none', border: 'none', cursor: 'pointer',
                padding: '8px 12px', flexShrink: 0, whiteSpace: 'nowrap',
                fontFamily: 'Oswald, sans-serif',
                fontSize: 13, fontWeight: 600,
                letterSpacing: '0.15em', textTransform: 'uppercase',
                color: tab === t.id ? P.amber : P.textDim,
                borderBottom: tab === t.id ? `2px solid ${P.amber}` : '2px solid transparent',
                position: 'relative',
              }}>
                {t.label}
                {t.badge ? (
                  <span style={{
                    position: 'absolute', top: 2, right: -2,
                    background: P.amber, color: '#000',
                    fontSize: 9, fontWeight: 700,
                    padding: '1px 5px',
                    fontFamily: 'JetBrains Mono, monospace',
                  }}>{t.badge}</span>
                ) : null}
              </button>
            ))}
          </div>
          <a href="index.html" target="_blank" rel="noopener noreferrer" style={{
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: 10, color: P.textDim,
            textDecoration: 'none',
            border: `1px solid ${P.border}`,
            padding: '6px 10px',
            letterSpacing: '0.1em', textTransform: 'uppercase',
          }}>↗ Ver app pública</a>
          <button onClick={onLogout} style={{
            background: 'none', border: `1px solid ${P.border}`,
            color: P.textDim, cursor: 'pointer',
            padding: '6px 10px',
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: 10, letterSpacing: '0.1em',
            textTransform: 'uppercase',
          }}>Salir</button>
        </div>
      </div>
      <div style={{ maxWidth: 1400, margin: '0 auto', padding: '28px' }}>
        {children}
      </div>
    </div>
  );
}
window.AdminShell = AdminShell;

// ════════════════════════════════════════════════════════════════
// CATALOG — Tabla de armas
// ════════════════════════════════════════════════════════════════
function CatalogTab({ onEdit }) {
  const [armas, setArmas] = useState(window.Store.getArmas());
  const [q, setQ] = useState('');
  const [tipoF, setTipoF] = useState('all');
  const refresh = () => setArmas(window.Store.getArmas());
  useEffect(() => window.Store.onChange(refresh), []);

  const filtered = armas.filter(a => {
    if (tipoF !== 'all' && a.tipo !== tipoF) return false;
    if (q) {
      const s = q.toLowerCase();
      if (!a.nombre.toLowerCase().includes(s) && !a.marca.toLowerCase().includes(s) && !a.calibre.toLowerCase().includes(s)) return false;
    }
    return true;
  });

  const del = (a) => {
    if (!confirm(`¿Eliminar "${a.nombre}"? Esta acción no se puede deshacer.`)) return;
    window.Store.deleteArma(a.id);
    refresh();
  };

  return (
    <div>
      <SectionHead title="Catálogo" sub={`${armas.length} armas registradas · ${filtered.length} mostradas`} action={
        <button onClick={() => onEdit(null, 'new')} style={btnPrimary}>＋ Nueva arma</button>
      }/>

      <div style={{
        display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap',
      }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 8,
          background: P.bgCard, border: `1px solid ${P.border}`,
          padding: '8px 12px', flex: 1, minWidth: 220,
        }}>
          <span style={{ color: P.amber }}>⌕</span>
          <input value={q} onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar nombre, marca, calibre..."
            style={inpStyle()} />
        </div>
        <select value={tipoF} onChange={(e) => setTipoF(e.target.value)} style={selStyle()}>
          <option value="all">Todos los tipos</option>
          <option value="pistola">Pistolas</option>
          <option value="revolver">Revólveres</option>
          <option value="rifle">Rifles</option>
          <option value="escopeta">Escopetas</option>
          <option value="carabina">Carabinas</option>
        </select>
      </div>

      <div style={{
        background: P.bgCard, border: `1px solid ${P.border}`,
      }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: '50px 70px 1fr 1fr 1fr 120px 90px 120px',
          gap: 10, padding: '10px 14px',
          fontFamily: 'JetBrains Mono, monospace',
          fontSize: 9, color: P.textMuted,
          letterSpacing: '0.15em', textTransform: 'uppercase',
          borderBottom: `1px solid ${P.border}`,
          background: P.bgElev,
        }}>
          <div>ID</div><div>Img</div><div>Nombre</div><div>Marca</div>
          <div>Calibre</div><div>Disponibilidad</div><div>$ Nivel</div><div>Acciones</div>
        </div>
        {filtered.map(a => (
          <div key={a.id} style={{
            display: 'grid',
            gridTemplateColumns: '50px 70px 1fr 1fr 1fr 120px 90px 120px',
            gap: 10, padding: '10px 14px',
            borderBottom: `1px solid ${P.border}`,
            alignItems: 'center',
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: 11, color: P.text,
          }}>
            <div style={{ color: P.textMuted, fontSize: 10 }}>#{String(a.id).padStart(3,'0')}</div>
            <div style={{
              width: 50, height: 36, background: P.bg, border: `1px solid ${P.border}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden',
            }}>
              <img src={a.img} style={{ maxWidth: '88%', maxHeight: '88%' }} />
            </div>
            <div style={{ fontFamily: 'Oswald, sans-serif', fontWeight: 600, fontSize: 13, textTransform: 'uppercase' }}>{a.nombre}</div>
            <div style={{ color: P.amber, fontSize: 10, textTransform: 'uppercase' }}>{a.marca}</div>
            <div style={{ fontSize: 10 }}>{a.calibre}</div>
            <div>{window.AvailBadge ? <window.AvailBadge avail={a.avail} compact /> : a.avail}</div>
            <div style={{ color: P.amber }}>{('$'.repeat(a.priceLvl||1))}</div>
            <div style={{ display: 'flex', gap: 4 }}>
              <button onClick={() => onEdit(a, 'edit')} style={btnTiny}>✎ Editar</button>
              <button onClick={() => del(a)} style={Object.assign({}, btnTiny, { color: P.red, borderColor: P.red })}>✕</button>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div style={{ padding: 40, textAlign: 'center', color: P.textMuted, fontSize: 11 }}>
            Sin resultados.
          </div>
        )}
      </div>
    </div>
  );
}
window.CatalogTab = CatalogTab;

// ════════════════════════════════════════════════════════════════
// FORM — Editor de arma (usado para crear y editar)
// ════════════════════════════════════════════════════════════════
function ArmaForm({ arma, mode, onSave, onCancel }) {
  // mode: 'new' | 'edit'
  const [f, setF] = useState(() => {
    const base = arma || {};
    return {
      id: base.id,
      nombre: base.nombre || '',
      marca: base.marca || '',
      tipo: base.tipo || 'pistola',
      pais: base.pais || '',
      calibre: base.calibre || '',
      capacidad: base.capacidad || '',
      peso: base.peso || '',
      longitud: base.longitud || '',
      mecanismo: base.mecanismo || '',
      anio: base.anio || new Date().getFullYear(),
      era: base.era || 'moderno',
      img: base.img && !base.img.startsWith('data:') ? base.img : '',
      historia: base.historia || '',
      avail: base.avail || 'dcam',
      availLabel: base.availLabel || 'Uso civil — DCAM',
      legalTit: base.legalTit || '',
      legalDesc: base.legalDesc || '',
      priceExact: base.priceExact || '',
      priceLvl: base.priceLvl || 1,
      dcamRef: base.dcamRef || '',
      disponibilidad: (base.disponibilidad || []).join('\n'),
      uses: base.uses || ['domicilio','club'],
      // `stats` ya no se muestra ni se edita (10-sep-2026), pero upsertArma
      // REEMPLAZA el arma entera con lo que sale de este formulario: sin esta
      // línea, guardar desde el admin borraría el `stats` de cada arma, y D1 con
      // él. Pasa tal cual: ni se escribe ni se inventa uno si no lo había.
      stats: base.stats,
    };
  });

  // Historial de precios ligado a inventarios DCAM-SEDENA
  const [priceHist, setPriceHist] = useState(() =>
    (arma && arma.id ? (window.Store.getPriceHistory(arma.id) || []) : []).slice()
  );
  const manuales = useMemo(() => window.Store.getManuales(), []);
  // historial ordenado cronológicamente (más antiguo → más reciente); el último es el precio actual
  const sortedHist = useMemo(() =>
    priceHist.slice().sort((a, b) => String(a.date || '').localeCompare(String(b.date || ''))),
    [priceHist]
  );
  const latestEntry = sortedHist[sortedHist.length - 1];

  const addPriceEntry = () => {
    const m = manuales[0];
    setPriceHist(prev => [...prev, {
      price: '', manualId: m ? m.id : '',
      date: m ? m.fecha : '', note: m ? m.nombre : '',
    }]);
  };
  const setPriceEntry = (i, patch) => setPriceHist(prev => prev.map((e, idx) => idx === i ? Object.assign({}, e, patch) : e));
  const onPickManual = (i, mid) => {
    const m = manuales.find(x => x.id === mid);
    setPriceEntry(i, { manualId: mid, date: m ? m.fecha : '', note: m ? m.nombre : '' });
  };
  const removePriceEntry = (i) => setPriceHist(prev => prev.filter((_, idx) => idx !== i));

  const set = (k, v) => setF(prev => ({ ...prev, [k]: v }));
  const toggleUse = (u) => setF(prev => ({ ...prev, uses: prev.uses.includes(u) ? prev.uses.filter(x => x !== u) : [...prev.uses, u] }));

  const save = () => {
    if (!f.nombre || !f.marca || !f.tipo || !f.calibre) {
      alert('Faltan campos obligatorios: nombre, marca, tipo, calibre.');
      return;
    }
    const out = {
      ...f,
      disponibilidad: f.disponibilidad.split('\n').map(s => s.trim()).filter(Boolean),
      anio: Number(f.anio) || new Date().getFullYear(),
      priceLvl: Number(f.priceLvl) || 1,
    };
    // Si hay historial de inventarios, el precio actual = entrada más reciente
    const cleanHist = priceHist
      .filter(h => h.price && String(h.price).trim())
      // `errata` (el precio mal publicado por la DCAM) y `qty` (en armas, la
      // existencia OTCA de ese inventario) viajan tal cual: este formulario no
      // los edita, y sin ellos guardar borraba la nota de la ficha y el kárdex OTCA.
      .map(h => ({ price: String(h.price).trim(), manualId: h.manualId || '', date: h.date || '', note: h.note || '',
        ...(h.errata ? { errata: h.errata } : {}), ...(h.qty != null ? { qty: h.qty } : {}) }))
      .sort((a, b) => String(a.date || '').localeCompare(String(b.date || '')));
    const latest = cleanHist[cleanHist.length - 1];
    if (latest) {
      out.priceExact = latest.price;
      out.priceManualId = latest.manualId || '';
    }
    const savedArma = window.Store.upsertArma(out);
    // Persistir historial curado (sobrescribe cualquier auto-registro)
    if (savedArma && savedArma.id) {
      window.Store.setPriceHistory(savedArma.id, cleanHist);
    }
    onSave();
  };

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 9999,
      background: 'rgba(7,8,10,0.92)', backdropFilter: 'blur(6px)',
      overflowY: 'auto', padding: '40px 20px',
    }}>
      <div style={{
        maxWidth: 980, margin: '0 auto',
        background: P.bgCard,
        border: `1px solid ${P.amber}`,
        boxShadow: '0 30px 80px rgba(0,0,0,0.6)',
      }}>
        <div style={{
          background: P.bgElev,
          padding: '16px 22px',
          borderBottom: `2px solid ${P.amber}`,
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        }}>
          <div>
            <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 9, color: P.amber, letterSpacing: '0.2em' }}>
              {mode === 'new' ? '＋ NUEVA ARMA' : '✎ EDITAR ARMA'}
            </div>
            <div style={{ fontFamily: 'Oswald, sans-serif', fontWeight: 700, fontSize: 22, textTransform: 'uppercase' }}>
              {f.nombre || 'Sin nombre'}
            </div>
          </div>
          <button onClick={onCancel} style={btnGhost}>✕ Cancelar</button>
        </div>

        <div style={{
          padding: 22,
          display: 'grid',
          gridTemplateColumns: '1fr 1fr', gap: 18,
        }}>
          <FormField label="Nombre" required>
            <input value={f.nombre} onChange={(e) => set('nombre', e.target.value)} style={inpStyle()} />
          </FormField>
          <FormField label="Marca" required>
            <input value={f.marca} onChange={(e) => set('marca', e.target.value)} style={inpStyle()} />
          </FormField>
          <FormField label="Tipo" required>
            <select value={f.tipo} onChange={(e) => set('tipo', e.target.value)} style={selStyle()}>
              <option value="pistola">Pistola</option>
              <option value="revolver">Revólver</option>
              <option value="rifle">Rifle</option>
              <option value="escopeta">Escopeta</option>
              <option value="carabina">Carabina</option>
            </select>
          </FormField>
          <FormField label="País de origen">
            <input value={f.pais} onChange={(e) => set('pais', e.target.value)} style={inpStyle()} />
          </FormField>
          <FormField label="Calibre" required>
            <input value={f.calibre} onChange={(e) => set('calibre', e.target.value)} style={inpStyle()} placeholder="9mm Parabellum" />
          </FormField>
          <FormField label="Capacidad">
            <input value={f.capacidad} onChange={(e) => set('capacidad', e.target.value)} style={inpStyle()} placeholder="15+1" />
          </FormField>
          <FormField label="Peso">
            <input value={f.peso} onChange={(e) => set('peso', e.target.value)} style={inpStyle()} placeholder="780g" />
          </FormField>
          <FormField label="Longitud">
            <input value={f.longitud} onChange={(e) => set('longitud', e.target.value)} style={inpStyle()} placeholder="185mm" />
          </FormField>
          <FormField label="Mecanismo">
            <input value={f.mecanismo} onChange={(e) => set('mecanismo', e.target.value)} style={inpStyle()} placeholder="Semi-auto, striker-fired" />
          </FormField>
          <FormField label="Año intro.">
            <input type="number" value={f.anio} onChange={(e) => set('anio', e.target.value)} style={inpStyle()} />
          </FormField>
          <FormField label="Era">
            <select value={f.era} onChange={(e) => set('era', e.target.value)} style={selStyle()}>
              <option value="clasico">Clásico</option>
              <option value="moderno">Moderno</option>
              <option value="vanguardia">Vanguardia</option>
            </select>
          </FormField>
          <FormField label="URL de imagen (web)">
            <input value={f.img} onChange={(e) => set('img', e.target.value)} style={inpStyle()} placeholder="https://...jpg" />
          </FormField>
          <FormField label="🎬 Video YouTube (URL o ID)" span="2">
            <input value={f.youtube || ''} onChange={(e) => set('youtube', e.target.value)} style={inpStyle()}
              placeholder="https://youtube.com/watch?v=... · https://youtu.be/... · o ID directo" />
            {f.youtube && window.youtubeId(f.youtube) ? (
              <div style={{
                display: 'flex', alignItems: 'center', gap: 10,
                marginTop: 8, padding: 8,
                background: P.bg, border: `1px solid ${P.border}`,
              }}>
                <img src={`https://i.ytimg.com/vi/${window.youtubeId(f.youtube)}/default.jpg`}
                  alt="" style={{ width: 80, height: 60, objectFit: 'cover' }}
                  onError={(e) => { e.target.style.display = 'none'; }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 11, color: P.amber, fontFamily: 'JetBrains Mono, monospace', letterSpacing: '0.08em' }}>
                    ✓ Video ID: <b>{window.youtubeId(f.youtube)}</b>
                  </div>
                  <a href={`https://youtube.com/watch?v=${window.youtubeId(f.youtube)}`}
                    target="_blank" rel="noopener" style={{
                      fontSize: 10, color: P.textDim,
                      fontFamily: 'JetBrains Mono, monospace',
                      textDecoration: 'underline', wordBreak: 'break-all',
                    }}>Abrir en YouTube ↗</a>
                </div>
              </div>
            ) : f.youtube && (
              <div style={{ fontSize: 11, color: '#ff8b8b', marginTop: 6, fontFamily: 'JetBrains Mono, monospace' }}>
                ⚠ No se pudo extraer un ID válido. Pega la URL completa del video o el ID de 11 caracteres.
              </div>
            )}
          </FormField>

          <FormField label="Disponibilidad legal" span="2">
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {window.CATEGORIES.disponibilidad.map(d => (
                <button key={d.id} onClick={() => { set('avail', d.id); set('availLabel', d.label); }}
                  style={{
                    background: f.avail === d.id ? d.color : 'transparent',
                    color: f.avail === d.id ? '#000' : P.textDim,
                    border: `1px solid ${f.avail === d.id ? d.color : P.border}`,
                    padding: '6px 12px',
                    fontFamily: 'JetBrains Mono, monospace',
                    fontSize: 10, letterSpacing: '0.08em',
                    textTransform: 'uppercase', cursor: 'pointer',
                  }}>{d.label}</button>
              ))}
            </div>
          </FormField>

          <FormField label="Título legal (encabezado)" span="2">
            <input value={f.legalTit} onChange={(e) => set('legalTit', e.target.value)} style={inpStyle()} placeholder="Civil — Adquisición directa en DCAM" />
          </FormField>
          <FormField label="Descripción legal" span="2">
            <textarea value={f.legalDesc} onChange={(e) => set('legalDesc', e.target.value)} style={taStyle()} rows={3} />
          </FormField>

          <FormField label="Disponibilidad (una por línea)" span="2">
            <textarea value={f.disponibilidad} onChange={(e) => set('disponibilidad', e.target.value)} style={taStyle()} rows={2} placeholder={"DCAM Naucalpan\nOTCA Monterrey"} />
          </FormField>

          <FormField label="Precio (texto)">
            <input value={f.priceExact} onChange={(e) => set('priceExact', e.target.value)} style={inpStyle()} placeholder="$10,084 MXN" />
            <div style={{ fontSize: 10, color: P.textMuted, marginTop: 5, lineHeight: 1.4 }}>
              Se sobrescribe con el inventario más reciente del historial de abajo, si lo hay.
            </div>
          </FormField>
          <FormField label="Nivel de precio (1-5)">
            <select value={f.priceLvl} onChange={(e) => set('priceLvl', e.target.value)} style={selStyle()}>
              {[1,2,3,4,5].map(n => <option key={n} value={n}>{'$'.repeat(n)}</option>)}
            </select>
          </FormField>

          <FormField label="Ref. DCAM" span="2">
            <input value={f.dcamRef} onChange={(e) => set('dcamRef', e.target.value)} style={inpStyle()} placeholder="PISTOLA CAL. 9mm MCA TAURUS MOD. GX4 PAVON" />
          </FormField>

          <FormField label="Historial de precios DCAM (por inventario oficial)" span="2">
            <div style={{
              fontSize: 11, color: P.textDim, lineHeight: 1.55, marginBottom: 10,
            }}>
              Registra el precio que aparece en cada PDF de inventario. El <b style={{ color: P.amber }}>más reciente</b> se publica como precio actual y los campos «Precio» y «Ref. DCAM» de arriba se actualizan solos.
            </div>

            {manuales.length === 0 ? (
              <div style={{
                background: 'rgba(168,58,42,0.08)', border: `1px solid ${P.red}`,
                padding: '10px 14px', fontSize: 12, color: P.textDim, lineHeight: 1.5,
              }}>
                ⚠ Aún no has cargado ningún inventario. Ve a la pestaña <b style={{ color: P.amber }}>INVENTARIOS</b> y sube el PDF oficial de la DCAM antes de registrar precios.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {priceHist.length === 0 && (
                  <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: P.textMuted }}>
                    Sin registros. Agrega el primer precio desde un inventario.
                  </div>
                )}
                {priceHist.map((h, i) => {
                  const isLatest = latestEntry && h === latestEntry;
                  return (
                    <div key={i} style={{
                      display: 'grid',
                      gridTemplateColumns: '1.6fr 1fr auto auto',
                      gap: 8, alignItems: 'center',
                      background: isLatest ? 'rgba(201,162,39,0.07)' : P.bg,
                      border: `1px solid ${isLatest ? P.amber : P.border}`,
                      padding: '8px 10px',
                    }}>
                      <select value={h.manualId || ''} onChange={(e) => onPickManual(i, e.target.value)} style={selStyle()}>
                        <option value="">— Elegir inventario —</option>
                        {manuales.map(m => (
                          <option key={m.id} value={m.id}>{fmtFecha(m.fecha)} · {m.nombre}</option>
                        ))}
                      </select>
                      <input value={h.price || ''} onChange={(e) => setPriceEntry(i, { price: e.target.value })}
                        style={inpStyle()} placeholder="$10,084 MXN" />
                      <span style={{
                        fontFamily: 'JetBrains Mono, monospace', fontSize: 9,
                        letterSpacing: '0.1em', textTransform: 'uppercase',
                        color: isLatest ? P.amber : 'transparent', width: 54, textAlign: 'center',
                      }}>{isLatest ? '● actual' : ''}</span>
                      <button onClick={() => removePriceEntry(i)} style={Object.assign({}, btnGhost, { color: '#ff8b8b', padding: '6px 10px' })}>✕</button>
                    </div>
                  );
                })}
                <button onClick={addPriceEntry} style={Object.assign({}, btnSecondary, { alignSelf: 'flex-start', marginTop: 2 })}>
                  ＋ Agregar precio de inventario
                </button>
              </div>
            )}
          </FormField>

          <FormField label="Usos recomendados" span="2">
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {window.CATEGORIES.uso.map(u => (
                <button key={u.id} onClick={() => toggleUse(u.id)} style={{
                  background: f.uses.includes(u.id) ? P.amber : 'transparent',
                  color: f.uses.includes(u.id) ? '#000' : P.textDim,
                  border: `1px solid ${f.uses.includes(u.id) ? P.amber : P.border}`,
                  padding: '6px 12px',
                  fontFamily: 'JetBrains Mono, monospace',
                  fontSize: 10, cursor: 'pointer',
                  letterSpacing: '0.08em', textTransform: 'uppercase',
                }}>
                  {u.icon} {u.label}
                </button>
              ))}
            </div>
          </FormField>

          <FormField label="Historia" span="2">
            <p style={txtMuted}>
              La historia y sus fuentes se editan en el código (src/data/data-historias.js), no aquí:
              cada ficha la pide aparte para no cargarla en todas las visitas (#531).
            </p>
          </FormField>
        </div>

        <div style={{
          padding: '14px 22px',
          borderTop: `1px solid ${P.border}`,
          background: P.bgElev,
          display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10,
        }}>
          <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 10, color: P.textMuted }}>
            ◆ Los cambios persisten en este navegador (localStorage).
          </span>
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={onCancel} style={btnGhost}>Cancelar</button>
            <button onClick={save} style={btnPrimary}>💾 Guardar</button>
          </div>
        </div>
      </div>
    </div>
  );
}
window.ArmaForm = ArmaForm;

// ════════════════════════════════════════════════════════════════
// PAGES — editor de páginas Legal / FAQ / About
// ════════════════════════════════════════════════════════════════
function PagesTab() {
  const [sub, setSub] = useState('faq');
  return (
    <div>
      <SectionHead title="Páginas" sub="Editar contenido visible al usuario en la app pública" />

      <div style={{ display: 'flex', gap: 0, marginBottom: 18, borderBottom: `1px solid ${P.border}` }}>
        {[
          { id: 'faq',   label: 'FAQ' },
          { id: 'about', label: 'Acerca' },
        ].map(t => (
          <button key={t.id} onClick={() => setSub(t.id)} style={{
            background: 'none', border: 'none', cursor: 'pointer',
            padding: '10px 18px',
            fontFamily: 'Oswald, sans-serif',
            fontSize: 12, fontWeight: 600,
            letterSpacing: '0.12em', textTransform: 'uppercase',
            color: sub === t.id ? P.amber : P.textDim,
            borderBottom: sub === t.id ? `2px solid ${P.amber}` : '2px solid transparent',
          }}>{t.label}</button>
        ))}
      </div>

      {sub === 'faq'   && <FAQEditor />}
      {sub === 'about' && <AboutEditor />}
    </div>
  );
}
window.PagesTab = PagesTab;

function FAQEditor() {
  const [items, setItems] = useState(window.Store.getPages().faq);
  const set = (i, k, val) => setItems(prev => prev.map((it, idx) => idx === i ? { ...it, [k]: val } : it));
  const add = () => setItems(prev => [...prev, { tema: '', q: '', a: '' }]);
  const del = (i) => { if (confirm('¿Eliminar esta pregunta?')) setItems(prev => prev.filter((_, idx) => idx !== i)); };
  const move = (i, dir) => {
    setItems(prev => {
      const next = [...prev];
      const j = i + dir;
      if (j < 0 || j >= next.length) return prev;
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  };
  const save = () => {
    const pages = window.Store.getPages();
    pages.faq = items;
    window.Store.savePages(pages);
    alert('✓ FAQ guardado.');
  };
  return (
    <div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 18 }}>
        {items.map((it, i) => (
          <div key={i} style={{
            background: P.bgCard, border: `1px solid ${P.border}`,
            padding: 14, position: 'relative',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 10, color: P.textMuted }}>
                ━ Pregunta {String(i+1).padStart(2,'0')}
              </span>
              <div style={{ display: 'flex', gap: 4 }}>
                <button onClick={() => move(i, -1)} disabled={i===0} style={btnTiny}>▲</button>
                <button onClick={() => move(i, 1)} disabled={i===items.length-1} style={btnTiny}>▼</button>
                <button onClick={() => del(i)} style={Object.assign({}, btnTiny, { color: P.red })}>✕</button>
              </div>
            </div>
            {/* El tema va rotulado en la pestaña del folder de /preguntas, y
                ahí solo cabe un tercio del ancho del cartón: una palabra. */}
            <input value={it.tema || ''} onChange={(e) => set(i, 'tema', e.target.value)} maxLength={12}
              style={Object.assign({}, inpStyle(), { maxWidth: 180 })} placeholder="Tema (pestaña)" />
            <div style={{ height: 8 }} />
            <input value={it.q} onChange={(e) => set(i, 'q', e.target.value)} style={inpStyle()} placeholder="Pregunta" />
            <div style={{ height: 8 }} />
            <textarea value={it.a} onChange={(e) => set(i, 'a', e.target.value)} style={taStyle()} rows={3} placeholder="Respuesta" />
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <button onClick={add} style={btnSecondary}>＋ Añadir pregunta</button>
        <button onClick={save} style={btnPrimary}>💾 Guardar FAQ</button>
      </div>
    </div>
  );
}

function AboutEditor() {
  const [v, setV] = useState(window.Store.getPages().about);
  const set = (k, val) => setV(prev => ({ ...prev, [k]: val }));
  const save = () => { window.Store.updatePage('about', v); alert('✓ Acerca guardado.'); };
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
      <FormField label="Eyebrow"><input value={v.eyebrow} onChange={(e) => set('eyebrow', e.target.value)} style={inpStyle()} /></FormField>
      <FormField label="Título"><input value={v.title} onChange={(e) => set('title', e.target.value)} style={inpStyle()} /></FormField>
      <FormField label="Misión" span="2"><textarea value={v.mision} onChange={(e) => set('mision', e.target.value)} style={taStyle()} rows={4} /></FormField>
      <FormField label="Autor"><input value={v.autor} onChange={(e) => set('autor', e.target.value)} style={inpStyle()} /></FormField>
      <FormField label="Empresa"><input value={v.empresa} onChange={(e) => set('empresa', e.target.value)} style={inpStyle()} /></FormField>
      <FormField label="URL de foto del autor (opcional)" span="2">
        <input value={v.foto || ''} onChange={(e) => set('foto', e.target.value)} style={inpStyle()} placeholder="https://...jpg" />
        {v.foto && <img src={v.foto} alt="" style={{ marginTop: 8, maxWidth: 120, maxHeight: 120, objectFit: 'cover', border: `1px solid ${P.border}` }} />}
      </FormField>
      <FormField label="Bio del autor" span="2"><textarea value={v.bio} onChange={(e) => set('bio', e.target.value)} style={taStyle()} rows={3} /></FormField>
      <FormField label="Aviso importante" span="2"><textarea value={v.aviso} onChange={(e) => set('aviso', e.target.value)} style={taStyle()} rows={4} /></FormField>
      <FormField label="Disclaimer oficial (no SEDENA / informativo)" span="2">
        <textarea value={v.disclaimerOficial || ''} onChange={(e) => set('disclaimerOficial', e.target.value)} style={taStyle()} rows={4} />
      </FormField>
      <div style={{ gridColumn: '1/-1', textAlign: 'right' }}>
        <button onClick={save} style={btnPrimary}>💾 Guardar Acerca</button>
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════
// SETTINGS — Export, Import, Reset
// ════════════════════════════════════════════════════════════════
function SettingsTab() {
  const [importText, setImportText] = useState('');
  const fileRef = useRef(null);
  const [remote, setRemote] = useState(window.Store.remoteStatus());
  const [syncing, setSyncing] = useState(false);
  const [syncMsg, setSyncMsg] = useState('');

  // refrescar el estado del backend cuando termine la hidratación de arranque
  useEffect(() => {
    const t = setInterval(() => setRemote(window.Store.remoteStatus()), 2000);
    return () => clearInterval(t);
  }, []);

  const pushAll = async () => {
    if (!confirm('Subirás TODO el contenido editado en este navegador al servidor compartido, sobrescribiendo lo que haya allí. Las reseñas, denuncias y visitas no se suben: las guarda el servidor. ¿Continuar?')) return;
    setSyncing(true); setSyncMsg('');
    try {
      const res = await window.Store.pushAllToServer();
      const okN = Object.values(res).filter(v => v === 'ok').length;
      const fail = Object.entries(res).filter(([, v]) => v !== 'ok' && v !== 'vacío');
      setSyncMsg('✓ ' + okN + ' dominios sincronizados.' + (fail.length ? ' Fallaron: ' + fail.map(([k, v]) => k + ' (' + v + ')').join(', ') : ''));
      setRemote(window.Store.remoteStatus());
    } catch (e) {
      setSyncMsg('✗ ' + e.message);
    } finally { setSyncing(false); }
  };

  const exportJson = () => {
    const data = window.Store.exportAll();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'armado-mx-export-' + new Date().toISOString().slice(0,10) + '.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const importFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const r = new FileReader();
    r.onload = (ev) => { setImportText(ev.target.result); };
    r.readAsText(file);
  };

  const doImport = () => {
    if (!importText) return;
    try {
      const data = JSON.parse(importText);
      if (!confirm('Esto sobrescribirá todos los datos actuales. ¿Continuar?')) return;
      window.Store.importAll(data);
      setImportText('');
      alert('✓ Importación exitosa.');
    } catch (e) {
      alert('Error: JSON inválido. ' + e.message);
    }
  };

  return (
    <div>
      <SectionHead title="Configuración" sub="Backup, restauración y administración del sistema" />
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
        <Card title="Exportar todo (catálogo + páginas + cola)">
          <p style={txtMuted}>Descarga un JSON con todos los datos. Úsalo para respaldo o para mover entre dispositivos.</p>
          <button onClick={exportJson} style={btnPrimary}>📥 Descargar export JSON</button>
        </Card>

        <Card title="Importar desde JSON">
          <p style={txtMuted}>Carga un archivo de export anterior. Sobrescribe los datos actuales.</p>
          <input type="file" accept=".json" onChange={importFile} ref={fileRef} style={{
            fontFamily: 'JetBrains Mono, monospace', fontSize: 11,
            color: P.text, marginBottom: 8,
          }} />
          <textarea value={importText} onChange={(e) => setImportText(e.target.value)}
            placeholder="O pega aquí el JSON..." style={taStyle()} rows={4} />
          <button onClick={doImport} disabled={!importText} style={Object.assign({}, btnPrimary, { marginTop: 8, opacity: importText ? 1 : 0.5 })}>
            ⬆ Importar
          </button>
        </Card>

        <Card title="Acerca del sistema">
          <p style={txtMuted}>Datos guardados localmente (localStorage). Para sincronizar entre dispositivos, exporta JSON regularmente.</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginTop: 8, fontFamily: 'JetBrains Mono, monospace', fontSize: 10, color: P.textDim }}>
            <div>◆ Armas en catálogo: <b style={{ color: P.amber }}>{window.Store.getArmas().length}</b></div>
            <div>◆ Promos activas: <b style={{ color: P.amber }}>{window.Store.getPromos().length}</b></div>
          </div>
        </Card>

        <Card title="Backend compartido (Cloudflare D1)">
          {remote.ok ? (
            <p style={{ ...txtMuted, color: '#4FAE5C' }}>● Conectado. Los cambios se sincronizan automáticamente con el servidor; todos los visitantes ven los mismos datos.</p>
          ) : remote.enabled ? (
            <p style={{ ...txtMuted, color: P.amber }}>○ Sin respuesta del backend (modo offline). Aún no se aprovisiona D1 o no hay Functions en este dominio. Los cambios viven solo en este navegador.</p>
          ) : (
            <p style={{ ...txtMuted }}>Backend no disponible en este contexto (file://). Sirve la app por HTTP en el dominio con Functions.</p>
          )}
          <p style={txtMuted}>Usa esto la primera vez para subir el contenido editado en este navegador al servidor (sembrado inicial). Después, cada cambio se sincroniza solo.</p>
          <button onClick={pushAll} disabled={syncing || !remote.enabled} style={Object.assign({}, btnPrimary, { opacity: (syncing || !remote.enabled) ? 0.5 : 1 })}>
            {syncing ? '⏳ Sincronizando…' : '☁ Sincronizar todo al servidor'}
          </button>
          {syncMsg && <p style={{ ...txtMuted, marginTop: 8, color: syncMsg.startsWith('✓') ? '#4FAE5C' : P.red }}>{syncMsg}</p>}
        </Card>
      </div>

      <div style={{ marginTop: 24, padding: 14, background: P.bgElev, border: `1px dashed ${P.border}`, fontFamily: 'JetBrains Mono, monospace', fontSize: 10, color: P.textMuted, lineHeight: 1.6 }}>
        <b style={{ color: P.amber }}>◆ Nota:</b> Este admin guarda en <code style={{ color: P.amber }}>localStorage</code> y, cuando el <b>backend compartido</b> está conectado, replica cada cambio a Cloudflare D1 para que todos los visitantes vean lo mismo. El export/import JSON sigue siendo útil como respaldo. La verificación de admin la hace Cloudflare Access sobre <code style={{ color: P.amber }}>/admin*</code> y <code style={{ color: P.amber }}>/api/admin/*</code>.
      </div>
    </div>
  );
}
window.SettingsTab = SettingsTab;

// ════════════════════════════════════════════════════════════════
// HELPERS UI
// ════════════════════════════════════════════════════════════════
function SectionHead({ title, sub, action }) {
  return (
    <div style={{
      display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end',
      marginBottom: 22, gap: 12, flexWrap: 'wrap',
    }}>
      <div>
        <div style={{
          fontFamily: 'Oswald, sans-serif', fontWeight: 700,
          fontSize: 26, color: P.text, textTransform: 'uppercase',
          letterSpacing: '0.04em', lineHeight: 1.05,
        }}>{title}</div>
        {sub && <div style={{
          fontFamily: 'JetBrains Mono, monospace',
          fontSize: 11, color: P.textDim,
          marginTop: 6, letterSpacing: '0.05em',
        }}>{sub}</div>}
      </div>
      {action}
    </div>
  );
}

function FormField({ label, children, required, span }) {
  return (
    <div style={{ gridColumn: span === '2' ? '1 / -1' : 'auto' }}>
      <label style={{
        display: 'block',
        fontFamily: 'JetBrains Mono, monospace',
        fontSize: 9, color: P.textMuted,
        letterSpacing: '0.15em', textTransform: 'uppercase',
        marginBottom: 5,
      }}>{label} {required && <span style={{ color: P.amber }}>*</span>}</label>
      {children}
    </div>
  );
}

function Card({ title, children, danger }) {
  return (
    <div style={{
      background: P.bgCard,
      border: `1px solid ${danger ? P.red : P.border}`,
      padding: 18, position: 'relative',
    }}>
      <TC color={danger ? P.red : P.amber} />
      <div style={{
        fontFamily: 'Oswald, sans-serif',
        fontWeight: 600, fontSize: 14,
        color: P.text, textTransform: 'uppercase',
        letterSpacing: '0.08em', marginBottom: 10,
      }}>{title}</div>
      {children}
    </div>
  );
}

function Empty({ icon, title, sub }) {
  return (
    <div style={{
      padding: '60px 20px', textAlign: 'center',
      background: P.bgCard, border: `1px dashed ${P.border}`,
    }}>
      <div style={{ fontSize: 36, color: P.textMuted, marginBottom: 10 }}>{icon}</div>
      <div style={{ fontFamily: 'Oswald, sans-serif', fontSize: 14, fontWeight: 600, textTransform: 'uppercase', marginBottom: 4 }}>{title}</div>
      <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: P.textMuted }}>{sub}</div>
    </div>
  );
}

function TC({ color }) {
  const c = color || P.amber;
  const s = (pos) => {
    const out = { position: 'absolute', width: 10, height: 10, pointerEvents: 'none' };
    if (pos.includes('t')) { out.top = 0; out.borderTop = `1.5px solid ${c}`; }
    if (pos.includes('b')) { out.bottom = 0; out.borderBottom = `1.5px solid ${c}`; }
    if (pos.includes('l')) { out.left = 0; out.borderLeft = `1.5px solid ${c}`; }
    if (pos.includes('r')) { out.right = 0; out.borderRight = `1.5px solid ${c}`; }
    return out;
  };
  return (
    <React.Fragment>
      <span style={s('tl')} /><span style={s('tr')} />
      <span style={s('bl')} /><span style={s('br')} />
    </React.Fragment>
  );
}
window.AdminTC = TC;

function inpStyle() {
  return {
    width: '100%', background: P.bg,
    border: `1px solid ${P.border}`,
    color: P.text, padding: '8px 10px',
    fontFamily: 'JetBrains Mono, monospace',
    fontSize: 12, outline: 'none',
  };
}
function selStyle() { return Object.assign(inpStyle(), { appearance: 'none', cursor: 'pointer' }); }
function taStyle() {
  return Object.assign(inpStyle(), { resize: 'vertical', lineHeight: 1.5, fontFamily: 'JetBrains Mono, monospace' });
}
const btnPrimary = {
  background: P.amber, color: '#000', border: 'none',
  padding: '8px 16px', cursor: 'pointer',
  fontFamily: 'Oswald, sans-serif', fontWeight: 700, fontSize: 12,
  letterSpacing: '0.15em', textTransform: 'uppercase',
  whiteSpace: 'nowrap',
};
const btnSecondary = {
  background: P.bgCard, color: P.text,
  border: `1px solid ${P.border}`,
  padding: '8px 14px', cursor: 'pointer',
  fontFamily: 'Oswald, sans-serif', fontWeight: 600, fontSize: 11,
  letterSpacing: '0.12em', textTransform: 'uppercase',
  whiteSpace: 'nowrap',
};
const btnGhost = {
  background: 'none', color: P.textDim,
  border: `1px solid ${P.border}`,
  padding: '6px 12px', cursor: 'pointer',
  fontFamily: 'JetBrains Mono, monospace', fontSize: 10,
  letterSpacing: '0.1em', textTransform: 'uppercase',
};
const btnDanger = {
  background: 'transparent', color: P.red,
  border: `1px solid ${P.red}`,
  padding: '8px 14px', cursor: 'pointer',
  fontFamily: 'Oswald, sans-serif', fontWeight: 600, fontSize: 11,
  letterSpacing: '0.12em', textTransform: 'uppercase',
  whiteSpace: 'nowrap',
};
const btnTiny = {
  background: 'transparent', color: P.textDim,
  border: `1px solid ${P.border}`,
  padding: '3px 6px', cursor: 'pointer',
  fontFamily: 'JetBrains Mono, monospace', fontSize: 9,
  letterSpacing: '0.05em', textTransform: 'uppercase',
};
const txtMuted = {
  fontFamily: 'JetBrains Mono, monospace',
  fontSize: 11, color: P.textDim,
  lineHeight: 1.6, marginBottom: 12, marginTop: 0,
};

// ════════════════════════════════════════════════════════════════
// ADMIN APP
// ════════════════════════════════════════════════════════════════
function AdminApp() {
  const [tab, setTab] = useState('reviews');
  const [editing, setEditing] = useState(null);
  const leerStats = () => ({
    manuales: window.Store.getManuales().length,
    reviews: window.Store.getReviewQueue().length,
    reports: window.Store.getReports().length,
  });
  const [stats, setStats] = useState(leerStats);
  // Reportes web ABIERTOS (pendientes de publicar o con su issue abierto en GitHub): el número
  // solo se apaga cuando el issue se cierra. Mandarlo a Hermes o marcarlo revisado no lo apaga
  // (eso solo quita la etiqueta NUEVO). Viven solo en D1 y se piden aparte (no están en Store).
  const [reportesWeb, setReportesWeb] = useState(0);
  const contarReportesWeb = (data) => setReportesWeb(contarAbiertosWeb(data.conteo));
  // Fotos de la comunidad por revisar (#536): solo viven en D1/R2, igual que los reportes web.
  const [fotosPendientes, setFotosPendientes] = useState(0);
  const contarFotos = (data) => setFotosPendientes(((data && data.conteo) || {}).pendiente || 0);

  useEffect(() => window.Store.onChange(() => setStats(leerStats())), []);
  useEffect(() => {
    sincronizarReportesWebUnaVez()
      .then(() => window.Store.reportesWeb('abiertos'))
      .then((r) => { if (r.ok) contarReportesWeb(r.data || {}); });
    window.Store.fotosComunidad('pendiente').then((r) => { if (r.ok) contarFotos(r.data); });
  }, []);

  return (
    <AdminShell
      // Cierra la sesión de Cloudflare Access (borra la cookie CF_Authorization).
      onLogout={() => { window.location.href = '/cdn-cgi/access/logout'; }}
      tab={tab} setTab={setTab} stats={Object.assign({}, stats, { reportesWeb, fotos: fotosPendientes })}
    >
      {tab === 'reviews'  && <ReviewsTab />}
      {tab === 'reports'  && <ReportsTab />}
      {tab === 'reportesWeb' && <ReportesWebTab onConteo={contarReportesWeb} />}
      {tab === 'fotos'    && <FotosTab onConteo={contarFotos} />}
      {tab === 'catalog'  && <CatalogTab onEdit={(a, mode) => setEditing({ arma: a, mode })} />}
      {tab === 'manuales' && <ManualesTab />}
      {tab === 'favorites'&& <FavoritesTab />}
      {tab === 'bulk'     && <BulkImportTab />}
      {tab === 'promos'   && <PromosTab />}
      {tab === 'pages'    && <PagesTab />}
      {tab === 'branding' && <BrandingTab />}
      {tab === 'settings' && <SettingsTab />}

      {editing && <ArmaForm
        arma={editing.arma}
        mode={editing.mode}
        onSave={() => setEditing(null)}
        onCancel={() => setEditing(null)}
      />}
    </AdminShell>
  );
}
window.AdminApp = AdminApp;

// ════════════════════════════════════════════════════════════════
// RESEÑAS — moderación previa. NADA se publica sin pasar por aquí.
// Aprobar mueve la reseña a la tabla pública `resenas` RETIRANDO el correo;
// rechazar la archiva en `rejected` con su motivo — no se borra, para poder
// revisar una apelación después. Todo lo hace el servidor (POST /admin/moderar,
// vía Store.moderar): el panel solo manda {accion, id}, nunca la lista entera.
// ════════════════════════════════════════════════════════════════
const avisarModeracion = (res) => {
  if (!res.ok) alert('No se guardó (' + res.error + '). Recarga la página e inténtalo de nuevo.');
};

function ReviewsTab() {
  const [cola, setCola] = useState(window.Store.getReviewQueue());
  // Las publicadas viven en la tabla `resenas` (#529): se piden a /api/admin/resenas.
  // null = aún no llegan; { error } = no se pudieron leer.
  const [publicadas, setPublicadas] = useState(null);
  const [verPub, setVerPub] = useState(false);
  const cargarPublicadas = async () => {
    const res = await window.Store.resenasPublicadas();
    setPublicadas(res.ok ? res.lista : { error: res.error });
  };
  const refresh = () => { setCola(window.Store.getReviewQueue()); cargarPublicadas(); };
  useEffect(() => window.Store.onChange(() => setCola(window.Store.getReviewQueue())), []);
  useEffect(() => { cargarPublicadas(); }, []);
  const lista = Array.isArray(publicadas) ? publicadas : [];

  const aprobar = async (r) => {
    if (!confirm(`¿Publicar la reseña de ${r.autor || 'anónimo'}?`)) return;
    const res = await window.Store.moderar('aprobar', r.id);
    avisarModeracion(res);
    refresh();
  };
  const rechazar = async (r) => {
    const motivo = prompt('Motivo del rechazo (se guarda en el archivo):', '');
    if (motivo === null) return;
    const res = await window.Store.moderar('rechazar', r.id, motivo);
    avisarModeracion(res);
    refresh();
  };
  const retirar = async (r) => {
    if (!confirm('¿Retirar esta reseña ya publicada?')) return;
    const res = await window.Store.moderar('retirar', r.id);
    avisarModeracion(res);
    refresh();
  };

  const Pulgar = ({ ok }) => (
    <span style={{
      fontFamily: 'JetBrains Mono, monospace', fontSize: 10, fontWeight: 700,
      letterSpacing: '0.1em', padding: '2px 7px',
      color: '#000', background: ok ? P.green : P.red,
    }}>{ok ? 'RECOMIENDA' : 'NO RECOMIENDA'}</span>
  );

  const Ficha = ({ r, acciones }) => (
    <div style={{ background: P.bgCard, border: `1px solid ${P.border}`, padding: 14, marginBottom: 10 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 9, flexWrap: 'wrap', marginBottom: 9 }}>
        <Pulgar ok={!!r.recomienda} />
        <span style={{ fontFamily: 'Oswald, sans-serif', fontWeight: 600, fontSize: 13, color: P.text, letterSpacing: '0.06em' }}>
          {r.entidadNombre || `${r.tipo} #${r.entidadId}`}
        </span>
        <span style={{ flex: 1 }} />
        <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 10, color: P.textDim }}>
          {String(r.submittedAt || '').slice(0, 10)}
        </span>
      </div>
      <div style={{
        fontFamily: 'JetBrains Mono, monospace', fontSize: 12, color: P.text,
        lineHeight: 1.65, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere',
        borderLeft: `2px solid ${P.border}`, paddingLeft: 10, marginBottom: 9
      }}>{r.texto}</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: P.textDim }}>
          {r.autor || 'sin nombre'}{r.email ? ` · ${r.email}` : ''} · {String(r.texto || '').length} car.
        </span>
        <span style={{ flex: 1 }} />
        {acciones}
      </div>
    </div>
  );

  return (
    <div>
      <SectionHead title="Reseñas por revisar" sub={`${cola.length} esperando · nada se publica sin aprobarse aquí`} action={
        <button onClick={() => setVerPub((v) => !v)} style={btnGhost}>
          {verPub ? '▼ Ocultar publicadas' : `▶ Ver publicadas (${Array.isArray(publicadas) ? lista.length : '…'})`}
        </button>
      }/>
      <p style={txtMuted}>
        Comprueba que cumple las normas de la comunidad (/soporte) antes de publicar.
        Al aprobar se retira el correo del autor: no viaja nunca al dominio público.
      </p>

      {cola.length === 0
        ? <p style={txtMuted}>No hay reseñas pendientes.</p>
        : cola.map((r) =>
            <Ficha key={r.id} r={r} acciones={
              <React.Fragment>
                <button onClick={() => rechazar(r)} style={btnDanger}>Rechazar</button>
                <button onClick={() => aprobar(r)} style={btnPrimary}>Publicar</button>
              </React.Fragment>
            } />)}

      {verPub &&
        <div style={{ marginTop: 22 }}>
          <SectionHead title="Publicadas" sub={`${lista.length} visibles en las fichas`} />
          {publicadas === null
            ? <p style={txtMuted}>Cargando…</p>
            : !Array.isArray(publicadas)
            ? <p style={txtMuted}>
                No se pudieron leer las publicadas ({publicadas.error}).{' '}
                <button onClick={cargarPublicadas} style={btnGhost}>Reintentar</button>
              </p>
            : lista.length === 0
            ? <p style={txtMuted}>Todavía no hay ninguna publicada.</p>
            : lista.map((r) =>
                <Ficha key={r.id} r={r} acciones={
                  <button onClick={() => retirar(r)} style={btnDanger}>Retirar</button>
                } />)}
        </div>}
    </div>
  );
}
window.ReviewsTab = ReviewsTab;

// ════════════════════════════════════════════════════════════════
// DENUNCIAS — lo que reporta la gente desde /soporte. Solo lectura:
// la acción real (retirar la reseña) se hace en la pestaña de RESEÑAS.
// ════════════════════════════════════════════════════════════════
function ReportsTab() {
  const [lista, setLista] = useState(window.Store.getReports());
  const refresh = () => setLista(window.Store.getReports());
  useEffect(() => window.Store.onChange(refresh), []);

  return (
    <div>
      <SectionHead title="Denuncias de contenido" sub={`${lista.length} sin resolver`} />
      <p style={txtMuted}>
        Para retirar una reseña denunciada, búscala en RESEÑAS → Ver publicadas → Retirar.
      </p>
      {lista.length === 0
        ? <p style={txtMuted}>No hay denuncias.</p>
        : lista.map((d) =>
            <div key={d.id} style={{ background: P.bgCard, border: `1px solid ${P.border}`, padding: 14, marginBottom: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 9, flexWrap: 'wrap', marginBottom: 8 }}>
                <span style={{
                  fontFamily: 'JetBrains Mono, monospace', fontSize: 10, fontWeight: 700,
                  letterSpacing: '0.1em', padding: '2px 7px', color: '#000', background: P.amber,
                }}>{String(d.motivo || 'otro').toUpperCase()}</span>
                <span style={{ flex: 1 }} />
                <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 10, color: P.textDim }}>
                  {String(d.submittedAt || '').slice(0, 10)}
                </span>
              </div>
              {d.reviewId &&
                <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: P.textDim, marginBottom: 6 }}>
                  Señala: {d.reviewId}
                </div>}
              <div style={{ marginBottom: 8, padding: '8px 10px', background: P.bg, border: `1px solid ${P.border}`, fontSize: 12 }}>
                <div style={{ marginBottom: 4 }}>{d.entidadNombre || 'Entidad no identificada'}</div>
                <div style={{ color: P.textDim, fontFamily: 'JetBrains Mono, monospace', fontSize: 10 }}>
                  {String(d.tipo || 'otro')} · {d.entidadId || 'sin id'} · {d.reviewId || 'captura manual'}
                </div>
                {d.reviewExcerpt && <blockquote style={{ margin: '6px 0 0', padding: '4px 10px', borderLeft: `2px solid ${P.amber}`, color: P.textDim, fontSize: 11 }}>{d.reviewExcerpt}</blockquote>}
              </div>
              <div style={{
                fontFamily: 'JetBrains Mono, monospace', fontSize: 12, color: P.text,
                lineHeight: 1.65, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', marginBottom: 9
              }}>{d.detalle}</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: P.textDim }}>
                  {d.email || 'sin correo de contacto'}
                </span>
                <span style={{ flex: 1 }} />
                <button onClick={async () => {
                  const res = await window.Store.moderar('resolver', d.id);
                  avisarModeracion(res);
                  refresh();
                }} style={btnSecondary}>Marcar resuelta</button>
              </div>
            </div>)}
    </div>
  );
}
window.ReportsTab = ReportsTab;

// ════════════════════════════════════════════════════════════════
// REPORTES WEB — correcciones y fallos enviados desde armado.mx SIN cuenta de
// GitHub. Se publican SOLOS como issue (functions/api/_issues.js); aquí se ven
// con su correo y metadata (que nunca salen a GitHub) y se actúa sobre ellos
// por /api/admin/reportes (Store.reportesWeb / Store.accionReporteWeb).
// ════════════════════════════════════════════════════════════════
const REPORTE_WEB_ESTADO = {
  pendiente:  { label: 'PENDIENTE',  color: P.amber },
  publicando: { label: 'PUBLICANDO', color: P.blue },
  publicado:  { label: 'EN GITHUB',  color: P.green },
  cerrado:    { label: 'CERRADO',    color: P.textDim },
  retirado:   { label: 'RETIRADO',   color: P.red },
};
const REPORTE_WEB_ERROR = {
  tope_diario: 'se pasó del tope de 30 publicaciones automáticas del día',
  github_no_configurado: 'falta el token de GitHub en Pages',
  github_red: 'GitHub no respondió a tiempo',
  github_401: 'GitHub rechazó el token (¿caducó?)',
  github_403: 'el token no tiene permiso de Issues en ese repo',
  github_404: 'GitHub no encuentra el repo (¿el token incluye ese repo?)',
  hermes_no_configurado: 'falta la dirección o el secreto del webhook de Hermes en Pages',
  hermes_red: 'APOLO no respondió (¿está encendido y con el gateway de Hermes corriendo?)',
  hermes_401: 'Hermes rechazó la firma (el secreto de Pages y el de APOLO no coinciden)',
  hermes_404: 'Hermes no tiene la ruta del webhook (¿se reinició el gateway con la config nueva?)',
  hermes_429: 'Hermes recibió demasiados envíos en un minuto; espera y reintenta',
};
const errorReporteWeb = (e) => (e && (REPORTE_WEB_ERROR[e] || e)) || '';

// Abiertos = lo que aún espera algo: sin publicar (pendiente/publicando) o issue abierto.
const contarAbiertosWeb = (c = {}) => (c.pendiente || 0) + (c.publicando || 0) + (c.publicado || 0);

// Al abrir el admin se pregunta UNA vez a GitHub qué issues se cerraron (p. ej. por el
// «Closes #N» de un PR mergeado), para que el número no cuente reportes ya resueltos.
// Si GitHub falla, se sigue con lo que hay en D1.
let sincronizacionReportesWeb = null;
function sincronizarReportesWebUnaVez() {
  if (!sincronizacionReportesWeb) {
    sincronizacionReportesWeb = window.Store.accionReporteWeb('sincronizar').catch(() => null);
  }
  return sincronizacionReportesWeb;
}

function ReportesWebTab({ onConteo }) {
  const [filtro, setFiltro] = useState('abiertos');
  const [datos, setDatos] = useState({ reportes: [], conteo: {} });
  const [estado, setEstado] = useState({ kind: 'cargando' });
  const [ocupado, setOcupado] = useState('');

  const cargar = async (f = filtro) => {
    const r = await window.Store.reportesWeb(f);
    if (r.ok) {
      setDatos(r.data);
      setEstado({ kind: 'listo' });
      if (onConteo) onConteo(r.data || {});
    } else {
      setEstado({ kind: 'error', error: r.error });
    }
  };
  useEffect(() => { sincronizarReportesWebUnaVez().then(() => cargar(filtro)); }, [filtro]);

  const actuar = async (accion, rep, motivo) => {
    setOcupado(accion + (rep ? rep.id : ''));
    const r = await window.Store.accionReporteWeb(accion, rep && rep.id, motivo);
    setOcupado('');
    if (!r.ok) alert('No se pudo (' + errorReporteWeb(r.error) + ').');
    await cargar();
    return r;
  };
  const reintentar = (rep) => actuar('reintentar', rep);
  const revisado = (rep) => actuar('revisado', rep);
  const mandarHermes = async (rep) => {
    const ya = rep.atendido_via === 'hermes';
    if (!confirm((ya ? 'Este reporte ya se mandó a Hermes. ¿Mandarlo otra vez?\n\n' : '') +
      'Hermes en APOLO lo verificará contra la fuente primaria y te mandará por Telegram el diagnóstico y un plan. ' +
      'No abre ningún PR sin tu OK.')) return;
    const r = await actuar('hermes', rep);
    if (r.ok) alert('Enviado a Hermes. Te escribirá por Telegram en unos minutos.');
  };
  const retirar = async (rep) => {
    const motivo = prompt(
      'Motivo interno (no se publica). El issue se vaciará, se cerrará y se bloqueará en GitHub; el original se queda aquí:',
      rep.issue_num ? 'datos personales' : 'spam');
    if (motivo === null) return;
    const r = await actuar('retirar', rep, motivo);
    if (r.ok && rep.issue_url) {
      alert('Retirado. OJO: GitHub conserva el texto original en el historial de ediciones del issue.\n' +
        'Para borrarlo del todo, ábrelo en GitHub → «Delete issue» (barra derecha):\n' + rep.issue_url);
    }
  };
  const sincronizar = async () => {
    const r = await actuar('sincronizar');
    if (r.ok) alert(`Sincronizado: ${r.data.cambios.cerrados} cerrados y ${r.data.cambios.reabiertos} reabiertos en GitHub.`);
  };

  const c = datos.conteo || {};
  const filtros = [
    ['abiertos', 'Abiertos', contarAbiertosWeb(c)],
    ['pendiente', 'Pendientes', c.pendiente || 0],
    ['cerrado', 'Cerrados', c.cerrado || 0],
    ['retirado', 'Retirados', c.retirado || 0],
    ['todos', 'Todos', Object.values(c).reduce((a, b) => a + b, 0)],
  ];
  const formatos = window.AMX_FORMATOS_ISSUE || {};
  const reintentable = (rep) => rep.estado === 'pendiente'
    || (rep.estado === 'publicando' && Date.now() - Date.parse(rep.actualizado) > 60000);
  const mono = { fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: P.textDim };

  return (
    <div>
      <SectionHead title="Reportes web" sub={`${datos.sin_atender || 0} sin atender · ${c.pendiente || 0} pendientes · ${c.publicado || 0} abiertos en GitHub · sin cuenta, desde el sitio`} action={
        <button onClick={sincronizar} disabled={!!ocupado} style={btnSecondary}>
          {ocupado === 'sincronizar' ? 'Sincronizando…' : '↻ Sincronizar con GitHub'}
        </button>
      }/>
      <p style={txtMuted}>
        Se publican solos en GitHub con la firma de quien reporta. Correo y datos del dispositivo solo se ven aquí.
        «Pendiente» = no se pudo publicar (GitHub falló o se pasó el tope diario): «Reintentar» lo sube.
        «Nuevo» = nadie lo ha atendido: se apaga al marcarlo revisado o al mandarlo a Hermes.
      </p>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 16 }}>
        {filtros.map(([id, label, n]) => (
          <button key={id} onClick={() => setFiltro(id)} style={Object.assign({}, btnGhost, filtro === id ? { color: P.amber, borderColor: P.amber } : {})}>
            {label} ({n})
          </button>
        ))}
      </div>

      {estado.kind === 'cargando' && <p style={txtMuted}>Cargando…</p>}
      {estado.kind === 'error' && <p style={Object.assign({}, txtMuted, { color: P.red })}>No se pudieron leer los reportes ({estado.error}).</p>}
      {estado.kind === 'listo' && datos.reportes.length === 0 && <p style={txtMuted}>No hay reportes en esta vista.</p>}

      {datos.reportes.map((rep) => {
        const f = formatos[rep.formato];
        const est = REPORTE_WEB_ESTADO[rep.estado] || { label: rep.estado, color: P.textDim };
        const campos = f ? f.body.filter((x) => x.type !== 'markdown') : [];
        const abierto = ['pendiente', 'publicando', 'publicado'].includes(rep.estado);
        const nuevo = abierto && !rep.atendido;
        return (
          <div key={rep.id} style={{ background: P.bgCard, border: `1px solid ${P.border}`, padding: 14, marginBottom: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 9, flexWrap: 'wrap', marginBottom: 9 }}>
              <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', padding: '2px 7px', color: '#000', background: est.color }}>{est.label}</span>
              {nuevo && <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', padding: '1px 6px', color: P.amber, border: `1px solid ${P.amber}` }}>NUEVO</span>}
              <span style={{ fontFamily: 'Oswald, sans-serif', fontWeight: 600, fontSize: 14, color: P.text, letterSpacing: '0.04em' }}>{rep.titulo}</span>
              <span style={{ flex: 1 }} />
              <span style={mono}>{rep.id} · {String(rep.creado || '').slice(0, 16).replace('T', ' ')} UTC</span>
            </div>
            <div style={Object.assign({}, mono, { marginBottom: 8 })}>
              Firma: <b style={{ color: P.text }}>{rep.firma}</b>
              {rep.github ? ` · @${rep.github}` : ''} · {rep.email || 'sin correo'}
              {rep.issue_url && <> · <a href={rep.issue_url} target="_blank" rel="noopener noreferrer" style={{ color: P.amber }}>#{rep.issue_num} ↗</a></>}
              {rep.repo && !/armado-en-mexico$/.test(rep.repo) ? ` · ${rep.repo}` : ''}
            </div>
            {rep.error && rep.estado !== 'publicado' &&
              <div style={Object.assign({}, mono, { color: rep.estado === 'retirado' ? P.textDim : P.amber, marginBottom: 8 })}>
                {rep.estado === 'retirado' ? rep.error : '⚠ ' + errorReporteWeb(rep.error)}
              </div>}
            <dl style={{ margin: '0 0 9px', borderLeft: `2px solid ${P.border}`, paddingLeft: 10 }}>
              {campos.map((x) => {
                const v = rep.campos[x.id];
                const texto = x.type === 'checkboxes'
                  ? x.attributes.options.map((o, i) => (v && v[i] ? '☑ ' : '☐ ') + o.label).join('\n')
                  : (v || '—');
                return (
                  <div key={x.id} style={{ marginBottom: 6 }}>
                    <dt style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 9, color: P.textMuted, letterSpacing: '0.12em', textTransform: 'uppercase' }}>{x.attributes.label}</dt>
                    <dd style={{ margin: 0, fontFamily: 'JetBrains Mono, monospace', fontSize: 12, color: P.text, lineHeight: 1.6, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{texto}</dd>
                  </div>
                );
              })}
            </dl>
            {rep.metadata &&
              <details style={{ marginBottom: 9 }}>
                <summary style={Object.assign({}, mono, { cursor: 'pointer' })}>Datos del dispositivo ({rep.metadata.navegador || '?'} · {rep.metadata.sistema || '?'} · {rep.metadata.ventana || '?'})</summary>
                <pre style={{ margin: '6px 0 0', padding: 10, background: P.bg, border: `1px solid ${P.border}`, color: P.textDim, fontSize: 11, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{JSON.stringify(rep.metadata, null, 2)}</pre>
              </details>}
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', alignItems: 'center', flexWrap: 'wrap' }}>
              {rep.atendido &&
                <span style={Object.assign({}, mono, { marginRight: 'auto' })}>
                  ✓ {rep.atendido_via === 'hermes' ? 'Enviado a Hermes' : 'Revisado'} · {String(rep.atendido).slice(0, 16).replace('T', ' ')} UTC
                </span>}
              {nuevo &&
                <button onClick={() => revisado(rep)} disabled={!!ocupado} style={btnGhost}>
                  {ocupado === 'revisado' + rep.id ? 'Marcando…' : 'Marcar revisado'}
                </button>}
              {rep.estado !== 'retirado' &&
                <button onClick={() => mandarHermes(rep)} disabled={!!ocupado} style={btnSecondary}>
                  {ocupado === 'hermes' + rep.id ? 'Enviando…' : rep.atendido_via === 'hermes' ? '↻ Reenviar a Hermes' : '➜ Mandar a Hermes (APOLO)'}
                </button>}
              {rep.estado !== 'retirado' && rep.estado !== 'publicando' &&
                <button onClick={() => retirar(rep)} disabled={!!ocupado} style={btnDanger}>
                  {ocupado === 'retirar' + rep.id ? 'Retirando…' : 'Retirar del público'}
                </button>}
              {reintentable(rep) &&
                <button onClick={() => reintentar(rep)} disabled={!!ocupado} style={btnPrimary}>
                  {ocupado === 'reintentar' + rep.id ? 'Publicando…' : 'Reintentar publicación'}
                </button>}
            </div>
          </div>
        );
      })}
    </div>
  );
}
window.ReportesWebTab = ReportesWebTab;

// ════════════════════════════════════════════════════════════════
// FOTOS — fotos de arma y de accesorio aportadas por la comunidad (#536). Llegan por
// POST /api/append/fotos al R2 privado; aquí se ven junto a la foto actual de
// la ficha y se aprueban o se rechazan con un motivo de la lista fija
// (functions/api/admin/fotos.js). Aprobar no publica nada: la foto entra al
// catálogo por el pipeline de fotos-producto, en un PR.
// ════════════════════════════════════════════════════════════════
const FOTO_ESTADO = {
  pendiente: { label: 'PENDIENTE', color: P.amber },
  aprobada:  { label: 'APROBADA',  color: P.green },
  rechazada: { label: 'RECHAZADA', color: P.red },
  retirada:  { label: 'RETIRADA',  color: P.textDim },
};
const FOTO_ERROR = {
  no_moderable: 'otra persona ya decidió esta foto; se recarga la lista',
  motivo_invalido: 'elige un motivo de la lista',
  sin_backend: 'el servidor no tiene D1 o R2 conectados',
  sin_conexion_o_sesion: 'sin conexión o la sesión de Access caducó',
};
const errorFoto = (e) => (e && (FOTO_ERROR[e] || e)) || '';

// La pieza de una foto: arma o accesorio según `entidad` (los ids chocan: el 113 de accesorio no
// es el arma 113). Sin `entidad` (D1 sin migrar) es arma. Devuelve { tipo, nombre, foto }.
function piezaDeFoto(f) {
  if (f.entidad === 'accesorio') {
    const acc = (window.ACCESORIOS || []).find((a) => a.id === f.arma_id);
    const sinFoto = !acc || (window.accesorioSinFoto ? window.accesorioSinFoto(acc) : !acc.img);
    return { tipo: 'ACCESORIO', nombre: acc ? acc.nombre : 'Accesorio #' + f.arma_id, foto: sinFoto ? null : '/' + acc.img.replace(/^\//, '') };
  }
  const arma = (window.DB || []).find((a) => a.id === f.arma_id);
  return { tipo: 'ARMA', nombre: arma ? arma.nombre : 'Arma #' + f.arma_id, foto: arma && !window.armaSinFoto(arma) ? '/' + arma.img.replace(/^\//, '') : null };
}
window.amxPiezaDeFoto = piezaDeFoto;

function FotosTab({ onConteo }) {
  const [filtro, setFiltro] = useState('pendiente');
  const [datos, setDatos] = useState({ fotos: [], conteo: {}, motivos: {} });
  const [estado, setEstado] = useState({ kind: 'cargando' });
  const [ocupado, setOcupado] = useState('');
  const [motivos, setMotivos] = useState({});   // id → motivo elegido en el desplegable

  const cargar = async (f = filtro) => {
    const r = await window.Store.fotosComunidad(f);
    if (r.ok) {
      setDatos(r.data);
      setEstado({ kind: 'listo' });
      if (onConteo) onConteo(r.data || {});
    } else {
      setEstado({ kind: 'error', error: r.error });
    }
  };
  useEffect(() => { cargar(filtro); }, [filtro]);

  const actuar = async (accion, foto, motivo) => {
    setOcupado(accion + foto.id);
    const r = await window.Store.accionFotoComunidad(accion, foto.id, motivo);
    setOcupado('');
    if (!r.ok) alert('No se pudo (' + errorFoto(r.error) + ').');
    await cargar();
  };
  const aprobar = (f) => actuar('aprobar', f);
  const rechazar = (f) => {
    const m = motivos[f.id];
    if (!m) { alert('Elige primero el motivo del rechazo.'); return; }
    if (!confirm('Rechazar esta foto borra la imagen del servidor. ¿Seguir?')) return;
    actuar('rechazar', f, m);
  };
  const retirar = (f) => {
    if (!confirm('Retirar borra la imagen del servidor (el autor lo pidió o hubo un problema). Si ya se publicó, la ficha hay que revertirla en un PR. ¿Seguir?')) return;
    actuar('retirar', f);
  };

  const c = datos.conteo || {};
  const filtros = [
    ['pendiente', 'Pendientes', c.pendiente || 0],
    ['aprobada', 'Aprobadas', c.aprobada || 0],
    ['rechazada', 'Rechazadas', c.rechazada || 0],
    ['retirada', 'Retiradas', c.retirada || 0],
    ['todas', 'Todas', Object.values(c).reduce((a, b) => a + b, 0)],
  ];
  const lista = datos.motivos || {};
  const mono = { fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: P.textDim };
  const etq = { fontFamily: 'JetBrains Mono, monospace', fontSize: 9, color: P.textMuted, letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 4 };
  const marco = { background: '#fff', border: `1px solid ${P.border}`, display: 'flex', alignItems: 'center', justifyContent: 'center', height: 220, overflow: 'hidden' };
  const imagen = { maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' };

  return (
    <div>
      <SectionHead title="Fotos de la comunidad" sub={`${c.pendiente || 0} por revisar · ${c.aprobada || 0} aprobadas · llegan del formulario de armado.mx, sin cuenta`} />
      <p style={txtMuted}>
        La foto aportada se ve a la izquierda y la que tiene hoy la ficha, a la derecha. Cada una dice si es de un ARMA o de un ACCESORIO.
        Arma: de perfil con el cañón a la derecha, el modelo y el acabado exactos, fondo liso, sin manos ni número de serie visible.
        Accesorio: la pieza sola (sin el arma), del modelo y calibre exactos, fondo liso. Aprobar no publica nada: la foto entra
        al catálogo con el flujo de fotos-producto. Rechazar o retirar borra la imagen del servidor. El correo solo se ve aquí.
      </p>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 16 }}>
        {filtros.map(([id, label, n]) => (
          <button key={id} onClick={() => setFiltro(id)} style={Object.assign({}, btnGhost, filtro === id ? { color: P.amber, borderColor: P.amber } : {})}>
            {label} ({n})
          </button>
        ))}
      </div>

      {estado.kind === 'cargando' && <p style={txtMuted}>Cargando…</p>}
      {estado.kind === 'error' && <p style={Object.assign({}, txtMuted, { color: P.red })}>No se pudieron leer las fotos ({errorFoto(estado.error)}).</p>}
      {estado.kind === 'listo' && datos.fotos.length === 0 && <p style={txtMuted}>No hay fotos en esta vista.</p>}

      {datos.fotos.map((f) => {
        const est = FOTO_ESTADO[f.estado] || { label: f.estado, color: P.textDim };
        const pieza = piezaDeFoto(f);
        const actual = pieza.foto;
        const pendiente = f.estado === 'pendiente';
        return (
          <div key={f.id} style={{ background: P.bgCard, border: `1px solid ${P.border}`, padding: 14, marginBottom: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 9, flexWrap: 'wrap', marginBottom: 9 }}>
              <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', padding: '2px 7px', color: '#000', background: est.color }}>{est.label}</span>
              <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', padding: '1px 6px', color: P.text, border: `1px solid ${P.border}` }}>{pieza.tipo}</span>
              <span style={{ fontFamily: 'Oswald, sans-serif', fontWeight: 600, fontSize: 14, color: P.text, letterSpacing: '0.04em' }}>{pieza.nombre}</span>
              <span style={{ flex: 1 }} />
              <span style={mono}>{f.id} · {String(f.creado || '').slice(0, 16).replace('T', ' ')} UTC</span>
            </div>
            <div style={Object.assign({}, mono, { marginBottom: 10, overflowWrap: 'anywhere' })}>
              Firma: <b style={{ color: P.text }}>{f.firma}</b>
              {f.github ? <> · <a href={'https://github.com/' + f.github} target="_blank" rel="noopener noreferrer" style={{ color: P.amber }}>@{f.github} ↗</a></> : ''} · {f.email || 'sin correo'} · {Math.round((f.bytes || 0) / 1024)} KB
              {f.nota ? <div style={{ marginTop: 4, color: P.text, whiteSpace: 'pre-wrap' }}>Nota: {f.nota}</div> : null}
              {f.motivo && f.estado !== 'aprobada' ? <div style={{ marginTop: 4 }}>Motivo: {lista[f.motivo] || f.motivo}</div> : null}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12, marginBottom: 12 }}>
              <div style={{ minWidth: 0 }}>
                <div style={etq}>Aportada</div>
                <div style={marco}>
                  {f.tiene_imagen
                    ? <img src={window.Store.fotoComunidadUrl(f.id)} alt={'Foto aportada para ' + pieza.nombre} style={imagen} loading="lazy" />
                    : <span style={Object.assign({}, mono, { color: '#555' })}>imagen borrada del servidor</span>}
                </div>
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={etq}>Foto actual de la ficha</div>
                <div style={marco}>
                  {actual
                    ? <img src={actual} alt={'Foto actual de ' + pieza.nombre} style={imagen} loading="lazy" />
                    : <span style={Object.assign({}, mono, { color: '#555' })}>la ficha no tiene foto</span>}
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', alignItems: 'center', flexWrap: 'wrap' }}>
              {pendiente && <>
                <select value={motivos[f.id] || ''} onChange={(e) => setMotivos(Object.assign({}, motivos, { [f.id]: e.target.value }))}
                  aria-label="Motivo del rechazo" style={Object.assign(selStyle(), { width: 'auto', maxWidth: '100%', flex: '1 1 220px' })}>
                  <option value="">Motivo del rechazo…</option>
                  {Object.entries(lista).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
                <button onClick={() => rechazar(f)} disabled={!!ocupado} style={btnDanger}>
                  {ocupado === 'rechazar' + f.id ? 'Rechazando…' : 'Rechazar'}
                </button>
                <button onClick={() => aprobar(f)} disabled={!!ocupado} style={btnPrimary}>
                  {ocupado === 'aprobar' + f.id ? 'Aprobando…' : 'Aprobar'}
                </button>
              </>}
              {f.estado === 'aprobada' &&
                <button onClick={() => retirar(f)} disabled={!!ocupado} style={btnDanger}>
                  {ocupado === 'retirar' + f.id ? 'Retirando…' : 'Retirar'}
                </button>}
            </div>
          </div>
        );
      })}
    </div>
  );
}
window.FotosTab = FotosTab;

// ════════════════════════════════════════════════════════════════
// BULK IMPORT (CSV) — añadir/modificar masivamente con hojas de datos
// ════════════════════════════════════════════════════════════════
function BulkImportTab() {
  const [csvText, setCsvText] = useState('');
  const [mode, setMode] = useState('merge');
  const [result, setResult] = useState(null);
  const fileRef = useRef(null);

  const handleFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const r = new FileReader();
    r.onload = (ev) => setCsvText(ev.target.result);
    r.readAsText(file);
  };

  const doImport = () => {
    if (!csvText.trim()) { alert('Pega o carga un CSV primero.'); return; }
    if (mode === 'replace' && !confirm('Modo REEMPLAZAR: el catálogo actual será BORRADO y reemplazado por las filas del CSV. ¿Continuar?')) return;
    try {
      const out = window.Store.importCsv(csvText, mode);
      setResult(out);
      if (out.errors.length === 0) {
        alert(`✓ Importación exitosa: ${out.added} añadidas, ${out.updated} actualizadas.`);
      }
    } catch (e) {
      alert('Error: ' + e.message);
    }
  };

  const downloadTemplate = () => {
    const headers = 'id,nombre,marca,tipo,pais,calibre,capacidad,peso,longitud,mecanismo,anio,era,img,avail,availLabel,priceExact,priceLvl,dcamRef,legalTit,legalDesc,disponibilidad,uses,historia';
    const sample = ',Ejemplo Pistola,Marca X,pistola,México,9mm Parabellum,15+1,750g,185mm,"Semi-auto, striker",2025,moderno,,dcam,Uso civil — DCAM,"$10,000 MXN",2,REF DCAM ABC,Civil — DCAM,Descripción legal,DCAM Naucalpan;OTCA Monterrey,domicilio;club,Texto de la historia';
    const blob = new Blob([headers + '\n' + sample], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'armado-mx-plantilla.csv';
    a.click(); URL.revokeObjectURL(url);
  };

  const downloadCurrent = () => {
    const csv = window.Store.exportCsv();
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'armado-mx-catalogo-' + new Date().toISOString().slice(0,10) + '.csv';
    a.click(); URL.revokeObjectURL(url);
  };

  return (
    <div>
      <SectionHead title="Importar / Editar masivo (CSV)" sub="Carga una hoja de cálculo de Google Sheets o Excel exportada como CSV" />

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18, marginBottom: 20 }}>
        <Card title="① Descargar plantilla">
          <p style={txtMuted}>Plantilla en blanco con todas las columnas y un ejemplo de fila. Ábrela en Excel o Google Sheets y rellena.</p>
          <button onClick={downloadTemplate} style={btnSecondary}>📥 plantilla.csv</button>
        </Card>
        <Card title="② Descargar catálogo actual">
          <p style={txtMuted}>Exporta las {window.Store.getArmas().length} armas actuales para editarlas en una hoja y reimportarlas.</p>
          <button onClick={downloadCurrent} style={btnSecondary}>📥 catalogo-actual.csv</button>
        </Card>
      </div>

      <Card title="③ Importar CSV editado">
        <p style={txtMuted}>
          <b style={{ color: P.amber }}>MERGE</b> = añade nuevas filas (sin id) y actualiza existentes (con id).<br/>
          <b style={{ color: P.red }}>REPLACE</b> = borra el catálogo y lo reemplaza con el CSV completo.<br/>
          Columnas <b>uses</b> y <b>disponibilidad</b> aceptan múltiples valores separados por <code style={{ color: P.amber }}>;</code> (punto y coma).
        </p>

        <div style={{ display: 'flex', gap: 12, marginBottom: 10, alignItems: 'center' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: P.text, cursor: 'pointer' }}>
            <input type="radio" name="csvmode" checked={mode === 'merge'} onChange={() => setMode('merge')} /> MERGE (recomendado)
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: P.red, cursor: 'pointer' }}>
            <input type="radio" name="csvmode" checked={mode === 'replace'} onChange={() => setMode('replace')} /> REPLACE
          </label>
        </div>

        <input type="file" accept=".csv,.txt" ref={fileRef} onChange={handleFile} style={{
          fontFamily: 'JetBrains Mono, monospace', fontSize: 11,
          color: P.text, marginBottom: 8,
        }} />
        <textarea value={csvText} onChange={(e) => setCsvText(e.target.value)}
          placeholder="O pega aquí el CSV..."
          style={Object.assign({}, taStyle(), { minHeight: 180, fontSize: 10 })}
          rows={10} />
        <button onClick={doImport} disabled={!csvText.trim()}
          style={Object.assign({}, btnPrimary, { marginTop: 10, opacity: csvText.trim() ? 1 : 0.5 })}>
          ⬆ Procesar CSV
        </button>
      </Card>

      {result && (
        <div style={{ marginTop: 18 }}>
          <Card title="Resultado de la importación">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14, marginBottom: 12 }}>
              <div style={{ background: P.bg, border: `1px solid ${P.military}`, padding: 14, textAlign: 'center' }}>
                <div style={{ fontFamily: 'Oswald, sans-serif', fontSize: 28, fontWeight: 700, color: P.military }}>{result.added}</div>
                <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 9, color: P.textDim, letterSpacing: '0.15em' }}>AÑADIDAS</div>
              </div>
              <div style={{ background: P.bg, border: `1px solid ${P.amber}`, padding: 14, textAlign: 'center' }}>
                <div style={{ fontFamily: 'Oswald, sans-serif', fontSize: 28, fontWeight: 700, color: P.amber }}>{result.updated}</div>
                <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 9, color: P.textDim, letterSpacing: '0.15em' }}>ACTUALIZADAS</div>
              </div>
              <div style={{ background: P.bg, border: `1px solid ${result.errors.length ? P.red : P.border}`, padding: 14, textAlign: 'center' }}>
                <div style={{ fontFamily: 'Oswald, sans-serif', fontSize: 28, fontWeight: 700, color: result.errors.length ? P.red : P.textMuted }}>{result.errors.length}</div>
                <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 9, color: P.textDim, letterSpacing: '0.15em' }}>ERRORES</div>
              </div>
            </div>
            {result.errors.length > 0 && (
              <div style={{ background: P.bg, border: `1px solid ${P.red}`, padding: 12, maxHeight: 200, overflowY: 'auto' }}>
                {result.errors.map((e, i) => (
                  <div key={i} style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 10, color: P.text, padding: '4px 0' }}>
                    <span style={{ color: P.red }}>FILA {e.row}:</span> {e.reason}
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      )}
    </div>
  );
}
window.BulkImportTab = BulkImportTab;

// ════════════════════════════════════════════════════════════════
// PROMOS TAB — editor de slides del banner del Home
// ════════════════════════════════════════════════════════════════
function PromosTab() {
  const [promos, setPromos] = useState(window.Store.getPromos());
  const [editing, setEditing] = useState(null);
  const refresh = () => setPromos(window.Store.getPromos());
  useEffect(() => window.Store.onChange(refresh), []);

  const add = () => setEditing({
    id: '', eyebrow: '', title: '', subtitle: '', cta: '', ctaTarget: 'catalog',
    bgImage: '', bgColor: '#0d0f0c', accent: '#c9a227',
  });
  const del = (id) => {
    if (!confirm('¿Eliminar este slide?')) return;
    window.Store.deletePromo(id);
  };
  const move = (idx, dir) => {
    const arr = [...promos];
    const j = idx + dir;
    if (j < 0 || j >= arr.length) return;
    [arr[idx], arr[j]] = [arr[j], arr[idx]];
    window.Store.savePromos(arr);
  };

  return (
    <div>
      <SectionHead title="Slider de promociones" sub="Banners editables que aparecen al inicio de la Home" action={
        <button onClick={add} style={btnPrimary}>＋ Nuevo slide</button>
      } />

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {promos.map((p, i) => (
          <div key={p.id} style={{
            background: p.bgColor || P.bgElev,
            border: `1px solid ${p.accent || P.amber}`,
            padding: 18,
            position: 'relative',
            display: 'grid', gridTemplateColumns: '1fr 200px', gap: 16,
          }}>
            <div>
              <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 9, color: p.accent || P.amber, letterSpacing: '0.2em', marginBottom: 4 }}>SLIDE {String(i+1).padStart(2,'0')} · {p.eyebrow}</div>
              <div style={{ fontFamily: 'Oswald, sans-serif', fontWeight: 700, fontSize: 22, color: P.text, textTransform: 'uppercase', letterSpacing: '0.02em', marginBottom: 6, lineHeight: 1.1 }}>{p.title}</div>
              <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: P.textDim, lineHeight: 1.5, marginBottom: 8 }}>{p.subtitle}</div>
              <div style={{ display: 'inline-block', background: p.accent || P.amber, color: '#000', padding: '5px 12px', fontFamily: 'Oswald, sans-serif', fontWeight: 700, fontSize: 11, letterSpacing: '0.15em', textTransform: 'uppercase' }}>{p.cta} → {p.ctaTarget}</div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <button onClick={() => setEditing({ ...p })} style={btnSecondary}>✎ Editar</button>
              <div style={{ display: 'flex', gap: 4 }}>
                <button onClick={() => move(i, -1)} disabled={i===0} style={Object.assign({}, btnTiny, { flex: 1 })}>▲</button>
                <button onClick={() => move(i, 1)} disabled={i===promos.length-1} style={Object.assign({}, btnTiny, { flex: 1 })}>▼</button>
              </div>
              <button onClick={() => del(p.id)} style={btnDanger}>✕ Eliminar</button>
            </div>
          </div>
        ))}
      </div>

      {editing && <PromoEditor promo={editing} onSave={() => setEditing(null)} onCancel={() => setEditing(null)} />}
    </div>
  );
}
window.PromosTab = PromosTab;

function PromoEditor({ promo, onSave, onCancel }) {
  const [f, setF] = useState(promo);
  const set = (k, v) => setF(p => ({ ...p, [k]: v }));
  const bgFileRef = useRef(null);
  const uploadBg = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 400 * 1024) {
      if (!confirm('La imagen pesa ' + Math.round(file.size / 1024) + 'KB. ' +
        'Para mejor rendimiento en móvil se recomienda <400KB. ¿Continuar igualmente?')) return;
    }
    const r = new FileReader();
    r.onload = (ev) => set('bgImage', ev.target.result);
    r.readAsDataURL(file);
  };
  // Sólo URLs http(s) o data:image, sin caracteres que rompan el url("...") en CSS del slider
  const sanitizeBg = (v) => {
    v = (v || '').trim();
    if (!v) return '';
    if (!/^(https?:\/\/|data:image\/)/i.test(v)) return '';
    if (/["')]|\s/.test(v)) return '';
    return v;
  };
  const save = () => {
    if (!f.title) { alert('Falta el título del slide.'); return; }
    const clean = Object.assign({}, f, { bgImage: sanitizeBg(f.bgImage) });
    if (f.bgImage && !clean.bgImage) {
      if (!confirm('La imagen de fondo no es una URL http(s) o data:image válida y se ignorará. ¿Guardar de todas formas?')) return;
    }
    window.Store.upsertPromo(clean);
    onSave();
  };
  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 9999,
      background: 'rgba(7,8,10,0.92)', backdropFilter: 'blur(6px)',
      overflowY: 'auto', padding: '40px 20px',
    }}>
      <div style={{ maxWidth: 680, margin: '0 auto', background: P.bgCard, border: `1px solid ${P.amber}` }}>
        <div style={{ background: P.bgElev, padding: '14px 22px', borderBottom: `2px solid ${P.amber}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontFamily: 'Oswald, sans-serif', fontWeight: 700, fontSize: 18, textTransform: 'uppercase' }}>
            {promo.id ? '✎ Editar slide' : '＋ Nuevo slide'}
          </div>
          <button onClick={onCancel} style={btnGhost}>✕ Cerrar</button>
        </div>
        <div style={{ padding: 22, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
          <FormField label="Eyebrow"><input value={f.eyebrow} onChange={(e) => set('eyebrow', e.target.value)} style={inpStyle()} placeholder="◆ ENCICLOPEDIA TÁCTICA · 2026" /></FormField>
          <FormField label="Texto del botón">
            <input value={f.cta} onChange={(e) => set('cta', e.target.value)} style={inpStyle()} placeholder="Explorar arsenal" />
          </FormField>
          <FormField label="Título principal" span="2">
            <input value={f.title} onChange={(e) => set('title', e.target.value)} style={inpStyle()} placeholder="Conoce las armas legales en México" />
          </FormField>
          <FormField label="Subtítulo / descripción" span="2">
            <textarea value={f.subtitle} onChange={(e) => set('subtitle', e.target.value)} style={taStyle()} rows={2} placeholder="Texto de apoyo, ~140 caracteres" />
          </FormField>
          <FormField label="Imagen de fondo (opcional)" span="2">
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14, marginTop: 4 }}>
              <div style={{
                width: 112, height: 63, background: P.bg,
                border: `1px dashed ${P.border}`, borderRadius: 6,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                overflow: 'hidden', color: P.textMuted, fontSize: 10, flexShrink: 0,
              }}>
                {f.bgImage
                  ? <img src={f.bgImage} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  : 'Sin imagen'}
              </div>
              <div style={{ flex: 1 }}>
                <input ref={bgFileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={uploadBg} />
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button type="button" onClick={() => bgFileRef.current.click()} style={btnPrimary}>📤 Subir imagen</button>
                  {f.bgImage && (
                    <button type="button" onClick={() => set('bgImage', '')} style={Object.assign({}, btnGhost, { color: '#ff8b8b' })}>
                      Quitar
                    </button>
                  )}
                </div>
                <div style={{ fontSize: 11, color: P.textMuted, marginTop: 8, lineHeight: 1.5 }}>
                  Recomendado: JPG/WebP horizontal ~1600×640, &lt;400KB. El texto se superpone con un degradado oscuro.<br/>
                  También puedes pegar una URL pública abajo.
                </div>
                <input value={f.bgImage || ''} onChange={(e) => set('bgImage', e.target.value)}
                  style={Object.assign({}, inpStyle(), { marginTop: 10 })}
                  placeholder="O pega una URL: https://...jpg" />
              </div>
            </div>
          </FormField>
          <FormField label="Color de fondo">
            <input type="color" value={f.bgColor || '#0d0f0c'} onChange={(e) => set('bgColor', e.target.value)} style={Object.assign({}, inpStyle(), { padding: 4, height: 38 })} />
          </FormField>
          <FormField label="Color de acento">
            <input type="color" value={f.accent || '#c9a227'} onChange={(e) => set('accent', e.target.value)} style={Object.assign({}, inpStyle(), { padding: 4, height: 38 })} />
          </FormField>
          <FormField label="Destino del botón">
            <select value={f.ctaTarget} onChange={(e) => set('ctaTarget', e.target.value)} style={selStyle()}>
              <option value="catalog">Catálogo</option>
              <option value="legal">Legalidad</option>
              <option value="faq">FAQ</option>
              <option value="about">Acerca</option>
              <option value="compare">Comparador</option>
            </select>
          </FormField>
        </div>
        <div style={{ padding: '14px 22px', borderTop: `1px solid ${P.border}`, background: P.bgElev, display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <button onClick={onCancel} style={btnGhost}>Cancelar</button>
          <button onClick={save} style={btnPrimary}>💾 Guardar slide</button>
        </div>
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════
// FAVORITES TAB — selección de armas "Favoritas del equipo"
// ════════════════════════════════════════════════════════════════
function FavoritesTab() {
  const [favs, setFavs] = useState(window.Store.getFavorites());
  const [q, setQ] = useState('');

  const save = (ids) => {
    setFavs(ids);
    window.Store.setFavorites(ids);
  };
  const toggle = (id) => save(favs.includes(id) ? favs.filter(x => x !== id) : [...favs, id]);
  const move = (id, dir) => {
    const idx = favs.indexOf(id);
    if (idx < 0) return;
    const ni = idx + dir;
    if (ni < 0 || ni >= favs.length) return;
    const arr = [...favs];
    [arr[idx], arr[ni]] = [arr[ni], arr[idx]];
    save(arr);
  };

  const armas = window.Store.getArmas();
  const query = q.trim().toLowerCase();
  const candidates = armas.filter(a =>
    !query ||
    a.nombre.toLowerCase().includes(query) ||
    a.marca.toLowerCase().includes(query) ||
    a.calibre.toLowerCase().includes(query)
  );

  const favArmas = favs.map(id => armas.find(a => a.id === id)).filter(Boolean);

  return (
    <div style={{ maxWidth: 1400, margin: '0 auto', padding: '28px' }}>
      <div style={{
        fontFamily: 'Oswald, sans-serif', fontWeight: 700,
        fontSize: 22, letterSpacing: '0.04em',
        textTransform: 'uppercase', marginBottom: 8, color: P.text,
      }}>★ Favoritos del equipo</div>
      <p style={{ fontSize: 13, color: P.textDim, marginBottom: 22, maxWidth: 700, lineHeight: 1.5 }}>
        Selección editorial: estas armas aparecen en el carrusel <b style={{ color: P.amber }}>"Favoritos de Armas M&S"</b> en el inicio de la app. Arrastra o usa las flechas para reordenar.
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 22 }}>
        {/* COLUMNA: Favoritos actuales */}
        <div style={{
          background: P.bgCard, border: `1px solid ${P.border}`,
          padding: 16,
        }}>
          <div style={{
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: 11, color: P.amber, letterSpacing: '0.15em',
            textTransform: 'uppercase', marginBottom: 12,
            display: 'flex', justifyContent: 'space-between',
          }}>
            <span>Seleccionadas · {favArmas.length}</span>
            {favArmas.length > 0 && (
              <button onClick={() => { if (confirm('¿Vaciar la lista de favoritos?')) save([]); }} style={{
                background: 'none', border: 'none', color: P.textMuted,
                fontSize: 11, cursor: 'pointer', fontFamily: 'inherit',
              }}>Vaciar todas</button>
            )}
          </div>
          {favArmas.length === 0 ? (
            <div style={{
              padding: 30, textAlign: 'center',
              border: `1px dashed ${P.border}`,
              color: P.textMuted, fontFamily: 'JetBrains Mono, monospace',
              fontSize: 12, lineHeight: 1.5,
            }}>
              No hay favoritos.<br/>Añade desde la columna de la derecha.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {favArmas.map((a, i) => (
                <div key={a.id} style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  padding: 8, background: P.bgElev,
                  border: `1px solid ${P.border}`,
                }}>
                  <span style={{
                    fontFamily: 'Oswald, sans-serif', fontWeight: 700,
                    fontSize: 14, color: P.amber, minWidth: 22,
                  }}>{String(i + 1).padStart(2, '0')}</span>
                  <img src={a.img} alt="" style={{
                    width: 40, height: 32, objectFit: 'contain',
                    background: P.bg,
                  }} onError={(e) => { e.target.src = window.armaPlaceholder(a); e.target.onerror = null; }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{
                      fontFamily: 'Oswald, sans-serif', fontWeight: 600,
                      fontSize: 13, color: P.text,
                      whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                    }}>{a.nombre}</div>
                    <div style={{
                      fontFamily: 'JetBrains Mono, monospace',
                      fontSize: 10, color: P.textMuted, letterSpacing: '0.06em',
                    }}>{a.marca} · {a.calibre}</div>
                  </div>
                  <button onClick={() => move(a.id, -1)} disabled={i === 0} style={favBtn(i === 0)}>▲</button>
                  <button onClick={() => move(a.id, 1)} disabled={i === favArmas.length - 1} style={favBtn(i === favArmas.length - 1)}>▼</button>
                  <button onClick={() => toggle(a.id)} style={Object.assign({}, favBtn(false), { color: '#ff8b8b' })}>✕</button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* COLUMNA: Buscar y añadir */}
        <div style={{ background: P.bgCard, border: `1px solid ${P.border}`, padding: 16 }}>
          <div style={{
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: 11, color: P.amber, letterSpacing: '0.15em',
            textTransform: 'uppercase', marginBottom: 12,
          }}>Catálogo · añadir armas</div>
          <input type="text" value={q} onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar por nombre, marca o calibre..."
            style={Object.assign({}, inpStyle(), { marginBottom: 12 })} />
          <div style={{
            maxHeight: 520, overflowY: 'auto',
            display: 'flex', flexDirection: 'column', gap: 4,
          }}>
            {candidates.map(a => {
              const active = favs.includes(a.id);
              return (
                <button key={a.id} onClick={() => toggle(a.id)} style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  padding: 7, background: active ? P.bgElev : P.bg,
                  border: `1px solid ${active ? P.amber : P.border}`,
                  cursor: 'pointer', textAlign: 'left', width: '100%',
                  transition: 'all 0.15s',
                }}>
                  <img src={a.img} alt="" style={{ width: 34, height: 28, objectFit: 'contain', background: P.bgElev }}
                    onError={(e) => { e.target.src = window.armaPlaceholder(a); e.target.onerror = null; }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{
                      fontFamily: 'Oswald, sans-serif', fontWeight: 600,
                      fontSize: 12, color: P.text,
                      whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                    }}>{a.nombre}</div>
                    <div style={{
                      fontFamily: 'JetBrains Mono, monospace',
                      fontSize: 9, color: P.textMuted, letterSpacing: '0.06em',
                    }}>{a.marca} · {a.calibre}</div>
                  </div>
                  <span style={{
                    color: active ? '#000' : P.amber,
                    background: active ? P.amber : 'transparent',
                    border: `1px solid ${P.amber}`,
                    padding: '4px 8px', fontSize: 10,
                    fontFamily: 'JetBrains Mono, monospace',
                    fontWeight: 700, letterSpacing: '0.05em',
                  }}>{active ? '★ AÑADIDA' : '＋ Añadir'}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
function favBtn(disabled) {
  return {
    background: 'none', border: `1px solid ${P.border}`,
    color: disabled ? P.textMuted : P.text,
    cursor: disabled ? 'not-allowed' : 'pointer',
    width: 26, height: 26, fontSize: 11, lineHeight: 1,
    fontFamily: 'JetBrains Mono, monospace',
  };
}
window.FavoritesTab = FavoritesTab;

// ════════════════════════════════════════════════════════════════
// BRANDING TAB — logo de la app + texto del header
// ════════════════════════════════════════════════════════════════
function BrandingTab() {
  const [cfg, setCfg] = useState(window.Store.getAppConfig());
  const fileRef = useRef(null);

  const save = (patch) => {
    const next = Object.assign({}, cfg, patch);
    setCfg(next);
    window.Store.setAppConfig(patch);
  };

  const upload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 200 * 1024) {
      if (!confirm('La imagen pesa ' + Math.round(file.size/1024) + 'KB. ' +
        'Para mejor rendimiento en mobile se recomienda <200KB. ¿Continuar igualmente?')) return;
    }
    const r = new FileReader();
    r.onload = (ev) => save({ logo: ev.target.result });
    r.readAsDataURL(file);
  };

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: 28 }}>
      <div style={{
        fontFamily: 'Oswald, sans-serif', fontWeight: 700,
        fontSize: 22, letterSpacing: '0.04em',
        textTransform: 'uppercase', marginBottom: 8, color: P.text,
      }}>◆ Branding de la app</div>
      <p style={{ fontSize: 13, color: P.textDim, marginBottom: 22, lineHeight: 1.5, maxWidth: 640 }}>
        Cambia el logo del header y el texto que ven los usuarios. Esto afecta solo la versión móvil — el panel admin mantiene su propio branding.
      </p>

      {/* PREVIEW */}
      <div style={{
        background: 'rgba(13,15,12,0.92)',
        border: `1px solid ${P.border}`,
        borderRadius: 4,
        padding: '14px 16px',
        display: 'flex', alignItems: 'center', gap: 10,
        marginBottom: 24,
      }}>
        <div style={{
          fontFamily: 'JetBrains Mono, monospace',
          fontSize: 10, color: P.textMuted,
          letterSpacing: '0.12em',
          marginRight: 12, textTransform: 'uppercase',
        }}>PREVIEW MÓVIL ▸</div>
        {cfg.logo ? (
          <img src={cfg.logo} alt="logo" style={{
            width: 28, height: 28, objectFit: 'contain', borderRadius: 6,
          }} />
        ) : (
          <span style={{
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            width: 28, height: 28,
            border: `1.5px dashed ${P.amber}`, borderRadius: 6,
            color: P.amber, fontFamily: 'JetBrains Mono, monospace',
            fontSize: 9, letterSpacing: '0.1em',
            background: 'rgba(201,162,39,0.08)',
          }}>LOGO</span>
        )}
        <div style={{
          fontFamily: 'Oswald, sans-serif', fontWeight: 700,
          fontSize: 16, color: P.amber, letterSpacing: '0.08em',
        }}>
          {(cfg.logoText || 'ARMADO en MX').split(/\s+(?=en\s+MX)/i).map((part, i) =>
            i === 0
              ? <span key="t">{part}</span>
              : <span key="s" style={{ color: P.textDim, fontWeight: 400, fontSize: '0.72em', marginLeft: 4 }}>{part}</span>
          )}
        </div>
      </div>

      {/* LOGO uploader */}
      <FormField label="Logo de la app" span="2">
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14, marginTop: 4 }}>
          <div style={{
            width: 72, height: 72, background: P.bg,
            border: `1px dashed ${P.border}`, borderRadius: 6,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: P.textMuted, fontSize: 10,
          }}>
            {cfg.logo ? <img src={cfg.logo} alt="" style={{ maxWidth: '85%', maxHeight: '85%', objectFit: 'contain' }} /> : 'Sin logo'}
          </div>
          <div style={{ flex: 1 }}>
            <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={upload} />
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button onClick={() => fileRef.current.click()} style={btnPrimary}>📤 Subir imagen</button>
              {cfg.logo && (
                <button onClick={() => save({ logo: '' })} style={Object.assign({}, btnGhost, { color: '#ff8b8b' })}>
                  Quitar logo
                </button>
              )}
            </div>
            <div style={{ fontSize: 11, color: P.textMuted, marginTop: 8, lineHeight: 1.5 }}>
              Recomendado: PNG con fondo transparente, cuadrado, mínimo 128×128px, &lt;200KB.<br/>
              También puedes pegar una URL pública en el campo de abajo.
            </div>
            <input value={cfg.logo || ''} onChange={(e) => save({ logo: e.target.value })}
              style={Object.assign({}, inpStyle(), { marginTop: 10 })}
              placeholder="O pega una URL: https://..." />
          </div>
        </div>
      </FormField>

      <FormField label="Texto del header">
        <input value={cfg.logoText || ''} onChange={(e) => save({ logoText: e.target.value })}
          style={inpStyle()} placeholder="ARMADO en MX" />
        <div style={{ fontSize: 11, color: P.textMuted, marginTop: 6 }}>
          Tip: la segunda palabra ("en MX") se muestra más pequeña automáticamente.
        </div>
      </FormField>

      <FormField label="Nombre del equipo (carrusel de favoritos)">
        <input value={cfg.teamName || ''} onChange={(e) => save({ teamName: e.target.value })}
          style={inpStyle()} placeholder="Armas M&S" />
        <div style={{ fontSize: 11, color: P.textMuted, marginTop: 6 }}>
          Aparece como "Favoritos de <b>{cfg.teamName || 'Armas M&S'}</b>" en la home.
        </div>
      </FormField>
    </div>
  );
}
window.BrandingTab = BrandingTab;

// ════════════════════════════════════════════════════════════════
// MANUALES / INVENTARIOS — biblioteca de PDFs oficiales DCAM-SEDENA
// ════════════════════════════════════════════════════════════════
function fmtFecha(f) {
  if (!f) return '—';
  const d = new Date(f + (f.length === 10 ? 'T12:00:00' : ''));
  if (isNaN(d)) return f;
  return d.toLocaleDateString('es-MX', { day: '2-digit', month: 'long', year: 'numeric' });
}

function ManualesTab() {
  const [manuales, setManuales] = useState(window.Store.getManuales());
  const [editing, setEditing] = useState(null); // manual object or 'new'
  const refresh = () => setManuales(window.Store.getManuales());

  const add = () => setEditing({ nombre: '', fecha: '', url: '', fileName: '' });
  const remove = (m) => {
    if (!confirm('¿Eliminar el inventario "' + (m.nombre || 'sin nombre') + '"?\n\nLas fichas que lo referencian dejarán de mostrar el enlace al PDF.')) return;
    window.Store.deleteManual(m.id);
    refresh();
  };

  // cuántas armas referencian cada manual (en su historial de precios)
  const usageCount = (mid) => {
    let n = 0;
    window.Store.getArmas().forEach(a => {
      const h = window.Store.getPriceHistory(a.id) || [];
      if (h.some(e => e.manualId === mid)) n++;
    });
    return n;
  };

  return (
    <div>
      <SectionHead
        title="Inventarios oficiales DCAM-SEDENA"
        sub={`${manuales.length} ${manuales.length === 1 ? 'PDF cargado' : 'PDFs cargados'} · fuente verificable de los precios del catálogo`}
        action={<button onClick={add} style={btnPrimary}>＋ Cargar inventario</button>}
      />

      <div style={{
        background: 'rgba(201,162,39,0.06)',
        border: `1px solid ${P.border}`,
        padding: '12px 16px', marginBottom: 22,
        fontSize: 12, color: P.textDim, lineHeight: 1.6,
      }}>
        <b style={{ color: P.amber }}>◆ Cómo funciona (PDFs en el repositorio):</b> coloca cada PDF oficial de la DCAM-SEDENA
        en la carpeta <code style={{ color: P.text, fontFamily: 'JetBrains Mono, monospace' }}>inventarios/</code> del repositorio
        y aquí registra su <b>nombre</b>, <b>fecha</b> y <b>ruta relativa</b> (ej. <code style={{ color: P.text, fontFamily: 'JetBrains Mono, monospace' }}>inventarios/dcam-existencias-2025-10-03.pdf</code>).
        Así viajan con el despliegue, quedan versionados en git y los ve cualquier usuario.
        El inventario más reciente es la <b>fuente principal de precios</b>; para registrar el precio de cada arma por inventario, edítala en <b>CATÁLOGO</b>.
      </div>

      {manuales.length === 0 ? (
        <Empty icon="📄" title="Sin inventarios cargados" sub="Carga el primer PDF oficial de la DCAM para empezar a referenciar precios." />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {manuales.map(m => {
            const used = usageCount(m.id);
            return (
              <div key={m.id} style={{
                display: 'flex', alignItems: 'center', gap: 14,
                background: P.bgCard, border: `1px solid ${P.border}`,
                padding: '12px 16px', position: 'relative',
              }}>
                <div style={{
                  width: 38, height: 46, flexShrink: 0,
                  border: `1px solid ${P.amber}`, color: P.amber,
                  display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                  fontFamily: 'JetBrains Mono, monospace', fontSize: 8, letterSpacing: '0.05em',
                  background: 'rgba(201,162,39,0.06)',
                }}>
                  <span style={{ fontSize: 16 }}>▦</span>PDF
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{
                    fontFamily: 'Oswald, sans-serif', fontWeight: 600, fontSize: 15,
                    color: P.text, textTransform: 'uppercase', letterSpacing: '0.03em',
                  }}>{m.nombre || 'Inventario sin nombre'}</div>
                  <div style={{
                    fontFamily: 'JetBrains Mono, monospace', fontSize: 10,
                    color: P.textDim, marginTop: 3, letterSpacing: '0.04em',
                  }}>
                    📅 {fmtFecha(m.fecha)}
                    {m.fileName ? ' · ' + m.fileName : ''}
                    {' · '}
                    {used > 0
                      ? <span style={{ color: P.amber }}>{used} {used === 1 ? 'arma referencia' : 'armas referencian'}</span>
                      : <span>sin referencias aún</span>}
                  </div>
                </div>
                {m.url ? (
                  <a href={m.url} target="_blank" rel="noopener" style={Object.assign({}, btnGhost, {
                    textDecoration: 'none', display: 'inline-block',
                  })}>↗ Abrir PDF</a>
                ) : (
                  <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 10, color: '#ff8b8b' }}>⚠ sin archivo</span>
                )}
                <button onClick={() => setEditing(m)} style={btnGhost}>✎ Editar</button>
                <button onClick={() => remove(m)} style={Object.assign({}, btnGhost, { color: '#ff8b8b' })}>✕</button>
              </div>
            );
          })}
        </div>
      )}

      {editing && (
        <ManualEditor
          manual={editing}
          onSave={() => { setEditing(null); refresh(); }}
          onCancel={() => setEditing(null)}
        />
      )}
    </div>
  );
}
window.ManualesTab = ManualesTab;

function ManualEditor({ manual, onSave, onCancel }) {
  const [f, setF] = useState({
    id: manual.id,
    nombre: manual.nombre || '',
    fecha: manual.fecha || '',
    url: manual.url || '',
    fileName: manual.fileName || '',
  });
  const fileRef = useRef(null);
  const set = (k, v) => setF(prev => Object.assign({}, prev, { [k]: v }));

  const upload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.type !== 'application/pdf' && !/\.pdf$/i.test(file.name)) {
      if (!confirm('El archivo no parece ser un PDF. ¿Cargarlo de todas formas?')) return;
    }
    const mb = file.size / (1024 * 1024);
    if (mb > 2) {
      if (!confirm('El PDF pesa ' + mb.toFixed(1) + ' MB. Guardarlo dentro de la app puede agotar el espacio del navegador.\n\nRecomendado: súbelo a Drive/servidor y pega su enlace público en el campo URL.\n\n¿Cargar el archivo de todas formas?')) {
        e.target.value = '';
        return;
      }
    }
    const r = new FileReader();
    r.onload = (ev) => setF(prev => Object.assign({}, prev, { url: ev.target.result, fileName: file.name }));
    r.readAsDataURL(file);
  };

  const save = () => {
    if (!f.nombre.trim()) { alert('Ponle un nombre al inventario (ej. "Catálogo DCAM · Q4 2025").'); return; }
    if (!f.fecha) { alert('Indica la fecha del inventario.'); return; }
    if (!f.url) { alert('Sube el PDF o pega su enlace público.'); return; }
    window.Store.upsertManual(f);
    onSave();
  };

  const isData = f.url && f.url.startsWith('data:');

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 9999,
      background: 'rgba(7,8,10,0.92)', backdropFilter: 'blur(6px)',
      overflowY: 'auto', padding: '40px 20px',
    }}>
      <div style={{
        maxWidth: 620, margin: '0 auto', background: P.bgCard,
        border: `1px solid ${P.amber}`, boxShadow: '0 30px 80px rgba(0,0,0,0.6)',
      }}>
        <div style={{
          background: P.bgElev, padding: '16px 22px',
          borderBottom: `2px solid ${P.amber}`,
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        }}>
          <div>
            <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 9, color: P.amber, letterSpacing: '0.2em' }}>
              {manual.id ? '✎ EDITAR INVENTARIO' : '＋ CARGAR INVENTARIO'}
            </div>
            <div style={{ fontFamily: 'Oswald, sans-serif', fontWeight: 700, fontSize: 20, textTransform: 'uppercase' }}>
              {f.nombre || 'Inventario DCAM-SEDENA'}
            </div>
          </div>
          <button onClick={onCancel} style={btnGhost}>✕ Cancelar</button>
        </div>

        <div style={{ padding: 22, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
          <FormField label="Nombre del inventario" required span="2">
            <input value={f.nombre} onChange={(e) => set('nombre', e.target.value)} style={inpStyle()}
              placeholder="Catálogo de precios DCAM · 4° trimestre 2025" />
          </FormField>
          <FormField label="Fecha del inventario" required>
            <input type="date" value={f.fecha} onChange={(e) => set('fecha', e.target.value)} style={inpStyle()} />
          </FormField>
          <FormField label="Vista previa fecha">
            <div style={{
              padding: '8px 10px', fontFamily: 'JetBrains Mono, monospace', fontSize: 12,
              color: P.amber, border: `1px solid ${P.border}`, background: P.bg,
            }}>{fmtFecha(f.fecha)}</div>
          </FormField>

          <FormField label="Ruta del PDF en el repositorio (recomendado)" required span="2">
            <input value={isData ? '' : f.url} onChange={(e) => set('url', e.target.value)} style={inpStyle()}
              placeholder="inventarios/dcam-existencias-2025-10-03.pdf"
              disabled={isData} />
            <div style={{ fontSize: 11, color: P.textMuted, marginTop: 6, lineHeight: 1.55 }}>
              Ruta relativa a un PDF dentro del repo (carpeta <code style={{ fontFamily: 'JetBrains Mono, monospace', color: P.textDim }}>inventarios/</code>),
              o un enlace público (Drive, servidor, etc.).
              {isData && (
                <React.Fragment>
                  {' '}Hay un archivo cargado en la app; para usar una ruta o enlace, primero
                  <button onClick={() => setF(prev => Object.assign({}, prev, { url: '', fileName: '' }))}
                    style={{ background: 'none', border: 'none', color: P.amber, cursor: 'pointer', textDecoration: 'underline', padding: 0, marginLeft: 4, font: 'inherit' }}>
                    quita el archivo
                  </button>.
                </React.Fragment>
              )}
            </div>
            {f.url && !isData && (
              <a href={f.url} target="_blank" rel="noopener" style={Object.assign({}, btnGhost, { textDecoration: 'none', marginTop: 8, display: 'inline-block' })}>↗ Abrir / verificar</a>
            )}
          </FormField>

          <FormField label="Alternativa: cargar el archivo en la app (borrador local)" span="2">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <input ref={fileRef} type="file" accept="application/pdf,.pdf" style={{ display: 'none' }} onChange={upload} />
              <button onClick={() => fileRef.current.click()} style={btnSecondary}>📤 Subir PDF al navegador</button>
              {isData && (
                <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: P.text }}>
                  ✓ PDF cargado{f.fileName ? ' · ' + f.fileName : ''}
                </span>
              )}
              {isData && (
                <a href={f.url} target="_blank" rel="noopener" style={Object.assign({}, btnGhost, { textDecoration: 'none' })}>↗ Ver</a>
              )}
            </div>
            <div style={{ fontSize: 11, color: P.textMuted, marginTop: 6, lineHeight: 1.5 }}>
              Solo para pruebas rápidas: el archivo queda en este navegador (no se versiona ni lo ven otros usuarios) y el espacio es limitado. Para producción, usa la ruta del repo de arriba.
            </div>
          </FormField>
        </div>

        <div style={{
          padding: '14px 22px', borderTop: `1px solid ${P.border}`, background: P.bgElev,
          display: 'flex', justifyContent: 'flex-end', gap: 8,
        }}>
          <button onClick={onCancel} style={btnGhost}>Cancelar</button>
          <button onClick={save} style={btnPrimary}>💾 Guardar inventario</button>
        </div>
      </div>
    </div>
  );
}
window.ManualEditor = ManualEditor;
