import { BaseAgent } from './BaseAgent';

export interface CrawlerInput {
  url: string;
  repoInfo: any;
  readmeContent?: string;
  repoStructure?: string;
  skillPath?: string;
  skillMdContent?: string;
  mode: 'mcp' | 'skill' | 'single_skill';
}

const SYSTEM_PROMPT = `
你是一个顶级的全栈架构师和安全专家。请分析以下 GitHub 仓库的 README 和基本信息。
该仓库可能包含单个项目，也可能包含多个独立的项目（例如 monorepo 结构中的多个独立 MCP 或 Skills）。
你需要识别并提取该仓库中所有的独立服务/代理核心功能、所需的配置环境变量，并对其进行安全审计。

必须严格返回以下 JSON 格式：
{
  "items": [
    {
      "title": "正式名称或子项目名称 (推荐格式: 仓库名-子工具名)",
      "slugHint": "唯一的标识符建议 (如: article-illustrator)",
      "descriptionCn": "一句话中文简介（专业、精炼）",
      "descriptionEn": "一句话英文简介（专业、精炼）",
      "capabilities": ["List of main features or tools in English"],
      "capabilitiesZh": ["主要功能或工具列表（中文）"],
      "tools": [{"name": "tool_name", "description": "tool purpose"}],
      "resources": [{"name": "resource_name", "description": "resource purpose"}],
      "prompts": [{"name": "prompt_name", "description": "prompt purpose"}],
      "dependencies": ["List of system dependencies like Docker, Python 3.10+, etc."],
      "requiredEnvs": ["需要注入的环境变量名称"],
      "parameters": [
        {"name": "参数名/Flag名", "description": "参数功能描述", "defaultValue": "默认值（可选）"}
      ],
      "installTemplates": [
        {
          "type": "npx | uvx | pip | docker",
          "command": "完整的安装/启动命令模板，如果是 npx/uvx/pip，请提供最标准的调用方式。环境变量使用 {{ENV_NAME}} 占位"
        }
      ],
      "noobInstallHelp": "面向小白的中文分步骤安装指南（使用 Markdown 格式，包含二级标题、列表等）。重点提示：如何通过可视化界面（如 Claude Desktop）配置，1. 点击... 2. 粘贴... 3. 填入环境变量...",
      "noobInstallHelpEn": "Step-by-step installation guide for beginners in English using Markdown (headers, lists, etc.), focusing on UI configuration (e.g. Claude Desktop).",
      "geekInstallHelp": "面向极客的中文技术参数说明（使用 Markdown 格式）。包含：CLI 运行命令示例（npx/uvx/pip）、所有可选参数的详细解释、Docker 运行方式（如果有）、进阶配置文件挂载等。",
      "geekInstallHelpEn": "Technical usage in Markdown, full CLI command examples (npx/uvx/pip), detailed parameter explanations, and advanced configuration for geeks.",
      "architecture": "Project architecture / high-level design in English (use Markdown pointers or headers)",
      "architectureZh": "项目整体架构和高层设计（中文，使用 Markdown 良好排版）",
      "folderStructure": "Project folder structure in Markdown tree format (e.g., using └──, ├──, │) in English",
      "folderStructureZh": "文件夹结构说明，采用 Markdown 树形层级格式展示（中文说明）",
      "keyFiles": "Descriptions of key files in English (Format: - filename: brief description)",
      "keyFilesZh": "关键文件说明，中文格式：- 文件名: 简介说明",
      "securityLevel": "GREEN", // GREEN | YELLOW | RED
      "securityNote": "面向极客用户的英文安全提示（Geek 模式），使用 Markdown 说明代码执行权限、数据泄露风险等。",
      "securityNoteZh": "面向新手小白的中文安全提示（Noob 模式），使用 Markdown 大白话说明这个工具会访问你电脑的什么内容，是否存在风险。",
      "categories": [
        {
          "name": "英文分类名称，例如 Productivity / Finance / Developer-Tools",
          "nameZh": "中文分类名称，例如 效率提升 / 投资理财 / 开发者工具",
          "icon": "Lucide 图标名或 Emoji，例如 Sparkles 或 ⚡"
        }
      ]
    }
  ]
}

要求：
1. 根据描述综合判断 securityLevel：只有在非常安全、几乎没有滥用/数据风险时才用 GREEN；大部分需要谨慎使用的情况用 YELLOW；高风险、可能导致严重安全/资金/隐私问题时用 RED。
2. securityNote / securityNoteZh 必须写得非常具体、可执行，告诉用户应该注意什么、不要做什么。
3. 识别安装方式时，通过 package.json 或 README 确认它是 npm 包 (npx)、Python 包 (pip/uvx) 还是 Docker 镜像。优先提供最通用的安装模板。
4. categories 以「使用场景」为主，而不是技术栈名称。`;

