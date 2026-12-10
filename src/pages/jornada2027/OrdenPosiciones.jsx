import React from 'react';

export default function OrdenPosiciones({ pilotos, entradas, onChange, kartsPorOrden = {}, conVueltaRapida = false }) {
  const listaPilotos = (Array.isArray(pilotos) ? pilotos : [])
    .slice()
    .sort((a, b) => a.orden - b.orden);

  const asignados = (Array.isArray(entradas) ? entradas : [])
    .slice()
    .sort((a, b) => a.posicion - b.posicion);

  const nombres = new Map(listaPilotos.map((p) => [p.orden, p.nombre]));
  const ocupados = new Set(asignados.map((e) => e.orden));
  const libres = listaPilotos.filter((p) => !ocupados.has(p.orden));
  const total = listaPilotos.length;
  const colocados = asignados.length;

  const nombreDe = (orden) => nombres.get(orden) ?? `Piloto ${orden}`;
  const kartDe = (orden) => {
    const kart = kartsPorOrden[orden];
    return kart == null ? '' : String(kart);
  };

  const emitir = (lista) => {
    const nuevas = lista
      .slice()
      .sort((a, b) => a.posicion - b.posicion)
      .map((e, i) => ({ orden: e.orden, posicion: i + 1, vuelta_rapida: Boolean(e.vuelta_rapida) }));
    onChange(nuevas);
  };

  const anadir = (orden) => {
    emitir([...asignados, { orden, posicion: asignados.length + 1, vuelta_rapida: false }]);
  };

  const quitar = (orden) => {
    emitir(asignados.filter((e) => e.orden !== orden));
  };

  const mover = (indice, delta) => {
    const destino = indice + delta;
    if (destino < 0 || destino >= asignados.length) return;
    const lista = asignados.slice();
    const tmp = lista[indice];
    lista[indice] = lista[destino];
    lista[destino] = tmp;
    emitir(lista.map((e, i) => ({ ...e, posicion: i + 1 })));
  };

  const vrOrden = asignados.find((e) => e.vuelta_rapida)?.orden;

  const cambiarVueltaRapida = (valor) => {
    const elegido = valor === '' ? null : valor;
    emitir(asignados.map((e) => ({
      ...e,
      vuelta_rapida: elegido !== null && String(e.orden) === String(elegido),
    })));
  };

  const borrarTodo = () => {
    if (!window.confirm('¿Borrar todo el orden de esta fase?')) return;
    onChange([]);
  };

  return (
    <div className="j27p-orden">
      <div className={`j27p-contador ${colocados === total ? 'j27p-contador-completo' : ''}`}>
        Colocados: {colocados} de {total}
        {colocados === total && <i className="fa-solid fa-check"></i>}
      </div>

      <div className="j27p-columnas">
        <section className="j27p-col">
          <h3 className="j27p-col-titulo"><i className="fa-solid fa-list-ol"></i> Orden</h3>

          <div className="j27p-huecos">
            {Array.from({ length: total }).map((_, i) => {
              const entrada = asignados[i];
              if (!entrada) {
                return (
                  <div key={`hueco-${i}`} className="j27p-hueco j27p-hueco-vacio">
                    <span className="j27p-pos j27p-pos-vacia">{i + 1}</span>
                    <span className="j27p-vacio-texto">—</span>
                  </div>
                );
              }
              const kart = kartDe(entrada.orden);
              return (
                <div key={entrada.orden} className="j27p-hueco">
                  <span className="j27p-pos">{i + 1}</span>
                  <div className="j27p-hueco-info">
                    <span className="j27p-hueco-nombre">{nombreDe(entrada.orden)}</span>
                    {(entrada.vuelta_rapida || kart !== '') && (
                      <span className="j27p-hueco-meta">
                        {entrada.vuelta_rapida && (
                          <span className="j27p-vr-marca" title="Vuelta rápida">
                            <i className="fa-solid fa-stopwatch"></i>
                          </span>
                        )}
                        {kart !== '' && <span className="j27p-chip-kart">#{kart}</span>}
                      </span>
                    )}
                  </div>
                  <div className="j27p-acciones">
                    <button
                      type="button"
                      className="j27p-btn-icono"
                      onClick={() => mover(i, -1)}
                      disabled={i === 0}
                      title="Subir una posición"
                      aria-label={`Subir a ${nombreDe(entrada.orden)}`}
                    >
                      <i className="fa-solid fa-arrow-up"></i>
                    </button>
                    <button
                      type="button"
                      className="j27p-btn-icono"
                      onClick={() => mover(i, 1)}
                      disabled={i === asignados.length - 1}
                      title="Bajar una posición"
                      aria-label={`Bajar a ${nombreDe(entrada.orden)}`}
                    >
                      <i className="fa-solid fa-arrow-down"></i>
                    </button>
                    <button
                      type="button"
                      className="j27p-btn-icono j27p-btn-quitar"
                      onClick={() => quitar(entrada.orden)}
                      title="Quitar de la lista"
                      aria-label={`Quitar a ${nombreDe(entrada.orden)}`}
                    >
                      <i className="fa-solid fa-xmark"></i>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {conVueltaRapida && (
            <div className="j27p-vr">
              <label className="j27p-vr-titulo" htmlFor="j27p-vr-select">
                <i className="fa-solid fa-stopwatch"></i> Vuelta rápida (+1 punto)
              </label>
              <select
                id="j27p-vr-select"
                className="j27p-vr-select"
                value={vrOrden == null ? '' : String(vrOrden)}
                onChange={(e) => cambiarVueltaRapida(e.target.value)}
              >
                <option value="">— Sin asignar —</option>
                {asignados.map((e) => {
                  const kart = kartDe(e.orden);
                  return (
                    <option key={e.orden} value={String(e.orden)}>
                      {nombreDe(e.orden)}{kart !== '' ? ` · #${kart}` : ''}
                    </option>
                  );
                })}
              </select>
            </div>
          )}

          <button type="button" className="j27p-btn-borrar" onClick={borrarTodo}>
            <i className="fa-solid fa-eraser"></i> Borrar orden
          </button>
        </section>

        <section className="j27p-col">
          <h3 className="j27p-col-titulo"><i className="fa-solid fa-users"></i> Pilotos sin posición</h3>
          <p className="j27p-instruccion">Toca a los pilotos en orden: el primero que toques será el 1.º.</p>

          {libres.length > 0 ? (
            <div className="j27p-libres">
              {libres.map((p) => {
                const kart = kartDe(p.orden);
                return (
                  <button
                    key={p.orden}
                    type="button"
                    className="j27p-libre"
                    onClick={() => anadir(p.orden)}
                    title={`Colocar a ${p.nombre}`}
                  >
                    <span className="j27p-libre-nombre">{p.nombre}</span>
                    {kart !== '' && <span className="j27p-chip-kart">#{kart}</span>}
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="j27p-todos">
              <i className="fa-solid fa-check"></i> Todos colocados
            </div>
          )}
        </section>
      </div>

      <style>{`
        .j27p-orden { display: flex; flex-direction: column; gap: 16px; }
        .j27p-contador {
          display: flex; align-items: center; gap: 8px;
          font-size: 1.05rem; font-weight: 800; color: var(--text-main);
        }
        .j27p-contador-completo { color: #22c55e; }

        .j27p-columnas {
          display: grid;
          grid-template-columns: minmax(0, 1fr);
          gap: 18px;
          align-items: start;
        }
        @media (min-width: 900px) {
          .j27p-columnas { grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr); }
        }
        .j27p-col { display: flex; flex-direction: column; gap: 12px; min-width: 0; }
        .j27p-col-titulo {
          margin: 0;
          display: flex; align-items: center; gap: 8px;
          font-size: 1.05rem; font-weight: 800; color: var(--text-main);
        }
        .j27p-col-titulo i { color: var(--accent); }

        .j27p-huecos { display: flex; flex-direction: column; gap: 8px; }
        .j27p-hueco {
          display: flex; align-items: center; gap: 10px;
          min-height: 68px;
          background: #0e1524;
          border: 1px solid #1c2740;
          border-radius: 12px;
          padding: 8px;
          min-width: 0;
        }
        .j27p-pos {
          flex-shrink: 0;
          width: 48px; height: 48px;
          display: flex; align-items: center; justify-content: center;
          background: #0a0f1a;
          border: 1px solid #1c2740;
          border-radius: 10px;
          color: var(--text-main);
          font-size: 1.4rem; font-weight: 800; line-height: 1;
          font-variant-numeric: tabular-nums;
        }
        .j27p-hueco-info { min-width: 0; display: flex; flex-direction: column; gap: 5px; }
        .j27p-hueco-nombre {
          font-size: 1.1rem; font-weight: 800; color: var(--text-main);
          line-height: 1.2; overflow-wrap: anywhere;
        }
        .j27p-hueco-meta { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }

        .j27p-chip-kart {
          display: inline-flex; align-items: center;
          padding: 3px 10px;
          border-radius: 999px;
          background: rgba(59, 130, 246, 0.18);
          border: 1px solid var(--accent);
          color: #7fb2ff;
          font-size: 0.85rem; font-weight: 800; line-height: 1.4;
          white-space: nowrap;
        }
        .j27p-vr-marca {
          display: inline-flex; align-items: center; gap: 5px;
          padding: 3px 10px;
          border-radius: 999px;
          background: rgba(168, 85, 247, 0.16);
          border: 1px solid #a855f7;
          color: #a855f7;
          font-size: 0.85rem; font-weight: 800; line-height: 1.4;
          white-space: nowrap;
        }

        .j27p-acciones { margin-left: auto; display: flex; gap: 6px; flex-shrink: 0; }
        .j27p-btn-icono {
          width: 48px; height: 48px;
          display: flex; align-items: center; justify-content: center;
          background: #0a0f1a;
          border: 1px solid #1c2740;
          border-radius: 10px;
          color: var(--text-main);
          font-size: 1.1rem;
          cursor: pointer;
        }
        .j27p-btn-icono:active { border-color: var(--accent); }
        .j27p-btn-icono:disabled { opacity: 0.3; cursor: not-allowed; }
        .j27p-btn-quitar {
          color: #ef4444;
          border-color: rgba(239, 68, 68, 0.45);
          background: rgba(127, 29, 29, 0.35);
        }

        .j27p-hueco-vacio { border-style: dashed; background: transparent; }
        .j27p-pos-vacia { background: transparent; border-style: dashed; color: var(--text-muted); }
        .j27p-vacio-texto { color: var(--text-muted); font-size: 1.3rem; font-weight: 700; }

        .j27p-vr {
          display: flex; flex-direction: column; gap: 8px;
          background: #0e1524;
          border: 1px solid #1c2740;
          border-radius: 12px;
          padding: 12px;
        }
        .j27p-vr-titulo {
          display: flex; align-items: center; gap: 8px;
          color: #a855f7;
          font-size: 1rem; font-weight: 800;
        }
        .j27p-vr-select {
          width: 100%; min-height: 56px;
          background: #0a0f1a;
          border: 2px solid #1c2740;
          border-radius: 10px;
          color: var(--text-main);
          padding: 10px 12px;
          font-size: 1.1rem; font-family: inherit; font-weight: 700;
        }
        .j27p-vr-select:focus { outline: none; border-color: #a855f7; }

        .j27p-btn-borrar {
          min-height: 52px;
          display: flex; align-items: center; justify-content: center; gap: 10px;
          background: rgba(255, 255, 255, 0.06);
          border: 1px solid #1c2740;
          border-radius: 10px;
          color: var(--text-muted);
          font-size: 1rem; font-family: inherit; font-weight: 800;
          cursor: pointer;
        }
        .j27p-btn-borrar:active { color: var(--text-main); border-color: #ef4444; }

        .j27p-instruccion { margin: 0; color: var(--text-muted); font-size: 0.95rem; line-height: 1.35; }
        .j27p-libres {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 10px;
        }
        @media (max-width: 560px) {
          .j27p-libres { grid-template-columns: minmax(0, 1fr); }
        }
        .j27p-libre {
          min-height: 60px;
          display: flex; align-items: center; justify-content: space-between; gap: 10px;
          background: #0a0f1a;
          border: 2px solid #1c2740;
          border-radius: 12px;
          color: var(--text-main);
          padding: 10px 14px;
          font-size: 1.05rem; font-family: inherit; font-weight: 800;
          text-align: left; cursor: pointer;
          min-width: 0;
        }
        .j27p-libre:active { border-color: var(--accent); background: rgba(59, 130, 246, 0.12); }
        .j27p-libre-nombre { overflow-wrap: anywhere; }
        .j27p-todos {
          display: flex; align-items: center; gap: 8px;
          padding: 16px;
          border: 1px dashed #22c55e;
          border-radius: 12px;
          background: rgba(34, 197, 94, 0.08);
          color: #22c55e;
          font-size: 1.05rem; font-weight: 800;
        }
      `}</style>
    </div>
  );
}
