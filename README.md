<div align="center">
  


  <h1>Tianma (天马)</h1>

  <p><b>Enterprise AI Agent Secure Asset Marketplace & Capability Hub</b></p>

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
    <a href="https://github.com/geekma/skillsmarket"><b>Project Home</b></a> ·
    <a href="https://github.com/geekma/skillsmarket/blob/main/CHANGELOG.md"><b>Changelog</b></a> ·
    <a href="https://github.com/geekma/skillsmarket/issues/new"><b>Report Bug</b></a> ·
    <a href="https://github.com/geekma/skillsmarket/issues/new"><b>Request Feature</b></a>
  </p>

</div>

---

## 📖 Introduction

In the era where AI Agents are deeply integrated into core business operations, how can we safely manage and distribute AI "superpowers"? **Tianma (天马)** is an enterprise-grade marketplace for Model Context Protocol (MCP) servers, AI Agent Skills, and Workflow recipes, specifically designed for private deployment.

By employing a **Multi-Agent Orchestration** model, Tianma establishes a secure AI asset governance center within your internal network—empowering productivity while ensuring strict compliance. It serves not just as a tool repository, but as the "Command Center" for your enterprise AI ecosystem, enabling every employee to unleash the full potential of AI within a trusted framework.

---

## 🔗 Table of Contents

- [✨ Key Features](#-key-features)
- [🤖 AI Agent-Driven Lifecycle Management](#-ai-agent-driven-lifecycle-management)
- [🛡️ Enterprise-Grade Value](#-enterprise-grade-value)
- [📦 Quick Start](#-quick-start)
- [⌨️ Local Development](#-local-development)
- [📄 License](#-license)
- [🖼️ Gallery](#-gallery)

---

## 🖼️ Gallery

<div align="center">
  <h3>🏠 Homepage</h3>
  <img src="./intro_img/首页.png" width="800" alt="Homepage" />

  <br/><br/>

  <h3>📄 Detail Page</h3>
  <img src="./intro_img/详细页.png" width="800" alt="Detail Page" />

  <br/><br/>

  <h3>🧩 Workflow Orchestration</h3>
  <img src="./intro_img/工作流.png" width="800" alt="Workflow" />

  <br/><br/>

  <h3>🏗️ AI Crawler Agent</h3>
  <img src="./intro_img/AI爬虫.png" width="800" alt="AI Crawler" />

  <br/><br/>

  <h3>🔐 Admin: Skills Management</h3>
  <img src="./intro_img/skills管理界面.png" width="800" alt="Skills Management" />

  <br/><br/>

  <h3>⚙️ Admin: Site Settings</h3>
  <img src="./intro_img/站点设置.png" width="800" alt="Site Settings" />

  <br/><br/>

  <h3>🔌 Multi-Client Configuration</h3>
  <img src="./intro_img/客户端.png" width="800" alt="Clients" />

  <br/><br/>

  <h3>🌐 Multi-language Support</h3>
  <img src="./intro_img/多语言.png" width="800" alt="i18n" />
</div>

---

## ✨ Key Features

- **🔌 One-Stop MCP & Skill Hub**: Discover and install MCP servers and Agent skills for major AI clients like Claude, Cursor, Windsurf, and Cline.
- **🧩 Advanced Workflow Recipes**: Pre-configured "bundles" like "AI Engineering Powerhouse" or "Smart Research," providing one-stop empowerment for complex scenarios.
- **🛡️ Security X-Ray**: A transparent security rating system (Green/Yellow/Red) based on automated AI scanning, ensuring you only install trusted code.
- **🌐 Seamless Multi-language Support**: Integrated English-Chinese translation and automatic localization package generation.
- **⚡ Smart Configuration System**: Generates ready-to-use config snippets for multiple apps with cross-platform path adaptation and secure env variable management.
- **🛠️ Fully Customizable**: From site branding and logos to category icons, every aspect can be customized via a powerful admin console.

---

## 🤖 AI Agent-Driven Lifecycle Management

Tianma integrates multiple AI Agents to automate everything from resource ingestion to security auditing:

- **🏗️ Crawler Agent (Architect)**: Deeply analyzes GitHub repositories to extract architecture, file trees, and key features, generating multi-level guides for both "Noobs" and "Geeks."
- **🛡️ Security Agent (Expert)**: Employs a cybersecurity expert model to perform static risk scans, automatically tagging security levels based on file access and terminal command risks.
- **🧩 Workflow Agent (Orchestrator)**: Acts as a high-level architect, "glueing" fragmented plugins and skills into cohesive workflow recipes with unified installation commands.
- **🌍 Translation Agent (Linguist)**: Ensures full-site metadata maintains semantic consistency and technical accuracy across English and Chinese.

---

## 🛡️ Enterprise-Grade Value

- **🛡️ Physical Isolation & Compliance**: Eliminates "Prompt Poisoning" and malicious injections from public registries, ensuring all assets meet internal standards.
- **🔑 Secure Credential Management**: API Keys and environment variables remain within your private network, providing fine-grained access control.
- **🚀 Efficiency with Control**: Enables developers to safely invoke authorized AI "superpowers," significantly boosting R&D efficiency under a secure framework.

---

## 📦 Quick Start

1. **Clone Repository**:
   ```bash
   git clone https://github.com/geekma/skillsmarket.git
   cd skillsmarket
   ```

2. **Install Dependencies**:
   ```bash
   npm install
   ```

3. **Initialize Database**:
   ```bash
   npx prisma db push
   npx prisma db seed
   ```

4. **Run Server**:
   ```bash
   npm run dev
   ```

Visit `http://localhost:3000` to explore.

### ⚙️ Initial Configuration

1. **Access Admin Panel**: Visit `http://localhost:3000/admin`.
2. **Initial Credentials**:
   - **Username**: `admin`
   - **Password**: `admin123`
3. **Security Policy**: For security reasons, the system will force you to change the initial password upon your first login.
4. **AI Setup**: Once logged in, go to **System Settings** to configure:
   - `ai_api_key`: Your OpenAI API Key (or compatible provider).
   - `ai_base_url`: API base address (defaults to OpenAI).
   - `ai_model`: Model used for data extraction (recommended: `gpt-4o-mini`).

---

## ⌨️ Local Development

Built with a modern tech stack:

- **Framework**: Next.js 16 (App Router, Turbopack)
- **Styling**: Tailwind CSS 4
- **Database**: Prisma + SQLite
- **State Management**: Zustand
- **Localization**: i18next

- **Localization**: i18next

---

## 🗺️ Roadmap

- [ ] Support for more languages.
- [ ] Integration with more AI clients.
- [ ] Advanced security scanning for Docker-based MCPs.

## 📄 License

This project is licensed under the [MIT](./LICENSE) License.

---

<div align="center">
  <p>© 2026 天马 (Tianma) AI Superpower Market — Built for every AI user.</p>
</div>
