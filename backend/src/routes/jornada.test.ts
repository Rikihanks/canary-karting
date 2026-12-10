import { beforeAll, describe, expect, it } from 'vitest';
import express from 'express';
import request from 'supertest';
import db, { initDatabase } from '../db.js';
import { config } from '../config.js';
import jornadaRouter from './jornada.js';

const app = express();
app.use(express.json());
app.use(jornadaRouter);

let sorteoId: number;

const makePilotos = (): Array<{ orden: number; nombre: string; sustituye_a?: string | null; peso?: number | null }> =>
    Array.from({ length: 10 }, (_, i) => ({ orden: i + 1, nombre: `Piloto ${i + 1}` }));

const makeQualy = (pilotos: Array<{ orden: number; nombre: string }>) =>
    pilotos.map((p, i) => ({ orden: p.orden, posicion: i + 1 }));

const payloadMedia = () => {
    const pilotos = makePilotos();
    pilotos[0].peso = 70.5;
    pilotos[1].peso = 81.0;
    pilotos[2] = { orden: 3, nombre: 'Reserva 1', sustituye_a: 'Piloto 3' };
    return { sorteoId, pilotos, posiciones: { qualy: makeQualy(pilotos) } };
};

const payloadCompleto = () => {
    const pilotos = makePilotos();
    const qualy = makeQualy(pilotos);
    const carrera1 = pilotos.map((p, i) => ({ orden: p.orden, posicion: 10 - i }));
    carrera1[0].vuelta_rapida = true;
    const carrera2 = makeQualy(pilotos);
    carrera2[1].vuelta_rapida = true;
    const desempates = pilotos.map((p, i) => ({
        orden: p.orden,
        vuelta1_ms: 40000 + i * 10,
        vuelta2_ms: 41000 + i * 10,
        vuelta3_ms: null,
    }));
    return { sorteoId, pilotos, posiciones: { qualy, carrera1, carrera2 }, desempates };
};

beforeAll(() => {
    initDatabase();
    const result = db.prepare(
        `INSERT INTO sorteos (division, season, idempotency_key, karts_json, reservas_json)
         VALUES (1, '2027', 'test', '[]', '[]')`
    ).run();
    sorteoId = Number(result.lastInsertRowid);
});

