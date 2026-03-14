import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getAdminSession } from '@/lib/auth';

// GET: List all MCPs (admin view, includes inactive)
export async function GET() {
    const session = await getAdminSession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const mcps = await prisma.mcpServer.findMany({
        include: {
            categories: { include: { category: true } },
            requiredEnvs: true,
            installTemplates: { include: { clientApplication: true } },
        },
        orderBy: { createdAt: 'desc' }
    });
    return NextResponse.json(mcps);
}

// POST: Create new MCP
export async function POST(request: Request) {
    const session = await getAdminSession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    try {
        const body = await request.json();
        const mcp = await prisma.mcpServer.create({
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
                parameters: body.parameters || '[]',
                noobInstallHelp: body.noobInstallHelp,
                noobInstallHelpEn: body.noobInstallHelpEn,
                geekInstallHelp: body.geekInstallHelp,
                geekInstallHelpEn: body.geekInstallHelpEn,
                isActive: body.isActive ?? true,
                isFeatured: body.isFeatured ?? false,
                status: body.status || 'PUBLISHED',
                categories: {
                    create: body.categories?.map((id: string) => ({ categoryId: id })) || []
                },
                requiredEnvs: {
                    create: body.requiredEnvs || []
                },
                installTemplates: {
                    create: body.installTemplates || []
                }
            }
        });
        return NextResponse.json(mcp, { status: 201 });
    } catch (error) {
        console.error('Create MCP error:', error);
        return NextResponse.json({ error: 'Failed to create MCP' }, { status: 500 });
    }
}

// DELETE: Delete MCP by ID (passed as query param)
export async function DELETE(request: Request) {
    const session = await getAdminSession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 });

    await prisma.mcpServer.delete({ where: { id } });
    return NextResponse.json({ success: true });
}
