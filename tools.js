/**
 * MCP工具定义模板
 * 在这里定义你的MCP服务器支持的所有工具
 */

/**
 * 示例工具：Hello World
 */
const helloWorldTool = {
  name: 'hello_world',
  description: '一个简单的Hello World示例工具',
  inputSchema: {
    type: 'object',
    properties: {
      name: {
        type: 'string',
        description: '要问候的名字',
        default: 'World'
      }
    },
    required: []
  },
  handler: async (args) => {
    const name = args.name || 'World';
    return `Hello, ${name}! 这是来自MCP服务器的问候。`;
  }
};

/**
 * 示例工具：获取当前时间
 */
const getCurrentTimeTool = {
  name: 'get_current_time',
  description: '获取当前时间',
  inputSchema: {
    type: 'object',
    properties: {
      format: {
        type: 'string',
        description: '时间格式 (iso, locale, timestamp)',
        enum: ['iso', 'locale', 'timestamp'],
        default: 'iso'
      },
      timezone: {
        type: 'string',
        description: '时区 (如: Asia/Shanghai, UTC)',
        default: 'UTC'
      }
    },
    required: []
  },
  handler: async (args) => {
    const now = new Date();
    const format = args.format || 'iso';
    const timezone = args.timezone || 'UTC';
    
    switch (format) {
      case 'iso':
        return now.toISOString();
      case 'locale':
        return now.toLocaleString('zh-CN', { timeZone: timezone });
      case 'timestamp':
        return now.getTime().toString();
      default:
        return now.toISOString();
    }
  }
};

/**
 * 示例工具：计算器
 */
const calculatorTool = {
  name: 'calculator',
  description: '执行基本的数学计算',
  inputSchema: {
    type: 'object',
    properties: {
      expression: {
        type: 'string',
        description: '要计算的数学表达式 (如: 2 + 3 * 4)'
      }
    },
    required: ['expression']
  },
  handler: async (args) => {
    try {
      // 简单的安全检查，只允许数字、基本运算符和括号
      const safeExpression = args.expression.replace(/[^0-9+\-*/().\s]/g, '');
      if (safeExpression !== args.expression) {
        throw new Error('表达式包含不安全的字符');
      }
      
      // 使用Function构造器安全地计算表达式
      const result = Function(`"use strict"; return (${safeExpression})`)();
      
      return {
        expression: args.expression,
        result: result,
        message: `计算结果: ${args.expression} = ${result}`
      };
    } catch (error) {
      throw new Error(`计算错误: ${error.message}`);
    }
  }
};

/**
 * 导出所有工具
 * 在这个数组中添加你的自定义工具
 */
export const tools = [
  helloWorldTool,
  getCurrentTimeTool,
  calculatorTool,
  // 在这里添加更多工具...
];

/**
 * 工具开发指南:
 * 
 * 1. 工具结构:
 *    - name: 工具名称 (必须唯一)
 *    - description: 工具描述
 *    - inputSchema: JSON Schema定义输入参数
 *    - handler: 异步函数，处理工具调用
 * 
 * 2. inputSchema格式:
 *    - type: 'object'
 *    - properties: 定义参数
 *    - required: 必需参数数组
 * 
 * 3. handler函数:
 *    - 接收args参数对象
 *    - 返回字符串或可序列化对象
 *    - 可以抛出错误进行错误处理
 * 
 * 4. 最佳实践:
 *    - 提供清晰的描述和参数说明
 *    - 进行输入验证
 *    - 处理错误情况
 *    - 返回有意义的结果
 */