import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import express from 'express';
import request from 'supertest';
import { initDatabase, seedAdmins } from '../db.js';
import { config } from '../config.js';
import { setTokenVerifier } from '../services/firebaseAuth.js';
import { requireAuth, requireAdmin } from './auth.js';

const app = express();
app.use(express.json());
app.get('/whoami', requireAuth, (req, res) => res.json({ auth: req.auth }));
app.get('/admin-only', requireAdmin, (req, res) => res.json({ ok: true, auth: req.auth }));

beforeAll(() => {
    initDatabase();
    seedAdmins(['Admin@Example.com']);
    setTokenVerifier(async (t) => {
        switch (t) {
            case 'admin-token':
                return { email: 'admin@example.com', emailVerified: true, uid: '1' };
            case 'admin-upper':
                return { email: 'ADMIN@EXAMPLE.COM', emailVerified: true, uid: '1' };
            case 'pilot-token':
                return { email: 'piloto@gmail.com', emailVerified: true, uid: '2' };
            case 'unverified':
                return { email: 'x@gmail.com', emailVerified: false, uid: '3' };
            case 'noemail':
                return { email: '', emailVerified: true, uid: '4' };
            default:
                throw new Error('bad');
        }
    });
});

afterAll(() => {
    setTokenVerifier(null);
});

describe('middleware de auth', () => {
    it('sin Authorization → 401 en ambas rutas', async () => {
        const a = await request(app).get('/whoami');
        const b = await request(app).get('/admin-only');
        expect(a.status).toBe(401);
        expect(b.status).toBe(401);
    });

    it('esquema incorrecto (Authorization: Token abc) → 401', async () => {
        const res = await request(app).get('/whoami').set('Authorization', 'Token abc');
        expect(res.status).toBe(401);
    });

    it('verificador lanza error → 401', async () => {
        const res = await request(app).get('/whoami').set('Authorization', 'Bearer nope');
        expect(res.status).toBe(401);
    });

    it('email no verificado → 401', async () => {
        const res = await request(app).get('/whoami').set('Authorization', 'Bearer unverified');
        expect(res.status).toBe(401);
    });

    it('sin email → 401', async () => {
        const res = await request(app).get('/whoami').set('Authorization', 'Bearer noemail');
        expect(res.status).toBe(401);
    });

    it('piloto no admin: /whoami 200 con isAdmin false; /admin-only 403', async () => {
        const who = await request(app).get('/whoami').set('Authorization', 'Bearer pilot-token');
        expect(who.status).toBe(200);
        expect(who.body.auth).toEqual({ email: 'piloto@gmail.com', isAdmin: false });

        const admin = await request(app).get('/admin-only').set('Authorization', 'Bearer pilot-token');
        expect(admin.status).toBe(403);
    });

    it('admin: /admin-only 200 con isAdmin true', async () => {
        const res = await request(app).get('/admin-only').set('Authorization', 'Bearer admin-token');
        expect(res.status).toBe(200);
        expect(res.body.ok).toBe(true);
        expect(res.body.auth).toEqual({ email: 'admin@example.com', isAdmin: true });
    });

    it('email admin en mayúsculas → isAdmin true (case-insensitive) y email en minúsculas', async () => {
        const res = await request(app).get('/admin-only').set('Authorization', 'Bearer admin-upper');
        expect(res.status).toBe(200);
        expect(res.body.auth).toEqual({ email: 'admin@example.com', isAdmin: true });
    });

    it('bypass activado → /admin-only sin header 200 con dev@localhost isAdmin true', async () => {
        const original = config.authDevBypass;
        config.authDevBypass = true;
        try {
            const res = await request(app).get('/admin-only');
            expect(res.status).toBe(200);
            expect(res.body.auth).toEqual({ email: 'dev@localhost', isAdmin: true });
        } finally {
            config.authDevBypass = original;
        }
    });
});
