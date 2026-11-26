import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getLatestSorteoFromBackend, getSorteoDivisionsFromBackend } from '../services/backendService';

const divisionLabel = (division) => `${division}ª División`;

const friendlyError = (message) => (
    message === 'id inválido'
        ? 'El servidor del sorteo aún no está actualizado. Reinicia o actualiza el backend.'
        : message
);

const formatDateTime = (raw) => {
    if (!raw) return '';
    const iso = String(raw).includes('T') ? String(raw) : `${String(raw).replace(' ', 'T')}Z`;
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return String(raw);
    return date.toLocaleString('es-ES', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
};

const SorteoSummary = () => {
    const [divisions, setDivisions] = useState([]);
    const [selected, setSelected] = useState(null);
    const [sorteo, setSorteo] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const requestRef = useRef(0);

    const loadLatest = useCallback(async () => {
        const requestId = ++requestRef.current;

        const [divisionsRes, latestRes] = await Promise.all([
            getSorteoDivisionsFromBackend(),
            getLatestSorteoFromBackend(),
        ]);
        if (requestId !== requestRef.current) return;

        let list = [];
        if (divisionsRes.success && Array.isArray(divisionsRes.data)) {
            list = divisionsRes.data
                .map(item => Number(item.division))
                .filter(division => Number.isFinite(division) && division > 0);
        }

        if (latestRes.success && latestRes.data) {
            const latest = latestRes.data;
            const latestDivision = Number(latest.division);
            if (!list.includes(latestDivision)) list = [...list, latestDivision];
            list = Array.from(new Set(list)).sort((a, b) => a - b);
            setDivisions(list);
            setSelected(latestDivision);
            setSorteo(latest);
        } else {
            list = Array.from(new Set(list)).sort((a, b) => a - b);
            setDivisions(list);
            setSelected(list[0] ?? null);
            setSorteo(null);
            if (!latestRes.success) setError(friendlyError(latestRes.error) || 'No se pudo cargar el sorteo.');
        }
        setLoading(false);
    }, []);

    useEffect(() => {
        // Carga inicial: setState ocurre tras el await, no de forma síncrona.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        loadLatest();
        return () => { requestRef.current += 1; };
    }, [loadLatest]);

    const selectDivision = async (division) => {
        const requestId = ++requestRef.current;
        setSelected(division);
        setLoading(true);
        setError('');

        const result = await getLatestSorteoFromBackend(division);
        if (requestId !== requestRef.current) return;

        if (result.success) {
            setSorteo(result.data);
        } else {
            setSorteo(null);
            setError(friendlyError(result.error) || 'No se pudo cargar el sorteo.');
        }
        setLoading(false);
    };

    const races = useMemo(() => {
        if (!sorteo || !Array.isArray(sorteo.carreras)) return [];
        return [...sorteo.carreras].sort((a, b) => Number(a.numero) - Number(b.numero));
    }, [sorteo]);

    const reservas = useMemo(() => {
        if (!sorteo || !Array.isArray(sorteo.reservas)) return [];
        return sorteo.reservas.map(value => String(value)).filter(Boolean);
    }, [sorteo]);

    return (
        <>
            <div className="cks-sum">
                <div className="cks-sum-shell">
                    <header className="cks-sum-head">
                        <span className="cks-sum-kicker">Canary Karting</span>
                        <h1 className="cks-sum-title">Resumen del sorteo</h1>
                        <p className="cks-sum-sub">
                            {sorteo
                                ? `Último sorteo · ${formatDateTime(sorteo.created_at)}`
                                : 'Sorteo de karts'}
                        </p>
                    </header>

                    {divisions.length > 0 && (
                        <div className="cks-sum-tabs" role="tablist" aria-label="Seleccionar división">
                            {divisions.map(division => (
                                <button
                                    key={division}
                                    type="button"
                                    role="tab"
                                    aria-selected={Number(selected) === division}
                                    className={`cks-sum-tab${Number(selected) === division ? ' active' : ''}`}
                                    onClick={() => selectDivision(division)}
                                >
                                    {divisionLabel(division)}
                                </button>
                            ))}
                        </div>
                    )}

                    {loading && (
                        <div className="cks-sum-state">
                            <i className="fa-solid fa-circle-notch fa-spin"></i>
                            <span>Cargando sorteo…</span>
                        </div>
                    )}

                    {!loading && error && (
                        <div className="cks-sum-state cks-sum-error">
                            <i className="fa-solid fa-triangle-exclamation"></i>
                            <span>{error}</span>
                            <button
                                type="button"
                                className="cks-sum-retry"
                                onClick={() => {
                                    setLoading(true);
                                    setError('');
                                    loadLatest();
                                }}
                            >
                                Reintentar
                            </button>
                        </div>
                    )}

                    {!loading && !error && !sorteo && (
                        <div className="cks-sum-state">
                            <i className="fa-solid fa-flag-checkered"></i>
                            <span>Todavía no hay ningún resumen de sorteo guardado.</span>
                        </div>
                    )}

                    {!loading && !error && sorteo && (
                        <>
                            <div className="cks-sum-races">
                                {races.map(race => (
                                    <section className="cks-sum-race" key={race.numero}>
                                        <div className="cks-sum-racehead">
                                            <span className="cks-sum-racetitle">Carrera {race.numero}</span>
                                            <span className="cks-sum-done">Completada</span>
                                        </div>
                                        <div className="cks-sum-rows">
                                            {(race.asignaciones || []).map(asignacion => (
                                                <div className="cks-sum-row" key={asignacion.orden}>
                                                    <span className="cks-sum-name">{asignacion.nombre}</span>
                                                    <span className="cks-sum-kart">{asignacion.kart_numero}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </section>
                                ))}
                            </div>

                            {reservas.length > 0 && (
                                <div className="cks-sum-reservas">
                                    <span className="cks-sum-reservas-label">Reservas</span>
                                    {reservas.map((kart, index) => (
                                        <span className="cks-sum-reserva" key={`${kart}-${index}`}>{kart}</span>
                                    ))}
                                </div>
                            )}

                            <p className="cks-sum-note">
                                Se muestra siempre el último sorteo guardado de la división seleccionada.
                            </p>
                        </>
                    )}
                </div>
            </div>
            <style>{SUMMARY_CSS}</style>
        </>
    );
};

export default SorteoSummary;

const SUMMARY_CSS = `
.cks-sum {
    min-height: 100%;
    padding: 26px 0 72px;
}
.cks-sum-shell {
    width: 94%;
    max-width: 1180px;
    margin: 0 auto;
}
.cks-sum-head {
    text-align: center;
    margin-bottom: 16px;
}
.cks-sum-kicker {
    display: block;
    font-size: 0.72rem;
    font-weight: 800;
    letter-spacing: 4px;
    text-transform: uppercase;
    color: #6f88b5;
}
.cks-sum-title {
    margin: 6px 0 4px;
    font-family: 'Russo One', sans-serif;
    font-size: clamp(1.8rem, 4.5vw, 2.6rem);
    font-style: italic;
    letter-spacing: 2px;
    text-transform: uppercase;
    background: linear-gradient(180deg, #ffffff 20%, #4f8dff 100%);
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
    filter: drop-shadow(0 0 8px rgba(11, 92, 220, 0.45));
    margin-bottom: 6px;
}
.cks-sum-sub {
    font-size: 0.86rem;
    color: var(--text-muted);
    letter-spacing: 0.5px;
}
.cks-sum-tabs {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 10px;
    margin: 18px 0 22px;
}
.cks-sum-tab {
    padding: 9px 18px;
    border-radius: 10px;
    border: 1px solid rgba(84, 130, 255, 0.25);
    background: rgba(14, 21, 36, 0.75);
    color: #cbd7ee;
    font-family: 'Montserrat', sans-serif;
    font-weight: 700;
    font-size: 0.88rem;
    cursor: pointer;
    transition: border-color 0.2s ease, color 0.2s ease, background 0.2s ease, box-shadow 0.2s ease;
}
.cks-sum-tab:hover {
    border-color: rgba(96, 146, 255, 0.55);
    color: #ffffff;
}
.cks-sum-tab.active {
    background: rgba(47, 107, 255, 0.18);
    border-color: rgba(242, 196, 0, 0.65);
    color: #ffd400;
    box-shadow: 0 0 18px rgba(47, 107, 255, 0.25);
}
.cks-sum-races {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 16px;
}
.cks-sum-race {
    padding: 14px 16px;
    border-radius: 14px;
    background: linear-gradient(180deg, rgba(13, 22, 40, 0.96), rgba(9, 16, 30, 0.96));
    border: 1px solid rgba(84, 130, 255, 0.2);
    box-shadow: 0 14px 32px rgba(0, 0, 0, 0.32);
}
.cks-sum-racehead {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    margin-bottom: 10px;
}
.cks-sum-racetitle {
    font-family: 'Montserrat', sans-serif;
    font-weight: 800;
    font-style: italic;
    font-size: 0.95rem;
    letter-spacing: 1px;
    text-transform: uppercase;
    color: #3b82f6;
}
.cks-sum-done {
    padding: 3px 8px;
    border-radius: 6px;
    border: 1px solid rgba(34, 197, 94, 0.4);
    background: rgba(34, 197, 94, 0.12);
    color: #39d98a;
    font-size: 0.56rem;
    font-weight: 800;
    letter-spacing: 1px;
    text-transform: uppercase;
    white-space: nowrap;
}
.cks-sum-rows {
    display: flex;
    flex-direction: column;
    gap: 6px;
}
.cks-sum-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 8px 10px;
    border-radius: 8px;
    background: rgba(6, 11, 21, 0.55);
    border: 1px solid rgba(255, 255, 255, 0.04);
}
.cks-sum-name {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 0.92rem;
    font-weight: 600;
    color: #cbd7ee;
}
.cks-sum-kart {
    flex: none;
    padding: 2px 9px;
    border-radius: 6px;
    border: 1px solid rgba(242, 196, 0, 0.45);
    background: rgba(242, 196, 0, 0.08);
    font-family: 'Russo One', sans-serif;
    font-size: 0.95rem;
    color: #f2c400;
}
.cks-sum-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
    padding: 64px 20px;
    text-align: center;
    color: #8ea0c0;
}
.cks-sum-state i { font-size: 2rem; color: #4f8dff; }
.cks-sum-error { color: #fca5a5; }
.cks-sum-error i { color: #ef4444; }
.cks-sum-retry {
    padding: 10px 18px;
    border: none;
    border-radius: 8px;
    background: var(--accent);
    color: #ffffff;
    font-family: inherit;
    font-weight: 700;
    cursor: pointer;
}
.cks-sum-reservas {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px;
    margin-top: 16px;
}
.cks-sum-reservas-label {
    font-size: 0.66rem;
    font-weight: 800;
    letter-spacing: 1.6px;
    text-transform: uppercase;
    color: #6f88b5;
}
.cks-sum-reserva {
    padding: 2px 8px;
    border-radius: 6px;
    border: 1px solid rgba(142, 160, 192, 0.3);
    background: rgba(142, 160, 192, 0.08);
    font-family: 'Russo One', sans-serif;
    font-size: 0.78rem;
    color: #8ea0c0;
}
.cks-sum-note {
    margin-top: 18px;
    text-align: center;
    font-size: 0.74rem;
    color: #5f7292;
}
@media (max-width: 900px) {
    .cks-sum-races { grid-template-columns: 1fr; }
}
@media (max-width: 600px) {
    .cks-sum { padding-top: 16px; }
    .cks-sum-tabs { gap: 8px; }
    .cks-sum-tab { padding: 8px 14px; font-size: 0.82rem; }
    .cks-sum-race { padding: 12px 13px; }
    .cks-sum-row { padding: 9px 10px; }
    .cks-sum-name { font-size: 0.9rem; }
}
`;
