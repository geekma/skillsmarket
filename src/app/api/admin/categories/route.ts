import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getAdminSession } from '@/lib/auth';

export async function GET() {
    const session = await getAdminSession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const categories = await prisma.category.findMany({
        orderBy: [{ order: 'asc' }, { createdAt: 'desc' }]
    });
    return NextResponse.json(categories);
}

export async function POST(request: Request) {
    const session = await getAdminSession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    try {
        const body = await request.json();
        const category = await prisma.category.create({
            data: {
                name: body.name,
                nameZh: body.nameZh,
                description: body.description,
                icon: body.icon,
                order: body.order || 0,
            }
        });
        return NextResponse.json(category, { status: 201 });
    } catch (error) {
        console.error('Create Category error:', error);
        return NextResponse.json({ error: 'Failed to create Category' }, { status: 500 });
    }
}
