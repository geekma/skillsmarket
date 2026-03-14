import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getAdminSession } from '@/lib/auth';

// GET: List all Skills
export async function GET() {
    const session = await getAdminSession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const skills = await prisma.skill.findMany({
        include: {
            categories: { include: { category: true } },
            installTemplates: { include: { clientApplication: true } },
        },
        orderBy: { createdAt: 'desc' }
    });
    return NextResponse.json(skills);
}

// POST: Create new Skill
export async function POST(request: Request) {
    const session = await getAdminSession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    try {
        const body = await request.json();
        const skill = await prisma.skill.create({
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
                    create: body.categories?.map((id: string) => ({ categoryId: id })) || []
                }
            }
        });
        return NextResponse.json(skill, { status: 201 });
    } catch (error) {
        console.error('Create Skill error:', error);
        return NextResponse.json({ error: 'Failed to create Skill' }, { status: 500 });
    }
}
