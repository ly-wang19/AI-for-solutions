import { Company } from '../entities/Company';
import { AIRecommendation } from '../entities/AIRecommendation';
import { Response } from 'express';
import { spawn } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';
import { marked } from 'marked';
import { PPTAgentService, PPTGenerationData } from './PPTAgentService';
import { DocumentGenerationService } from './DocumentGenerationService';
import { Document, BorderStyle, Packer, AlignmentType, Paragraph, TextRun, HeadingLevel, SectionType } from 'docx';
import axios from 'axios';
import WebSocket from 'ws';
import FormData from 'form-data';
// import { AlignmentType } from 'docx';
// import htmlDocx from 'html-docx-js';

export class NewExportService {
    private readonly TEMPLATE_DIR = path.join(__dirname, '../../templates');
    private readonly OUTPUT_DIR = path.join(__dirname, '../../output');
    private pptAgentService: PPTAgentService;
    private documentGenerationService: DocumentGenerationService;

    constructor() {
        // 确保目录存在
        if (!fs.existsSync(this.TEMPLATE_DIR)) {
            fs.mkdirSync(this.TEMPLATE_DIR, { recursive: true });
        }
        if (!fs.existsSync(this.OUTPUT_DIR)) {
            fs.mkdirSync(this.OUTPUT_DIR, { recursive: true });
        }
        this.pptAgentService = new PPTAgentService();
        this.documentGenerationService = new DocumentGenerationService();
    }

