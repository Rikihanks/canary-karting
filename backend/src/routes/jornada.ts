import { Router, Request, Response } from 'express';
import db from '../db.js';
import { config } from '../config.js';
import type { ApiResponse } from '../types.js';

const router = Router();

const TOTAL_PILOTS = 10;

type FaseKey = 'qualy' | 'carrera1' | 'carrera2';

interface PilotoJornadaPayload {
    orden: number;
    nombre: string;
    sustituye_a?: string | null;
    peso?: number | null;
}

interface PosicionPayload {
    orden: number;
    posicion: number;
    vuelta_rapida?: boolean;
}

interface DesempatePayload {
    orden: number;
    vuelta1_ms?: number | null;
    vuelta2_ms?: number | null;
    vuelta3_ms?: number | null;
}

interface JornadaPayload {
    sorteoId: number;
    fecha?: string | null;
    id_circuito?: string | null;
    pilotos: PilotoJornadaPayload[];
    posiciones?: {
        qualy?: PosicionPayload[];
        carrera1?: PosicionPayload[];
        carrera2?: PosicionPayload[];
    };
    desempates?: DesempatePayload[];
}

interface JornadaDTO {
    id: number;
    sorteo_id: number;
    division: number;
    season: string;
    fecha: string | null;
    id_circuito: string | null;
    created_at: string;
    updated_at: string;
    pilotos: Array<{ orden: number; nombre: string; sustituye_a: string | null; peso: number | null }>;
    posiciones: {
        qualy: Array<{ orden: number; posicion: number; vuelta_rapida: boolean }>;
        carrera1: Array<{ orden: number; posicion: number; vuelta_rapida: boolean }>;
        carrera2: Array<{ orden: number; posicion: number; vuelta_rapida: boolean }>;
    };
    desempates: Array<{ orden: number; vuelta1_ms: number | null; vuelta2_ms: number | null; vuelta3_ms: number | null }>;
}

const toNullableString = (value: unknown): string | null =>
    value === null || value === undefined ? null : String(value);

const toNullableNumber = (value: unknown): number | null =>
    value === null || value === undefined ? null : Number(value);

function loadJornada(id: number): JornadaDTO | null {
    const jornada = db.prepare('SELECT * FROM jornadas WHERE id = ?').get(id) as Record<string, unknown> | undefined;
    if (!jornada) return null;

    const pilotos = db.prepare('SELECT * FROM jornada_pilotos WHERE jornada_id = ? ORDER BY orden').all(id) as Record<string, unknown>[];
    const posiciones = db.prepare('SELECT * FROM jornada_posiciones WHERE jornada_id = ? ORDER BY fase, posicion').all(id) as Record<string, unknown>[];
    const desempates = db.prepare('SELECT * FROM jornada_desempates WHERE jornada_id = ? ORDER BY orden').all(id) as Record<string, unknown>[];

    const posicionesByFase: JornadaDTO['posiciones'] = {
        qualy: [],
        carrera1: [],
        carrera2: [],
    };

    for (const row of posiciones) {
        const fase = String(row.fase);
        if (fase === 'qualy' || fase === 'carrera1' || fase === 'carrera2') {
            posicionesByFase[fase].push({
                orden: Number(row.orden),
                posicion: Number(row.posicion),
                vuelta_rapida: Number(row.vuelta_rapida) === 1,
            });
        }
    }

    return {
        id: Number(jornada.id),
        sorteo_id: Number(jornada.sorteo_id),
        division: Number(jornada.division),
        season: String(jornada.season),
        fecha: toNullableString(jornada.fecha),
        id_circuito: toNullableString(jornada.id_circuito),
        created_at: String(jornada.created_at),
        updated_at: String(jornada.updated_at),
        pilotos: pilotos.map(p => ({
            orden: Number(p.orden),
            nombre: String(p.nombre),
            sustituye_a: toNullableString(p.sustituye_a),
            peso: toNullableNumber(p.peso),
        })),
        posiciones: posicionesByFase,
        desempates: desempates.map(d => ({
            orden: Number(d.orden),
            vuelta1_ms: toNullableNumber(d.vuelta1_ms),
            vuelta2_ms: toNullableNumber(d.vuelta2_ms),
            vuelta3_ms: toNullableNumber(d.vuelta3_ms),
        })),
    };
}

