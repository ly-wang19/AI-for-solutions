import { NewExportService } from './services/NewExportService';
import { CompanyService } from './services/CompanyService';
import { AIRecommendationService } from './services/AIRecommendationService';
import { PPTAgentService } from './services/PPTAgentService';
import { AppDataSource } from './config/data-source';
import * as fs from 'fs';
import * as path from 'path';

async function testExport() {
    try {
        // 初始化数据库连接
        console.log('初始化数据库连接...');
        await AppDataSource.initialize();
        console.log('数据库连接已初始化');

        // 创建服务实例
        const exportService = new NewExportService();
        const companyService = new CompanyService();
        const recommendationService = new AIRecommendationService();
        const pptAgentService = new PPTAgentService();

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
                setHeader: () => {},
                send: (buffer: Buffer) => {
                    fs.writeFileSync(wordOutputPath, buffer);
                    console.log('Word文档已保存至:', wordOutputPath);
                },
                status: () => ({ json: () => {} })
            } as any);
        } catch (error) {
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
        } catch (error) {
            console.error('PPT导出失败:', error);
        }

        // 测试原始PPT导出
        try {
            console.log('测试原始PPT导出...');
            const pptOutputPath = path.join(outputDir, `test_ppt.pptx`);
            await exportService.exportToPPT(company, recommendations, {
                setHeader: () => {},
                send: (buffer: Buffer) => {
                    fs.writeFileSync(pptOutputPath, buffer);
                    console.log('PPT文档已保存至:', pptOutputPath);
                },
                status: () => ({ json: () => {} })
            } as any);
        } catch (error) {
            console.error('PPT导出失败:', error);
        }

        console.log('测试完成！');
        
        // 关闭数据库连接
        await AppDataSource.destroy();
        console.log('数据库连接已关闭');
        
        process.exit(0);
    } catch (error) {
        console.error('测试失败:', error);
        // 确保关闭数据库连接
        if (AppDataSource.isInitialized) {
            await AppDataSource.destroy();
            console.log('数据库连接已关闭');
        }
        process.exit(1);
    }
}

testExport(); 