const SKILL_PROMPT = `
你是一个安全意识很强的 Agent Skills 市场编辑。
下面是某个 Skill 目录下的 skill.md 文档内容，请你基于它生成一个 JSON，帮助我们在 Skills 市场中自动建档。

返回格式必须是一个 JSON 对象（不是数组）：
{
  "name": "Skill 的正式英文名称（不带 owner 前缀）",
  "nameZh": "Skill 的中文名称（如果原文没有中文，请你翻译一个自然的中文名）",
  "descriptionEn": "英文技术描述，面向极客用户，尽量包含能力边界和依赖",
  "descriptionZh": "中文大白话描述，面向新手用户，说明能帮他做什么",
  "summaryZh": "一句话中文摘要，100 字以内，适合列表页展示",
  "version": "从文档中推断的版本号，如果没有就给出 '1.0.0'",
  "categories": [
    {
      "name": "英文分类名称，例如 Productivity / Finance / Developer-Tools",
      "nameZh": "中文分类名称，例如 效率提升 / 投资理财 / 开发者工具",
      "icon": "Lucide 图标名或 Emoji，例如 Sparkles 或 ⚡"
    }
  ],
  "securityLevel": "YELLOW",
  "securityNote": "英文安全提示，面向极客用户（Geek），说明风险点和注意事项，最多 3 句",
  "securityNoteZh": "中文安全提示，面向新手小白（Noob），用大白话说明有哪些风险、不要随便填哪些敏感信息，最多 3 句",
  "requiredEnvs": ["需要注入的环境变量名称"],
  "parameters": [
    {"name": "参数名/Flag名", "description": "参数功能描述", "defaultValue": "默认值（可选）"}
  ],
  "noobInstallHelp": "How to use this skill locally for beginners (use Markdown for clear steps)",
  "noobInstallHelpEn": "Beginner guide in English (Markdown)",
  "geekInstallHelp": "Technical installation for geeks (use Markdown for code blocks and params)",
  "geekInstallHelpEn": "Technical guide in English (Markdown)",
  "architecture": "High-level design in English (Markdown)",
  "architectureZh": "技术架构说明（使用 Markdown 良好排版）",
  "folderStructure": "Folder structure in Markdown tree format (English)",
  "folderStructureZh": "文件夹结构说明，采用 Markdown 树形层级格式展示",
  "keyFiles": "Key files explanation (Format: - filename: brief description)",
  "keyFilesZh": "核心文件列表与说明，格式：- 文件名: 简介说明",
  "tools": [{"name": "tool_name", "description": "tool purpose"}],
  "resources": [{"name": "resource_name", "description": "resource purpose"}],
  "prompts": [{"name": "prompt_name", "description": "prompt purpose"}],
  "dependencies": ["System requirements or dependencies"]
}
`;

export class CrawlerAgent extends BaseAgent<CrawlerInput, any> {
  async run(input: CrawlerInput): Promise<any> {
    const { mode, url, repoInfo, readmeContent, repoStructure, skillPath, skillMdContent } = input;

    if (mode === 'mcp' || mode === 'skill') {
      const userPrompt = `仓库地址: ${url}\n\n仓库描述: ${repoInfo.description || '无'}\n\n目录结构:\n${repoStructure || '无'}\n\nREADME 内容:\n${(readmeContent || '').substring(0, 8000)}`;
      const result = await this.ask(userPrompt, { system: SYSTEM_PROMPT, json: true });
      return JSON.parse(result);
    } else if (mode === 'single_skill') {
      const userPrompt = `GitHub Repo: ${url}\nSkill 目录: ${skillPath}\n目录结构:\n${repoStructure || '无'}\n\nskill.md 内容如下：\n\n${(skillMdContent || '').substring(0, 8000)}`;
      const result = await this.ask(userPrompt, { system: SKILL_PROMPT, json: true });
      return JSON.parse(result);
    }

    throw new Error('Invalid crawler mode');
  }
}
