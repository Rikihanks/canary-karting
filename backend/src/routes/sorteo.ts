import { Router, Request, Response } from 'express';
import db from '../db.js';
import { config } from '../config.js';
import type { ApiResponse } from '../types.js';

const router = Router();

const TOTAL_RACES = 3;
const TOTAL_PILOTS = 10;

interface PilotoRefPayload {
    name?: string;
    team?: string | null;
    division?: number;
    season?: string;
}

interface AsignacionPayload {
    nombre?: string;
    kart?: string;
    orden?: number;
    piloto?: PilotoRefPayload | null;
}

interface CarreraPayload {
    numero?: number;
    asignaciones?: AsignacionPayload[];
}

interface SorteoPayload {
    idempotencyKey?: string;
    division?: number;
    season?: string;
    karts?: string[];
    reservas?: string[];
    carreras?: CarreraPayload[];
}

const isNumeric = (value: string): boolean => /^\d+$/.test(value);

function validatePayload(body: SorteoPayload): string | null {
    if (!body || typeof body !== 'object') return 'Payload inválido';
    if (!body.idempotencyKey || typeof body.idempotencyKey !== 'string' || !body.idempotencyKey.trim()) {
        return 'Falta idempotencyKey';
    }
    if (!Number.isInteger(body.division) || (body.division as number) < 1) {
        return 'division debe ser un entero positivo';
    }

    const karts = body.karts;
    if (!Array.isArray(karts) || karts.length !== TOTAL_PILOTS) {
        return `Deben enviarse ${TOTAL_PILOTS} karts`;
    }
    const kartStrings = karts.map(k => String(k).trim());
    if (kartStrings.some(k => !isNumeric(k))) return 'Todos los karts deben ser numéricos';
    if (new Set(kartStrings).size !== kartStrings.length) return 'Los karts no pueden repetirse';

    const reservas = body.reservas ?? [];
    if (!Array.isArray(reservas)) return 'reservas debe ser un array';
    if (reservas.map(r => String(r).trim()).some(r => !isNumeric(r))) {
        return 'Las reservas deben ser numéricas';
    }

    const carreras = body.carreras;
    if (!Array.isArray(carreras) || carreras.length !== TOTAL_RACES) {
        return `Deben enviarse ${TOTAL_RACES} carreras`;
    }
    const numeros = carreras.map(c => c.numero);
    if (numeros.some(n => !Number.isInteger(n) || (n as number) < 1 || (n as number) > TOTAL_RACES)) {
        return 'Cada carrera debe tener un número entre 1 y 3';
    }
    if (new Set(numeros).size !== TOTAL_RACES) return 'Los números de carrera deben ser únicos';

    for (const carrera of carreras) {
        const asignaciones = carrera.asignaciones;
        if (!Array.isArray(asignaciones) || asignaciones.length !== TOTAL_PILOTS) {
            return `La carrera ${carrera.numero} debe tener ${TOTAL_PILOTS} asignaciones`;
        }
        const ordenes = asignaciones.map(a => a.orden);
        if (ordenes.some(o => !Number.isInteger(o) || (o as number) < 1 || (o as number) > TOTAL_PILOTS)) {
            return `Órdenes inválidos en la carrera ${carrera.numero}`;
        }
        if (new Set(ordenes).size !== TOTAL_PILOTS) return `Órdenes duplicados en la carrera ${carrera.numero}`;

        const kartNums = asignaciones.map(a => String(a.kart ?? '').trim());
        if (kartNums.some(k => !isNumeric(k))) return `Karts inválidos en la carrera ${carrera.numero}`;
        if (new Set(kartNums).size !== TOTAL_PILOTS) return `Karts duplicados en la carrera ${carrera.numero}`;

        if (asignaciones.some(a => !a.nombre || !String(a.nombre).trim())) {
            return `Hay pilotos sin nombre en la carrera ${carrera.numero}`;
        }
    }

    return null;
}

function loadSorteo(id: number) {
    const sorteo = db.prepare('SELECT * FROM sorteos WHERE id = ?').get(id) as Record<string, unknown> | undefined;
    if (!sorteo) return null;

    const carreras = db.prepare('SELECT * FROM sorteo_carreras WHERE sorteo_id = ? ORDER BY numero').all(id) as Record<string, unknown>[];
    const asignaciones = db.prepare(
        `SELECT * FROM sorteo_asignaciones
         WHERE carrera_id IN (SELECT id FROM sorteo_carreras WHERE sorteo_id = ?)
         ORDER BY carrera_id, orden`
    ).all(id) as Record<string, unknown>[];

    return {
        ...sorteo,
        karts: JSON.parse(String(sorteo.karts_json || '[]')),
        reservas: JSON.parse(String(sorteo.reservas_json || '[]')),
        carreras: carreras.map(c => ({
            ...c,
            asignaciones: asignaciones.filter(a => Number(a.carrera_id) === Number(c.id)),
        })),
    };
}

