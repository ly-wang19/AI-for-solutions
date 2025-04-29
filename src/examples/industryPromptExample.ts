import { generateIndustryPrompt } from '../types/reportTypes';
import { 
  generateCustomizedIndustryPrompt, 
  getSupportedIndustries, 
  addIndustryFeatures 
} from '../utils/industryPromptGenerator';

console.log('=== 基础行业报告提示词生成示例 ===');

// 为新能源行业生成行业战略决策报告提示词
const newEnergyPrompt = generateIndustryPrompt('新能源', 1);
console.log('新能源行业战略决策报告基础提示词：');
console.log(newEnergyPrompt.substring(0, 200) + '...');
console.log('\n' + '-'.repeat(80) + '\n');

console.log('=== 增强版行业定制提示词生成示例 ===');

// 显示系统支持的行业列表
console.log('系统支持的行业列表：');
console.log(getSupportedIndustries());
console.log('\n' + '-'.repeat(80) + '\n');

// 为新能源行业生成定制化的行业战略决策报告提示词
const customizedNewEnergyPrompt = generateCustomizedIndustryPrompt('新能源', 1);
console.log('新能源行业战略决策报告定制化提示词：');
console.log(customizedNewEnergyPrompt.substring(0, 200) + '...');
console.log('\n' + '-'.repeat(80) + '\n');

// 为人工智能芯片行业生成定制化竞品分析报告提示词
const customizedAIChipPrompt = generateCustomizedIndustryPrompt('人工智能芯片', 3);
console.log('人工智能芯片行业竞品分析报告定制化提示词：');
console.log(customizedAIChipPrompt.substring(0, 200) + '...');
console.log('\n' + '-'.repeat(80) + '\n');

// 添加一个新的行业特性
console.log('添加新的行业特性：元宇宙');
addIndustryFeatures('元宇宙', {
  keyTechnologies: ['VR/AR/XR', '区块链', '数字孪生', '3D渲染', '人工智能'],
  majorPlayers: ['Meta', '微软', '英伟达', '腾讯', '字节跳动'],
  policyFocus: ['数字内容监管', '虚拟财产保护', '数字版权', '数据隐私'],
  industryChain: ['硬件设备', '内容创作', '平台服务', '身份认证', '支付系统'],
  benchmarkMetrics: ['沉浸感指数', '延迟响应时间', 'DAU/MAU', '虚拟物品交易额', '用户停留时长'],
  caseStudies: ['Meta Horizon Worlds平台', '微软Mesh企业元宇宙', '英伟达Omniverse技术生态']
});

// 为新添加的元宇宙行业生成融资路演方案提示词
const metaversePrompt = generateCustomizedIndustryPrompt('元宇宙', 6);
console.log('元宇宙行业融资路演方案定制化提示词：');
console.log(metaversePrompt.substring(0, 200) + '...');
console.log('\n' + '-'.repeat(80) + '\n');

// 使用场景示例
async function generateReportWithAI(industry: string, reportId: number) {
  console.log(`为${industry}行业生成报告类型${reportId}的提示词...`);
  
  // 检查行业是否在支持列表中
  const supportedIndustries = getSupportedIndustries();
  
  let prompt;
  if (supportedIndustries.includes(industry)) {
    // 使用定制化提示词
    prompt = generateCustomizedIndustryPrompt(industry, reportId);
    console.log('使用定制化行业提示词');
  } else {
    // 使用基础提示词
    prompt = generateIndustryPrompt(industry, reportId);
    console.log('使用基础提示词（该行业暂无定制化特性数据）');
  }
  
  // 这里可以调用AI接口生成报告内容
  // 示例：
  // const response = await fetchFromAI(prompt);
  // return response.content;
  
  console.log(`提示词长度: ${prompt.length}字符`);
  console.log('提示词前200字符预览：' + prompt.substring(0, 200) + '...');
  console.log(`已生成提示词，现在可以发送给AI模型生成完整报告`);
}

// 调用示例
generateReportWithAI('智能制造', 5);
generateReportWithAI('区块链', 2); // 未定制的行业 