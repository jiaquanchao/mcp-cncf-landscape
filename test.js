#!/usr/bin/env node

/**
 * MCP服务器测试脚本
 * 用于测试工具定义和基本功能
 */

import { tools } from './tools.js';

/**
 * 测试工具定义
 */
function testToolDefinitions() {
  console.log('🧪 测试工具定义...');
  
  if (!Array.isArray(tools)) {
    console.error('❌ tools应该是一个数组');
    return false;
  }
  
  if (tools.length === 0) {
    console.error('❌ 至少需要定义一个工具');
    return false;
  }
  
  for (const tool of tools) {
    if (!tool.name || typeof tool.name !== 'string') {
      console.error(`❌ 工具缺少有效的name属性: ${JSON.stringify(tool)}`);
      return false;
    }
    
    if (!tool.description || typeof tool.description !== 'string') {
      console.error(`❌ 工具 ${tool.name} 缺少有效的description属性`);
      return false;
    }
    
    if (!tool.inputSchema || typeof tool.inputSchema !== 'object') {
      console.error(`❌ 工具 ${tool.name} 缺少有效的inputSchema属性`);
      return false;
    }
    
    if (!tool.handler || typeof tool.handler !== 'function') {
      console.error(`❌ 工具 ${tool.name} 缺少有效的handler函数`);
      return false;
    }
    
    console.log(`✅ 工具 ${tool.name} 定义正确`);
  }
  
  return true;
}

/**
 * 测试工具执行
 */
async function testToolExecution() {
  console.log('\n🔧 测试工具执行...');
  
  for (const tool of tools) {
    try {
      console.log(`\n测试工具: ${tool.name}`);
      
      // 根据工具类型准备测试参数
      let testArgs = {};
      
      if (tool.name === 'hello_world') {
        testArgs = { name: 'MCP测试' };
      } else if (tool.name === 'get_current_time') {
        testArgs = { format: 'iso' };
      } else if (tool.name === 'calculator') {
        testArgs = { expression: '2 + 3 * 4' };
      }
      
      const result = await tool.handler(testArgs);
      console.log(`✅ ${tool.name} 执行成功:`);
      console.log(`   参数: ${JSON.stringify(testArgs)}`);
      console.log(`   结果: ${typeof result === 'string' ? result : JSON.stringify(result, null, 2)}`);
      
    } catch (error) {
      console.error(`❌ 工具 ${tool.name} 执行失败: ${error.message}`);
    }
  }
}

/**
 * 测试错误处理
 */
async function testErrorHandling() {
  console.log('\n⚠️  测试错误处理...');
  
  // 测试计算器工具的错误处理
  const calculatorTool = tools.find(t => t.name === 'calculator');
  if (calculatorTool) {
    try {
      await calculatorTool.handler({ expression: 'alert("hack")' });
      console.error('❌ 计算器工具应该拒绝不安全的表达式');
    } catch (error) {
      console.log('✅ 计算器工具正确处理了不安全的输入');
    }
  }
}

/**
 * 主测试函数
 */
async function runTests() {
  console.log('🚀 开始MCP服务器测试\n');
  
  const definitionsOk = testToolDefinitions();
  if (!definitionsOk) {
    console.error('\n❌ 工具定义测试失败，请检查tools.js文件');
    process.exit(1);
  }
  
  await testToolExecution();
  await testErrorHandling();
  
  console.log('\n🎉 所有测试完成！');
  console.log('\n📝 下一步:');
  console.log('   1. 运行 npm start 启动MCP服务器');
  console.log('   2. 在MCP客户端中配置此服务器');
  console.log('   3. 开始使用你的自定义工具！');
}

// 运行测试
if (import.meta.url === `file://${process.argv[1]}`) {
  runTests().catch(error => {
    console.error('测试运行失败:', error);
    process.exit(1);
  });
}

export { runTests };