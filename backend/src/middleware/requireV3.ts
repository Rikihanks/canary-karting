import type { Request, Response, NextFunction } from 'express';
import { config } from '../config.js';
import type { ApiResponse } from '../types.js';

// Corta con 503 si la API V3 está desactivada (ENABLE_V3 != 'true').
// Lee config.enableV3 en cada petición para que se pueda cambiar en caliente (los tests lo hacen).
export function requireV3(_req: Request, res: Response, next: NextFunction) {
    if (!config.enableV3) {
        return res.status(503).json({ success: false, error: 'V3 API is currently disabled' } satisfies ApiResponse);
    }
    next();
}