function validatePayload(body: JornadaPayload): string | null {
    if (!body || typeof body !== 'object') return 'Payload inválido';

    if (!Number.isInteger(body.sorteoId) || body.sorteoId < 1) {
        return 'sorteoId debe ser un entero positivo';
    }

    const pilotos = body.pilotos;
    if (!Array.isArray(pilotos) || pilotos.length < 1 || pilotos.length > TOTAL_PILOTS) {
        return `Deben enviarse entre 1 y ${TOTAL_PILOTS} pilotos`;
    }
    if (pilotos.some(p => !p || typeof p !== 'object')) return 'Cada piloto debe ser un objeto';

    const ordenes = pilotos.map(p => p.orden);
    for (const orden of ordenes) {
        if (!Number.isInteger(orden) || orden < 1 || orden > TOTAL_PILOTS) {
            return `El orden de cada piloto debe ser un entero entre 1 y ${TOTAL_PILOTS}`;
        }
    }
    if (new Set(ordenes).size !== ordenes.length) return 'Los órdenes de piloto no pueden repetirse';

    for (const piloto of pilotos) {
        if (typeof piloto.nombre !== 'string' || !piloto.nombre.trim()) {
            return 'Cada piloto debe tener un nombre';
        }
        if (piloto.peso !== undefined && piloto.peso !== null) {
            if (typeof piloto.peso !== 'number' || !(piloto.peso > 0 && piloto.peso < 300)) {
                return 'El peso debe ser mayor que 0 y menor que 300';
            }
        }
    }

    const ordenSet = new Set(ordenes);

    const posiciones = body.posiciones ?? {};
    const fases: FaseKey[] = ['qualy', 'carrera1', 'carrera2'];
    for (const fase of fases) {
        const items = posiciones[fase] ?? [];
        if (!Array.isArray(items)) return `posiciones.${fase} debe ser un array`;
        if (items.some(item => !item || typeof item !== 'object')) return `Elemento inválido en ${fase}`;

        const faseOrdenes = items.map(item => item.orden);
        for (const orden of faseOrdenes) {
            if (!Number.isInteger(orden) || orden < 1 || orden > TOTAL_PILOTS) {
                return `Orden inválido en ${fase}`;
            }
            if (!ordenSet.has(orden)) return `El orden ${orden} no existe en pilotos (${fase})`;
        }
        if (new Set(faseOrdenes).size !== faseOrdenes.length) return `Órdenes repetidos en ${fase}`;

        const fasePosiciones = items.map(item => item.posicion);
        for (const posicion of fasePosiciones) {
            if (!Number.isInteger(posicion) || posicion < 1 || posicion > TOTAL_PILOTS) {
                return `Posición inválida en ${fase}`;
            }
        }
        if (new Set(fasePosiciones).size !== fasePosiciones.length) return `Posiciones repetidas en ${fase}`;

        const vueltasRapidas = items.filter(item => Boolean(item.vuelta_rapida));
        if (fase === 'qualy' && vueltasRapidas.length > 0) {
            return 'No puede haber vuelta rápida en la qualy';
        }
        if (vueltasRapidas.length > 1) return `Solo puede haber una vuelta rápida en ${fase}`;
    }

    const desempates = body.desempates ?? [];
    if (!Array.isArray(desempates)) return 'desempates debe ser un array';
    if (desempates.some(d => !d || typeof d !== 'object')) return 'Elemento inválido en desempates';
    const desempateOrdenes = desempates.map(d => d.orden);
    if (new Set(desempateOrdenes).size !== desempateOrdenes.length) return 'Los órdenes de desempate no pueden repetirse';
    for (const desempate of desempates) {
        if (!Number.isInteger(desempate.orden) || !ordenSet.has(desempate.orden)) {
            return 'El orden de un desempate debe existir en pilotos';
        }
        const tiempos = [desempate.vuelta1_ms, desempate.vuelta2_ms, desempate.vuelta3_ms];
        for (const tiempo of tiempos) {
            if (tiempo !== undefined && tiempo !== null) {
                if (!Number.isInteger(tiempo) || tiempo <= 0) {
                    return 'Los tiempos de desempate deben ser enteros mayores que 0';
                }
            }
        }
    }

    return null;
}

router.get('/api/v3/jornada', (req: Request, res: Response) => {
    const sorteoId = Number(req.query.sorteoId);
    if (!Number.isInteger(sorteoId) || sorteoId < 1) {
        return res.status(400).json({ success: false, error: 'sorteoId inválido' } satisfies ApiResponse);
    }
    try {
        const row = db.prepare('SELECT id FROM jornadas WHERE sorteo_id = ?').get(sorteoId) as { id: number } | undefined;
        if (!row) return res.json({ success: true, data: null } satisfies ApiResponse);
        return res.json({ success: true, data: loadJornada(row.id) } satisfies ApiResponse);
    } catch (error) {
        return res.status(500).json({ success: false, error: (error as Error).message } satisfies ApiResponse);
    }
});

