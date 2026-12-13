import { Router, Request, Response } from 'express';
import db from '../db.js';
import { requireV3 } from '../middleware/requireV3.js';
import { isSafeIdentifier, tableExists, listTables, normalizeColumnType, quoteIdent } from '../utils/sqlSafety.js';
import type { ApiResponse, ColumnInfo } from '../types.js';

const router = Router();

router.get('/api/v3/tables', (_req: Request, res: Response) => {
    try {
        res.json({ success: true, tables: listTables() } satisfies ApiResponse);
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message } satisfies ApiResponse);
    }
});

router.get('/api/v3/schema/:table', (req: Request, res: Response) => {
    const { table } = req.params;

    if (!isSafeIdentifier(table)) {
        return res.status(400).json({ success: false, error: 'Invalid table name' } satisfies ApiResponse);
    }
    if (!tableExists(table)) {
        return res.status(404).json({ success: false, error: 'Table not found' } satisfies ApiResponse);
    }

    try {
        const columns = db.prepare(`PRAGMA table_info(${quoteIdent(table)})`).all() as ColumnInfo[];
        res.json({ success: true, columns });
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message } satisfies ApiResponse);
    }
});

router.post('/api/v3/schema/modify', requireV3, (req: Request, res: Response) => {
    const { table, action, columnName, newColumnName, columnType } = req.body as Record<string, string>;

    const knownActions = ['addColumn', 'renameColumn', 'dropColumn'];
    if (!knownActions.includes(action)) {
        return res.status(400).json({ success: false, error: 'Invalid schema action' } satisfies ApiResponse);
    }

    if (!tableExists(table)) {
        return res.status(400).json({ success: false, error: 'Invalid table name' } satisfies ApiResponse);
    }
    if (!isSafeIdentifier(columnName)) {
        return res.status(400).json({ success: false, error: 'Invalid column name' } satisfies ApiResponse);
    }
    if (action === 'renameColumn' && !isSafeIdentifier(newColumnName)) {
        return res.status(400).json({ success: false, error: 'Invalid new column name' } satisfies ApiResponse);
    }

    const quotedTable = quoteIdent(table);
    const quotedColumn = quoteIdent(columnName);

    try {
        if (action === 'addColumn') {
            const type = normalizeColumnType(columnType);
            if (type === null) {
                return res.status(400).json({ success: false, error: 'Invalid column type' } satisfies ApiResponse);
            }
            db.prepare(`ALTER TABLE ${quotedTable} ADD COLUMN ${quotedColumn} ${type}`).run();
            return res.json({ success: true, message: ['Column', columnName, 'added to', table].join(' ') } satisfies ApiResponse);
        }

        if (action === 'renameColumn') {
            db.prepare(`ALTER TABLE ${quotedTable} RENAME COLUMN ${quotedColumn} TO ${quoteIdent(newColumnName)}`).run();
            return res.json({ success: true, message: ['Column', columnName, 'renamed to', newColumnName, 'in', table].join(' ') } satisfies ApiResponse);
        }

        db.prepare(`ALTER TABLE ${quotedTable} DROP COLUMN ${quotedColumn}`).run();
        return res.json({ success: true, message: ['Column', columnName, 'dropped from', table].join(' ') } satisfies ApiResponse);
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message } satisfies ApiResponse);
    }
});

export default router;
