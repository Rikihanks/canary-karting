import { useMemo, useState } from 'react';
import { parrillaCarrera3, parsearTiempo, formatearTiempo } from '../../utils/formato2027';

const FASES = [
  ['qualy', 'Clasificación'],
  ['carrera1', 'Carrera 1'],
  ['carrera2', 'Carrera 2'],
];

const ETIQUETAS_VUELTA = ['1.ª vuelta', '2.ª vuelta', '3.ª vuelta'];

function TiempoInput({ orden, nivel, ms, onGuardar }) {
  const [texto, setTexto] = useState(() => formatearTiempo(ms));
  const [error, setError] = useState(false);

  const confirmar = () => {
    const limpio = texto.trim();
    if (limpio === '') {
      setError(false);
      setTexto('');
      if ((ms ?? null) !== null) onGuardar(orden, nivel, null);
      return;
    }
    const parseado = parsearTiempo(limpio);
    if (parseado === null) {
      setError(true);
      return;
    }
    setError(false);
    setTexto(formatearTiempo(parseado));
    onGuardar(orden, nivel, parseado);
  };

  return (
    <div className="j27g-campo-tiempo">
      <span className="j27g-tiempo-etiqueta">{ETIQUETAS_VUELTA[nivel - 1]}</span>
      <input
        type="text"
        inputMode="decimal"
        className={`j27g-tiempo-input ${error ? 'j27g-tiempo-input-error' : ''}`}
        value={texto}
        placeholder="1:02.345"
        onChange={(e) => {
          setTexto(e.target.value);
          if (error) setError(false);
        }}
        onBlur={confirmar}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            confirmar();
          }
        }}
      />
      {error && <span className="j27g-tiempo-error">Formato: 1:02.345</span>}
    </div>
  );
}

