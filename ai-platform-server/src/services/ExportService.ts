import { Company } from '../entities/Company';
import { AIRecommendation } from '../entities/AIRecommendation';
import { Document, Paragraph, TextRun, Packer, HeadingLevel } from 'docx';
import * as pptxgen from 'pptxgenjs';
import { Response } from 'express';
import { DocumentGenerationService } from './DocumentGenerationService';
import { marked } from 'marked';

export class ExportService {
    private documentGenerationService: DocumentGenerationService;

    constructor() {
        this.documentGenerationService = new DocumentGenerationService();
    }

    private convertMarkdownToDocx(content: string): Document {
        try {
            console.log('开始转换Markdown为Word文档');
            console.log('Markdown内容:', content);

            // 解析 Markdown
            const tokens = marked.lexer(content);
            console.log('解析的Markdown标记:', tokens);
            
            const paragraphs: Paragraph[] = [];
            
            for (const token of tokens) {
                console.log('处理标记:', token.type);
                switch (token.type) {
                    case 'heading':
                        paragraphs.push(
                            new Paragraph({
                                text: token.text,
                                heading: token.depth === 1 ? HeadingLevel.HEADING_1 :
                                        token.depth === 2 ? HeadingLevel.HEADING_2 :
                                        token.depth === 3 ? HeadingLevel.HEADING_3 :
                                        token.depth === 4 ? HeadingLevel.HEADING_4 :
                                        HeadingLevel.HEADING_5,
                                spacing: { after: 200 },
                            })
                        );
                        break;
                    case 'paragraph':
                        paragraphs.push(
                            new Paragraph({
                                text: token.text,
                                spacing: { after: 200 },
                            })
                        );
                        break;
                    case 'list':
                        if (!token.items || !Array.isArray(token.items)) {
                            console.warn('列表项为空或不是数组');
                            break;
                        }
                        const items = token.items.map(item => 
                            new Paragraph({
                                children: [
                                    new TextRun({ text: '• ', bold: true }),
                                    new TextRun({ text: item.text || '' }),
                                ],
                                spacing: { after: 100 },
                            })
                        );
                        paragraphs.push(...items);
                        break;
                    default:
                        console.warn('未处理的标记类型:', token.type);
                }
            }

            console.log('生成的段落数量:', paragraphs.length);

            // 创建文档
            const doc = new Document({
                sections: [
                    {
                        properties: {},
                        children: paragraphs,
                    },
                ],
            });

            console.log('Word文档转换完成');
            return doc;
        } catch (error: any) {
            console.error('转换Markdown为Word文档失败:', error);
            console.error('错误堆栈:', error.stack);
            throw new Error('转换Markdown为Word文档失败: ' + error.message);
        }
    }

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

            // 生成文档内容
            const content = await this.documentGenerationService.generateWordContent(company, recommendations);
            console.log('生成的Markdown内容:', content);
            
            // 创建文档
            const doc = this.convertMarkdownToDocx(content);

            console.log('正在生成Word文档...');
            const buffer = await Packer.toBuffer(doc);
            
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

            // 生成PPT内容
            const content = await this.documentGenerationService.generatePPTContent(company, recommendations);
            console.log('生成的Markdown内容:', content);
            
            // 创建PPT
            const pptx = new pptxgen.default();
            
            // 解析内容并创建幻灯片
            const slides = content.split('\n\n');
            slides.forEach(slideContent => {
                const slide = pptx.addSlide();
                const lines = slideContent.split('\n');
                const title = lines[0].replace(/^#+\s*/, ''); // 移除 Markdown 标题标记
                const points = lines.slice(1).filter(line => line.trim());
                
                slide.addText(title, {
                    x: 1,
                    y: 0.5,
                    w: '80%',
                    h: 0.5,
                    fontSize: 32,
                    color: '363636',
                });
                
                if (points.length > 0) {
                    slide.addText(points.map(point => ({
                        text: point.replace(/^-\s*/, ''), // 移除 Markdown 列表标记
                        options: { bullet: true, breakLine: true }
                    })), {
                        x: 1,
                        y: 1.5,
                        w: '80%',
                        h: 2,
                        fontSize: 18,
                        color: '363636',
                    });
                }
            });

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