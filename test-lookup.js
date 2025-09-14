#!/usr/bin/env node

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

async function testLookup(projectName) {
  try {
    console.log(`\n🔍 测试查询: ${projectName}`);
    console.log('=' .repeat(50));
    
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

    console.log(`📊 总共加载了 ${allProjects.length} 个项目`);
    
    const searchName = ALIASES[projectName.toLowerCase()] || projectName;
    console.log(`🎯 搜索关键词: ${searchName}`);
    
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
      console.log('\n✅ 找到匹配项目:');
      console.log(`📦 名称: ${matched.name}`);
      console.log(`📂 分类: ${matched.category}`);
      console.log(`📁 子分类: ${matched.subcategory}`);
      console.log(`🏆 成熟度: ${matched.project || 'unknown'}`);
      console.log(`🌐 主页: ${matched.homepage_url || '无'}`);
      console.log(`📋 仓库: ${matched.repo_url || '无'}`);
      console.log(`📝 描述: ${matched.description || '暂无描述'}`);
      
      // 查找相关项目
      const related = allProjects
        .filter(i =>
          i.category === matched.category &&
          i.project === "graduated" &&
          i.name !== matched.name
        )
        .map(i => i.name)
        .slice(0, 3);
      
      if (related.length > 0) {
        console.log(`🔗 相关项目: ${related.join(', ')}`);
      }
    } else {
      console.log('\n❌ 未找到匹配项目');
      
      // 提供搜索建议
      const suggestions = allProjects
        .filter(item => 
          item.name?.toLowerCase().includes(searchName.toLowerCase().substring(0, 3))
        )
        .slice(0, 5)
        .map(item => item.name);
      
      if (suggestions.length > 0) {
        console.log(`💡 您是否在寻找: ${suggestions.join(', ')}`);
      }
    }
    
  } catch (error) {
    console.error(`⚠️ 查询失败: ${error.message}`);
  }
}

// 测试多个项目
async function runTests() {
  const testProjects = ['elastic', 'kubernetes', 'prometheus', 'notfound'];
  
  for (const project of testProjects) {
    await testLookup(project);
  }
}

runTests().catch(console.error);