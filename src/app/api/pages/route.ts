import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getAdminSession } from '@/lib/auth';

// GET: 获取单个页面内容
export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const slug = searchParams.get('slug');

    if (slug) {
        const page = await prisma.sitePage.findUnique({ where: { slug } });
        if (!page) return NextResponse.json({ error: 'Not found' }, { status: 404 });
        return NextResponse.json(page);
    }

    // 列出所有页面（管理端用）
    const pages = await prisma.sitePage.findMany({ orderBy: { slug: 'asc' } });
    return NextResponse.json(pages);
}

// POST: 创建或更新页面内容（管理端）
export async function POST(request: Request) {
    const session = await getAdminSession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await request.json();
    const page = await prisma.sitePage.upsert({
        where: { slug: body.slug },
        update: {
            title: body.title,
            titleZh: body.titleZh,
            content: body.content,
        },
        create: {
            slug: body.slug,
            title: body.title,
            titleZh: body.titleZh,
            content: body.content,
        }
    });
    return NextResponse.json(page);
}
