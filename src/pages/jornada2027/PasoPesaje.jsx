import React, { useEffect, useMemo, useState } from 'react';
import { calcularLastre, calcularPlanchas } from '../../utils/formato2027';
import { getLeaderboardData, DEFAULT_PILOT_PHOTO } from '../../services/data';

function parsePeso(texto) {
  if (typeof texto !== 'string') return null;
  const t = texto.trim().replace(',', '.');
  if (t === '') return null;
  const n = Number(t);
  if (!Number.isFinite(n)) return null;
  if (n <= 0 || n >= 300) return null;
  return Math.round(n * 10) / 10;
}

function formatoPeso(peso) {
  if (typeof peso !== 'number' || !Number.isFinite(peso)) return '';
  return String(peso.toFixed(1)).replace('.', ',');
}

function normalizarNombre(nombre) {
  return String(nombre ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

const PesoInput = ({ peso, onChange }) => {
  const [texto, setTexto] = useState(() => formatoPeso(peso));

  return (
    <input
      type="text"
      inputMode="decimal"
      className="j27-peso-input"
      value={texto}
      placeholder="75,0"
      onChange={(e) => {
        setTexto(e.target.value);
        onChange(parsePeso(e.target.value));
      }}
      onBlur={() => {
        setTexto(formatoPeso(parsePeso(texto)));
      }}
    />
  );
};

const PasoPesaje = ({ sorteo, jornada, setPilotos, setPosiciones, setDesempates }) => {
  const [sugerencias, setSugerencias] = useState([]);
  const [fotoPorNombre, setFotoPorNombre] = useState({});
  const [editandoOrden, setEditandoOrden] = useState(null);
  const [editTexto, setEditTexto] = useState('');
  const [anadiendo, setAnadiendo] = useState(false);
  const [nuevoNombre, setNuevoNombre] = useState('');

  useEffect(() => {
    let activo = true;
    getLeaderboardData()
      .then((data) => {
        if (!activo) return;
        const lista = data || [];
        const nombres = Array.from(new Set(lista.map((d) => d && d.name).filter(Boolean)));
        setSugerencias(nombres);
        const mapa = {};
        lista.forEach((d) => {
          if (d && d.name) mapa[normalizarNombre(d.name)] = d.photo || '';
        });
        setFotoPorNombre(mapa);
      })
      .catch(() => {});
    return () => { activo = false; };
  }, []);

  const kartsPorOrden = useMemo(() => {
    const mapa = {};
    (sorteo?.carreras || []).forEach((c) => {
      (c.asignaciones || []).forEach((a) => {
        const orden = Number(a.orden);
        if (!mapa[orden]) mapa[orden] = {};
        mapa[orden][Number(c.numero)] = String(a.kart_numero ?? '');
      });
    });
    return mapa;
  }, [sorteo]);

  const filas = useMemo(() => {
    return (jornada?.pilotos || [])
      .slice()
      .sort((a, b) => a.orden - b.orden)
      .map((p) => {
        const karts = kartsPorOrden[p.orden] || {};
        const peso = p.peso;
        const lastre = calcularLastre(peso);
        const foto = fotoPorNombre[normalizarNombre(p.nombre)] || DEFAULT_PILOT_PHOTO;

        let texto = '—';
        let color = 'var(--text-muted)';
        if (peso != null && lastre !== null) {
          if (lastre === 0) {
            texto = '0 kg';
            color = '#22c55e';
          } else {
            texto = '+' + String(lastre.toFixed(1)).replace('.', ',') + ' kg';
            color = '#ffd400';
          }
        }

        const planchas = calcularPlanchas(lastre);
        let planchasTexto = '—';
        let planchasColor = 'var(--text-muted)';
        if (planchas !== null) {
          if (planchas === 0) {
            planchasTexto = '0';
            planchasColor = '#22c55e';
          } else {
            planchasTexto = String(planchas);
            planchasColor = '#ffd400';
          }
        }

        return {
          ...p,
          karts,
          foto,
          planchas,
          badge: { texto, color },
          planchasBadge: { texto: planchasTexto, color: planchasColor },
        };
      });
  }, [jornada?.pilotos, kartsPorOrden, fotoPorNombre]);

  const total = filas.length;
  const pesados = filas.filter((p) => typeof p.peso === 'number' && p.peso > 0).length;

  const handlePesoChange = (orden, peso) => {
    setPilotos((pilotos) => (pilotos || []).map((p) => (p.orden === orden ? { ...p, peso } : p)));
  };

  const abrirSustitucion = (orden) => {
    setEditandoOrden(orden);
    setEditTexto('');
  };

  const confirmarSustitucion = (orden) => {
    const texto = editTexto.trim();
    if (!texto) return;
    setPilotos((pilotos) => (pilotos || []).map((p) => {
      if (p.orden !== orden) return p;
      const anterior = p.sustituye_a ? p.sustituye_a : p.nombre;
      return { ...p, nombre: texto, sustituye_a: anterior, peso: null };
    }));
    setEditandoOrden(null);
    setEditTexto('');
  };

  const deshacerSustitucion = (orden) => {
    setPilotos((pilotos) => (pilotos || []).map((p) => {
      if (p.orden !== orden) return p;
      return { ...p, nombre: p.sustituye_a || p.nombre, sustituye_a: null, peso: null };
    }));
  };

  const handleEliminar = (orden, nombre) => {
    if (!window.confirm(`¿Eliminar a ${nombre} de esta jornada? Sus posiciones y tiempos también se borrarán.`)) return;
    setPilotos((prev) => (prev || []).filter((p) => p.orden !== orden));
    setPosiciones((prev) => ({
      qualy: (prev.qualy || []).filter((x) => x.orden !== orden),
      carrera1: (prev.carrera1 || []).filter((x) => x.orden !== orden),
      carrera2: (prev.carrera2 || []).filter((x) => x.orden !== orden),
    }));
    setDesempates((prev) => (prev || []).filter((d) => d.orden !== orden));
  };

  // Primer hueco libre del 1 al 10. El piloto nuevo hereda los karts del sorteo de ese hueco, si los hay.
  const ordenLibre = (() => {
    const usados = new Set((jornada?.pilotos || []).map((p) => p.orden));
    for (let o = 1; o <= 10; o += 1) {
      if (!usados.has(o)) return o;
    }
    return null;
  })();

  const confirmarNuevoPiloto = () => {
    const nombre = nuevoNombre.trim();
    if (!nombre || ordenLibre === null) return;
    const existe = (jornada?.pilotos || []).some(
      (p) => normalizarNombre(p.nombre) === normalizarNombre(nombre)
    );
    if (existe) {
      window.alert(`${nombre} ya está en la lista.`);
      return;
    }
    setPilotos((pilotos) => [
      ...(pilotos || []),
      { orden: ordenLibre, nombre, sustituye_a: null, peso: null },
    ]);
    setAnadiendo(false);
    setNuevoNombre('');
  };

  return (
    <div className="j27-pesaje">
      <div className="j27-resumen">
        <i className="fa-solid fa-weight-scale"></i> Pesados: {pesados} de {total}
      </div>

      <div className="j27-tabla">
        <div className="j27-fila j27-fila-header">
          <div className="j27-cab j27-cab-piloto">Piloto</div>
          <div className="j27-cab">Peso</div>
          <div className="j27-cab">Lastre</div>
          <div className="j27-cab">Planchas</div>
          <div className="j27-cab j27-cab-karts">
            <span>C1</span><span>C2</span><span>C3</span>
          </div>
          <div className="j27-cab">Reserva</div>
          <div className="j27-cab">Eliminar</div>
        </div>

        {filas.map((p, idx) => (
          <div className="j27-fila" key={p.orden}>
            <div className="j27-celda j27-celda-piloto">
              <span className="j27-num">{idx + 1}</span>
              <img className="j27-foto-img" src={p.foto} alt={p.nombre} />
              <div className="j27-nombre">
                <div className="j27-nombre-grande">{p.nombre}</div>
                {p.sustituye_a && <div className="j27-reserva">Reserva de {p.sustituye_a}</div>}
              </div>
            </div>

            <div className="j27-celda j27-celda-peso" data-label="Peso">
              <PesoInput key={`${p.orden}-${p.nombre}-${p.sustituye_a || ''}`} peso={p.peso} onChange={(peso) => handlePesoChange(p.orden, peso)} />
            </div>

            <div className="j27-celda j27-celda-lastre" data-label="Lastre">
              <span className="j27-lastre" style={{ color: p.badge.color }}>{p.badge.texto}</span>
            </div>

            <div className="j27-celda j27-celda-planchas" data-label="Planchas">
              <span className="j27-planchas" style={{ color: p.planchasBadge.color }}>
                {p.planchas > 0 && <i className="fa-solid fa-layer-group"></i>}
                {p.planchasBadge.texto}
              </span>
            </div>

            <div className="j27-celda j27-celda-karts" data-label="Karts C1 · C2 · C3">
              <div className="j27-karts">
                {[1, 2, 3].map((c) => {
                  const kart = p.karts[c];
                  return (
                    <span key={c} className="j27-kart" title={`Carrera ${c}`}>
                      {kart != null && kart !== '' ? kart : '—'}
                    </span>
                  );
                })}
              </div>
            </div>

            {editandoOrden === p.orden ? (
              <div className="j27-celda j27-celda-editor">
                <input
                  type="text"
                  list="j27-reservas-list"
                  className="j27-editor-input"
                  value={editTexto}
                  onChange={(e) => setEditTexto(e.target.value)}
                  placeholder="Nombre de la reserva"
                  autoFocus
                />
                <div className="j27-editor-botones">
                  <button className="j27-btn-mini j27-btn-confirmar" onClick={() => confirmarSustitucion(p.orden)}>
                    <i className="fa-solid fa-check"></i> Confirmar
                  </button>
                  <button className="j27-btn-mini j27-btn-cancelar" onClick={() => setEditandoOrden(null)}>
                    <i className="fa-solid fa-xmark"></i> Cancelar
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="j27-celda j27-celda-boton j27-celda-sustituir">
                  {p.sustituye_a ? (
                    <button className="j27-btn j27-btn-deshacer" onClick={() => deshacerSustitucion(p.orden)}>
                      <i className="fa-solid fa-rotate-left"></i>
                      <span>Deshacer sustitución</span>
                    </button>
                  ) : (
                    <button className="j27-btn j27-btn-sustituir" onClick={() => abrirSustitucion(p.orden)}>
                      <i className="fa-solid fa-user-plus"></i>
                      <span>Sustituir por reserva</span>
                    </button>
                  )}
                </div>
                <div className="j27-celda j27-celda-boton j27-celda-eliminar">
                  <button
                    className="j27-btn j27-btn-eliminar"
                    disabled={total <= 1}
                    onClick={() => handleEliminar(p.orden, p.nombre)}
                  >
                    <i className="fa-solid fa-user-xmark"></i>
                    <span>Eliminar</span>
                  </button>
                </div>
              </>
            )}
          </div>
        ))}
      </div>

      <div className="j27-anadir">
        {anadiendo ? (
          <div className="j27-anadir-form">
            <input
              type="text"
              list="j27-reservas-list"
              className="j27-editor-input"
              value={nuevoNombre}
              onChange={(e) => setNuevoNombre(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') confirmarNuevoPiloto(); }}
              placeholder="Nombre del piloto nuevo"
              autoFocus
            />
            <button className="j27-btn-mini j27-btn-confirmar" onClick={confirmarNuevoPiloto} disabled={!nuevoNombre.trim()}>
              <i className="fa-solid fa-check"></i> Añadir
            </button>
            <button className="j27-btn-mini j27-btn-cancelar" onClick={() => { setAnadiendo(false); setNuevoNombre(''); }}>
              <i className="fa-solid fa-xmark"></i> Cancelar
            </button>
          </div>
        ) : (
          <button
            className="j27-btn-anadir"
            onClick={() => setAnadiendo(true)}
            disabled={ordenLibre === null}
            title={ordenLibre === null ? 'Máximo 10 pilotos por jornada' : 'Añadir un piloto nuevo'}
          >
            <i className="fa-solid fa-user-plus"></i>
            {ordenLibre === null ? 'Lista completa (10 pilotos)' : 'Añadir piloto'}
          </button>
        )}
      </div>

      <datalist id="j27-reservas-list">
        {sugerencias.map((n) => (
          <option key={n} value={n} />
        ))}
      </datalist>

      <style>{`
        .j27-pesaje { display: flex; flex-direction: column; gap: 16px; }
        .j27-resumen {
          font-size: 1.1rem; font-weight: 700; color: var(--text-main);
          display: flex; align-items: center; gap: 8px;
        }
        .j27-tabla { display: flex; flex-direction: column; gap: 10px; }

        /* Misma rejilla para cabecera y filas: así las cabeceras quedan alineadas. */
        .j27-fila {
          display: grid;
          grid-template-columns: minmax(200px, 2.2fr) minmax(96px, 0.9fr) minmax(84px, 0.7fr) minmax(84px, 0.7fr) minmax(220px, 2fr) minmax(104px, 0.9fr) minmax(104px, 0.9fr);
          grid-template-areas: "piloto peso lastre planchas karts sustituir eliminar";
          gap: 8px;
          align-items: stretch;
          background: #0e1524;
          border: 1px solid #1c2740;
          border-radius: 14px;
          padding: 8px;
        }
        .j27-fila-header {
          background: transparent;
          border: none;
          padding: 0 8px;
        }
        .j27-cab {
          color: var(--text-muted);
          text-transform: uppercase;
          font-size: 0.8rem;
          letter-spacing: 1px;
          font-weight: 700;
          text-align: center;
          align-self: end;
          padding-bottom: 2px;
        }
        .j27-cab-piloto { text-align: left; padding-left: 12px; }
        .j27-cab-karts {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 10px;
          padding: 0 12px;
        }
        .j27-cab-karts span { text-align: center; }

        /* Cada columna es una celda separada. */
        .j27-celda {
          background: #0a0f1a;
          border-radius: 10px;
          min-height: 88px;
          padding: 8px 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          min-width: 0;
        }
        .j27-celda-piloto { grid-area: piloto; justify-content: flex-start; gap: 14px; }
        .j27-celda-peso { grid-area: peso; }
        .j27-celda-lastre { grid-area: lastre; }
        .j27-celda-planchas { grid-area: planchas; }
        .j27-celda-karts { grid-area: karts; }
        .j27-celda-sustituir { grid-area: sustituir; }
        .j27-celda-eliminar { grid-area: eliminar; }
        .j27-celda-editor {
          grid-column: sustituir / eliminar;
          grid-column-end: span 2;
          flex-direction: column;
          align-items: stretch;
          gap: 8px;
        }
        .j27-celda-boton { padding: 0; background: transparent; }

        .j27-foto-img {
          width: 56px; height: 56px; border-radius: 50%;
          object-fit: cover; object-position: top;
          display: block; flex-shrink: 0; background: #0e1524;
        }
        .j27-nombre { min-width: 0; }
        .j27-nombre-grande { font-size: 1.2rem; font-weight: 800; color: var(--text-main); line-height: 1.2; }
        .j27-reserva { font-size: 0.85rem; color: var(--text-muted); margin-top: 3px; }

        .j27-peso-input {
          width: 100%; min-height: 52px;
          background: #0e1524; border: 1px solid #1c2740; color: var(--text-main);
          border-radius: 8px; padding: 8px 10px;
          font-size: 1.15rem; font-family: inherit; text-align: center;
        }
        .j27-peso-input:focus { outline: none; border-color: var(--accent); }

        .j27-lastre { font-size: 1.2rem; font-weight: 800; white-space: nowrap; }
        .j27-planchas {
          display: inline-flex; align-items: center; gap: 6px;
          font-size: 1.3rem; font-weight: 800; white-space: nowrap;
        }

        .j27-karts {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 10px;
          width: 100%;
        }
        .j27-kart {
          display: flex; align-items: center; justify-content: center;
          min-height: 64px;
          border: 2px solid var(--accent);
          border-radius: 4px;
          background: #0e1524;
          color: #ffffff;
          font-size: 2rem;
          font-weight: 800;
          line-height: 1;
          font-variant-numeric: tabular-nums;
        }

        /* Botones que llenan su celda, con el icono encima del texto. */
        .j27-btn {
          width: 100%; height: 100%; min-height: 88px; min-width: 0;
          display: flex; flex-direction: column; align-items: center; justify-content: center;
          gap: 6px; padding: 6px;
          border-radius: 10px; border: 2px solid #1c2740;
          font-family: inherit; font-size: 0.88rem; font-weight: 800;
          line-height: 1.15; text-align: center; cursor: pointer;
        }
        .j27-btn i { font-size: 1.4rem; }
        .j27-btn:disabled { opacity: 0.4; cursor: not-allowed; }
        .j27-btn-sustituir { background: rgba(79, 141, 255, 0.18); border-color: var(--accent); color: #6fa4ff; }
        .j27-btn-deshacer { background: rgba(245, 158, 11, 0.16); border-color: #f59e0b; color: #fbbf24; }
        .j27-btn-eliminar { background: rgba(127, 29, 29, 0.55); border-color: #ef4444; color: #ef4444; }

        .j27-editor-input {
          width: 100%; min-height: 48px;
          background: #0e1524; border: 1px solid var(--accent); color: var(--text-main);
          border-radius: 8px; padding: 8px 12px; font-size: 1rem; font-family: inherit;
        }
        .j27-editor-input:focus { outline: none; }
        .j27-editor-botones { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
        .j27-btn-mini {
          min-height: 44px; border-radius: 8px; border: 1px solid #1c2740;
          display: inline-flex; align-items: center; justify-content: center; gap: 6px;
          font-family: inherit; font-size: 0.95rem; font-weight: 700; cursor: pointer;
        }
        .j27-btn-confirmar { background: rgba(34, 197, 94, 0.2); border-color: #22c55e; color: #4ade80; }
        .j27-btn-cancelar { background: rgba(255, 255, 255, 0.06); color: var(--text-muted); }

        .j27-num {
          flex-shrink: 0;
          width: 34px; height: 34px;
          border-radius: 8px;
          background: #1c2740;
          color: var(--text-main);
          font-weight: 800; font-size: 1.05rem;
          display: flex; align-items: center; justify-content: center;
          font-variant-numeric: tabular-nums;
        }

        .j27-anadir { display: flex; }
        .j27-btn-anadir {
          width: 100%;
          min-height: 64px;
          display: flex; align-items: center; justify-content: center; gap: 10px;
          background: rgba(34, 197, 94, 0.12);
          border: 2px dashed #22c55e;
          color: #4ade80;
          border-radius: 12px;
          font-family: inherit; font-size: 1.05rem; font-weight: 800;
          cursor: pointer;
        }
        .j27-btn-anadir i { font-size: 1.3rem; }
        .j27-btn-anadir:disabled {
          opacity: 0.5; cursor: not-allowed;
          border-color: #1c2740; color: var(--text-muted); background: transparent;
        }
        .j27-anadir-form {
          width: 100%;
          display: grid;
          grid-template-columns: 1fr 140px 140px;
          gap: 8px;
          align-items: stretch;
        }
        .j27-anadir-form .j27-btn-mini:disabled { opacity: 0.5; cursor: not-allowed; }

        /* Tablet en vertical y pantallas estrechas: misma información en bloques. */
        @media (max-width: 1023px) {
          .j27-fila-header { display: none; }
          .j27-fila {
            grid-template-columns: repeat(6, 1fr);
            grid-template-areas:
              "piloto piloto piloto piloto piloto piloto"
              "peso peso lastre lastre planchas planchas"
              "karts karts karts karts karts karts"
              "sustituir sustituir sustituir eliminar eliminar eliminar";
          }
          .j27-celda-editor { grid-column: 1 / -1; }
          .j27-celda[data-label] { flex-direction: column; gap: 6px; }
          .j27-celda[data-label]::before {
            content: attr(data-label);
            color: var(--text-muted);
            text-transform: uppercase;
            font-size: 0.72rem;
            letter-spacing: 1px;
            font-weight: 700;
          }
          .j27-btn { min-height: 64px; flex-direction: row; }
          .j27-anadir-form { grid-template-columns: 1fr 1fr; }
          .j27-anadir-form .j27-editor-input { grid-column: 1 / -1; }
        }
      `}</style>
    </div>
  );
};

export default PasoPesaje;
