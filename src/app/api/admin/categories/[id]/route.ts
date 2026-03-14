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
        const category = await prisma.category.findUnique({
            where: { id: (await params).id },
        });

        if (!category) return NextResponse.json({ error: 'Not found' }, { status: 404 });
        return NextResponse.json(category);
    } catch (error) {
        console.error('Fetch Category error:', error);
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
        const category = await prisma.category.update({
            where: { id: (await params).id },
            data: {
                name: body.name,
                nameZh: body.nameZh,
                description: body.description,
                icon: body.icon,
                order: body.order || 0,
            }
        });
        return NextResponse.json(category);
    } catch (error) {
        console.error('Update Category error:', error);
        return NextResponse.json({ error: 'Failed to update Category' }, { status: 500 });
    }
}

export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const session = await getAdminSession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    try {
        await prisma.category.delete({
            where: { id: (await params).id }
        });
        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Delete Category error:', error);
        return NextResponse.json({ error: 'Failed to delete Category' }, { status: 500 });
    }
}