export default function PasoParrilla3({ sorteo, jornada, setDesempates }) {
  const pilotos = useMemo(() => jornada?.pilotos || [], [jornada]);

  const nombrePorOrden = useMemo(() => {
    const mapa = {};
    pilotos.forEach((p) => {
      mapa[p.orden] = p.nombre;
    });
    return mapa;
  }, [pilotos]);

  const { parrilla, empatesPendientes, completa } = useMemo(() => {
    const desempatesMap = {};
    (jornada?.desempates || []).forEach((d) => {
      desempatesMap[d.orden] = [
        d.vuelta1_ms ?? null,
        d.vuelta2_ms ?? null,
        d.vuelta3_ms ?? null,
      ];
    });
    return parrillaCarrera3(jornada?.posiciones || {}, desempatesMap, (jornada?.pilotos || []).map((p) => p.orden));
  }, [jornada]);

  const fasesIncompletas = useMemo(() => {
    const faltan = [];
    FASES.forEach(([clave, etiqueta]) => {
      const lista = jornada?.posiciones?.[clave] || [];
      if (lista.length < pilotos.length) faltan.push(etiqueta);
    });
    return faltan;
  }, [jornada, pilotos.length]);

  const pendientes = useMemo(() => {
    const set = new Set();
    empatesPendientes.forEach((e) => e.ordenes.forEach((o) => set.add(o)));
    return set;
  }, [empatesPendientes]);

  // Grupos de pilotos con los mismos puntos: los pendientes y también los ya
  // resueltos, para que sus tiempos sigan visibles y se puedan corregir.
  const gruposEmpate = useMemo(() => {
    const porTotal = new Map();
    parrilla.forEach((p) => {
      if (!porTotal.has(p.total)) porTotal.set(p.total, []);
      porTotal.get(p.total).push(p.orden);
    });
    const desempates = jornada?.desempates || [];
    return [...porTotal.entries()]
      .filter(([, ordenes]) => ordenes.length > 1)
      .map(([total, ordenes]) => {
        const subPendientes = empatesPendientes.filter((e) => e.ordenes.some((o) => ordenes.includes(o)));
        const sinResolver = subPendientes.find((e) => e.vueltaNecesaria === null);
        const necesaria = subPendientes.reduce((max, e) => Math.max(max, e.vueltaNecesaria ?? 0), 0);
        let nivelGuardado = 0;
        desempates
          .filter((d) => ordenes.includes(Number(d.orden)))
          .forEach((d) => {
            [1, 2, 3].forEach((n) => {
              if (d[`vuelta${n}_ms`] != null) nivelGuardado = Math.max(nivelGuardado, n);
            });
          });
        return {
          total,
          ordenes,
          pendiente: subPendientes.length > 0,
          sinResolver: Boolean(sinResolver),
          vueltaNecesaria: necesaria || null,
          niveles: sinResolver ? 3 : Math.max(necesaria, nivelGuardado, 1),
        };
      });
  }, [parrilla, empatesPendientes, jornada]);

  const guardarTiempo = (orden, nivel, ms) => {
    setDesempates((prev) => {
      const lista = Array.isArray(prev) ? prev.slice() : [];
      const idx = lista.findIndex((d) => Number(d.orden) === Number(orden));
      const base = idx === -1
        ? { orden, vuelta1_ms: null, vuelta2_ms: null, vuelta3_ms: null }
        : lista[idx];
      const actualizado = { ...base, [`vuelta${nivel}_ms`]: ms };
      if (idx === -1) lista.push(actualizado);
      else lista[idx] = actualizado;
      return lista;
    });
  };

  const kartC3 = (orden) => {
    const carrera = (sorteo?.carreras || []).find((c) => Number(c.numero) === 3);
    const asignacion = (carrera?.asignaciones || []).find((a) => Number(a.orden) === Number(orden));
    return asignacion?.kart_numero ?? '';
  };

  return (
    <div className="j27g-page">
      {fasesIncompletas.length > 0 && (
        <div className="j27g-aviso">
          <i className="fa-solid fa-triangle-exclamation"></i>
          <span>
            Faltan resultados de: {fasesIncompletas.join(', ')}. La parrilla es provisional.
          </span>
        </div>
      )}

      {gruposEmpate.length > 0 && (
        <div className="j27g-empates">
          {gruposEmpate.map((empate) => {
            const total = empate.total;
            const nombres = empate.ordenes.map((o) => nombrePorOrden[o] ?? `Piloto ${o}`);
            const niveles = empate.niveles;
            return (
              <div className={`j27g-empate${empate.pendiente ? '' : ' j27g-empate-resuelto'}`} key={empate.ordenes.join('-')}>
                <div className="j27g-empate-titulo">
                  Empate a {total} puntos: {nombres.join(' · ')}
                </div>

                {empate.sinResolver ? (
                  <div className="j27g-empate-rojo">
                    Siguen empatados tras 3 vueltas. Decide el orden fuera de la app.
                  </div>
                ) : empate.pendiente ? (
                  <div className="j27g-empate-texto">
                    Introduce la {ETIQUETAS_VUELTA[empate.vueltaNecesaria - 1]} de cada piloto
                    (juntando la Carrera 1 y la Carrera 2)
                  </div>
                ) : (
                  <div className="j27g-empate-ok">
                    <i className="fa-solid fa-check"></i> Empate resuelto. Si te equivocaste en un tiempo, corrígelo aquí.
                  </div>
                )}

                <div className="j27g-empate-filas">
                  {empate.ordenes.map((orden) => {
                    const guardado = (jornada?.desempates || []).find(
                      (d) => Number(d.orden) === Number(orden)
                    );
                    return (
                      <div className="j27g-empate-fila" key={orden}>
                        <span className="j27g-empate-nombre">
                          {nombrePorOrden[orden] ?? `Piloto ${orden}`}
                        </span>
                        {Array.from({ length: niveles }, (_, i) => i + 1).map((nivel) => {
                          const ms = guardado ? guardado[`vuelta${nivel}_ms`] ?? null : null;
                          return (
                            <TiempoInput
                              key={`${orden}-${nivel}-${ms ?? ''}`}
                              orden={orden}
                              nivel={nivel}
                              ms={ms}
                              onGuardar={guardarTiempo}
                            />
                          );
                        })}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="j27g-tabla">
        <h3 className="j27g-tabla-titulo">
          <i className="fa-solid fa-flag-checkered"></i> Parrilla de salida · Carrera 3
        </h3>

        <div className="j27g-grid j27g-header">
          <span>Pos.</span>
          <span className="j27g-header-piloto">Piloto</span>
          <span>Kart C3</span>
          <span className="j27g-col-desglose">Qualy</span>
          <span className="j27g-col-desglose">C1</span>
          <span className="j27g-col-desglose">C2</span>
          <span className="j27g-col-desglose">VR</span>
          <span>Total</span>
        </div>

        {parrilla.map((fila) => {
          const d = fila.desglose;
          const pendiente = pendientes.has(fila.orden);
          return (
            <div
              className={`j27g-grid j27g-fila ${pendiente ? 'j27g-fila-pendiente' : ''}`}
              key={fila.orden}
            >
              <span className="j27g-pos">{fila.posicionSalida}</span>
              <span className="j27g-piloto">
                <span className="j27g-nombre">{nombrePorOrden[fila.orden] ?? `Piloto ${fila.orden}`}</span>
                {pendiente && <span className="j27g-pendiente-sub">Empate pendiente</span>}
                <span className="j27g-desglose-mini">
                  Q {d.puntosQualy} · C1 {d.puntosCarrera1} · C2 {d.puntosCarrera2} · VR {d.puntosVueltaRapida}
                </span>
              </span>
              <span className="j27g-kart">{kartC3(fila.orden) || '—'}</span>
              <span className="j27g-valor j27g-col-desglose">{d.puntosQualy}</span>
              <span className="j27g-valor j27g-col-desglose">{d.puntosCarrera1}</span>
              <span className="j27g-valor j27g-col-desglose">{d.puntosCarrera2}</span>
              <span className="j27g-valor j27g-col-desglose">{d.puntosVueltaRapida}</span>
              <span className="j27g-total">{fila.total}</span>
            </div>
          );
        })}
      </div>

      {completa && fasesIncompletas.length === 0 && (
        <div className="j27g-definitiva">
          <i className="fa-solid fa-circle-check"></i> Parrilla definitiva de la Carrera 3
        </div>
      )}

      <style>{`
        .j27g-page { display: flex; flex-direction: column; gap: 16px; }

        .j27g-aviso {
          display: flex; align-items: flex-start; gap: 10px;
          background: rgba(255, 212, 0, 0.1);
          border: 1px solid #ffd400;
          border-radius: 12px;
          padding: 14px 16px;
          color: #ffd400;
          font-weight: 700;
          font-size: 0.98rem;
        }
        .j27g-aviso i { font-size: 1.2rem; margin-top: 1px; }

        .j27g-empates { display: flex; flex-direction: column; gap: 14px; }
        .j27g-empate {
          display: flex; flex-direction: column; gap: 10px;
          background: #0e1524;
          border: 2px solid #ffd400;
          border-radius: 14px;
          padding: 14px;
        }
        .j27g-empate-titulo { color: #ffd400; font-weight: 800; font-size: 1.05rem; }
        .j27g-empate-texto { color: var(--text-muted); font-size: 0.95rem; }
        .j27g-empate-rojo { color: var(--danger); font-weight: 700; font-size: 0.95rem; }
        .j27g-empate-ok { color: #22c55e; font-weight: 600; font-size: 0.95rem; }
        .j27g-empate-resuelto { opacity: 0.85; border-color: rgba(34, 197, 94, 0.4) !important; }

        .j27g-empate-filas { display: flex; flex-direction: column; gap: 10px; }
        .j27g-empate-fila {
          display: flex; flex-wrap: wrap; align-items: flex-end; gap: 14px;
          background: #0a0f1a;
          border: 1px solid #1c2740;
          border-radius: 10px;
          padding: 10px 12px;
        }
        .j27g-empate-nombre {
          min-width: 150px;
          font-weight: 800;
          color: var(--text-main);
          padding-bottom: 12px;
        }

        .j27g-campo-tiempo { display: flex; flex-direction: column; gap: 4px; }
        .j27g-tiempo-etiqueta {
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 1px;
          font-size: 0.7rem;
          font-weight: 700;
        }
        .j27g-tiempo-input {
          width: 130px;
          min-height: 48px;
          background: #0e1524;
          border: 1px solid #1c2740;
          color: var(--text-main);
          border-radius: 8px;
          padding: 8px 10px;
          font-size: 1.05rem;
          font-family: inherit;
          font-variant-numeric: tabular-nums;
        }
        .j27g-tiempo-input:focus { outline: none; border-color: var(--accent); }
        .j27g-tiempo-input-error { border-color: var(--danger); }
        .j27g-tiempo-error { color: var(--danger); font-size: 0.78rem; font-weight: 700; }

        .j27g-tabla { display: flex; flex-direction: column; gap: 8px; }
        .j27g-tabla-titulo {
          margin: 0;
          font-size: 1.1rem;
          font-weight: 800;
          color: var(--text-main);
          display: flex; align-items: center; gap: 8px;
        }

        /* Cabecera y filas comparten la misma rejilla para que queden alineadas. */
        .j27g-grid {
          display: grid;
          grid-template-columns: 70px minmax(180px, 2fr) 110px repeat(4, minmax(56px, 0.6fr)) 90px;
          gap: 8px;
          align-items: center;
        }
        .j27g-header {
          padding: 0 10px;
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 1px;
          font-size: 0.78rem;
          font-weight: 700;
        }
        .j27g-header span { text-align: center; }
        .j27g-header-piloto { text-align: left !important; }

        .j27g-fila {
          background: #0e1524;
          box-shadow: inset 0 0 0 1px #1c2740;
          border-radius: 12px;
          padding: 8px 10px;
        }
        .j27g-fila-pendiente {
          box-shadow: inset 4px 0 0 #ffd400, inset 0 0 0 1px #1c2740;
        }

        .j27g-pos {
          text-align: center;
          font-size: 1.6rem;
          font-weight: 800;
          color: var(--accent);
          font-variant-numeric: tabular-nums;
        }
        .j27g-piloto { display: flex; flex-direction: column; min-width: 0; }
        .j27g-nombre {
          font-size: 1.15rem;
          font-weight: 800;
          color: var(--text-main);
          line-height: 1.2;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .j27g-pendiente-sub { color: #ffd400; font-size: 0.78rem; font-weight: 700; margin-top: 2px; }
        .j27g-desglose-mini {
          display: none;
          color: var(--text-muted);
          font-size: 0.8rem;
          margin-top: 3px;
        }

        .j27g-kart {
          justify-self: center;
          display: inline-flex; align-items: center; justify-content: center;
          min-width: 64px; min-height: 60px;
          padding: 4px 10px;
          border: 2px solid var(--accent);
          border-radius: 4px;
          background: #0e1524;
          color: #ffffff;
          font-size: 2rem;
          font-weight: 800;
          line-height: 1;
          font-variant-numeric: tabular-nums;
        }

        .j27g-valor {
          text-align: center;
          color: var(--text-muted);
          font-size: 1.05rem;
          font-variant-numeric: tabular-nums;
        }
        .j27g-total {
          text-align: center;
          font-size: 1.3rem;
          font-weight: 800;
          color: var(--text-main);
          font-variant-numeric: tabular-nums;
        }

        .j27g-definitiva {
          display: flex; align-items: center; gap: 10px;
          background: rgba(34, 197, 94, 0.12);
          border: 1px solid #22c55e;
          border-radius: 12px;
          padding: 16px;
          color: #22c55e;
          font-weight: 800;
          font-size: 1.05rem;
        }
        .j27g-definitiva i { font-size: 1.3rem; }

        @media (max-width: 900px) {
          .j27g-grid {
            grid-template-columns: 56px minmax(120px, 1fr) 84px 64px;
          }
          .j27g-col-desglose { display: none; }
          .j27g-desglose-mini { display: block; }
          .j27g-kart { min-width: 56px; min-height: 52px; font-size: 1.7rem; }
          .j27g-empate-nombre { min-width: 100%; padding-bottom: 0; }
          .j27g-tiempo-input { width: 100%; }
          .j27g-campo-tiempo { flex: 1 1 110px; }
        }
      `}</style>
    </div>
  );
}
