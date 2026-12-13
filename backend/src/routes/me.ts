import { Router, Request, Response } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { getPilotNameByEmail } from '../db.js';
import type { ApiResponse } from '../types.js';

const router = Router();

// Quién soy: piloto vinculado a la cuenta de Google y si es admin.
router.get('/api/v3/me', requireAuth, (req: Request, res: Response) => {
    const { email, isAdmin } = req.auth!;
    const nombre = getPilotNameByEmail(email);
    if (!nombre && !isAdmin) {
        return res.status(404).json({ success: false, error: 'Esta cuenta no corresponde a ningún piloto' } satisfies ApiResponse);
    }
    return res.json({ success: true, data: { nombre, correo: email, isAdmin } } satisfies ApiResponse);
});

export default router;
