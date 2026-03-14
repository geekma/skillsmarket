import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getAdminSession } from '@/lib/auth';
import { SecurityAgent } from '@/lib/agents';

export async function POST(request: Request) {
    try {
        const session = await getAdminSession();
        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { type, id } = await request.json(); // type: 'mcp' | 'skill', id: string

        if (!type || !id) {
            return NextResponse.json({ error: 'Missing parameters' }, { status: 400 });
        }

        // Fetch the item
        let item;
        let title, description, url;
        
        if (type === 'mcp') {
            item = await prisma.mcpServer.findUnique({ where: { id } });
            if (!item) return NextResponse.json({ error: 'MCP Not Found' }, { status: 404 });
            title = item.name;
            description = item.description;
            url = item.githubUrl;
        } else {
            item = await prisma.skill.findUnique({ where: { id } });
            if (!item) return NextResponse.json({ error: 'Skill Not Found' }, { status: 404 });
            title = item.name;
            description = item.description;
            url = item.githubUrl;
        }

        const agent = new SecurityAgent();
        const result = await agent.run({ title, url: url || '', description: description || '' });

        const { level: securityLevel, reasoningEn: securityNote, reasoningZh: securityNoteZh } = result;

        // Update database
        if (type === 'mcp') {
            await prisma.mcpServer.update({
                where: { id },
                data: { securityLevel, securityNote, securityNoteZh }
            });
        } else {
            await prisma.skill.update({
                where: { id },
                data: { securityLevel, securityNote, securityNoteZh }
            });
        }

        return NextResponse.json({ 
            success: true, 
            securityLevel, 
            securityNote, 
            securityNoteZh 
        });

    } catch (error: any) {
        console.error('Scan error:', error);
        return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
    }
}
