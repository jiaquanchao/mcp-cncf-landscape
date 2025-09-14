#!/usr/bin/env node

import axios from 'axios';
import yaml from 'js-yaml';

const ALIASES = {
  elastic: "Elasticsearch",
  elasticsearch: "Elasticsearch",
  es: "Elasticsearch"
};

async function queryElasticDependencies() {
  try {
    console.log('🔍 正在查询 Elastic 项目的详细信息和依赖关系...');
    console.log('=' .repeat(60));
    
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

    console.log(`📊 总共加载了 ${allProjects.length} 个项目\n`);
    
    // 查找 Elastic 项目
    const searchName = "Elasticsearch";
    let elasticProject = allProjects.find(item => 
      item.name?.toLowerCase() === searchName.toLowerCase() ||
      item.name?.toLowerCase().includes('elastic')
    );
    
    if (!elasticProject) {
      elasticProject = allProjects.find(item =>
        item.homepage_url?.toLowerCase().includes('elastic') ||
        item.repo_url?.toLowerCase().includes('elastic')
      );
    }

    if (elasticProject) {
      console.log('✅ 找到 Elastic 项目:');
      console.log(`📦 项目名称: ${elasticProject.name}`);
      console.log(`📂 主分类: ${elasticProject.category}`);
      console.log(`📁 子分类: ${elasticProject.subcategory}`);
      console.log(`🏆 成熟度级别: ${elasticProject.project || 'unknown'}`);
      console.log(`🌐 官方网站: ${elasticProject.homepage_url || '无'}`);
      console.log(`📋 代码仓库: ${elasticProject.repo_url || '无'}`);
      console.log(`📝 项目描述: ${elasticProject.description || '暂无描述'}`);
      
      console.log('\n🔗 依赖关系分析:');
      console.log('=' .repeat(40));
      
      // 1. 同类别项目（潜在的竞争者或替代品）
      const sameCategory = allProjects
        .filter(i => 
          i.category === elasticProject.category &&
          i.subcategory === elasticProject.subcategory &&
          i.name !== elasticProject.name
        )
        .slice(0, 8);
      
      if (sameCategory.length > 0) {
        console.log(`\n📊 同类别项目 (${elasticProject.subcategory}):`);
        sameCategory.forEach((project, index) => {
          const maturity = project.project || 'unknown';
          const maturityIcon = maturity === 'graduated' ? '🎓' : 
                              maturity === 'incubating' ? '🌱' : 
                              maturity === 'sandbox' ? '🏖️' : '❓';
          console.log(`  ${index + 1}. ${maturityIcon} ${project.name} (${maturity})`);
        });
      }
      
      // 2. 相关技术栈项目
      const relatedKeywords = ['logging', 'monitoring', 'observability', 'search', 'analytics', 'data'];
      const relatedProjects = allProjects
        .filter(i => {
          const name = i.name?.toLowerCase() || '';
          const desc = i.description?.toLowerCase() || '';
          const category = i.category?.toLowerCase() || '';
          
          return relatedKeywords.some(keyword => 
            name.includes(keyword) || desc.includes(keyword) || category.includes(keyword)
          ) && i.name !== elasticProject.name;
        })
        .filter(i => i.project === 'graduated') // 只显示成熟项目
        .slice(0, 10);
      
      if (relatedProjects.length > 0) {
        console.log(`\n🔧 相关技术栈项目 (已毕业):`);
        relatedProjects.forEach((project, index) => {
          console.log(`  ${index + 1}. 🎓 ${project.name} - ${project.category}`);
          if (project.description) {
            console.log(`     📝 ${project.description.substring(0, 80)}${project.description.length > 80 ? '...' : ''}`);
          }
        });
      }
      
      // 3. 生态系统分析
      console.log(`\n🌐 生态系统分析:`);
      console.log('=' .repeat(30));
      
      const ecosystemCategories = {};
      allProjects.forEach(project => {
        if (project.category && project.project === 'graduated') {
          if (!ecosystemCategories[project.category]) {
            ecosystemCategories[project.category] = [];
          }
          ecosystemCategories[project.category].push(project.name);
        }
      });
      
      // 显示与 Elastic 最相关的生态系统类别
      const relevantCategories = [
        'Observability and Analysis',
        'App Definition and Development',
        'Platform',
        'Orchestration & Management'
      ];
      
      relevantCategories.forEach(category => {
        if (ecosystemCategories[category]) {
          console.log(`\n📂 ${category}:`);
          ecosystemCategories[category].slice(0, 5).forEach(name => {
            console.log(`  • ${name}`);
          });
          if (ecosystemCategories[category].length > 5) {
            console.log(`  ... 还有 ${ecosystemCategories[category].length - 5} 个项目`);
          }
        }
      });
      
      // 4. 集成建议
      console.log(`\n💡 常见集成模式:`);
      console.log('=' .repeat(25));
      console.log('🔹 日志收集: Fluentd/Fluent Bit → Elasticsearch');
      console.log('🔹 监控堆栈: Prometheus + Grafana + Elasticsearch');
      console.log('🔹 容器化: Kubernetes + Elasticsearch + Kibana');
      console.log('🔹 服务网格: Istio + Elasticsearch (日志分析)');
      console.log('🔹 CI/CD: Tekton/Argo + Elasticsearch (构建日志)');
      
    } else {
      console.log('❌ 未找到 Elastic 相关项目');
      
      // 搜索建议
      const suggestions = allProjects
        .filter(item => 
          item.name?.toLowerCase().includes('search') ||
          item.name?.toLowerCase().includes('log') ||
          item.category?.toLowerCase().includes('observability')
        )
        .slice(0, 5)
        .map(item => item.name);
      
      if (suggestions.length > 0) {
        console.log(`💡 相关项目建议: ${suggestions.join(', ')}`);
      }
    }
    
  } catch (error) {
    console.error(`⚠️ 查询失败: ${error.message}`);
    console.error('请检查网络连接或稍后重试');
  }
}

queryElasticDependencies().catch(console.error);