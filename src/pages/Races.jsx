import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import PullToRefresh from 'react-simple-pull-to-refresh';
import { getCalendarData } from '../services/data';

const DIVISIONS = [1, 2, 3];

const readCachedEvents = () => {
    try {
        const saved = localStorage.getItem('races_calendar_cache');
        return saved ? JSON.parse(saved) : [];
    } catch {
        return [];
    }
};

const normalizeDivision = (value) => {
    const parsed = Number(value);
    return DIVISIONS.includes(parsed) ? parsed : null;
};

const readSavedDivision = () => {
    try {
        return normalizeDivision(localStorage.getItem('selected_division_races'));
    } catch {
        return null;
    }
};

const Races = () => {
    const [events, setEvents] = useState(readCachedEvents);
    const [loading, setLoading] = useState(events.length === 0);
    const [selectedDivision, setSelectedDivision] = useState(readSavedDivision);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchData = async () => {
            try {
                // Background revalidation: always fetch fresh data after initial mount
                const data = await getCalendarData(true);
                setEvents(data);
                localStorage.setItem('races_calendar_cache', JSON.stringify(data));
                setLoading(false);
            } catch (error) {
                console.error(error);
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    // Si no hay división guardada (o no es válida), elegir la primera con eventos.
    useEffect(() => {
        if (selectedDivision !== null) return;
        const available = DIVISIONS.find(div => events.some(event => (
            parseInt(event.temporada, 10) === 2026 && parseInt(event.division, 10) === div
        )));
        const next = available ?? 1;
        setSelectedDivision(next);
        try {
            localStorage.setItem('selected_division_races', String(next));
        } catch {
            /* ignore */
        }
    }, [events, selectedDivision]);

    const handleDivisionChange = (division) => {
        setSelectedDivision(division);
        try {
            localStorage.setItem('selected_division_races', String(division));
        } catch {
            /* ignore */
        }
    };

    const handleEventClick = (event) => {
        navigate(`/race-detail?id=${event.id_circuito}&date=${encodeURIComponent(event.fecha)}&circuitName=${encodeURIComponent(event.nombre)}&division=${event.division}`);
    };

    const getDivisionClass = (division) => {
        switch (parseInt(division)) {
            case 1:
                return 'primera';
            case 2:
                return 'segunda';
            case 3:
                return 'tercera';
            default:
                return '';
        }
    };

    // Filter events by temporada 2026 and selected division
    const filteredEvents = events.filter(event => (
        parseInt(event.temporada, 10) === 2026
        && parseInt(event.division, 10) === selectedDivision
    ));

    if (loading) return <div className="container" style={{ textAlign: 'center', color: '#94a3b8', paddingTop: '50px' }}><i className="fa-solid fa-spinner fa-spin"></i> Cargando calendario...</div>;

    const handleRefresh = async () => {
        const { clearCache } = await import('../services/data');
        clearCache();
        try {
            // Force network request
            const data = await getCalendarData(true);
            setEvents(data);
            localStorage.setItem('races_calendar_cache', JSON.stringify(data));
        } catch (error) {
            console.error(error);
        }
    };

    return (
        <PullToRefresh onRefresh={handleRefresh} pullingContent={''}>
            <div className="container">
                <br />

                {/* Division filter tabs */}
                <div className="division-select-container">
                    <div className="division-tabs" role="tablist" aria-label="Filtrar por división">
                        {DIVISIONS.map(div => (
                            <button
                                key={div}
                                type="button"
                                role="tab"
                                aria-selected={selectedDivision === div}
                                className={`division-tab${selectedDivision === div ? ' active' : ''}`}
                                onClick={() => handleDivisionChange(div)}
                            >
                                {div}ª División
                            </button>
                        ))}
                    </div>
                    <div className="division-description">Consulta el calendario de la temporada 2026, confirma tu asistencia a la carrera y comprueba los resultados en este mismo sitio.</div>
                </div>

                <div id="calendar-list">
                    {filteredEvents.length === 0 ? (
                        <p className="empty-message" style={{ textAlign: 'center', color: '#94a3b8' }}>No hay eventos programados para esta división.</p>
                    ) : (
                        <ul className="event-list" key={`list-${selectedDivision}`}>
                            {filteredEvents.map((event) => (
                                <li
                                    key={`${event.id_circuito}-${event.fecha}-${event.division}`}
                                    className={`event-item ${event.activa == 0 ? 'disabled' : ''} ${event.terminada == 1 && event.activa == 1 ? 'finished' : ''} ${getDivisionClass(event.division)}`}
                                    onClick={() => (event.activa != 0 || window.location.hostname === 'localhost') && handleEventClick(event)}
                                    style={{
                                        cursor: (event.activa != 0 || window.location.hostname === 'localhost') ? 'pointer' : 'default',
                                        opacity: (event.activa != 0 || window.location.hostname === 'localhost') ? 1 : 0.6
                                    }}
                                >
                                    <div className="event-info">
                                        <div className="event-date-row">
                                            <span className="event-date-pill">
                                                <i className="fa-regular fa-calendar" aria-hidden="true"></i>
                                                {event.fecha}
                                            </span>
                                            {(event.terminada == 1) && event.activa == 1 && (
                                                <i className="fa-solid fa-circle-check event-done-icon" aria-label="Carrera terminada"></i>
                                            )}
                                        </div>
                                        <span className="event-name">
                                            <i className="fa-solid fa-flag-checkered event-name-icon" aria-hidden="true"></i>
                                            {event.nombre}
                                        </span>
                                    </div>
                                    <i className="fa-solid fa-chevron-right event-icon" aria-hidden="true"></i>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>
        </PullToRefresh>
    );
};

export default Races;
