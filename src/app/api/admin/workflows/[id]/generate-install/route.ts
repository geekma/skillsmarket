import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getAdminSession } from '@/lib/auth';
import { WorkflowAgent } from '@/lib/agents/WorkflowAgent';

export async function POST(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const session = await getAdminSession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    try {
        const { id } = await params;

        const workflow = await prisma.workflowRecipe.findUnique({
            where: { id },
            include: {
                items: {
                    include: {
                        mcpServer: {
                            include: {
                                installTemplates: true
                            }
                        },
                        skill: {
                            include: {
                                installTemplates: true
                            }
                        }
                    }
                }
            }
        });

        if (!workflow) return NextResponse.json({ error: 'Workflow not found' }, { status: 404 });

        // Get all active clients to generate guides for
        const clients = await prisma.clientApplication.findMany({
            where: { isActive: true }
        });

        const agent = new WorkflowAgent();
        const components = workflow.items.map(item => {
            const target = item.skill || item.mcpServer;
            // Get any available install command as a hint for the agent
            const template = target?.installTemplates?.[0];
            return {
                name: target?.name || 'Unknown',
                type: item.skill ? 'Skill' as const : 'MCP' as const,
                installCommand: template?.installCommand || '',
                description: item.note || (item.skill ? item.skill.summaryZh : item.mcpServer?.summaryZh) || ''
            };
        });

        const result = await agent.run({
            name: workflow.name,
            components,
            clients: clients.map(c => c.name)
        });

        return NextResponse.json(result);
    } catch (error) {
        console.error('Generate Workflow Install error:', error);
        return NextResponse.json({ error: 'Failed to generate installation guide' }, { status: 500 });
    }
}
