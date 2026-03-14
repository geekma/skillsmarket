import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { SearchAgent } from '@/lib/agents';

export async function POST(request: Request) {
    try {
        const { query } = await request.json();

        if (!query) {
            return NextResponse.json({ error: 'Missing query parameters' }, { status: 400 });
        }

        // Fetch published MCPs and Skills
        const mcps = await prisma.mcpServer.findMany({
            where: { status: 'PUBLISHED', isActive: true },
            select: { slug: true, name: true, descriptionZh: true }
        });

        const skills = await prisma.skill.findMany({
            where: { status: 'PUBLISHED', isActive: true },
            select: { slug: true, name: true, descriptionZh: true }
        });

        const agent = new SearchAgent();
        const result = await agent.run({
            query,
            context: { mcps, skills }
        });

        const mcpSlugs = result.mcp_slugs || [];
        const skillSlugs = result.skill_slugs || []; 

        // Fetch full data for the matched slugs to return to frontend
        const matchedMcps = await prisma.mcpServer.findMany({
            where: { slug: { in: mcpSlugs }, status: 'PUBLISHED', isActive: true },
            include: { categories: { include: { category: true } } }
        });
        const matchedSkills = await prisma.skill.findMany({
            where: { slug: { in: skillSlugs }, status: 'PUBLISHED', isActive: true },
            include: { categories: { include: { category: true } } }
        });

        return NextResponse.json({ 
            success: true, 
            mcps: matchedMcps,
            skills: matchedSkills
        });

    } catch (error: any) {
        console.error('AI search error:', error);
        return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
    }
}
