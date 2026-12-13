import { beforeAll, describe, expect, it } from 'vitest';
import express from 'express';
import request from 'supertest';
import db, { initDatabase } from '../db.js';
import { config } from '../config.js';
import manageRouter from './manage.js';

const app = express();
app.use(express.json());
app.use(manageRouter);

const teamExists = (name: string): boolean => !!db.prepare('SELECT 1 FROM teams WHERE name = ?').get(name);
const pilotExists = (name: string, team: string, division: number, season: string): boolean =>
    !!db.prepare('SELECT 1 FROM pilots WHERE name = ? AND team = ? AND division = ? AND season = ?')
        .get(name, team, division, season);

beforeAll(() => {
    initDatabase();
});

describe('POST /api/v3/manage/teams', () => {
    it('addItem inserta un equipo', async () => {
        const res = await request(app).post('/api/v3/manage/teams').send({
            action: 'addItem', name: 'Equipo AddItem', logo: 'a.png',
        });
        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
        expect(teamExists('Equipo AddItem')).toBe(true);
    });

    it('add (alias) inserta un equipo', async () => {
        const res = await request(app).post('/api/v3/manage/teams').send({
            action: 'add', name: 'Equipo Add', logo: 'b.png',
        });
        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
        expect(teamExists('Equipo Add')).toBe(true);
    });

    it('updateItem actualiza el logo por PK', async () => {
        const res = await request(app).post('/api/v3/manage/teams').send({
            action: 'updateItem', name: 'Equipo AddItem', logo: 'nuevo.png',
        });
        expect(res.status).toBe(200);
        const row = db.prepare('SELECT logo FROM teams WHERE name = ?').get('Equipo AddItem') as { logo: string };
        expect(row.logo).toBe('nuevo.png');
    });

    it('update (alias) actualiza el logo por PK', async () => {
        const res = await request(app).post('/api/v3/manage/teams').send({
            action: 'update', name: 'Equipo Add', logo: 'nuevo2.png',
        });
        expect(res.status).toBe(200);
        const row = db.prepare('SELECT logo FROM teams WHERE name = ?').get('Equipo Add') as { logo: string };
        expect(row.logo).toBe('nuevo2.png');
    });

    it('deleteItem borra un equipo por PK', async () => {
        const res = await request(app).post('/api/v3/manage/teams').send({
            action: 'deleteItem', name: 'Equipo AddItem',
        });
        expect(res.status).toBe(200);
        expect(teamExists('Equipo AddItem')).toBe(false);
    });

    it('delete (alias) borra un equipo por PK', async () => {
        const res = await request(app).post('/api/v3/manage/teams').send({
            action: 'delete', name: 'Equipo Add',
        });
        expect(res.status).toBe(200);
        expect(teamExists('Equipo Add')).toBe(false);
    });
});

describe('POST /api/v3/manage/pilots (PK compuesta)', () => {
    it('inserta, actualiza photo con las 4 columnas PK y borra', async () => {
        const addRes = await request(app).post('/api/v3/manage/pilots').send({
            action: 'addItem',
            name: 'Piloto PK',
            team: 'Equipo PK',
            division: 2,
            season: '2027',
            photo: 'original.png',
        });
        expect(addRes.status).toBe(200);
        expect(pilotExists('Piloto PK', 'Equipo PK', 2, '2027')).toBe(true);

        const updRes = await request(app).post('/api/v3/manage/pilots').send({
            action: 'updateItem',
            name: 'Piloto PK',
            team: 'Equipo PK',
            division: 2,
            season: '2027',
            photo: 'cambiada.png',
        });
        expect(updRes.status).toBe(200);
        const row = db.prepare(
            'SELECT photo FROM pilots WHERE name = ? AND team = ? AND division = ? AND season = ?'
        ).get('Piloto PK', 'Equipo PK', 2, '2027') as { photo: string };
        expect(row.photo).toBe('cambiada.png');

        const delRes = await request(app).post('/api/v3/manage/pilots').send({
            action: 'deleteItem',
            name: 'Piloto PK',
            team: 'Equipo PK',
            division: 2,
            season: '2027',
        });
        expect(delRes.status).toBe(200);
        expect(pilotExists('Piloto PK', 'Equipo PK', 2, '2027')).toBe(false);
    });
});

describe('POST /api/v3/manage/:table errores', () => {
    it('tabla desconocida devuelve 404 "Table not found"', async () => {
        const res = await request(app).post('/api/v3/manage/no_existe').send({ action: 'addItem', name: 'X' });
        expect(res.status).toBe(404);
        expect(res.body.success).toBe(false);
        expect(res.body.error).toBe('Table not found');
    });

    it('acción desconocida devuelve 400', async () => {
        const res = await request(app).post('/api/v3/manage/teams').send({ action: 'nope' });
        expect(res.status).toBe(400);
        expect(res.body.success).toBe(false);
    });

    it('devuelve 503 cuando ENABLE_V3 no es true', async () => {
        const original = config.enableV3;
        config.enableV3 = false;
        try {
            const res = await request(app).post('/api/v3/manage/teams').send({ action: 'addItem', name: 'X' });
            expect(res.status).toBe(503);
            expect(res.body.success).toBe(false);
        } finally {
            config.enableV3 = original;
        }
    });
});
