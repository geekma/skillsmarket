<div align="center">
  

  <h1>天马 (Tianma)</h1>

  <p><b>私有化部署（MCP、Skills）的 AI Agent 市场</b></p>

  <!-- <p>
    <a href="https://github.com/geekma/skillsmarket/stargazers"><img src="https://img.shields.io/github/stars/geekma/skillsmarket?style=flat-square" alt="stars" /></a>
    <a href="https://github.com/geekma/skillsmarket/network/members"><img src="https://img.shields.io/github/forks/geekma/skillsmarket?style=flat-square" alt="forks" /></a>
    <a href="https://github.com/geekma/skillsmarket/releases/latest"><img src="https://img.shields.io/github/v/release/geekma/skillsmarket?style=flat-square" alt="release" /></a>
    <a href="https://github.com/geekma/skillsmarket/blob/main/LICENSE"><img src="https://img.shields.io/github/license/geekma/skillsmarket?style=flat-square" alt="license" /></a>
  </p> -->
<p>
    <a href="./README.md"><b>English</b></a> | <a href="./README_ZH.md"><b>简体中文</b></a>
  </p>

  <p>
    <a href="https://github.com/geekma/skillsmarket"><b>项目主页</b></a> ·
    <a href="https://github.com/geekma/skillsmarket/blob/main/CHANGELOG.md"><b>更新日志</b></a> ·
    <a href="https://github.com/geekma/skillsmarket/issues/new"><b>报告问题</b></a> ·
    <a href="https://github.com/geekma/skillsmarket/issues/new"><b>提交需求</b></a>
  </p>

</div>

---

## 📖 简介

在 AI Agent 深度介入企业核心业务的今天，如何安全地管理与分发 AI “超能力”？**天马 (Tianma)** 是专为企业私有化部署打造的 Model Context Protocol (MCP) 服务器、AI 技能 (Skills) 与组合工作流 (Workflow) 市场。

我们通过 **AI Agent 多机协作 (Multi-Agent Orchestration)** 模式，在内网环境下构建一个既能爆发生产力、又能确保合规安全的 AI 资产治理中心。天马不仅是工具的集散地，更是企业 AI 生态的“总调度室”，让每一位员工都能在安全的框架内，瞬时释放 AI 的无限潜能。

---

## 🔗 目录

