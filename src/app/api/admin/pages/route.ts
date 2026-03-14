import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getAdminSession } from '@/lib/auth';

export async function GET() {
    const session = await getAdminSession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const pages = await prisma.sitePage.findMany({
        orderBy: { createdAt: 'desc' }
    });
    return NextResponse.json(pages);
}

export async function POST(request: Request) {
    const session = await getAdminSession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    try {
        const body = await request.json();
        const sitePage = await prisma.sitePage.create({
            data: {
                slug: body.slug,
                title: body.title,
                titleZh: body.titleZh,
                contentEn: body.contentEn,
                contentZh: body.contentZh,
                isActive: body.isActive ?? true,
            }
        });
        return NextResponse.json(sitePage, { status: 201 });
    } catch (error) {
        console.error('Create SitePage error:', error);
        return NextResponse.json({ error: 'Failed to create SitePage' }, { status: 500 });
    }
}
