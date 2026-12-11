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

const Profile = () => {
    const [searchParams] = useSearchParams();
    const driverName = searchParams.get('driver');
    const season = searchParams.get('season') || '2026';

    const [driverStats, setDriverStats] = useState(null);
    const [driverHistory, setDriverHistory] = useState([]);
    const [sorteoKartHistory, setSorteoKartHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Modal State
    const [modalOpen, setModalOpen] = useState(false);
    const [modalTitle, setModalTitle] = useState('');
    const [modalContent, setModalContent] = useState(null);

    const normalizeName = (name) => name ? name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim() : "";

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
                                    {event.investigating == 1 && <small title="Bajo Investigación"> ⚠️</small>}
                                    {event.sancion == 1 && <small title="Sanción"> 🟥</small>}
                                    {event.amonestacion == 1 && <small title="Amonestación"> 🟨</small>}
                                </span>
                            </div>
                            <span className="race-date">{event.date}</span>
                        </div>
                        <div className="event-stats-grid">
                            <div className="stat-box">
                                <i className="fa-solid fa-trophy stat-icon"></i>
                                <div className="stat-content">
                                    <span className="stat-label">Posición</span>
                                    <span className="stat-value">P{event.position}</span>
                                </div>
                            </div>
                            <div className="stat-box">
                                <i className="fa-solid fa-gauge-high stat-icon"></i>
                                <div className="stat-content">
                                    <span className="stat-label">Salida</span>
                                    <span className="stat-value">P{event.pole_pos}</span>
                                </div>
                            </div>
                            <div className="stat-box">
                                <i className="fa-solid fa-cloud-sun stat-icon"></i>
                                <div className="stat-content">
                                    <span className="stat-label">Condición</span>
                                    <span className="stat-value">{event.condition}</span>
                                </div>
                            </div>
                            <div className="stat-box points-box">
                                <i className="fa-solid fa-star stat-icon"></i>
                                <div className="stat-content">
                                    <span className="stat-label">Puntos</span>
                                    <span className="stat-value">{event.points_gained}</span>
                                </div>
                            </div>
                            {
                                event.replaces && (
                                    <div className="stat-box" style={{ gridColumn: 'span 2' }}>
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
                                    <i className="fa-solid fa-crown"></i> MEJOR HISTÓRICA
                                </div>
                            )}
                            <br />
                            <div className="lap-time-display">
                                <i className="fa-solid fa-stopwatch lap-icon"></i>
                                <span className="lap-time" style={{ color: isBestOverall ? '#a855f7' : '#10b981' }}>
                                    {event.fastest_lap}
                                </span>
                            </div>

                            <div className="event-stats-grid">
                                <div className="stat-box">
                                    <i className="fa-solid fa-trophy stat-icon"></i>
                                    <div className="stat-content">
                                        <span className="stat-label">Posición</span>
                                        <span className="stat-value">P{event.position}</span>
                                    </div>
                                </div>
                                <div className="stat-box">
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
                <div className="driver-hero fade-in">
                    <div className="hero-bg" style={{ backgroundImage: `url(${driverStats.photo})` }}></div>
                    <div className="hero-content">
                        <img src={driverStats.photo} alt={driverStats.name} className="driver-photo-hero" />
                        <div className="driver-info-wrapper">
                            <h1 className="driver-name-hero">{driverStats.name}</h1>
                            <div className="team-name-badge">{driverStats.team}</div>
                            <div className="division-badge">
                                {driverStats.division == 0 ? 'Piloto Reserva' : driverStats.division + 'ª DIVISIÓN'}
                            </div>
                        </div>
                    </div>
                    <div className="total-points-hero">
                        <span className="points-val">
                            <CountUp end={driverStats.points} />
                        </span>
                        <span className="points-label">PUNTOS</span>
                        {driverStats.investigating === 1 && (
                            <i
                                className="fa-solid fa-triangle-exclamation investigation-icon profile"
                                title="Bajo investigación"
                            ></i>
                        )}
                    </div>
                </div>

                {/* Statistics Section */}
                <div className="stats-section fade-in" style={{ animationDelay: '0.05s' }}>
                    <h2 className="section-title">ESTADÍSTICAS</h2>

                    {/* Championships Section (Most Important) */}
                    {(() => {
                        const champStr = String(driverStats.championship || "0");
                        let champCount = 0;
                        let champDetails = [];

                        if (champStr.includes(':')) {
                            // Detailed format: "2024:1|2023:2"
                            champDetails = champStr.split('|').map(item => {
                                const [year, div] = item.split(':');
                                return { year, div };
                            });
                            champCount = champDetails.length;
                        } else {
                            // Simple count format
                            champCount = parseInt(champStr) || 0;
                        }

                        return (
                            <div className={`championship-section ${champCount > 0 ? 'gold-tier' : 'gray-tier'}`}
                                style={{ flexDirection: 'column', textAlign: 'center', gap: '5px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                                    <div className="champ-icon-wrapper">
                                        <i className="fa-solid fa-trophy champ-icon"></i>
                                    </div>
                                    <div className="champ-info">
                                        <span className="champ-count">{champCount}</span>
                                        <span className="champ-label">CAMPEONATOS GANADOS</span>
                                    </div>
                                </div>
                                {champDetails.length > 0 && (
                                    <div className="champ-details-list" style={{ marginTop: '10px', display: 'flex', gap: '10px', flexWrap: 'wrap', justifyContent: 'center' }}>
                                        {champDetails.map((detail, idx) => (
                                            <span key={idx} className="champ-badge" style={{
                                                background: 'rgba(255,255,255,0.2)',
                                                padding: '4px 8px',
                                                borderRadius: '4px',
                                                fontSize: '0.8rem',
                                                fontWeight: 'bold',
                                                color: '#fff'
                                            }}>
                                                {detail.year} ({detail.div}ª División)
                                            </span>
                                        ))}
                                    </div>
                                )}
                            </div>
                        );
                    })()}

                    {/* Stats Row */}
                    <div className="stats-row">
                        <div className="stat-card gold toggle-modal" onClick={() => openModal('victories')}>
                            <div className="stat-icon-wrapper"><i className="fa-solid fa-trophy"></i></div>
                            <div className="stat-info">
                                <span className="stat-number">{victories}</span>
                                <span className="stat-title">Victorias</span>
                            </div>
                        </div>
                        <div className="stat-card silver toggle-modal" onClick={() => openModal('podiums')}>
                            <div className="stat-icon-wrapper"><i className="fa-solid fa-medal"></i></div>
                            <div className="stat-info">
                                <span className="stat-number">{podiums}</span>
                                <span className="stat-title">Podios</span>
                            </div>
                        </div>
                        <div className="stat-card purple toggle-modal" onClick={() => openModal('poles')}>
                            <div className="stat-icon-wrapper"><i className="fa-solid fa-stopwatch"></i></div>
                            <div className="stat-info">
                                <span className="stat-number">{poles}</span>
                                <span className="stat-title">Poles</span>
                            </div>
                        </div>
                        <div className="stat-card orange toggle-modal" onClick={() => openModal('fastLaps')}>
                            <div className="stat-icon-wrapper"><i className="fa-solid fa-bolt"></i></div>
                            <div className="stat-info">
                                <span className="stat-number">{fastLaps}</span>
                                <span className="stat-title">Vueltas rápidas</span>
                            </div>
                        </div>
                    </div>

                    <div className="disciplinary-row">
                        <div className="stat-card penalty-card red">
                            <div className="stat-icon-wrapper"><i className="fa-solid fa-triangle-exclamation"></i></div>
                            <div className="stat-info">
                                <span className="stat-number">{sancionCount}</span>
                                <span className="stat-title">Sanciones</span>
                            </div>
                        </div>
                        <div className="stat-card penalty-card yellow">
                            <div className="stat-icon-wrapper"><i className="fa-solid fa-circle-exclamation"></i></div>
                            <div className="stat-info">
                                <span className="stat-number">{amonestacionCount}</span>
                                <span className="stat-title">Amonestaciones</span>
                            </div>
                        </div>
                    </div>

                    <div className="stat-card dotd">
                        <div className="stat-icon-wrapper"><i className="fa-solid fa-thumbs-up"></i></div>
                        <div className="stat-info">
                            <span className="stat-number">{dotd}</span>
                            <span className="stat-title">Veces elegido como piloto del día</span>
                        </div>
                    </div>

                    {sorteoKartHistory.length > 0 && (
                        <div className="kart-history-section">
                            <div className="kart-history-head">
                                <span className='stat-title'>Karts utilizados</span>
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
                        </div>
                    )}
                </div>

                {modalOpen && (
                    <div className="modal" style={{ display: 'flex' }} onClick={(e) => { if (e.target.className === 'modal') setModalOpen(false); }}>
                        <div className="modal-content">
                            <span className="close-button" onClick={() => setModalOpen(false)}>&times;</span>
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

                    .section-title {
                        margin-top: 5px;
                        font-family: 'Russo One', sans-serif;
                        font-size: 0.75rem;
                        color: #64748b;
                        text-transform: uppercase;
                        letter-spacing: 1.5px;
                        margin-bottom: 10px;
                        display: flex;
                        align-items: center;
                    }

                    .section-title::after {
                        content: '';
                        flex-grow: 1;
                        height: 2px;
                        background: var(--ck-gradient-brand);
                        opacity: 0.6;
                    }

                    .stats-section {
                        background: rgba(14,21,36, 0.4);
                        border: 1px solid rgba(255, 255, 255, 0.05);
                        border-radius: 20px;
                        padding: 14px;
                        margin-bottom: 20px;
                    }

                    /* Hero Section */
                    .driver-hero {
                        background: linear-gradient(135deg, rgba(14,21,36, 0.8) 0%, rgba(5,7,13, 0.9) 100%);
                        border-radius: 24px;
                        padding: 30px 20px;
                        text-align: center;
                        position: relative;
                        border: 1px solid rgba(255, 255, 255, 0.1);
                        box-shadow: 0 20px 40px rgba(0, 0, 0, 0.4);
                        margin-bottom: 10px;
                        overflow: hidden;
                    }

                    .hero-bg {
                        position: absolute;
                        top: 0; left: 0; width: 100%; height: 100%;
                        background-size: cover;
                        background-position: center 20%;
                        filter: blur(10px) brightness(0.25);
                        transform: scale(1.1);
                        z-index: 0;
                    }

                    .driver-hero::before {
                        content: '';
                        position: absolute;
                        top: 0; left: 0; right: 0; height: 4px;
                        background: var(--ck-gradient-brand);
                        z-index: 2;
                    }

                    .driver-hero::after {
                        content: '';
                        position: absolute;
                        right: -20px;
                        top: 14px;
                        width: 140px;
                        height: 16px;
                        background-image: conic-gradient(from 90deg, rgba(226, 232, 240, 0.6) 0 25%, transparent 0 50%, rgba(226, 232, 240, 0.6) 0 75%, transparent 0);
                        background-size: 16px 16px;
                        transform: rotate(-35deg);
                        opacity: 0.25;
                        pointer-events: none;
                        z-index: 0;
                    }

                    .hero-content {
                        position: relative;
                        z-index: 1;
                        display: flex;
                        flex-direction: column;
                        align-items: center;
                    }

                    .driver-photo-hero {
                        width: 160px;
                        height: 160px;
                        border-radius: 20px;
                        border: 4px solid rgba(255, 255, 255, 0.2);
                        box-shadow: 0 10px 40px rgba(0, 0, 0, 0.5);
                        margin-bottom: 15px;
                        object-fit: cover;
                        object-position: top;
                    }

                    .driver-info-wrapper {
                        display: flex;
                        flex-direction: column;
                        align-items: center;
                    }

                    .driver-name-hero {
                        font-family: 'Russo One', sans-serif;
                        font-style: italic;
                        font-size: 2.2rem;
                        margin: 0;
                        background: linear-gradient(180deg, #fff, var(--accent-bright));
                        -webkit-background-clip: text;
                        -webkit-text-fill-color: transparent;
                        text-transform: uppercase;
                        letter-spacing: 1px;
                        line-height: 1.1;
                        transform: skewX(var(--ck-skew));
                    }

                    .team-name-badge {
                        color: #94a3b8;
                        font-size: 1.1rem;
                        margin-top: 6px;
                        font-weight: 600;
                    }

                    .division-badge {
                        display: inline-block;
                        background: rgba(11,92,220, 0.15);
                        color: var(--accent);
                        padding: 6px 16px;
                        border-radius: 20px;
                        font-weight: 700;
                        font-size: 0.9rem;
                        margin-top: 8px;
                        border: 1px solid rgba(11,92,220, 0.3);
                    }

                    .total-points-hero {
                        margin-top: 18px;
                        display: inline-flex;
                        flex-direction: column;
                        background: rgba(0, 0, 0, 0.5);
                        backdrop-filter: blur(5px);
                        position: relative;
                        z-index: 1;
                        padding: 10px 30px;
                        border-radius: 12px;
                        border: 1px solid rgba(255, 255, 255, 0.05);
                    }

                    .points-val {
                        font-family: 'Russo One', sans-serif;
                        font-size: 2.5rem;
                        color: #ffd400;
                        line-height: 1;
                    }

                    .points-label {
                        font-size: 0.8rem;
                        color: #94a3b8;
                        letter-spacing: 2px;
                        font-weight: 600;
                    }

                    /* Championship Section */
                    .championship-section {
                        border-radius: 12px;
                        padding: 10px;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        gap: 10px;
                        margin-bottom: 10px;
                        position: relative;
                        overflow: hidden;
                        transform-style: preserve-3d;
                        transition: all 0.3s ease;
                    }

                    .championship-section.gold-tier {
                        background: linear-gradient(135deg, #e0b800 0%, #b38f00 100%);
                        box-shadow: 0 10px 30px rgba(224,184,0, 0.4);
                        border: 2px solid rgba(255, 255, 255, 0.2);
                        animation: pulseGlow 3s infinite ease-in-out;
                    }

                    .championship-section.gray-tier {
                        background: rgba(14,21,36, 0.4);
                        border: 1px solid rgba(255, 255, 255, 0.05);
                    }

                    .championship-section.gray-tier .champ-icon {
                        color: #64748b;
                        filter: none;
                    }

                    .championship-section.gray-tier .champ-count {
                        color: #94a3b8;
                        text-shadow: none;
                    }

                    .championship-section.gray-tier .champ-label {
                        color: #64748b;
                    }

                    @keyframes pulseGlow {
                        0% { box-shadow: 0 10px 30px rgba(224,184,0, 0.4); }
                        50% { box-shadow: 0 10px 40px rgba(224,184,0, 0.7); }
                        100% { box-shadow: 0 10px 30px rgba(224,184,0, 0.4); }
                    }

                    .championship-section.gold-tier::before {
                        content: '';
                        position: absolute;
                        top: -50%;
                        left: -50%;
                        width: 200%;
                        height: 200%;
                        background: radial-gradient(circle, rgba(255, 255, 255, 0.2) 0%, transparent 60%);
                        animation: rotateShine 10s linear infinite;
                    }

                    @keyframes rotateShine {
                        from { transform: rotate(0deg); }
                        to { transform: rotate(360deg); }
                    }

                    .champ-icon-wrapper {
                        background: rgba(255, 255, 255, 0.2);
                        width: 38px;
                        height: 38px;
                        border-radius: 50%;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        backdrop-filter: blur(5px);
                        box-shadow: 0 5px 15px rgba(0,0,0,0.2);
                        z-index: 1;
                    }

                    .champ-icon {
                        font-size: 1.1rem;
                        color: #FFF;
                        filter: drop-shadow(0 2px 4px rgba(0,0,0,0.3));
                    }

                    .champ-info {
                        display: flex;
                        flex-direction: column;
                        z-index: 1;
                        text-align: left;
                    }

                    .champ-count {
                        font-family: 'Russo One', sans-serif;
                        font-size: 1.4rem;
                        color: white;
                        line-height: 1;
                        text-shadow: 0 2px 4px rgba(0,0,0,0.3);
                    }

                    .champ-label {
                        font-size: 0.65rem;
                        color: rgba(255, 255, 255, 0.9);
                        font-weight: 700;
                        letter-spacing: 0.5px;
                        text-transform: uppercase;
                    }


                    /* Stats Row */
                    .stats-row {
                        display: grid;
                        grid-template-columns: repeat(2, 1fr);
                        gap: 10px;
                    }

                    .stat-card {
                        background: #0e1524;
                        border-radius: 10px;
                        padding: 10px 12px;
                        display: flex;
                        align-items: center;
                        border: 1px solid rgba(255, 255, 255, 0.05);
                        transition: transform 0.2s, box-shadow 0.2s;
                        cursor: pointer;
                    }

                    .stat-card:active {
                        transform: translateY(-5px);
                        box-shadow: 0 10px 20px rgba(0, 0, 0, 0.3);
                    }

                    .stat-card.gold { background: linear-gradient(145deg, #0e1524, rgba(255,212,0, 0.1)); border-bottom: 3px solid #ffd400; }
                    .stat-card.silver { background: linear-gradient(145deg, #0e1524, rgba(148, 163, 184, 0.1)); border-bottom: 3px solid #94a3b8; }
                    .stat-card.purple { background: linear-gradient(145deg, #0e1524, rgba(168, 85, 247, 0.1)); border-bottom: 3px solid #a855f7; }
                    .stat-card.orange { background: linear-gradient(145deg, #0e1524, rgba(249, 115, 22, 0.1)); border-bottom: 3px solid #f97316; }
                    .stat-card.dotd { background: linear-gradient(145deg, #0e1524, rgba(11,92,220, 0.1)); border-bottom: 3px solid #0b5cdc; border-top: 0 }

                    .kart-history-section {
                        margin-top: 24px;
                        background: #0e1524;
                        border-radius: 10px;
                        padding: 16px 20px 20px;
                        border: 1px solid rgba(255, 255, 255, 0.05);
                        border-bottom: 3px solid var(--accent);
                    }

                    .kart-history-head {
                        display: flex;
                        align-items: center;
                        justify-content: space-between;
                        gap: 12px;
                        margin-bottom: 12px;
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
                        border-radius: 10px;
                        background: rgba(5, 7, 13, 0.45);
                        border: 1px solid rgba(255, 255, 255, 0.06);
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

                    .kart-history-section h3 {
                        font-family: 'Russo One', sans-serif;
                        color: var(--accent);
                        font-size: 1rem;
                        margin: 0 0 14px 0;
                        display: flex;
                        align-items: center;
                        gap: 8px;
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
                        color: var(--color-secondary-accent);
                        background: rgba(242, 196, 0, 0.08);
                        border: 1px solid rgba(242, 196, 0, 0.35);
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
                        color: #8ea0c0;
                    }

                    .kart-chip-number {
                        line-height: 1;
                    }

                    .stat-icon-wrapper {
                        width: 30px;
                        height: 30px;
                        border-radius: 8px;
                        background: rgba(255, 255, 255, 0.05);
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        font-size: 0.9rem;
                        margin-right: 10px;
                    }

                    .gold .stat-icon-wrapper { color: #ffd400; }
                    .silver .stat-icon-wrapper { color: #94a3b8; }
                    .purple .stat-icon-wrapper { color: #a855f7; }
                    .orange .stat-icon-wrapper { color: #f97316; }

                    .stat-info {
                        display: flex;
                        flex-direction: column;
                    }

                    .stat-number {
                        font-family: 'Russo One', sans-serif;
                        font-size: 1.2rem;
                        line-height: 1;
                    }

                    .stat-title {
                        font-size: 0.65rem;
                        color: #94a3b8;
                        text-transform: uppercase;
                        font-weight: 600;
                    }

                    /* Disciplinary Cards CSS Restored */
                    .disciplinary-row {
                        display: grid;
                        grid-template-columns: 1fr 1fr;
                        gap: 10px;
                        margin-top: 5px;
                        margin-bottom: 5px;
                    }

                    .penalty-card.red { background: linear-gradient(145deg, #0e1524, rgba(239, 68, 68, 0.1)); border-bottom: 3px solid #ef4444; }
                    .penalty-card.yellow { background: linear-gradient(145deg, #0e1524, rgba(234, 179, 8, 0.1)); border-bottom: 3px solid #eab308; }
                    .penalty-card.red .stat-icon-wrapper { color: #ef4444; }
                    .penalty-card.yellow .stat-icon-wrapper { color: #eab308; }

                    /* Modal Styles */
                    .modal {
                        position: fixed;
                        z-index: 1000;
                        left: 0;
                        top: 0;
                        width: 100%;
                        height: 100%;
                        overflow: hidden;
                        background-color: rgba(0,0,0,0.85);
                        backdrop-filter: blur(8px);
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        padding: 15px;
                        overscroll-behavior: contain;
                    }

                    .modal-content {
                        background: linear-gradient(135deg, #0e1524 0%, #05070d 100%);
                        padding: 2rem;
                        border: 1px solid rgba(255, 255, 255, 0.1);
                        border-radius: 24px;
                        width: 100%;
                        max-width: 650px;
                        max-height: 85vh;
                        overflow-y: auto;
                        -webkit-overflow-scrolling: touch;
                        overscroll-behavior-y: contain;
                        box-shadow: 0 25px 60px rgba(0, 0, 0, 0.6);
                        position: relative;
                        animation: modalSlideIn 0.3s ease-out;
                    }

                    @keyframes modalSlideIn {
                        from { opacity: 0; transform: scale(0.95) translateY(-20px); }
                        to { opacity: 1; transform: scale(1) translateY(0); }
                    }

                    .close-button {
                        color: #94a3b8;
                        position: absolute;
                        top: 1.5rem;
                        right: 1.5rem;
                        font-size: 2rem;
                        font-weight: bold;
                        cursor: pointer;
                        transition: all 0.2s;
                        width: 36px;
                        height: 36px;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        border-radius: 8px;
                        background: rgba(255, 255, 255, 0.03);
                        z-index: 10;
                    }

                    @media (hover: hover) {
                        .close-button:hover {
                            color: var(--accent);
                            background: rgba(11,92,220, 0.1);
                            transform: rotate(90deg);
                        }
                    }

                    #modal-title {
                        font-family: 'Russo One', sans-serif;
                        color: var(--accent);
                        margin-bottom: 1.5rem;
                        font-size: 1.6rem;
                        padding-right: 40px;
                        text-transform: uppercase;
                        letter-spacing: 1px;
                    }

                    /* Event Grid and Cards */
                    .events-grid {
                        display: grid;
                        gap: 1.25rem;
                    }

                    .event-card {
                        background: linear-gradient(135deg, rgba(14,21,36, 0.8), rgba(5,7,13, 0.9));
                        border-radius: 20px;
                        padding: 1.5rem;
                        border: 1px solid rgba(255, 255, 255, 0.1);
                        transition: all 0.3s ease;
                        position: relative;
                        overflow: hidden;
                    }

                    .event-card::before {
                        content: '';
                        position: absolute;
                        top: 0;
                        left: 0;
                        right: 0;
                        height: 3px;
                        background: linear-gradient(90deg, var(--accent), #a855f7);
                    }

                    @media (hover: hover) {
                        .event-card:hover {
                            transform: translateY(-4px);
                            box-shadow: 0 12px 24px rgba(0, 0, 0, 0.4);
                            border-color: rgba(11,92,220, 0.3);
                        }
                    }

                    .best-lap-card {
                        border-color: #a855f7;
                        background: linear-gradient(135deg, rgba(168, 85, 247, 0.15), rgba(5,7,13, 0.9));
                    }

                    .best-lap-card::before {
                        background: linear-gradient(90deg, #a855f7, #d946ef);
                    }

                    .best-lap-badge {
                        margin: 0 auto 0.5rem auto;
                        width: fit-content;
                        background: linear-gradient(135deg, #a855f7, #d946ef);
                        color: white;
                        padding: 4px 12px;
                        border-radius: 20px;
                        font-size: 0.7rem;
                        font-weight: 700;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        gap: 4px;
                        box-shadow: 0 2px 8px rgba(168, 85, 247, 0.4);
                    }

                    .event-card-header {
                        display: flex;
                        justify-content: space-between;
                        align-items: flex-start;
                        margin-bottom: 1.25rem;
                        gap: 10px;
                    }

                    .event-race-info {
                        display: flex;
                        align-items: center;
                        gap: 10px;
                        flex: 1;
                    }

                    .event-icon {
                        color: var(--accent);
                        font-size: 1.1rem;
                    }

                    .race-name {
                        font-weight: 700;
                        font-size: 1.05rem;
                        color: var(--text-main);
                    }

                    .race-date {
                        color: #94a3b8;
                        font-size: 0.85rem;
                        white-space: nowrap;
                    }

                    .lap-time-display {
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        gap: 12px;
                        padding: 1.25rem;
                        background: rgba(0, 0, 0, 0.3);
                        border-radius: 16px;
                        margin-bottom: 1rem;
                    }

                    .lap-icon {
                        font-size: 1.5rem;
                        color: var(--accent);
                    }

                    .lap-time {
                        font-family: 'Russo One', sans-serif;
                        font-size: 1.8rem;
                        font-weight: 700;
                    }

                    .event-stats-grid {
                        display: grid;
                        grid-template-columns: repeat(2, 1fr);
                        gap: 0.75rem;
                    }

                    .stat-box {
                        background: rgba(255, 255, 255, 0.04);
                        border-radius: 12px;
                        padding: 0.85rem;
                        display: flex;
                        align-items: center;
                        gap: 10px;
                        border: 1px solid rgba(255, 255, 255, 0.06);
                        transition: all 0.2s;
                    }

                    @media (hover: hover) {
                        .stat-box:hover {
                            background: rgba(255, 255, 255, 0.08);
                            border-color: rgba(255, 255, 255, 0.12);
                        }
                    }

                    .stat-box.points-box {
                        background: linear-gradient(135deg, rgba(11,92,220, 0.1), rgba(168, 85, 247, 0.1));
                        border-color: rgba(11,92,220, 0.3);
                    }

                    .stat-icon {
                        color: var(--accent);
                        font-size: 1.1rem;
                        width: 24px;
                        text-align: center;
                    }

                    .stat-content {
                        display: flex;
                        flex-direction: column;
                        gap: 2px;
                        flex: 1;
                    }

                    .stat-label {
                        font-size: 0.7rem;
                        color: #94a3b8;
                        text-transform: uppercase;
                        font-weight: 600;
                        letter-spacing: 0.5px;
                    }

                    .stat-value {
                        font-family: 'Russo One', sans-serif;
                        font-size: 1.1rem;
                        color: var(--text-main);
                        line-height: 1;
                    }

                    .event-detail-empty {
                        text-align: center;
                        padding: 3rem 2rem;
                        color: #64748b;
                        font-style: italic;
                        font-size: 1rem;
                    }

                    @media (max-width: 600px) {
                        .driver-name-hero { font-size: 1.6rem; }
                        .stat-card { padding: 15px; }
                        .modal { padding: 60px 15px 15px 15px; }
                        .modal-content { 
                            width: 100%; 
                            max-height: calc(100vh - 90px); 
                            padding: 1.5rem; 
                        }
                        #modal-title { font-size: 1.3rem; }
                        .event-card { padding: 1.25rem; }
                        .race-name { font-size: 0.95rem; }
                        .lap-time { font-size: 1.5rem; }
                    }
                `}</style>
            </div>
        </PullToRefresh>
    );
};

export default Profile;
