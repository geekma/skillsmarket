import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getAdminSession } from '@/lib/auth';

export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const session = await getAdminSession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    try {
        const sitePage = await prisma.sitePage.findUnique({
            where: { id: (await params).id },
        });

        if (!sitePage) return NextResponse.json({ error: 'Not found' }, { status: 404 });
        return NextResponse.json(sitePage);
    } catch (error) {
        console.error('Fetch SitePage error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

export async function PUT(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const session = await getAdminSession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    try {
        const body = await request.json();
        const sitePage = await prisma.sitePage.update({
            where: { id: (await params).id },
            data: {
                slug: body.slug,
                title: body.title,
                titleZh: body.titleZh,
                contentEn: body.contentEn,
                contentZh: body.contentZh,
                isActive: body.isActive ?? true,
            }
        });
        return NextResponse.json(sitePage);
    } catch (error) {
        console.error('Update SitePage error:', error);
        return NextResponse.json({ error: 'Failed to update SitePage' }, { status: 500 });
    }
}

export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const session = await getAdminSession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    try {
        await prisma.sitePage.delete({
            where: { id: (await params).id }
        });
        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Delete SitePage error:', error);
        return NextResponse.json({ error: 'Failed to delete SitePage' }, { status: 500 });
    }
}
