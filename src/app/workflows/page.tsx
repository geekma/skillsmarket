import prisma from '@/lib/prisma';
import WorkflowsListClient from './WorkflowsListClient';

export const metadata = {
    title: 'Workflows | AI Superpower Market',
    description: 'SOP workflow recipes for one-click AI environment setup.',
};

export default async function WorkflowsPage() {
    const workflows = await prisma.workflowRecipe.findMany({
        include: {
            items: {
                include: { mcpServer: { select: { id: true, name: true, slug: true, summaryZh: true, summary: true, description: true, securityLevel: true, logoUrl: true } } },
                orderBy: { order: 'asc' }
            }
        },
        orderBy: { order: 'asc' }
    });

    return <WorkflowsListClient workflows={JSON.parse(JSON.stringify(workflows))} />;
}
