import { describe, expect, it } from 'vitest';
import db, { initDatabase, seedAdmins, isAdminEmail, getPilotNameByEmail } from './db.js';

const columns = (table: string) =>
    (db.prepare(`PRAGMA table_info(${table})`).all() as Array<{ name: string; dflt_value: string | null }>);

describe('initDatabase', () => {
    it('crea pilots con activo y puntos_ajuste', () => {
        initDatabase();
        const cols = columns('pilots');
        const byName = Object.fromEntries(cols.map(c => [c.name, c]));
        expect(Object.keys(byName)).toEqual(expect.arrayContaining([
            'name', 'team', 'photo', 'division', 'season', 'championship', 'dotdTimes', 'activo', 'puntos_ajuste',
        ]));
        expect(byName.activo.dflt_value).toBe('1');
        expect(byName.puntos_ajuste.dflt_value).toBe('0');
    });

    it('crea results con las columnas añadidas por migración', () => {
        initDatabase();
        const names = columns('results').map(c => c.name);
        expect(names).toEqual(expect.arrayContaining(['kart', 'sancion', 'amonestacion', 'descalificacion', 'temporada']));
    });

    it('es idempotente (se puede llamar varias veces)', () => {
        expect(() => { initDatabase(); initDatabase(); }).not.toThrow();
    });

    it('seedAdmins es idempotente y isAdminEmail es case-insensitive', () => {
        seedAdmins(['Admin@Example.com', 'ADMIN@EXAMPLE.COM']);
        seedAdmins(['Admin@Example.com', 'ADMIN@EXAMPLE.COM']);
        expect(isAdminEmail('admin@example.com')).toBe(true);
        expect(isAdminEmail('ADMIN@EXAMPLE.COM')).toBe(true);
        expect(isAdminEmail('otro@x.com')).toBe(false);
    });

    it('getPilotNameByEmail es case-insensitive y null cuando no existe', () => {
        initDatabase();
        db.prepare('INSERT OR REPLACE INTO pilot_accounts (email, pilot_name) VALUES (?, ?)').run('Luis@Gmail.com', 'Luis Hidalgo');
        expect(getPilotNameByEmail('luis@gmail.com')).toBe('Luis Hidalgo');
        expect(getPilotNameByEmail('LUIS@GMAIL.COM')).toBe('Luis Hidalgo');
        expect(getPilotNameByEmail('  luis@gmail.com  ')).toBe('Luis Hidalgo');
        expect(getPilotNameByEmail('nadie@gmail.com')).toBeNull();
    });
});
