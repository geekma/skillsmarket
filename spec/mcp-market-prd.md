# MCP & Agent Skills Marketplace - 全栈架构与需求文档 (PRD)

## 1. 项目愿景 (Vision)
打造一个全球 Top 级的、为 AI Agent (Claude Desktop, Cursor, Gemini 等) 提供 Model Context Protocol (MCP) 和 Skills 的极客聚合市场。提供超越同类的“多端智能安装”、真实的“安全越权透视”以及开箱即用的“SOP 工作流组合”。

## 2. 核心差异化功能 (Key Features)
1.  **全能复制面板 (Smart Install Matrix):** 动态生成不同 OS (Mac/Win/Linux) 和不同 Agent (Claude/Cursor/CLI) 的安装脚本或 JSON 配置，并支持注入环境变量。
2.  **X光级权限透视 (Security X-Ray):** 明确标识每个 MCP 的危险等级（如：纯 API 读取为绿灯；涉及本地读写为黄灯；涉及系统命令执行为红灯）。
3.  **SOP 工作流组合 (Workflow Recipes):** 支持一键复制多 MCP 组合环境。内置典型行业标杆方案：
    * **IT 项目管理 SOP:** 聚合 GitHub + Jira + Slack MCP，优化跨平台 Vendor 与 Workflow 管理。
    * **医疗 CDSS 辅助环境:** 聚合 PubMed + 本地 Postgres 脱敏病历库 MCP，用于儿科临床决策支持系统研发。
    * **金融资产分析方案:** 聚合 Yahoo Finance + 本地数据处理 MCP，应对地缘政治对金融市场影响的宏观量化分析。

## 3. 技术栈 (Tech Stack)
* **前端:** Next.js (App Router), React, Tailwind CSS, Shadcn UI, Zustand, Lucide Icons.
* **后端 & 爬虫:** Node.js (NestJS) 或 Python (FastAPI), Playwright (动态抓取), LLM API (数据结构化清洗).
* **数据库:** PostgreSQL (业务数据 & 向量搜索), Redis (高频缓存).

## 4. 数据库核心模型 (Data Schema)
* `mcp_item`: id, name, slug, description, author, github_url, security_level(enum), install_count.
* `mcp_tools`: id, mcp_id, tool_name, tool_description (用于展示思维导图/清单).
* `install_templates`: id, mcp_id, target_agent(enum), target_os(enum), template_string, required_env_vars(jsonb).

## 5. 响应式布局要求 (UI/UX)
* 采用深色极客主题 (Dark Mode Default)。
* PC 端：左侧筛选侧边栏，右侧瀑布流卡片。
* 平板/移动端：侧边栏自动收纳为顶部 Filter 抽屉，卡片自适应单列或双列 Grid。