router.put('/api/v3/jornada', (req: Request, res: Response) => {
    if (!config.enableV3) {
        return res.status(503).json({ success: false, error: 'V3 API is currently disabled' } satisfies ApiResponse);
    }

    const body = req.body as JornadaPayload;
    const validationError = validatePayload(body);
    if (validationError) {
        return res.status(400).json({ success: false, error: validationError } satisfies ApiResponse);
    }

    try {
        const sorteo = db.prepare('SELECT id, division, season FROM sorteos WHERE id = ?')
            .get(body.sorteoId) as { id: number; division: number; season: string } | undefined;
        if (!sorteo) {
            return res.status(404).json({ success: false, error: 'Sorteo no encontrado' } satisfies ApiResponse);
        }

        const save = db.transaction(() => {
            const existing = db.prepare('SELECT id FROM jornadas WHERE sorteo_id = ?')
                .get(body.sorteoId) as { id: number } | undefined;

            let jornadaId: number;
            if (existing) {
                jornadaId = existing.id;
                db.prepare(
                    `UPDATE jornadas
                     SET fecha = ?, id_circuito = ?, updated_at = datetime('now')
                     WHERE id = ?`
                ).run(body.fecha ?? null, body.id_circuito ?? null, jornadaId);
            } else {
                const inserted = db.prepare(
                    `INSERT INTO jornadas (sorteo_id, division, season, fecha, id_circuito)
                     VALUES (?, ?, ?, ?, ?)`
                ).run(body.sorteoId, sorteo.division, sorteo.season, body.fecha ?? null, body.id_circuito ?? null);
                jornadaId = Number(inserted.lastInsertRowid);
            }

            db.prepare('DELETE FROM jornada_pilotos WHERE jornada_id = ?').run(jornadaId);
            db.prepare('DELETE FROM jornada_posiciones WHERE jornada_id = ?').run(jornadaId);
            db.prepare('DELETE FROM jornada_desempates WHERE jornada_id = ?').run(jornadaId);

            const insertPiloto = db.prepare(
                `INSERT INTO jornada_pilotos (jornada_id, orden, nombre, sustituye_a, peso)
                 VALUES (?, ?, ?, ?, ?)`
            );
            const pilotosOrdenados = (body.pilotos || []).slice().sort((a, b) => a.orden - b.orden);
            for (const piloto of pilotosOrdenados) {
                insertPiloto.run(
                    jornadaId,
                    piloto.orden,
                    String(piloto.nombre).trim(),
                    piloto.sustituye_a ?? null,
                    piloto.peso ?? null
                );
            }

            const insertPosicion = db.prepare(
                `INSERT INTO jornada_posiciones (jornada_id, fase, orden, posicion, vuelta_rapida)
                 VALUES (?, ?, ?, ?, ?)`
            );
            const fases: FaseKey[] = ['qualy', 'carrera1', 'carrera2'];
            for (const fase of fases) {
                const items = (body.posiciones ?? {})[fase] ?? [];
                for (const item of items) {
                    insertPosicion.run(jornadaId, fase, item.orden, item.posicion, item.vuelta_rapida ? 1 : 0);
                }
            }

            const insertDesempate = db.prepare(
                `INSERT INTO jornada_desempates (jornada_id, orden, vuelta1_ms, vuelta2_ms, vuelta3_ms)
                 VALUES (?, ?, ?, ?, ?)`
            );
            for (const desempate of (body.desempates ?? []).slice().sort((a, b) => a.orden - b.orden)) {
                insertDesempate.run(
                    jornadaId,
                    desempate.orden,
                    desempate.vuelta1_ms ?? null,
                    desempate.vuelta2_ms ?? null,
                    desempate.vuelta3_ms ?? null
                );
            }

            return jornadaId;
        });

        const id = save();
        return res.json({ success: true, data: loadJornada(id) } satisfies ApiResponse);
    } catch (error) {
        return res.status(500).json({ success: false, error: (error as Error).message } satisfies ApiResponse);
    }
});

router.delete('/api/v3/jornada/:id', (req: Request, res: Response) => {
    if (!config.enableV3) {
        return res.status(503).json({ success: false, error: 'V3 API is currently disabled' } satisfies ApiResponse);
    }

    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
        return res.status(400).json({ success: false, error: 'id inválido' } satisfies ApiResponse);
    }
    try {
        const row = db.prepare('SELECT id FROM jornadas WHERE id = ?').get(id) as { id: number } | undefined;
        if (!row) return res.status(404).json({ success: false, error: 'Jornada no encontrada' } satisfies ApiResponse);

        db.prepare('DELETE FROM jornadas WHERE id = ?').run(id);
        return res.json({ success: true, message: 'Jornada borrada' } satisfies ApiResponse);
    } catch (error) {
        return res.status(500).json({ success: false, error: (error as Error).message } satisfies ApiResponse);
    }
});

export default router;
