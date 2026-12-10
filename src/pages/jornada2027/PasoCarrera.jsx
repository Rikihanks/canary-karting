import React from 'react';
import { parrillaCarrera2 } from '../../utils/formato2027';
import OrdenPosiciones from './OrdenPosiciones';

function kartsDeCarrera(sorteo, numero) {
  const mapa = {};
  const carrera = (sorteo?.carreras || []).find((c) => Number(c.numero) === Number(numero));
  (carrera?.asignaciones || []).forEach((a) => {
    mapa[Number(a.orden)] = a.kart_numero == null ? '' : String(a.kart_numero);
  });
  return mapa;
}

export default function PasoCarrera({ sorteo, jornada, setPosiciones, numero }) {
  const fase = 'carrera' + numero;
  const pilotos = Array.isArray(jornada?.pilotos) ? jornada.pilotos : [];
  const posiciones = jornada?.posiciones || {};
  const kartsPorOrden = kartsDeCarrera(sorteo, numero);
  const nombres = new Map(pilotos.map((p) => [p.orden, p.nombre]));

  let parrilla = null;
  if (numero === 1) {
    const qualy = (Array.isArray(posiciones.qualy) ? posiciones.qualy : [])
      .slice()
      .sort((a, b) => a.posicion - b.posicion);
    if (qualy.length >= pilotos.length) parrilla = qualy;
  } else {
    const invertida = parrillaCarrera2(Array.isArray(posiciones.carrera1) ? posiciones.carrera1 : []);
    if (invertida && invertida.length >= pilotos.length) parrilla = invertida;
  }

  const aviso = numero === 1
    ? 'Completa la Clasificación para ver la parrilla de salida'
    : 'Completa la Carrera 1 para ver la parrilla de salida (invertida)';

  const nombreDe = (orden) => nombres.get(orden) ?? `Piloto ${orden}`;

  return (
    <div className="j27p-paso">
      <div className="j27p-parrilla-box">
        <h3 className="j27p-parrilla-titulo">
          <i className="fa-solid fa-flag-checkered"></i> Parrilla de salida
        </h3>

        {parrilla ? (
          <div className="j27p-parrilla">
            {parrilla.map((p, i) => {
              const kart = kartsPorOrden[p.orden];
              const posicion = p.posicionSalida ?? i + 1;
              return (
                <span key={p.orden} className="j27p-parrilla-chip">
                  <span className="j27p-parrilla-pos">{posicion}.</span>
                  <span className="j27p-parrilla-nombre">{nombreDe(p.orden)}</span>
                  {kart != null && kart !== '' && <span className="j27p-chip-kart">#{kart}</span>}
                </span>
              );
            })}
          </div>
        ) : (
          <p className="j27p-aviso">
            <i className="fa-solid fa-triangle-exclamation"></i> {aviso}
          </p>
        )}
      </div>

      <div className="j27p-paso-head">
        <h2 className="j27p-paso-titulo">
          <i className="fa-solid fa-flag-checkered"></i> Resultado Carrera {numero}
        </h2>
        <p className="j27p-paso-nota">Puntos F1: 25-18-15-12-10-8-6-4-2-1 · +1 vuelta rápida</p>
      </div>

      <OrdenPosiciones
        pilotos={pilotos}
        entradas={Array.isArray(posiciones[fase]) ? posiciones[fase] : []}
        onChange={(nuevas) => setPosiciones((prev) => ({ ...prev, [fase]: nuevas }))}
        kartsPorOrden={kartsPorOrden}
        conVueltaRapida
      />

      <style>{`
        .j27p-paso { display: flex; flex-direction: column; gap: 16px; }
        .j27p-paso-head { display: flex; flex-direction: column; gap: 4px; }
        .j27p-paso-titulo {
          margin: 0;
          display: flex; align-items: center; gap: 10px;
          font-size: 1.35rem; font-weight: 800; color: var(--text-main);
        }
        .j27p-paso-titulo i { color: var(--accent); }
        .j27p-paso-nota { margin: 0; color: var(--text-muted); font-size: 0.95rem; font-weight: 600; }

        .j27p-parrilla-box {
          display: flex; flex-direction: column; gap: 12px;
          background: #0e1524;
          border: 1px solid #1c2740;
          border-radius: 14px;
          padding: 14px;
        }
        .j27p-parrilla-titulo {
          margin: 0;
          display: flex; align-items: center; gap: 10px;
          font-size: 1.1rem; font-weight: 800; color: var(--text-main);
        }
        .j27p-parrilla-titulo i { color: var(--accent); }

        .j27p-parrilla { display: flex; flex-wrap: wrap; gap: 8px; }
        .j27p-parrilla-chip {
          display: inline-flex; align-items: center; gap: 8px;
          min-height: 48px;
          background: #0a0f1a;
          border: 1px solid #1c2740;
          border-radius: 10px;
          padding: 8px 12px;
          color: var(--text-main);
        }
        .j27p-parrilla-pos { font-weight: 800; color: var(--text-muted); font-variant-numeric: tabular-nums; }
        .j27p-parrilla-nombre { font-size: 1rem; font-weight: 800; overflow-wrap: anywhere; }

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

        .j27p-aviso {
          margin: 0;
          display: flex; align-items: center; gap: 10px;
          min-height: 48px;
          padding: 10px 14px;
          border: 1px solid #f59e0b;
          border-radius: 10px;
          background: rgba(245, 158, 11, 0.12);
          color: #ffd400;
          font-size: 0.98rem; font-weight: 700;
        }
      `}</style>
    </div>
  );
}
