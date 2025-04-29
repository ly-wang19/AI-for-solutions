# 行业报告生成系统

本项目提供了一套行业报告提示词生成系统，用于生成高质量的行业分析报告提示词，可直接输入给大型语言模型以生成专业的行业报告。

## 功能特点

- 支持6种专业报告类型，包括行业战略决策报告、商业模式诊断报告等
- 提供基础报告模板，包含专业框架和分析维度
- 支持针对特定行业的定制化提示词生成
- 内置多个常见行业的专业知识和特性数据
- 可扩展的行业特性库，支持添加新的行业
- **新功能**: 集成DeepSeek大模型API增强提示词，根据行业特性动态生成专业报告提示词

## 主要组件

1. **基础报告模板系统** (src/types/reportTypes.ts)
   - 定义了6种专业报告类型
   - 提供通用报告模板
   - 支持基础提示词生成

2. **行业定制化系统** (src/utils/industryPromptGenerator.ts)
   - 内置多个行业的专业知识库
   - 针对不同行业和报告类型提供定制化内容
   - 支持动态添加新行业特性

3. **DeepSeek AI增强系统** (src/api/reportApi.ts & src/services/reportService.ts)
   - 使用DeepSeek大模型API自动增强行业提示词
   - 基于精准提示词智能搜索行业关键信息
   - 根据搜索结果和增强提示词生成专业报告

## 工作流程

1. 基于行业和报告类型，从`industryPromptGenerator`获取基础提示词模板
2. 通过DeepSeek API增强提示词，使其更专业化和行业针对性
3. 使用增强后的提示词生成搜索关键词
4. 通过搜索API获取最新的行业数据
5. 将增强提示词和搜索数据输入DeepSeek生成最终报告

## 使用方法

### 基础提示词生成

```typescript
import { generateIndustryPrompt } from './types/reportTypes';

// 为新能源行业生成行业战略决策报告提示词
const prompt = generateIndustryPrompt('新能源', 1);
console.log(prompt);
```

### 定制化提示词生成

```typescript
import { generateCustomizedIndustryPrompt } from './utils/industryPromptGenerator';

// 为新能源行业生成定制化的行业战略决策报告提示词
const customPrompt = generateCustomizedIndustryPrompt('新能源', 1);
console.log(customPrompt);
```

### 使用DeepSeek生成报告

```typescript
import { reportApi } from './api/reportApi';

// 初始化API
await reportApi.init();

// 为新能源行业生成行业战略决策报告
const response = await reportApi.generateReport({
  industry: '新能源',
  reportId: 1
});

console.log(response.content);
```

### 添加新行业

```typescript
import { addIndustryFeatures } from './utils/industryPromptGenerator';

// 添加一个新的行业特性
addIndustryFeatures('元宇宙', {
  keyTechnologies: ['VR/AR/XR', '区块链', '数字孪生', '3D渲染', '人工智能'],
  majorPlayers: ['Meta', '微软', '英伟达', '腾讯', '字节跳动'],
  policyFocus: ['数字内容监管', '虚拟财产保护', '数字版权', '数据隐私'],
  industryChain: ['硬件设备', '内容创作', '平台服务', '身份认证', '支付系统'],
  benchmarkMetrics: ['沉浸感指数', '延迟响应时间', 'DAU/MAU', '虚拟物品交易额', '用户停留时长'],
  caseStudies: ['Meta Horizon Worlds平台', '微软Mesh企业元宇宙', '英伟达Omniverse技术生态']
});
```

### 查看支持的行业列表

```typescript
import { getSupportedIndustries } from './utils/industryPromptGenerator';

// 获取系统支持的行业列表
const industries = getSupportedIndustries();
console.log(industries);
```

## 示例

参见 `src/examples/industryPromptExample.ts` 获取完整的使用示例。

## 支持的报告类型

1. 行业战略决策报告（产业经济学家视角）
2. 商业模式诊断报告（战略咨询专家视角）
3. 竞品分析报告（投行分析师视角）
4. 决策链破冰报告（组织行为学专家视角）
5. 产品解决方案（硅谷产品总监视角）
6. 融资路演方案（顶级投资人视角）

## 支持的行业

- 新能源
- 医疗健康
- 人工智能芯片
- 智能制造
- 金融科技
- 更多行业可通过API动态添加 