- [✨ 项目亮点](#-项目亮点)
- [🤖 AI Agent 驱动的全生命周期管理](#-ai-agent-驱动的全生命周期管理)
- [🛡️ 企业级核心价值](#-企业级核心价值)
- [📦 快速开始](#-快速开始)
- [⌨️ 本地开发](#-本地开发)
- [📄 开源协议](#-开源协议)
- [🖼️ 界面展示](#-界面展示)

---

## 🖼️ 界面展示

<div align="center">
  <h3>🏠 首页展示</h3>
  <img src="./intro_img/首页.png" width="800" alt="首页" />

  <br/><br/>

  <h3>📄 资源详情页</h3>
  <img src="./intro_img/详细页.png" width="800" alt="详情页" />

  <br/><br/>

  <h3>🧩 组合工作流编排</h3>
  <img src="./intro_img/工作流.png" width="800" alt="工作流" />

  <br/><br/>

  <h3>🏗️ AI 爬虫 Agent</h3>
  <img src="./intro_img/AI爬虫.png" width="800" alt="AI 爬虫" />

  <br/><br/>

  <h3>🔐 管理后台：技能管理</h3>
  <img src="./intro_img/skills管理界面.png" width="800" alt="技能管理" />

  <br/><br/>

  <h3>⚙️ 管理后台：站点配置</h3>
  <img src="./intro_img/站点设置.png" width="800" alt="站点设置" />

  <br/><br/>

  <h3>🔌 多客户端配置导出</h3>
  <img src="./intro_img/客户端.png" width="800" alt="客户端" />

  <br/><br/>

  <h3>🌐 多语言支持机制</h3>
  <img src="./intro_img/多语言.png" width="800" alt="多语言" />
</div>

---

## ✨ 项目亮点

- **🔌 一站式 MCP & Skill 中心**: 发现并安装适用于 Claude, Cursor, Windsurf, Cline 等主流 AI 客户端的 MCP 服务器与 Agent 技能。
- **🧩 深度组合工作流**: 预设如“AI 研发全家桶 Pro”、“智能投研”等多种复合工作流 (Workflow Recipes)，一站式赋能复杂业务场景。
- **🛡️ 安全透视 (Security X-Ray)**: 透明的安全分级系统（绿/黄/红），基于 AI 自动化扫描，确保您只安装受信任的代码。
- **🌐 极致的多语言支持**: 集成全场景中英文互译与多语言包自动生成机制，打破技术文档与描述的语言屏障。
- **⚡ 智能配置系统**: 为多个应用生成即插即用的配置代码片段，支持跨平台路径自动适配与环境变量安全管理。
- **🛠️ 全栈可定制**: 从站点名称、Logo 到分类图标，全站视觉与功能皆可通过管理后台深度定制。

---

## 🤖 AI Agent 驱动的全生命周期管理

天马底层集成了多个维度的 AI Agent，实现了从资源入库到安全审计的全面自动化：

- **🏗️ 架构师 Agent (Crawler Agent)**: 深度识别 GitHub 仓库，自动提取项目架构、核心文件树、关键功能，并为“小白”和“极客”分别生成多层级的安装指南。
- **🛡️ 安全专家 Agent (Security Agent)**: 内置网络安全专家模型，对每一个项目进行静态风险扫描，针对文件访问、终端指令执行等高危操作自动标记安全等级。
- **🧩 流程编排 Agent (Workflow Agent)**: 作为高级流程架构师，将分散的插件与技能“胶合”为复杂的复合工作流，并生成统一的一键安装指令。
- **🌍 语义翻译 Agent (Translation Agent)**: 确保全站元数据在中英双语环境下保持语义的高度对等与技术术语的专业性。

---

## 🛡️ 企业级核心价值

- **🛡️ 物理隔离与合规审计**: 基于 AI 辅助的安全扫描，彻底杜绝公网开源社区中的“Prompt 投毒”与恶意注入，确保每一项技能都符合内控标准。
- **🔑 敏感凭证闭环管理**: API Key 与环境变量全程留存在企业内网，实现资产的精细化权限管控，核心敏感数据永不外泄。
- **🚀 效率与安全并重**: 在满足企业安全合规标准的前提下，让开发者能够安全地调用经过授权的 AI “超能力”，大幅提升研发效率。

---

## 📦 快速开始


1. **克隆仓库**:
   ```bash
   git clone https://github.com/geekma/skillsmarket.git
   cd skillsmarket
   ```

2. **安装依赖**:
   ```bash
   npm install
   ```

3. **初始化数据库**:
   ```bash
   npx prisma db push
   npx prisma db seed
   ```

4. **启动服务**:
   ```bash
   npm run dev
   ```

访问 `http://localhost:3000` 即可查看项目效果。

### ⚙️ 初始配置

1. **访问管理后台**: 访问 `http://localhost:3000/admin`。
2. **初始登录凭据**:
   - **用户名**: `admin`
   - **密码**: `admin123`
3. **安全策略**: 出于安全考虑，系统会在首次登录时强制要求修改初始密码。
4. **AI 配置**: 登录后，进入 **系统设置 (System Settings)** 配置以下项：
   - `ai_api_key`: 您的 OpenAI API Key (或兼容厂商的 Key)。
   - `ai_base_url`: API 基础地址 (默认为 OpenAI 官方地址)。
   - `ai_model`: 爬虫提取数据时使用的模型名 (建议使用 `gpt-4o-mini`)。

---

## ⌨️ 本地开发

本项目采用现代化的技术栈构建：

- **框架**: Next.js 16 (App Router, Turbopack)
- **样式**: Tailwind CSS 4
- **数据库**: Prisma + SQLite
- **状态管理**: Zustand
- **多语言**: i18next

- **多语言**: i18next

---

## 🗺️ 路线图

- [ ] 更多语言支持。
- [ ] 集成更多 AI 客户端。
- [ ] 针对 Docker 类型 MCP 的深度安全扫描。

## 📄 开源协议

本项目采用 [MIT](./LICENSE) 协议开源。

---

<div align="center">
  <p>© 2026 天马 (Tianma) AI 超能力市场 — Built for every AI user.</p>
</div>