router.post('/api/v3/sorteo', (req: Request, res: Response) => {
    if (!config.enableV3) {
        return res.status(503).json({ success: false, error: 'V3 API is currently disabled' } satisfies ApiResponse);
    }

    const body = req.body as SorteoPayload;
    const validationError = validatePayload(body);
    if (validationError) {
        return res.status(400).json({ success: false, error: validationError } satisfies ApiResponse);
    }

    const payload = body as Required<Pick<SorteoPayload, 'idempotencyKey' | 'division' | 'karts' | 'carreras'>> & SorteoPayload;

    try {
        const save = db.transaction(() => {
            const existing = db.prepare('SELECT id FROM sorteos WHERE idempotency_key = ?')
                .get(payload.idempotencyKey) as { id: number } | undefined;
            if (existing) {
                return { id: existing.id, alreadyExists: true };
            }

            const karts = (payload.karts || []).map(k => String(k).trim());
            const reservas = (payload.reservas || []).map(r => String(r).trim());

            const inserted = db.prepare(
                `INSERT INTO sorteos (division, season, idempotency_key, karts_json, reservas_json)
                 VALUES (?, ?, ?, ?, ?)`
            ).run(
                payload.division,
                payload.season || '2026',
                payload.idempotencyKey,
                JSON.stringify(karts),
                JSON.stringify(reservas)
            );
            const sorteoId = Number(inserted.lastInsertRowid);

            const insertCarrera = db.prepare('INSERT INTO sorteo_carreras (sorteo_id, numero) VALUES (?, ?)');
            const insertAsignacion = db.prepare(
                `INSERT INTO sorteo_asignaciones
                 (carrera_id, piloto_nombre, piloto_team, piloto_division, piloto_season, nombre, kart_numero, orden)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
            );

            for (const carrera of (payload.carreras || []).slice().sort((a, b) => Number(a.numero) - Number(b.numero))) {
                const carreraInsert = insertCarrera.run(sorteoId, Number(carrera.numero));
                const carreraId = Number(carreraInsert.lastInsertRowid);
                for (const asignacion of carrera.asignaciones || []) {
                    const piloto = asignacion.piloto || null;
                    insertAsignacion.run(
                        carreraId,
                        piloto?.name ?? null,
                        piloto?.team ?? null,
                        piloto?.division ?? null,
                        piloto?.season ?? null,
                        String(asignacion.nombre || '').trim(),
                        String(asignacion.kart || '').trim(),
                        Number(asignacion.orden)
                    );
                }
            }

            return { id: sorteoId, alreadyExists: false };
        });

        const result = save();
        const saved = loadSorteo(result.id);
        return res.status(result.alreadyExists ? 200 : 201).json({
            success: true,
            data: saved,
            message: result.alreadyExists ? 'Sorteo ya guardado' : 'Sorteo guardado',
        } satisfies ApiResponse);
    } catch (error) {
        // Concurrent request with the same idempotency key: return the stored one.
        try {
            const existing = db.prepare('SELECT id FROM sorteos WHERE idempotency_key = ?')
                .get(payload.idempotencyKey) as { id: number } | undefined;
            if (existing) {
                return res.json({ success: true, data: loadSorteo(existing.id), message: 'Sorteo ya guardado' } satisfies ApiResponse);
            }
        } catch {
            // fall through to the generic error response
        }
        return res.status(500).json({ success: false, error: (error as Error).message } satisfies ApiResponse);
    }
});

const normalizeName = (value: unknown): string => String(value ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();

router.get('/api/v3/sorteo/pilot', (req: Request, res: Response) => {
    const target = normalizeName(typeof req.query.name === 'string' ? req.query.name : '');
    if (!target) {
        return res.status(400).json({ success: false, error: 'Falta name' } satisfies ApiResponse);
    }
    const season = typeof req.query.season === 'string' ? req.query.season.trim() : '';

    try {
        const sorteos = (season
            ? db.prepare('SELECT id, division, season, created_at FROM sorteos WHERE season = ? ORDER BY created_at DESC, id DESC').all(season)
            : db.prepare('SELECT id, division, season, created_at FROM sorteos ORDER BY created_at DESC, id DESC').all()) as Array<Record<string, unknown>>;

        const data: Array<Record<string, unknown>> = [];
        for (const row of sorteos) {
            const sorteo = loadSorteo(Number(row.id));
            if (!sorteo) continue;

            const carreras: Array<{ numero: unknown; kart: unknown; nombre: unknown }> = [];
            for (const carrera of (sorteo.carreras as Array<{ numero: unknown; asignaciones?: Record<string, unknown>[] }>)) {
                const mine = (carrera.asignaciones || []).find(asignacion => (
                    normalizeName(asignacion.nombre) === target
                    || normalizeName(asignacion.piloto_nombre) === target
                ));
                if (mine) {
                    carreras.push({
                        numero: carrera.numero,
                        kart: mine.kart_numero,
                        nombre: mine.nombre,
                    });
                }
            }

            if (carreras.length > 0) {
                data.push({
                    sorteo_id: Number(row.id),
                    division: row.division,
                    season: row.season,
                    created_at: row.created_at,
                    carreras,
                });
            }
        }

        // Solo el sorteo más reciente de cada fecha (si hubo varios ese día).
        const seenDates = new Set<string>();
        const uniqueData = data.filter(item => {
            const dateKey = String(item.created_at || '').slice(0, 10);
            if (seenDates.has(dateKey)) return false;
            seenDates.add(dateKey);
            return true;
        });

        return res.json({ success: true, data: uniqueData } satisfies ApiResponse);
    } catch (error) {
        return res.status(500).json({ success: false, error: (error as Error).message } satisfies ApiResponse);
    }
});

router.get('/api/v3/sorteo/divisions', (_req: Request, res: Response) => {
    try {
        const rows = db.prepare(
            `SELECT s.division, s.created_at, s.id AS sorteo_id
             FROM sorteos s
             JOIN (SELECT division, MAX(id) AS id FROM sorteos GROUP BY division) latest ON latest.id = s.id
             ORDER BY s.division ASC`
        ).all() as Record<string, unknown>[];
        return res.json({ success: true, data: rows } satisfies ApiResponse);
    } catch (error) {
        return res.status(500).json({ success: false, error: (error as Error).message } satisfies ApiResponse);
    }
});

router.get('/api/v3/sorteo/latest', (req: Request, res: Response) => {
    const raw = req.query.division;
    let division: number | null = null;
    if (raw !== undefined) {
        division = Number(raw);
        if (!Number.isInteger(division) || division < 1) {
            return res.status(400).json({ success: false, error: 'division inválida' } satisfies ApiResponse);
        }
    }

    try {
        const row = (division !== null
            ? db.prepare('SELECT id FROM sorteos WHERE division = ? ORDER BY id DESC LIMIT 1').get(division)
            : db.prepare('SELECT id FROM sorteos ORDER BY id DESC LIMIT 1').get()) as { id: number } | undefined;

        if (!row) {
            return res.json({ success: true, data: null } satisfies ApiResponse);
        }
        return res.json({ success: true, data: loadSorteo(Number(row.id)) } satisfies ApiResponse);
    } catch (error) {
        return res.status(500).json({ success: false, error: (error as Error).message } satisfies ApiResponse);
    }
});

router.get('/api/v3/sorteo/:id', (req: Request, res: Response) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
        return res.status(400).json({ success: false, error: 'id inválido' } satisfies ApiResponse);
    }
    try {
        const sorteo = loadSorteo(id);
        if (!sorteo) return res.status(404).json({ success: false, error: 'Sorteo no encontrado' } satisfies ApiResponse);
        return res.json({ success: true, data: sorteo } satisfies ApiResponse);
    } catch (error) {
        return res.status(500).json({ success: false, error: (error as Error).message } satisfies ApiResponse);
    }
});

router.get('/api/v3/sorteo', (req: Request, res: Response) => {
    const key = typeof req.query.idempotencyKey === 'string' ? req.query.idempotencyKey : '';
    if (!key) {
        return res.status(400).json({ success: false, error: 'Falta idempotencyKey' } satisfies ApiResponse);
    }
    try {
        const row = db.prepare('SELECT id FROM sorteos WHERE idempotency_key = ?').get(key) as { id: number } | undefined;
        if (!row) return res.status(404).json({ success: false, error: 'Sorteo no encontrado' } satisfies ApiResponse);
        return res.json({ success: true, data: loadSorteo(row.id) } satisfies ApiResponse);
    } catch (error) {
        return res.status(500).json({ success: false, error: (error as Error).message } satisfies ApiResponse);
    }
});

export default router;
