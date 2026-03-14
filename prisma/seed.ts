import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Simple hash (must match src/lib/auth.ts hashPassword)
function hashPassword(password: string): string {
    const crypto = require('crypto');
    const secret = process.env.ADMIN_SECRET || 'mcp-market-admin-2024-secret';
    return crypto.createHash('sha256').update(password + secret).digest('hex');
}

async function main() {
    console.log('Clearing existing data...');
    await prisma.workflowItem.deleteMany();
    await prisma.workflowRecipe.deleteMany();
    await prisma.installTemplate.deleteMany();
    await prisma.skillInstallTemplate.deleteMany();
    await prisma.requiredEnv.deleteMany();
    await prisma.mcpServerCategory.deleteMany();
    await prisma.skillCategory.deleteMany();
    await prisma.skill.deleteMany();
    await prisma.mcpServer.deleteMany();
    await prisma.clientApplication.deleteMany();
    await prisma.category.deleteMany();
    await prisma.adminUser.deleteMany();
    await prisma.systemConfig.deleteMany();

    console.log('Creating admin user...');
    await prisma.adminUser.create({
        data: {
            username: 'admin',
            password: hashPassword('admin123'),
            mustChangePassword: true,
        }
    });

    console.log('Creating system configs...');
    await prisma.systemConfig.createMany({
        data: [
            { configKey: 'ai_api_key', configVal: '' },
            { configKey: 'ai_base_url', configVal: 'https://api.openai.com/v1' },
            { configKey: 'ai_model', configVal: 'gpt-4o-mini' },
            { configKey: 'site_name_en', configVal: 'AI Superpower Market' },
            { configKey: 'site_name_zh', configVal: 'AI 超能力市场' },
            { configKey: 'site_logo', configVal: '' },
            { configKey: 'site_slogan_en', configVal: "Everyone's AI Superpower Market, MCP + Skills + Workflow, one-stop solution to empower your AI." },
            { configKey: 'site_slogan_zh', configVal: "每个人的 AI 超能力市场,MCP + Skills + 工作流，一站式为你的 AI 赋能。" },
            { configKey: 'home_slogan_en', configVal: 'The' },
            { configKey: 'home_slogan_zh', configVal: '属于' },
            { configKey: 'home_slogan_highlight_en', configVal: 'AI Superpower Market' },
            { configKey: 'home_slogan_highlight_zh', configVal: 'AI 超能力市场' },
            { configKey: 'home_slogan_sub_en', configVal: 'MCP + Skills + Workflow, one-stop empowerment for your AI' },
            { configKey: 'home_slogan_sub_zh', configVal: 'MCP + Skills + 工作流，一站式为你的 AI 赋能' },
            { configKey: 'footer_desc_en', configVal: 'Thank you for your attention to AI MCP&Skills Market! Contact: geek007@live.com' },
            { configKey: 'footer_desc_zh', configVal: '感谢你关注 AI MCP&Skills Market！\n联系方式：geek007@live.com' },
            { configKey: 'copyright_en', configVal: '© 2026 AI Superpower Market — Built for every AI user.' },
            { configKey: 'copyright_zh', configVal: '© 2026 AI 超能力市场 — Built for every AI user.' },
        ]
    });

    console.log('Creating client applications...');
    const clientsData = [
        {
            name: 'Claude Desktop', slug: 'claude-desktop', configFormat: 'json', order: 1,
            supportsMcp: true, supportsSkills: false, iconName: 'Claude',
            mcpConfigPaths: JSON.stringify({
                macOS: '~/Library/Application Support/Claude/claude_desktop_config.json',
                Windows: '%APPDATA%\\Claude\\claude_desktop_config.json',
                Linux: '~/.config/Claude/claude_desktop_config.json'
            }),
            mcpStepsZh: JSON.stringify({
                macOS: ['点击菜单栏 Claude 图标', '选择 **Settings**', '进入 **Developer** 标签页', '点击 **Edit Config** 按钮', '在 `mcpServers` 中粘贴 JSON 配置并重启 Claude'],
                Windows: ['右键点击状态栏 Claude 图标', '选择 **Settings**', '进入 **Developer**', '点击 **Edit Config**', '粘贴 JSON 并重启'],
                Linux: ['编辑配置文件', '加入 `mcpServers` 配置', '重启客户端']
            }),
            mcpStepsEn: JSON.stringify({
                macOS: ['Click Claude icon', 'Select **Settings**', 'Go to **Developer**', 'Click **Edit Config**', 'Paste JSON into `mcpServers` & Restart'],
                Windows: ['Right-click Claude icon', 'Select **Settings**', 'Go to **Developer**', 'Click **Edit Config**', 'Paste JSON & Restart'],
                Linux: ['Edit config file', 'Add to `mcpServers`', 'Restart']
            }),
            isActive: true
        },
        {
            name: 'Claude Code (CLI)', slug: 'claude-code', configFormat: 'json', order: 2,
            supportsMcp: true, supportsSkills: true, iconName: 'ClaudeCode',
            mcpConfigPaths: JSON.stringify({
                macOS: '~/.mcp.json',
                Windows: '%USERPROFILE%\\.mcp.json',
                Linux: '~/.mcp.json'
            }),
            skillConfigPaths: JSON.stringify({
                macOS: '~/.skills/',
                Windows: '%USERPROFILE%\\.skills\\',
                Linux: '~/.skills/'
            }),
            mcpStepsZh: JSON.stringify({
                macOS: ['打开终端', '编辑 `~/.mcp.json` 文件', '在 `mcpServers` 项中加入配置', '保存并重新运行 `claude`'],
                Windows: ['打开 PowerShell', '编辑 `$HOME\\.mcp.json`', '加入 `mcpServers` 配置', '重新运行 `claude`'],
                Linux: ['编辑 `~/.mcp.json`', '加入 `mcpServers`', '运行 `claude`']
            }),
            mcpStepsEn: JSON.stringify({
                macOS: ['Open Terminal', 'Edit `~/.mcp.json`', 'Add config to `mcpServers`', 'Restart `claude`'],
                Windows: ['Open PowerShell', 'Edit `$HOME\\.mcp.json`', 'Add to `mcpServers`', 'Restart `claude`'],
                Linux: ['Edit `~/.mcp.json`', 'Add to `mcpServers`', 'Restart `claude`']
            }),
            skillStepsZh: JSON.stringify({
                macOS: ['打开终端', '进入你的代码工程目录', '运行安装命令将 Skill 下载到 `~/.skills/`', 'Claude Code 会自动检测该目录'],
                Windows: ['打开终端', '导航到工程目录', '运行安装命令', '确保文件位于 `%USERPROFILE%\\.skills\\`'],
                Linux: ['运行安装命令', 'Skill 将保存至 `~/.skills/`']
            }),
            skillStepsEn: JSON.stringify({
                macOS: ['Open Terminal', 'Go to project directory', 'Run install command to download to `~/.skills/`'],
                Windows: ['Open Terminal', 'Navigate to project', 'Run install command', 'Verify files in `%USERPROFILE%\\.skills\\`'],
                Linux: ['Run install command', 'Skill saves to `~/.skills/`']
            }),
            isActive: true
        },
        {
            name: 'Cursor', slug: 'cursor', configFormat: 'json', order: 4,
            supportsMcp: true, supportsSkills: false, iconName: 'Cursor',
            mcpConfigPaths: JSON.stringify({
                macOS: '.cursor/mcp.json',
                Windows: '.cursor\\mcp.json',
                Linux: '.cursor/mcp.json'
            }),
            mcpStepsZh: JSON.stringify({
                all: ['**Cmd+Shift+J** 打开设置 (Windows 请使用 **Ctrl+Shift+J**)', '输入 **MCP** 搜索', '点击 **Add New MCP Server**', 'Type 选 **command**', '填入命令并保存']
            }),
            mcpStepsEn: JSON.stringify({
                all: ['Press **Cmd+Shift+J** (or **Ctrl+Shift+J** on Windows)', 'Search for **MCP**', 'Click **Add New MCP Server**', 'Select **command** type', 'Enter command and Save']
            }),
            isActive: true
        },
        {
            name: 'Windsurf', slug: 'windsurf', configFormat: 'json', order: 5,
            supportsMcp: true, supportsSkills: false, iconName: 'Windsurf',
            mcpConfigPaths: JSON.stringify({
                macOS: '~/.codeium/windsurf/mcp_config.json',
                Windows: '%USERPROFILE%\\.codeium\\windsurf\\mcp_config.json',
                Linux: '~/.codeium/windsurf/mcp_config.json'
            }),
            mcpStepsZh: JSON.stringify({
                all: ['打开 Windsurf 设置', '进入 **MCP** 配置页面', '点击右侧 **Edit**', '粘贴下方 JSON 配置并保存']
            }),
            mcpStepsEn: JSON.stringify({
                all: ['Open Windsurf Settings', 'Go to **MCP** configuration', 'Click **Edit**', 'Paste JSON & Save']
            }),
            isActive: true
        },
        {
            name: 'Cline (VS Code)', slug: 'cline', configFormat: 'json', order: 6,
            supportsMcp: true, supportsSkills: false, iconName: 'Cline',
            mcpConfigPaths: JSON.stringify({
                macOS: '~/Library/Application Support/Code/User/globalStorage/saoudrizwan.claude-dev/settings/cline_mcp_settings.json',
                Windows: '%APPDATA%\\Code\\User\\globalStorage\\saoudrizwan.claude-dev\\settings\\cline_mcp_settings.json',
                Linux: '~/.config/Code/User/globalStorage/saoudrizwan.claude-dev/settings/cline_mcp_settings.json'
            }),
            mcpStepsZh: JSON.stringify({
                all: ['打开 VS Code', '进入 Cline 侧边栏', '点击设置图标', '滚动到 **MCP** 配置部分', '点击 **Edit MCP Settings**', '粘贴配置并保存']
            }),
            mcpStepsEn: JSON.stringify({
                all: ['Open VS Code', 'Go to Cline sidebar', 'Click Settings icon', 'Find **MCP Settings**', 'Click **Edit MCP Settings**', 'Paste JSON & Save']
            }),
            isActive: true
        },
        {
            name: 'Roo Code', slug: 'roo-code', configFormat: 'json', order: 7,
            supportsMcp: true, supportsSkills: false, iconName: 'RooCode',
            mcpConfigPaths: JSON.stringify({
                macOS: '~/Library/Application Support/Code/User/globalStorage/rooveterinaryinc.roo-cline/settings/cline_mcp_settings.json',
                Windows: '%APPDATA%\\Code\\User\\globalStorage\\rooveterinaryinc.roo-cline\\settings\\cline_mcp_settings.json',
                Linux: '~/.config/Code/User/globalStorage/rooveterinaryinc.roo-cline/settings/cline_mcp_settings.json'
            }),
            mcpStepsZh: JSON.stringify({
                all: ['打开 VS Code', '进入 Roo Code 侧边栏', '点击设置图标', '在 MCP Settings 中进行配置']
            }),
            mcpStepsEn: JSON.stringify({
                all: ['Open VS Code', 'Go to Roo Code sidebar', 'Click Settings icon', 'Configure in MCP Settings']
            }),
            isActive: true
        },
        {
            name: 'Gemini (CLI)', slug: 'gemini-cli', configFormat: 'json', order: 10,
            supportsMcp: true, supportsSkills: false, iconName: 'Gemini',
            mcpStepsZh: JSON.stringify({
                all: ['运行 `gemini config` 相关命令', '或者编辑 `~/.gemini.json` (如果支持)']
            }),
            mcpStepsEn: JSON.stringify({
                all: ['Run `gemini config` command', 'Or edit `~/.gemini.json`']
            }),
            isActive: true
        },
        {
            name: 'DeepSeek (CLI)', slug: 'deepseek-cli', configFormat: 'json', order: 11,
            supportsMcp: true, supportsSkills: false, iconName: 'DeepSeek',
            mcpStepsZh: JSON.stringify({
                all: ['按 DeepSeek CLI 提示配置 `mcpServers`']
            }),
            mcpStepsEn: JSON.stringify({
                all: ['Configure `mcpServers` as per DeepSeek CLI documentation']
            }),
            isActive: true
        },
        {
            name: 'Kimi (CLI)', slug: 'kimi-cli', configFormat: 'json', order: 12,
            supportsMcp: true, supportsSkills: false, iconName: 'Kimi',
            mcpStepsZh: JSON.stringify({
                all: ['在 Kimi CLI 中添加 MCP 服务器配置']
            }),
            mcpStepsEn: JSON.stringify({
                all: ['Add MCP server configuration in Kimi CLI']
            }),
            isActive: true
        },
        {
            name: 'GitHub Copilot', slug: 'copilot', configFormat: 'json', order: 15,
            supportsMcp: true, supportsSkills: false, iconName: 'Copilot',
            mcpStepsZh: JSON.stringify({
                all: ['如果你正在使用支持 MCP 的 Copilot 扩展', '请在扩展设置中添加 MCP 服务器']
            }),
            mcpStepsEn: JSON.stringify({
                all: ['If using a Copilot extension that supports MCP', 'Add MCP server in the extension settings']
            }),
            isActive: true
        },
        {
            name: 'OpenClaw', slug: 'openclaw', configFormat: 'json', order: 20,
            supportsMcp: true, supportsSkills: true, iconName: 'OpenClaw',
            mcpConfigPaths: JSON.stringify({
                macOS: '~/.openclaw/mcp_config.json',
                Windows: '%USERPROFILE%\\.openclaw\\mcp_config.json',
                Linux: '~/.openclaw/mcp_config.json'
            }),
            skillConfigPaths: JSON.stringify({
                macOS: '~/.openclaw/skills/',
                Windows: '%USERPROFILE%\\.openclaw\\skills\\',
                Linux: '~/.openclaw/skills/'
            }),
            mcpStepsZh: JSON.stringify({
                all: ['进入 OpenClaw 管理后台', '点击 **MCP 管理**', '点击 **添加 MCP 服务器**', '粘贴下方 JSON 配置并保存', '重启 OpenClaw 使配置生效']
            }),
            mcpStepsEn: JSON.stringify({
                all: ['Enter OpenClaw Admin', 'Go to **MCP Management**', 'Click **Add MCP Server**', 'Paste JSON config & Save', 'Restart OpenClaw']
            }),
            skillStepsZh: JSON.stringify({
                all: ['进入 OpenClaw 管理后台', '点击 **Skills 管理**', '点击 **导入新的 Skill**', '复制下方安装指令并在终端执行', 'Skill 目录通常位于 `~/.openclaw/skills/`']
            }),
            skillStepsEn: JSON.stringify({
                all: ['Enter OpenClaw Admin', 'Go to **Skills**', 'Click **Import New Skill**', 'Copy the install command and run it in your terminal', 'Skills are stored in `~/.openclaw/skills/`']
            }),
            isActive: true
        }
    ];

    const appClients: Record<string, any> = {};
    for (const data of clientsData) {
        appClients[data.slug] = await prisma.clientApplication.create({ data });
    }


    console.log('Creating categories...');
    const catDev = await prisma.category.create({
        data: { name: 'Development', nameZh: '开发编程', description: '代码编写、代码库分析、数据库操作', icon: 'terminal', order: 1 }
    });
    const catOffice = await prisma.category.create({
        data: { name: 'Office', nameZh: '日常办公', description: '处理 Excel、发邮件、管理日历', icon: 'briefcase', order: 2 }
    });
    const catData = await prisma.category.create({
        data: { name: 'Data', nameZh: '数据分析', description: '数据库查询、数据可视化、报表生成', icon: 'bar-chart-3', order: 3 }
    });
    const catWeb = await prisma.category.create({
        data: { name: 'Web', nameZh: '网络爬虫', description: '网页抓取、浏览器自动化', icon: 'globe', order: 4 }
    });
    const catFinance = await prisma.category.create({
        data: { name: 'Finance', nameZh: '投资理财', description: '股票行情、财务分析', icon: 'trending-up', order: 5 }
    });
    const catMedia = await prisma.category.create({
        data: { name: 'SelfMedia', nameZh: '自媒体运营', description: '内容生成、社交媒体管理', icon: 'megaphone', order: 6 }
    });

    interface SkillData {
        name: string;
        slug: string;
        description: string;
        descriptionZh: string;
        summaryZh?: string;
        author?: string;
        categoryIds: string[];
        version?: string;
        stars?: number;
        downloads?: number;
        githubUrl?: string;
        downloadUrl?: string;
        securityLevel?: string;
        securityNoteZh?: string;
        architecture?: string;
        architectureZh?: string;
        folderStructure?: string;
        folderStructureZh?: string;
        keyFiles?: string;
        keyFilesZh?: string;
        capabilities?: string[];
        tools?: any[];
        resources?: any[];
        prompts?: any[];
        dependencies?: string[];
        noobInstallHelp?: string;
        noobInstallHelpEn?: string;
        geekInstallHelp?: string;
        geekInstallHelpEn?: string;
        parameters?: any[];
    }

    async function createSkill(data: SkillData) {
        const skill = await prisma.skill.create({
            data: {
                name: data.name,
                slug: data.slug,
                description: data.description,
                descriptionZh: data.descriptionZh,
                summaryZh: data.summaryZh || data.descriptionZh.substring(0, 50),
                author: data.author,
                version: data.version || '1.0.0',
                stars: data.stars || 0,
                downloads: data.downloads || 0,
                githubUrl: data.githubUrl,
                downloadUrl: data.downloadUrl,
                securityLevel: data.securityLevel || 'GREEN',
                securityNoteZh: data.securityNoteZh,
                architecture: data.architecture,
                architectureZh: data.architectureZh,
                folderStructure: data.folderStructure,
                folderStructureZh: data.folderStructureZh,
                keyFiles: data.keyFiles,
                keyFilesZh: data.keyFilesZh,
                capabilities: data.capabilities ? JSON.stringify(data.capabilities) : null,
                tools: data.tools ? JSON.stringify(data.tools) : null,
                resources: data.resources ? JSON.stringify(data.resources) : null,
                prompts: data.prompts ? JSON.stringify(data.prompts) : null,
                dependencies: data.dependencies ? JSON.stringify(data.dependencies) : null,
                noobInstallHelp: data.noobInstallHelp,
                noobInstallHelpEn: data.noobInstallHelpEn,
                geekInstallHelp: data.geekInstallHelp,
                geekInstallHelpEn: data.geekInstallHelpEn,
                parameters: data.parameters ? JSON.stringify(data.parameters) : null,
                categories: {
                    create: data.categoryIds.map(id => ({ categoryId: id }))
                }
            }
        });

        // Create install templates for each skill
        for (const clientKey of Object.keys(appClients)) {
            const client = appClients[clientKey];
            if (!client.supportsSkills) continue;

            const pathMap: Record<string, string> = {
                'claude-desktop': '~/Library/Application Support/Claude/skills/' + data.slug + '/',
                'claude-code': '~/.claude/skills/' + data.slug + '/',
                'gemini-cli': '~/.gemini/skills/' + data.slug + '/',
                'cursor': '.cursor/skills/' + data.slug + '/',
                'cline': '~/.cline/skills/' + data.slug + '/',
                'roo-code': '~/Library/Application Support/Code/User/globalStorage/rooveterinaryinc.roo-cline/skills/' + data.slug + '/',
                'openclaw': '~/.openclaw/skills/' + data.slug + '/',
            };
            const installCmd = data.downloadUrl
                ? 'curl -fsSL ' + data.downloadUrl + '/latest/download/' + data.slug + '.tar.gz | tar xz -C ' + pathMap[client.slug]
                : 'npx -y @skills-market/' + data.slug + ' --install-path ' + pathMap[client.slug];

            await prisma.skillInstallTemplate.create({
                data: {
                    skillId: skill.id,
                    clientApplicationId: client.id,
                    installCommand: installCmd,
                    configPath: pathMap[client.slug] || ('~/skills/' + data.slug + '/'),
                    instructions: JSON.stringify([
                        '打开 ' + client.name + ' 设置',
                        '找到 Skills/插件 配置页面',
                        '复制下方安装命令在终端执行',
                        '重启 ' + client.name + ' 即可使用'
                    ])
                }
            });
        }
        return skill;
    }

    console.log('Creating MCP Servers...');

    interface McpData {
        name: string;
        slug: string;
        description: string;
        descriptionZh: string;
        summary?: string;
        summaryZh?: string;
        githubUrl?: string;
        npmPackage?: string;
        author?: string;
        stars: number;
        securityLevel: string;
        securityNote?: string;
        securityNoteZh?: string;
        isFeatured?: boolean;
        categoryIds: string[];
        envs?: { envKey: string; label: string; labelZh: string; placeholder?: string; isSecret?: boolean; isRequired?: boolean }[];
        architecture?: string;
        architectureZh?: string;
        folderStructure?: string;
        folderStructureZh?: string;
        keyFiles?: string;
        keyFilesZh?: string;
        capabilities?: string[];
        tools?: any[];
        resources?: any[];
        prompts?: any[];
        dependencies?: string[];
        templates?: Record<string, { type: string; code: string }>;
        noobInstallHelp?: string;
        noobInstallHelpEn?: string;
        geekInstallHelp?: string;
        geekInstallHelpEn?: string;
        parameters?: any[];
    }

    async function createMcp(data: McpData) {
        const mcp = await prisma.mcpServer.create({
            data: {
                name: data.name,
                slug: data.slug,
                description: data.description,
                descriptionZh: data.descriptionZh,
                summary: data.summary || data.description.substring(0, 50),
                summaryZh: data.summaryZh || data.descriptionZh?.substring(0, 50),
                githubUrl: data.githubUrl,
                npmPackage: data.npmPackage,
                author: data.author,
                stars: data.stars,
                securityLevel: data.securityLevel,
                securityNote: data.securityNote,
                securityNoteZh: data.securityNoteZh,
                isFeatured: data.isFeatured || false,
                architecture: data.architecture,
                architectureZh: data.architectureZh,
                folderStructure: data.folderStructure,
                folderStructureZh: data.folderStructureZh,
                keyFiles: data.keyFiles,
                keyFilesZh: data.keyFilesZh,
                capabilities: data.capabilities ? JSON.stringify(data.capabilities) : null,
                tools: data.tools ? JSON.stringify(data.tools) : null,
                resources: data.resources ? JSON.stringify(data.resources) : null,
                prompts: data.prompts ? JSON.stringify(data.prompts) : null,
                dependencies: data.dependencies ? JSON.stringify(data.dependencies) : null,
                noobInstallHelp: data.noobInstallHelp,
                noobInstallHelpEn: data.noobInstallHelpEn,
                geekInstallHelp: data.geekInstallHelp,
                geekInstallHelpEn: data.geekInstallHelpEn,
                parameters: data.parameters ? JSON.stringify(data.parameters) : null,
                categories: {
                    create: data.categoryIds.map(id => ({ categoryId: id }))
                },
                requiredEnvs: {
                    create: data.envs?.map(env => ({
                        envKey: env.envKey,
                        label: env.label,
                        labelZh: env.labelZh,
                        placeholder: env.placeholder,
                        isSecret: env.isSecret || false,
                        isRequired: env.isRequired !== false
                    })) || []
                }
            }
        });

        const npxCmd = `npx -y ${data.npmPackage || data.slug}`;

        // Templates
        if (data.templates) {
            for (const [clientSlug, tpl] of Object.entries(data.templates)) {
                if (appClients[clientSlug]) {
                    await prisma.installTemplate.create({
                        data: { 
                            mcpServerId: mcp.id, 
                            clientApplicationId: appClients[clientSlug].id, 
                            templateCode: tpl.code, 
                            templateType: tpl.type,
                            installCommand: tpl.type === 'cli' ? tpl.code : (clientSlug === 'cursor' ? tpl.code : npxCmd)
                        }
                    });
                }
            }
        } else {
            // Default templates if not specified
            const stdioConfig = (slug: string) => JSON.stringify({
                mcpServers: {
                    [slug]: {
                        command: "npx",
                        args: ["-y", data.npmPackage || data.slug]
                    }
                }
            }, null, 2);

            for (const clientSlug of ['claude-desktop', 'claude-code', 'gemini-cli', 'cline', 'roo-code', 'windsurf', 'openclaw']) {
                if (appClients[clientSlug]) {
                    await prisma.installTemplate.create({
                        data: {
                            mcpServerId: mcp.id,
                            clientApplicationId: appClients[clientSlug].id,
                            templateCode: stdioConfig(data.slug),
                            templateType: 'json',
                            installCommand: npxCmd
                        }
                    });
                }
            }
            if (appClients['cursor']) {
                await prisma.installTemplate.create({
                    data: {
                        mcpServerId: mcp.id,
                        clientApplicationId: appClients['cursor'].id,
                        templateCode: npxCmd,
                        templateType: 'cli',
                        installCommand: npxCmd
                    }
                });
            }
        }
        return mcp;
    }

    // ---- 1. Filesystem ----
    const filesystem = await createMcp({
        name: 'Filesystem',
        slug: 'filesystem',
        description: 'Secure, controlled access to local file system directories with configurable permissions.',
        descriptionZh: '让 AI 能够读取你电脑里的指定文件夹，帮你总结文档、查找文件、甚至帮你写代码。只会访问你明确授权的目录。',
        summaryZh: '读写本地电脑文件',
        githubUrl: 'https://github.com/modelcontextprotocol/servers',
        npmPackage: '@modelcontextprotocol/server-filesystem',
        author: 'MCP Team', stars: 3500, securityLevel: 'YELLOW', isFeatured: true,
        securityNote: 'Can read/write files within explicitly specified directories.',
        securityNoteZh: '只能读写你明确授权的那个文件夹，千万别把系统盘根目录授权给它！',
        categoryIds: [catOffice.id, catDev.id],
        envs: [{ envKey: 'ALLOWED_DIR', label: 'Allowed Directory', labelZh: '允许 AI 访问的文件夹路径', placeholder: '/Users/you/Documents' }],
        architecture: 'Local filesystem access via Node.js standard fs module, wrapped in MCP protocol.',
        architectureZh: '通过 Node.js 标准 fs 模块实现本地文件访问，封装为 MCP 协议。',
        folderStructure: '└── src/\n    ├── index.ts        # Main entry point\n    ├── commands.ts     # File system operations\n    └── utils.ts        # Shared helper functions',
        folderStructureZh: '└── src/\n    ├── index.ts        # 主入口文件\n    ├── commands.ts     # 文件操作指令实现\n    └── utils.ts        # 通用工具函数',
        keyFiles: '- package.json: Project metadata and dependencies\n- src/index.ts: Server initialization and tool registration\n- src/commands.ts: Core logic for read/write/list operations',
        keyFilesZh: '- package.json: 项目元数据与依赖管理\n- src/index.ts: 服务器初始化与工具注册中心\n- src/commands.ts: 读写、列出文件等核心逻辑实现',
        capabilities: ['Read files', 'Write files', 'Move/Rename files', 'List directories', 'Search files'],
        tools: [
            { name: 'read_file', description: 'Read the contents of a file at a specific path.' },
            { name: 'write_file', description: 'Create a new file or overwrite existing content.' },
            { name: 'list_directory', description: 'List files and folders in a given path.' }
        ],
        dependencies: ['Node.js 18+'],
        templates: {
            'claude-desktop': { type: 'json', code: '{\n  "mcpServers": {\n    "filesystem": {\n      "command": "npx",\n      "args": ["-y", "@modelcontextprotocol/server-filesystem", "{{ALLOWED_DIR}}"]\n    }\n  }\n}' },
            'cursor': { type: 'cli', code: 'npx -y @modelcontextprotocol/server-filesystem "{{ALLOWED_DIR}}"' }
        }
    });

    // ---- 2. PostgreSQL ----
    const postgres = await createMcp({
        name: 'PostgreSQL',
        slug: 'postgres',
        description: 'Read-only access to PostgreSQL databases with schema inspection capabilities.',
        descriptionZh: '让 AI 直接连上你的工作数据库，帮你写 SQL、查数据、做报表分析，再也不用自己手写复杂查询语句了。',
        summaryZh: '连接并查询数据库',
        githubUrl: 'https://github.com/modelcontextprotocol/servers',
        npmPackage: '@modelcontextprotocol/server-postgres',
        author: 'MCP Team', stars: 2800, securityLevel: 'YELLOW', isFeatured: true,
        securityNote: 'Requires database connection credentials. Default read-only.',
        securityNoteZh: '需要你提供数据库连接密码。建议使用只读账号，防止 AI 误操作修改数据。',
        categoryIds: [catData.id, catDev.id],
        envs: [{ envKey: 'POSTGRES_URL', label: 'Connection String', labelZh: '数据库连接地址', placeholder: 'postgresql://user:pass@localhost:5432/mydb', isSecret: true }],
        architecture: 'PostgreSQL client integration using pg-node, providing schema reflection and query execution.',
        architectureZh: '使用 pg-node 集成 PostgreSQL 客户端，提供架构反射和查询执行功能。',
        folderStructure: '└── src/\n    ├── postgres.ts     # Database connection pool\n    ├── queries.ts      # SQL query builders and executors\n    └── index.ts        # MCP server setup',
        folderStructureZh: '└── src/\n    ├── postgres.ts     # 数据库连接池配置\n    ├── queries.ts      # SQL 查询构建与执行器\n    └── index.ts        # MCP 服务器配置入口',
        keyFiles: '- src/postgres.ts: Handles database connection and authentication\n- src/queries.ts: Implements tools for schema inspection and SQL tasks',
        keyFilesZh: '- src/postgres.ts: 处理数据库连接与认证逻辑\n- src/queries.ts: 实现架构检查与 SQL 执行工具',
        templates: {
            'claude-desktop': { type: 'json', code: '{\n  "mcpServers": {\n    "postgres": {\n      "command": "npx",\n      "args": ["-y", "@modelcontextprotocol/server-postgres", "{{POSTGRES_URL}}"]\n    }\n  }\n}' },
            'cursor': { type: 'cli', code: 'npx -y @modelcontextprotocol/server-postgres "{{POSTGRES_URL}}"' }
        }
    });

    // ---- 3. GitHub ----
    const github = await createMcp({
        name: 'GitHub',
        slug: 'github',
        description: 'Interact with GitHub repositories, issues, pull requests, and workflows through the GitHub API.',
        descriptionZh: '让 AI 帮你管理 GitHub 项目：自动创建 Issue、审查 PR、搜索代码、管理 Repo，研发效率直接翻倍。',
        summaryZh: '管理 GitHub 仓库和 PR',
        githubUrl: 'https://github.com/modelcontextprotocol/servers',
        npmPackage: '@modelcontextprotocol/server-github',
        author: 'MCP Team', stars: 4200, securityLevel: 'GREEN', isFeatured: true,
        securityNote: 'Only accesses GitHub API via your personal access token.',
        securityNoteZh: '通过你的个人访问令牌访问 GitHub，不会碰你本地电脑的任何文件。',
        categoryIds: [catDev.id],
        envs: [{ envKey: 'GITHUB_TOKEN', label: 'GitHub Personal Access Token', labelZh: 'GitHub 个人访问令牌', placeholder: 'ghp_xxxxxxxxxxxx', isSecret: true }],
        architecture: 'GitHub API client implementation using Octokit or direct REST calls.',
        architectureZh: '使用 Octokit 或直接 REST 调用实现的 GitHub API 客户端。',
        folderStructure: '└── src/\n    ├── github.ts       # GitHub API wrappers\n    ├── auth.ts         # Token management\n    └── index.ts        # Tool registration',
        folderStructureZh: '└── src/\n    ├── github.ts       # GitHub API 功能封装\n    ├── auth.ts         # 认证令牌管理\n    └── index.ts        # MCP 工具注册主逻辑',
        keyFiles: '- src/github.ts: Core API integration for search, push, and issues\n- src/auth.ts: Validates and manages GITHUB_TOKEN',
        keyFilesZh: '- src/github.ts: 核心 API 集成，涵盖搜索、推送与 Issue 管理\n- src/auth.ts: 校验并管理 GITHUB_TOKEN 认证令牌',
        templates: {
            'claude-desktop': { type: 'json', code: '{\n  "mcpServers": {\n    "github": {\n      "command": "npx",\n      "args": ["-y", "@modelcontextprotocol/server-github"],\n      "env": {\n        "GITHUB_PERSONAL_ACCESS_TOKEN": "{{GITHUB_TOKEN}}"\n      }\n    }\n  }\n}' },
            'cursor': { type: 'cli', code: 'GITHUB_PERSONAL_ACCESS_TOKEN={{GITHUB_TOKEN}} npx -y @modelcontextprotocol/server-github' }
        }
    });

    // ---- 4. Puppeteer ----
    const puppeteer = await createMcp({
        name: 'Puppeteer',
        slug: 'puppeteer',
        description: 'Browser automation using Puppeteer. Navigate pages, take screenshots, fill forms, click elements.',
        descriptionZh: '让 AI 控制一个真实的浏览器！它可以帮你打开网页、截图、填表单、点击按钮，实现全自动的网页操作。',
        summaryZh: '控制浏览器自动化操作',
        githubUrl: 'https://github.com/modelcontextprotocol/servers',
        npmPackage: '@modelcontextprotocol/server-puppeteer',
        author: 'MCP Team', stars: 3100, securityLevel: 'RED',
        securityNote: 'Can execute browser actions and navigate to any URL.',
        securityNoteZh: '允许 AI 在你的电脑上打开浏览器并访问任意网页，请在沙盒环境中使用。',
        architecture: 'Headless browser automation using Puppeteer, running across local display or CI.',
        architectureZh: '使用 Puppeteer 实现的无头浏览器自动化，可在本地或 CI 环境运行。',
        folderStructure: '└── src/\n    ├── puppeteer.ts    # Browser instance management\n    ├── tools/          # Click, type, and navigation tools\n    └── index.ts        # Server entry',
        folderStructureZh: '└── src/\n    ├── puppeteer.ts    # 浏览器实例生命周期管理\n    ├── tools/          # 点击、输入与导航等工具实现\n    └── index.ts        # MCP 服务器端点入口',
        keyFiles: '- src/puppeteer.ts: Main class for controlling browser lifecycle\n- src/tools/: Directory containing granular browser action implementations',
        keyFilesZh: '- src/puppeteer.ts: 控制浏览器生命周期的主类\n- src/tools/: 包含具体浏览器交互动作实现的目录',
        categoryIds: [catWeb.id],
    });

    // ---- 5. Fetch/Web ----
    const fetch = await createMcp({
        name: 'Fetch',
        slug: 'fetch',
        description: 'Fetch and convert web content to markdown for AI consumption. Supports HTML, JSON, and plaintext.',
        descriptionZh: '让 AI 能够抓取任意网页的内容，并自动转成它能理解的格式。帮你快速总结文章、提取数据。',
        summaryZh: '抓取网页内容',
        githubUrl: 'https://github.com/modelcontextprotocol/servers',
        npmPackage: '@modelcontextprotocol/server-fetch',
        author: 'MCP Team', stars: 1900, securityLevel: 'GREEN',
        architecture: 'Web content fetcher using axios and turndown to convert HTML to clean Markdown.',
        architectureZh: '使用 axios 和 turndown 将 HTML 转换为纯净 Markdown 的网页内容抓取工具。',
        folderStructure: 'src/\n  fetch.ts (HTTP client)\n  converter.ts (HTML to MD)',
        folderStructureZh: 'src/\n  fetch.ts (HTTP 客户端)\n  converter.ts (HTML 转 MD)',
        keyFiles: 'src/fetch.ts',
        keyFilesZh: 'src/fetch.ts',
        securityNote: 'Only makes outbound HTTP requests, no local access.',
        securityNoteZh: '仅访问互联网上的公共网页，无法访问你本地电脑的任何文件。',
        categoryIds: [catWeb.id, catMedia.id],
    });

    // ---- 6. Brave Search ----
    const braveSearch = await createMcp({
        name: 'Brave Search',
        slug: 'brave-search',
        description: 'Web and local search using Brave Search API with privacy-first approach.',
        descriptionZh: '让 AI 拥有实时搜索互联网的能力！基于 Brave 隐私搜索引擎，可以搜索最新的新闻、文章和数据。',
        summaryZh: '实时搜索互联网',
        githubUrl: 'https://github.com/modelcontextprotocol/servers',
        npmPackage: '@modelcontextprotocol/server-brave-search',
        author: 'MCP Team', stars: 1500, securityLevel: 'GREEN',
        architecture: 'Integration with Brave Search API for global and local search capabilities.',
        architectureZh: '集成了 Brave Search API，提供全球和本地搜索功能。',
        folderStructure: 'src/\n  brave.ts (API client)\n  tools.ts (Search tools)',
        folderStructureZh: 'src/\n  brave.ts (API 客户端)\n  tools.ts (搜索工具)',
        keyFiles: 'src/brave.ts',
        keyFilesZh: 'src/brave.ts',
        securityNoteZh: '仅通过 Brave API 搜索公开互联网内容，完全安全。',
        categoryIds: [catWeb.id, catOffice.id],
        envs: [{ envKey: 'BRAVE_API_KEY', label: 'Brave Search API Key', labelZh: 'Brave 搜索 API 密钥', placeholder: 'BSA...', isSecret: true }],
        templates: {
            'claude-desktop': { type: 'json', code: '{\n  "mcpServers": {\n    "brave-search": {\n      "command": "npx",\n      "args": ["-y", "@modelcontextprotocol/server-brave-search"],\n      "env": {\n        "BRAVE_API_KEY": "{{BRAVE_API_KEY}}"\n      }\n    }\n  }\n}' }
        }
    });

    // ---- 7. Slack ----
    const slack = await createMcp({
        name: 'Slack',
        slug: 'slack',
        description: 'Interact with Slack workspaces: read/send messages, manage channels, search conversations.',
        descriptionZh: '让 AI 接管你的 Slack 工作区：自动回复消息、搜索历史对话、管理频道，再也不错过重要信息。',
        summaryZh: '自动管理 Slack 消息',
        githubUrl: 'https://github.com/modelcontextprotocol/servers',
        npmPackage: '@modelcontextprotocol/server-slack',
        author: 'MCP Team', stars: 1800, securityLevel: 'GREEN',
        architecture: 'Slack Web API client using official Slack SDK to manage channels and messages.',
        architectureZh: '使用 Slack 官方 SDK 实现的 Web API 客户端，用于管理频道和消息。',
        folderStructure: 'src/\n  slack.ts (Client setup)\n  actions/ (Message handling)',
        folderStructureZh: 'src/\n  slack.ts (客户端设置)\n  actions/ (消息处理)',
        keyFiles: 'src/slack.ts',
        keyFilesZh: 'src/slack.ts',
        securityNoteZh: '通过 Slack Bot Token 访问你的工作区，不碰本地文件。',
        categoryIds: [catOffice.id],
        envs: [{ envKey: 'SLACK_BOT_TOKEN', label: 'Slack Bot Token', labelZh: 'Slack 机器人令牌', placeholder: 'xoxb-...', isSecret: true }],
        templates: {
            'claude-desktop': { type: 'json', code: '{\n  "mcpServers": {\n    "slack": {\n      "command": "npx",\n      "args": ["-y", "@modelcontextprotocol/server-slack"],\n      "env": {\n        "SLACK_BOT_TOKEN": "{{SLACK_BOT_TOKEN}}"\n      }\n    }\n  }\n}' }
        }
    });

    // ---- 8. Google Maps ----
    const googleMaps = await createMcp({
        name: 'Google Maps',
        slug: 'google-maps',
        description: 'Access Google Maps API for geocoding, directions, place search, and elevation data.',
        descriptionZh: '让 AI 拥有地图导航能力！搜索地点、规划路线、查询附近店铺，出行规划一句话搞定。',
        summaryZh: '搜索地点和规划路线',
        githubUrl: 'https://github.com/modelcontextprotocol/servers',
        npmPackage: '@modelcontextprotocol/server-google-maps',
        author: 'MCP Team', stars: 1200, securityLevel: 'GREEN',
        architecture: 'Google Maps Platform integration for geocoding, distance matrix, and places API.',
        architectureZh: '集成了 Google Maps 平台，提供地理编码、距离矩阵和地点 API 功能。',
        folderStructure: 'src/\n  maps.ts (API wrappers)\n  utils.ts (Geo data processing)',
        folderStructureZh: 'src/\n  maps.ts (API 封装)\n  utils.ts (地理数据处理)',
        keyFiles: 'src/maps.ts',
        keyFilesZh: 'src/maps.ts',
        securityNoteZh: '仅通过 Google Maps API 查询公开地理信息。',
        categoryIds: [catOffice.id],
        envs: [{ envKey: 'GOOGLE_MAPS_API_KEY', label: 'Google Maps API Key', labelZh: 'Google 地图 API 密钥', placeholder: 'AIza...', isSecret: true }],
        templates: {
            'claude-desktop': { type: 'json', code: '{\n  "mcpServers": {\n    "google-maps": {\n      "command": "npx",\n      "args": ["-y", "@modelcontextprotocol/server-google-maps"],\n      "env": {\n        "GOOGLE_MAPS_API_KEY": "{{GOOGLE_MAPS_API_KEY}}"\n      }\n    }\n  }\n}' }
        }
    });

    // ---- 9. SQLite ----
    const sqlite = await createMcp({
        name: 'SQLite',
        slug: 'sqlite',
        description: 'Query and analyze SQLite databases directly. Supports read/write operations and schema inspection.',
        descriptionZh: '让 AI 直接操作本地的 SQLite 数据库文件，查询数据、建表、做分析，无需安装任何数据库服务器。',
        summaryZh: '操作本地 SQLite 数据库',
        githubUrl: 'https://github.com/modelcontextprotocol/servers',
        npmPackage: '@modelcontextprotocol/server-sqlite',
        author: 'MCP Team', stars: 1100, securityLevel: 'YELLOW',
        architecture: 'Local SQLite database interaction using better-sqlite3 or equivalent driver.',
        architectureZh: '使用 better-sqlite3 或同等驱动实现的本地 SQLite 数据库交互。',
        folderStructure: 'src/\n  sqlite.ts (DB connection)\n  tools/ (SQL execution)',
        folderStructureZh: 'src/\n  sqlite.ts (数据库连接)\n  tools/ (SQL 执行工具)',
        keyFiles: 'src/sqlite.ts',
        keyFilesZh: 'src/sqlite.ts',
        securityNoteZh: '需要指定本地的 .db 数据库文件路径，AI 可对该文件进行读写操作。',
        categoryIds: [catData.id, catDev.id],
        envs: [{ envKey: 'DB_PATH', label: 'SQLite Database Path', labelZh: '数据库文件路径', placeholder: '/path/to/database.db' }],
        templates: {
            'claude-desktop': { type: 'json', code: '{\n  "mcpServers": {\n    "sqlite": {\n      "command": "npx",\n      "args": ["-y", "@modelcontextprotocol/server-sqlite", "--db-path", "{{DB_PATH}}"]\n    }\n  }\n}' }
        }
    });

    // ---- 10. Memory (Knowledge Graph) ----
    const memory = await createMcp({
        name: 'Memory',
        slug: 'memory',
        description: 'Persistent memory using a local knowledge graph. Store and retrieve structured information across sessions.',
        descriptionZh: '给 AI 装上永久记忆！它能把你聊过的重要信息自动存下来，下次对话时还能记住之前的内容。',
        summaryZh: '给 AI 添加持久记忆',
        githubUrl: 'https://github.com/modelcontextprotocol/servers',
        npmPackage: '@modelcontextprotocol/server-memory',
        author: 'MCP Team', stars: 2200, securityLevel: 'YELLOW',
        architecture: 'Knowledge graph implementation using local JSON-based storage for long-term memory.',
        architectureZh: '使用基于本地 JSON 存储的知识图谱实现，用于长期记忆。',
        folderStructure: 'src/\n  memory.ts (Graph logic)\n  storage.ts (Persistence)',
        folderStructureZh: 'src/\n  memory.ts (图谱逻辑)\n  storage.ts (持久化)',
        keyFiles: 'src/memory.ts',
        keyFilesZh: 'src/memory.ts',
        securityNoteZh: '在本地创建一个知识图谱文件来存储记忆，不上传任何数据到网络。',
        categoryIds: [catDev.id, catOffice.id],
    });

    // ---- 11. Notion ----
    const notion = await createMcp({
        name: 'Notion',
        slug: 'notion',
        description: 'Read and search Notion pages, databases. Create, update pages. Manage workspace content.',
        descriptionZh: '让 AI 直接帮你操作 Notion 笔记！搜索页面、创建文档、更新数据库，知识管理全自动。',
        summaryZh: '操作 Notion 知识库',
        author: 'Community', stars: 950, securityLevel: 'GREEN',
        architecture: 'Notion API integration for workspace-level content management and search.',
        architectureZh: '集成 Notion API，用于工作区级别的内容管理和搜索。',
        folderStructure: 'src/\n  notion.ts (API client)\n  mappings.ts (Data conversion)',
        folderStructureZh: 'src/\n  notion.ts (API 客户端)\n  mappings.ts (数据转换)',
        keyFiles: 'src/notion.ts',
        keyFilesZh: 'src/notion.ts',
        securityNoteZh: '通过 Notion API 令牌访问你授权的工作区，不碰本地文件。',
        categoryIds: [catOffice.id],
        envs: [{ envKey: 'NOTION_TOKEN', label: 'Notion Integration Token', labelZh: 'Notion 集成令牌', placeholder: 'ntn_...', isSecret: true }],
        templates: {
            'claude-desktop': { type: 'json', code: '{\n  "mcpServers": {\n    "notion": {\n      "command": "npx",\n      "args": ["-y", "notion-mcp-server"],\n      "env": {\n        "NOTION_TOKEN": "{{NOTION_TOKEN}}"\n      }\n    }\n  }\n}' }
        }
    });

    // ---- 12. Sentry ----
    const sentry = await createMcp({
        name: 'Sentry',
        slug: 'sentry',
        description: 'Query and analyze Sentry error reports, performance data, and project configurations.',
        descriptionZh: '让 AI 帮你分析 Sentry 上的线上错误报告！自动定位 Bug 根因，推荐修复方案。',
        summaryZh: '分析 Sentry 错误报告',
        author: 'Sentry', stars: 800, securityLevel: 'GREEN',
        architecture: 'Integration with Sentry API for querying issues, events, and project metadata.',
        architectureZh: '集成 Sentry API，用于查询 Issue、事件和项目元数据。',
        folderStructure: 'src/\n  sentry.ts (API wrappers)\n  tools/ (Diagnostic tools)',
        folderStructureZh: 'src/\n  sentry.ts (API 封装)\n  tools/ (诊断工具)',
        keyFiles: 'src/sentry.ts',
        keyFilesZh: 'src/sentry.ts',
        securityNoteZh: '仅通过 Sentry API 读取你项目的错误信息。',
        categoryIds: [catDev.id],
        envs: [{ envKey: 'SENTRY_TOKEN', label: 'Sentry Auth Token', labelZh: 'Sentry 认证令牌', placeholder: 'sntrys_...', isSecret: true }],
        templates: {
            'claude-desktop': { type: 'json', code: '{\n  "mcpServers": {\n    "sentry": {\n      "command": "npx",\n      "args": ["-y", "@sentry/mcp-server"],\n      "env": {\n        "SENTRY_AUTH_TOKEN": "{{SENTRY_TOKEN}}"\n      }\n    }\n  }\n}' }
        }
    });

    // ---- 13. Sequential Thinking ----
    const sequentialThinking = await createMcp({
        name: 'Sequential Thinking',
        slug: 'sequential-thinking',
        description: 'Dynamic problem-solving through adaptive reasoning chains. Revise and branch thoughts for complex analysis.',
        descriptionZh: '给 AI 加上"深度思考"能力！让它像人类一样一步步推理复杂问题，而不是一次性给出潜在错误答案。',
        summaryZh: '分步推理复杂问题',
        author: 'MCP Team', stars: 1600, securityLevel: 'GREEN',
        architecture: 'A pure algorithmic implementation providing a structured thinking tool for LLMs.',
        architectureZh: '纯算法实现，为大模型提供结构化的思考工具。',
        folderStructure: 'src/\n  thinking.ts (Core logic)\n  index.ts (MCP protocol interface)',
        folderStructureZh: 'src/\n  thinking.ts (核心逻辑)\n  index.ts (MCP 协议接口)',
        keyFiles: 'src/thinking.ts',
        keyFilesZh: 'src/thinking.ts',
        securityNoteZh: '纯计算型能力，不访问 any 本地文件或网络。',
        categoryIds: [catDev.id],
    });

    // ---- 14. Git ----
    const git = await createMcp({
        name: 'Git',
        slug: 'git',
        description: 'Interact with Git repositories: log, diff, branch, status, commit, and more.',
        descriptionZh: '让 AI 帮你操作 Git 仓库！查看提交记录、创建分支、对比差异，版本管理不再头疼。',
        summaryZh: '操作 Git 版本控制',
        githubUrl: 'https://github.com/modelcontextprotocol/servers',
        npmPackage: '@modelcontextprotocol/server-git',
        author: 'MCP Team', stars: 1400, securityLevel: 'YELLOW',
        architecture: 'Git CLI wrapper using child_process to execute local git commands.',
        architectureZh: '使用 child_process 执行本地 git 命令的 CLI 封装。',
        folderStructure: 'src/\n  git.ts (Command execution)\n  tools/ (Tool definitions)',
        folderStructureZh: 'src/\n  git.ts (命令执行)\n  tools/ (工具定义)',
        keyFiles: 'src/git.ts',
        keyFilesZh: 'src/git.ts',
        securityNoteZh: '需要指定本地 Git 仓库路径，AI 可以读取仓库信息和进行版本操作。',
        categoryIds: [catDev.id],
        envs: [{ envKey: 'REPO_PATH', label: 'Git Repository Path', labelZh: 'Git 仓库路径', placeholder: '/path/to/your/repo' }],
        templates: {
            'claude-desktop': { type: 'json', code: '{\n  "mcpServers": {\n    "git": {\n      "command": "npx",\n      "args": ["-y", "@modelcontextprotocol/server-git", "--repository", "{{REPO_PATH}}"]\n    }\n  }\n}' }
        }
    });

    // ---- 15. Exa (Search) ----
    const exa = await createMcp({
        name: 'Exa Search',
        slug: 'exa',
        description: 'Semantic search engine using Exa API. Find relevant content on the internet with AI-native search.',
        descriptionZh: '比传统搜索引擎更懂你！Exa 语义搜索引擎能理解你的自然语言描述，精准找到最相关的内容。',
        summaryZh: '语义化互联网搜索',
        author: 'Exa', stars: 700, securityLevel: 'GREEN',
        architecture: 'Semantic search integration with Exa (formerly Metaphor) API for AI-native discovery.',
        architectureZh: '集成 Exa (原 Metaphor) API，提供面向 AI 的语义化搜索发现功能。',
        folderStructure: 'src/\n  exa.ts (API client)\n  tools/ (Search action definitions)',
        folderStructureZh: 'src/\n  exa.ts (API 客户端)\n  tools/ (搜索动作定义)',
        keyFiles: 'src/exa.ts',
        keyFilesZh: 'src/exa.ts',
        securityNoteZh: '仅通过 Exa API 搜索公开互联网内容。',
        categoryIds: [catWeb.id, catMedia.id],
        envs: [{ envKey: 'EXA_API_KEY', label: 'Exa API Key', labelZh: 'Exa 搜索 API 密钥', placeholder: 'exa-...', isSecret: true }],
        templates: {
            'claude-desktop': { type: 'json', code: '{\n  "mcpServers": {\n    "exa": {\n      "command": "npx",\n      "args": ["-y", "exa-mcp-server"],\n      "env": {\n        "EXA_API_KEY": "{{EXA_API_KEY}}"\n      }\n    }\n  }\n}' }
        }
    });

    // ---- 16. Everything (Local file search) ----
    const everything = await createMcp({
        name: 'Everything Search',
        slug: 'everything',
        description: 'Lightning-fast local file search using Everything engine. Find files by name instantly.',
        descriptionZh: '闪电般的本地文件搜索！让 AI 瞬间帮你在电脑里找到任何文件，比系统自带搜索快 100 倍。',
        summaryZh: '极速本地文件搜索',
        author: 'Community', stars: 600, securityLevel: 'YELLOW',
        architecture: 'Integration with "Everything" search engine on Windows via IPC or CLI wrapper.',
        architectureZh: '在 Windows 上通过 IPC 或 CLI 封装集成 "Everything" 搜索引擎。',
        folderStructure: 'src/\n  everything.ts (IPC client)\n  index.ts (MCP interface)',
        folderStructureZh: 'src/\n  everything.ts (IPC 客户端)\n  index.ts (MCP 接口)',
        keyFiles: 'src/everything.ts',
        keyFilesZh: 'src/everything.ts',
        securityNoteZh: '可以搜索你电脑上的所有文件名，但不会读取文件内容。',
        categoryIds: [catOffice.id],
    });

    console.log('Creating Skills...');
    await prisma.skillCategory.deleteMany();
    await prisma.skill.deleteMany();

    const skillsData = [
        {
            name: 'Code Review Agent',
            slug: 'code-review-agent',
            description: 'Automated code review skill with best practices enforcement and security scanning.',
            descriptionZh: '自动化代码审查技能包。帮你检查代码质量、发现安全漏洞、提出优化建议，相当于一个永远在线的高级工程师。',
            summaryZh: 'AI 自动审查代码质量',
            githubUrl: 'https://github.com/open-agent/code-review-agent',
            downloadUrl: 'https://github.com/open-agent/code-review-agent/releases',
            author: 'AI Toolkit', version: '2.1.0', stars: 1200, downloads: 5600,
            securityLevel: 'GREEN',
            categoryIds: [catDev.id],
            architecture: 'Rule-based and LLM-powered review engine for static code analysis.',
            architectureZh: '基于规则和大模型的静态代码分析审查引擎。',
            folderStructure: '└── prompts/\n    ├── review.md       # General code review guidelines\n    ├── security.md     # Security scanning rules\n    └── performance.md  # Performance optimization tips',
            folderStructureZh: '└── prompts/\n    ├── review.md       # 通用代码审查规则指南\n    ├── security.md     # 安全扫描与漏洞检查规则\n    └── performance.md  # 性能优化建议提示词',
            keyFiles: '- prompts/review.md: Core logic for AI code review\n- prompts/security.md: specialized prompts for vulnerability detection',
            keyFilesZh: '- prompts/review.md: AI 代码审查的核心提示词逻辑\n- prompts/security.md: 专门用于漏洞扫描与检测的提示词',
        },
        {
            name: 'Excel Analyzer',
            slug: 'excel-analyzer',
            description: 'Parse, analyze, and visualize Excel/CSV data with natural language queries.',
            descriptionZh: '用大白话分析你的 Excel 和 CSV 文件！直接说"帮我统计各月销售额"，AI 就能自动生成图表和分析报告。',
            summaryZh: '自然语言分析 Excel 数据',
            githubUrl: 'https://github.com/example/excel-analyzer',
            downloadUrl: 'https://github.com/example/excel-analyzer/releases',
            author: 'DataTools', version: '1.5.2', stars: 890, downloads: 4200,
            securityLevel: 'YELLOW',
            categoryIds: [catData.id, catOffice.id],
            architecture: 'Python-based data processing engine using pandas and openpyxl.',
            architectureZh: '基于 Python 的数据处理引擎，使用 pandas 和 openpyxl 开发。',
            folderStructure: 'scripts/\n  analyze.py\n  visualize.py',
            folderStructureZh: 'scripts/\n  analyze.py (数据分析)\n  visualize.py (可视化)',
        },
        {
            name: 'SEO Optimizer',
            slug: 'seo-optimizer',
            description: 'Analyze website SEO metrics, generate keyword suggestions, and improve search rankings.',
            descriptionZh: '一键分析你网站的 SEO 状况，自动生成关键词建议和优化方案，让你的网站在搜索引擎中排名更靠前。',
            summaryZh: '网站 SEO 分析优化',
            downloadUrl: 'https://github.com/example/seo-optimizer/releases',
            author: 'WebGrowth', version: '3.0.1', stars: 650, downloads: 3100,
            securityLevel: 'GREEN',
            categoryIds: [catMedia.id, catWeb.id],
        },
        {
            name: 'Financial Analyst',
            slug: 'financial-analyst',
            description: 'Stock analysis, portfolio optimization, and financial report generation using AI.',
            descriptionZh: '你的私人 AI 金融分析师！分析股票走势、优化投资组合、生成财务报告，投资决策不再凭感觉。',
            summaryZh: 'AI 金融分析与投资建议',
            downloadUrl: 'https://github.com/example/financial-analyst/releases',
            author: 'FinTech Labs', version: '1.8.0', stars: 780, downloads: 2800,
            securityLevel: 'GREEN',
            categoryIds: [catFinance.id],
        },
        {
            name: 'Content Writer Pro',
            slug: 'content-writer-pro',
            description: 'Generate blog posts, social media content, and marketing copy with SEO optimization.',
            descriptionZh: '自媒体创作神器！一键生成自带 SEO 优化的公众号文章、社交媒体文案和营销文案，爆款内容信手拈来。',
            summaryZh: '一键生成爆款文案',
            downloadUrl: 'https://github.com/example/content-writer/releases',
            author: 'CreativeAI', version: '2.3.0', stars: 920, downloads: 6500,
            securityLevel: 'GREEN',
            categoryIds: [catMedia.id],
        },
        {
            name: 'API Tester',
            slug: 'api-tester',
            description: 'Automated API testing with request builder, response validation, and load testing.',
            descriptionZh: '自动化 API 测试工具！描述你想测试的接口，AI 自动构建请求、验证响应、生成测试报告。',
            summaryZh: '自动化 API 接口测试',
            githubUrl: 'https://github.com/example/api-tester',
            downloadUrl: 'https://github.com/example/api-tester/releases',
            author: 'DevOps Tools', version: '1.2.0', stars: 540, downloads: 1900,
            securityLevel: 'YELLOW',
            categoryIds: [catDev.id],
        },
        {
            name: 'Meeting Summarizer',
            slug: 'meeting-summarizer',
            description: 'Transcribe and summarize meeting recordings. Extract action items and key decisions.',
            descriptionZh: '会议纪要再也不用手写！上传录音文件，AI 自动生成会议摘要和待办事项清单。',
            summaryZh: '自动生成会议总结',
            downloadUrl: 'https://github.com/example/meeting-summarizer/releases',
            author: 'Productivity AI', version: '1.0.3', stars: 430, downloads: 2100,
            securityLevel: 'GREEN',
            categoryIds: [catOffice.id],
        },
        {
            name: 'Smart Translator',
            slug: 'smart-translator',
            description: 'Context-aware translation with terminology management and style customization.',
            descriptionZh: '比传统翻译更准确！理解上下文语境的智能翻译，支持术语管理和风格定制，翻译效果直追人工翻译。',
            summaryZh: '语境感知智能翻译',
            downloadUrl: 'https://github.com/example/smart-translator/releases',
            author: 'LinguaAI', version: '2.0.0', stars: 670, downloads: 3800,
            securityLevel: 'GREEN',
            categoryIds: [catOffice.id, catMedia.id],
        },
    ];

    const createdSkills = [];
    for (const s of skillsData) {
        const skill = await prisma.skill.create({
            data: {
                name: s.name,
                slug: s.slug,
                description: s.description,
                descriptionZh: s.descriptionZh,
                summaryZh: s.summaryZh,
                githubUrl: s.githubUrl || null,
                downloadUrl: s.downloadUrl || null,
                author: s.author,
                version: s.version,
                stars: s.stars,
                downloads: s.downloads,
                securityLevel: s.securityLevel,
                architecture: (s as any).architecture || 'Skill based on instructions and tools.',
                architectureZh: (s as any).architectureZh || '基于指令和工具的技能。',
                folderStructure: (s as any).folderStructure || 'skill.md (definitions)',
                folderStructureZh: (s as any).folderStructureZh || 'skill.md (定义文件)',
                keyFiles: (s as any).keyFiles || 'skill.md',
                keyFilesZh: (s as any).keyFilesZh || 'skill.md',
                parameters: (s as any).parameters ? JSON.stringify((s as any).parameters) : null,
                categories: {
                    create: s.categoryIds.map(id => ({ categoryId: id }))
                }
            }
        });
        createdSkills.push(skill);

        // Create install templates for each skill
        for (const clientKey of Object.keys(appClients)) {
            const client = appClients[clientKey];
            const pathMap: Record<string, string> = {
                'claude-desktop': '~/Library/Application Support/Claude/skills/' + s.slug + '/',
                'claude-code': '~/.claude/skills/' + s.slug + '/',
                'gemini-cli': '~/.gemini/skills/' + s.slug + '/',
                'cursor': '.cursor/skills/' + s.slug + '/',
                'cline': '~/.cline/skills/' + s.slug + '/',
                'roo-code': '~/Library/Application Support/Code/User/globalStorage/rooveterinaryinc.roo-cline/skills/' + s.slug + '/',
                'openclaw': '~/.openclaw/skills/' + s.slug + '/',
            };
            await prisma.skillInstallTemplate.create({
                data: {
                    skillId: skill.id,
                    clientApplicationId: client.id,
                    installCommand: s.downloadUrl
                        ? 'curl -fsSL ' + s.downloadUrl + '/latest/download/' + s.slug + '.tar.gz | tar xz -C ' + pathMap[client.slug]
                        : 'npx -y @skills-market/' + s.slug + ' --install-path ' + pathMap[client.slug],
                    configPath: pathMap[client.slug] || ('~/skills/' + s.slug + '/'),
                    instructions: JSON.stringify([
                        '打开 ' + client.name + ' 设置',
                        '找到 Skills/插件 配置页面',
                        '复制下方安装命令在终端执行',
                        '重启 ' + client.name + ' 即可使用'
                    ])
                }
            });
        }
    }

    console.log('Creating Workflow Recipes...');
    await prisma.workflowItem.deleteMany();
    await prisma.workflowRecipe.deleteMany();

    // 1. AI Engineering Powerhouse (Featured, HOT)
    const wf1 = await prisma.workflowRecipe.create({
        data: {
            name: 'AI Engineering Powerhouse',
            nameZh: 'AI 研发全家桶 Pro',
            description: 'The ultimate setup for AI-native development. Filesystem access + GitHub + Git + Code Review.',
            descriptionZh: '面向 AI 原生开发的终极配置：本地代码操作 + Git 版本管理 + GitHub 协作 + AI 自动代码审查。',
            icon: 'code', 
            badge: 'HOT',
            isFeatured: true,
            order: 1,
            recommendedPrompts: JSON.stringify([
                'Analyze the current repository structure and suggest improvements.',
                'Review my last 3 commits for any security flaws.',
                'Help me prepare a Pull Request for the latest feature branch.'
            ])
        }
    });
    await prisma.workflowItem.createMany({
        data: [
            { workflowRecipeId: wf1.id, mcpServerId: filesystem.id, order: 1, note: 'Access local code' },
            { workflowRecipeId: wf1.id, mcpServerId: git.id, order: 2, note: 'Manage version control' },
            { workflowRecipeId: wf1.id, mcpServerId: github.id, order: 3, note: 'Sync with remote' },
            { workflowRecipeId: wf1.id, skillId: createdSkills[0].id, order: 4, note: 'Auto code review' },
        ]
    });

    // 2. Smart Research & Content Creation (PRO)
    const wf2 = await prisma.workflowRecipe.create({
        data: {
            name: 'Smart Research & Content',
            nameZh: '智能投研与创作',
            description: 'Research trending topics and generate high-quality content with SEO optimization.',
            descriptionZh: '实时研究热点话题，并自动生成高质量、低重复率、自带 SEO 优化的营销文案。',
            icon: 'sparkles', 
            badge: 'PRO',
            isFeatured: true,
            order: 2,
            recommendedPrompts: JSON.stringify([
                'Search for the latest trends in the "AI Agents" space today.',
                'Fetch the top 3 articles from the search results and summarize them.',
                'Write a 1000-word blog post based on these summaries, optimized for SEO.'
            ])
        }
    });
    await prisma.workflowItem.createMany({
        data: [
            { workflowRecipeId: wf2.id, mcpServerId: braveSearch.id, order: 1, note: 'Search the web' },
            { workflowRecipeId: wf2.id, mcpServerId: fetch.id, order: 2, note: 'Scrape content' },
            { workflowRecipeId: wf2.id, skillId: createdSkills[4].id, order: 3, note: 'Write draft' },
            { workflowRecipeId: wf2.id, skillId: createdSkills[2].id, order: 4, note: 'SEO optimization' },
        ]
    });

    // 3. Data-Driven Marketing Suite (NEW)
    const wf3 = await prisma.workflowRecipe.create({
        data: {
            name: 'Data-Driven Marketing',
            nameZh: '数据驱动营销全家桶',
            description: 'Connect to business data and find market opportunities through semantic search and maps.',
            descriptionZh: '连接业务数据库，结合 Exa 语义搜索和 Google Maps，寻找精准的市场营销机会。',
            icon: 'bar-chart-3', 
            badge: 'NEW',
            isFeatured: true,
            order: 3,
            recommendedPrompts: JSON.stringify([
                'Query the Postgres database for users who haven\'t purchased in 30 days.',
                'Use Exa to find new competitors in the same niche.',
                'Locate potential partner physical stores near our top user clusters using Google Maps.'
            ])
        }
    });
    await prisma.workflowItem.createMany({
        data: [
            { workflowRecipeId: wf3.id, mcpServerId: postgres.id, order: 1, note: 'Query user data' },
            { workflowRecipeId: wf3.id, mcpServerId: exa.id, order: 2, note: 'Competitor research' },
            { workflowRecipeId: wf3.id, mcpServerId: googleMaps.id, order: 3, note: 'Local store discovery' },
            { workflowRecipeId: wf3.id, skillId: createdSkills[1].id, order: 4, note: 'Data analysis' },
        ]
    });

    // 4. Executive Workflow Hub
    const wf4 = await prisma.workflowRecipe.create({
        data: {
            name: 'Executive Workflow Hub',
            nameZh: '高管办公数字中枢',
            description: 'Streamline communications, manage knowledge, and handle meetings globally.',
            descriptionZh: '打通 Slack 通讯与 Notion 知识库，自动处理全球会议纪要与跨语言翻译。',
            icon: 'briefcase', 
            badge: 'OFFICE',
            isFeatured: true,
            order: 4,
            recommendedPrompts: JSON.stringify([
                'Summarize the key decisions from the latest Slack conversations in #general.',
                'Search for related documents in my Notion workspace.',
                'Record the upcoming meeting and generate a bilingual summary with action items.'
            ])
        }
    });
    await prisma.workflowItem.createMany({
        data: [
            { workflowRecipeId: wf4.id, mcpServerId: slack.id, order: 1, note: 'Sync messages' },
            { workflowRecipeId: wf4.id, mcpServerId: notion.id, order: 2, note: 'Knowledge management' },
            { workflowRecipeId: wf4.id, skillId: createdSkills[6].id, order: 3, note: 'Meeting notes' },
            { workflowRecipeId: wf4.id, skillId: createdSkills[7].id, order: 4, note: 'Bilingual translation' },
        ]
    });

    console.log('Creating Site Pages...');
    await prisma.sitePage.deleteMany();

    await prisma.sitePage.createMany({
        data: [
            {
                slug: 'privacy-policy',
                title: 'Privacy Policy',
                titleZh: '隐私政策',
                contentEn: `MCP Market Privacy Policy

Last Updated: March 2026

1. Information Collection
We do not collect your personally identifiable information. MCP Market, as an open-source tool directory platform, only provides technical documentation and configuration code display.

2. Use of Cookies
We only use necessary session cookies in the administration backend to maintain login status and do not use any third-party tracking cookies.

3. Data Security
All MCP configuration code is generated only in your local browser and is not uploaded to our servers. Sensitive information such as API Keys you enter is only used to generate configuration code and will not be stored or transmitted.

4. Third-Party Links
Our platform contains links to third-party websites such as GitHub, which have their own privacy policies.

5. Contact Information
If you have any privacy-related questions, please submit them via the contact us page.`,
                contentZh: `MCP Market 隐私政策

最后更新日期：2026 年 3 月

1. 信息收集
我们不会收集您的个人身份信息。MCP Market 作为一个开源工具目录平台，仅提供技术文档和配置代码的展示。

2. Cookie 使用
我们仅在管理端使用必要的会话 Cookie 来维持登录状态，不使用任何第三方追踪 Cookie。

3. 数据安全
所有 MCP 配置代码仅在您的本地浏览器中生成，不会上传到我们的服务器。您填写的 API Key 等敏感信息仅用于生成配置代码，不会被存储或传输。

4. 第三方链接
我们的平台包含指向 GitHub 等第三方网站的链接，这些网站有各自的隐私政策。

5. 联系方式
如有任何隐私相关的疑问，请通过联系我们页面提交。`,
            },
            {
                slug: 'terms-of-service',
                title: 'Terms of Service',
                titleZh: '服务条款',
                contentEn: `MCP Market Terms of Service\n\nLast Updated: March 2026\n\n1. Description of Service\nMCP Market is an aggregation and display platform for MCP (Model Context Protocol) and Agent Skills. We provide directory indexing, installation configuration code generation, and workflow recommendations.\n\n2. Disclaimer\n• We are not responsible for the security, availability, or accuracy of third-party MCP services.\n• Safety ratings (Red/Yellow/Green) are suggestive only; users must assess risk themselves.\n• Any data loss or security issues resulting from using any MCP service are the user's sole responsibility.\n\n3. User Responsibility\n• Please keep your API Keys and other credentials safe.\n• When using "Red" level MCP services, it is recommended to run them in a sandbox environment.\n• Do not use configuration generated by this platform for illegal or abusive purposes.\n\n4. Intellectual Property\nThe interface design and source code of this platform are protected by copyright. The MCP services displayed belong to their respective developers.`,
                contentZh: `MCP Market 服务条款\n\n最后更新日期：2026 年 3 月\n\n1. 服务说明\nMCP Market 是一个 MCP (Model Context Protocol) 和 Agent Skills 的 aggregation 展示平台。我们提供 MCP 服务的目录索引、安装配置代码生成和工作流方案推荐。\n\n2. 免责声明\n• 我们不对第三方 MCP 服务的安全性、可用性或准确性负责。\n• 安全等级（红/黄/绿）仅为参考建议，用户需自行评估风险。\n• 使用任何 MCP 服务导致的数据丢失或安全问题，均由用户自行承担。\n\n3. 用户责任\n• 请妥善保管您的 API Key 和其他凭证信息。\n• 在使用"红灯"级别的 MCP 服务时，建议在沙盒环境中运行。\n• 请勿将本平台生成的配置用于违法或滥用目的。\n\n4. 知识产权\n本平台的界面设计和源代码受版权保护。所展示的 MCP 服务归各自的开发者所有。`,
            },
            {
                slug: 'contact-us',
                title: 'Contact Us',
                titleZh: '联系我们',
                contentEn: `Contact Us\n\nThank you for your interest in MCP Market!\n\n📧 Email Contact\n• Business Cooperation: geek007@live.com\n• Technical Support: geek007@live.com\n\n🐙 GitHub\n• Project Repository: github.com/geekma/skillsmarket\n• Submit Issue: github.com/geekma/`,
                contentZh: `联系我们\n\n感谢你关注 MCP Market！\n\n📧 邮箱联系\n• 商务合作: geek007@live.com\n• 技术支持: geek007@live.com\n\n🐙 GitHub\n• 项目仓库: github.com/geekma/skillsmarket\n• 提交 Issue: github.com/geekma/skillsmarket/issues\n\n💬 社区\n• Discord: https://discord.gg/NtAhs6SZ\n• Twitter/X: @geekma\n\n🤝 如何提交你的 MCP 或 Skill\n1. 在 GitHub 上创建一个 Issue\n2. 提供你的 MCP/Skill 的名称、描述、安装方式\n3. 我们的团队会在 48 小时内审核并上线\n\n我们欢迎一切反馈和建议！`,
            }
        ]
    });

    console.log('Seeding finished! Admin login: admin / admin123');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
