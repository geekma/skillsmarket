import { cookies } from 'next/headers';
import prisma from './prisma';

const ADMIN_SESSION_COOKIE = 'admin_session';
const SESSION_SECRET = process.env.ADMIN_SECRET || 'mcp-market-admin-2024-secret';

// Simple hash function (for demo; in production use bcrypt)
export function hashPassword(password: string): string {
    const crypto = require('crypto');
    return crypto.createHash('sha256').update(password + SESSION_SECRET).digest('hex');
}

export function verifyPassword(password: string, hash: string): boolean {
    return hashPassword(password) === hash;
}

export function generateSessionToken(userId: string): string {
    const crypto = require('crypto');
    const payload = userId + ':' + Date.now();
    return Buffer.from(payload).toString('base64') + '.' +
        crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('hex');
}

export function verifySessionToken(token: string): string | null {
    try {
        const crypto = require('crypto');
        const [payloadB64, sig] = token.split('.');
        const payload = Buffer.from(payloadB64, 'base64').toString();
        const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('hex');
        if (sig !== expectedSig) return null;
        const userId = payload.split(':')[0];
        return userId;
    } catch {
        return null;
    }
}

export async function getAdminSession(): Promise<{ userId: string, requiresPasswordChange?: boolean } | null> {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get(ADMIN_SESSION_COOKIE);
    if (!sessionCookie) return null;
    const userId = verifySessionToken(sessionCookie.value);
    if (!userId) return null;
    // Verify user still exists
    const user = await prisma.adminUser.findUnique({ where: { id: userId } });
    if (!user) return null;

    // Check password expiration (90 days)
    const NINETY_DAYS_MS = 90 * 24 * 60 * 60 * 1000;
    const u = user as any;
    const lastChangedMs = u.passwordChangedAt ? new Date(u.passwordChangedAt).getTime() : 0;
    const isExpired = Date.now() - lastChangedMs > NINETY_DAYS_MS;
    const requiresPasswordChange = u.mustChangePassword || isExpired;

    return { userId: user.id, requiresPasswordChange };
}

export { ADMIN_SESSION_COOKIE };
