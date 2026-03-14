import { Metadata } from 'next';
import prisma from '@/lib/prisma';
import WorkflowDetailClient from './WorkflowDetailClient';

async function getWorkflow(id: string) {
    return await prisma.workflowRecipe.findUnique({
        where: { id },
        include: {
            items: {
                include: {
                    mcpServer: {
                        include: {
                            categories: { include: { category: true } },
                            installTemplates: { include: { clientApplication: true } }
                        }
                    },
                    skill: {
                        include: {
                            categories: { include: { category: true } },
                            installTemplates: { include: { clientApplication: true } }
                        }
                    }
                },
                orderBy: { order: 'asc' }
            }
        }
    });
}

async function getClients() {
    return await prisma.clientApplication.findMany({
        where: { isActive: true },
        orderBy: { order: 'asc' }
    });
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
    const { id } = await params;
    const wf = await getWorkflow(id);
    if (!wf) return { title: 'Not Found' };
    return { title: wf.nameZh + " | AI Superpower Market", description: wf.descriptionZh };
}

export default async function WorkflowDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const wf = await getWorkflow(id);
    const clients = await getClients();

    if (!wf) {
        return (
            <div className="max-w-7xl mx-auto px-4 py-24 text-center">
                <h1 className="text-3xl font-bold">Not Found</h1>
            </div>
        );
    }

    return <WorkflowDetailClient workflow={JSON.parse(JSON.stringify(wf))} clients={JSON.parse(JSON.stringify(clients))} />;
}
