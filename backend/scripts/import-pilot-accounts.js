import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import fetch from 'node-fetch';
import Database from 'better-sqlite3';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DEFAULT_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQP2AF0yixedvzkQcGkkLxnAP4fKl26f46dCFHdL6f11_QbeZP6NHLDshKqBkKtZdYLkyH8Rqrtedp5/pub?gid=1067641183&single=true&output=csv';

function maskEmail(email) {
    const at = email.indexOf('@');
    if (at < 0) return '***';
    const local = email.slice(0, at);
    const domain = email.slice(at + 1);
    return `${local.slice(0, 2)}***@${domain}`;
}

function parseAccounts(csvText) {
    const accounts = [];
    let skipped = 0;
    let headerSkipped = false;
    const lines = csvText.replace(/^\uFEFF/, '').split('\n');
    for (const rawLine of lines) {
        const line = rawLine.replace(/\r$/, '');
        if (!line.trim()) continue;
        if (!headerSkipped) {
            headerSkipped = true;
            continue; // cabecera Nombre,Correo
        }
        const comma = line.indexOf(',');
        const name = (comma < 0 ? line : line.slice(0, comma)).trim();
        const email = (comma < 0 ? '' : line.slice(comma + 1)).trim().toLowerCase();
        if (!name || !email || !email.includes('@')) {
            skipped++;
            continue;
        }
        accounts.push({ name, email });
    }
    return { accounts, skipped };
}

async function loadCsv(source) {
    if (/^https?:\/\//i.test(source)) {
        const res = await fetch(source);
        if (!res.ok) {
            throw new Error(`No se pudo descargar la hoja (HTTP ${res.status})`);
        }
        return res.text();
    }
    return fs.readFile(source, 'utf8');
}

const CREATE_TABLE = `
        CREATE TABLE IF NOT EXISTS pilot_accounts (
            email TEXT PRIMARY KEY COLLATE NOCASE,
            pilot_name TEXT NOT NULL
        );
`;

async function main() {
    const args = process.argv.slice(2);
    const dryRun = args.includes('--dry-run');
    const source = args.find(a => !a.startsWith('-')) || DEFAULT_URL;

    let csvText;
    try {
        csvText = await loadCsv(source);
    } catch (error) {
        const reason = error instanceof Error ? error.message : String(error);
        console.error(`Error leyendo la hoja de cuentas: ${reason}`);
        process.exit(1);
    }

    const { accounts, skipped } = parseAccounts(csvText);

    if (dryRun) {
        console.log(`Filas válidas: ${accounts.length}`);
        console.log(`Filas omitidas: ${skipped}`);
        for (const { name, email } of accounts) {
            console.log(`${name} -> ${maskEmail(email)}`);
        }
        return;
    }

    const dbPath = process.env.DB_PATH || path.join(__dirname, '..', 'database.sqlite');
    let db;
    try {
        db = new Database(dbPath);
        db.exec(CREATE_TABLE);
        const upsert = db.prepare(
            'INSERT INTO pilot_accounts (email, pilot_name) VALUES (?, ?) ON CONFLICT(email) DO UPDATE SET pilot_name = excluded.pilot_name'
        );
        const insertMany = db.transaction((rows) => {
            for (const { name, email } of rows) upsert.run(email, name);
        });
        insertMany(accounts);
        console.log(`Filas válidas: ${accounts.length}`);
        console.log(`Filas omitidas: ${skipped}`);
        console.log(`Cuentas importadas en ${dbPath}`);
    } catch (error) {
        const reason = error instanceof Error ? error.message : String(error);
        console.error(`Error escribiendo en la base de datos: ${reason}`);
        process.exitCode = 1;
    } finally {
        db?.close();
    }
}

main();
