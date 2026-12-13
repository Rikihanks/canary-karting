import { beforeAll, describe, expect, it } from 'vitest';
import express from 'express';
import request from 'supertest';
import db, { initDatabase } from '../db.js';
import { isSafeIdentifier, listTables, normalizeColumnType } from '../utils/sqlSafety.js';
import manageRouter from './manage.js';
import schemaRouter from './schema.js';

const app = express();
app.use(express.json());
app.use(manageRouter);
app.use(schemaRouter);

const tablesIntact = () => {
    const names = listTables();
    expect(names).toContain('pilots');
    expect(names).toContain('teams');
};

const columnType = (table: string, column: string): string | null => {
    const rows = db.prepare(`PRAGMA table_info("${table}")`).all() as Array<{ name: string; type: string }>;
    const found = rows.find(r => r.name === column);
    return found ? found.type : null;
};

beforeAll(() => {
    initDatabase();
    db.prepare('DELETE FROM teams WHERE name = ?').run('Equipo A');
    db.prepare('INSERT INTO teams (name, logo) VALUES (?, ?)').run('Equipo A', 'logo.png');
});

describe('POST /api/v3/manage/:table — SQL injection', () => {
    it('rechaza tabla con DROP TABLE (400)', async () => {
        const res = await request(app)
            .post(`/api/v3/manage/${encodeURIComponent('teams; DROP TABLE pilots')}`)
            .send({ action: 'addItem', name: 'X' });
        expect(res.status).toBe(400);
        expect(res.body.error).toBe('Invalid table name');
        tablesIntact();
    });

    it('no expone sqlite_master (400 o 404, nunca 200)', async () => {
        const res = await request(app).post('/api/v3/manage/sqlite_master').send({ action: 'addItem', name: 'X' });
        expect([400, 404]).toContain(res.status);
        expect(res.status).not.toBe(200);
        tablesIntact();
    });

    it('tabla válida inexistente devuelve 404', async () => {
        const res = await request(app).post('/api/v3/manage/no_existe').send({ action: 'addItem', name: 'X' });
        expect(res.status).toBe(404);
        expect(res.body.error).toBe('Table not found');
        tablesIntact();
    });

    it('update solo con campos PK devuelve 400 "No valid columns to update"', async () => {
        const res = await request(app).post('/api/v3/manage/teams').send({ action: 'update', name: 'Equipo A' });
        expect(res.status).toBe(400);
        expect(res.body.error).toBe('No valid columns to update');
        tablesIntact();
    });

    it('add sin columnas válidas devuelve 400 "No valid columns to insert"', async () => {
        const res = await request(app).post('/api/v3/manage/teams').send({ action: 'add', foo: 'bar' });
        expect(res.status).toBe(400);
        expect(res.body.error).toBe('No valid columns to insert');
        tablesIntact();
    });
});

describe('GET /api/v3/schema/:table — SQL injection', () => {
    it('rechaza nombre con paréntesis (400)', async () => {
        const res = await request(app).get(`/api/v3/schema/${encodeURIComponent('teams)')}`);
        expect(res.status).toBe(400);
        expect(res.body.error).toBe('Invalid table name');
        tablesIntact();
    });

    it('tabla válida inexistente devuelve 404', async () => {
        const res = await request(app).get('/api/v3/schema/nada');
        expect(res.status).toBe(404);
        expect(res.body.error).toBe('Table not found');
        tablesIntact();
    });
});

describe('POST /api/v3/schema/modify — SQL injection', () => {
    it('addColumn con columnName malicioso devuelve 400', async () => {
        const res = await request(app).post('/api/v3/schema/modify').send({
            table: 'teams',
            action: 'addColumn',
            columnName: 'x TEXT; DROP TABLE teams; --',
            columnType: 'TEXT',
        });
        expect(res.status).toBe(400);
        expect(res.body.error).toBe('Invalid column name');
        tablesIntact();
    });

    it('addColumn con columnType malicioso devuelve 400', async () => {
        const res = await request(app).post('/api/v3/schema/modify').send({
            table: 'teams',
            action: 'addColumn',
            columnName: 'color_malicioso',
            columnType: 'TEXT; DROP TABLE teams',
        });
        expect(res.status).toBe(400);
        expect(res.body.error).toBe('Invalid column type');
        tablesIntact();
    });

    it('addColumn con columnType en minúsculas se guarda como INTEGER', async () => {
        const res = await request(app).post('/api/v3/schema/modify').send({
            table: 'teams',
            action: 'addColumn',
            columnName: 'puntos_test',
            columnType: 'integer',
        });
        expect(res.status).toBe(200);
        expect(columnType('teams', 'puntos_test')).toBe('INTEGER');
        tablesIntact();

        db.prepare('ALTER TABLE teams DROP COLUMN "puntos_test"').run();
    });

    it('addColumn sin columnType usa TEXT por defecto', async () => {
        const res = await request(app).post('/api/v3/schema/modify').send({
            table: 'teams',
            action: 'addColumn',
            columnName: 'nota_test',
        });
        expect(res.status).toBe(200);
        expect(columnType('teams', 'nota_test')).toBe('TEXT');
        tablesIntact();

        db.prepare('ALTER TABLE teams DROP COLUMN "nota_test"').run();
    });

    it('renameColumn con newColumnName malicioso devuelve 400', async () => {
        const res = await request(app).post('/api/v3/schema/modify').send({
            table: 'teams',
            action: 'renameColumn',
            columnName: 'logo',
            newColumnName: 'y; DROP TABLE teams',
        });
        expect(res.status).toBe(400);
        expect(res.body.error).toBe('Invalid new column name');
        tablesIntact();
    });

    it('rechaza tabla con DROP TABLE (400)', async () => {
        const res = await request(app).post('/api/v3/schema/modify').send({
            table: 'teams; DROP TABLE pilots',
            action: 'addColumn',
            columnName: 'k',
            columnType: 'TEXT',
        });
        expect(res.status).toBe(400);
        expect(res.body.error).toBe('Invalid table name');
        tablesIntact();
    });

    it('dropColumn con columnName entrecomillado devuelve 400', async () => {
        const res = await request(app).post('/api/v3/schema/modify').send({
            table: 'teams',
            action: 'dropColumn',
            columnName: '"name"',
        });
        expect(res.status).toBe(400);
        expect(res.body.error).toBe('Invalid column name');
        tablesIntact();
    });
});

describe('utils/sqlSafety', () => {
    it('isSafeIdentifier valida identificadores', () => {
        expect(isSafeIdentifier('ok_1')).toBe(true);
        expect(isSafeIdentifier('1abc')).toBe(false);
        expect(isSafeIdentifier('a-b')).toBe(false);
        expect(isSafeIdentifier('a b')).toBe(false);
        expect(isSafeIdentifier('')).toBe(false);
        expect(isSafeIdentifier(5)).toBe(false);
    });

    it('normalizeColumnType normaliza tipos permitidos', () => {
        expect(normalizeColumnType(undefined)).toBe('TEXT');
        expect(normalizeColumnType('real')).toBe('REAL');
        expect(normalizeColumnType('VARCHAR')).toBeNull();
        expect(normalizeColumnType('TEXT; x')).toBeNull();
    });
});
