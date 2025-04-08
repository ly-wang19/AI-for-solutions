import { Company } from '../entities/Company';
import { AIRecommendation } from '../entities/AIRecommendation';
import axios from 'axios';
import dotenv from 'dotenv';

// 加载环境变量
dotenv.config();

export class DocumentGenerationService {
    private readonly apiKey: string;
    private readonly apiUrl: string = 'https://api.deepseek.com/v1/chat/completions';

    constructor() {
        this.apiKey = process.env.DEEPSEEK_API_KEY || '';
        console.log('初始化DocumentGenerationService，API Key:', this.apiKey ? '已设置' : '未设置');
        if (!this.apiKey) {
            console.error('DEEPSEEK_API_KEY未设置，请检查.env文件');
            throw new Error('DEEPSEEK_API_KEY未设置');
        }
    }

    private async generateContent(prompt: string): Promise<string> {
        try {
            console.log('发送到 DeepSeek API 的提示:', prompt);
            console.log('使用API Key:', this.apiKey.substring(0, 5) + '...');
            
            const response = await axios.post(
                this.apiUrl,
                {
                    model: 'deepseek-chat',
                    messages: [
                        {
                            role: 'user',
                            content: prompt
                        }
                    ],
                    temperature: 0.7,
                    max_tokens: 2000
                },
                {
                    headers: {
                        'Authorization': `Bearer ${this.apiKey}`,
                        'Content-Type': 'application/json',
                        'Accept': 'application/json'
                    }
                }
            );

            console.log('DeepSeek API 响应状态:', response.status);
            console.log('DeepSeek API 响应数据:', response.data);
            
            if (!response.data.choices || !response.data.choices[0] || !response.data.choices[0].message) {
                throw new Error('API响应格式错误');
            }
            
            return response.data.choices[0].message.content;
        } catch (error: any) {
            console.error('调用 DeepSeek API 失败:', error.response?.data || error.message);
            console.error('错误详情:', {
                status: error.response?.status,
                statusText: error.response?.statusText,
                data: error.response?.data,
                message: error.message,
                stack: error.stack
            });
            throw new Error('生成内容失败: ' + (error.response?.data?.error?.message || error.message));
        }
    }

    public async generateWordContent(company: Company, recommendations: AIRecommendation[]): Promise<string> {
        if (!company || !recommendations || !Array.isArray(recommendations)) {
            throw new Error('缺少必要的参数或参数格式错误');
        }

        const prompt = `请根据以下公司信息和AI建议，生成一份专业的Word文档内容，使用Markdown格式：

公司信息：
- 名称：${company.name || '未提供'}
- 创始人：${company.founder?.name || '未提供'}（${company.founder?.background || '未提供背景信息'}）
- 创始人观点：${company.founder?.views?.join('；') || '未提供'}
- 高管团队：
${company.executives?.map(exec => `  - ${exec.name}（${exec.position}）：${exec.views?.join('；') || '未提供'}`).join('\n') || '未提供'}
- 公司描述：${company.description || '未提供'}
- 行业：${company.industry || '未提供'}
- 规模：${company.size || '未提供'}
- 员工数量：${company.employeeCount || '未提供'}
- 位置：${company.location || '未提供'}
- 成立时间：${company.founded || '未提供'}
- 网站：${company.website || '未提供'}
- 业务痛点：${company.businessPainPoints?.join('；') || '未提供'}
- AI数字化需求：${company.aiDigitalNeeds?.join('；') || '未提供'}

AI建议：
${recommendations.map((rec, index) => `
${index + 1}. ${rec.scenario || '未提供场景'}
   - 解决方案：${rec.solution || '未提供'}
   - 好处：${rec.benefits?.join('；') || '未提供'}
   - 实施步骤：${rec.implementation || '未提供'}
   - 预期影响：
     - 效率提升：${rec.predictedImpact?.efficiency || 0}%
     - 成本降低：${rec.predictedImpact?.costReduction || 0}%
     - 投资回报周期：${rec.predictedImpact?.roiMonths || 0}个月
`).join('\n')}

请生成一个结构清晰、专业的文档，包含以下部分：
1. 公司概况
2. 业务痛点分析
3. AI数字化需求分析
4. AI解决方案建议
5. 实施计划
6. 预期效果

使用Markdown格式，包含适当的标题层级和列表。`;

        return this.generateContent(prompt);
    }

    public async generatePPTContent(company: Company, recommendations: AIRecommendation[]): Promise<string> {
        if (!company || !recommendations || !Array.isArray(recommendations)) {
            throw new Error('缺少必要的参数或参数格式错误');
        }

        const prompt = `请根据以下公司信息和AI建议，生成一份专业的PPT内容大纲，使用Markdown格式：

公司信息：
- 名称：${company.name || '未提供'}
- 创始人：${company.founder?.name || '未提供'}（${company.founder?.background || '未提供背景信息'}）
- 创始人观点：${company.founder?.views?.join('；') || '未提供'}
- 高管团队：
${company.executives?.map(exec => `  - ${exec.name}（${exec.position}）：${exec.views?.join('；') || '未提供'}`).join('\n') || '未提供'}
- 公司描述：${company.description || '未提供'}
- 行业：${company.industry || '未提供'}
- 规模：${company.size || '未提供'}
- 员工数量：${company.employeeCount || '未提供'}
- 位置：${company.location || '未提供'}
- 成立时间：${company.founded || '未提供'}
- 网站：${company.website || '未提供'}
- 业务痛点：${company.businessPainPoints?.join('；') || '未提供'}
- AI数字化需求：${company.aiDigitalNeeds?.join('；') || '未提供'}

AI建议：
${recommendations.map((rec, index) => `
${index + 1}. ${rec.scenario || '未提供场景'}
   - 解决方案：${rec.solution || '未提供'}
   - 好处：${rec.benefits?.join('；') || '未提供'}
   - 实施步骤：${rec.implementation || '未提供'}
   - 预期影响：
     - 效率提升：${rec.predictedImpact?.efficiency || 0}%
     - 成本降低：${rec.predictedImpact?.costReduction || 0}%
     - 投资回报周期：${rec.predictedImpact?.roiMonths || 0}个月
`).join('\n')}

请生成一个结构清晰、专业的PPT大纲，包含以下幻灯片：
1. 封面（标题和公司名称）
2. 公司概况
3. 业务痛点分析
4. AI数字化需求分析
5. AI解决方案建议
6. 实施计划
7. 预期效果
8. 总结

每张幻灯片使用Markdown格式，包含标题和要点列表。`;

        return this.generateContent(prompt);
    }
} 