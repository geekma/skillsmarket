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
        const skill = await prisma.skill.findUnique({
            where: { id: (await params).id },
            include: {
                categories: { include: { category: true } },
                installTemplates: { include: { clientApplication: true } },
            }
        });

        if (!skill) return NextResponse.json({ error: 'Not found' }, { status: 404 });
        return NextResponse.json(skill);
    } catch (error) {
        console.error('Fetch Skill error:', error);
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
        const skill = await prisma.skill.update({
            where: { id: (await params).id },
            data: {
                name: body.name,
                slug: body.slug,
                description: body.description,
                descriptionZh: body.descriptionZh,
                summaryZh: body.summaryZh,
                githubUrl: body.githubUrl,
                downloadUrl: body.downloadUrl,
                author: body.author,
                version: body.version,
                stars: parseInt(body.stars) || 0,
                views: parseInt(body.views) || 0,
                downloads: parseInt(body.downloads) || 0,
                securityLevel: body.securityLevel || 'GREEN',
                securityNote: body.securityNote,
                securityNoteZh: body.securityNoteZh,
                isActive: body.isActive ?? true,
                isFeatured: body.isFeatured ?? false,
                status: body.status || 'PUBLISHED',
                categories: {
                    deleteMany: {},
                    create: body.categories?.map((id: string) => ({ categoryId: id })) || []
                }
            }
        });
        return NextResponse.json(skill);
    } catch (error) {
        console.error('Update Skill error:', error);
        return NextResponse.json({ error: 'Failed to update Skill' }, { status: 500 });
    }
}

export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const session = await getAdminSession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    try {
        await prisma.skill.delete({
            where: { id: (await params).id }
        });
        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Delete Skill error:', error);
        return NextResponse.json({ error: 'Failed to delete Skill' }, { status: 500 });
    }
}
