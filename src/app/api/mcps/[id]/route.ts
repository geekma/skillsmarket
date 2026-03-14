import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const id = (await params).id;
        const mcp = await prisma.mcpServer.findUnique({
            where: {
                id: id,
            },
            include: {
                categories: {
                    include: { category: true }
                },
                requiredEnvs: {
                    orderBy: { order: 'asc' }
                },
                installTemplates: {
                    include: { clientApplication: true }
                }
            }
        });

        if (!mcp) {
            return NextResponse.json({ error: 'MCP Server not found' }, { status: 404 });
        }

        return NextResponse.json(mcp);
    } catch (error) {
        console.error('Failed to fetch MCP server details:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
