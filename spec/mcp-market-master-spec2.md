MCP & Agent Skills Marketplace - 终极全栈架构与需求文档 (Master PRD)
1. 项目愿景与定位 (Vision & Positioning)
构建一个面向全球 AI 时代的全民级 MCP (Model Context Protocol) 与 Agent Skills 聚合市场。
核心目标： 打破极客与普通大众之间的技术壁垒。通过自然语言意图检索、动态可配置的智能安装面板、极简的 SOP 工作流组合，让开发者能够一键获取跨平台代码，同时让完全没有 IT 背景的普通用户也能在 3 分钟内看懂并为他们的 AI (如 Claude, Gemini, OpenClaw 等) 配置强大的本地或网络能力。

2. 降维打击的核心竞争力 (Killer Features)
2.1 动态全能复制面板 (Dynamic SmartClipboard)
痛点： AI 市场迭代极快，今天流行 Cursor，明天可能爆火 OpenClaw 或 Windsurf。写死配置会让平台迅速过时；且普通用户看不懂复杂的 JSON 或 CLI 命令。

解决方案： * 后台动态配置： 管理端 (Admin) 支持随时新增目标 Agent 平台（如录入名称“OpenClaw”、Logo 和其专属的安装模板代码）。前端面板会自动读取并渲染出新的选项。

极客/小白双模式切换 (Geek / Noob Toggle)： * 极客模式： 输出带环境变量注入的 npx/uvx 原生代码或 JSON 配置树。

小白模式： 输出“保姆级图文引导”。例如，用户选中 Claude Desktop，面板不仅给出配置代码，还会用大白话和动图提示：“1. 打开电脑顶部的 Claude 菜单 -> 2. 点击 Settings -> 3. 点击 Developer -> 4. 把下面这段话粘贴进去”。

2.2 意图驱动的场景化导航 (Intent-Based Discovery)
痛点： 普通用户不知道什么是 “Postgres MCP” 或 “Puppeteer Skill”，他们只有具体的诉求。

解决方案： * AI 意图搜索 (Omnibar)： 用户可以直接输入大白话，例如“我想让 AI 帮我分析本地的 Excel 表格”、“我想让 AI 帮我发邮件”。后端通过向量检索 (Vector Search) 自动匹配最适合的本地文件处理 MCP 和自动化 Skill。

场景化分类标签： 弱化“数据库”、“开发工具”等硬核分类，增加“日常办公”、“投资理财”、“健康医疗”、“自媒体运营”等生活化/业务化场景标签。

2.3 SOP 工作流与场景配方 (Workflow Recipes)
痛点： 单个 MCP 只提供接口，用户需要的是能直接落地的业务解决方案。

解决方案： 提供“环境一键打包”功能，内置高价值、开箱即用的行业标杆方案：

IT 研发与项目管理全家桶: 一键组合配置 GitHub MCP + Jira MCP + Slack MCP，外加 Vendor 管理的标准操作流程 (SOP) Prompt，瞬间搭建自动化研发工作流。

医学前沿分析与 CDSS 辅助环境: 一键组合 PubMed 文献检索 MCP + 本地脱敏病历库 MCP (Postgres) + 儿科临床决策推理 Skill，为医疗科研和诊断辅助提供合规的本地沙箱。

宏观资产量化与投资策略分析: 一键组合 Yahoo Finance 实时数据 MCP + 本地宏观经济研报读取 MCP + 资产保值策略 Prompt，打造私人金融量化分析师。

2.4 X光级全息权限透视 (Security X-Ray)
痛点： 给 AI 开放本地电脑权限会引起隐私恐慌，尤其对于非技术用户。

解决方案： 通过后端 AI 爬虫扫描源码，自动生成一张通俗易懂的“安全体检单”，并打上红绿灯：

🟢 绿灯 (安全): 仅读取外部公共网络数据（如查天气、看股票）。

🟡 黄灯 (注意): 需要读取你指定的本地文件夹（如你的项目代码或文档）。

🔴 红灯 (高危): 允许 AI 在你的电脑上执行任意系统命令（仅建议极客或在沙盒中使用）。

3. 云原生系统架构与技术栈 (Cloud-Native Architecture)
前端渲染层: Next.js (App Router), React, Tailwind CSS, Zustand。部署于 Vercel，利用 CDN 边缘计算实现极速响应。

数据库层 (核心扩展): Prisma ORM + Neon.tech (Serverless PostgreSQL)，开启 pgvector 扩展以支持自然语言意图搜索。

后台任务调度: 采用 Trigger.dev 处理高并发的 AI 爬虫清洗逻辑，确保长耗时任务不超时。

SEO & 增长引擎:

详情页自动注入 JSON-LD (SoftwareApplication / HowTo)，让普通人在 Google 搜索问题时直接看到你站点的教程卡片。

提供 /.well-known/llms.txt 接口，允许其他 AI Agent 直接抓取你的市场目录。

4. 核心数据库模型 (Prisma Schema)
注：移除了写死的枚举类型，改为可动态扩展的配置表，完美支持无缝接入 OpenClaw 等新工具。

5. 后端 AI 爬虫引擎管道 (AI ETL Pipeline)
爬虫逻辑不仅提取数据，还承担“极客语转换为大白话”的翻译工作：

发现 (Discovery): 定时轮询 GitHub 等源，发现高星活跃的 MCP。

提取 (Extraction): 抓取 README.md 与配置源码。

转化 (LLM Transformation): * 指令翻译： 强制大模型提取双语介绍。不仅要总结技术能力（如 "Postgres Read/Write"），还要生成面向小白的业务描述（如 "让你的 AI 能够连接并阅读你的工作数据库"）。

安全扫描： 根据源码调用的系统 API 判断风险等级（红/黄/绿）。

表单提取： 智能识别该 MCP 需要哪些 requiredEnvs（如 API Key），并自动生成给用户看的人话解释。

加载 (Load): 进入管理端待审批队列。管理员可一键批准上线。

6. 给 AI 助手的终极系统执行指令 (System Prompt for AI Coding Agent)
当使用 Cursor, Claude Code 或 Windsurf 启动项目时，请直接发送以下指令：

"你现在是一位负责构建千万级并发的顶级 Web 架构师，同时也深谙消费级互联网产品体验（B2C）。请仔细阅读上方完整的《MCP & Agent Skills Marketplace - Master PRD》。

你的执行任务与架构纪律：

初始化架构: 使用 npx create-next-app@latest 初始化 Next.js 项目，并安装 Tailwind CSS, Zustand, Prisma, lucide-react。

数据库重构: 将上方支持动态 Client 扩展的最新 Schema 写入 schema.prisma。确保你可以通过往 ClientApplication 表里插入数据来动态支持类似 OpenClaw 或 Cursor 的安装面板，严禁在前端写死客户端枚举。

核心交互开发: 优先实现 SmartClipboard.tsx。它必须包含 [小白模式] 和 [极客模式] 的 UI 切换。表单区域必须根据数据库中的 requiredEnvs 动态生成输入框，并在代码黑板区实时组合输出。

意图搜索框: 设计首页的搜索组件，UI 要类似 Google 搜索般简洁，提示语设为：“用大白话说出你想让 AI 帮你做什么...”。

SEO 规范: 在 app/layout.tsx 做好元数据埋点和 JSON-LD 结构化数据注入。

请首先输出项目根目录的结构树，然后按步骤开始创建数据库连接和基础 UI 组件框架。"