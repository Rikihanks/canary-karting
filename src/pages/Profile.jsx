import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import PullToRefresh from 'react-simple-pull-to-refresh';
import { getLeaderboardData, getDriverResults } from '../services/data';
import { getPilotSorteosFromBackend } from '../services/backendService';
import { logEvent } from '../services/telemetry';
import CountUp from '../components/CountUp';

const formatSorteoDate = (raw) => {
    const value = String(raw || '').trim();
    if (!value) return 'Sin fecha';
    const iso = value.includes('T') ? value : `${value.replace(' ', 'T')}Z`;
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return value;
    return date.toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' });
};

const normalizeName = (name) => name ? name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim() : "";

const calcularClasificacion = (leaderboard, totalStats, season, driverName) => {
    if (!totalStats || !(Number(totalStats.division) > 0)) return null;
    const division = Number(totalStats.division);
    const rivales = leaderboard.filter(d => d.season === season && Number(d.division) === division);

    const puntosPorPiloto = new Map();
    rivales.forEach(d => {
        const key = normalizeName(d.name);
        puntosPorPiloto.set(key, (puntosPorPiloto.get(key) || 0) + (d.points || 0));
    });

    const ranking = Array.from(puntosPorPiloto.entries())
        .map(([name, points]) => ({ name, points }))
        .sort((a, b) => b.points - a.points);

    const idx = ranking.findIndex(r => r.name === normalizeName(driverName));
    if (idx === -1) return null;

    const posicion = idx + 1;
    const puntosLider = ranking[0] ? ranking[0].points : 0;
    return { posicion, alLider: totalStats.points - puntosLider, esLider: posicion === 1 };
};

