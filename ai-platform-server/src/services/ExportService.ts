import { Company } from '../entities/Company';
import { AIRecommendation } from '../entities/AIRecommendation';
import * as docx from 'docx';
import * as pptxgen from 'pptxgenjs';
import { Response } from 'express';

export class ExportService {
    public async exportToWord(company: Company, recommendations: AIRecommendation[], res: Response) {
        try {
            console.log('开始导出Word文档，公司:', company.name);
            
            if (!company || !recommendations || !Array.isArray(recommendations)) {
                console.error('参数验证失败:', {
                    hasCompany: !!company,
                    hasRecommendations: !!recommendations,
                    isArray: Array.isArray(recommendations)
                });
                throw new Error('缺少必要的参数或参数格式错误');
            }

            // 验证公司必需字段
            if (!company.name || !company.founder || !company.executives) {
                console.error('公司数据缺少必需字段:', {
                    hasName: !!company.name,
                    hasFounder: !!company.founder,
                    hasExecutives: !!company.executives
                });
                throw new Error('公司数据缺少必需字段: name, founder, executives');
            }

            console.log('公司数据:', JSON.stringify(company, null, 2));
            console.log('推荐方案数据:', JSON.stringify(recommendations, null, 2));

            const doc = new docx.Document({
                sections: [{
                    properties: {},
                    children: [
                        new docx.Paragraph({
                            text: `${company.name} AI解决方案`,
                            heading: docx.HeadingLevel.HEADING_1,
                            spacing: { after: 200 },
                        }),
                        
                        // 公司基本信息
                        new docx.Paragraph({
                            text: `公司基本信息`,
                            heading: docx.HeadingLevel.HEADING_2,
                            spacing: { after: 200 },
                        }),
                        new docx.Paragraph({
                            children: [
                                new docx.TextRun({ text: `行业：${company.industry || '未知'}\n`, break: 1 }),
                                new docx.TextRun({ text: `规模：${company.size || '未知'}\n`, break: 1 }),
                                new docx.TextRun({ text: `员工人数：${company.employeeCount || '未知'}\n`, break: 1 }),
                                new docx.TextRun({ text: `地址：${company.location || '未知'}\n`, break: 1 }),
                                new docx.TextRun({ text: `成立时间：${company.founded || '未知'}\n`, break: 1 }),
                                new docx.TextRun({ text: `网站：${company.website || '未知'}`, break: 1 }),
                            ],
                            spacing: { after: 200 },
                        }),

                        // 公司简介
                        new docx.Paragraph({
                            text: `公司简介`,
                            heading: docx.HeadingLevel.HEADING_2,
                            spacing: { after: 200 },
                        }),
                        new docx.Paragraph({
                            text: company.description || '',
                            spacing: { after: 200 },
                        }),

                        // 创始人信息
                        new docx.Paragraph({
                            text: `创始人信息`,
                            heading: docx.HeadingLevel.HEADING_2,
                            spacing: { after: 200 },
                        }),
                        new docx.Paragraph({
                            children: [
                                new docx.TextRun({ text: `姓名：${company.founder.name}\n`, break: 1 }),
                                new docx.TextRun({ text: `背景：${company.founder.background || ''}\n`, break: 1 }),
                                new docx.TextRun({ text: '主要观点：\n', break: 1 }),
                                ...(company.founder.views || []).map(view => 
                                    new docx.TextRun({ text: `• ${view}`, break: 1 })
                                ),
                            ],
                            spacing: { after: 200 },
                        }),

                        // 高管团队
                        new docx.Paragraph({
                            text: `高管团队`,
                            heading: docx.HeadingLevel.HEADING_2,
                            spacing: { after: 200 },
                        }),
                        ...(company.executives || []).map(exec => 
                            new docx.Paragraph({
                                children: [
                                    new docx.TextRun({ text: `姓名：${exec.name}\n`, break: 1 }),
                                    new docx.TextRun({ text: `职位：${exec.position || '未知'}\n`, break: 1 }),
                                    new docx.TextRun({ text: '主要观点：\n', break: 1 }),
                                    ...(exec.views || []).map(view => 
                                        new docx.TextRun({ text: `• ${view}`, break: 1 })
                                    ),
                                ],
                                spacing: { after: 200 },
                            })
                        ),

                        // 业务痛点
                        new docx.Paragraph({
                            text: `业务痛点`,
                            heading: docx.HeadingLevel.HEADING_2,
                            spacing: { after: 200 },
                        }),
                        new docx.Paragraph({
                            children: (company.businessPainPoints || []).map(painPoint => 
                                new docx.TextRun({
                                    text: `• ${painPoint}`,
                                    break: 1,
                                })
                            ),
                            spacing: { after: 200 },
                        }),

                        // AI数字化需求
                        new docx.Paragraph({
                            text: `AI数字化需求`,
                            heading: docx.HeadingLevel.HEADING_2,
                            spacing: { after: 200 },
                        }),
                        new docx.Paragraph({
                            children: (company.aiDigitalNeeds || []).map(need => 
                                new docx.TextRun({
                                    text: `• ${need}`,
                                    break: 1,
                                })
                            ),
                            spacing: { after: 200 },
                        }),

                        // AI解决方案
                        new docx.Paragraph({
                            text: `AI解决方案`,
                            heading: docx.HeadingLevel.HEADING_2,
                            spacing: { after: 200 },
                        }),
                        ...recommendations.map(rec => [
                            new docx.Paragraph({
                                text: rec.scenario,
                                heading: docx.HeadingLevel.HEADING_3,
                                spacing: { after: 200 },
                            }),
                            new docx.Paragraph({
                                text: '解决方案',
                                heading: docx.HeadingLevel.HEADING_4,
                                spacing: { after: 200 },
                            }),
                            new docx.Paragraph({
                                text: rec.solution,
                                spacing: { after: 200 },
                            }),
                            new docx.Paragraph({
                                text: '预期收益',
                                heading: docx.HeadingLevel.HEADING_4,
                                spacing: { after: 200 },
                            }),
                            new docx.Paragraph({
                                children: (rec.benefits || []).map(benefit => 
                                    new docx.TextRun({
                                        text: `• ${benefit}`,
                                        break: 1,
                                    })
                                ),
                                spacing: { after: 200 },
                            }),
                            new docx.Paragraph({
                                text: '实施步骤',
                                heading: docx.HeadingLevel.HEADING_4,
                                spacing: { after: 200 },
                            }),
                            new docx.Paragraph({
                                text: rec.implementation,
                                spacing: { after: 200 },
                            }),
                        ]).flat(),
                    ],
                }],
            });

            console.log('正在生成Word文档...');
            const buffer = await docx.Packer.toBuffer(doc);
            
            console.log('设置响应头...');
            res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
            const timestamp = new Date().getTime();
            const fileName = encodeURIComponent(`${company.name}_AI解决方案_${timestamp}.docx`);
            res.setHeader('Content-Disposition', `attachment; filename*=UTF-8''${fileName}`);
            
            console.log('发送文件...');
            res.send(buffer);
            console.log('Word文档导出完成');
        } catch (error: any) {
            console.error('导出Word失败:', error);
            console.error('错误堆栈:', error.stack);
            if (!res.headersSent) {
                res.status(500).json({ 
                    error: '导出Word失败', 
                    message: error.message,
                    stack: error.stack
                });
            }
        }
    }

