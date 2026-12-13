import { beforeAll, describe, expect, it } from 'vitest';
import express from 'express';
import request from 'supertest';
import db, { initDatabase } from '../db.js';
import { config } from '../config.js';
import dataRouter from './data.js';

const app = express();
app.use(express.json());
app.use(dataRouter);

beforeAll(() => {
    initDatabase();
    db.prepare('INSERT INTO pilots (name, team, photo, division, season) VALUES (?, ?, ?, ?, ?)')
        .run('Piloto 2026', 'Team A', null, 1, '2026');
    db.prepare('INSERT INTO pilots (name, team, photo, division, season) VALUES (?, ?, ?, ?, ?)')
        .run('Piloto 2027', 'Team A', null, 1, '2027');

    db.prepare('INSERT INTO results (pilot, id_circuito, date, division, pos_final, es_vuelta_rapida, temporada) VALUES (?, ?, ?, ?, ?, ?, ?)')
        .run('Piloto 2026', 'circ-1', '2026-01-01', 1, 1, 1, '2026');
    db.prepare('INSERT INTO results (pilot, id_circuito, date, division, pos_final, es_vuelta_rapida, temporada) VALUES (?, ?, ?, ?, ?, ?, ?)')
        .run('Piloto 2027', 'circ-2', '2027-01-01', 1, 2, 0, '2027');

    db.prepare('INSERT INTO teams (name, logo) VALUES (?, ?)').run('Team A', 'logo.png');

    db.prepare('INSERT INTO calendar (id_circuito, nombre, fecha, activa, terminada, division, temporada) VALUES (?, ?, ?, ?, ?, ?, ?)')
        .run('circ-1', 'Circuito 2026', '2026-01-01', '1', '0', 1, '2026');
    db.prepare('INSERT INTO calendar (id_circuito, nombre, fecha, activa, terminada, division, temporada) VALUES (?, ?, ?, ?, ?, ?, ?)')
        .run('circ-2', 'Circuito 2027', '2027-01-01', '1', '0', 1, '2027');
});

describe('GET /api/v3/data', () => {
    it('devuelve 200 con todos los datos cuando no hay filtro', async () => {
        const res = await request(app).get('/api/v3/data');
        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
        expect(Array.isArray(res.body.data.pilots)).toBe(true);
        expect(Array.isArray(res.body.data.results)).toBe(true);
        expect(Array.isArray(res.body.data.teams)).toBe(true);
        expect(Array.isArray(res.body.data.calendar)).toBe(true);

        expect(res.body.data.pilots.map((p: { season: string }) => p.season).sort()).toEqual(['2026', '2027']);
        expect(res.body.data.results.map((r: { temporada: string }) => r.temporada).sort()).toEqual(['2026', '2027']);
        expect(res.body.data.teams.map((t: { name: string }) => t.name)).toEqual(['Team A']);
        expect(res.body.data.calendar.map((c: { temporada: string }) => c.temporada).sort()).toEqual(['2026', '2027']);
    });

    it('?season=2026 filtra pilots, results y calendar (teams no se filtra)', async () => {
        const res = await request(app).get('/api/v3/data').query({ season: '2026' });
        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
        expect(res.body.data.pilots.map((p: { season: string }) => p.season)).toEqual(['2026']);
        expect(res.body.data.results.map((r: { temporada: string }) => r.temporada)).toEqual(['2026']);
        expect(res.body.data.calendar.map((c: { temporada: string }) => c.temporada)).toEqual(['2026']);
        expect(res.body.data.teams).toHaveLength(1);
    });

    it('?temporada=2027 funciona igual que season', async () => {
        const res = await request(app).get('/api/v3/data').query({ temporada: '2027' });
        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
        expect(res.body.data.pilots.map((p: { season: string }) => p.season)).toEqual(['2027']);
        expect(res.body.data.results.map((r: { temporada: string }) => r.temporada)).toEqual(['2027']);
        expect(res.body.data.calendar.map((c: { temporada: string }) => c.temporada)).toEqual(['2027']);
        expect(res.body.data.teams).toHaveLength(1);
    });

    it('results devuelven es_vuelta_rapida como booleano', async () => {
        const res = await request(app).get('/api/v3/data');
        const result2026 = res.body.data.results.find((r: { temporada: string }) => r.temporada === '2026');
        const result2027 = res.body.data.results.find((r: { temporada: string }) => r.temporada === '2027');
        expect(result2026.es_vuelta_rapida).toBe(true);
        expect(result2027.es_vuelta_rapida).toBe(false);
    });

    it('devuelve 503 cuando ENABLE_V3 no es true', async () => {
        const original = config.enableV3;
        config.enableV3 = false;
        try {
            const res = await request(app).get('/api/v3/data');
            expect(res.status).toBe(503);
            expect(res.body.success).toBe(false);
        } finally {
            config.enableV3 = original;
        }
    });
});
