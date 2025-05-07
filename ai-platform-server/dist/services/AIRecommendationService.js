"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AIRecommendationService = void 0;
const CompanyService_1 = require("./CompanyService");
class AIRecommendationService {
    constructor() {
        this.companyService = new CompanyService_1.CompanyService();
    }
    async getRecommendations(companyName) {
        try {
            // 1. 首先检查数据库中是否已有推荐
            const existingRecommendations = await this.companyService.getCompanyRecommendations(companyName);
            if (existingRecommendations && existingRecommendations.length > 0) {
                console.log(`从数据库获取AI推荐: ${companyName}`);
                return existingRecommendations;
            }
            console.log(`开始生成AI推荐: ${companyName}`);
            // 2. 如果没有推荐，则执行推荐生成流程
            const recommendations = await this.generateRecommendations(companyName);
            // 3. 保存到数据库
            const company = await this.companyService.getCompanyByName(companyName);
            if (!company) {
                throw new Error(`公司 ${companyName} 不存在`);
            }
            await this.companyService.saveRecommendations(companyName, recommendations);
            console.log(`AI推荐已保存到数据库: ${companyName}`);
            return await this.companyService.getCompanyRecommendations(companyName);
        }
        catch (error) {
            console.error('获取AI推荐失败:', error);
            throw error;
        }
    }
    async generateRecommendations(companyName) {
        const company = await this.companyService.getCompanyByName(companyName);
        if (!company) {
            throw new Error(`公司 ${companyName} 不存在`);
        }
        // 生成推荐方案
        const recommendations = [
            {
                id: `AI-REC-${company.id}-001`,
                recommendationId: 'AI-OPT-001',
                scenario: '智能客服优化',
                solution: '部署基于大语言模型的智能客服系统',
                benefits: ['提高客服效率', '降低人工成本', '提升客户满意度'],
                implementation: '1. 数据准备\n2. 模型训练\n3. 系统集成\n4. 测试部署',
                predictedImpact: {
                    efficiency: 0.3,
                    costReduction: 0.25,
                    roiMonths: 6
                },
                confidence: 0.85
            }
        ];
        console.log('生成的推荐方案:', recommendations);
        return recommendations;
    }
}
exports.AIRecommendationService = AIRecommendationService;
//# sourceMappingURL=AIRecommendationService.js.map