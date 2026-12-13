import { Router, Request, Response } from 'express';
import db from '../db.js';
import { requireV3 } from '../middleware/requireV3.js';
import { isSafeIdentifier, tableExists, quoteIdent } from '../utils/sqlSafety.js';
import type { ApiResponse, ColumnInfo } from '../types.js';

const router = Router();

router.post('/api/v3/manage/:table', requireV3, (req: Request, res: Response) => {
    const { table } = req.params;
    const { action, ...payload } = req.body as Record<string, unknown>;

    if (!isSafeIdentifier(table)) {
        return res.status(400).json({ success: false, error: 'Invalid table name' } satisfies ApiResponse);
    }
    if (!tableExists(table)) {
        return res.status(404).json({ success: false, error: 'Table not found' } satisfies ApiResponse);
    }

    const quotedTable = quoteIdent(table);

    try {
        const columnsInfo = db.prepare(`PRAGMA table_info(${quotedTable})`).all() as ColumnInfo[];
        if (!columnsInfo.length) {
            return res.status(404).json({ success: false, error: 'Table not found' } satisfies ApiResponse);
        }

        const validColumns = columnsInfo.map(c => c.name);
        const pkColumns = columnsInfo.filter(c => c.pk > 0).map(c => c.name);

        if (action === 'addItem' || action === 'add') {
            const keys = Object.keys(payload).filter(k => validColumns.includes(k) && k !== 'id');
            if (keys.length === 0) {
                return res.status(400).json({ success: false, error: 'No valid columns to insert' } satisfies ApiResponse);
            }
            const values = keys.map(k => (typeof payload[k] === 'boolean' ? (payload[k] ? 1 : 0) : payload[k]));
            db.prepare(`INSERT INTO ${quotedTable} (${keys.map(quoteIdent).join(', ')}) VALUES (${keys.map(() => '?').join(', ')})`).run(...values);
            return res.json({ success: true, message: 'Item added' } satisfies ApiResponse);
        }

        if (action === 'updateItem' || action === 'update') {
            const updateKeys = Object.keys(payload).filter(k => validColumns.includes(k) && !pkColumns.includes(k));
            if (updateKeys.length === 0) {
                return res.status(400).json({ success: false, error: 'No valid columns to update' } satisfies ApiResponse);
            }
            const values = [
                ...updateKeys.map(k => (typeof payload[k] === 'boolean' ? (payload[k] ? 1 : 0) : payload[k])),
                ...pkColumns.map(k => payload[k]),
            ];
            db.prepare(`UPDATE ${quotedTable} SET ${updateKeys.map(k => `${quoteIdent(k)} = ?`).join(', ')} WHERE ${pkColumns.map(k => `${quoteIdent(k)} = ?`).join(' AND ')}`).run(...values);
            return res.json({ success: true, message: 'Item updated' } satisfies ApiResponse);
        }

        if (action === 'deleteItem' || action === 'delete') {
            const values = pkColumns.map(k => payload[k]);
            db.prepare(`DELETE FROM ${quotedTable} WHERE ${pkColumns.map(k => `${quoteIdent(k)} = ?`).join(' AND ')}`).run(...values);
            return res.json({ success: true, message: 'Item deleted' } satisfies ApiResponse);
        }

        res.status(400).json({ success: false, error: 'Invalid action' } satisfies ApiResponse);
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message } satisfies ApiResponse);
    }
});

export default router;
