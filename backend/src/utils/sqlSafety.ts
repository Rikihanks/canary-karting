import db from '../db.js';

// Identificador SQL seguro: letras, números y _ ; no empieza por número.
export const IDENTIFIER_RE = /^[A-Za-z_][A-Za-z0-9_]*$/;
export const ALLOWED_COLUMN_TYPES = ['TEXT', 'INTEGER', 'REAL', 'BLOB'] as const; // los que ofrece AdminDatabaseV3

export const isSafeIdentifier = (value: unknown): value is string =>
    typeof value === 'string' && IDENTIFIER_RE.test(value);

// Tablas reales de la BD (sin las internas de SQLite).
export const listTables = (): string[] =>
    (db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'").all() as { name: string }[])
        .map(r => r.name);

export const tableExists = (name: unknown): name is string =>
    isSafeIdentifier(name) && listTables().includes(name);

// Devuelve el tipo normalizado (TEXT por defecto) o null si no está permitido.
export const normalizeColumnType = (value: unknown): string | null => {
    if (value === undefined || value === null || value === '') return 'TEXT';
    if (typeof value !== 'string') return null;
    const upper = value.trim().toUpperCase();
    return (ALLOWED_COLUMN_TYPES as readonly string[]).includes(upper) ? upper : null;
};

// Cita un identificador ya validado.
export const quoteIdent = (name: string): string => `"${name}"`;
