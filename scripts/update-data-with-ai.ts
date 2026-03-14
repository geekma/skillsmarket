import { PrismaClient } from '@prisma/client';
import { Octokit } from '@octokit/rest';
import { CrawlerAgent, CrawlerInput } from '../src/lib/agents/CrawlerAgent';

const prisma = new PrismaClient();
const crawler = new CrawlerAgent();
const octokit = new Octokit({ auth: process.env.GITHUB_TOKEN });

async function fetchGithubData(url: string) {
    try {
        const urlParts = new URL(url).pathname.split('/').filter(Boolean);
        const owner = urlParts[0];
        const repo = urlParts[1];

        if (!owner || !repo) return null;

        console.log(`   Fetching data for ${owner}/${repo}...`);
        const { data: repoInfo } = await octokit.repos.get({ owner, repo });
        
        let readmeContent = '';
        try {
            const { data: readmeData } = await octokit.repos.getReadme({ owner, repo });
            readmeContent = Buffer.from(readmeData.content, "base64").toString("utf-8");
        } catch (e) {
            console.warn('   No README found.');
        }

        let repoStructure = '';
        try {
            const { data: tree } = await octokit.repos.getContent({ owner, repo, path: '' });
            if (Array.isArray(tree)) {
                repoStructure = tree.map(f => `${f.type === 'dir' ? '[DIR]' : '[FILE]'} ${f.path}`).join('\n');
            }
        } catch (e) {
            console.warn('   Could not fetch folder structure.');
        }

        return { repoInfo, readmeContent, repoStructure };
    } catch (error) {
        console.error('   GitHub fetch failed:', error);
        return null;
    }
}

async function updateMcpServers() {
    console.log('--- Updating MCP Servers ---');
    const mcps = await prisma.mcpServer.findMany();
    
    for (const mcp of mcps) {
        // If architecture, capabilities or granular tools are missing, try to update
        const needsUpdate = !mcp.architecture || !mcp.tools || mcp.architecture.includes('Node.js based server');
        if (mcp.githubUrl && needsUpdate) {
            console.log(`Processing MCP: ${mcp.name} (${mcp.slug})...`);
            try {
                const fetched = await fetchGithubData(mcp.githubUrl);
                if (!fetched) continue;

                const input: CrawlerInput = {
                    url: mcp.githubUrl,
                    repoInfo: fetched.repoInfo,
                    readmeContent: fetched.readmeContent,
                    repoStructure: fetched.repoStructure,
                    mode: 'mcp'
                };
                
                const result = await crawler.run(input) as any;
                const extractedMcp = result.items?.[0];
                
                if (extractedMcp) {
                    await prisma.mcpServer.update({
                        where: { id: mcp.id },
                        data: {
                            architecture: extractedMcp.architecture || mcp.architecture,
                            architectureZh: extractedMcp.architectureZh || mcp.architectureZh,
                            folderStructure: extractedMcp.folderStructure || mcp.folderStructure,
                            folderStructureZh: extractedMcp.folderStructureZh || mcp.folderStructureZh,
                            keyFiles: extractedMcp.keyFiles || mcp.keyFiles,
                            keyFilesZh: extractedMcp.keyFilesZh || mcp.keyFilesZh,
                            capabilities: extractedMcp.capabilities ? JSON.stringify(extractedMcp.capabilities) : mcp.capabilities,
                            tools: extractedMcp.tools ? JSON.stringify(extractedMcp.tools) : mcp.tools,
                            resources: extractedMcp.resources ? JSON.stringify(extractedMcp.resources) : mcp.resources,
                            prompts: extractedMcp.prompts ? JSON.stringify(extractedMcp.prompts) : mcp.prompts,
                            dependencies: extractedMcp.dependencies ? JSON.stringify(extractedMcp.dependencies) : mcp.dependencies,
                        }
                    });
                    console.log(`   ✅ Updated ${mcp.name}`);
                }
            } catch (error) {
                console.error(`   ❌ Failed to update ${mcp.name}:`, error);
            }
        } else {
            console.log(`Skipping MCP: ${mcp.name} (Up to date or no URL)`);
        }
    }
}

async function updateSkills() {
    console.log('\n--- Updating Skills ---');
    const skills = await prisma.skill.findMany();
    
    for (const skill of skills) {
        const needsUpdate = !skill.architecture || !skill.tools || skill.architecture.includes('Skill based on instructions');
        if (skill.githubUrl && needsUpdate) {
            console.log(`Processing Skill: ${skill.name} (${skill.slug})...`);
            try {
                const fetched = await fetchGithubData(skill.githubUrl);
                if (!fetched) continue;

                const input: CrawlerInput = {
                    url: skill.githubUrl,
                    repoInfo: fetched.repoInfo,
                    readmeContent: fetched.readmeContent,
                    repoStructure: fetched.repoStructure,
                    mode: 'skill'
                };
                
                const result = await crawler.run(input) as any;
                const extractedSkill = result.items?.[0];
                
                if (extractedSkill) {
                    await prisma.skill.update({
                        where: { id: skill.id },
                        data: {
                            architecture: extractedSkill.architecture || skill.architecture,
                            architectureZh: extractedSkill.architectureZh || skill.architectureZh,
                            folderStructure: extractedSkill.folderStructure || skill.folderStructure,
                            folderStructureZh: extractedSkill.folderStructureZh || skill.folderStructureZh,
                            keyFiles: extractedSkill.keyFiles || skill.keyFiles,
                            keyFilesZh: extractedSkill.keyFilesZh || skill.keyFilesZh,
                            capabilities: extractedSkill.capabilities ? JSON.stringify(extractedSkill.capabilities) : skill.capabilities,
                            tools: extractedSkill.tools ? JSON.stringify(extractedSkill.tools) : skill.tools,
                            resources: extractedSkill.resources ? JSON.stringify(extractedSkill.resources) : skill.resources,
                            prompts: extractedSkill.prompts ? JSON.stringify(extractedSkill.prompts) : skill.prompts,
                            dependencies: extractedSkill.dependencies ? JSON.stringify(extractedSkill.dependencies) : skill.dependencies,
                        }
                    });
                    console.log(`   ✅ Updated ${skill.name}`);
                }
            } catch (error) {
                console.error(`   ❌ Failed to update ${skill.name}:`, error);
            }
        } else {
            console.log(`Skipping Skill: ${skill.name} (Up to date or no URL)`);
        }
    }
}

async function main() {
    if (!process.env.GITHUB_TOKEN) {
        console.warn('⚠️ GITHUB_TOKEN not set, might hit rate limits.');
    }
    await updateMcpServers();
    await updateSkills();
    console.log('\nAll updates completed!');
}

main()
    .catch(e => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