const Profile = () => {
    const [searchParams] = useSearchParams();
    const driverName = searchParams.get('driver');
    const season = searchParams.get('season') || '2026';

    const [driverStats, setDriverStats] = useState(null);
    const [driverHistory, setDriverHistory] = useState([]);
    const [sorteoKartHistory, setSorteoKartHistory] = useState([]);
    const [clasif, setClasif] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Modal State
    const [modalOpen, setModalOpen] = useState(false);
    const [modalTitle, setModalTitle] = useState('');
    const [modalContent, setModalContent] = useState(null);

    useEffect(() => {
        if (!driverName) {
            setError("No se especificó un piloto.");
            setLoading(false);
            return;
        }

        const fetchData = async () => {
            try {
                const [leaderboard, results, sorteosRes] = await Promise.all([
                    getLeaderboardData(),
                    getDriverResults(),
                    getPilotSorteosFromBackend(driverName, season),
                ]);
                const sorteos = sorteosRes.success && Array.isArray(sorteosRes.data) ? sorteosRes.data : [];

                const searchNameNorm = normalizeName(driverName);
                const pilotEntries = leaderboard.filter(d => normalizeName(d.name) === searchNameNorm && d.season === season);
                const history = results.filter(r => normalizeName(r.name) === searchNameNorm && r.season === season);

                if (pilotEntries.length === 0) {
                    setError("Piloto no encontrado.");
                } else {
                    // Aggregate stats across all divisions/entries for this pilot in the season
                    const totalStats = pilotEntries.reduce((acc, curr) => ({
                        ...curr,
                        points: acc.points + (curr.points || 0),
                        wins: acc.wins + (curr.wins || 0),
                        podiums: acc.podiums + (curr.podiums || 0),
                        poles: acc.poles + (curr.poles || 0),
                        sanciones: acc.sanciones + (curr.sanciones || 0),
                        amonestaciones: acc.amonestaciones + (curr.amonestaciones || 0),
                        // Keep current division/team info from the most "active" or first entry found
                        division: acc.division || curr.division,
                        team: acc.team || curr.team,
                        photo: acc.photo || curr.photo
                    }), { points: 0, wins: 0, podiums: 0, poles: 0, sanciones: 0, amonestaciones: 0 });

                    setDriverStats(totalStats);
                    setClasif(calcularClasificacion(leaderboard, totalStats, season, driverName));
                    setDriverHistory(history);
                    setSorteoKartHistory(sorteos);
                }
            } catch (err) {
                console.error(err);
                setError("Error de conexión.");
            } finally {
                setLoading(false);
            }
        };

        fetchData();
        logEvent('profile_view', { pilot: driverName, season: season });
    }, [driverName, season]);

    const openModal = (type) => {
        let title = '';
        let content = null;
        let filteredEvents = [];

        if (type === 'victories') {
            title = 'Victorias';
            filteredEvents = driverHistory.filter(r => r.position === 1);
            content = generateEventListHTML(filteredEvents);
        } else if (type === 'podiums') {
            title = 'Podios';
            filteredEvents = driverHistory.filter(r => r.position > 0 && r.position <= 3);
            content = generateEventListHTML(filteredEvents);
        } else if (type === 'poles') {
            title = 'Poles';
            filteredEvents = driverHistory.filter(r => r.pole_pos === 1);
            content = generateEventListHTML(filteredEvents);
        } else if (type === 'fastLaps') {
            title = 'Vueltas Rápidas';
            content = generateFastestLapHTML(driverHistory);
        } else if (type === 'sanciones') {
            title = 'Sanciones';
            filteredEvents = driverHistory.filter(r => r.sancion == 1);
            content = generateEventListHTML(filteredEvents);
        } else if (type === 'amonestaciones') {
            title = 'Amonestaciones';
            filteredEvents = driverHistory.filter(r => r.amonestacion == 1);
            content = generateEventListHTML(filteredEvents);
        }

        setModalTitle(title);
        setModalContent(content);
        setModalOpen(true);
    };

    const generateEventListHTML = (events) => {
        if (events.length === 0) return <div className="event-detail-empty">No hay registros.</div>;
        return (
            <div className="events-grid">
                {events.map((event, index) => (
                    <div key={index} className="event-card">
                        <div className="event-card-header">
                            <div className="event-race-info">
                                <i className="fa-solid fa-flag-checkered event-icon"></i>
                                <span className="race-name">
                                    {event.race}
                                    {event.investigating == 1 && <span className="ev-flag ev-flag-inv" title="Bajo investigación"></span>}
                                    {event.sancion == 1 && <span className="ev-flag ev-flag-red" title="Sanción"></span>}
                                    {event.amonestacion == 1 && <span className="ev-flag ev-flag-yellow" title="Amonestación"></span>}
                                </span>
                            </div>
                            <span className="race-date">{event.date}</span>
                        </div>
                        <div className="event-stats-grid">
                            <div className="stat-box sb-pos">
                                <i className="fa-solid fa-trophy stat-icon"></i>
                                <div className="stat-content">
                                    <span className="stat-label">Posición</span>
                                    <span className="stat-value">P{event.position}</span>
                                </div>
                            </div>
                            <div className="stat-box sb-salida">
                                <i className="fa-solid fa-gauge-high stat-icon"></i>
                                <div className="stat-content">
                                    <span className="stat-label">Salida</span>
                                    <span className="stat-value">P{event.pole_pos}</span>
                                </div>
                            </div>
                            <div className="stat-box sb-cond">
                                <i className="fa-solid fa-cloud-sun stat-icon"></i>
                                <div className="stat-content">
                                    <span className="stat-label">Condición</span>
                                    <span className="stat-value">{event.condition}</span>
                                </div>
                            </div>
                            <div className="stat-box points-box sb-pts">
                                <i className="fa-solid fa-star stat-icon"></i>
                                <div className="stat-content">
                                    <span className="stat-label">Puntos</span>
                                    <span className="stat-value">{event.points_gained}</span>
                                </div>
                            </div>
                            {
                                event.replaces && (
                                    <div className="stat-box sb-sust" style={{ gridColumn: 'span 2' }}>
                                        <i className="fa-solid fa-gauge-high stat-icon"></i>
                                        <div className="stat-content">
                                            <span className="stat-label">Sustituye a</span>
                                            <span className="stat-value">{event.replaces}</span>
                                        </div>
                                    </div>
                                )
                            }
                        </div>
                    </div>
                ))}
            </div>
        );
    };

    const generateFastestLapHTML = (history) => {
        const validLaps = history.filter(event =>
            event.fastest_lap && event.fastest_lap !== 'N/A' && event.fastest_lap.trim() !== '-'
        );

        if (validLaps.length === 0) return <div className="event-detail-empty">No hay tiempos de vuelta rápida registrados.</div>;

        validLaps.sort((a, b) => a.fastest_lap.localeCompare(b.fastest_lap));

        return (
            <div className="events-grid">
                {validLaps.map((event, index) => {
                    const isBestOverall = index === 0;
                    return (
                        <div key={index} className={`event-card ${isBestOverall ? 'best-lap-card' : ''}`}>
                            <div className="event-card-header">
                                <div className="event-race-info">
                                    <i className="fa-solid fa-flag-checkered event-icon"></i>
                                    <span className="race-name">{event.race}</span>
                                </div>
                                <span className="race-date">{event.date}</span>
                            </div>
                            {isBestOverall && (
                                <div className="best-lap-badge">
                                    <i className="fa-solid fa-crown"></i> MEJOR VUELTA
                                </div>
                            )}
                            <div className="lap-time-display">
                                <i className="fa-solid fa-stopwatch lap-icon"></i>
                                <span className={`lap-time ${isBestOverall ? 'lap-time-best' : ''}`}>
                                    {event.fastest_lap}
                                </span>
                            </div>

                            <div className="event-stats-grid">
                                <div className="stat-box sb-pos">
                                    <i className="fa-solid fa-trophy stat-icon"></i>
                                    <div className="stat-content">
                                        <span className="stat-label">Posición</span>
                                        <span className="stat-value">P{event.position}</span>
                                    </div>
                                </div>
                                <div className="stat-box sb-cond">
                                    <i className="fa-solid fa-cloud-sun stat-icon"></i>
                                    <div className="stat-content">
                                        <span className="stat-label">Condición</span>
                                        <span className="stat-value">{event.condition}</span>
                                    </div>
                                </div>


                            </div>
                        </div>
                    );
                })}
            </div>
        );
    };

    if (loading) return <div className="container" style={{ textAlign: 'center', color: '#94a3b8', paddingTop: '50px' }}><i className="fa-solid fa-spinner fa-spin"></i> Cargando perfil...</div>;
    if (error) return <div className="container"><div className="profile-card"><h1 style={{ color: '#ef4444' }}>{error}</h1></div></div>;

    const victories = driverHistory.filter(r => r.position === 1).length;
    const podiums = driverHistory.filter(r => r.position > 0 && r.position <= 3).length;
    const poles = driverHistory.filter(r => r.pole_pos === 1).length;
    const fastLaps = driverHistory.filter(r => r.fastest_lap && r.fastest_lap !== 'N/A' && r.fastest_lap.trim() !== '-').length;
    const sancionCount = driverHistory.filter(r => r.sancion == 1).length;
    const amonestacionCount = driverHistory.filter(r => r.amonestacion == 1).length;
    const dotd = driverStats.dotdTimes;

    const [nombre, ...resto] = (driverStats.name || '').split(' ');
    const apellidos = resto.join(' ') || nombre;

    const champStr = String(driverStats.championship || "0");
    let champCount = 0;
    let champDetails = [];
    if (champStr.includes(':')) {
        champDetails = champStr.split('|').map(item => {
            const [year, div] = item.split(':');
            return { year, div };
        });
        champCount = champDetails.length;
    } else {
        champCount = parseInt(champStr) || 0;
    }

    // Los karts utilizados salen de los sorteos en directo, agrupados por jornada.

    const handleRefresh = async () => {
        const { clearCache } = await import('../services/data');
        clearCache();
        try {
            const [leaderboard, results, sorteosRes] = await Promise.all([
                getLeaderboardData(),
                getDriverResults(),
                getPilotSorteosFromBackend(driverName, season),
            ]);
            const sorteos = sorteosRes.success && Array.isArray(sorteosRes.data) ? sorteosRes.data : [];

            const searchNameNorm = normalizeName(driverName);
            const pilotEntries = leaderboard.filter(d => normalizeName(d.name) === searchNameNorm && d.season === season);
            const history = results.filter(r => normalizeName(r.name) === searchNameNorm && r.season === season);

            if (pilotEntries.length === 0) {
                setError("Piloto no encontrado.");
            } else {
                const totalStats = pilotEntries.reduce((acc, curr) => ({
                    ...curr,
                    points: acc.points + (curr.points || 0),
                    wins: acc.wins + (curr.wins || 0),
                    podiums: acc.podiums + (curr.podiums || 0),
                    poles: acc.poles + (curr.poles || 0),
                    sanciones: acc.sanciones + (curr.sanciones || 0),
                    amonestaciones: acc.amonestaciones + (curr.amonestaciones || 0),
                    division: acc.division || curr.division,
                    team: acc.team || curr.team,
                    photo: acc.photo || curr.photo
                }), { points: 0, wins: 0, podiums: 0, poles: 0, sanciones: 0, amonestaciones: 0 });

                setDriverStats(totalStats);
                setClasif(calcularClasificacion(leaderboard, totalStats, season, driverName));
                setDriverHistory(history);
                setSorteoKartHistory(sorteos);
            }
        } catch (err) {
            console.error(err);
            setError("Error de conexión.");
        }
    };

    return (
        <PullToRefresh onRefresh={handleRefresh} pullingContent={''}>
            <div className="container">
                {/* Hero Section */}
                <section className="pf-hero fade-in">
                    <img className="pf-hero-photo" src={driverStats.photo} alt={driverStats.name} />
                    <div className="pf-hero-shade" aria-hidden="true"></div>
                    <div className="pf-division-pill">
                        <span className="pf-tri" aria-hidden="true"><span></span><span></span><span></span></span>
                        {driverStats.division == 0 ? 'PILOTO RESERVA' : `${driverStats.division}ª DIVISIÓN`}
                    </div>
                    <div className="pf-hero-text">
                        {resto.length > 0 && <span className="pf-first">{nombre}</span>}
                        <h1 className="pf-last">{apellidos}</h1>
                        <div className="pf-team">
                            {driverStats.teamLogo && (
                                <img
                                    src={driverStats.teamLogo}
                                    alt=""
                                    className="pf-team-logo"
                                    onError={(e) => { e.target.style.display = 'none'; }}
                                />
                            )}
                            {driverStats.team}
                            {driverStats.investigating === 1 && (
                                <i
                                    className="fa-solid fa-triangle-exclamation investigation-icon profile"
                                    title="Bajo investigación"
                                ></i>
                            )}
                        </div>
                    </div>
                </section>

                {/* Puntos / posición */}
                <section className={`pf-kpis ${clasif && !clasif.esLider ? 'pf-kpis-3' : 'pf-kpis-2'}`}>
                    <div className="pf-kpi">
                        <span className="pf-kpi-label">PUNTOS</span>
                        <span className="pf-kpi-value pf-yellow"><CountUp end={driverStats.points} /></span>
                    </div>
                    {clasif && (
                        <div className="pf-kpi">
                            <span className="pf-kpi-label">POSICIÓN</span>
                            <span className="pf-kpi-value">{clasif.posicion}º</span>
                        </div>
                    )}
                    {clasif && !clasif.esLider && (
                        <div className="pf-kpi">
                            <span className="pf-kpi-label">AL LÍDER</span>
                            <span className="pf-kpi-value pf-dim">{`−${Math.abs(clasif.alLider)}`}</span>
                        </div>
                    )}
                </section>

                {/* Campeonatos + piloto del día */}
                <section className="pf-mini-grid fade-in" style={{ animationDelay: '0.05s' }}>
                    <div className="pf-mini">
                        <i className="fa-solid fa-trophy pf-ic-yellow"></i>
                        <span className="pf-mini-label">Campeonatos ganados</span>
                        <span className="pf-mini-value">{champCount}</span>
                    </div>
                    <div className="pf-mini">
                        <i className="fa-solid fa-thumbs-up"></i>
                        <span className="pf-mini-label">Piloto del día</span>
                        <span className="pf-mini-value">{dotd}</span>
                    </div>
                </section>
                {champDetails.length > 0 && (
                    <div className="pf-champ-chips">
                        {champDetails.map((detail, idx) => (
                            <span key={idx} className="pf-champ-chip">{detail.year} ({detail.div}ª División)</span>
                        ))}
                    </div>
                )}

                {/* Estadísticas de la temporada */}
                <section className="pf-block fade-in" style={{ animationDelay: '0.1s' }}>
                    <h2 className="pf-block-title">ESTADÍSTICAS DE LA TEMPORADA</h2>
                    <div className="pf-stats">
                        <div className="pf-stat toggle-modal" style={{ cursor: 'pointer' }} onClick={() => openModal('victories')}>
                            <span className="pf-stat-label"><span className="pf-dot" style={{ background: 'var(--ck-yellow)' }}></span>VICTORIAS</span>
                            <span className="pf-stat-value">{victories}</span>
                        </div>
                        <div className="pf-stat toggle-modal" style={{ cursor: 'pointer' }} onClick={() => openModal('podiums')}>
                            <span className="pf-stat-label"><span className="pf-dot" style={{ background: 'var(--ck-medal-silver)' }}></span>PODIOS</span>
                            <span className="pf-stat-value">{podiums}</span>
                        </div>
                        <div className="pf-stat toggle-modal" style={{ cursor: 'pointer' }} onClick={() => openModal('poles')}>
                            <span className="pf-stat-label"><span className="pf-dot" style={{ background: '#a78bfa' }}></span>POLES</span>
                            <span className="pf-stat-value">{poles}</span>
                        </div>
                        <div className="pf-stat toggle-modal" style={{ cursor: 'pointer' }} onClick={() => openModal('fastLaps')}>
                            <span className="pf-stat-label"><span className="pf-dot" style={{ background: '#fb923c' }}></span>V. RÁPIDAS</span>
                            <span className="pf-stat-value">{fastLaps}</span>
                        </div>
                        <div className="pf-stat">
                            <span className="pf-stat-label"><span className="pf-dot" style={{ background: '#f87171' }}></span>SANCIONES</span>
                            <span className="pf-stat-value">{sancionCount}</span>
                        </div>
                        <div className="pf-stat">
                            <span className="pf-stat-label"><span className="pf-dot" style={{ background: '#facc15' }}></span>AVISOS</span>
                            <span className="pf-stat-value">{amonestacionCount}</span>
                        </div>
                    </div>
                </section>

                {sorteoKartHistory.length > 0 && (
                    <section className="pf-block fade-in" style={{ animationDelay: '0.15s' }}>
                        <div className="kart-history-head">
                            <h2 className="pf-block-title">KARTS UTILIZADOS</h2>
                            <span className="kart-history-hint">Por jornada</span>
                        </div>
                        <div className="kart-history-list">
                            {sorteoKartHistory.map(sorteo => (
                                <div className="kart-date-card" key={sorteo.sorteo_id}>
                                    <div className="kart-date-head">
                                        <span className="kart-date-title">
                                            <i className="fa-regular fa-calendar"></i>
                                            {formatSorteoDate(sorteo.created_at)}
                                        </span>
                                        <span className="kart-date-count">
                                            {sorteo.carreras.length} {sorteo.carreras.length === 1 ? 'carrera' : 'carreras'}
                                        </span>
                                    </div>
                                    <div className="kart-history-grid">
                                        {sorteo.carreras.map(carrera => (
                                            <span
                                                className="kart-chip"
                                                key={`${sorteo.sorteo_id}-${carrera.numero}`}
                                                title={`Carrera ${carrera.numero}`}
                                            >
                                                <span className="kart-chip-race">C{carrera.numero}</span>
                                                <span className="kart-chip-number">{carrera.kart}</span>
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>
                )}

                {modalOpen && (
                    <div className="modal" style={{ display: 'flex' }} onClick={(e) => { if (e.target.className === 'modal') setModalOpen(false); }}>
                        <div className="modal-content">
                            <div className="modal-tricolor" aria-hidden="true"></div>
                            <button type="button" className="close-button" aria-label="Cerrar" onClick={() => setModalOpen(false)}><i className="fa-solid fa-xmark"></i></button>
                            <h3 id="modal-title">{modalTitle}</h3>
                            <div id="modal-body-content">
                                {modalContent}
                            </div>
                        </div>
                    </div>
                )}

                <style>{`
                    .container {
                        max-width: 900px;
                        margin: 0 auto;
                        padding: 20px;
                    }

                    /* Animations */
                    .fade-in {
                        opacity: 0;
                        animation: fadeIn 0.6s ease-out forwards;
                    }

                    @keyframes fadeIn {
                        from { opacity: 0; transform: translateY(20px); }
                        to { opacity: 1; transform: translateY(0); }
                    }

                    /* Portada */
                    .pf-hero {
                        position: relative;
                        height: 372px;
                        overflow: hidden;
                        background: linear-gradient(180deg, #1a2232 0%, #0b0f19 100%);
                        margin: -20px -20px 0;
                    }

                    .pf-hero-photo {
                        position: absolute;
                        inset: 0;
                        width: 100%;
                        height: 100%;
                        object-fit: cover;
                        object-position: center 15%;
                    }

                    .pf-hero-shade {
                        position: absolute;
                        left: 0;
                        right: 0;
                        bottom: 0;
                        height: 230px;
                        background: linear-gradient(180deg, rgba(5,7,13,0) 0%, rgba(5,7,13,.85) 55%, var(--bg-color) 100%);
                    }

                    .pf-division-pill {
                        position: absolute;
                        top: 16px;
                        left: 20px;
                        display: flex;
                        align-items: center;
                        gap: 8px;
                        padding: 6px 10px 6px 8px;
                        border-radius: 999px;
                        background: rgba(5,7,13,.55);
                        border: 1px solid rgba(255,255,255,.14);
                        font-size: 12px;
                        font-weight: 600;
                        letter-spacing: .4px;
                        color: #fff;
                    }

                    .pf-tri {
                        display: flex;
                        width: 12px;
                        height: 12px;
                        border-radius: 2px;
                        overflow: hidden;
                    }

                    .pf-tri span { flex: 1; }
                    .pf-tri span:nth-child(1) { background: var(--ck-white); }
                    .pf-tri span:nth-child(2) { background: var(--ck-blue); }
                    .pf-tri span:nth-child(3) { background: var(--ck-yellow); }

                    .pf-hero-text {
                        position: absolute;
                        left: 20px;
                        right: 20px;
                        bottom: 22px;
                        display: flex;
                        flex-direction: column;
                        gap: 6px;
                    }

                    .pf-first {
                        font-size: 22px;
                        line-height: 1;
                        color: rgba(255,255,255,.8);
                        font-weight: 500;
                    }

                    .pf-last {
                        margin: 0 !important;
                        font-size: 46px;
                        line-height: .95;
                        text-transform: uppercase;
                        font-weight: 800;
                        color: #fff !important;
                        text-align: left;
                        letter-spacing: -.5px;
                        background: none !important;
                        -webkit-background-clip: initial !important;
                        background-clip: initial !important;
                        -webkit-text-fill-color: #fff !important;
                        transform: none !important;
                        filter: none !important;
                        font-style: normal !important;
                    }

                    .pf-team {
                        display: flex;
                        align-items: center;
                        gap: 10px;
                        font-size: 14px;
                        color: rgba(255,255,255,.72);
                        margin-top: 4px;
                    }

                    .pf-team-logo {
                        width: 18px;
                        height: 18px;
                        object-fit: contain;
                        border-radius: 4px;
                    }

                    /* Puntos / posición */
                    .pf-kpis {
                        display: grid;
                        border-top: 1px solid var(--ck-white-10);
                        border-bottom: 1px solid var(--ck-white-10);
                        margin: 0 0 14px;
                    }

                    .pf-kpis-3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
                    .pf-kpis-2 { grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); }

                    .pf-kpi {
                        padding: 12px 0 12px 16px;
                        display: flex;
                        flex-direction: column;
                        gap: 2px;
                    }

                    .pf-kpi:first-child { padding-left: 0; }
                    .pf-kpi + .pf-kpi { border-left: 1px solid var(--ck-white-10); }

                    .pf-kpi-label {
                        font-size: 11px;
                        font-weight: 600;
                        letter-spacing: 1.2px;
                        color: rgba(255,255,255,.55);
                    }

                    .pf-kpi-value {
                        font-family: 'Russo One', sans-serif;
                        font-size: 32px;
                        line-height: 1;
                        color: #fff;
                    }

                    .pf-yellow { color: var(--ck-yellow); }
                    .pf-dim { color: rgba(255,255,255,.85); }

                    /* Campeonatos + piloto del día */
                    .pf-mini-grid {
                        display: grid;
                        grid-template-columns: repeat(2, minmax(0, 1fr));
                        gap: 8px;
                    }

                    .pf-mini {
                        display: flex;
                        align-items: center;
                        gap: 10px;
                        padding: 10px 12px;
                        border-radius: var(--ck-radius-card);
                        background: var(--ck-card-bg);
                        border: 1px solid var(--ck-white-07);
                    }

                    .pf-mini i {
                        font-size: 16px;
                        flex-shrink: 0;
                        color: #fff;
                    }

                    .pf-ic-yellow { color: var(--ck-yellow) !important; }

                    .pf-mini-label {
                        flex: 1;
                        font-size: 11px;
                        line-height: 1.25;
                        color: rgba(255,255,255,.7);
                    }

                    .pf-mini-value {
                        font-family: 'Russo One', sans-serif;
                        font-size: 22px;
                        line-height: 1;
                        color: #fff;
                    }

                    .pf-champ-chip {
                        font-size: 11px;
                        padding: 3px 8px;
                        border-radius: 999px;
                        border: 1px solid var(--ck-yellow);
                        color: var(--ck-yellow);
                        display: inline-block;
                        margin: 8px 6px 0 0;
                    }

                    /* Bloques */
                    .pf-block { margin-top: 18px; }

                    .pf-block-title {
                        margin: 0 0 12px;
                        font-size: 12px;
                        font-weight: 600;
                        letter-spacing: 1.6px;
                        color: rgba(255,255,255,.55);
                        text-align: left;
                        font-style: normal;
                        text-shadow: none;
                        text-transform: none;
                    }

                    .pf-stats {
                        display: grid;
                        grid-template-columns: repeat(3, minmax(0, 1fr));
                        gap: 8px;
                    }

                    .pf-stat {
                        padding: 11px 12px;
                        border-radius: var(--ck-radius-card);
                        background: var(--ck-card-bg);
                        border: 1px solid var(--ck-white-07);
                        display: flex;
                        flex-direction: column;
                        gap: 6px;
                    }

                    .pf-stat.toggle-modal:active { transform: scale(.98); }

                    .pf-stat-label {
                        display: flex;
                        align-items: center;
                        gap: 6px;
                        font-size: 10.5px;
                        font-weight: 600;
                        letter-spacing: .8px;
                        color: rgba(255,255,255,.6);
                    }

                    .pf-dot {
                        width: 6px;
                        height: 6px;
                        border-radius: 50%;
                        flex-shrink: 0;
                    }

                    .pf-stat-value {
                        font-family: 'Russo One', sans-serif;
                        font-size: 28px;
                        line-height: 1;
                        color: #fff;
                    }

                    @media (min-width: 700px) {
                        .pf-hero {
                            margin: 0 0 0;
                            border-radius: 24px;
                        }
                    }

                    /* Historial de karts */
                    .kart-history-section {
                        margin-top: 18px;
                        background: var(--ck-card-bg);
                        border-radius: var(--ck-radius-card);
                        padding: 16px 20px 20px;
                        border: 1px solid var(--ck-white-07);
                    }

                    .kart-history-head {
                        display: flex;
                        align-items: center;
                        justify-content: space-between;
                        gap: 12px;
                        margin-bottom: 12px;
                    }

                    .kart-history-head .pf-block-title {
                        margin-bottom: 0;
                    }

                    .kart-history-hint {
                        font-size: 0.64rem;
                        font-weight: 800;
                        letter-spacing: 1.2px;
                        text-transform: uppercase;
                        color: #64748b;
                    }

                    .kart-history-list {
                        display: grid;
                        grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
                        gap: 10px;
                    }

                    .kart-date-card {
                        padding: 10px 12px;
                        border-radius: var(--ck-radius-card);
                        background: var(--ck-card-bg);
                        border: 1px solid var(--ck-white-07);
                    }

                    .kart-date-head {
                        display: flex;
                        align-items: center;
                        justify-content: space-between;
                        gap: 10px;
                        margin-bottom: 8px;
                    }

                    .kart-date-title {
                        display: inline-flex;
                        align-items: center;
                        gap: 8px;
                        font-size: 0.82rem;
                        font-weight: 700;
                        color: #cbd5e1;
                        text-transform: capitalize;
                    }

                    .kart-date-title i {
                        color: #4f8dff;
                    }

                    .kart-date-count {
                        font-size: 0.62rem;
                        font-weight: 800;
                        letter-spacing: 1px;
                        text-transform: uppercase;
                        color: #64748b;
                        white-space: nowrap;
                    }

                    .kart-history-grid {
                        display: flex;
                        flex-wrap: wrap;
                        gap: 6px;
                    }

                    .kart-chip {
                        display: inline-flex;
                        align-items: center;
                        gap: 6px;
                        font-family: 'Russo One', sans-serif;
                        font-size: 0.92rem;
                        color: var(--ck-white);
                        background: var(--ck-card-bg);
                        border: 1px solid var(--ck-white-07);
                        padding: 4px 10px 4px 8px;
                        border-radius: 8px;
                        min-width: 0;
                        text-align: center;
                    }

                    .kart-chip-race {
                        font-family: 'Montserrat', sans-serif;
                        font-size: 0.58rem;
                        font-weight: 800;
                        letter-spacing: 0.6px;
                        color: var(--ck-blue);
                    }

                    .kart-chip-number {
                        line-height: 1;
                        color: #fff;
                    }

                    /* Modal Styles (rediseño 2027) */
                    .modal {
                        position: fixed;
                        z-index: 1000;
                        inset: 0;
                        overflow: hidden;
                        background-color: rgba(0, 0, 0, 0.8);
                        backdrop-filter: blur(6px);
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        padding: 15px;
                        overscroll-behavior: contain;
                    }

                    .modal-content {
                        background: #05070d;
                        padding: 22px 18px 18px;
                        border: 1px solid var(--ck-white-10);
                        border-radius: 16px;
                        width: 100%;
                        max-width: 560px;
                        max-height: 85vh;
                        overflow-y: auto;
                        -webkit-overflow-scrolling: touch;
                        overscroll-behavior-y: contain;
                        box-shadow: 0 25px 60px rgba(0, 0, 0, 0.6);
                        position: relative;
                        animation: modalSlideIn 0.25s ease-out;
                    }

                    .modal-tricolor {
                        position: absolute;
                        top: 0;
                        left: 0;
                        right: 0;
                        height: 3px;
                        background: var(--ck-tricolor);
                    }

                    @keyframes modalSlideIn {
                        from { opacity: 0; transform: translateY(12px); }
                        to { opacity: 1; transform: translateY(0); }
                    }

                    .close-button {
                        all: unset;
                        position: absolute;
                        top: 14px;
                        right: 14px;
                        width: 34px;
                        height: 34px;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        border-radius: 50%;
                        border: 1px solid var(--ck-white-10);
                        background: var(--ck-card-bg);
                        color: rgba(255, 255, 255, 0.8);
                        font-size: 15px;
                        cursor: pointer;
                        z-index: 10;
                    }

                    .close-button:active { transform: scale(0.95); }

                    #modal-title {
                        margin: 0 0 16px;
                        padding-right: 44px;
                        font-family: 'Russo One', sans-serif;
                        font-size: 1.25rem;
                        color: #fff;
                        text-transform: uppercase;
                        letter-spacing: 1px;
                    }

                    .events-grid {
                        display: grid;
                        gap: 10px;
                    }

                    .event-card {
                        position: relative;
                        overflow: hidden;
                        background: var(--ck-card-gradient);
                        border: 1px solid var(--ck-white-10);
                        border-radius: 16px;
                        padding: 14px;
                    }

                    .event-card::before {
                        content: '';
                        position: absolute;
                        top: 0;
                        left: 0;
                        width: 55%;
                        height: 2px;
                        background: linear-gradient(90deg, var(--ck-white-45), transparent);
                    }

                    .best-lap-card { border-color: rgba(167, 139, 250, 0.6); box-shadow: 0 0 18px rgba(167, 139, 250, 0.18); }
                    .best-lap-card::before { background: linear-gradient(90deg, #a78bfa, transparent); }

                    .best-lap-badge {
                        display: inline-flex;
                        align-items: center;
                        gap: 6px;
                        margin: 0 0 10px;
                        padding: 3px 10px;
                        border-radius: 999px;
                        border: 1px solid #a78bfa;
                        color: #a78bfa;
                        font-size: 10.5px;
                        font-weight: 600;
                        letter-spacing: 0.8px;
                    }

                    .event-card-header {
                        display: flex;
                        justify-content: space-between;
                        align-items: center;
                        gap: 10px;
                        margin-bottom: 12px;
                    }

                    .event-race-info {
                        display: flex;
                        align-items: center;
                        gap: 8px;
                        flex: 1;
                        min-width: 0;
                    }

                    .event-icon { color: rgba(255, 255, 255, 0.55); font-size: 13px; }

                    .race-name {
                        display: inline-flex;
                        align-items: center;
                        gap: 6px;
                        font-weight: 700;
                        font-size: 15px;
                        color: #fff;
                    }

                    .race-date {
                        flex-shrink: 0;
                        padding: 3px 9px;
                        border-radius: 999px;
                        border: 1px solid var(--ck-white-10);
                        background: rgba(5, 7, 13, 0.55);
                        color: rgba(255, 255, 255, 0.7);
                        font-size: 11px;
                        font-weight: 600;
                        white-space: nowrap;
                    }

                    .ev-flag { display: inline-block; width: 8px; height: 8px; border-radius: 2px; }
                    .ev-flag-inv { background: #fb923c; border-radius: 50%; }
                    .ev-flag-red { background: #f87171; }
                    .ev-flag-yellow { background: #facc15; }

                    .lap-time-display {
                        display: flex;
                        align-items: center;
                        gap: 10px;
                        padding: 12px 14px;
                        margin-bottom: 10px;
                        border-radius: var(--ck-radius-card);
                        background: var(--ck-card-bg);
                        border: 1px solid var(--ck-white-07);
                    }

                    .lap-icon { color: #fb923c; font-size: 16px; }

                    .lap-time {
                        font-family: 'Russo One', sans-serif;
                        font-size: 26px;
                        line-height: 1;
                        color: #fff;
                    }

                    .lap-time-best { color: #a78bfa; }
                    .best-lap-card .lap-icon { color: #a78bfa; }

                    .event-stats-grid {
                        display: grid;
                        grid-template-columns: repeat(2, minmax(0, 1fr));
                        gap: 8px;
                    }

                    .stat-box {
                        display: flex;
                        align-items: center;
                        gap: 10px;
                        padding: 10px 12px;
                        border-radius: var(--ck-radius-card);
                        background: var(--ck-card-bg);
                        border: 1px solid var(--ck-white-07);
                    }

                    .stat-icon {
                        width: 16px;
                        text-align: center;
                        font-size: 13px;
                        color: rgba(255, 255, 255, 0.55);
                        flex-shrink: 0;
                    }

                    .sb-pos .stat-icon { color: var(--ck-yellow); }
                    .sb-salida .stat-icon { color: #a78bfa; }
                    .sb-cond .stat-icon { color: var(--ck-blue); }
                    .sb-pts .stat-icon { color: var(--ck-yellow); }
                    .sb-sust .stat-icon { color: rgba(255, 255, 255, 0.7); }

                    .stat-content {
                        display: flex;
                        flex-direction: column;
                        gap: 4px;
                        flex: 1;
                        min-width: 0;
                    }

                    .stat-label {
                        font-size: 10.5px;
                        font-weight: 600;
                        letter-spacing: 0.8px;
                        text-transform: uppercase;
                        color: rgba(255, 255, 255, 0.6);
                    }

                    .stat-value {
                        font-family: 'Russo One', sans-serif;
                        font-size: 18px;
                        line-height: 1;
                        color: #fff;
                        overflow: hidden;
                        text-overflow: ellipsis;
                        white-space: nowrap;
                    }

                    .sb-pts .stat-value { color: var(--ck-yellow); }

                    .event-detail-empty {
                        text-align: center;
                        padding: 32px 16px;
                        color: rgba(255, 255, 255, 0.55);
                        font-size: 14px;
                        border: 1px dashed var(--ck-white-10);
                        border-radius: var(--ck-radius-card);
                    }

                    @media (max-width: 600px) {
                        .modal { padding: 60px 12px 12px; }
                        .modal-content { max-height: calc(100vh - 80px); }
                        .race-name { font-size: 14px; }
                    }
                `}</style>
            </div>
        </PullToRefresh>
    );
};

export default Profile;
