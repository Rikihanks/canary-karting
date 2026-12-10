import React from 'react';
import OrdenPosiciones from './OrdenPosiciones';

function kartsDeCarrera(sorteo, numero) {
  const mapa = {};
  const carrera = (sorteo?.carreras || []).find((c) => Number(c.numero) === Number(numero));
  (carrera?.asignaciones || []).forEach((a) => {
    mapa[Number(a.orden)] = a.kart_numero == null ? '' : String(a.kart_numero);
  });
  return mapa;
}

export default function PasoClasificacion({ sorteo, jornada, setPosiciones }) {
  const pilotos = Array.isArray(jornada?.pilotos) ? jornada.pilotos : [];
  const qualy = Array.isArray(jornada?.posiciones?.qualy) ? jornada.posiciones.qualy : [];
  const kartsPorOrden = kartsDeCarrera(sorteo, 1);

  return (
    <div className="j27p-paso">
      <div className="j27p-paso-head">
        <h2 className="j27p-paso-titulo">
          <i className="fa-solid fa-stopwatch"></i> Clasificación
        </h2>
        <p className="j27p-paso-nota">Puntos: 1.º 3, 2.º 2, 3.º 1</p>
      </div>

      <OrdenPosiciones
        pilotos={pilotos}
        entradas={qualy}
        onChange={(nuevas) => setPosiciones((prev) => ({ ...prev, qualy: nuevas }))}
        kartsPorOrden={kartsPorOrden}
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
      `}</style>
    </div>
  );
}
