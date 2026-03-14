import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getAdminSession } from '@/lib/auth';

// GET: List all Workflows
export async function GET() {
    const session = await getAdminSession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const workflows = await prisma.workflowRecipe.findMany({
        include: {
            items: { include: { mcpServer: true, skill: true } },
        },
        orderBy: { createdAt: 'desc' }
    });
    return NextResponse.json(workflows);
}

// POST: Create new Workflow
export async function POST(request: Request) {
    const session = await getAdminSession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    try {
        const body = await request.json();
        const workflow = await prisma.workflowRecipe.create({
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
        return NextResponse.json(workflow, { status: 201 });
    } catch (error) {
        console.error('Create Workflow error:', error);
        return NextResponse.json({ error: 'Failed to create Workflow' }, { status: 500 });
    }
}
