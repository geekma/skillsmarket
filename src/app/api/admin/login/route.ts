import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { verifyPassword, generateSessionToken, ADMIN_SESSION_COOKIE } from '@/lib/auth';

export async function POST(request: Request) {
    try {
        const { username, password } = await request.json();

        if (!username || !password) {
            return NextResponse.json({ error: '请输入用户名和密码' }, { status: 400 });
        }

        const user = await prisma.adminUser.findUnique({ where: { username } });
        if (!user || !verifyPassword(password, user.password)) {
            return NextResponse.json({ error: '用户名或密码错误' }, { status: 401 });
        }

        const token = generateSessionToken(user.id);
        
        const NINETY_DAYS_MS = 90 * 24 * 60 * 60 * 1000;
        const u = user as any;
        const lastChangedMs = u.passwordChangedAt ? new Date(u.passwordChangedAt).getTime() : 0;
        const isExpired = Date.now() - lastChangedMs > NINETY_DAYS_MS;
        const requiresPasswordChange = u.mustChangePassword || isExpired;

        const response = NextResponse.json({ 
            success: true, 
            username: user.username,
            requiresPasswordChange 
        });
        response.cookies.set(ADMIN_SESSION_COOKIE, token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            path: '/',
            maxAge: 60 * 60 * 24 * 7 // 7 days
        });

        return response;
    } catch (error) {
        console.error('Login error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
