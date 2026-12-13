import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import express from 'express';
import request from 'supertest';
import db, { initDatabase, seedAdmins } from '../db.js';
import { config } from '../config.js';
import { setTokenVerifier } from '../services/firebaseAuth.js';
import meRouter from './me.js';

const app = express();
app.use(express.json());
app.use(meRouter);

beforeAll(() => {
    initDatabase();
    seedAdmins(['admin@example.com']);
    db.prepare('INSERT OR REPLACE INTO pilot_accounts (email, pilot_name) VALUES (?, ?)').run('Piloto@Gmail.com', 'Luis Hidalgo');
    setTokenVerifier(async (t) => {
        switch (t) {
            case 'pilot':
                return { email: 'piloto@gmail.com', emailVerified: true, uid: '1' };
            case 'admin':
                return { email: 'admin@example.com', emailVerified: true, uid: '2' };
            case 'stranger':
                return { email: 'nadie@gmail.com', emailVerified: true, uid: '3' };
            default:
                throw new Error('bad');
        }
    });
    config.authDevBypass = false;
});

afterAll(() => {
    setTokenVerifier(null);
});

describe('GET /api/v3/me', () => {
    it('sin token → 401', async () => {
        const res = await request(app).get('/api/v3/me');
        expect(res.status).toBe(401);
    });

    it('piloto vinculado → 200 con su nombre (match case-insensitive)', async () => {
        const res = await request(app).get('/api/v3/me').set('Authorization', 'Bearer pilot');
        expect(res.status).toBe(200);
        expect(res.body).toEqual({
            success: true,
            data: { nombre: 'Luis Hidalgo', correo: 'piloto@gmail.com', isAdmin: false },
        });
    });

    it('admin sin piloto vinculado → 200 con nombre null', async () => {
        const res = await request(app).get('/api/v3/me').set('Authorization', 'Bearer admin');
        expect(res.status).toBe(200);
        expect(res.body).toEqual({
            success: true,
            data: { nombre: null, correo: 'admin@example.com', isAdmin: true },
        });
    });

    it('admin que también es piloto → 200 con nombre e isAdmin true', async () => {
        db.prepare('INSERT OR REPLACE INTO pilot_accounts (email, pilot_name) VALUES (?, ?)').run('admin@example.com', 'Richard Hernandez');
        const res = await request(app).get('/api/v3/me').set('Authorization', 'Bearer admin');
        expect(res.status).toBe(200);
        expect(res.body).toEqual({
            success: true,
            data: { nombre: 'Richard Hernandez', correo: 'admin@example.com', isAdmin: true },
        });
    });

    it('cuenta desconocida → 404', async () => {
        const res = await request(app).get('/api/v3/me').set('Authorization', 'Bearer stranger');
        expect(res.status).toBe(404);
        expect(res.body).toEqual({ success: false, error: 'Esta cuenta no corresponde a ningún piloto' });
    });
});
