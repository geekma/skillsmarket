import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

// POST /api/stats — 记录浏览/下载统计
// body: { type: "view" | "download", targetType: "mcp" | "skill", targetId: string }
export async function POST(request: Request) {
    try {
        const { type, targetType, targetId } = await request.json();

        if (!type || !targetType || !targetId) {
            return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
        }

        if (targetType === 'mcp') {
            if (type === 'view') {
                await prisma.mcpServer.update({ where: { id: targetId }, data: { views: { increment: 1 } } });
            }
        } else if (targetType === 'skill') {
            if (type === 'view') {
                await prisma.skill.update({ where: { id: targetId }, data: { views: { increment: 1 } } });
            } else if (type === 'download') {
                await prisma.skill.update({ where: { id: targetId }, data: { downloads: { increment: 1 } } });
            }
        }

        return NextResponse.json({ ok: true });
    } catch (error) {
        console.error('Stats error:', error);
        return NextResponse.json({ error: 'failed' }, { status: 500 });
    }
}
