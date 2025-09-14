# MCP服务器开发脚手架

一个快速创建自定义Model Context Protocol (MCP) 服务器的脚手架项目。

## 🚀 快速开始

### 1. 克隆脚手架

```bash
# 克隆项目
git clone -b mcp_init https://github.com/jiaquanchao/mcp-cncf-landscape.git my-mcp-server
cd my-mcp-server

# 安装依赖
npm install
```

### 2. 测试默认功能

```bash
# 运行测试
npm test

# 启动服务器
npm start
```

### 3. 自定义你的MCP服务器

1. **修改项目信息**：编辑 `package.json` 中的项目名称、描述等
2. **定义工具**：在 `tools.js` 中添加你的自定义工具
3. **测试功能**：运行 `npm test` 验证工具定义
4. **配置客户端**：在MCP客户端中配置你的服务器

## 📁 项目结构

```
├── index.js              # MCP服务器主文件
├── tools.js              # 工具定义文件
├── test.js               # 测试脚本
├── package.json          # 项目配置
└── README.md             # 项目说明
```

## 🛠️ 开发指南

### 工具定义结构

每个工具需要包含以下属性：

```javascript
const myTool = {
  name: 'tool_name',           // 工具名称（必须唯一）
  description: '工具描述',      // 工具功能描述
  inputSchema: {               // JSON Schema定义输入参数
    type: 'object',
    properties: {
      param1: {
        type: 'string',
        description: '参数描述'
      }
    },
    required: ['param1']
  },
  handler: async (args) => {   // 异步处理函数
    // 处理逻辑
    return '返回结果';
  }
};
```

### 添加新工具

1. **在 `tools.js` 中定义工具**：

```javascript
const weatherTool = {
  name: 'get_weather',
  description: '获取天气信息',
  inputSchema: {
    type: 'object',
    properties: {
      city: {
        type: 'string',
        description: '城市名称'
      }
    },
    required: ['city']
  },
  handler: async (args) => {
    // 实现天气查询逻辑
    return `${args.city}的天气是晴天`;
  }
};

// 添加到工具数组
export const tools = [
  helloWorldTool,
  getCurrentTimeTool,
  calculatorTool,
  weatherTool,  // 新增工具
];
```

2. **运行测试验证**：

```bash
npm test
```

### 输入验证最佳实践

```javascript
handler: async (args) => {
  // 1. 参数验证
  if (!args.city || typeof args.city !== 'string') {
    throw new Error('城市名称是必需的字符串参数');
  }
  
  // 2. 参数清理
  const city = args.city.trim();
  if (city.length === 0) {
    throw new Error('城市名称不能为空');
  }
  
  // 3. 业务逻辑
  try {
    const weather = await fetchWeather(city);
    return weather;
  } catch (error) {
    throw new Error(`获取天气失败: ${error.message}`);
  }
}
```

### 错误处理

```javascript
handler: async (args) => {
  try {
    // 业务逻辑
    const result = await someAsyncOperation(args);
    return result;
  } catch (error) {
    // 记录错误（可选）
    console.error('Tool error:', error);
    
    // 抛出用户友好的错误信息
    throw new Error(`操作失败: ${error.message}`);
  }
}
```

## 🔧 配置MCP客户端

### Claude Desktop配置

在 `claude_desktop_config.json` 中添加：

```json
{
  "mcpServers": {
    "my-mcp-server": {
      "command": "node",
      "args": ["/path/to/your/project/index.js"]
    }
  }
}
```

### 其他MCP客户端

根据客户端文档配置，通常需要：
- 服务器名称：自定义名称
- 命令：`node`
- 参数：`["/path/to/index.js"]`

## 📋 开发流程

1. **规划工具**：确定需要实现的功能
2. **定义接口**：设计工具的输入输出格式
3. **实现逻辑**：编写工具的处理函数
4. **编写测试**：验证工具功能正确性
5. **集成测试**：在MCP客户端中测试
6. **部署使用**：配置到生产环境

## 🧪 测试

```bash
# 运行所有测试
npm test

# 启动开发模式（带调试）
npm run dev

# 检查工具定义
node -e "import('./tools.js').then(m => console.log(m.tools.map(t => t.name)))"
```

## 📦 发布

1. **更新版本**：
```bash
npm version patch  # 或 minor, major
```

2. **发布到npm**：
```bash
npm publish
```

3. **全局安装**：
```bash
npm install -g your-package-name
```

## 🔍 调试技巧

### 启用调试模式

```bash
# 启动调试模式
npm run dev

# 查看详细日志
DEBUG=* npm start
```

### 常见问题

1. **工具未显示**：检查 `tools.js` 导出格式
2. **参数错误**：验证 `inputSchema` 定义
3. **连接失败**：确认客户端配置路径正确
4. **权限问题**：确保 `index.js` 有执行权限

## 📚 参考资源

- [MCP官方文档](https://modelcontextprotocol.io/)
- [MCP SDK文档](https://github.com/modelcontextprotocol/typescript-sdk)
- [JSON Schema规范](https://json-schema.org/)
- [Node.js异步编程](https://nodejs.org/en/docs/guides/)

## 🤝 贡献

欢迎提交Issue和Pull Request！

## 📄 许可证

MIT License

---

**开始构建你的MCP服务器吧！** 🎉