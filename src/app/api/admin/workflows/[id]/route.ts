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
        const workflow = await prisma.workflowRecipe.findUnique({
            where: { id: (await params).id },
            include: {
                items: { include: { mcpServer: true, skill: true } },
            }
        });

        if (!workflow) return NextResponse.json({ error: 'Not found' }, { status: 404 });
        return NextResponse.json(workflow);
    } catch (error) {
        console.error('Fetch Workflow error:', error);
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
        
        // Update workflow and its items (delete existing and recreate)
        await prisma.workflowItem.deleteMany({ where: { workflowRecipeId: (await params).id } });
        
        const workflow = await prisma.workflowRecipe.update({
            where: { id: (await params).id },
            data: {
                name: body.name,
                nameZh: body.nameZh,
                description: body.description,
                descriptionZh: body.descriptionZh,
                icon: body.icon,
                badge: body.badge,
                flowData: body.flowData,
                recommendedPrompts: Array.isArray(body.recommendedPrompts) 
                    ? JSON.stringify(body.recommendedPrompts) 
                    : body.recommendedPrompts,
                isFeatured: body.isFeatured ?? false,
                order: body.order || 0,
                installHelp: body.installHelp,
                installHelpZh: body.installHelpZh,
                combinedInstallCmd: body.combinedInstallCmd,
                items: {
                    create: (body.items || []).map((item: any, index: number) => ({
                        mcpServerId: item.mcpServerId || null,
                        skillId: item.skillId || null,
                        order: index,
                        note: item.note
                    }))
                }
            }
        });
        return NextResponse.json(workflow);
    } catch (error) {
        console.error('Update Workflow error:', error);
        return NextResponse.json({ error: 'Failed to update Workflow' }, { status: 500 });
    }
}

export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const session = await getAdminSession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    try {
        await prisma.workflowRecipe.delete({
            where: { id: (await params).id }
        });
        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Delete Workflow error:', error);
        return NextResponse.json({ error: 'Failed to delete Workflow' }, { status: 500 });
    }
}
