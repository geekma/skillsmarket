import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getAdminSession } from '@/lib/auth';

export async function POST(request: Request) {
    const session = await getAdminSession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    try {
        const { ids, action } = await request.json();

        if (!ids || !Array.isArray(ids) || ids.length === 0) {
            return NextResponse.json({ error: 'Missing ids' }, { status: 400 });
        }

        let data: any = {};
        switch (action) {
            case 'approve':
                data = { status: 'PUBLISHED' };
                break;
            case 'reject':
                data = { status: 'REJECTED' };
                break;
            case 'online':
                data = { isActive: true };
                break;
            case 'offline':
                data = { isActive: false };
                break;
            default:
                return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
        }

        await prisma.mcpServer.updateMany({
            where: { id: { in: ids } },
            data
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Batch MCP action error:', error);
        return NextResponse.json({ error: 'Failed to perform batch action' }, { status: 500 });
    }
}
