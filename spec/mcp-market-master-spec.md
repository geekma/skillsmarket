MCP & Agent Skills Marketplace - 终极全栈架构与需求文档 (Master PRD)
1. 项目愿景与定位 (Vision & Positioning)
构建一个面向全球 AI 开发者与极客用户的世界级 MCP (Model Context Protocol) 与 Agent Skills 聚合市场。
核心目标： 超越现有的静态目录站，提供基于 AI 自动清洗的数据、极其安全的权限透视、多端一键智能复制，以及面向实际业务场景的 SOP (标准操作程序) 组合。打造一个不仅给人看，也对 AI Agent 友好的“机器可读”超级枢纽。

2. 降维打击的核心竞争力 (Killer Features)
2.1 全能智能复制面板 (Smart Install Matrix)
痛点： 不同的 AI 助手 (Claude Desktop, Cursor, Gemini, Cline) 和不同的操作系统 (Win/Mac/Linux) 安装 MCP 的命令和配置格式完全不同。

解决方案： 详情页右侧悬浮固定 (Sticky) 的控制台面板。用户通过 Toggle 切换 [目标 Agent] + [目标 OS]，输入必要的环境变量（如 API Key），前端动态实时渲染对应的原生 CLI 命令或 JSON 配置块，支持一键复制。

2.2 X光级全息权限透视 (Security X-Ray)
痛点： 运行未知的 MCP 相当于给 AI 开放本地电脑权限，存在极大的安全合规隐患。

解决方案： 通过后端 AI 爬虫扫描源码，自动生成权限清单，并打上醒目的红绿灯标签：

🟢 Green: 纯外部 API 读取（如查天气、看新闻）。

🟡 Yellow: 受限的本地读写（如特定文件夹读取）。

🔴 Red: 危险提权（包含系统命令行执行、全盘读写权限）。

2.3 SOP 工作流与环境配方 (Workflow Recipes)
痛点： 单个 MCP 只是接口，用户需要的是能直接干活的业务方案。

解决方案： 提供“环境一键打包”功能，内置高价值行业标杆方案：

IT 研发项目管理 SOP: 一键复制组合 GitHub MCP + Jira MCP + Slack MCP，配置为自动化 Vendor 与 Workflow 管理环境。

医疗辅助决策 (CDSS) 环境: 一键复制组合 PubMed 文献 MCP + Postgres 本地脱敏病历 MCP + 医学推理 Skill。

金融资产量化分析方案: 一键复制组合 Yahoo Finance MCP + 本地 CSV 数据处理 MCP + 宏观经济研究 Prompt。

2.4 真实热度遥测与创作者生态 (Telemetry & Creator Ecosystem)
摒弃容易被刷的 GitHub Star 排名，通过前端埋点记录“一键复制”行为，建立防抖的真实 Trending (24h) 和 Most Installed 权威榜单。

提供“认领 MCP (Claim)”功能，支持开发者接入 GitHub 登录认证蓝V，并透传其 GitHub Sponsors/Buy Me a Coffee 链接，平台零抽成，建立创作者口碑。

3. 云原生系统架构与技术栈 (Cloud-Native Architecture)
前端渲染层 (Frontend): Next.js (App Router), React, Tailwind CSS, Shadcn UI, Zustand. 部署于 Vercel，利用 Edge Network 实现极致响应。

数据库层 (Database): Prisma ORM + Neon.tech / Supabase (Serverless PostgreSQL，支持极速冷启动和向量扩展)。使用 Upstash (Serverless Redis) 处理遥测队列和高频缓存。

后台任务调度 (Job Queue): 放弃容易在 Serverless 环境超时的原生 Node cron，采用 Trigger.dev 或 Inngest 处理复杂的 AI 爬虫清洗逻辑。

SEO & AI 增长引擎 (Growth):

详情页自动注入 SoftwareApplication JSON-LD 结构化数据，霸屏 Google 搜索卡片。

暴露 /.well-known/llms.txt 和 API，允许其他外部 AI Agent 直接以纯文本格式读取市场目录。

4. 前端交互与 UI 蓝图 (UI/UX Blueprint)
主题风格: 极客黑客风 (Dark Mode Default)，大量运用毛玻璃 (Backdrop-blur)、渐变边框和终端等宽字体 (Monospace)。响应式适配 PC 与平板。

核心页面 - 首页 (Discovery):

大号 Omnibar 搜索框，支持 Cmd/Ctrl + K。

左侧筛选器（安全评级、OS 支持），右侧瀑布流卡片。

核心页面 - 详情页 (Detail):

左侧内容区： AI 提取的中文/英文简介、Capabilities (能力清单标签云)、安全透视雷达图、原仓库 README 渲染。

