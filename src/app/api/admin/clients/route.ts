import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getAdminSession } from '@/lib/auth';

export async function GET() {
    const session = await getAdminSession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const clients = await prisma.clientApplication.findMany({
        orderBy: [{ order: 'asc' }, { createdAt: 'desc' }]
    });
    return NextResponse.json(clients);
}

export async function POST(request: Request) {
    const session = await getAdminSession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    try {
        const body = await request.json();
        const client = await prisma.clientApplication.create({
            data: {
                name: body.name,
                slug: body.slug,
                logoUrl: body.logoUrl,
                configFormat: body.configFormat || 'json',
                configPathHint: body.configPathHint,
                noobSteps: body.noobSteps,
                noobStepsEn: body.noobStepsEn,
                isActive: body.isActive ?? true,
                order: body.order || 0,
                supportsMcp: body.supportsMcp ?? true,
                supportsSkills: body.supportsSkills ?? true,
                mcpConfigPaths: body.mcpConfigPaths,
                skillConfigPaths: body.skillConfigPaths,
                mcpStepsZh: body.mcpStepsZh,
                mcpStepsEn: body.mcpStepsEn,
                skillStepsZh: body.skillStepsZh,
                skillStepsEn: body.skillStepsEn,
            }
        });
        return NextResponse.json(client, { status: 201 });
    } catch (error) {
        console.error('Create ClientApp error:', error);
        return NextResponse.json({ error: 'Failed to create ClientApp' }, { status: 500 });
    }
}
