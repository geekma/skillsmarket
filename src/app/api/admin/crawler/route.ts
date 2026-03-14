import { NextResponse } from 'next/server';
import { Octokit } from '@octokit/rest';
import prisma from '@/lib/prisma';
import { getAdminSession } from '@/lib/auth';
import { CrawlerAgent } from '@/lib/agents';

const octokit = new Octokit({ auth: process.env.GITHUB_TOKEN });

export const maxDuration = 60; // Allow more time for LLM bulk parsing

//// SYSTEM_PROMPT and SKILL_PROMPT moved to CrawlerAgent

export async function POST(request: Request) {
    const session = await getAdminSession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    try {
        const body = await request.json();
        const url = body.url as string;
        const type = body.type as 'mcp' | 'skill';

        if (!url || !url.includes('github.com')) {
            return NextResponse.json({ error: '仅支持 GitHub 仓库 URL' }, { status: 400 });
        }

        const urlObj = new URL(url);
        const urlParts = urlObj.pathname.split('/').filter(Boolean);
        const owner = urlParts[0];
        const repo = urlParts[1];
        
        // Extract subPath from GitHub URL (e.g., /owner/repo/tree/branch/sub/path)
        let subPath = '';
        if (urlParts.length > 4 && (urlParts[2] === 'tree' || urlParts[2] === 'blob')) {
            subPath = urlParts.slice(4).join('/');
        }

        if (!owner || !repo) {
            return NextResponse.json({ error: '无法解析 GitHub 仓库地址' }, { status: 400 });
        }

        // Create CrawlerTask immediately
        const task = await prisma.crawlerTask.create({
            data: { url, type, status: 'RUNNING' }
        });

        const encoder = new TextEncoder();

        const stream = new ReadableStream({
            async start(controller) {
                const sendLog = async (msg: string, level: string = 'INFO') => {
                    try {
                        await prisma.crawlerLog.create({
                            data: { taskId: task.id, message: msg, level }
                        });
                        controller.enqueue(encoder.encode(`data: ${JSON.stringify({ msg, level })}\n\n`));
                    } catch (e) {
                        console.error('Failed to send/save log', e);
                    }
                };

                const finishTask = async (status: string) => {
                    await prisma.crawlerTask.update({ where: { id: task.id }, data: { status } });
                    // Signal frontend that stream is physically closing
                    controller.enqueue(encoder.encode(`data: ${JSON.stringify({ msg: 'DONE', level: 'DONE', status })}\n\n`));
                    controller.close();
                };

                try {
                    await sendLog(`开始抓取任务: [${type.toUpperCase()}] ${url}...`);

                    // 1. Repo Info
                    await sendLog('正在获取 GitHub 仓库基本信息...');
                    const { data: repoInfo } = await octokit.repos.get({ owner, repo });
                    let readmeContent = '';
                    try {
                        await sendLog('正在获取 README.md 文件内容...');
                        const { data: readmeData } = await octokit.repos.getReadme({ owner, repo });
                        readmeContent = Buffer.from(readmeData.content, "base64").toString("utf-8");
                    } catch (e) {
                        await sendLog('未找到 README.md 或读取失败，将仅依赖 Repo Description 分析。', 'WARN');
                    }

                    // 1.1 Get Repo Structure
                    let repoStructure = '';
                    try {
                        await sendLog('正在获取仓库目录结构...');
                        const { data: tree } = await octokit.repos.getContent({ owner, repo, path: '' });
                        if (Array.isArray(tree)) {
                            repoStructure = tree.map(f => `${f.type === 'dir' ? '[DIR]' : '[FILE]'} ${f.path}`).join('\n');
                        }
                    } catch (e) {
                        await sendLog('无法获取目录结构，将跳过结构分析。', 'WARN');
                    }

                    // 1.2 AI Agent
                    const crawlerAgent = new CrawlerAgent();

                    // 3. 根据类型分支处理
                    if (type === 'mcp') {
                        await sendLog('正在通过 AI 模型分析提取 MCP 信息...');
                        const extractedJson = await crawlerAgent.run({
                            mode: 'mcp',
                            url,
                            repoInfo,
                            repoStructure,
                            readmeContent
                        });
                        const items = extractedJson.items || [];

                        if (items.length === 0) {
                            if (extractedJson.title) {
                                items.push(extractedJson);
                            } else {
                                throw new Error('无法解析大模型返回的内容：未找到项目。');
                            }
                        }

                        await sendLog(`根据内容，识别出 ${items.length} 个独立项目，准备分别入库...`);

                        const createdItems: string[] = [];
                        const skippedItems: string[] = [];

                        for (let i = 0; i < items.length; i++) {
                            const item = items[i];
                            const title = item.title || repo;
                            const baseSlug = item.slugHint ? `${repo.toLowerCase()}-${item.slugHint.toLowerCase()}` : repo.toLowerCase();
                            const slug = items.length > 1 ? baseSlug : repo.toLowerCase();
                            const descriptionZh = item.descriptionCn || repoInfo.description || '';
                            const summaryZh = item.descriptionCn ? item.descriptionCn.substring(0, 50) : '';
                            const descriptionEn = item.descriptionEn || repoInfo.description || '';
                            const securityLevel = item.securityLevel || 'GREEN';
                            const securityNote = item.securityNote || '爬虫自动提取，请自行审查 (EN not provided)';
                            const securityNoteZh = item.securityNoteZh || '爬虫自动提取，请自行审查';

                            await sendLog(`[${i + 1}/${items.length}] 解析子项目: ${title} (${slug})`);

                            try {
                                const exists = await prisma.mcpServer.findUnique({ where: { slug } });
                                if (exists) {
                                    skippedItems.push(title);
                                    await sendLog(` - 跳过: 记录已存在`, 'WARN');
                                    continue;
                                }

                                const createdMcp = await prisma.mcpServer.create({
                                    data: {
                                        name: title,
                                        slug: slug,
                                        description: descriptionEn,
                                        descriptionZh: descriptionZh,
                                        summary: summaryZh,
                                        summaryZh: summaryZh,
                                        githubUrl: url,
                                        author: owner,
                                        stars: repoInfo.stargazers_count,
                                        securityLevel,
                                        securityNote,
                                        securityNoteZh,
                                        parameters: item.parameters ? JSON.stringify(item.parameters) : null,
                                        noobInstallHelp: item.noobInstallHelp,
                                        noobInstallHelpEn: item.noobInstallHelpEn,
                                        geekInstallHelp: item.geekInstallHelp,
                                        geekInstallHelpEn: item.geekInstallHelpEn,
                                        architecture: item.architecture,
                                        architectureZh: item.architectureZh,
                                        folderStructure: item.folderStructure,
                                        folderStructureZh: item.folderStructureZh,
                                        keyFiles: item.keyFiles,
                                        keyFilesZh: item.keyFilesZh,
                                        status: 'PENDING',
                                        isActive: false,
                                        requiredEnvs: {
                                            create: item.requiredEnvs?.map((env: string) => ({
                                                envKey: env,
                                                label: env,
                                                labelZh: env,
                                                isSecret: true,
                                                isRequired: true
                                            })) || []
                                        }
                                    }
                                });

                                // Create installation templates
                                if (Array.isArray(item.installTemplates)) {
                                    // By default map to 'Claude' (slug: openclaw as per previous context) 
                                    // or find standard clients
                                    const claudeClient = await prisma.clientApplication.findFirst({ where: { slug: 'openclaw' } });
                                    if (claudeClient) {
                                        for (const tpl of item.installTemplates) {
                                            await prisma.installTemplate.create({
                                                data: {
                                                    mcpServerId: createdMcp.id,
                                                    clientApplicationId: claudeClient.id,
                                                    templateCode: tpl.command,
                                                    templateType: tpl.type || 'json'
                                                }
                                            });
                                        }
                                    }
                                }

                                // 分类自动映射到 Category 表 (MCP 分支)
                                if (Array.isArray(item.categories)) {
                                    for (const cat of item.categories) {
                                        const nameEn: string = (cat.name || cat.nameEn || '').trim();
                                        const nameZhCat: string = (cat.nameZh || cat.name_zh || nameEn || '').trim();
                                        const icon: string = (cat.icon || '').trim();
                                        if (!nameEn && !nameZhCat) continue;

                                        const lookupNameEn = nameEn || nameZhCat;
                                        const lookupNameZh = nameZhCat || nameEn;

                                        let category = await prisma.category.findFirst({
                                            where: {
                                                OR: [
                                                    { name: lookupNameEn },
                                                    { nameZh: lookupNameZh }
                                                ]
                                            }
                                        });

                                        if (!category) {
                                            category = await prisma.category.create({
                                                data: {
                                                    name: lookupNameEn,
                                                    nameZh: lookupNameZh,
                                                    icon: icon || null
                                                }
                                            });
                                        } else if (icon && !category.icon) {
                                            await prisma.category.update({
                                                where: { id: category.id },
                                                data: { icon }
                                            });
                                        }

                                        await prisma.mcpServerCategory.create({
                                            data: {
                                                mcpServerId: createdMcp.id,
                                                categoryId: category.id,
                                            }
                                        });
                                    }
                                }

                                createdItems.push(title);
                                await sendLog(` - 入库: 成功添加至 [待审批]`);
                            } catch (err: any) {
                                skippedItems.push(`${title}`);
                                await sendLog(` - 失败: 入库时产生错误 ${err.message}`, 'ERROR');
                            }
                        }

                        await sendLog(`完成。成功提交 ${createdItems.length} 个，冲突跳过 ${skippedItems.length} 个。`, 'SUCCESS');
                        await finishTask('SUCCESS');
                        return;
                    }

                    // ========= Skill 逻辑：优先扫描 skills 目录，多 Skill 爬取 =========
                    let skillDirs: any[] = [];
                    
                    // If a specific subPath is provided and it starts with 'skills/', we target ONLY that one
                    if (subPath && subPath.startsWith('skills/')) {
                        await sendLog(`正在定位具体 Skill 目录: ${subPath}...`);
                        try {
                            const { data: subPathData } = await octokit.repos.getContent({
                                owner,
                                repo,
                                path: subPath,
                            });
                            // If it's a directory, it returns an array of its contents.
                            if (Array.isArray(subPathData)) {
                                const parts = subPath.split('/');
                                skillDirs = [{
                                    path: subPath,
                                    name: parts[parts.length - 1],
                                    type: 'dir'
                                }];
                            }
                        } catch (e) {
                            await sendLog(`无法定位目录 ${subPath}，尝试回退...`, 'WARN');
                        }
                    }

                    if (skillDirs.length === 0) {
                        await sendLog('检测 skills 目录 (多 Skill 仓库)...');
                        try {
                            const { data: skillsDirData } = await octokit.repos.getContent({
                                owner,
                                repo,
                                path: 'skills',
                            });
                            if (Array.isArray(skillsDirData)) {
                                skillDirs = skillsDirData.filter((item) => item.type === 'dir');
                            }
                        } catch (e) {
                            await sendLog('未找到 skills 目录，回退为单 Skill 模式（基于 README）', 'WARN');
                        }
                    }

                    if (skillDirs.length === 0) {
                        await sendLog('正在通过 AI 模型分析提取单个 Skill 信息...');
                        const extractedJson = await crawlerAgent.run({
                            mode: 'skill',
                            url,
                            repoInfo,
                            repoStructure,
                            readmeContent
                        });
                        const items = extractedJson.items || [];

                        if (items.length === 0) {
                            if (extractedJson.title) {
                                items.push(extractedJson);
                            } else {
                                throw new Error('无法解析大模型返回的内容：未找到项目。');
                            }
                        }

                        const createdItems: string[] = [];
                        const skippedItems: string[] = [];

                        for (let i = 0; i < items.length; i++) {
                            const item = items[i];
                            const title = item.title || repo;
                            const baseSlug = item.slugHint ? `${repo.toLowerCase()}-${item.slugHint.toLowerCase()}` : repo.toLowerCase();
                            const slug = items.length > 1 ? baseSlug : repo.toLowerCase();
                            const descriptionZh = item.descriptionCn || repoInfo.description || '';
                            const summaryZh = item.descriptionCn ? item.descriptionCn.substring(0, 50) : '';
                            const descriptionEn = item.descriptionEn || repoInfo.description || '';
                            const securityLevel = item.securityLevel || 'GREEN';
                            const securityNote = item.securityNote || '爬虫自动提取，请自行审查 (EN not provided)';
                            const securityNoteZh = item.securityNoteZh || '爬虫自动提取，请自行审查';

                            await sendLog(`[${i + 1}/${items.length}] 解析 Skill: ${title} (${slug})`);

                            try {
                                const exists = await prisma.skill.findUnique({ where: { slug } });
                                if (exists) {
                                    skippedItems.push(title);
                                    await sendLog(` - 跳过: 记录已存在`, 'WARN');
                                    continue;
                                }

                                const createdSkill = await prisma.skill.create({
                                    data: {
                                        name: title,
                                        slug: slug,
                                        description: descriptionEn,
                                        descriptionZh: descriptionZh,
                                        summaryZh: summaryZh,
                                        githubUrl: url,
                                        downloadUrl: url,
                                        author: owner,
                                        version: '1.0',
                                        stars: repoInfo.stargazers_count,
                                        securityNoteZh,
                                        noobInstallHelp: item.noobInstallHelp,
                                        noobInstallHelpEn: item.noobInstallHelpEn,
                                        geekInstallHelp: item.geekInstallHelp,
                                        geekInstallHelpEn: item.geekInstallHelpEn,
                                        parameters: item.parameters ? JSON.stringify(item.parameters) : null,
                                        architecture: item.architecture,
                                        architectureZh: item.architectureZh,
                                        folderStructure: item.folderStructure,
                                        folderStructureZh: item.folderStructureZh,
                                        keyFiles: item.keyFiles,
                                        keyFilesZh: item.keyFilesZh,
                                        status: 'PENDING',
                                        isActive: false,
                                        requiredEnvs: {
                                            create: item.requiredEnvs?.map((env: string) => ({
                                                envKey: env,
                                                label: env,
                                                labelZh: env,
                                                isSecret: true,
                                                isRequired: true
                                            })) || []
                                        }
                                    }
                                });

                                // 分类自动映射到 Category 表 (Single Skill 分支)
                                if (Array.isArray(item.categories)) {
                                    for (const cat of item.categories) {
                                        const nameEn: string = (cat.name || cat.nameEn || '').trim();
                                        const nameZhCat: string = (cat.nameZh || cat.name_zh || nameEn || '').trim();
                                        const icon: string = (cat.icon || '').trim();
                                        if (!nameEn && !nameZhCat) continue;

                                        const lookupNameEn = nameEn || nameZhCat;
                                        const lookupNameZh = nameZhCat || nameEn;

                                        let category = await prisma.category.findFirst({
                                            where: {
                                                OR: [
                                                    { name: lookupNameEn },
                                                    { nameZh: lookupNameZh }
                                                ]
                                            }
                                        });

                                        if (!category) {
                                            category = await prisma.category.create({
                                                data: {
                                                    name: lookupNameEn,
                                                    nameZh: lookupNameZh,
                                                    icon: icon || null
                                                }
                                            });
                                        } else if (icon && !category.icon) {
                                            await prisma.category.update({
                                                where: { id: category.id },
                                                data: { icon }
                                            });
                                        }

                                        await prisma.skillCategory.create({
                                            data: {
                                                skillId: createdSkill.id,
                                                categoryId: category.id,
                                            }
                                        });
                                    }
                                }

                                createdItems.push(title);
                                await sendLog(` - 入库: 成功添加至 [待审批]`);
                            } catch (err: any) {
                                skippedItems.push(`${title}`);
                                await sendLog(` - 失败: 入库时产生错误 ${err.message}`, 'ERROR');
                            }
                        }

                        await sendLog(`完成。成功提交 ${createdItems.length} 个，冲突跳过 ${skippedItems.length} 个。`, 'SUCCESS');
                        await finishTask('SUCCESS');
                        return;
                    }

                    // ===== 多 Skill 模式：逐个遍历 skills/* 子目录，根据 skill.md 分析 =====
                    await sendLog(`检测到 ${skillDirs.length} 个 skills 子目录，开始逐个解析 skill.md ...`);

                    const createdSkills: string[] = [];
                    const skippedSkills: string[] = [];

                    for (let i = 0; i < skillDirs.length; i++) {
                        const dir = skillDirs[i];
                        const skillPath: string = dir.path; // e.g. skills/foo-bar
                        const dirName: string = dir.name;

                        await sendLog(`[${i + 1}/${skillDirs.length}] 处理目录: ${skillPath}`);

                        // 读取 skill.md / SKILL.md
                        let skillMdContent = '';
                        try {
                            const { data: upper } = await octokit.repos.getContent({
                                owner,
                                repo,
                                path: `${skillPath}/SKILL.md`,
                            });
                            if (!Array.isArray(upper) && 'content' in upper && typeof upper.content === 'string') {
                                skillMdContent = Buffer.from(upper.content, 'base64').toString('utf-8');
                            }
                        } catch (e) {
                            // ignore, try lowercase
                        }

                        if (!skillMdContent) {
                            try {
                                const { data: lower } = await octokit.repos.getContent({
                                    owner,
                                    repo,
                                    path: `${skillPath}/skill.md`,
                                });
                                if (!Array.isArray(lower) && 'content' in lower && typeof lower.content === 'string') {
                                    skillMdContent = Buffer.from(lower.content, 'base64').toString('utf-8');
                                }
                            } catch (e) {
                                // ignore
                            }
                        }

                        if (!skillMdContent) {
                            await sendLog(` - 未找到 ${skillPath} 下的 skill.md / SKILL.md，跳过`, 'WARN');
                            skippedSkills.push(dirName);
                            continue;
                        }

                        const parsed = await crawlerAgent.run({
                            mode: 'single_skill',
                            url,
                            repoInfo,
                            repoStructure,
                            skillPath,
                            skillMdContent
                        });

                        const name: string = parsed.name || dirName;
                        const nameZh: string = parsed.nameZh || name;
                        const descriptionEn: string = parsed.descriptionEn || repoInfo.description || '';
                        const descriptionZh: string = parsed.descriptionZh || nameZh;
                        const summaryZh: string | null = parsed.summaryZh ? String(parsed.summaryZh).substring(0, 50) : null;
                        const version: string = parsed.version || '1.0.0';
                        const securityLevel: string = parsed.securityLevel || 'YELLOW';
                        const securityNote: string = parsed.securityNote || 'Auto generated, please review manually.';
                        const securityNoteZh: string = parsed.securityNoteZh || '本条安全说明由爬虫自动生成，请人工复核。';

                        const baseSlug = `${repo.toLowerCase()}-${dirName.toLowerCase()}`;
                        const slug = baseSlug;

                        await sendLog(` - 生成 Skill 记录: ${name} (${slug})`);

                        try {
                            const exists = await prisma.skill.findUnique({ where: { slug } });
                            if (exists) {
                                skippedSkills.push(name);
                                await sendLog(`   · 跳过: slug 已存在`, 'WARN');
                                continue;
                            }

                            const downloadUrl = `${repoInfo.html_url}/tree/${repoInfo.default_branch}/${skillPath}`;

                            const created = await prisma.skill.create({
                                data: {
                                    name,
                                    slug,
                                    description: descriptionEn,
                                    descriptionZh,
                                    summaryZh: summaryZh || descriptionZh.substring(0, 50),
                                    githubUrl: url,
                                    downloadUrl,
                                    author: owner,
                                    version,
                                    stars: repoInfo.stargazers_count,
                                    securityLevel,
                                    securityNote,
                                    securityNoteZh,
                                    noobInstallHelp: parsed.noobInstallHelp,
                                    noobInstallHelpEn: parsed.noobInstallHelpEn,
                                    geekInstallHelp: parsed.geekInstallHelp,
                                    geekInstallHelpEn: parsed.geekInstallHelpEn,
                                    parameters: parsed.parameters ? JSON.stringify(parsed.parameters) : null,
                                    architecture: parsed.architecture,
                                    architectureZh: parsed.architectureZh,
                                    folderStructure: parsed.folderStructure,
                                    folderStructureZh: parsed.folderStructureZh,
                                    keyFiles: parsed.keyFiles,
                                    keyFilesZh: parsed.keyFilesZh,
                                    status: 'PENDING',
                                    isActive: false,
                                    requiredEnvs: {
                                        create: parsed.requiredEnvs?.map((env: string) => ({
                                            envKey: env,
                                            label: env,
                                            labelZh: env,
                                            isSecret: true,
                                            isRequired: true
                                        })) || []
                                    }
                                }
                            });

                            // 分类自动映射到 Category 表
                            if (Array.isArray(parsed.categories)) {
                                for (const cat of parsed.categories) {
                                    const nameEn: string = (cat.name || cat.nameEn || '').trim();
                                    const nameZhCat: string = (cat.nameZh || cat.name_zh || nameEn || '').trim();
                                    const icon: string = (cat.icon || '').trim();
                                    if (!nameEn && !nameZhCat) continue;

                                    const lookupNameEn = nameEn || nameZhCat;
                                    const lookupNameZh = nameZhCat || nameEn;

                                    let category = await prisma.category.findFirst({
                                        where: {
                                            OR: [
                                                { name: lookupNameEn },
                                                { nameZh: lookupNameZh }
                                            ]
                                        }
                                    });

                                    if (!category) {
                                        category = await prisma.category.create({
                                            data: {
                                                name: lookupNameEn,
                                                nameZh: lookupNameZh,
                                                icon: icon || null
                                            }
                                        });
                                    } else if (icon && !category.icon) {
                                        await prisma.category.update({
                                            where: { id: category.id },
                                            data: { icon }
                                        });
                                    }

                                    await prisma.skillCategory.create({
                                        data: {
                                            skillId: created.id,
                                            categoryId: category.id,
                                        }
                                    });
                                }
                            }

                            createdSkills.push(name);
                            await sendLog(`   · 入库成功，已添加至 [待审批]`);
                        } catch (err: any) {
                            skippedSkills.push(name);
                            await sendLog(`   · 入库失败: ${err.message}`, 'ERROR');
                        }
                    }

                    await sendLog(`多 Skill 仓库处理完成。成功提交 ${createdSkills.length} 个，跳过 ${skippedSkills.length} 个。`, 'SUCCESS');
                    await finishTask('SUCCESS');

                } catch (error: any) {
                    let errMsg = error.message || '未知错误';
                    if (error.status === 401) errMsg = 'AI 模型认证失败：API Key 错误或欠费。';
                    if (error.status === 404) errMsg = 'AI 模型地址或模型名称错误 (404)。';

                    await sendLog(`任务异常中断: ${errMsg}`, 'ERROR');
                    await finishTask('FAILED');
                }
            }
        });

        return new Response(stream, {
            headers: {
                'Content-Type': 'text/event-stream',
                'Cache-Control': 'no-cache',
                'Connection': 'keep-alive',
            },
        });

    } catch (error: any) {
        console.error('Crawler API error:', error);
        return NextResponse.json({ error: error.message || '启动抓取任务失败' }, { status: 500 });
    }
}
