#!/usr/bin/env node

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { CallToolRequestSchema, ListToolsRequestSchema } from '@modelcontextprotocol/sdk/types.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { CNCF_LANDSCAPE_LOOKUP } from './tools.js';
import axios from 'axios';
import yaml from 'js-yaml';

const ALIASES = {
  k8s: "Kubernetes",
  kafka: "Apache Kafka",
  temporal: "Temporal",
  argo: "Argo",
  wasm: "WasmEdge",
  knative: "Knative",
  tekton: "Tekton",
  dapr: "Dapr",
  dragonfly: "Dragonfly",
  flux: "Flux",
  cilium: "Cilium",
  crossplane: "Crossplane",
  elastic: "Elasticsearch",
  elasticsearch: "Elasticsearch",
  es: "Elasticsearch"
};

export const server = new Server({
  name: 'cncf-landscape-mcp',
  version: '1.0.0',
}, {
  capabilities: {
    tools: {},
    logging: {},
  },
});

server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [CNCF_LANDSCAPE_LOOKUP],
  };
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;
  try {
    switch (name) {
      case 'cncf_landscape_lookup': {
        if (!checkCncfLookupArgs(args)) {
          throw new Error(`Invalid arguments for tool: [${name}]`);
        }

        const { project_name } = args;
        const result = await lookupCncfProject(project_name);
        
        if (result.success) {
          return {
            success: true,
            content: [
              {
                type: 'text',
                text: `✅ 成功查询到 CNCF 项目: ${result.data.name}\n\n` +
                      `📂 类别: ${result.data.category}\n` +
                      `📊 成熟度: ${result.data.maturity}\n` +
                      `🏠 主页: ${result.data.homepage_url}\n` +
                      `📦 仓库: ${result.data.repo_url}\n` +
                      `📝 描述: ${result.data.description}\n` +
                      (result.data.related_projects.length > 0 ? 
                        `🔗 相关项目: ${result.data.related_projects.join(', ')}` : ''),
              },
            ],
          };
        } else {
          return {
            success: false,
            content: [
              {
                type: 'text',
                text: result.error,
              },
            ],
          };
        }
      }
      default: {
        throw new Error(`Unknown tool: ${name}`);
      }
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);

    return {
      success: false,
      content: [
        {
          type: 'text',
          text: message,
        },
      ],
    };
  }
});

async function lookupCncfProject(projectName) {
  try {
    // 获取 CNCF Landscape 数据
    const response = await axios.get(
      'https://raw.githubusercontent.com/cncf/landscape/master/landscape.yml',
      { timeout: 15000 }
    );

    const data = yaml.load(response.data);
    
    // 扁平化所有项目数据
    let allProjects = [];
    if (data.landscape && Array.isArray(data.landscape)) {
      for (const category of data.landscape) {
        if (category.subcategories && Array.isArray(category.subcategories)) {
          for (const subcategory of category.subcategories) {
            if (subcategory.items && Array.isArray(subcategory.items)) {
              for (const item of subcategory.items) {
                allProjects.push({
                  ...item,
                  category: category.name,
                  subcategory: subcategory.name
                });
              }
            }
          }
        }
      }
    }

    const searchName = ALIASES[projectName.toLowerCase()] || projectName;
    
    // 多种匹配策略
    let matched = allProjects.find(item => 
      item.name?.toLowerCase() === searchName.toLowerCase()
    );
    
    if (!matched) {
      matched = allProjects.find(item =>
        item.name?.toLowerCase().includes(searchName.toLowerCase())
      );
    }
    
    if (!matched) {
      matched = allProjects.find(item =>
        item.homepage_url?.toLowerCase().includes(searchName.toLowerCase()) ||
        item.repo_url?.toLowerCase().includes(searchName.toLowerCase())
      );
    }

    if (matched) {
      // 查找相关项目
      const related = allProjects
        .filter(i =>
          i.category === matched.category &&
          i.project === "graduated" &&
          i.name !== matched.name
        )
        .map(i => i.name)
        .slice(0, 3);

      return {
        success: true,
        data: {
          name: matched.name,
          category: matched.category,
          subcategory: matched.subcategory,
          maturity: matched.project || 'unknown',
          homepage_url: matched.homepage_url,
          repo_url: matched.repo_url,
          description: matched.description || '暂无描述',
          related_projects: related
        }
      };
    } else {
      // 提供搜索建议
      const suggestions = allProjects
        .filter(item => 
          item.name?.toLowerCase().includes(searchName.toLowerCase().substring(0, 3))
        )
        .slice(0, 5)
        .map(item => item.name);
      
      const suggestionText = suggestions.length > 0 
        ? `\n\n💡 您是否在寻找: ${suggestions.join(', ')}` 
        : '';
      
      return {
        success: false,
        error: `❌ 未在 CNCF Landscape 中找到项目: ${projectName}${suggestionText}\n\n请访问 https://landscape.cncf.io 手动搜索，或检查拼写`
      };
    }
  } catch (error) {
    return {
      success: false,
      error: `⚠️ 查询失败: ${error.message}\n请检查网络连接或稍后重试`
    };
  }
}

function checkCncfLookupArgs(args) {
  return (
    typeof args === 'object' &&
    args !== null &&
    'project_name' in args &&
    typeof args.project_name === 'string'
  );
}

async function runServer() {
  try {
    process.stderr.write('Starting CNCF Landscape MCP server...\n');
    process.stderr.write('Creating transport...\n');
    const transport = new StdioServerTransport();
    process.stderr.write('Connecting server...\n');
    await server.connect(transport);
    process.stderr.write('Server connected successfully!\n');
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    const stack = error instanceof Error ? error.stack : '';
    process.stderr.write(`Error starting CNCF Landscape MCP server: ${message}\n`);
    process.stderr.write(`Stack trace: ${stack}\n`);
    process.exit(1);
  }
}

runServer().catch(error => {
  const errorMessage = error instanceof Error ? error.message : String(error);
  process.stderr.write(`Error running CNCF Landscape MCP server: ${errorMessage}\n`);
  process.exit(1);
});