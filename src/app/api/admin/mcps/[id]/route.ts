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
        const mcp = await prisma.mcpServer.findUnique({
            where: { id: (await params).id },
            include: {
                categories: { include: { category: true } },
                requiredEnvs: true,
                installTemplates: { include: { clientApplication: true } },
            }
        });

        if (!mcp) return NextResponse.json({ error: 'Not found' }, { status: 404 });
        return NextResponse.json(mcp);
    } catch (error) {
        console.error('Fetch MCP error:', error);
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
        const mcp = await prisma.mcpServer.update({
            where: { id: (await params).id },
            data: {
                name: body.name,
                slug: body.slug,
                description: body.description,
                descriptionZh: body.descriptionZh,
                summary: body.summary,
                summaryZh: body.summaryZh,
                githubUrl: body.githubUrl,
                npmPackage: body.npmPackage,
                author: body.author,
                stars: parseInt(body.stars) || 0,
                views: parseInt(body.views) || 0,
                securityLevel: body.securityLevel || 'GREEN',
                securityNote: body.securityNote,
                securityNoteZh: body.securityNoteZh,
                installMethod: body.installMethod || 'npx',
                parameters: body.parameters,
                noobInstallHelp: body.noobInstallHelp,
                noobInstallHelpEn: body.noobInstallHelpEn,
                geekInstallHelp: body.geekInstallHelp,
                geekInstallHelpEn: body.geekInstallHelpEn,
                isActive: body.isActive ?? true,
                isFeatured: body.isFeatured ?? false,
                status: body.status || 'PUBLISHED',
                categories: {
                    deleteMany: {},
                    create: body.categories?.map((id: string) => ({ categoryId: id })) || []
                },
                requiredEnvs: {
                    deleteMany: {},
                    create: body.requiredEnvs || []
                },
                installTemplates: {
                    deleteMany: {},
                    create: body.installTemplates || []
                }
            }
        });
        return NextResponse.json(mcp);
    } catch (error) {
        console.error('Update MCP error:', error);
        return NextResponse.json({ error: 'Failed to update MCP' }, { status: 500 });
    }
}