    public async exportToWord(company: Company, recommendations: AIRecommendation[], res: Response): Promise<void> {
        try {
            console.log('开始导出 Word 文档...');

            // 1. 获取结构化内容
            const sections = await this.documentGenerationService.generateWordContent(company, recommendations);

            // 2. 创建带样式的Word文档
            const doc = new Document({
                styles: {
                    paragraphStyles: [
                        {
                            id: "Normal",
                            name: "Normal",
                            run: {
                                size: 24, // 12pt
                                font: "Microsoft YaHei"
                            },
                            paragraph: {
                                spacing: { line: 276 }, // 1.15倍行距
                            }
                        },
                        {
                            id: "Heading1",
                            name: "Heading 1",
                            run: {
                                size: 36, // 18pt
                                bold: true,
                                color: "2E74B5",
                                font: "Microsoft YaHei"
                            },
                            paragraph: {
                                spacing: { before: 480, after: 240 },
                                alignment: AlignmentType.CENTER
                            }
                        },
                        {
                            id: "Heading2",
                            name: "Heading 2",
                            run: {
                                size: 30, // 15pt
                                bold: true,
                                color: "2E74B5",
                                font: "Microsoft YaHei"
                            },
                            paragraph: {
                                spacing: { before: 360, after: 180 },
                                border: { bottom: { color: "2E74B5", space: 1, style: BorderStyle.SINGLE, size: 6 } }
                            }
                        },
                        {
                            id: "Heading3",
                            name: "Heading 3",
                            run: {
                                size: 26, // 13pt
                                bold: true,
                                font: "Microsoft YaHei"
                            },
                            paragraph: {
                                spacing: { before: 240, after: 120 }
                            }
                        }
                    ]
                },
                numbering: {
                    config: [
                        {
                            reference: "numbered-list",
                            levels: [
                                {
                                    level: 0,
                                    format: "decimal",
                                    text: "%1.",
                                    alignment: AlignmentType.START,
                                    style: {
                                        paragraph: {
                                            indent: { left: 720, hanging: 260 }
                                        }
                                    }
                                }
                            ]
                        }
                    ]
                },
                sections: [
                    {
                        properties: {
                            page: {
                                margin: {
                                    top: 1440,    // 2.54厘米
                                    right: 1440,
                                    bottom: 1440,
                                    left: 1440,
                                    header: 720,
                                    footer: 720
                                }
                            }
                        },
                        children: [
                            // 封面页
                            new Paragraph({
                                text: company.name,
                                heading: HeadingLevel.HEADING_1,
                                spacing: { after: 600 }
                            }),
                            new Paragraph({
                                text: "AI数字化解决方案建议书",
                                heading: HeadingLevel.HEADING_1,
                                spacing: { after: 800 }
                            }),
                            new Paragraph({
                                text: `生成日期: ${new Date().toLocaleDateString()}`,
                                alignment: AlignmentType.CENTER,
                                spacing: { after: 1200 }
                            }),
                            
                            // 动态生成各章节
                            ...sections.flatMap(section => {
                                const headingLevel = section.level === 1 
                                    ? HeadingLevel.HEADING_1 
                                    : section.level === 2 
                                        ? HeadingLevel.HEADING_2 
                                        : HeadingLevel.HEADING_3;
                                
                                return [
                                    new Paragraph({
                                        text: section.title,
                                        heading: headingLevel,
                                        pageBreakBefore: section.level === 1
                                    }),
                                    ...section.content.map(content => 
                                        new Paragraph({
                                            text: content,
                                            spacing: { after: 100 }
                                        })
                                    )
                                ];
                            })
                        ]
                    }
                ]
            });

            // 3. 生成文档
            const buffer = await Packer.toBuffer(doc);

            // 4. 发送文件
            const fileName = `${company.name}_AI解决方案建议书_${Date.now()}.docx`;
            res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
            res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(fileName)}"`);
            res.send(buffer);

            console.log('Word 文档导出完成');
        } catch (error) {
            console.error('导出 Word 文档失败:', error);
            throw error;
        }
    }

    public async exportToPPT(company: Company, recommendations: AIRecommendation[], res: Response): Promise<void> {
        try {
            console.log('开始导出PPT文档...');
            
            // 1. 准备数据
            const content = await this.documentGenerationService.generatePPTContent(company, recommendations);
            console.log('生成的PPT内容:', content);

            // 2. 调用PPTAgent API创建任务
            const formData = new FormData();
            formData.append('content', content);
            formData.append('numberOfPages', '15');  // 根据内容长度调整
            formData.append('selectedModel', 'deepseek');

            // 添加默认PPT模板（如果有的话）
            const templatePath = path.join(this.TEMPLATE_DIR, 'solution_template.pptx');
            if (fs.existsSync(templatePath)) {
                const templateFile = fs.readFileSync(templatePath);
                formData.append('pptxFile', templateFile, {
                    filename: 'solution_template.pptx',
                    contentType: 'application/vnd.openxmlformats-officedocument.presentationml.presentation'
                });
            }

            console.log('正在调用PPTAgent API...');
            const response = await axios.post('http://localhost:9297/api/upload', formData, {
                headers: {
                    ...formData.getHeaders(),
                    'Accept': 'application/json',
                }
            });

            const taskId = response.data.task_id;
            console.log('获取到任务ID:', taskId);

            // 3. 通过WebSocket监听生成进度
            console.log('开始监听生成进度...');
            return new Promise((resolve, reject) => {
                const ws = new WebSocket(`ws://localhost:9297/wsapi/${taskId}`);
                
                let timeoutId = setTimeout(() => {
                    ws.close();
                    reject(new Error('PPT生成超时'));
                }, 300000); // 5分钟超时

                ws.on('message', async (data) => {
                    const message = JSON.parse(data.toString());
                    console.log(`生成进度: ${message.progress}%, 状态: ${message.status}`);

                    // 当进度为100%时，下载生成的PPT
                    if (message.progress === 100 && message.status.includes('Success')) {
                        clearTimeout(timeoutId);
                        console.log('PPT生成完成，开始下载...');
                        try {
                            const pptResponse = await axios.get(`http://localhost:9297/api/download?task_id=${taskId}`, {
                                responseType: 'arraybuffer'
                            });

                            // 设置响应头
                            const fileName = `${company.name}_AI解决方案_${Date.now()}.pptx`;
                            res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.presentationml.presentation');
                            res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(fileName)}"`);
                            
                            // 发送PPT文件
                            res.send(Buffer.from(pptResponse.data));
                            
                            // 关闭WebSocket连接
                            ws.close();
                            resolve();
                        } catch (error) {
                            ws.close();
                            reject(error);
                        }
                    }
                });

                ws.on('error', (error) => {
                    clearTimeout(timeoutId);
                    console.error('WebSocket连接错误:', error);
                    ws.close();
                    reject(error);
                });

                ws.on('close', () => {
                    clearTimeout(timeoutId);
                    console.log('WebSocket连接已关闭');
                });
            });

        } catch (error) {
            console.error('导出PPT文档失败:', error);
            res.status(500).json({ error: '导出PPT文档失败：' + (error instanceof Error ? error.message : String(error)) });
        }
    }
    async uploadContent(company: Company, recommendations: AIRecommendation[], numberOfPages: number, selectedModel: string): Promise<string> {
    const content = await this.documentGenerationService.generatePPTContent(company, recommendations);
    console.log('生成的PPT内容:', content);

    if (!content) {
        throw new Error('生成的PPT内容为空');
    }

    const formData = new FormData();
    formData.append('content', content);
    formData.append('numberOfPages', numberOfPages.toString());
    formData.append('selectedModel', selectedModel);

    // 添加默认PPT模板（如果有的话）
    const templatePath = path.join(this.TEMPLATE_DIR, 'solution_template.pptx');
    if (fs.existsSync(templatePath)) {
        const templateFile = fs.readFileSync(templatePath);
        formData.append('pptxFile', templateFile, {
            filename: 'solution_template.pptx',
            contentType: 'application/vnd.openxmlformats-officedocument.presentationml.presentation'
        });
    }

    try {
        const response = await axios.post('http://localhost:9297/api/upload', formData, {
            headers: {
                ...formData.getHeaders(),
                'Accept': 'application/json',
            }
        });
        return response.data.task_id;
    } catch (error) {
        console.error('上传内容失败:', error);
        throw error;
    }
}

} 