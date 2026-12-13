import { beforeAll, describe, expect, it } from 'vitest';
import express from 'express';
import request from 'supertest';
import db, { initDatabase } from '../db.js';
import { config } from '../config.js';
import schemaRouter from './schema.js';

const app = express();
app.use(express.json());
app.use(schemaRouter);

const columnNames = (table: string): string[] =>
    (db.prepare(`PRAGMA table_info(${table})`).all() as Array<{ name: string }>).map(c => c.name);

beforeAll(() => {
    initDatabase();
});

describe('GET /api/v3/tables', () => {
    it('lista las tablas esperadas y ninguna sqlite_', async () => {
        const res = await request(app).get('/api/v3/tables');
        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
        const tables = res.body.tables as string[];
        expect(tables).toEqual(expect.arrayContaining(['pilots', 'results', 'teams', 'calendar']));
        expect(tables.some(t => t.startsWith('sqlite_'))).toBe(false);
    });
});

describe('GET /api/v3/schema/:table', () => {
    it('devuelve las columnas de teams incluyendo name y logo', async () => {
        const res = await request(app).get('/api/v3/schema/teams');
        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
        const names = (res.body.columns as Array<{ name: string }>).map(c => c.name);
        expect(names).toContain('name');
        expect(names).toContain('logo');
    });
});

describe('POST /api/v3/schema/modify', () => {
    it('addColumn, renameColumn y dropColumn funcionan sobre teams', async () => {
        const addRes = await request(app).post('/api/v3/schema/modify').send({
            table: 'teams', action: 'addColumn', columnName: 'color', columnType: 'TEXT',
        });
        expect(addRes.status).toBe(200);
        expect(addRes.body.success).toBe(true);
        expect(columnNames('teams')).toContain('color');

        const renameRes = await request(app).post('/api/v3/schema/modify').send({
            table: 'teams', action: 'renameColumn', columnName: 'color', newColumnName: 'colour',
        });
        expect(renameRes.status).toBe(200);
        expect(renameRes.body.success).toBe(true);
        expect(columnNames('teams')).toContain('colour');
        expect(columnNames('teams')).not.toContain('color');

        const dropRes = await request(app).post('/api/v3/schema/modify').send({
            table: 'teams', action: 'dropColumn', columnName: 'colour',
        });
        expect(dropRes.status).toBe(200);
        expect(dropRes.body.success).toBe(true);
        expect(columnNames('teams')).not.toContain('colour');
    });

    it('acción inválida devuelve 400', async () => {
        const res = await request(app).post('/api/v3/schema/modify').send({
            table: 'teams', action: 'nope',
        });
        expect(res.status).toBe(400);
        expect(res.body.success).toBe(false);
    });

    it('devuelve 503 cuando ENABLE_V3 no es true, pero GET /tables sigue en 200', async () => {
        const original = config.enableV3;
        config.enableV3 = false;
        try {
            const modifyRes = await request(app).post('/api/v3/schema/modify').send({
                table: 'teams', action: 'addColumn', columnName: 'temporal', columnType: 'TEXT',
            });
            expect(modifyRes.status).toBe(503);
            expect(modifyRes.body.success).toBe(false);

            const tablesRes = await request(app).get('/api/v3/tables');
            expect(tablesRes.status).toBe(200);
            expect(tablesRes.body.success).toBe(true);
        } finally {
            config.enableV3 = original;
        }
    });
});
