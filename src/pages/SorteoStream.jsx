import { useState, useRef, useEffect, useMemo } from 'react';
import { shuffle, findPerfectMatching, crearListaAnimada } from '../utils/sorteoLogic';
import { getLeaderboardData } from '../services/data';
import { saveSorteoToBackend } from '../services/backendService';

const CONFIG_KEY = 'sorteo_stream_config_v1';
const TOTAL_PILOTS = 10;
const TOTAL_RACES = 3;
const ITEM_HEIGHT = 72;
const STAGE_WIDTH = 1920;
const STAGE_HEIGHT = 1080;

// Teclas del stream: cambia aquí y se actualiza en toda la página.
const STREAM_KEYS = {
    REVEAL: [' ', 'Spacebar'],
    REVEAL_ALL: ['Enter'],
    RESET: ['r', 'R'],
    SKIP: ['s', 'S'],
    RETRY: ['t', 'T'],
};

const DEFAULT_CONFIG = {
    division: '',
    pilots: Array(TOTAL_PILOTS).fill(''),
    karts: '',
    reservas: '',
    countdownSeconds: 300,
    bufferSeconds: 5,
};

const LOGO_URL = `${import.meta.env.BASE_URL}icons/new-logo.jpeg`;

const parseList = (raw) =>
    String(raw || '')
        .split(/[\n,;]+/)
        .map(v => v.trim())
        .filter(Boolean);

const normalizePilots = (pilots) => {
    const source = Array.isArray(pilots) ? pilots : [];
    return Array.from({ length: TOTAL_PILOTS }, (_, i) => String(source[i] ?? ''));
};

const loadConfig = () => {
    try {
        const raw = localStorage.getItem(CONFIG_KEY);
        if (!raw) return DEFAULT_CONFIG;
        const parsed = JSON.parse(raw);
        return {
            ...DEFAULT_CONFIG,
            ...parsed,
            pilots: normalizePilots(parsed.pilots),
            countdownSeconds: Number.isFinite(parsed.countdownSeconds) ? parsed.countdownSeconds : DEFAULT_CONFIG.countdownSeconds,
            bufferSeconds: Number.isFinite(parsed.bufferSeconds) ? parsed.bufferSeconds : DEFAULT_CONFIG.bufferSeconds,
        };
    } catch {
        return DEFAULT_CONFIG;
    }
};

