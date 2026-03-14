import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET() {
    try {
        const workflows = await prisma.workflowRecipe.findMany({
            include: {
                items: {
                    include: {
                        mcpServer: {
                            select: {
                                id: true,
                                name: true,
                                slug: true,
                                summary: true,
                                description: true,
                                summaryZh: true,
                                securityLevel: true,
                                logoUrl: true
                            }
                        },
                        skill: {
                            select: {
                                id: true,
                                name: true,
                                slug: true,
                                summaryZh: true,
                                description: true,
                                securityLevel: true
                            }
                        }
                    },
                    orderBy: { order: 'asc' }
                }
            },
            orderBy: { order: 'asc' }
        });

        return NextResponse.json(workflows);
    } catch (error) {
        console.error('Failed to fetch workflows:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
