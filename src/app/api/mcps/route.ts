import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const categoryId = searchParams.get('categoryId');
    const search = searchParams.get('search');
    const sort = searchParams.get('sort') || 'stars';
    const security = searchParams.get('security');
    const limit = searchParams.get('limit');

    try {
        const orderByMap: Record<string, any> = {
            stars: { stars: 'desc' },
            downloads: { stars: 'desc' }, // MCP has no downloads, fallback to stars
            views: { views: 'desc' },
            latest: { createdAt: 'desc' },
        };

        const mcps = await prisma.mcpServer.findMany({
            where: {
                isActive: true,
                status: 'PUBLISHED',
                ...(categoryId ? { categories: { some: { categoryId } } } : {}),
                ...(security ? { securityLevel: security } : {}),
                ...(search ? {
                    OR: [
                        { name: { contains: search } },
                        { descriptionZh: { contains: search } },
                        { summaryZh: { contains: search } },
                        { description: { contains: search } },
                    ]
                } : {})
            },
            include: {
                categories: { include: { category: true } }
            },
            orderBy: orderByMap[sort] || { stars: 'desc' },
            ...(limit ? { take: parseInt(limit) } : {})
        });

        return NextResponse.json(mcps);
    } catch (error) {
        console.error('Failed to fetch MCP servers:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
