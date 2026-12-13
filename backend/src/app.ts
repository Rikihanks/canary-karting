import express from 'express';
import cors from 'cors';
import db, { initDatabase, seedAdmins } from './db.js';
import { config } from './config.js';
import dataRouter from './routes/data.js';
import resultsRouter from './routes/results.js';
import manageRouter from './routes/manage.js';
import schemaRouter from './routes/schema.js';
import sorteoRouter from './routes/sorteo.js';
import jornadaRouter from './routes/jornada.js';
import meRouter from './routes/me.js';
import { initBot } from './services/telegram.js';
import { startRaceCheck } from './cron/raceCheck.js';

const app = express();

app.use(cors());
app.use(express.json());

initDatabase();
seedAdmins(config.adminEmails);
if (config.authDevBypass) {
    console.warn('⚠️  AUTH_DEV_BYPASS activo: cualquiera entra como admin sin iniciar sesión. Solo para desarrollo local.');
}
initBot();
startRaceCheck();

app.use(dataRouter);
app.use(resultsRouter);
app.use(manageRouter);
app.use(schemaRouter);
app.use(sorteoRouter);
app.use(jornadaRouter);
app.use(meRouter);

export default app;
