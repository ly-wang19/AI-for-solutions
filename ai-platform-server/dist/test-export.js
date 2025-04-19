"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const NewExportService_1 = require("./services/NewExportService");
const CompanyService_1 = require("./services/CompanyService");
const AIRecommendationService_1 = require("./services/AIRecommendationService");
const PPTAgentService_1 = require("./services/PPTAgentService");
const data_source_1 = require("./config/data-source");
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
async function testExport() {
    try {
        // 初始化数据库连接
        console.log('初始化数据库连接...');
        await data_source_1.AppDataSource.initialize();
        console.log('数据库连接已初始化');
        // 创建服务实例
        const exportService = new NewExportService_1.NewExportService();
        const companyService = new CompanyService_1.CompanyService();
        const recommendationService = new AIRecommendationService_1.AIRecommendationService();
        const pptAgentService = new PPTAgentService_1.PPTAgentService();
        // 获取测试数据
        console.log('获取测试数据...');
        const company = await companyService.getCompanyByName('牧原股份');
        if (!company) {
            throw new Error('未找到公司数据');
        }
        console.log('已获取公司数据');
        const recommendations = await recommendationService.getRecommendations('牧原股份');
        if (!recommendations || recommendations.length === 0) {
            throw new Error('未找到推荐方案数据');
        }
        console.log('已获取推荐方案数据');
        // 创建输出目录
        const outputDir = path.join(__dirname, '../output');
        if (!fs.existsSync(outputDir)) {
            fs.mkdirSync(outputDir, { recursive: true });
        }
        // 测试Word导出
        try {
            console.log('测试Word导出...');
            const wordOutputPath = path.join(outputDir, `test_word.docx`);
            await exportService.exportToWord(company, recommendations, {
                setHeader: () => { },
                send: (buffer) => {
                    fs.writeFileSync(wordOutputPath, buffer);
                    console.log('Word文档已保存至:', wordOutputPath);
                },
                status: () => ({ json: () => { } })
            });
        }
        catch (error) {
            console.error('Word导出失败:', error);
        }
        // 测试PPT导出（使用PPTAgent）
        try {
            console.log('测试PPT导出（使用PPTAgent）...');
            const pptOutputPath = path.join(outputDir, `test_ppt_agent.pptx`);
            // 准备数据
            const data = {
                company: {
                    name: company.name,
                    industry: company.industry,
                    size: company.size
                },
                recommendations: recommendations.map(rec => ({
                    title: rec.title,
                    scenario: rec.scenario,
                    solution: rec.solution,
                    benefits: rec.benefits
                }))
            };
            await pptAgentService.generatePPT(data, pptOutputPath);
            console.log('PPT文档已保存至:', pptOutputPath);
        }
        catch (error) {
            console.error('PPT导出失败:', error);
        }
        // 测试原始PPT导出
        try {
            console.log('测试原始PPT导出...');
            const pptOutputPath = path.join(outputDir, `test_ppt.pptx`);
            await exportService.exportToPPT(company, recommendations, {
                setHeader: () => { },
                send: (buffer) => {
                    fs.writeFileSync(pptOutputPath, buffer);
                    console.log('PPT文档已保存至:', pptOutputPath);
                },
                status: () => ({ json: () => { } })
            });
        }
        catch (error) {
            console.error('PPT导出失败:', error);
        }
        console.log('测试完成！');
        // 关闭数据库连接
        await data_source_1.AppDataSource.destroy();
        console.log('数据库连接已关闭');
        process.exit(0);
    }
    catch (error) {
        console.error('测试失败:', error);
        // 确保关闭数据库连接
        if (data_source_1.AppDataSource.isInitialized) {
            await data_source_1.AppDataSource.destroy();
            console.log('数据库连接已关闭');
        }
        process.exit(1);
    }
}
testExport();
//# sourceMappingURL=test-export.js.map