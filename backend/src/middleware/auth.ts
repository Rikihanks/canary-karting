import type { Request, Response, NextFunction } from 'express';
import { config } from '../config.js';
import { isAdminEmail } from '../db.js';
import { verifyIdToken } from '../services/firebaseAuth.js';
import type { ApiResponse } from '../types.js';

export interface AuthInfo { email: string; isAdmin: boolean; }

declare global {
    namespace Express {
        interface Request { auth?: AuthInfo; }
    }
}

const DEV_EMAIL = 'dev@localhost';

// Comprueba el token de Firebase (Authorization: Bearer <idToken>) y deja req.auth = { email, isAdmin }.
export async function requireAuth(req: Request, res: Response, next: NextFunction) {
    if (config.authDevBypass) {
        req.auth = { email: DEV_EMAIL, isAdmin: true };
        return next();
    }
    const header = req.headers.authorization || '';
    const match = /^Bearer\s+(\S+)$/i.exec(header);
    if (!match) {
        return res.status(401).json({ success: false, error: 'Falta el token de sesión' } satisfies ApiResponse);
    }
    try {
        const token = await verifyIdToken(match[1]);
        if (!token.email || !token.emailVerified) {
            return res.status(401).json({ success: false, error: 'Cuenta sin email verificado' } satisfies ApiResponse);
        }
        const email = token.email.toLowerCase();
        req.auth = { email, isAdmin: isAdminEmail(email) };
        return next();
    } catch {
        return res.status(401).json({ success: false, error: 'Sesión no válida o caducada' } satisfies ApiResponse);
    }
}

// Igual que requireAuth y además exige que el email esté en la tabla admins.
export async function requireAdmin(req: Request, res: Response, next: NextFunction) {
    await requireAuth(req, res, () => {
        if (!req.auth?.isAdmin) {
            return res.status(403).json({ success: false, error: 'Acceso solo para administradores' } satisfies ApiResponse);
        }
        next();
    });
}
