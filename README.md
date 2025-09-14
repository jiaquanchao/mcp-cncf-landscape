# CNCF Landscape MCP Server

一个用于查询CNCF云原生项目信息的Model Context Protocol (MCP) 服务器。

## 功能特性

- 🔍 查询CNCF Landscape中的云原生项目信息
- 📊 获取项目的成熟度、分类、官网等详细信息
- 🔗 发现相关项目和依赖关系
- 🎯 支持项目别名和模糊匹配
- 💡 提供智能搜索建议

## 安装和使用

### 1. 安装依赖

```bash
npm install
```

### 2. 启动MCP服务器

```bash
npm start
```

### 3. 配置MCP客户端

将以下配置添加到你的MCP客户端配置文件中：

```json
{
  "mcpServers": {
    "mcp-cncf-lookup": {
      "command": "npx",
      "args": ["mcp-cncf-lookup"]
    }
  }
}
```

## 支持的查询

- **项目名称查询**: `kubernetes`, `prometheus`, `jaeger`
- **项目别名**: `k8s` → `Kubernetes`, `elastic` → `Elasticsearch`
- **模糊匹配**: 支持部分匹配和相似项目推荐

## 项目结构

```
├── index.js              # MCP服务器主文件
├── tools.js              # 工具定义
├── package.json          # 项目配置
├── test-lookup.js        # 测试脚本
├── query-elastic.js      # Elastic查询示例
└── README.md             # 项目说明
```

## 数据源

本项目使用CNCF官方的Landscape数据：
- 数据源: https://raw.githubusercontent.com/cncf/landscape/master/landscape.yml
- 包含2000+个云原生项目信息
- 实时更新的项目状态和分类

## 开发

### 运行测试

```bash
node test-lookup.js
```

### 调试模式

```bash
npm run dev
```

## 许可证

MIT License

## 贡献

欢迎提交Issue和Pull Request！