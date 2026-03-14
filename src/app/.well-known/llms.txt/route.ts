import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET() {
    try {
        const mcps = await prisma.mcpServer.findMany({
            where: { isActive: true, status: 'PUBLISHED' },
            orderBy: { stars: 'desc' }
        });

        let text = '# MCP Market Directory\n\n';
        text += 'This is the official index of Model Context Protocol (MCP) servers available on our platform.\n\n';

        mcps.forEach(mcp => {
            text += `## ${mcp.name}\n`;
            text += `- ID: ${mcp.slug}\n`;
            text += `- Description: ${mcp.description}\n`;
            text += `- Github: ${mcp.githubUrl || 'N/A'}\n`;
            if (mcp.npmPackage) text += `- NPM: ${mcp.npmPackage}\n`;
            text += `- Security Level: ${mcp.securityLevel}\n\n`;
        });

        return new NextResponse(text, {
            headers: {
                'Content-Type': 'text/plain',
            },
        });
    } catch (error) {
        console.error('Failed to generate llms.txt:', error);
        return new NextResponse('Error generating llms.txt', { status: 500 });
    }
}
