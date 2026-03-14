# MCP & Skills 市场 - 后端爬虫引擎与数据架构设计文档

## 1. 核心架构逻辑 (Crawler & ETL Pipeline)

我们的目标不是做一个简单的镜像站，而是一个具备“自动清洗、智能提权分析、开箱即用”的高级枢纽。爬虫引擎分为四个关键生命周期：

1. **发现阶段 (Discovery):** * 使用定时任务 (Cron) 每天/每小时拉取 GitHub REST API，搜索带有 `mcp-server` 或相关标签的活跃仓库。
   * 比对数据库中现有的 `commit_sha`，仅对有更新或新发现的仓库进行抓取，节省服务器与 Token 资源。
2. **提取阶段 (Extraction):**
   * 获取核心文件：`README.md` (说明文档), `package.json`/`pyproject.toml` (依赖分析), `src/index.ts` (可选，用于提取 Tools 签名)。
3. **LLM 转化阶段 (Transformation - AI 赋能):**
   * 将提取的非结构化代码和文档组装成 Prompt，调用 LLM (如 Gemini 1.5 Pro / Claude 3.5 Sonnet)。
   * LLM 负责将杂乱的 README 转化为结构化的 JSON：包括多语言简介、所需环境变量、各操作系统的原生启动命令，以及**安全性评估 (红黄绿灯)**。
4. **加载与审批阶段 (Load & Moderation):**
   * 清洗后的数据写入 `CrawlerJob` 临时表，状态为 `PENDING`。
   * 管理员在后台 Dashboard 确认无恶意代码（特别是针对提权的高危 MCP）后，点击 Approve，数据正式写入主业务表并更新搜索引擎索引。

---

## 2. 数据库设计 (Database Schema - Prisma & PostgreSQL)

使用 Prisma Schema 语言定义，方便直接生成强类型的数据库客户端，并完美契合 Next.js/NestJS 栈。

```prisma
// schema.prisma

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

/// 核心 MCP & Skill 资产表
model McpItem {
  id              String   @id @default(uuid())
  name            String   @unique // 例如: 'cdss-medical-analyzer', 'github-mcp-server'
  title           String   // 显示名称
  descriptionCn   String?  // LLM 提取的中文简介
  descriptionEn   String?  // LLM 提取的英文简介
  repoUrl         String   @unique
  author          String
  stars           Int      @default(0)
  lastCommitSha   String?  // 用于判断是否需要增量更新
  securityLevel   SecurityLevel @default(UNKNOWN) // 权限透视
  isApproved      Boolean  @default(false)
  
  categoryId      String?
  category        Category? @relation(fields: [categoryId], references: [id])
  
  tools           McpTool[]
  commands        InstallCommand[]
  
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
}

enum SecurityLevel {
  GREEN   // 纯只读 API (如天气、合规新闻)
  YELLOW  // 受限的本地读写 (如只读特定配置)
  RED     // 危险：涉及系统命令执行或敏感提权
  UNKNOWN // 未评估
}

/// MCP 提供的具体工具清单 (用于前端思维导图和 SOP 组合展示)
model McpTool {
  id          String   @id @default(uuid())
  mcpId       String
  mcp         McpItem  @relation(fields: [mcpId], references: [id], onDelete: Cascade)
  toolName    String   // 例如: 'fetch_patient_data', 'analyze_asset_portfolio'
  description String   @db.Text
}

/// 多维智能复制面板的命令数据
model InstallCommand {
  id              String   @id @default(uuid())
  mcpId           String
  mcp             McpItem  @relation(fields: [mcpId], references: [id], onDelete: Cascade)
  targetAgent     AgentType
  targetOs        OsType
  commandTemplate String   @db.Text // 例如: "npx -y @modelcontextprotocol/server-postgres {{DATABASE_URL}}"
  requiredEnvs    Json     // 例如: ["DATABASE_URL", "API_KEY"]
}

enum AgentType {
  CLAUDE_DESKTOP
  CURSOR
  CLI
  GEMINI
}

enum OsType {
  MACOS
  WINDOWS
  LINUX
}

/// 分类表 (支持层级)
model Category {
  id        String    @id @default(uuid())
  name      String    // 例如: 'IT项目管理', '金融量化', '医疗健康'
  slug      String    @unique
  parentId  String?
  parent    Category? @relation("CategoryHierarchy", fields: [parentId], references: [id])
  children  Category[] @relation("CategoryHierarchy")
  items     McpItem[]
}

/// 爬虫日志与临时审批表
model CrawlerJob {
  id          String   @id @default(uuid())
  repoUrl     String
  status      JobStatus @default(PENDING)
  extractedData Json?   // 存放 LLM 返回的原始 JSON，等待管理员 Approve
  errorLogs   String?  @db.Text
  createdAt   DateTime @default(now())
}

enum JobStatus {
  PENDING
  APPROVED
  FAILED
}