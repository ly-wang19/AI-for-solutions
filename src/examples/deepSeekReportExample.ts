import { reportApi } from '../api/reportApi';
import { getSupportedIndustries } from '../utils/industryPromptGenerator';

/**
 * 这个示例演示了如何使用DeepSeek增强的行业报告生成系统
 * 系统工作流程:
 * 1. 基于行业和报告类型，从industryPromptGenerator获取基础提示词模板
 * 2. 通过DeepSeek API增强提示词，使其更专业化和行业针对性
 * 3. 使用增强后的提示词生成搜索关键词
 * 4. 通过搜索API获取最新的行业数据
 * 5. 将增强提示词和搜索数据输入DeepSeek生成最终报告
 */

// 示例1: 生成单个报告
async function generateSingleReport() {
  console.log('=== 示例1: 生成单个行业报告 ===');
  
  // 初始化API
  await reportApi.init();
  console.log('API初始化完成');
  
  // 选择行业和报告类型
  const industry = '新能源';
  const reportId = 1; // 行业战略决策报告
  
  console.log(`开始为${industry}行业生成报告类型${reportId}的报告...`);
  
  try {
    // 生成报告
    const response = await reportApi.generateReport({
      industry,
      reportId
    });
    
    if (response.status === 'success') {
      console.log('=== 报告生成成功 ===');
      console.log('报告内容预览:');
      // 预览前1000个字符
      console.log(response.content.substring(0, 1000) + '...');
    } else {
      console.error('报告生成失败:', response.message);
    }
  } catch (error) {
    console.error('生成报告时出错:', error);
  }
}

// 示例2: 批量生成多个报告
async function generateMultipleReports() {
  console.log('\n=== 示例2: 批量生成多个报告 ===');
  
  // 初始化API (如果已经初始化过，这一步会被跳过)
  await reportApi.init();
  
  // 选择行业和多个报告类型
  const industry = '医疗健康';
  const reportIds = [2, 3]; // 商业模式诊断报告和竞品分析报告
  
  console.log(`开始为${industry}行业批量生成${reportIds.length}种报告...`);
  
  try {
    // 批量生成报告
    const response = await reportApi.generateReports({
      industry,
      reportIds
    });
    
    if (response.status === 'success') {
      console.log('=== 报告批量生成成功 ===');
      
      // 显示每个报告的简要信息
      for (const reportId of reportIds) {
        const content = response.contents[reportId];
        console.log(`报告ID ${reportId} 生成完成，内容长度: ${content.length}`);
        // 预览每个报告的前200个字符
        console.log(`预览: ${content.substring(0, 200)}...`);
        console.log('-'.repeat(80));
      }
    } else {
      console.error('报告批量生成失败:', response.message);
    }
  } catch (error) {
    console.error('批量生成报告时出错:', error);
  }
}

// 示例3: 为不支持的行业生成报告
async function generateReportForUnsupportedIndustry() {
  console.log('\n=== 示例3: 为不支持的行业生成报告 ===');
  
  // 获取支持的行业列表
  const supportedIndustries = getSupportedIndustries();
  console.log('系统当前支持的行业:', supportedIndustries);
  
  // 选择一个不在支持列表中的行业
  const industry = '区块链'; // 假设这个行业不在预定义的支持列表中
  const reportId = 6; // 融资路演方案
  
  console.log(`${industry}行业在预定义支持列表中: ${supportedIndustries.includes(industry)}`);
  console.log(`尝试为非预定义行业 ${industry} 生成报告...`);
  
  try {
    // 为不支持的行业生成报告 (系统会自动使用DeepSeek增强泛化的提示词)
    const response = await reportApi.generateReport({
      industry,
      reportId
    });
    
    if (response.status === 'success') {
      console.log('=== 报告生成成功 ===');
      console.log('即使是非预定义行业，系统也能通过DeepSeek动态生成适配的提示词');
      console.log('报告内容预览:');
      console.log(response.content.substring(0, 500) + '...');
    } else {
      console.error('报告生成失败:', response.message);
    }
  } catch (error) {
    console.error('生成报告时出错:', error);
  }
}

// 执行示例
async function runExamples() {
  try {
    // 运行单个报告生成示例
    await generateSingleReport();
    
    // 运行批量报告生成示例
    await generateMultipleReports();
    
    // 运行不支持行业的报告生成示例
    await generateReportForUnsupportedIndustry();
    
  } catch (error) {
    console.error('运行示例时出错:', error);
  }
}

// 如果直接运行此文件，则执行示例
if (require.main === module) {
  console.log('开始执行DeepSeek增强报告生成系统示例...');
  runExamples().then(() => {
    console.log('示例执行完成');
  });
} 