右侧悬浮区 (SmartClipboard 组件)：

按钮组 1：[Claude] [Cursor] [Gemini] [CLI]

按钮组 2：[macOS] [Windows] [Linux]

动态表单：环境变量注入框。

代码黑板：带语法高亮的最终输出，右上角醒目的 "Copy" 按钮（绑定遥测 API）。

5. 后端爬虫引擎与 AI 清洗管道 (AI ETL Pipeline)
爬虫不只是搬运，而是智能化提炼，分为四个阶段：

发现 (Discovery): Trigger.dev 定时轮询 GitHub 带有 topic:mcp-server 等标签的高星/活跃仓库。

提取 (Extraction): 抓取 README.md 和依赖文件 (package.json/pyproject.toml)。

转化 (LLM Transformation): 调用 Gemini 1.5 Flash 或 GPT-4o-mini 等大模型。System Prompt 强制输出 JSON：

提炼中英双语一句话简介。

提取提供的工具集 (Tools) 列表。

提取必须的环境变量。

进行静态代码/说明分析，判定安全等级 (Green/Yellow/Red)。

加载与审批 (Load & Moderation): 写入数据库 CrawlerJob 待审批表。管理员在后台 Dashboard 一键 Approve 后发布上线。

6. 核心数据库模型 (Prisma Schema)
代码段
// schema.prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

/// MCP 核心资产表
model McpItem {
  id              String   @id @default(uuid())
  slug            String   @unique // SEO 友好的 URL
  name            String   @unique
  title           String
  descriptionCn   String?
  descriptionEn   String?
  repoUrl         String   @unique
  author          String
  creatorId       String?  // 认领后的开发者ID
  stars           Int      @default(0)
  installCount    Int      @default(0) // 基于用户真实 Copy 事件的热度遥测
  securityLevel   SecurityLevel @default(UNKNOWN)
  isApproved      Boolean  @default(false)
  
  categoryId      String?
  category        Category? @relation(fields: [categoryId], references: [id])
  
  tools           McpTool[]
  sops            SopRecipeItem[] // 关联的 SOP 工作流
  
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
}

enum SecurityLevel { GREEN, YELLOW, RED, UNKNOWN }

/// MCP 工具清单 (AI 提取)
model McpTool {
  id          String   @id @default(uuid())
  mcpId       String
  mcp         McpItem  @relation(fields: [mcpId], references: [id], onDelete: Cascade)
  toolName    String
  description String   @db.Text
}

/// SOP 方案组合表 (核心差异化)
model SopRecipe {
  id          String   @id @default(uuid())
  title       String   // 例如: "医疗 CDSS 辅助决策环境", "IT 项目管理全家桶"
  description String   @db.Text
  items       SopRecipeItem[]
}

model SopRecipeItem {
  id          String    @id @default(uuid())
  sopId       String
  sop         SopRecipe @relation(fields: [sopId], references: [id])
  mcpId       String
  mcp         McpItem   @relation(fields: [mcpId], references: [id])
}

/// 爬虫日志与待审批队列
model CrawlerJob {
  id            String   @id @default(uuid())
  repoUrl       String
  status        JobStatus @default(PENDING)
  extractedData Json?
  createdAt     DateTime @default(now())
}

enum JobStatus { PENDING, APPROVED, FAILED }

7. 给 AI 助手的终极系统执行指令 (System Prompt for AI Coding Agent)
当使用 Cursor, Claude Code 或 Windsurf 时，请附带以下指令运行：

"你现在是一位负责构建千万级并发的顶级 Web 架构师。请仔细阅读上方完整的《MCP & Agent Skills Marketplace - Master PRD》。

你的执行任务与架构纪律：

初始化项目: 使用 npx create-next-app@latest 初始化 Next.js (App Router, Tailwind, TypeScript)。

数据库构建: 安装 Prisma，将上方的 Schema 写入 schema.prisma，并准备好与 Serverless Postgres (Neon/Supabase) 连接的配置文件。

核心组件优先开发: 优先为详情页实现 SmartClipboard.tsx。该组件必须包含 Agent/OS 切换逻辑、环境变量动态注入表单，并实现复制按钮的打点防抖遥测逻辑。

后台爬虫逻辑: 创建一个独立的服务模块或预留 Trigger.dev 接口，使用 LLM API 实现包含安全透视分析的提取逻辑。

SEO 规范: 必须在 app/layout.tsx 和详情页 page.tsx 中配置标准的 metadata 和 JSON-LD SoftwareApplication 结构化数据。

请首先输出项目根目录的结构树，然后按步骤开始生成代码。遇到不确定的包管理或架构选择时，请向我提问确认。"