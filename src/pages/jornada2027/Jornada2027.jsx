import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useJornada } from './useJornada';
import PasoPesaje from './PasoPesaje';
import PasoClasificacion from './PasoClasificacion';
import PasoCarrera from './PasoCarrera';
import PasoParrilla3 from './PasoParrilla3';

const PasoCarrera1 = (props) => <PasoCarrera {...props} numero={1} />;
const PasoCarrera2 = (props) => <PasoCarrera {...props} numero={2} />;

const PASOS = [
  { id: 'pesaje', titulo: 'Pesaje', componente: PasoPesaje, disponible: true },
  { id: 'qualy', titulo: 'Clasificación', componente: PasoClasificacion, disponible: true },
  { id: 'carrera1', titulo: 'Carrera 1', componente: PasoCarrera1, disponible: true },
  { id: 'carrera2', titulo: 'Carrera 2', componente: PasoCarrera2, disponible: true },
  { id: 'parrilla3', titulo: 'Parrilla C3', componente: PasoParrilla3, disponible: true },
];

function formatearHora(d) {
  if (!d) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

const IndicadorGuardado = ({ guardado, onReintentar }) => {
  if (guardado.estado === 'guardado') {
    return (
      <span className="j27-guardado j27-guardado-ok">
        <i className="fa-solid fa-check"></i> Guardado {formatearHora(guardado.ultimoGuardado)}
      </span>
    );
  }
  if (guardado.estado === 'sin-conexion') {
    return (
      <span className="j27-guardado j27-guardado-error">
        <i className="fa-solid fa-triangle-exclamation"></i> Sin conexión: los datos están a salvo en la tablet
        <button className="j27-btn j27-btn-reintentar" onClick={onReintentar}>
          <i className="fa-solid fa-rotate-right"></i> Reintentar
        </button>
      </span>
    );
  }
  return (
    <span className="j27-guardado j27-guardado-pendiente">
      <i className="fa-solid fa-spinner fa-spin"></i> Guardando…
    </span>
  );
};

const Jornada2027 = () => {
  const [division, setDivision] = useState(1);
  const [pasoActivo, setPasoActivo] = useState('pesaje');
  const {
    estado,
    sorteo,
    jornada,
    setPilotos,
    setPosiciones,
    setDesempates,
    setFecha,
    guardado,
    recargar,
    reintentar,
  } = useJornada(division);

  const handleDivisionChange = (e) => {
    const nueva = parseInt(e.target.value, 10);
    setDivision(nueva);
    setPasoActivo('pesaje');
  };

  const paso = PASOS.find((p) => p.id === pasoActivo);
  const Componente = paso && paso.disponible ? paso.componente : null;

  return (
    <div className="j27-page">
      <h1 className="j27-titulo"><i className="fa-solid fa-flag-checkered"></i> Jornada 2027 (prueba)</h1>

      <div className="j27-cabecera">
        <label className="j27-campo">
          <span>División</span>
          <select
            value={division}
            onChange={handleDivisionChange}
          >
            <option value="1">1ª División</option>
            <option value="2">2ª División</option>
            <option value="3">3ª División</option>
          </select>
        </label>

        {estado === 'listo' && (
          <label className="j27-campo">
            <span>Fecha</span>
            <input
              type="date"
              value={jornada?.fecha || ''}
              onChange={(e) => setFecha(e.target.value ? e.target.value : null)}
            />
          </label>
        )}

        {estado === 'listo' && (
          <div className="j27-guardado-wrapper">
            <IndicadorGuardado guardado={guardado} onReintentar={reintentar} />
          </div>
        )}
      </div>

      {estado === 'cargando' && (
        <div className="j27-centro">
          <i className="fa-solid fa-spinner fa-spin"></i> Cargando…
        </div>
      )}

      {estado === 'sin-sorteo' && (
        <div className="j27-centro j27-mensaje">
          <p>No hay ningún sorteo guardado para la División {division}. Hazlo primero desde el Sorteo en Directo.</p>
          <Link to="/sorteo-stream" className="j27-link">
            <i className="fa-solid fa-tower-broadcast"></i> Ir al Sorteo en Directo
          </Link>
        </div>
      )}

      {estado === 'error' && (
        <div className="j27-centro j27-mensaje">
          <p>Error al cargar los datos.</p>
          <button className="j27-btn j27-btn-reintentar" onClick={recargar}>
            <i className="fa-solid fa-rotate-right"></i> Reintentar
          </button>
        </div>
      )}

      {estado === 'listo' && (
        <>
          <div className="j27-pasos">
            {PASOS.map((p) => (
              <button
                key={p.id}
                className={`j27-paso ${pasoActivo === p.id ? 'j27-paso-activo' : ''} ${!p.disponible ? 'j27-paso-deshabilitado' : ''}`}
                disabled={!p.disponible}
                onClick={() => setPasoActivo(p.id)}
              >
                <div className="j27-paso-titulo">{p.titulo}</div>
                {!p.disponible && <div className="j27-paso-sub">Próximamente</div>}
              </button>
            ))}
          </div>

          {Componente && (
            <Componente
              sorteo={sorteo}
              jornada={jornada}
              setPilotos={setPilotos}
              setPosiciones={setPosiciones}
              setDesempates={setDesempates}
            />
          )}
        </>
      )}

      <style>{`
        .j27-page {
          max-width: 1280px;
          margin: 0 auto;
          padding: 24px 16px 60px;
          color: var(--text-main);
        }
        .j27-titulo { font-size: 1.6rem; margin: 0 0 18px; font-weight: 800; }
        .j27-cabecera {
          display: flex;
          gap: 20px;
          align-items: flex-end;
          flex-wrap: wrap;
          margin-bottom: 20px;
        }
        .j27-campo { display: flex; flex-direction: column; gap: 6px; }
        .j27-campo span {
          font-size: 0.8rem;
          text-transform: uppercase;
          letter-spacing: 1px;
          color: var(--text-muted);
          font-weight: 700;
        }
        .j27-campo select,
        .j27-campo input {
          min-height: 44px;
          background: #0a0f1a;
          border: 1px solid #1c2740;
          color: var(--text-main);
          border-radius: 8px;
          padding: 8px 12px;
          font-size: 1rem;
          font-family: inherit;
        }
        .j27-campo select:focus,
        .j27-campo input:focus { outline: none; border-color: var(--accent); }
        .j27-guardado-wrapper { margin-left: auto; display: flex; align-items: center; }
        .j27-guardado {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-size: 0.95rem;
          font-weight: 700;
          padding: 10px 14px;
          border-radius: 8px;
        }
        .j27-guardado-ok { color: #22c55e; background: rgba(34, 197, 94, 0.12); }
        .j27-guardado-pendiente { color: var(--text-muted); background: rgba(255, 255, 255, 0.06); }
        .j27-guardado-error { color: #ffd400; background: rgba(245, 158, 11, 0.12); flex-wrap: wrap; }
        .j27-btn-reintentar {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          min-height: 40px;
          padding: 8px 12px;
          border-radius: 8px;
          background: rgba(245, 158, 11, 0.25);
          border: 1px solid #f59e0b;
          color: #ffd400;
          font-weight: 700;
          font-size: 0.9rem;
          cursor: pointer;
          font-family: inherit;
        }
        .j27-centro {
          text-align: center;
          padding: 60px 20px;
          color: var(--text-muted);
          font-size: 1.1rem;
        }
        .j27-mensaje { display: flex; flex-direction: column; align-items: center; gap: 16px; }
        .j27-link {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          min-height: 48px;
          padding: 12px 18px;
          border-radius: 8px;
          background: var(--accent);
          color: white;
          text-decoration: none;
          font-weight: 700;
        }
        .j27-pasos { display: flex; gap: 10px; flex-wrap: wrap; margin-bottom: 22px; }
        .j27-paso {
          flex: 1;
          min-width: 150px;
          min-height: 64px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 4px;
          background: #0e1524;
          border: 1px solid #1c2740;
          border-radius: 12px;
          color: var(--text-main);
          cursor: pointer;
          font-family: inherit;
          padding: 10px 12px;
        }
        .j27-paso-titulo { font-size: 1rem; font-weight: 700; }
        .j27-paso-sub { font-size: 0.75rem; color: var(--text-muted); }
        .j27-paso-activo { border-color: var(--accent); background: rgba(11, 92, 220, 0.15); }
        .j27-paso-deshabilitado { opacity: 0.5; cursor: not-allowed; }
        @media (max-width: 600px) {
          .j27-page { padding: 16px 10px 40px; }
          .j27-guardado-wrapper { margin-left: 0; width: 100%; }
          .j27-guardado { width: 100%; justify-content: flex-start; }
        }
      `}</style>
    </div>
  );
};

export default Jornada2027;
