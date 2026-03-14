import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const categoryId = searchParams.get('categoryId');
    const search = searchParams.get('search');
    const sort = searchParams.get('sort') || 'downloads';
    const security = searchParams.get('security');
    const limit = searchParams.get('limit');

    const orderByMap: Record<string, any> = {
        stars: { stars: 'desc' },
        downloads: { downloads: 'desc' },
        views: { views: 'desc' },
        latest: { createdAt: 'desc' },
    };

    const skills = await prisma.skill.findMany({
        where: {
            isActive: true,
            status: 'PUBLISHED',
            ...(categoryId ? { categories: { some: { categoryId } } } : {}),
            ...(security ? { securityLevel: security } : {}),
            ...(search ? {
                OR: [
                    { name: { contains: search } },
                    { description: { contains: search } },
                    { descriptionZh: { contains: search } },
                ]
            } : {})
        },
        include: {
            categories: { include: { category: true } }
        },
        orderBy: orderByMap[sort] || { downloads: 'desc' },
        ...(limit ? { take: parseInt(limit) } : {})
    });

    return NextResponse.json(skills);
}
