# MCP 配置指南

本项目已经改造为标准的 MCP (Model Context Protocol) 服务器，可以集成到支持 MCP 的 AI 工具中。

## 配置文件说明

### 1. mcp-config.json
通用的 MCP 配置文件，使用 `npx -y mcp-cncf-lookup` 方式启动，无需本地安装。

### 2. cursor-mcp.json
适用于 Cursor IDE 的 MCP 配置文件，使用 npx 方式。

**使用方法：**
1. 将此文件内容复制到 Cursor 的 MCP 配置中
2. 或者在 Cursor 设置中指向此配置文件

### 3. claude-desktop-config.json
适用于 Claude Desktop 应用的配置文件，使用 npx 方式。

**使用方法：**
1. 找到 Claude Desktop 的配置目录：
   - Windows: `%APPDATA%\Claude\claude_desktop_config.json`
   - macOS: `~/Library/Application Support/Claude/claude_desktop_config.json`
   - Linux: `~/.config/Claude/claude_desktop_config.json`

2. 将 `claude-desktop-config.json` 的内容合并到现有配置中，或直接替换

## 安装和使用

### 方式一：通过 npm 全局安装（推荐）

```bash
# 安装包
npm install -g mcp-cncf-lookup

# 或者直接通过 npx 使用（无需安装）
npx -y mcp-cncf-lookup
```

### 方式二：本地开发模式

```bash
# 直接启动
node index.js

# 或使用 npm 脚本
npm run mcp
```

## 工具功能

### cncf_landscape_lookup
查询 CNCF Landscape 数据，获取云原生项目信息。

**参数：**
- `project_name` (必填): 要查询的项目名称，支持模糊匹配

**示例查询：**
- "Kubernetes"
- "Docker"
- "Prometheus"
- "Istio"

## 注意事项

1. 确保 Node.js 环境已安装
2. 确保项目依赖已安装 (`npm install`)
3. 配置文件中的路径需要根据实际情况调整
4. 服务器启动后会通过 stdio 与 AI 工具通信

## 故障排除

如果遇到问题：
1. 检查 Node.js 版本是否兼容
2. 确认所有依赖已正确安装
3. 验证配置文件中的路径是否正确
4. 查看服务器启动日志是否有错误信息