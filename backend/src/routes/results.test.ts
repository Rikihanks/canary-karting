import { beforeAll, describe, expect, it } from 'vitest';
import express from 'express';
import request from 'supertest';
import db, { initDatabase } from '../db.js';
import { config } from '../config.js';
import resultsRouter from './results.js';

const app = express();
app.use(express.json());
app.use(resultsRouter);

beforeAll(() => {
    initDatabase();
});

const getRow = () => db.prepare(
    'SELECT * FROM results WHERE pilot = ? AND id_circuito = ? AND date = ? AND division = ?'
).get('Piloto Test', 'circ-test', '2026-05-01', 1) as Record<string, unknown> | undefined;

describe('POST /api/v3/results', () => {
    it('addResult inserta una fila y guarda es_vuelta_rapida como 1, ignorando claves desconocidas e id', async () => {
        const res = await request(app).post('/api/v3/results').send({
            action: 'addResult',
            id: 9999,
            pilot: 'Piloto Test',
            id_circuito: 'circ-test',
            date: '2026-05-01',
            division: 1,
            pos_final: 3,
            es_vuelta_rapida: true,
            foo: 'ignorado',
        });
        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);

        const row = getRow();
        expect(row).toBeTruthy();
        expect(row!.es_vuelta_rapida).toBe(1);
        expect(row!.pos_final).toBe(3);

        const columns = (db.prepare('PRAGMA table_info(results)').all() as Array<{ name: string }>).map(c => c.name);
        expect(columns).not.toContain('foo');
    });

    it('updateResult cambia pos_final sin tocar las columnas de identidad', async () => {
        const res = await request(app).post('/api/v3/results').send({
            action: 'updateResult',
            pilot: 'Piloto Test',
            id_circuito: 'circ-test',
            date: '2026-05-01',
            division: 1,
            pos_final: 7,
            pilot_nuevo: 'No Existe',
        });
        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);

        const row = getRow();
        expect(row).toBeTruthy();
        expect(row!.pos_final).toBe(7);
        expect(row!.pilot).toBe('Piloto Test');
    });

    it('updateResult sin columnas válidas devuelve 400', async () => {
        const res = await request(app).post('/api/v3/results').send({
            action: 'updateResult',
            pilot: 'Piloto Test',
            id_circuito: 'circ-test',
            date: '2026-05-01',
            division: 1,
        });
        expect(res.status).toBe(400);
        expect(res.body.success).toBe(false);
    });

    it('deleteResult borra la fila', async () => {
        const res = await request(app).post('/api/v3/results').send({
            action: 'deleteResult',
            pilot: 'Piloto Test',
            id_circuito: 'circ-test',
            date: '2026-05-01',
            division: 1,
        });
        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
        expect(getRow()).toBeUndefined();
    });

    it('una acción desconocida devuelve 400 "Invalid action"', async () => {
        const res = await request(app).post('/api/v3/results').send({ action: 'nope' });
        expect(res.status).toBe(400);
        expect(res.body.success).toBe(false);
        expect(res.body.error).toBe('Invalid action');
    });

    it('devuelve 503 cuando ENABLE_V3 no es true', async () => {
        const original = config.enableV3;
        config.enableV3 = false;
        try {
            const res = await request(app).post('/api/v3/results').send({
                action: 'addResult',
                pilot: 'Piloto Test',
                id_circuito: 'circ-test',
                date: '2026-05-01',
                division: 1,
                pos_final: 1,
            });
            expect(res.status).toBe(503);
            expect(res.body.success).toBe(false);
        } finally {
            config.enableV3 = original;
        }
    });
});