    public async exportToPPT(company: Company, recommendations: AIRecommendation[], res: Response) {
        try {
            console.log('开始导出PPT，公司:', company.name);
            
            if (!company || !recommendations || !Array.isArray(recommendations)) {
                throw new Error('缺少必要的参数或参数格式错误');
            }

            console.log('公司数据:', JSON.stringify(company, null, 2));
            console.log('推荐方案数据:', JSON.stringify(recommendations, null, 2));

            const pptx = new pptxgen.default();
            
            // 标题页
            const titleSlide = pptx.addSlide();
            titleSlide.addText(`${company.name} AI解决方案`, {
                x: 1,
                y: 1,
                w: '80%',
                h: 1,
                fontSize: 44,
                color: '363636',
                align: 'center',
            });

            // 公司基本信息页
            const basicInfoSlide = pptx.addSlide();
            basicInfoSlide.addText('公司基本信息', {
                x: 1,
                y: 0.5,
                w: '80%',
                h: 0.5,
                fontSize: 32,
                color: '363636',
            });
            basicInfoSlide.addText([
                { text: `行业：${company.industry || '未知'}`, options: { bullet: true } },
                { text: `规模：${company.size || '未知'}`, options: { bullet: true } },
                { text: `员工人数：${company.employeeCount || '未知'}`, options: { bullet: true } },
                { text: `地址：${company.location || '未知'}`, options: { bullet: true } },
                { text: `成立时间：${company.founded || '未知'}`, options: { bullet: true } },
                { text: `网站：${company.website || '未知'}`, options: { bullet: true } },
            ], {
                x: 1,
                y: 1.5,
                w: '80%',
                h: 2,
                fontSize: 18,
                color: '363636',
                bulletFontSize: 18,
            });

            // 公司简介页
            const companySlide = pptx.addSlide();
            companySlide.addText('公司简介', {
                x: 1,
                y: 0.5,
                w: '80%',
                h: 0.5,
                fontSize: 32,
                color: '363636',
            });
            companySlide.addText(company.description || '', {
                x: 1,
                y: 1.5,
                w: '80%',
                h: 2,
                fontSize: 18,
                color: '363636',
            });

            // 创始人信息页
            const founderSlide = pptx.addSlide();
            founderSlide.addText('创始人信息', {
                x: 1,
                y: 0.5,
                w: '80%',
                h: 0.5,
                fontSize: 32,
                color: '363636',
            });
            founderSlide.addText([
                { text: `姓名：${company.founder.name}`, options: { breakLine: true } },
                { text: `背景：${company.founder.background || ''}`, options: { breakLine: true } },
                { text: '主要观点：', options: { breakLine: true } },
                ...(company.founder.views || []).map(view => ({
                    text: view,
                    options: { bullet: true, breakLine: true }
                }))
            ], {
                x: 1,
                y: 1.5,
                w: '80%',
                h: 2,
                fontSize: 18,
                color: '363636',
                bulletFontSize: 18,
            });

            // 高管团队页
            for (const exec of (company.executives || [])) {
                const execSlide = pptx.addSlide();
                execSlide.addText('高管团队', {
                    x: 1,
                    y: 0.5,
                    w: '80%',
                    h: 0.5,
                    fontSize: 32,
                    color: '363636',
                });
                execSlide.addText([
                    { text: `姓名：${exec.name}`, options: { breakLine: true } },
                    { text: `职位：${exec.position || '未知'}`, options: { breakLine: true } },
                    { text: '主要观点：', options: { breakLine: true } },
                    ...(exec.views || []).map(view => ({
                        text: view,
                        options: { bullet: true, breakLine: true }
                    }))
                ], {
                    x: 1,
                    y: 1.5,
                    w: '80%',
                    h: 2,
                    fontSize: 18,
                    color: '363636',
                    bulletFontSize: 18,
                });
            }

            // 业务痛点页
            const painPointsSlide = pptx.addSlide();
            painPointsSlide.addText('业务痛点', {
                x: 1,
                y: 0.5,
                w: '80%',
                h: 0.5,
                fontSize: 32,
                color: '363636',
            });
            if (company.businessPainPoints && company.businessPainPoints.length > 0) {
                painPointsSlide.addText(company.businessPainPoints.map(point => ({
                    text: point,
                    options: { bullet: true, breakLine: true }
                })), {
                    x: 1,
                    y: 1.5,
                    w: '80%',
                    h: 2,
                    fontSize: 18,
                    color: '363636',
                    bulletFontSize: 18,
                });
            }

            // AI数字化需求页
            const needsSlide = pptx.addSlide();
            needsSlide.addText('AI数字化需求', {
                x: 1,
                y: 0.5,
                w: '80%',
                h: 0.5,
                fontSize: 32,
                color: '363636',
            });
            if (company.aiDigitalNeeds && company.aiDigitalNeeds.length > 0) {
                needsSlide.addText(company.aiDigitalNeeds.map(need => ({
                    text: need,
                    options: { bullet: true, breakLine: true }
                })), {
                    x: 1,
                    y: 1.5,
                    w: '80%',
                    h: 2,
                    fontSize: 18,
                    color: '363636',
                    bulletFontSize: 18,
                });
            }

            // 解决方案页
            for (const rec of recommendations) {
                const solutionSlide = pptx.addSlide();
                solutionSlide.addText(rec.scenario, {
                    x: 1,
                    y: 0.5,
                    w: '80%',
                    h: 0.5,
                    fontSize: 32,
                    color: '363636',
                });
                solutionSlide.addText('解决方案', {
                    x: 1,
                    y: 1.5,
                    w: '80%',
                    h: 0.5,
                    fontSize: 24,
                    color: '363636',
                });
                solutionSlide.addText(rec.solution, {
                    x: 1,
                    y: 2,
                    w: '80%',
                    h: 1,
                    fontSize: 18,
                    color: '363636',
                });
                solutionSlide.addText('预期收益', {
                    x: 1,
                    y: 3,
                    w: '80%',
                    h: 0.5,
                    fontSize: 24,
                    color: '363636',
                });
                if (rec.benefits && rec.benefits.length > 0) {
                    solutionSlide.addText(rec.benefits.map(benefit => ({
                        text: benefit,
                        options: { bullet: true, breakLine: true }
                    })), {
                        x: 1,
                        y: 3.5,
                        w: '80%',
                        h: 1,
                        fontSize: 18,
                        color: '363636',
                        bulletFontSize: 18,
                    });
                }
                
                if (rec.implementation) {
                    solutionSlide.addText('实施步骤', {
                        x: 1,
                        y: 4.5,
                        w: '80%',
                        h: 0.5,
                        fontSize: 24,
                        color: '363636',
                    });
                    solutionSlide.addText(rec.implementation, {
                        x: 1,
                        y: 5,
                        w: '80%',
                        h: 1,
                        fontSize: 18,
                        color: '363636',
                    });
                }
            }

            console.log('正在生成PPT...');
            const buffer = await pptx.write({ outputType: 'nodebuffer' });
            
            console.log('设置响应头...');
            res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.presentationml.presentation');
            const timestamp = new Date().getTime();
            const fileName = encodeURIComponent(`${company.name}_AI解决方案_${timestamp}.pptx`);
            res.setHeader('Content-Disposition', `attachment; filename*=UTF-8''${fileName}`);
            
            console.log('发送文件...');
            res.send(buffer);
            console.log('PPT导出完成');
        } catch (error: any) {
            console.error('导出PPT失败:', error);
            console.error('错误堆栈:', error.stack);
            if (!res.headersSent) {
                res.status(500).json({ 
                    error: '导出PPT失败', 
                    message: error.message,
                    stack: error.stack
                });
            }
        }
    }
} 