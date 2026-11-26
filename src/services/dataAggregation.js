// Aggregation engine - imports backendService dynamically to avoid circular deps

const POINTS_SYSTEM = {
    1: 25,
    2: 18,
    3: 15,
    4: 12,
    5: 10,
    6: 8,
    7: 6,
    8: 4,
    9: 2,
    10: 1
};

const POLE_POINTS = 1;
const WIN_BONUS = 0;
const FAST_LAP_POINTS = 1;

// ==========================================
// AGGREGATION ENGINE
// ==========================================

let aggregationCache = null;

async function buildAggregatedData() {
    let pilotsData = [];
    let resultsData = [];
    let teamsMeta = [];

    const { getBackendData } = await import('./backendService');
    const backendResponse = await getBackendData();

    if (!backendResponse.success) {
        throw new Error('V3 backend error: ' + (backendResponse.error || 'Unknown'));
    }

    pilotsData = backendResponse.data.pilots;
    resultsData = backendResponse.data.results;
    teamsMeta = backendResponse.data.teams;

    const pilotsMap = new Map();
    const teamsMap = new Map();

    const normalizeName = (name) => name ? name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim() : "";

    // Helper to generate unique pilot keys based on our new constraint
    const getPilotKey = (p) => `${p.name || ''}_${p.team || ''}_${p.division || 0}_${p.season || ''}`;

    // 1. Initialize Pilots Map from Pilotos_V2
    pilotsData.forEach(p => {
        const key = getPilotKey(p);
        pilotsMap.set(key, {
            name: p.name,
            team: p.team,
            photo: p.photo,
            division: p.division,
            season: p.season,
            championship: p.championship,
            dotdTimes: p.dotdTimes,
            activo: p.activo !== undefined ? (parseInt(p.activo) !== 0) : true,
            puntos_ajuste: parseInt(p.puntos_ajuste) || 0,
            points: parseInt(p.puntos_ajuste) || 0,
            podiums: 0,
            poles: 0,
            wins: 0,
            investigating: 0,
            sanciones: 0,
            amonestaciones: 0,
            descalificaciones: 0,
        });
    });

    // 2. Initialize Teams Map
    Array.from(pilotsMap.values()).forEach(p => {
        const teamKey = `${p.team}_${p.division}_${p.season}`;
        if (!teamsMap.has(teamKey)) {
            const meta = teamsMeta.find(t => t.name.toLowerCase() === p.team.toLowerCase());
            p.teamLogo = meta ? meta.logo : "";
            teamsMap.set(teamKey, {
                name: p.team,
                points: 0,
                logo: meta ? meta.logo : "",
                podiums: 0,
                poles: 0,
                wins: 0,
                division: p.division,
                pilots: [],
                season: p.season
            });
        } else {
            const tState = teamsMap.get(teamKey);
            p.teamLogo = tState.logo;
        }
        const tState = teamsMap.get(teamKey);

        // Add manual points to both pilot and team initial state
        if (p.puntos_ajuste) {
            tState.points += p.puntos_ajuste;
        }

        // Add to team pilot list only if active
        if (p.activo !== false && !tState.pilots.includes(p.name)) {
            tState.pilots.push(p.name);
        }
    });

    // 3. Process Race Results with Business Rules for Substitutions
    const dqFlRaceKeys = new Set();

    resultsData.forEach((r) => {
        if (r.descalificacion == 1 && r.es_vuelta_rapida) {
            dqFlRaceKeys.add(`${r.id_circuito}|${r.date}|${r.division}`);
        }
    });

    resultsData.forEach((r, idx) => {
        // Find the pilot in the right division and season
        // If season/temporada is null/missing (common in V3 experimental entries), default to '2026'
        const rPilotNorm = normalizeName(r.pilot);
        const rSeason = (r.temporada || r.season || "2026").toString();

        // MATCHING LOGIC:
        // 1. Try to find pilot in SAME division (priority)
        let actingPilot = Array.from(pilotsMap.values()).find(p =>
            normalizeName(p.name) === rPilotNorm &&
            p.division.toString() === r.division.toString() &&
            (p.season || "2026").toString() === rSeason
        );

        // 2. FALLBACK: Find pilot in ANY division for this season (if they moved divisions)
        if (!actingPilot) {
            actingPilot = Array.from(pilotsMap.values()).find(p =>
                normalizeName(p.name) === rPilotNorm &&
                (p.season || "2026").toString() === rSeason
            );
        }

        let replacedPilot = null;
        if (r.replaces) {
            const rReplacesNorm = normalizeName(r.replaces);
            // 1. Same division priority
            replacedPilot = Array.from(pilotsMap.values()).find(p =>
                normalizeName(p.name) === rReplacesNorm &&
                p.division.toString() === r.division.toString() &&
                (p.season || "2026").toString() === rSeason
            );

            // 2. Fallback to any division
            if (!replacedPilot) {
                replacedPilot = Array.from(pilotsMap.values()).find(p =>
                    normalizeName(p.name) === rReplacesNorm &&
                    (p.season || "2026").toString() === rSeason
                );
            }
        }

        if (!actingPilot && !replacedPilot) return;

        // Calculate points for this result
        let pts = 0;
        if (r.descalificacion != 1) {
            if (POINTS_SYSTEM[r.pos_final]) pts += POINTS_SYSTEM[r.pos_final];
            if (r.pos_final === 1) pts += WIN_BONUS;
            if (r.pos_clasificacion === 1) pts += POLE_POINTS;
            if (r.es_vuelta_rapida) pts += FAST_LAP_POINTS;
        }

        // Determine target team key
        const pilotForTeam = replacedPilot || actingPilot;
        const teamKey = `${pilotForTeam.team}_${pilotForTeam.division}_${pilotForTeam.season}`;
        const tState = teamsMap.get(teamKey);

        const dq = r.descalificacion == 1;

        if (replacedPilot) {
            if (tState && !dq) {
                tState.points += pts;
                if (r.pos_final === 1) tState.wins += 1;
                if (r.pos_final > 0 && r.pos_final <= 3) tState.podiums += 1;
                if (r.pos_clasificacion === 1) tState.poles += 1;
            }
            if (actingPilot && r.investigating === 1) actingPilot.investigating = 1;
            if (actingPilot && r.sancion == 1) actingPilot.sanciones += 1;
            if (actingPilot && r.amonestacion == 1) actingPilot.amonestaciones += 1;
            if (actingPilot && r.descalificacion == 1) actingPilot.descalificaciones += 1;

        } else if (actingPilot) {
            if (!dq) {
                actingPilot.points += pts;
                if (r.pos_final === 1) actingPilot.wins += 1;
                if (r.pos_final > 0 && r.pos_final <= 3) actingPilot.podiums += 1;
                if (r.pos_clasificacion === 1) actingPilot.poles += 1;
            }
            if (r.investigating === 1) actingPilot.investigating = 1;
            if (r.sancion == 1) actingPilot.sanciones += 1;
            if (r.amonestacion == 1) actingPilot.amonestaciones += 1;
            if (r.descalificacion == 1) actingPilot.descalificaciones += 1;

            if (tState && !dq) {
                tState.points += pts;
                if (r.pos_final === 1) tState.wins += 1;
                if (r.pos_final > 0 && r.pos_final <= 3) tState.podiums += 1;
                if (r.pos_clasificacion === 1) tState.poles += 1;
            }
        }
    });

    // Reassign fastest lap point when the original FL pilot was disqualified
    if (dqFlRaceKeys.size > 0) {
        dqFlRaceKeys.forEach(raceKey => {
            const [id_circuito, date, division] = raceKey.split('|');
            const raceResults = resultsData.filter(r =>
                r.id_circuito === id_circuito &&
                r.date === date &&
                r.division == division &&
                r.descalificacion != 1 &&
                r.tiempo_vuelta && r.tiempo_vuelta.trim() !== '' && r.tiempo_vuelta.toLowerCase() !== 'n/a'
            );

            if (raceResults.length === 0) return;

            let best = null;
            let bestSeconds = Infinity;
            raceResults.forEach(r => {
                const timeStr = r.tiempo_vuelta.replace(',', '.');
                let seconds = Infinity;
                if (timeStr.includes(':')) {
                    const parts = timeStr.split(':');
                    seconds = parseFloat(parts[0]) * 60 + parseFloat(parts[1]);
                } else {
                    seconds = parseFloat(timeStr);
                }
                if (!isNaN(seconds) && seconds > 0 && seconds < bestSeconds) {
                    bestSeconds = seconds;
                    best = r;
                }
            });

            if (!best) return;

            const rSeason = (best.temporada || best.season || "2026").toString();
            const pilotNorm = normalizeName(best.pilot);
            const flPilot = Array.from(pilotsMap.values()).find(p =>
                normalizeName(p.name) === pilotNorm &&
                (p.season || "2026").toString() === rSeason
            );
            if (!flPilot) return;

            flPilot.points += FAST_LAP_POINTS;
            const teamKey = `${flPilot.team}_${flPilot.division}_${flPilot.season}`;
            const tState = teamsMap.get(teamKey);
            if (tState) tState.points += FAST_LAP_POINTS;
        });
    }

    aggregationCache = { pilotsMap, teamsMap, resultsData };
    return aggregationCache;
}

export async function getLeaderboardData(skipCache = false) {
    if (!aggregationCache || skipCache) {
        await buildAggregatedData();
    }
    // Devolvemos solo los pilotos cargados como activos
    return Array.from(aggregationCache.pilotsMap.values()).filter(p => p.activo !== false);
}

export async function getTeamsData(skipCache = false) {
    if (!aggregationCache || skipCache) {
        await buildAggregatedData();
    }
    return Array.from(aggregationCache.teamsMap.values());
}

export async function getResultsData(skipCache = false) {
    if (!aggregationCache || skipCache) {
        await buildAggregatedData();
    }
    return aggregationCache.resultsData;
}
