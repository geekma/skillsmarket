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
        const client = await prisma.clientApplication.findUnique({
            where: { id: (await params).id },
        });

        if (!client) return NextResponse.json({ error: 'Not found' }, { status: 404 });
        return NextResponse.json(client);
    } catch (error) {
        console.error('Fetch ClientApp error:', error);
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
        const client = await prisma.clientApplication.update({
            where: { id: (await params).id },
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
        return NextResponse.json(client);
    } catch (error) {
        console.error('Update ClientApp error:', error);
        return NextResponse.json({ error: 'Failed to update ClientApp' }, { status: 500 });
    }
}

export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const session = await getAdminSession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    try {
        await prisma.clientApplication.delete({
            where: { id: (await params).id }
        });
        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Delete ClientApp error:', error);
        return NextResponse.json({ error: 'Failed to delete ClientApp' }, { status: 500 });
    }
}
