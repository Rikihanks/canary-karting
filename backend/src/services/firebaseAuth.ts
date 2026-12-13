import { initializeApp, getApps } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { config } from '../config.js';

export interface VerifiedToken { email: string; emailVerified: boolean; uid: string; }
export type TokenVerifier = (idToken: string) => Promise<VerifiedToken>;

const firebaseVerifier: TokenVerifier = async (idToken) => {
    if (!getApps().length) initializeApp({ projectId: config.firebaseProjectId });
    const decoded = await getAuth().verifyIdToken(idToken);
    return { email: decoded.email ?? '', emailVerified: decoded.email_verified === true, uid: decoded.uid };
};

let verifier: TokenVerifier = firebaseVerifier;

export const verifyIdToken: TokenVerifier = (idToken) => verifier(idToken);

// Solo para tests: sustituye el verificador real por uno simulado.
export function setTokenVerifier(fn: TokenVerifier | null): void {
    verifier = fn ?? firebaseVerifier;
}
