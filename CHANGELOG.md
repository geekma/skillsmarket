# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.2.0] - 2026-03-14

### Added
- **Internationalization (i18n)**: Full support for English and Chinese across the platform.
- **Admin Enhancements**:
  - Configurable site name, slogan, and logo via Admin UI.
  - Multi-language support for site settings.
  - Category icon management (Lucide icons and emojis).
  - Advanced MCP server configuration (installation help, parameters).
- **Security Features**:
  - Enterprise-grade private deployment documentation.
  - Security check levels (Safe, Caution, High Risk) for MCP servers.
- **UI/UX Improvements**:
  - Dynamic category tags and icons.
  - Improved Lucide icon rendering.
  - Glassmorphic header and refined card designs.
- **Developer Tools**:
  - AI-powered crawler for automated GitHub repository ingestion.
  - Server-side hydration fix for i18n to prevent UI flickering.

### Fixed
- Hydration mismatch error in `I18nProvider`.
- Link component rendering issues in `McpCard`.
- Background initialization of `useEffect` in `SmartClipboard`.

## [0.1.0] - 2026-03-07

### Added
- Initial release of the AI Superpower Market.
- Basic MCP server, Agent Skill, and Workflow catalog.
- Simple search and category filtering.
- Basic Admin interface for content management.
- Integration with Prisma and SQLite.