describe('Jornada de prueba', () => {
    it('GET sin jornada devuelve data null', async () => {
        const res = await request(app).get('/api/v3/jornada').query({ sorteoId });
        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
        expect(res.body.data).toBeNull();
    });

    it('PUT a medias devuelve lo enviado', async () => {
        const payload = payloadMedia();
        const res = await request(app).put('/api/v3/jornada').send(payload);
        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);

        expect(res.body.data.pilotos).toEqual(payload.pilotos.map(p => ({
            orden: p.orden,
            nombre: p.nombre,
            sustituye_a: p.sustituye_a ?? null,
            peso: p.peso ?? null,
        })));
        expect(res.body.data.posiciones.qualy).toEqual(payload.posiciones!.qualy!.map(q => ({
            orden: q.orden,
            posicion: q.posicion,
            vuelta_rapida: false,
        })));
        expect(res.body.data.posiciones.carrera1).toEqual([]);
        expect(res.body.data.posiciones.carrera2).toEqual([]);
        expect(res.body.data.desempates).toEqual([]);
    });

    it('GET después del PUT devuelve lo mismo que el PUT', async () => {
        const payload = payloadMedia();
        const putRes = await request(app).put('/api/v3/jornada').send(payload);
        const getRes = await request(app).get('/api/v3/jornada').query({ sorteoId });
        expect(getRes.status).toBe(200);
        expect(getRes.body).toEqual(putRes.body);
    });

    it('el mismo PUT repetido no duplica filas', async () => {
        const payload = payloadMedia();
        const r1 = await request(app).put('/api/v3/jornada').send(payload);
        const r2 = await request(app).put('/api/v3/jornada').send(payload);
        expect(r1.body.data.id).toBe(r2.body.data.id);

        const countPilotos = db.prepare('SELECT COUNT(*) AS c FROM jornada_pilotos WHERE jornada_id = ?')
            .get(r2.body.data.id) as { c: number };
        expect(countPilotos.c).toBe(10);

        const countJornadas = db.prepare('SELECT COUNT(*) AS c FROM jornadas WHERE sorteo_id = ?')
            .get(sorteoId) as { c: number };
        expect(countJornadas.c).toBe(1);
    });

    it('PUT completo con carreras, vueltas rápidas y desempates', async () => {
        const payload = payloadCompleto();
        const res = await request(app).put('/api/v3/jornada').send(payload);
        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);

        expect(res.body.data.posiciones.carrera1).toEqual(
            payload.posiciones!.carrera1!
                .map(c => ({ orden: c.orden, posicion: c.posicion, vuelta_rapida: !!c.vuelta_rapida }))
                .sort((a, b) => a.posicion - b.posicion)
        );
        expect(res.body.data.posiciones.carrera2).toEqual(
            payload.posiciones!.carrera2!
                .map(c => ({ orden: c.orden, posicion: c.posicion, vuelta_rapida: !!c.vuelta_rapida }))
                .sort((a, b) => a.posicion - b.posicion)
        );
        expect(res.body.data.desempates).toEqual(payload.desempates!.map(d => ({
            orden: d.orden,
            vuelta1_ms: d.vuelta1_ms ?? null,
            vuelta2_ms: d.vuelta2_ms ?? null,
            vuelta3_ms: d.vuelta3_ms ?? null,
        })));
    });

    it('valida posición repetida en una fase', async () => {
        const pilotos = makePilotos();
        const qualy = makeQualy(pilotos);
        qualy[1].posicion = qualy[0].posicion;
        const res = await request(app).put('/api/v3/jornada').send({ sorteoId, pilotos, posiciones: { qualy } });
        expect(res.status).toBe(400);
    });

    it('rechaza vuelta rápida en la qualy', async () => {
        const pilotos = makePilotos();
        const qualy = makeQualy(pilotos);
        qualy[0].vuelta_rapida = true;
        const res = await request(app).put('/api/v3/jornada').send({ sorteoId, pilotos, posiciones: { qualy } });
        expect(res.status).toBe(400);
    });

    it('rechaza dos vueltas rápidas en la misma carrera', async () => {
        const pilotos = makePilotos();
        const carrera1 = makeQualy(pilotos);
        carrera1[0].vuelta_rapida = true;
        carrera1[1].vuelta_rapida = true;
        const res = await request(app).put('/api/v3/jornada').send({ sorteoId, pilotos, posiciones: { carrera1 } });
        expect(res.status).toBe(400);
    });

    it('rechaza un orden de fase que no existe en pilotos', async () => {
        const pilotos = Array.from({ length: 9 }, (_, i) => ({ orden: i + 1, nombre: `P ${i + 1}` }));
        const qualy = pilotos.map((p, i) => ({ orden: p.orden, posicion: i + 1 }));
        qualy.push({ orden: 10, posicion: 10 });
        const res = await request(app).put('/api/v3/jornada').send({ sorteoId, pilotos, posiciones: { qualy } });
        expect(res.status).toBe(400);
    });

    it('rechaza peso negativo', async () => {
        const pilotos = makePilotos();
        pilotos[0].peso = -5;
        const res = await request(app).put('/api/v3/jornada').send({ sorteoId, pilotos });
        expect(res.status).toBe(400);
    });

    it('devuelve 404 si el sorteo no existe', async () => {
        const res = await request(app).put('/api/v3/jornada').send({ sorteoId: 9999, pilotos: makePilotos() });
        expect(res.status).toBe(404);
    });

    it('devuelve 503 cuando ENABLE_V3 no es true', async () => {
        const original = config.enableV3;
        config.enableV3 = false;
        try {
            const res = await request(app).put('/api/v3/jornada').send(payloadMedia());
            expect(res.status).toBe(503);
        } finally {
            config.enableV3 = original;
        }
    });

    it('DELETE borra la jornada y sus filas hijas', async () => {
        const putRes = await request(app).put('/api/v3/jornada').send(payloadMedia());
        const id = putRes.body.data.id;

        const delRes = await request(app).delete(`/api/v3/jornada/${id}`);
        expect(delRes.status).toBe(200);
        expect(delRes.body.message).toBe('Jornada borrada');

        const getRes = await request(app).get('/api/v3/jornada').query({ sorteoId });
        expect(getRes.body.data).toBeNull();

        const pilotosCount = db.prepare('SELECT COUNT(*) AS c FROM jornada_pilotos WHERE jornada_id = ?').get(id) as { c: number };
        const posicionesCount = db.prepare('SELECT COUNT(*) AS c FROM jornada_posiciones WHERE jornada_id = ?').get(id) as { c: number };
        const desempatesCount = db.prepare('SELECT COUNT(*) AS c FROM jornada_desempates WHERE jornada_id = ?').get(id) as { c: number };
        expect(pilotosCount.c).toBe(0);
        expect(posicionesCount.c).toBe(0);
        expect(desempatesCount.c).toBe(0);
    });
});

describe('Revisión: validaciones extra', () => {
    const dosPilotos = () => [{ orden: 1, nombre: 'A' }, { orden: 2, nombre: 'B' }];

    it('rechaza vuelta_rapida truthy (1) en la qualy', async () => {
        const res = await request(app).put('/api/v3/jornada').send({
            sorteoId, pilotos: dosPilotos(),
            posiciones: { qualy: [{ orden: 1, posicion: 1, vuelta_rapida: 1 }] },
        });
        expect(res.status).toBe(400);
    });

    it('rechaza dos vueltas rápidas truthy en la misma carrera', async () => {
        const res = await request(app).put('/api/v3/jornada').send({
            sorteoId, pilotos: dosPilotos(),
            posiciones: { carrera1: [{ orden: 1, posicion: 1, vuelta_rapida: 1 }, { orden: 2, posicion: 2, vuelta_rapida: 'si' }] },
        });
        expect(res.status).toBe(400);
    });

    it('rechaza desempates con orden repetido (400, no 500)', async () => {
        const res = await request(app).put('/api/v3/jornada').send({
            sorteoId, pilotos: dosPilotos(),
            desempates: [{ orden: 1, vuelta1_ms: 40000 }, { orden: 1, vuelta1_ms: 41000 }],
        });
        expect(res.status).toBe(400);
    });

    it('rechaza elementos nulos (400, no 500)', async () => {
        const res = await request(app).put('/api/v3/jornada').send({
            sorteoId, pilotos: dosPilotos(), posiciones: { qualy: [null] },
        });
        expect(res.status).toBe(400);
    });
});
