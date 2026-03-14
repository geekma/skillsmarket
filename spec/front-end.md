"你是一个顶级的 React 和 Tailwind CSS 专家。请基于我之前提供的 mcp-market-prd.md，为详情页实现核心组件：SmartClipboard.tsx。

功能要求：

这是一个悬浮固定（Sticky）在页面右侧的面板组件。

状态管理： 使用 React useState 管理三个维度：

selectedAgent: ['Claude Desktop', 'Cursor', 'CLI']

selectedOS: ['macOS', 'Windows', 'Linux']

envVars: 动态对象，存储用户输入的 API Key 或本地路径。

UI 布局：

顶部是两排优雅的 Toggle 按钮组（分别切换 Agent 和 OS），选中状态需要有明显的视觉反馈（如高亮边框或背景色）。

中间是动态渲染的输入框区域。如果当前 MCP 需要 GITHUB_TOKEN，渲染一个密码输入框。

底部是一个深色的代码高亮展示区（类似于 VS Code 终端风格）。

代码区右上角有一个醒目的“Copy to Clipboard”按钮，点击后使用 navigator.clipboard.writeText 复制，并短暂显示“Copied!”动画。

动态逻辑生成： >     * 如果选 Claude + macOS，代码框应输出 JSON 格式的配置片段，并附带文字提示：请将以下内容添加到 ~/Library/Application Support/Claude/claude_desktop_config.json。

如果选 CLI + Windows，输出完整的 npx -y ... 命令行。

样式设计： 极客风，深色模式优先，使用 Tailwind 编写精美的渐变色边框和毛玻璃 (backdrop-blur) 效果，并使用 lucide-react 添加图标（如 Terminal, Command, Copy 等）。

请输出完整且可直接运行的 TSX 代码。"