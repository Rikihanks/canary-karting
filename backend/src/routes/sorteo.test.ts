import { beforeAll, describe, expect, it } from 'vitest';
import express from 'express';
import request from 'supertest';
import db, { initDatabase } from '../db.js';
import { config } from '../config.js';
import sorteoRouter from './sorteo.js';

const app = express();
app.use(express.json());
app.use(sorteoRouter);

let sorteoId: number;

const makeAsignaciones = () =>
    Array.from({ length: 10 }, (_, i) => {
        const orden = i + 1;
        const asignacion: Record<string, unknown> = {
            nombre: `Piloto ${orden}`,
            kart: String(orden),
            orden,
            piloto: null,
        };
        if (orden === 1) {
            asignacion.piloto = { name: 'Piloto 1', team: 'Equipo Test', division: 1, season: '2026' };
        }
        return asignacion;
    });

const makeCarreras = () => [1, 2, 3].map(numero => ({ numero, asignaciones: makeAsignaciones() }));

const makePayload = (overrides: Record<string, unknown> = {}) => ({
    idempotencyKey: 'test-key-1',
    division: 1,
    season: '2026',
    karts: Array.from({ length: 10 }, (_, i) => String(i + 1)),
    reservas: [] as string[],
    carreras: makeCarreras(),
    ...overrides,
});

beforeAll(() => {
    initDatabase();
    db.prepare('INSERT INTO pilots (name, team, photo, division, season) VALUES (?, ?, ?, ?, ?)')
        .run('Piloto 1', 'Equipo Test', null, 1, '2026');
});

describe('POST /api/v3/sorteo', () => {
    it('un payload válido devuelve 201 con el sorteo creado', async () => {
        const payload = makePayload();
        const res = await request(app).post('/api/v3/sorteo').send(payload);
        expect(res.status).toBe(201);
        expect(res.body.success).toBe(true);
        expect(res.body.data).toBeTruthy();
        expect(res.body.data.division).toBe(1);
        expect(res.body.data.karts).toEqual(payload.karts);
        expect(res.body.data.carreras).toHaveLength(3);
        sorteoId = res.body.data.id;
        expect(typeof sorteoId).toBe('number');
    });

    it('repetir el mismo idempotencyKey devuelve 200 con el mismo id y sin duplicar', async () => {
        const res = await request(app).post('/api/v3/sorteo').send(makePayload());
        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
        expect(res.body.data.id).toBe(sorteoId);

        const count = db.prepare('SELECT COUNT(*) AS c FROM sorteos WHERE idempotency_key = ?')
            .get('test-key-1') as { c: number };
        expect(count.c).toBe(1);
    });

    it('un payload inválido (sin division) devuelve 400', async () => {
        const payload = makePayload();
        delete (payload as Record<string, unknown>).division;
        const res = await request(app).post('/api/v3/sorteo').send(payload);
        expect(res.status).toBe(400);
        expect(res.body.success).toBe(false);
    });

    it('devuelve 503 cuando ENABLE_V3 no es true', async () => {
        const original = config.enableV3;
        config.enableV3 = false;
        try {
            const res = await request(app).post('/api/v3/sorteo').send(makePayload());
            expect(res.status).toBe(503);
            expect(res.body.success).toBe(false);
        } finally {
            config.enableV3 = original;
        }
    });
});

describe('GET /api/v3/sorteo/latest', () => {
    it('devuelve el último sorteo de la división', async () => {
        const res = await request(app).get('/api/v3/sorteo/latest').query({ division: 1 });
        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
        expect(res.body.data).toBeTruthy();
        expect(res.body.data.division).toBe(1);
    });

    it('división inválida devuelve 400', async () => {
        const res = await request(app).get('/api/v3/sorteo/latest').query({ division: 'abc' });
        expect(res.status).toBe(400);
        expect(res.body.success).toBe(false);
    });
});

describe('GET /api/v3/sorteo/:id', () => {
    it('devuelve el sorteo por id', async () => {
        const res = await request(app).get(`/api/v3/sorteo/${sorteoId}`);
        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
        expect(res.body.data.id).toBe(sorteoId);
    });

    it('id desconocido devuelve 404', async () => {
        const res = await request(app).get('/api/v3/sorteo/999999');
        expect(res.status).toBe(404);
        expect(res.body.success).toBe(false);
    });

    it('id no numérico devuelve 400', async () => {
        const res = await request(app).get('/api/v3/sorteo/abc');
        expect(res.status).toBe(400);
        expect(res.body.success).toBe(false);
    });
});

describe('GET /api/v3/sorteo', () => {
    it('con idempotencyKey devuelve 200', async () => {
        const res = await request(app).get('/api/v3/sorteo').query({ idempotencyKey: 'test-key-1' });
        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
        expect(res.body.data.id).toBe(sorteoId);
    });

    it('sin idempotencyKey devuelve 400', async () => {
        const res = await request(app).get('/api/v3/sorteo');
        expect(res.status).toBe(400);
        expect(res.body.success).toBe(false);
    });
});

describe('GET /api/v3/sorteo/divisions y /pilot', () => {
    it('divisions devuelve 200', async () => {
        const res = await request(app).get('/api/v3/sorteo/divisions');
        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
        expect(Array.isArray(res.body.data)).toBe(true);
    });

    it('pilot con nombre devuelve 200', async () => {
        const res = await request(app).get('/api/v3/sorteo/pilot').query({ name: 'Piloto 1' });
        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
        expect(Array.isArray(res.body.data)).toBe(true);
    });

    it('pilot sin nombre devuelve 400', async () => {
        const res = await request(app).get('/api/v3/sorteo/pilot');
        expect(res.status).toBe(400);
        expect(res.body.success).toBe(false);
    });
});
