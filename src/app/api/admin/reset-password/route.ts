import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { hashPassword, verifyPassword, getAdminSession } from '@/lib/auth';

export async function POST(request: Request) {
    try {
        const session = await getAdminSession();
        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { oldPassword, newPassword } = await request.json();

        if (!oldPassword || !newPassword) {
            return NextResponse.json({ error: '请提供旧密码和新密码' }, { status: 400 });
        }

        if (oldPassword === newPassword) {
            return NextResponse.json({ error: '新密码不能与旧密码相同' }, { status: 400 });
        }

        if (newPassword.length < 6) {
            return NextResponse.json({ error: '新密码至少需要 6 个字符' }, { status: 400 });
        }

        const user = await prisma.adminUser.findUnique({ where: { id: session.userId } });
        if (!user || !verifyPassword(oldPassword, user.password)) {
            return NextResponse.json({ error: '旧密码错误' }, { status: 401 });
        }

        const newHash = hashPassword(newPassword);

        await prisma.adminUser.update({
            where: { id: user.id },
            data: {
                password: newHash,
                mustChangePassword: false,
                passwordChangedAt: new Date()
            }
        });

        return NextResponse.json({ success: true, message: '密码修改成功' });
    } catch (error) {
        console.error('Reset password error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