const formatClock = (totalSeconds) => {
    const safe = Math.max(0, Math.floor(totalSeconds));
    const min = Math.floor(safe / 60);
    const sec = safe % 60;
    return `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
};

const formatKart = (kart) => (/^\d+$/.test(String(kart)) ? String(kart).padStart(2, '0') : String(kart));

const collectPrepErrors = (config, karts, reservas) => {
    const errors = [];
    if (!config.division) errors.push('Elige una división.');

    const names = config.pilots.map(p => p.trim());
    const filled = names.filter(Boolean);
    if (filled.length !== TOTAL_PILOTS) {
        errors.push(`Faltan pilotos: quedan ${TOTAL_PILOTS - filled.length} casilla(s) vacía(s).`);
    } else if (new Set(filled.map(n => n.toLowerCase())).size !== TOTAL_PILOTS) {
        errors.push('Hay nombres de piloto repetidos.');
    }

    if (karts.length !== TOTAL_PILOTS) {
        errors.push(`Debes introducir exactamente ${TOTAL_PILOTS} karts (ahora ${karts.length}).`);
    } else if (karts.some(k => !/^\d+$/.test(k))) {
        errors.push('Los karts deben ser números enteros.');
    } else if (new Set(karts).size !== karts.length) {
        errors.push('Los karts no pueden repetirse.');
    }

    if (reservas.some(r => !/^\d+$/.test(r))) errors.push('Las reservas deben ser números.');
    if (config.countdownSeconds <= 0) errors.push('La cuenta atrás debe ser mayor que 0.');
    if (config.bufferSeconds < 0) errors.push('El buffer no puede ser negativo.');

    return errors;
};

// Reutiliza la lógica del sorteo existente. El historial acumula los karts que
// cada piloto ya usó dentro de esta jornada (las 3 carreras), de modo que un
// piloto no repite kart entre carreras de la misma jornada.
const historyKey = (value) => String(value).toLowerCase().trim();

const assignRespectingHistory = (names, karts, history) => {
    const result = new Array(names.length);
    const used = new Set();
    const order = shuffle(names.map((_, i) => i));

    const dfs = (depth) => {
        if (depth === names.length) return true;
        const index = order[depth];
        const previous = history.get(historyKey(names[index]));
        const options = shuffle(karts).filter(kart => (
            !used.has(kart) && !(previous && previous.has(historyKey(kart)))
        ));
        for (const kart of options) {
            used.add(kart);
            result[index] = kart;
            if (dfs(depth + 1)) return true;
            used.delete(kart);
            result[index] = undefined;
        }
        return false;
    };

    return dfs(0) ? result : null;
};

const buildAssignments = (names, karts, history) => {
    const uniqueNames = new Set(names.map(historyKey)).size === names.length;
    const mapping = uniqueNames && karts.length === names.length
        ? findPerfectMatching(names, karts, history)
        : null;

    const kartsBySlot = mapping
        ? names.map(name => mapping[name])
        : (assignRespectingHistory(names, karts, history) || shuffle(karts).slice(0, names.length));

    return names.map((name, i) => ({
        name,
        kart: kartsBySlot[i] || '',
        orden: i + 1,
    }));
};

const buildRaces = (names, karts) => {
    const history = new Map();
    return Array.from({ length: TOTAL_RACES }, (_, r) => {
        // Los dos últimos pilotos comparten delay y duración para que sus
        // ruletas giren y terminen a la vez (evita adivinar el último kart).
        const lastPairStart = (TOTAL_PILOTS - 2) * 70;
        const lastPairDuration = 2200 + Math.round(Math.random() * 800);
        const assignments = buildAssignments(names, karts, history).map((assignment, i) => {
            const isLastPair = i >= TOTAL_PILOTS - 2;
            return {
                ...assignment,
                delay: isLastPair ? lastPairStart : i * 70,
                animationDuration: isLastPair ? lastPairDuration : 2200 + Math.round(Math.random() * 800),
                animList: crearListaAnimada(karts, assignment.kart),
            };
        });
        assignments.forEach(assignment => {
            const key = historyKey(assignment.name);
            if (!history.has(key)) history.set(key, new Set());
            history.get(key).add(historyKey(assignment.kart));
        });
        return { numero: r + 1, assignments };
    });
};

const buildPilotLinkMap = (drivers) => {
    const map = Object.create(null);
    drivers.forEach(d => {
        const key = String(d.name || '').trim().toLowerCase();
        if (!key || map[key]) return;
        map[key] = {
            name: d.name,
            team: d.team ?? null,
            division: d.division,
            season: d.season ?? null,
        };
    });
    return map;
};

const makeIdempotencyKey = () => {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID();
    return `ck-${Date.now()}-${Math.random().toString(36).slice(2)}`;
};

const KartReveal = ({ item }) => {
    const listRef = useRef(null);

    useEffect(() => {
        const list = listRef.current;
        if (!list) return undefined;
        const finalTop = -ITEM_HEIGHT * (item.animList.length - 1);
        const timer = setTimeout(() => {
            const animation = list.animate(
                [
                    { transform: 'translateY(0px)', filter: 'blur(0px)' },
                    { transform: `translateY(${finalTop * 0.82}px)`, filter: 'blur(2px)', offset: 0.65 },
                    { transform: `translateY(${finalTop}px)`, filter: 'blur(0px)' },
                ],
                {
                    duration: item.animationDuration,
                    easing: 'cubic-bezier(0.12, 0.8, 0.32, 1)',
                    fill: 'forwards',
                }
            );
            if (animation && 'onfinish' in animation) {
                animation.onfinish = () => {
                    list.style.transform = `translateY(${finalTop}px)`;
                };
            }
        }, item.delay);
        return () => clearTimeout(timer);
    }, [item]);

    return (
        <div className="cks-kart-slot">
            <div className="cks-kart-list" ref={listRef}>
                {item.animList.map((k, i) => (
                    <div key={i} className="cks-kart-list-item">{k}</div>
                ))}
            </div>
        </div>
    );
};

const SorteoStream = () => {
    const [phase, setPhase] = useState('prep');
    const [config, setConfig] = useState(loadConfig);
    const [attemptedStart, setAttemptedStart] = useState(false);

    const [allDrivers, setAllDrivers] = useState([]);
    const [driversLoading, setDriversLoading] = useState(true);

    const [countdown, setCountdown] = useState(0);
    const [launching, setLaunching] = useState(false);

    const [activeKarts, setActiveKarts] = useState([]);
    const [activeReservas, setActiveReservas] = useState([]);
    const [races, setRaces] = useState([]);
    const [raceIndex, setRaceIndex] = useState(0);
    const [revealCount, setRevealCount] = useState(0);
    const [settledKarts, setSettledKarts] = useState([]);
    const [raceKey, setRaceKey] = useState(0);
    const [markedKarts, setMarkedKarts] = useState([]);
    const [completedRaces, setCompletedRaces] = useState([]);
    const [summaryRaces, setSummaryRaces] = useState([]);
    const [descending, setDescending] = useState(false);
    const [, setBusy] = useState(false);
    const [cursorIdle, setCursorIdle] = useState(false);
    const [scale, setScale] = useState(1);

    const [saveStatus, setSaveStatus] = useState('idle');
    const [saveError, setSaveError] = useState('');

    const busyRef = useRef(false);
    const busyTimerRef = useRef(null);
    const timersRef = useRef(new Set());
    const idKeyRef = useRef('');
    const pilotLinkRef = useRef(Object.create(null));
    const saveStartedRef = useRef(false);
    const summaryScheduledRef = useRef(false);
    const raceTokenRef = useRef(0);

    const kartsParsed = useMemo(() => parseList(config.karts), [config.karts]);
    const reservasParsed = useMemo(() => parseList(config.reservas), [config.reservas]);

    const seasons = useMemo(
        () => Array.from(new Set(allDrivers.map(d => String(d.season || '2026')))).sort().reverse(),
        [allDrivers]
    );
    const season = seasons[0] || '2026';

    const divisions = useMemo(() => {
        const set = new Set();
        allDrivers.forEach(d => {
            if (String(d.season) !== season) return;
            const value = Number(d.division);
            if (Number.isFinite(value) && value > 0) set.add(value);
        });
        const list = Array.from(set).sort((a, b) => a - b);
        return list.length ? list : [1, 2, 3];
    }, [allDrivers, season]);

    const divisionDrivers = useMemo(() => (
        allDrivers
            .filter(d => String(d.season) === season && Number(d.division) === Number(config.division))
            .sort((a, b) => String(a.name || '').localeCompare(String(b.name || '')))
    ), [allDrivers, season, config.division]);

    const prepErrors = collectPrepErrors(config, kartsParsed, reservasParsed);

    const currentRace = races[raceIndex] || null;

    const revealedKarts = useMemo(() => {
        if (!currentRace) return new Set();
        return new Set(currentRace.assignments.slice(0, revealCount).map(a => a.kart));
    }, [currentRace, revealCount]);

    const usedKartSet = useMemo(
        () => new Set([...settledKarts, ...markedKarts]),
        [settledKarts, markedKarts]
    );

    // ---------- persistence / data ----------
    useEffect(() => {
        try {
            localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
        } catch {
            /* ignore quota / private mode */
        }
    }, [config]);

    useEffect(() => {
        let alive = true;
        (async () => {
            try {
                const data = await getLeaderboardData();
                if (alive) setAllDrivers(Array.isArray(data) ? data : []);
            } catch (error) {
                console.error('Error fetching drivers', error);
            } finally {
                if (alive) setDriversLoading(false);
            }
        })();
        return () => { alive = false; };
    }, []);

    // ---------- stage scaling ----------
    useEffect(() => {
        const update = () => {
            const next = Math.min(window.innerWidth / STAGE_WIDTH, window.innerHeight / STAGE_HEIGHT);
            setScale(next > 0 ? next : 1);
        };
        update();
        window.addEventListener('resize', update);
        return () => window.removeEventListener('resize', update);
    }, []);

    // ---------- cursor auto-hide ----------
    useEffect(() => {
        if (phase === 'prep') return undefined;
        let timer = setTimeout(() => setCursorIdle(true), 2500);
        const onMove = () => {
            setCursorIdle(false);
            clearTimeout(timer);
            timer = setTimeout(() => setCursorIdle(true), 2500);
        };
        window.addEventListener('mousemove', onMove);
        return () => {
            clearTimeout(timer);
            window.removeEventListener('mousemove', onMove);
        };
    }, [phase]);

    // ---------- lock page scroll while streaming ----------
    useEffect(() => {
        if (phase === 'prep') return undefined;
        const previous = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = previous;
        };
    }, [phase]);

    // ---------- timers helper ----------
    const schedule = (fn, ms) => {
        const id = setTimeout(() => {
            timersRef.current.delete(id);
            fn();
        }, ms);
        timersRef.current.add(id);
        return id;
    };

    const clearScheduled = () => {
        timersRef.current.forEach(id => clearTimeout(id));
        timersRef.current.clear();
        if (busyTimerRef.current) {
            clearTimeout(busyTimerRef.current);
            busyTimerRef.current = null;
        }
    };

    const lockFor = (ms) => {
        busyRef.current = true;
        setBusy(true);
        if (busyTimerRef.current) clearTimeout(busyTimerRef.current);
        busyTimerRef.current = setTimeout(() => {
            busyRef.current = false;
            setBusy(false);
        }, Math.max(140, ms));
    };

    // ---------- prep actions ----------
    const updateConfig = (patch) => setConfig(prev => ({ ...prev, ...patch }));

    const setPilot = (index, value) => {
        setConfig(prev => {
            const pilots = [...prev.pilots];
            pilots[index] = value;
            return { ...prev, pilots };
        });
    };

    const clearPilot = (index) => setPilot(index, '');

    const fillFromDivision = (division = config.division) => {
        const names = allDrivers
            .filter(d => String(d.season) === season && Number(d.division) === Number(division))
            .sort((a, b) => String(a.name || '').localeCompare(String(b.name || '')))
            .map(d => d.name)
            .slice(0, TOTAL_PILOTS);
        const pilots = Array.from({ length: TOTAL_PILOTS }, (_, i) => names[i] || '');
        updateConfig({ pilots });
    };

    const handleDivisionChange = (value) => {
        updateConfig({ division: value });
        fillFromDivision(value);
    };

    const startStream = () => {
        setAttemptedStart(true);
        if (prepErrors.length > 0) return;

        clearScheduled();
        busyRef.current = false;
        setBusy(false);
        setDescending(false);
        setCursorIdle(false);
        setLaunching(false);

        const names = config.pilots.map(p => p.trim());
        const karts = kartsParsed.slice();

        idKeyRef.current = makeIdempotencyKey();
        pilotLinkRef.current = buildPilotLinkMap(divisionDrivers);
        saveStartedRef.current = false;
        summaryScheduledRef.current = false;
        raceTokenRef.current += 1;

        setActiveKarts(karts);
        setActiveReservas(reservasParsed.slice());
        setRaces(buildRaces(names, karts));
        setRaceIndex(0);
        setRevealCount(0);
        setSettledKarts([]);
        setRaceKey(k => k + 1);
        setMarkedKarts([]);
        setCompletedRaces([]);
        setSummaryRaces([]);
        setSaveStatus('idle');
        setSaveError('');
        setCountdown(Math.max(0, Math.round(config.countdownSeconds)));
        setPhase('countdown');
    };

    const requestReset = () => {
        const ok = window.confirm('¿Reiniciar el sorteo y volver a la preparación? Se perderá el progreso no guardado.');
        if (!ok) return;
        clearScheduled();
        busyRef.current = false;
        setBusy(false);
        setDescending(false);
        setCursorIdle(false);
        saveStartedRef.current = false;
        summaryScheduledRef.current = false;
        setLaunching(false);
        raceTokenRef.current += 1;
        setSaveStatus('idle');
        setSaveError('');
        setRaces([]);
        setRaceIndex(0);
        setRevealCount(0);
        setSettledKarts([]);
        setMarkedKarts([]);
        setCompletedRaces([]);
        setSummaryRaces([]);
        setActiveKarts([]);
        setActiveReservas([]);
        setPhase('prep');
    };

    const skipCountdown = () => {
        if (phase !== 'countdown') return;
        setCountdown(0);
    };

    const toggleKartMark = (kart) => {
        if (phase !== 'draw' || launching || revealedKarts.has(kart)) return;
        setMarkedKarts(prev => (
            prev.includes(kart) ? prev.filter(k => k !== kart) : [...prev, kart]
        ));
    };

    // ---------- draw actions ----------
    const buildPayload = () => ({
        idempotencyKey: idKeyRef.current,
        division: Number(config.division),
        season,
        karts: activeKarts,
        reservas: activeReservas,
        carreras: races.map(race => ({
            numero: race.numero,
            asignaciones: race.assignments.map(a => ({
                nombre: a.name,
                kart: a.kart,
                orden: a.orden,
                piloto: pilotLinkRef.current[String(a.name).trim().toLowerCase()] || null,
            })),
        })),
    });

    const triggerSave = () => {
        if (saveStartedRef.current) return;
        saveStartedRef.current = true;
        setSaveStatus('saving');
        setSaveError('');
        saveSorteoToBackend(buildPayload()).then(result => {
            if (result.success) {
                setSaveStatus('saved');
            } else {
                setSaveStatus('error');
                setSaveError(result.error || 'No se pudo guardar');
            }
        });
    };

    const retrySave = () => {
        if (saveStatus !== 'error') return;
        saveStartedRef.current = false;
        triggerSave();
    };

    const revealNext = () => {
        if (phase !== 'draw' || busyRef.current || !currentRace) return;
        if (revealCount >= TOTAL_PILOTS) {
            advanceRace();
            return;
        }
        if (revealCount >= TOTAL_PILOTS - 2) {
            // Los dos últimos se sortean juntos para no spoilear el último kart.
            revealAll();
            return;
        }
        const index = revealCount;
        const nextCount = index + 1;
        setRevealCount(nextCount);
        const assignment = currentRace.assignments[index];
        const settleIn = (assignment?.delay || 0) + (assignment?.animationDuration || 2400) + 60;
        const token = raceTokenRef.current;
        schedule(() => {
            if (token !== raceTokenRef.current) return;
            setSettledKarts(prev => (
                prev.includes(assignment.kart) ? prev : [...prev, assignment.kart]
            ));
        }, settleIn);
        lockFor(settleIn + 90);
        if (raceIndex === TOTAL_RACES - 1 && nextCount === TOTAL_PILOTS) triggerSave();
    };

    const revealAll = () => {
        if (phase !== 'draw' || busyRef.current || !currentRace) return;
        if (revealCount >= TOTAL_PILOTS) {
            advanceRace();
            return;
        }
        const startIndex = revealCount;
        setRevealCount(TOTAL_PILOTS);
        const token = raceTokenRef.current;
        let maxSettle = 0;
        for (let i = startIndex; i < TOTAL_PILOTS; i += 1) {
            const assignment = currentRace.assignments[i];
            const settleIn = (assignment?.delay || 0) + (assignment?.animationDuration || 2400) + 60;
            maxSettle = Math.max(maxSettle, settleIn);
            schedule(() => {
                if (token !== raceTokenRef.current) return;
                setSettledKarts(prev => (
                    prev.includes(assignment.kart) ? prev : [...prev, assignment.kart]
                ));
            }, settleIn);
        }
        lockFor(maxSettle + 120);
        if (raceIndex === TOTAL_RACES - 1) triggerSave();
    };

    const advanceRace = () => {
        if (busyRef.current || phase !== 'draw') return;
        if (raceIndex >= TOTAL_RACES - 1 || !currentRace) return;
        busyRef.current = true;
        setBusy(true);
        setDescending(true);
        schedule(() => {
            raceTokenRef.current += 1;
            const finished = { numero: currentRace.numero, assignments: currentRace.assignments };
            setCompletedRaces(prev => (
                prev.some(r => r.numero === finished.numero) ? prev : [...prev, finished]
            ));
            setRaceIndex(prev => Math.min(prev + 1, TOTAL_RACES - 1));
            setRevealCount(0);
            setSettledKarts([]);
            setRaceKey(k => k + 1);
            setMarkedKarts([]);
            setDescending(false);
            schedule(() => {
                busyRef.current = false;
                setBusy(false);
            }, 320);
        }, 600);
    };

    // ---------- countdown ----------
    useEffect(() => {
        if (phase !== 'countdown') return undefined;
        if (countdown <= 0) {
            const timer = setTimeout(() => {
                setLaunching(true);
                schedule(() => setPhase('draw'), 320);
                schedule(() => setLaunching(false), 720);
            }, 200);
            return () => clearTimeout(timer);
        }
        const timer = setTimeout(() => setCountdown(c => c - 1), 1000);
        return () => clearTimeout(timer);
    }, [phase, countdown]);

    // ---------- summary after the last race + buffer ----------
    useEffect(() => {
        if (phase !== 'draw') return undefined;
        if (raceIndex !== TOTAL_RACES - 1) return undefined;
        if (!currentRace || revealCount < TOTAL_PILOTS) return undefined;
        if (summaryScheduledRef.current) return undefined;
        summaryScheduledRef.current = true;

        const buffer = Math.max(0, Number(config.bufferSeconds) || 0);
        const timer = setTimeout(() => {
            setDescending(true);
            const summary = [
                ...completedRaces.filter(r => r.numero !== TOTAL_RACES),
                { numero: TOTAL_RACES, assignments: currentRace.assignments },
            ].sort((a, b) => a.numero - b.numero);
            const inner = setTimeout(() => {
                setDescending(false);
                setSummaryRaces(summary);
                setPhase('summary');
            }, 550);
            timersRef.current.add(inner);
        }, buffer * 1000);
        timersRef.current.add(timer);
        return () => clearTimeout(timer);
    }, [phase, raceIndex, revealCount, currentRace, completedRaces, config.bufferSeconds]);

    // ---------- keyboard control ----------
    useEffect(() => {
        const handler = (event) => {
            if (phase === 'prep') return;
            const key = event.key;
            const lower = typeof key === 'string' ? key.toLowerCase() : '';

            if (STREAM_KEYS.RESET.includes(lower)) {
                event.preventDefault();
                requestReset();
                return;
            }

            if (launching) return;

            if (phase === 'countdown') {
                if (STREAM_KEYS.SKIP.includes(lower) || STREAM_KEYS.REVEAL.includes(key)) {
                    event.preventDefault();
                    skipCountdown();
                }
                return;
            }

            if (phase === 'draw') {
                if (STREAM_KEYS.REVEAL.includes(key)) {
                    event.preventDefault();
                    revealNext();
                    return;
                }
                if (STREAM_KEYS.REVEAL_ALL.includes(key)) {
                    event.preventDefault();
                    revealAll();
                    return;
                }
            }

            if (STREAM_KEYS.RETRY.includes(lower) && saveStatus === 'error') {
                event.preventDefault();
                retrySave();
            }
        };
        window.addEventListener('keydown', handler);
        return () => window.removeEventListener('keydown', handler);
    });

    // ---------- cleanup on unmount ----------
    useEffect(() => () => {
        clearScheduled();
    }, []);

    // ---------- prep view ----------
    if (phase === 'prep') {
        return (
            <>
                <div className="cks-prep">
                    <h1>Sorteo en directo</h1>

                    <div className="cks-prep-card">
                        <div className="cks-prep-grid">
                            <div>
                                <div className="cks-row">
                                    <div className="cks-field">
                                        <label className="cks-label" htmlFor="cks-division">División</label>
                                        <select
                                            id="cks-division"
                                            className="cks-select"
                                            value={config.division}
                                            onChange={(e) => handleDivisionChange(e.target.value)}
                                        >
                                            <option value="">— Elige división —</option>
                                            {divisions.map(div => (
                                                <option key={div} value={div}>{div}ª División</option>
                                            ))}
                                        </select>
                                        <div className="cks-hint">
                                            {driversLoading
                                                ? 'Cargando pilotos…'
                                                : config.division
                                                    ? `${divisionDrivers.length} piloto(s) en la división`
                                                    : 'Selecciona una división para cargar sus pilotos'}
                                        </div>
                                    </div>
                                    <div className="cks-field">
                                        <label className="cks-label">Rellenar pilotos</label>
                                        <button
                                            type="button"
                                            className="cks-secondary-btn"
                                            onClick={() => fillFromDivision()}
                                            disabled={!config.division || driversLoading}
                                        >
                                            <i className="fa-solid fa-rotate"></i> Cargar desde división
                                        </button>
                                    </div>
                                </div>

                                <div className="cks-field" style={{ marginTop: 22 }}>
                                    <label className="cks-label">
                                        Pilotos <span className="cks-badge">{config.pilots.filter(p => p.trim()).length}/{TOTAL_PILOTS}</span>
                                    </label>
                                    <datalist id="cks-pilots-datalist">
                                        {divisionDrivers.map(d => (
                                            <option key={`${d.name}-${d.team || ''}-${d.division}`} value={d.name} />
                                        ))}
                                    </datalist>
                                    <div className="cks-slots">
                                        {config.pilots.map((pilot, index) => (
                                            <div className="cks-slot" key={index}>
                                                <span className="cks-slot-num">{index + 1}</span>
                                                <input
                                                    type="text"
                                                    list="cks-pilots-datalist"
                                                    value={pilot}
                                                    placeholder={`Piloto ${index + 1}`}
                                                    onChange={(e) => setPilot(index, e.target.value)}
                                                />
                                                {pilot && (
                                                    <button type="button" className="cks-slot-clear" onClick={() => clearPilot(index)} title="Vaciar">
                                                        <i className="fa-solid fa-xmark"></i>
                                                    </button>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <div>
                                <div className="cks-field">
                                    <label className="cks-label" htmlFor="cks-karts">
                                        Karts disponibles
                                        <span className={`cks-badge ${kartsParsed.length === TOTAL_PILOTS ? 'good' : 'bad'}`}>{kartsParsed.length}/{TOTAL_PILOTS}</span>
                                    </label>
                                    <textarea
                                        id="cks-karts"
                                        className="cks-textarea"
                                        value={config.karts}
                                        onChange={(e) => updateConfig({ karts: e.target.value })}
                                        placeholder={'Uno por línea o separados por coma\n33\n36\n37…'}
                                    />
                                </div>

                                <div className="cks-field" style={{ marginTop: 16 }}>
                                    <label className="cks-label" htmlFor="cks-reservas">
                                        Reservas
                                        <span className="cks-badge">solo visual</span>
                                    </label>
                                    <textarea
                                        id="cks-reservas"
                                        className="cks-textarea"
                                        style={{ minHeight: 80 }}
                                        value={config.reservas}
                                        onChange={(e) => updateConfig({ reservas: e.target.value })}
                                        placeholder="Karts de reserva (no participan)"
                                    />
                                </div>

                                <div className="cks-field" style={{ marginTop: 16 }}>
                                    <label className="cks-label">Cuenta atrás</label>
                                    <div className="cks-inline-inputs">
                                        <div className="cks-time-field">
                                            <span className="cks-hint">Minutos</span>
                                            <input
                                                type="number"
                                                min="0"
                                                className="cks-input"
                                                value={Math.floor(config.countdownSeconds / 60)}
                                                onChange={(e) => {
                                                    const min = Math.max(0, parseInt(e.target.value, 10) || 0);
                                                    const sec = config.countdownSeconds % 60;
                                                    updateConfig({ countdownSeconds: min * 60 + sec });
                                                }}
                                            />
                                        </div>
                                        <div className="cks-time-field">
                                            <span className="cks-hint">Segundos</span>
                                            <input
                                                type="number"
                                                min="0"
                                                max="59"
                                                className="cks-input"
                                                value={config.countdownSeconds % 60}
                                                onChange={(e) => {
                                                    const sec = Math.min(59, Math.max(0, parseInt(e.target.value, 10) || 0));
                                                    const min = Math.floor(config.countdownSeconds / 60);
                                                    updateConfig({ countdownSeconds: min * 60 + sec });
                                                }}
                                            />
                                        </div>
                                        <div className="cks-time-field">
                                            <span className="cks-hint">Buffer final (s)</span>
                                            <input
                                                type="number"
                                                min="0"
                                                className="cks-input"
                                                value={config.bufferSeconds}
                                                onChange={(e) => updateConfig({ bufferSeconds: Math.max(0, parseInt(e.target.value, 10) || 0) })}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {attemptedStart && prepErrors.length > 0 && (
                            <div className="cks-form-errors">
                                <strong><i className="fa-solid fa-triangle-exclamation"></i> Revisa esto antes de empezar:</strong>
                                <ul>
                                    {prepErrors.map((error, i) => <li key={i}>{error}</li>)}
                                </ul>
                            </div>
                        )}

                        <div className="cks-start-row">
                            <button type="button" className="cks-start-btn" onClick={startStream}>
                                <i className="fa-solid fa-play"></i> Iniciar
                            </button>
                            <span className="cks-hint">
                                {formatClock(config.countdownSeconds)} de cuenta atrás · {config.bufferSeconds}s de buffer antes del resumen
                            </span>
                        </div>

                        <div className="cks-help">
                            En el stream no hay botones. Controles: <kbd>Espacio</kbd> revela el siguiente piloto / pasa de carrera ·
                            <kbd>Enter</kbd> sortea la carrera completa · <kbd>S</kbd> salta la cuenta atrás ·
                            <kbd>R</kbd> reinicia (con confirmación) · <kbd>T</kbd> reintenta guardar si falla.
                        </div>
                    </div>
                </div>
                <style>{STREAM_CSS}</style>
            </>
        );
    }

    // ---------- stream view ----------
    const remainingKarts = activeKarts.filter(k => !usedKartSet.has(k)).length;
    const raceDone = Boolean(currentRace) && revealCount >= TOTAL_PILOTS;
    const showSaveNotice = saveStatus !== 'idle';

    return (
        <>
            <div className={`cks-stage-wrap${cursorIdle ? ' cks-cursor-hidden' : ''}`}>
                <div className="cks-stage" style={{ '--cks-scale': scale }}>
                    <div className="cks-bg" aria-hidden="true" />
                    {phase === 'countdown' && (
                        <div className="cks-countdown">
                            <img className="cks-logo" src={LOGO_URL} alt="Canary Karting" />
                            <div className="cks-countdown-label">Empezamos en</div>
                            <div
                                key={countdown}
                                className={`cks-countdown-clock${countdown <= 10 ? ' cks-hot' : ''}${countdown === 0 ? ' cks-zero' : ''}`}
                            >
                                {formatClock(countdown)}
                            </div>
                            <div className="cks-countdown-sub">
                                Sorteo de karts · {config.division ? `${config.division}ª División` : ''}
                            </div>
                        </div>
                    )}

                    {phase === 'draw' && (
                        <div className={`cks-draw${descending ? ' cks-descending' : ''}`}>
                            <header className="cks-topbar">
                                <div className="cks-logo-frame">
                                    <img src={LOGO_URL} alt="Canary Karting" />
                                </div>
                                <div className="cks-topbar-title">
                                    <span className="cks-title-white">Sorteo de</span>
                                    <span className="cks-title-blue">Karts</span>
                                </div>
                                <div className="cks-topbar-div">{config.division ? `${config.division}ª División` : 'Sorteo'}</div>
                                <div className="cks-live"><span className="cks-live-dot" /> EN DIRECTO</div>
                            </header>

                            <div className="cks-draw-main">
                                <aside className="cks-side">
                                    <section className="cks-panel cks-panel-karts">
                                        <div className="cks-panel-title">
                                            <span className="cks-panel-titletext"><i className="fa-solid fa-flag-checkered" /> Karts activos</span>
                                            <span className="cks-panel-count">{remainingKarts} / {activeKarts.length}</span>
                                        </div>
                                        <div className="cks-kart-rows">
                                            {activeKarts.map((kart, index) => {
                                                const used = usedKartSet.has(kart);
                                                return (
                                                    <div
                                                        key={`${raceKey}-${kart}`}
                                                        className={`cks-kart-row${used ? ' cks-used' : ''}`}
                                                        style={{ animationDelay: `${(raceIndex === 0 ? 240 : 0) + index * 50}ms` }}
                                                        onClick={() => toggleKartMark(kart)}
                                                        role="button"
                                                        tabIndex={-1}
                                                        title="Marcar / desmarcar dorsal"
                                                    >
                                                        <span className="cks-kart-label">KART {formatKart(kart)}</span>
                                                        <span className="cks-kart-status">
                                                            <span className="cks-status-dot" />
                                                            {used ? 'USADO' : 'DISPONIBLE'}
                                                        </span>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                        <div className="cks-kart-hint">Haz clic en un dorsal para marcar/desmarcar</div>
                                    </section>

                                    <section className="cks-panel cks-panel-reservas">
                                        <div className="cks-panel-title">
                                            <span className="cks-panel-titletext"><i className="fa-solid fa-square-parking" /> Reservas</span>
                                            <span className="cks-panel-count cks-count-muted">no participan</span>
                                        </div>
                                        {activeReservas.length > 0 ? (
                                            <div className="cks-res-list">
                                                {activeReservas.map((kart, i) => (
                                                    <div
                                                        className="cks-res-card"
                                                        key={`${raceKey}-res-${kart}-${i}`}
                                                        style={{ animationDelay: `${(raceIndex === 0 ? 460 : 0) + i * 65}ms` }}
                                                    >
                                                        <span className="cks-res-num">#{kart}</span>
                                                        <span className="cks-res-tag">RES</span>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <div className="cks-empty">Sin reservas</div>
                                        )}
                                    </section>
                                </aside>

                                <main className="cks-center">
                                    <h2 className="cks-race-title">
                                        <span className="cks-race-word">Carrera</span>
                                        <span className="cks-race-num">{raceIndex + 1}</span>
                                    </h2>
                                    <div className="cks-cards">
                                        {currentRace?.assignments.map((assignment, index) => {
                                            const revealed = index < revealCount;
                                            return (
                                                <div
                                                    key={`${raceKey}-${index}`}
                                                    className={`cks-pilot-card${revealed ? ' cks-revealed' : ''}`}
                                                    style={{ animationDelay: `${(raceIndex === 0 ? 560 : 40) + index * 55}ms` }}
                                                >
                                                    <div className="cks-pilot-name">{assignment.name}</div>
                                                    {revealed ? (
                                                        <KartReveal item={assignment} />
                                                    ) : (
                                                        <div className="cks-kart-slot cks-kart-pending">
                                                            <span className="cks-dots">···</span>
                                                        </div>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>
                                    {raceDone && raceIndex === TOTAL_RACES - 1 && (
                                        <div className="cks-buffer-hint">
                                            <i className="fa-solid fa-circle-notch fa-spin"></i> Guardando y preparando el resumen…
                                        </div>
                                    )}
                                </main>
                            </div>

                            <footer className="cks-past">
                                <div className="cks-past-head">
                                    <div className="cks-past-label"><span className="cks-past-dot" /> Carreras ya sorteadas</div>
                                    <div className="cks-past-hint">Pulsa <kbd>ESPACIO</kbd> para sortear siguiente piloto</div>
                                </div>
                                {completedRaces.length > 0 ? (
                                    <div className="cks-past-list">
                                        {completedRaces.map((race, raceIdx) => (
                                            <div className="cks-past-race" key={race.numero} style={{ animationDelay: `${raceIdx * 90}ms` }}>
                                                <div className="cks-past-racehead">
                                                    <span className="cks-past-title">Carrera {race.numero}</span>
                                                    <span className="cks-past-done">Completada</span>
                                                </div>
                                                <div className="cks-past-rows">
                                                    {race.assignments.map((a, rowIdx) => (
                                                        <div
                                                            className="cks-past-row"
                                                            key={`${race.numero}-${a.orden}`}
                                                            style={{ animationDelay: `${raceIdx * 90 + rowIdx * 30}ms` }}
                                                        >
                                                            <span className="cks-past-name">{a.name}</span>
                                                            <span className="cks-past-kart">{a.kart}</span>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="cks-empty">Aún no hay carreras sorteadas · pulsa ESPACIO o ENTER para empezar</div>
                                )}
                            </footer>
                        </div>
                    )}

                    {phase === 'summary' && (
                        <div className="cks-summary">
                            <header className="cks-topbar">
                                <div className="cks-logo-frame">
                                    <img src={LOGO_URL} alt="Canary Karting" />
                                </div>
                                <div className="cks-topbar-title">
                                    <span className="cks-title-white">Resumen del</span>
                                    <span className="cks-title-blue">Sorteo</span>
                                </div>
                                <div className="cks-topbar-div">{config.division ? `${config.division}ª División` : 'Sorteo'}</div>
                                <div className="cks-live"><span className="cks-live-dot" /> EN DIRECTO</div>
                            </header>
                            <div className="cks-summary-grid">
                                {summaryRaces.map((race, raceIdx) => (
                                    <div
                                        className="cks-summary-race"
                                        key={race.numero}
                                        style={{ animationDelay: `${raceIdx * 140}ms` }}
                                    >
                                        <div className="cks-summary-racebar">
                                            <span className="cks-past-title">Carrera {race.numero}</span>
                                            <span className="cks-past-done">Completada</span>
                                        </div>
                                        <div className="cks-summary-cards">
                                            {race.assignments.map((a, cardIdx) => (
                                                <div
                                                    className="cks-summary-card"
                                                    key={a.orden}
                                                    style={{ animationDelay: `${raceIdx * 140 + cardIdx * 35 + 120}ms` }}
                                                >
                                                    <span className="cks-summary-cardname">{a.name}</span>
                                                    <span className="cks-summary-cardkart">{a.kart}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {launching && (
                        <div className="cks-launch" aria-hidden="true">
                            <div className="cks-launch-flash" />
                            <div className="cks-launch-ring" />
                        </div>
                    )}

                    {showSaveNotice && (phase === 'draw' || phase === 'summary') && (
                        <div className={`cks-save-notice ${saveStatus === 'error' ? 'error' : saveStatus === 'saved' ? 'ok' : ''}`}>
                            {saveStatus === 'saving' && (<><i className="fa-solid fa-circle-notch fa-spin"></i> Guardando sorteo…</>)}
                            {saveStatus === 'saved' && (<><i className="fa-solid fa-circle-check"></i> Sorteo guardado</>)}
                            {saveStatus === 'error' && (
                                <><i className="fa-solid fa-triangle-exclamation"></i> No se pudo guardar{saveError ? ` (${saveError})` : ''} · pulsa T para reintentar</>
                            )}
                        </div>
                    )}
                </div>
            </div>
            <style>{STREAM_CSS}</style>
        </>
    );
};

export default SorteoStream;

const STREAM_CSS = `
/* ===== Preparación (interfaz normal de la app) ===== */
.cks-prep {
    max-width: 1400px;
    width: 95%;
    margin: 0 auto;
    padding-top: 30px;
    padding-bottom: 60px;
}
.cks-prep-card {
    background: var(--card-bg);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 16px;
    padding: 30px 34px;
}
.cks-prep-grid {
    display: grid;
    grid-template-columns: 2fr 1fr;
    gap: 30px;
}
@media (max-width: 900px) {
    .cks-prep-grid { grid-template-columns: 1fr; }
    .cks-slots { grid-template-columns: 1fr; }
}
.cks-row {
    display: flex;
    gap: 22px;
    flex-wrap: wrap;
    align-items: flex-start;
}
.cks-field { min-width: 0; }
.cks-label {
    display: flex;
    align-items: center;
    gap: 8px;
    font-weight: 600;
    font-size: 0.85rem;
    text-transform: uppercase;
    letter-spacing: 1px;
    color: var(--text-muted);
    margin-bottom: 8px;
}
.cks-input, .cks-select, .cks-textarea {
    background: #0a0f1a;
    border: 1px solid #1c2740;
    color: #fff;
    border-radius: 8px;
    padding: 10px 12px;
    font-family: inherit;
    font-size: 1rem;
    outline: none;
}
.cks-select { width: auto; min-width: 240px; }
.cks-input:focus, .cks-select:focus, .cks-textarea:focus { border-color: rgba(79, 141, 255, 0.7); }
.cks-textarea {
    width: 100%;
    min-height: 132px;
    resize: vertical;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    letter-spacing: 1px;
}
.cks-hint { color: #64748b; font-size: 0.82rem; margin-top: 6px; line-height: 1.5; }
.cks-badge {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 0.75rem;
    padding: 2px 9px;
    border-radius: 999px;
    background: rgba(11, 92, 220, 0.18);
    color: #6fa4ff;
    border: 1px solid rgba(79, 141, 255, 0.3);
    text-transform: none;
    letter-spacing: 0;
}
.cks-badge.good { background: rgba(16, 185, 129, 0.15); color: #6ee7b7; border-color: rgba(16, 185, 129, 0.35); }
.cks-badge.bad { background: rgba(239, 68, 68, 0.15); color: #fca5a5; border-color: rgba(239, 68, 68, 0.35); }
.cks-slots {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 10px;
}
.cks-slot {
    display: flex;
    align-items: center;
    gap: 8px;
    background: #0a0f1a;
    border: 1px solid #1c2740;
    border-radius: 8px;
    padding: 6px 8px;
}
.cks-slot-num {
    width: 26px;
    height: 26px;
    flex: none;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 6px;
    background: rgba(11, 92, 220, 0.25);
    color: #6fa4ff;
    font-family: 'Russo One', sans-serif;
    font-size: 0.85rem;
}
.cks-slot input {
    background: transparent;
    border: none;
    color: #fff;
    font-family: inherit;
    font-size: 0.98rem;
    flex: 1;
    min-width: 0;
    outline: none;
    padding: 6px 2px;
}
.cks-slot-clear {
    background: transparent;
    border: none;
    color: #64748b;
    cursor: pointer;
    padding: 4px 6px;
    border-radius: 6px;
    transition: color 0.2s, background 0.2s;
}
.cks-slot-clear:hover { color: #ef4444; background: rgba(239, 68, 68, 0.1); }
.cks-inline-inputs { display: flex; gap: 16px; flex-wrap: wrap; }
.cks-time-field { display: flex; flex-direction: column; gap: 4px; }
.cks-time-field .cks-input { width: 100px; }
.cks-secondary-btn {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    background: #33415c;
    color: #fff;
    border: none;
    border-radius: 8px;
    padding: 10px 16px;
    font-weight: 600;
    cursor: pointer;
    font-family: inherit;
    transition: opacity 0.2s, transform 0.1s;
}
.cks-secondary-btn:disabled { opacity: 0.45; cursor: not-allowed; }
.cks-secondary-btn:not(:disabled):hover { transform: translateY(-1px); }
.cks-form-errors {
    margin-top: 18px;
    background: rgba(239, 68, 68, 0.12);
    border: 1px solid rgba(239, 68, 68, 0.35);
    border-radius: 10px;
    padding: 12px 16px;
    color: #fca5a5;
    font-size: 0.92rem;
}
.cks-form-errors ul { margin: 8px 0 0 18px; line-height: 1.6; }
.cks-start-row { display: flex; gap: 18px; align-items: center; margin-top: 24px; flex-wrap: wrap; }
.cks-start-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    min-width: 240px;
    padding: 14px 30px;
    border: none;
    border-radius: 8px;
    background: var(--accent);
    color: #fff;
    font-family: 'Russo One', sans-serif;
    font-size: 1.15rem;
    font-style: italic;
    letter-spacing: 1px;
    text-transform: uppercase;
    cursor: pointer;
    box-shadow: var(--glow);
    transition: background 0.2s, transform 0.1s;
}
.cks-start-btn:hover { background: var(--accent-hover); transform: translateY(-1px); }
.cks-help { color: #64748b; font-size: 0.85rem; line-height: 1.7; margin-top: 20px; }
.cks-help kbd {
    background: #0a0f1a;
    border: 1px solid #1c2740;
    border-bottom-width: 2px;
    border-radius: 5px;
    padding: 1px 7px;
    font-family: ui-monospace, monospace;
    color: #cbd5e1;
    margin: 0 3px;
}

/* ===== Lienzo del stream ===== */
.cks-stage-wrap {
    position: fixed;
    inset: 0;
    z-index: 100000;
    overflow: hidden;
    background: #04060b;
}
.cks-stage-wrap.cks-cursor-hidden,
.cks-stage-wrap.cks-cursor-hidden * { cursor: none !important; }
.cks-bg {
    position: absolute;
    inset: -12%;
    background:
        radial-gradient(circle at 18% 22%, rgba(11, 92, 220, 0.30), transparent 46%),
        radial-gradient(circle at 82% 76%, rgba(255, 212, 0, 0.14), transparent 46%),
        radial-gradient(circle at 62% 8%, rgba(79, 141, 255, 0.20), transparent 42%),
        #04060b;
    background-size: 140% 140%, 160% 160%, 130% 130%, auto;
    animation: cksBgDrift 18s ease-in-out infinite alternate;
}
.cks-stage {
    position: absolute;
    left: 50%;
    top: 50%;
    width: 1920px;
    height: 1080px;
    transform-origin: center center;
    transform: translate(-50%, -50%) scale(var(--cks-scale, 1));
    overflow: hidden;
    color: var(--text-main);
    font-family: 'Montserrat', sans-serif;
}

/* ===== Cuenta atrás ===== */
.cks-countdown {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 12px;
}
.cks-logo {
    width: 210px;
    height: 210px;
    object-fit: contain;
    border-radius: 34px;
    box-shadow: 0 0 70px rgba(11, 92, 220, 0.65);
    animation: cksLogoIn 0.9s cubic-bezier(0.2, 0.9, 0.2, 1) both, cksFloat 5s ease-in-out 1s infinite;
}
.cks-countdown-label {
    font-family: 'Russo One', sans-serif;
    font-size: 3rem;
    font-style: italic;
    text-transform: uppercase;
    letter-spacing: 8px;
    color: var(--text-muted);
    margin-top: 22px;
    animation: cksFadeIn 0.8s 0.25s both;
}
.cks-countdown-clock {
    font-family: 'Russo One', sans-serif;
    font-size: 15rem;
    line-height: 1;
    font-variant-numeric: tabular-nums;
    background: linear-gradient(180deg, #ffffff 8%, #4f8dff 58%, #0b5cdc 100%);
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
    filter: drop-shadow(0 0 34px rgba(11, 92, 220, 0.65));
    animation: cksTick 0.9s ease-out;
}
.cks-countdown-clock.cks-hot {
    font-size: 16.5rem;
    background: linear-gradient(180deg, #ffffff 8%, #ffd400 55%, #d97706 100%);
    -webkit-background-clip: text;
    background-clip: text;
    filter: drop-shadow(0 0 44px rgba(255, 212, 0, 0.8));
}
.cks-countdown-clock.cks-zero { animation: cksZeroPulse 0.9s ease-out; }
.cks-countdown-sub {
    margin-top: 18px;
    color: var(--text-muted);
    letter-spacing: 4px;
    text-transform: uppercase;
    font-size: 1.05rem;
    animation: cksFadeIn 0.8s 0.5s both;
}

/* ===== Sorteo ===== */
.cks-draw {
    position: absolute;
    inset: 0;
    padding: 38px 56px 34px;
    display: flex;
    flex-direction: column;
    gap: 22px;
}
.cks-draw.cks-descending .cks-center { animation: cksDescend 0.6s cubic-bezier(0.5, 0, 0.75, 0) forwards; }
.cks-topbar { display: flex; align-items: center; gap: 20px; }
.cks-topbar img {
    width: 68px;
    height: 68px;
    border-radius: 16px;
    object-fit: contain;
    box-shadow: 0 0 26px rgba(11, 92, 220, 0.55);
}
.cks-topbar-title {
    font-family: 'Russo One', sans-serif;
    font-size: 2rem;
    font-style: italic;
    text-transform: uppercase;
    letter-spacing: 3px;
    background: linear-gradient(90deg, #ffffff, #4f8dff);
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
}
.cks-topbar-div {
    font-family: 'Russo One', sans-serif;
    font-size: 1rem;
    text-transform: uppercase;
    letter-spacing: 1px;
    padding: 7px 16px;
    border-radius: 999px;
    background: rgba(11, 92, 220, 0.2);
    border: 1px solid rgba(79, 141, 255, 0.35);
    color: #bcd4ff;
}
.cks-live {
    margin-left: auto;
    display: inline-flex;
    align-items: center;
    gap: 9px;
    font-family: 'Russo One', sans-serif;
    font-size: 0.9rem;
    letter-spacing: 2px;
    color: #fca5a5;
}
.cks-live-dot {
    width: 12px;
    height: 12px;
    border-radius: 50%;
    background: #ef4444;
    box-shadow: 0 0 12px rgba(239, 68, 68, 0.9);
    animation: cksLivePulse 1.4s ease-in-out infinite;
}
.cks-draw-main {
    flex: 1;
    display: grid;
    grid-template-columns: 340px 1fr;
    gap: 28px;
    min-height: 0;
}
.cks-side { display: flex; flex-direction: column; gap: 20px; min-height: 0; }
.cks-panel {
    position: relative;
    overflow: hidden;
    background: rgba(14, 21, 36, 0.72);
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 18px;
    padding: 20px 22px;
    backdrop-filter: blur(6px);
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.35);
}
.cks-panel::after {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(120deg, transparent 35%, rgba(79, 141, 255, 0.10) 50%, transparent 65%);
    transform: translateX(-100%);
    animation: cksPanelShimmer 6s linear infinite;
    pointer-events: none;
}
.cks-panel-title {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 10px;
    font-family: 'Russo One', sans-serif;
    font-size: 1.1rem;
    text-transform: uppercase;
    letter-spacing: 1.5px;
    color: var(--text-muted);
    margin-bottom: 16px;
}
.cks-panel-count { font-size: 0.85rem; color: #6fa4ff; letter-spacing: 0; }
.cks-panel-reservas .cks-panel-count { color: #64748b; }
.cks-kart-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
.cks-kart-pill {
    font-family: 'Russo One', sans-serif;
    font-size: 1.7rem;
    text-align: center;
    padding: 12px 0;
    border-radius: 12px;
    background: #05070d;
    border: 1px solid #1e2c48;
    color: var(--color-secondary-accent);
    transition: opacity 0.35s ease, transform 0.35s ease, color 0.35s ease, border-color 0.35s ease, text-decoration-color 0.35s ease;
}
.cks-kart-pill.cks-used {
    opacity: 0.3;
    transform: scale(0.82);
    color: #64748b;
    border-color: rgba(255, 255, 255, 0.06);
    text-decoration: line-through;
}
.cks-kart-pill.cks-reserve {
    color: #8fa3c4;
    font-size: 1.35rem;
    background: rgba(5, 7, 13, 0.6);
    border-style: dashed;
}
.cks-empty {
    color: #64748b;
    font-style: italic;
    font-size: 0.95rem;
    padding: 12px 0;
    animation: cksBlink 2.6s ease-in-out infinite;
}
.cks-center {
    display: flex;
    flex-direction: column;
    align-items: center;
    min-height: 0;
    padding-top: 4px;
}
.cks-race-title {
    font-family: 'Russo One', sans-serif;
    font-size: 2.6rem;
    font-style: italic;
    text-transform: uppercase;
    letter-spacing: 4px;
    margin: 0 0 22px;
    text-shadow: 0 0 26px rgba(11, 92, 220, 0.5);
}
.cks-race-title span {
    color: var(--color-secondary-accent);
    text-shadow: 0 0 26px rgba(255, 212, 0, 0.6);
}
.cks-cards {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 18px;
    width: 100%;
    align-content: start;
}
.cks-cards > :nth-child(9) { grid-column: 2; }
.cks-cards > :nth-child(10) { grid-column: 3; }
.cks-pilot-card {
    background: #0e1524;
    border: 1px solid rgba(255, 255, 255, 0.05);
    border-radius: 14px;
    padding: 15px 14px;
    text-align: center;
    box-shadow: 0 10px 24px rgba(0, 0, 0, 0.45);
    min-height: 150px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    opacity: 0;
    transform: translateY(18px);
    animation: cksCardIn 0.5s ease forwards;
    transition: border-color 0.3s ease, box-shadow 0.3s ease;
}
.cks-pilot-card.cks-revealed {
    border-color: rgba(11, 92, 220, 0.85);
    box-shadow: 0 0 22px rgba(11, 92, 220, 0.45);
}
.cks-pilot-name {
    font-weight: 800;
    font-size: 1.18rem;
    color: #e2e8f0;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    margin-bottom: 10px;
}
.cks-kart-slot {
    height: 96px;
    background: #05070d;
    border-radius: 8px;
    border: 1px solid #1e2c48;
    overflow: hidden;
    position: relative;
    font-family: 'Russo One', sans-serif;
    font-size: 2.7rem;
    color: var(--color-secondary-accent);
}
.cks-kart-list { position: absolute; top: 0; left: 0; width: 100%; will-change: transform; }
.cks-kart-list-item { height: 96px; display: flex; align-items: center; justify-content: center; }
.cks-kart-pending { display: flex; align-items: center; justify-content: center; color: #334b74; }
.cks-dots { letter-spacing: 6px; font-size: 2.2rem; animation: cksBlink 1.1s ease-in-out infinite; }
.cks-buffer-hint {
    margin-top: 18px;
    display: inline-flex;
    align-items: center;
    gap: 10px;
    color: #bcd4ff;
    font-size: 1rem;
    letter-spacing: 1px;
    animation: cksBlink 2s ease-in-out infinite;
}
.cks-past {
    background: rgba(14, 21, 36, 0.6);
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 18px;
    padding: 16px 22px;
    min-height: 168px;
}
.cks-past-label {
    font-family: 'Russo One', sans-serif;
    font-size: 1.02rem;
    text-transform: uppercase;
    letter-spacing: 1.5px;
    color: var(--text-muted);
    margin-bottom: 12px;
}
.cks-past-list { display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px; }
.cks-past-race {
    background: rgba(5, 7, 13, 0.6);
    border: 1px solid rgba(79, 141, 255, 0.2);
    border-radius: 12px;
    padding: 10px 14px;
    animation: cksSlideUp 0.5s ease both;
}
.cks-past-title {
    font-family: 'Russo One', sans-serif;
    color: var(--accent-bright);
    font-size: 0.98rem;
    text-transform: uppercase;
    letter-spacing: 1px;
    margin-bottom: 8px;
}
.cks-past-chips { display: grid; grid-template-columns: repeat(2, 1fr); gap: 5px 16px; }
.cks-past-chip { display: flex; justify-content: space-between; gap: 8px; font-size: 0.9rem; color: #cbd5e1; }
.cks-past-chip b { color: var(--color-secondary-accent); font-family: 'Russo One', sans-serif; }

/* ===== Resumen ===== */
.cks-summary {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    gap: 26px;
    padding: 46px 64px 40px;
}
.cks-summary-head { display: flex; align-items: center; gap: 22px; }
.cks-summary-head img {
    width: 84px;
    height: 84px;
    border-radius: 18px;
    object-fit: contain;
    box-shadow: 0 0 34px rgba(11, 92, 220, 0.6);
}
.cks-summary-title {
    font-family: 'Russo One', sans-serif;
    font-size: 2.6rem;
    font-style: italic;
    text-transform: uppercase;
    letter-spacing: 4px;
    background: linear-gradient(90deg, #ffffff, #4f8dff 68%, #ffd400);
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
}
.cks-summary-sub { color: var(--text-muted); letter-spacing: 2px; text-transform: uppercase; font-size: 0.95rem; margin-top: 4px; }
.cks-summary .cks-live { margin-left: auto; }
.cks-summary-grid {
    flex: 1;
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 26px;
    min-height: 0;
}
.cks-summary-race {
    position: relative;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    min-height: 0;
    background: rgba(14, 21, 36, 0.8);
    border: 1px solid rgba(79, 141, 255, 0.25);
    border-radius: 20px;
    padding: 22px;
    opacity: 0;
    transform: translateY(30px);
    animation: cksSlideUp 0.6s ease forwards;
    box-shadow: 0 18px 40px rgba(0, 0, 0, 0.4);
}
.cks-summary-race::before {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(120deg, transparent 30%, rgba(79, 141, 255, 0.09) 50%, transparent 70%);
    transform: translateX(-100%);
    animation: cksPanelShimmer 5s linear infinite;
    pointer-events: none;
}
.cks-summary-race-title {
    font-family: 'Russo One', sans-serif;
    font-size: 1.6rem;
    font-style: italic;
    text-transform: uppercase;
    letter-spacing: 2px;
    color: var(--accent-bright);
    margin-bottom: 14px;
    text-shadow: 0 0 18px rgba(11, 92, 220, 0.5);
}
.cks-summary-rows { display: flex; flex-direction: column; gap: 9px; overflow: hidden; }
.cks-summary-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 10px;
    padding: 8px 13px;
    border-radius: 9px;
    background: #05070d;
    border: 1px solid rgba(255, 255, 255, 0.05);
    opacity: 0;
    transform: translateX(-16px);
    animation: cksRowIn 0.45s ease forwards;
}
.cks-summary-name {
    font-weight: 600;
    font-size: 1.02rem;
    color: #e2e8f0;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}
.cks-summary-kart {
    font-family: 'Russo One', sans-serif;
    font-size: 1.5rem;
    color: var(--color-secondary-accent);
    flex: none;
}

/* ===== Aviso de guardado (discreto) ===== */
.cks-save-notice {
    position: absolute;
    right: 40px;
    bottom: 16px;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    font-size: 0.88rem;
    color: #94a3b8;
    opacity: 0.85;
    z-index: 5;
    max-width: 760px;
    text-align: right;
}
.cks-save-notice.ok { color: #34d399; }
.cks-save-notice.error { color: #fca5a5; animation: cksBlink 1.6s ease-in-out infinite; }

/* ===== Animaciones ===== */
@keyframes cksBgDrift {
    0% { background-position: 0% 0%, 100% 100%, 50% 0%, 0 0; }
    100% { background-position: 60% 40%, 20% 30%, 30% 40%, 0 0; }
}
@keyframes cksLogoIn {
    from { opacity: 0; transform: translateY(-26px) scale(0.9); }
    to { opacity: 1; transform: translateY(0) scale(1); }
}
@keyframes cksFloat {
    0%, 100% { transform: translateY(0); }
    50% { transform: translateY(-12px); }
}
@keyframes cksFadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
}
@keyframes cksTick {
    0% { transform: scale(1.14); opacity: 0.55; }
    35% { transform: scale(1); opacity: 1; }
    100% { transform: scale(1); opacity: 1; }
}
@keyframes cksZeroPulse {
    0% { transform: scale(1.3); opacity: 0.4; }
    60% { transform: scale(1); opacity: 1; }
    100% { transform: scale(1.06); opacity: 1; }
}
@keyframes cksLivePulse {
    0%, 100% { transform: scale(1); opacity: 1; }
    50% { transform: scale(1.35); opacity: 0.55; }
}
@keyframes cksBlink {
    0%, 100% { opacity: 0.55; }
    50% { opacity: 1; }
}
@keyframes cksCardIn {
    to { opacity: 1; transform: translateY(0); }
}
@keyframes cksDescend {
    to { opacity: 0; transform: translateY(240px) scale(0.9); filter: blur(3px); }
}
@keyframes cksSlideUp {
    to { opacity: 1; transform: translateY(0); }
}
@keyframes cksRowIn {
    to { opacity: 1; transform: translateX(0); }
}
@keyframes cksPanelShimmer {
    0% { transform: translateX(-100%); }
    55%, 100% { transform: translateX(100%); }
}

/* ===== Diseño v2 (referencia del stream) ===== */
.cks-stage-wrap { background: #070b14; }
.cks-bg {
    background:
        linear-gradient(rgba(120, 150, 255, 0.045) 1px, transparent 1px) 0 0 / 100% 54px,
        linear-gradient(90deg, rgba(120, 150, 255, 0.045) 1px, transparent 1px) 0 0 / 54px 100%,
        radial-gradient(circle at 50% -10%, rgba(47, 107, 255, 0.16), transparent 55%),
        radial-gradient(circle at 100% 100%, rgba(47, 107, 255, 0.07), transparent 45%),
        #070b14;
    background-size: 100% 54px, 54px 100%, 100% 100%, 100% 100%, auto;
    animation: cksBgDrift 8s ease-in-out infinite alternate;
}
@keyframes cksBgDrift {
    0% { background-position: 0 0, 0 0, 50% -10%, 100% 100%, 0 0; }
    100% { background-position: 0 54px, 54px 0, 50% 4%, 92% 92%, 0 0; }
}

/* Header */
.cks-draw { padding: 26px 42px 26px; gap: 20px; }
.cks-summary { padding: 26px 42px 30px; gap: 22px; }
.cks-topbar { gap: 16px; height: 64px; }
.cks-logo-frame {
    width: auto;
    height: 64px;
    flex: none;
    display: flex;
    align-items: center;
    justify-content: center;
    background: none;
    border: none;
    box-shadow: none;
}
.cks-topbar img,
.cks-logo-frame img {
    width: auto;
    height: 60px;
    max-width: 135px;
    border-radius: 0;
    object-fit: contain;
    box-shadow: none;
    mix-blend-mode: screen;
    animation: cksFloat 6s ease-in-out infinite;
}
.cks-topbar-title {
    display: flex;
    align-items: baseline;
    gap: 10px;
    font-family: 'Montserrat', sans-serif;
    font-weight: 800;
    font-style: italic;
    font-size: 2.05rem;
    letter-spacing: 1px;
    line-height: 1;
    text-transform: uppercase;
    background: none;
    -webkit-background-clip: border-box;
    background-clip: border-box;
    color: #eef3ff;
    filter: none;
}
.cks-title-white { color: #eef3ff; text-shadow: 0 2px 14px rgba(0, 0, 0, 0.55); }
.cks-title-blue { color: #3b82f6; text-shadow: 0 0 20px rgba(59, 130, 246, 0.7); }
.cks-topbar-div {
    font-family: 'Montserrat', sans-serif;
    font-weight: 700;
    font-size: 0.8rem;
    letter-spacing: 2px;
    text-transform: uppercase;
    padding: 8px 16px;
    border-radius: 8px;
    color: #bcd4ff;
    background: rgba(47, 107, 255, 0.12);
    border: 1px solid rgba(96, 146, 255, 0.45);
}
.cks-live {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 8px 15px;
    border-radius: 999px;
    font-size: 0.76rem;
    letter-spacing: 2px;
    color: #ff8a8a;
    background: rgba(239, 68, 68, 0.08);
    border: 1px solid rgba(239, 68, 68, 0.5);
}
.cks-live-dot { width: 9px; height: 9px; }

/* Layout */
.cks-draw-main { grid-template-columns: 330px 1fr; gap: 26px; }
.cks-side { gap: 16px; }
.cks-panel-karts,
.cks-panel-reservas { flex: 0 0 auto; }
.cks-panel {
    padding: 14px 14px 10px;
    border-radius: 14px;
    background: linear-gradient(180deg, rgba(13, 22, 40, 0.96), rgba(9, 16, 30, 0.96));
    border: 1px solid rgba(84, 130, 255, 0.18);
    box-shadow: 0 14px 32px rgba(0, 0, 0, 0.38);
    backdrop-filter: none;
}
.cks-panel::after { opacity: 0.5; }
.cks-panel-title {
    font-family: 'Montserrat', sans-serif;
    font-weight: 800;
    font-size: 0.9rem;
    letter-spacing: 1.6px;
    color: #dbe6ff;
    margin-bottom: 10px;
}
.cks-panel-titletext { display: inline-flex; align-items: center; gap: 9px; }
.cks-panel-titletext i { color: #f2c400; font-size: 0.82rem; }
.cks-panel-reservas .cks-panel-titletext i { color: #6f8fd6; }
.cks-panel-count {
    font-family: 'Russo One', sans-serif;
    font-size: 0.78rem;
    letter-spacing: 1px;
    color: #f2c400;
    background: rgba(242, 196, 0, 0.1);
    border: 1px solid rgba(242, 196, 0, 0.4);
    border-radius: 6px;
    padding: 3px 9px;
}
.cks-count-muted {
    color: #8ea0c0;
    background: rgba(142, 160, 192, 0.08);
    border-color: rgba(142, 160, 192, 0.28);
}

/* Karts activos */
.cks-kart-rows { display: flex; flex-direction: column; gap: 6px; }
.cks-kart-row {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 6px 12px 6px 14px;
    border-radius: 6px;
    background: rgba(8, 14, 27, 0.85);
    border: 1px solid rgba(84, 130, 255, 0.14);
    overflow: hidden;
    cursor: pointer;
    opacity: 0;
    animation: cksListIn 0.45s cubic-bezier(0.2, 0.8, 0.25, 1) forwards;
    transition: opacity 0.3s ease, transform 0.3s ease, border-color 0.3s ease, background 0.3s ease;
}
.cks-kart-row::before {
    content: '';
    position: absolute;
    left: 0;
    top: 0;
    bottom: 0;
    width: 3px;
    background: linear-gradient(180deg, #ffd400, #e0a800);
    transition: background 0.3s ease, opacity 0.3s ease;
}
.cks-kart-row:hover {
    border-color: rgba(96, 146, 255, 0.45);
    background: rgba(12, 20, 38, 0.95);
}
.cks-kart-label {
    font-family: 'Montserrat', sans-serif;
    font-weight: 800;
    font-style: italic;
    font-size: 0.98rem;
    letter-spacing: 1px;
    text-transform: uppercase;
    color: #f2c400;
}
.cks-kart-status {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    font-size: 0.63rem;
    font-weight: 800;
    letter-spacing: 1.2px;
    text-transform: uppercase;
    color: #39d98a;
    white-space: nowrap;
}
.cks-status-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: #22c55e;
    box-shadow: 0 0 8px rgba(34, 197, 94, 0.9);
    transition: background 0.3s ease, box-shadow 0.3s ease;
}
.cks-kart-row.cks-used {
    opacity: 0.42;
    transform: scale(0.98);
    background: rgba(6, 10, 20, 0.7);
    animation: cksUsedPulse 0.55s ease;
}
.cks-kart-row.cks-used::before { background: #33415c; }
.cks-kart-row.cks-used .cks-kart-label { color: #8ea0c0; text-decoration: line-through; }
.cks-kart-row.cks-used .cks-kart-status { color: #8ea0c0; }
.cks-kart-row.cks-used .cks-status-dot { background: #64748b; box-shadow: none; }
.cks-kart-hint {
    margin-top: 8px;
    text-align: center;
    font-size: 0.67rem;
    color: #6b7c99;
    letter-spacing: 0.3px;
}
@keyframes cksListIn {
    from { opacity: 0; transform: translateX(-14px); }
    to { opacity: 1; transform: translateX(0); }
}
@keyframes cksUsedPulse {
    0% { box-shadow: 0 0 0 rgba(34, 197, 94, 0.5); border-color: rgba(34, 197, 94, 0.7); }
    100% { box-shadow: 0 0 0 rgba(34, 197, 94, 0); }
}

/* Reservas */
.cks-res-list { display: flex; flex-wrap: wrap; gap: 9px; }
.cks-res-card {
    min-width: 62px;
    padding: 7px 10px;
    border-radius: 7px;
    display: flex;
    flex-direction: column;
    gap: 2px;
    background: rgba(8, 14, 27, 0.85);
    border: 1px solid rgba(84, 130, 255, 0.16);
    opacity: 0;
    animation: cksListIn 0.45s ease forwards;
}
.cks-res-num {
    font-family: 'Russo One', sans-serif;
    font-size: 0.98rem;
    color: #dbe6ff;
    letter-spacing: 0.5px;
}
.cks-res-tag { font-size: 0.58rem; letter-spacing: 1.6px; color: #6b7c99; }

/* Título de carrera */
.cks-race-title {
    display: inline-flex;
    align-items: baseline;
    gap: 14px;
    margin: 0 0 20px;
    padding: 8px 30px;
    border-radius: 14px;
    background: linear-gradient(180deg, rgba(47, 107, 255, 0.22), rgba(13, 28, 60, 0.45));
    border: 1px solid rgba(96, 146, 255, 0.5);
    box-shadow: 0 0 26px rgba(47, 107, 255, 0.25), inset 0 0 18px rgba(47, 107, 255, 0.15);
    font-family: 'Montserrat', sans-serif;
    font-style: italic;
    font-weight: 800;
    font-size: 2.35rem;
    letter-spacing: 2px;
    text-transform: uppercase;
    text-shadow: none;
    animation: cksTitleFloat 4.5s ease-in-out infinite;
}
.cks-race-title .cks-race-word { color: #eef3ff; text-shadow: none; }
.cks-race-title .cks-race-num { color: #f2c400; text-shadow: 0 0 22px rgba(242, 196, 0, 0.6); }
@keyframes cksTitleFloat {
    0%, 100% { transform: translateY(0); }
    50% { transform: translateY(-4px); }
}

/* Tarjetas */
.cks-cards { gap: 18px 20px; }
.cks-pilot-card {
    padding: 12px 14px 14px;
    min-height: 132px;
    gap: 10px;
    justify-content: flex-start;
    border-radius: 12px;
    background: linear-gradient(180deg, #0d1830 0%, #0a1224 100%);
    border: 1px solid rgba(84, 130, 255, 0.28);
    box-shadow: 0 10px 26px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.03);
}
.cks-pilot-card.cks-revealed {
    border-color: rgba(96, 146, 255, 0.8);
    box-shadow: 0 0 24px rgba(47, 107, 255, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.05);
}
.cks-pilot-name {
    font-family: 'Montserrat', sans-serif;
    font-weight: 800;
    font-size: 1.02rem;
    letter-spacing: 0.6px;
    color: #eef3ff;
    margin-bottom: 0;
}
.cks-kart-slot {
    height: 72px;
    font-size: 2.2rem;
    border-radius: 8px;
    background: #050a14;
    border: 1px solid rgba(84, 130, 255, 0.22);
}
.cks-kart-list-item { height: 72px; }
.cks-kart-pending { color: #3a5688; }
.cks-dots { font-size: 1.9rem; letter-spacing: 5px; }

/* Carreras ya sorteadas */
.cks-past {
    min-height: 0;
    padding: 16px 20px 18px;
    border-radius: 16px;
    background: linear-gradient(180deg, rgba(13, 22, 40, 0.96), rgba(9, 16, 30, 0.96));
    border: 1px solid rgba(84, 130, 255, 0.18);
}
.cks-past-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    margin-bottom: 14px;
}
.cks-past-label {
    display: inline-flex;
    align-items: center;
    gap: 9px;
    margin: 0;
    font-family: 'Montserrat', sans-serif;
    font-weight: 800;
    font-size: 1rem;
    letter-spacing: 1.5px;
    text-transform: uppercase;
    color: #eef3ff;
}
.cks-past-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: #f2c400;
    box-shadow: 0 0 10px rgba(242, 196, 0, 0.9);
    animation: cksLivePulse 2s ease-in-out infinite;
}
.cks-past-hint { font-size: 0.76rem; color: #7f90ad; letter-spacing: 0.4px; }
.cks-past-hint kbd {
    background: #0b1426;
    border: 1px solid rgba(84, 130, 255, 0.3);
    border-bottom-width: 2px;
    border-radius: 5px;
    padding: 2px 7px;
    font-family: ui-monospace, monospace;
    font-size: 0.72rem;
    color: #bcd4ff;
}
.cks-past-list { display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px; }
.cks-past-list .cks-past-race:only-child { grid-column: 1 / -1; }
.cks-past-race {
    padding: 12px 16px 14px;
    border-radius: 12px;
    background: linear-gradient(180deg, rgba(11, 19, 35, 0.92), rgba(8, 14, 27, 0.92));
    border: 1px solid rgba(84, 130, 255, 0.2);
    animation: cksSlideUp 0.5s ease both;
}
.cks-past-racehead { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; }
.cks-past-title {
    font-family: 'Montserrat', sans-serif;
    font-weight: 800;
    font-style: italic;
    font-size: 0.95rem;
    letter-spacing: 1.2px;
    text-transform: uppercase;
    color: #3b82f6;
}
.cks-past-done {
    font-size: 0.58rem;
    font-weight: 800;
    letter-spacing: 1px;
    text-transform: uppercase;
    color: #39d98a;
    background: rgba(34, 197, 94, 0.12);
    border: 1px solid rgba(34, 197, 94, 0.4);
    border-radius: 6px;
    padding: 3px 8px;
}
.cks-past-rows { display: grid; grid-template-columns: repeat(2, 1fr); gap: 6px 20px; }
.cks-past-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 6px 8px;
    border-radius: 6px;
    background: rgba(6, 11, 21, 0.45);
    opacity: 0;
    animation: cksRowIn 0.4s ease forwards;
}
.cks-past-name {
    font-size: 0.86rem;
    font-weight: 600;
    color: #cbd7ee;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}
.cks-past-kart {
    flex: none;
    min-width: 26px;
    text-align: center;
    font-family: 'Russo One', sans-serif;
    font-size: 0.9rem;
    color: #f2c400;
    background: rgba(242, 196, 0, 0.08);
    border: 1px solid rgba(242, 196, 0, 0.45);
    border-radius: 5px;
    padding: 2px 7px;
}

/* Resumen */
.cks-summary-grid { gap: 18px; }
.cks-summary-race {
    padding: 16px 18px;
    border-radius: 16px;
    background: linear-gradient(180deg, rgba(13, 22, 40, 0.96), rgba(9, 16, 30, 0.96));
    border: 1px solid rgba(84, 130, 255, 0.22);
    animation: cksSlideUp 0.6s ease forwards;
}
.cks-summary-rows { display: grid; grid-template-columns: repeat(2, 1fr); gap: 7px 18px; overflow: visible; }
.cks-summary-rows .cks-past-row { padding: 8px 10px; }
.cks-summary-rows .cks-past-name { font-size: 0.95rem; }
.cks-summary-rows .cks-past-kart { font-size: 1rem; min-width: 30px; }

/* Cuenta atrás: logo nuevo (JPEG con fondo negro, se funde con screen) */
.cks-logo {
    width: auto;
    height: auto;
    max-width: 620px;
    padding: 0;
    border-radius: 0;
    object-fit: contain;
    background: none;
    border: none;
    box-shadow: none;
    mix-blend-mode: screen;
}

/* ===== Transición cuenta atrás -> sorteo (equilibrada) ===== */
.cks-draw { animation: cksDrawEnter 0.55s cubic-bezier(0.2, 0.9, 0.25, 1) both; }
@keyframes cksDrawEnter {
    0% { opacity: 0; transform: scale(1.03); filter: blur(4px); }
    100% { opacity: 1; transform: scale(1); filter: blur(0); }
}
.cks-draw::after {
    content: '';
    position: absolute;
    inset: 0;
    z-index: 3;
    pointer-events: none;
    background: linear-gradient(105deg, transparent 36%, rgba(140, 190, 255, 0.12) 48%, rgba(255, 255, 255, 0.08) 52%, transparent 64%);
    transform: translateX(-130%);
    animation: cksDrawSweep 0.8s ease-out 0.05s both;
}
@keyframes cksDrawSweep { to { transform: translateX(130%); } }

.cks-launch {
    position: absolute;
    inset: 0;
    z-index: 30;
    overflow: hidden;
    pointer-events: none;
    animation: cksLaunchOut 0.72s ease-out both;
}
@keyframes cksLaunchOut {
    0%, 68% { opacity: 1; }
    100% { opacity: 0; }
}
.cks-launch-flash {
    position: absolute;
    inset: 0;
    background: radial-gradient(circle at 50% 50%, rgba(226, 238, 255, 0.9) 0%, rgba(120, 175, 255, 0.5) 22%, rgba(47, 107, 255, 0) 62%);
    opacity: 0;
    animation: cksLaunchFlash 0.6s ease-out forwards;
}
@keyframes cksLaunchFlash {
    0% { opacity: 0; transform: scale(0.5); }
    22% { opacity: 0.7; }
    100% { opacity: 0; transform: scale(1.45); }
}
.cks-launch-ring {
    position: absolute;
    left: 50%;
    top: 50%;
    width: 300px;
    height: 300px;
    margin: -150px 0 0 -150px;
    border-radius: 50%;
    border: 2px solid rgba(150, 195, 255, 0.7);
    box-shadow: 0 0 26px rgba(120, 180, 255, 0.45);
    animation: cksShockwave 0.65s cubic-bezier(0.2, 0.7, 0.3, 1) forwards;
}
@keyframes cksShockwave {
    0% { opacity: 0.55; transform: scale(0.4); }
    100% { opacity: 0; transform: scale(3.1); }
}

/* ===== Resumen: 3 columnas (una por carrera), 1 columna de pilotos ===== */
.cks-summary-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 20px;
    flex: 1;
    min-height: 0;
}
.cks-summary-race {
    position: relative;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    gap: 10px;
    min-height: 0;
    padding: 16px 18px;
    border-radius: 16px;
    background: linear-gradient(180deg, rgba(13, 22, 40, 0.96), rgba(9, 16, 30, 0.96));
    border: 1px solid rgba(84, 130, 255, 0.22);
    box-shadow: 0 18px 40px rgba(0, 0, 0, 0.4);
    animation: cksSlideUp 0.6s ease forwards;
}
.cks-summary-racebar {
    display: flex;
    align-items: center;
    gap: 12px;
    flex: none;
}
.cks-summary-cards {
    display: flex;
    flex-direction: column;
    gap: 8px;
    flex: 1;
    min-height: 0;
}
.cks-summary-card {
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    flex: 1;
    min-width: 0;
    min-height: 0;
    padding: 8px 14px;
    border-radius: 10px;
    background: linear-gradient(180deg, rgba(11, 19, 35, 0.95), rgba(8, 14, 27, 0.95));
    border: 1px solid rgba(84, 130, 255, 0.22);
    box-shadow: 0 6px 16px rgba(0, 0, 0, 0.3);
    opacity: 0;
    animation: cksSlideUp 0.45s ease forwards;
    transition: border-color 0.3s ease, box-shadow 0.3s ease;
}
.cks-summary-card:hover {
    border-color: rgba(96, 146, 255, 0.6);
    box-shadow: 0 0 20px rgba(47, 107, 255, 0.35);
}
.cks-summary-cardname {
    font-family: 'Montserrat', sans-serif;
    font-weight: 800;
    font-size: 1.02rem;
    line-height: 1.15;
    letter-spacing: 0.4px;
    color: #eef3ff;
    text-align: left;
    text-transform: uppercase;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    min-width: 0;
}
.cks-summary-cardkart {
    flex: none;
    font-family: 'Russo One', sans-serif;
    font-size: 1.8rem;
    line-height: 1;
    color: #f2c400;
    background: rgba(242, 196, 0, 0.08);
    border: 1px solid rgba(242, 196, 0, 0.45);
    border-radius: 7px;
    padding: 3px 13px;
    text-shadow: 0 0 18px rgba(242, 196, 0, 0.45);
}

/* ===== Entrada escalonada del sorteo ===== */
.cks-draw { animation: cksDrawEnter 0.45s cubic-bezier(0.2, 0.9, 0.25, 1) backwards; }
@keyframes cksDrawEnter {
    0% { opacity: 0; transform: scale(1.02); filter: blur(3px); }
    100% { opacity: 1; transform: scale(1); filter: blur(0); }
}
.cks-draw::after { animation-delay: 0.75s; animation-duration: 0.7s; }
.cks-draw .cks-topbar { animation: cksEnterDown 0.4s cubic-bezier(0.2, 0.9, 0.25, 1) 0.08s backwards; }
.cks-race-title { animation: cksEnterPop 0.45s cubic-bezier(0.2, 0.9, 0.25, 1) 0.34s both, cksTitleFloat 4.5s ease-in-out 1.1s infinite; }
.cks-panel-karts { animation: cksEnterLeft 0.45s cubic-bezier(0.2, 0.9, 0.25, 1) 0.24s both; }
.cks-panel-reservas { animation: cksEnterLeft 0.45s cubic-bezier(0.2, 0.9, 0.25, 1) 0.46s both; }
.cks-past { animation: cksEnterUp 0.45s cubic-bezier(0.2, 0.9, 0.25, 1) 0.72s both; }
.cks-launch-ring { animation-delay: 0.12s; }
@keyframes cksEnterDown {
    from { opacity: 0; transform: translateY(-16px); }
    to { opacity: 1; transform: translateY(0); }
}
@keyframes cksEnterLeft {
    from { opacity: 0; transform: translateX(-24px); }
    to { opacity: 1; transform: translateX(0); }
}
@keyframes cksEnterUp {
    from { opacity: 0; transform: translateY(24px); }
    to { opacity: 1; transform: translateY(0); }
}
@keyframes cksEnterPop {
    from { opacity: 0; transform: scale(0.9); }
    to { opacity: 1; transform: scale(1); }
}
`;
