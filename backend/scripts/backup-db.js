import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import Database from 'better-sqlite3';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function pad(value) {
    return String(value).padStart(2, '0');
}

function timestamp() {
    const now = new Date();
    const year = now.getFullYear();
    const month = pad(now.getMonth() + 1);
    const day = pad(now.getDate());
    const hours = pad(now.getHours());
    const minutes = pad(now.getMinutes());
    const seconds = pad(now.getSeconds());
    return `${year}-${month}-${day}_${hours}-${minutes}-${seconds}`;
}

async function main() {
    const origen = process.env.DB_PATH || path.join(__dirname, '..', 'database.sqlite');

    if (!fs.existsSync(origen)) {
        console.error(`No existe la base de datos: ${origen}`);
        process.exit(1);
    }

    const backupsDir = path.join(__dirname, '..', 'backups');
    fs.mkdirSync(backupsDir, { recursive: true });

    const destino = path.join(backupsDir, `database-${timestamp()}.sqlite`);

    try {
        const db = new Database(origen, { readonly: true, fileMustExist: true });
        await db.backup(destino);
        db.close();
        console.log(`Copia creada: ${destino}`);
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
}

main();
