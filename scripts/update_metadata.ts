import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Updating MCP Servers with default metadata...');
  
  // Example update for Filesystem
  await prisma.mcpServer.updateMany({
    where: { slug: 'filesystem' },
    data: {
      architecture: 'Node.js based server using the Model Context Protocol SDK.',
      architectureZh: '基于 Node.js 的 MCP 服务器，使用标准 MCP SDK 开发。',
      folderStructure: 'src/\n  index.ts (entry point)\n  tools/ (tool implementations)',
      folderStructureZh: 'src/\n  index.ts (入口文件)\n  tools/ (工具实现)',
      keyFiles: 'package.json, src/index.ts',
      keyFilesZh: 'package.json, src/index.ts',
      parameters: JSON.stringify([
        { name: 'ALLOWED_DIR', description: 'Directory to authorize for AI access' }
      ])
    }
  });

  console.log('Updating Skills with default metadata...');
  // Example update for Code Review Agent
  await prisma.skill.updateMany({
    where: { slug: 'code-review-agent' },
    data: {
      architecture: 'A collection of prompts and tool definitions for deep code analysis.',
      architectureZh: '一套用于深度代码分析的提示词和工具定义集合。',
      summaryZh: 'AI 自动审查代码质量',
      version: '2.1.0'
    }
  });

  console.log('Metadata update completed!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
