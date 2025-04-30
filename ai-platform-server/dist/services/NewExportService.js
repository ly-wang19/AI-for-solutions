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
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.NewExportService = void 0;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const PPTAgentService_1 = require("./PPTAgentService");
const DocumentGenerationService_1 = require("./DocumentGenerationService");
const docx_1 = require("docx");
const axios_1 = __importDefault(require("axios"));
const ws_1 = __importDefault(require("ws"));
const form_data_1 = __importDefault(require("form-data"));
// import { AlignmentType } from 'docx';
// import htmlDocx from 'html-docx-js';
class NewExportService {
    constructor() {
        this.TEMPLATE_DIR = path.join(__dirname, '../../templates');
        this.OUTPUT_DIR = path.join(__dirname, '../../output');
        // 确保目录存在
        if (!fs.existsSync(this.TEMPLATE_DIR)) {
            fs.mkdirSync(this.TEMPLATE_DIR, { recursive: true });
        }
        if (!fs.existsSync(this.OUTPUT_DIR)) {
            fs.mkdirSync(this.OUTPUT_DIR, { recursive: true });
        }
        this.pptAgentService = new PPTAgentService_1.PPTAgentService();
        this.documentGenerationService = new DocumentGenerationService_1.DocumentGenerationService();
    }
    exportToWord(company, recommendations, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                console.log('开始导出 Word 文档...');
                // 1. 获取结构化内容
                const sections = yield this.documentGenerationService.generateWordContent(company, recommendations);
                // 2. 创建带样式的Word文档
                const doc = new docx_1.Document({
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
                                    alignment: docx_1.AlignmentType.CENTER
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
                                    border: { bottom: { color: "2E74B5", space: 1, style: docx_1.BorderStyle.SINGLE, size: 6 } }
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
                                        alignment: docx_1.AlignmentType.START,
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
                                        top: 1440, // 2.54厘米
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
                                new docx_1.Paragraph({
                                    text: company.name,
                                    heading: docx_1.HeadingLevel.HEADING_1,
                                    spacing: { after: 600 }
                                }),
                                new docx_1.Paragraph({
                                    text: "AI数字化解决方案建议书",
                                    heading: docx_1.HeadingLevel.HEADING_1,
                                    spacing: { after: 800 }
                                }),
                                new docx_1.Paragraph({
                                    text: `生成日期: ${new Date().toLocaleDateString()}`,
                                    alignment: docx_1.AlignmentType.CENTER,
                                    spacing: { after: 1200 }
                                }),
                                // 动态生成各章节
                                ...sections.flatMap(section => {
                                    const headingLevel = section.level === 1
                                        ? docx_1.HeadingLevel.HEADING_1
                                        : section.level === 2
                                            ? docx_1.HeadingLevel.HEADING_2
                                            : docx_1.HeadingLevel.HEADING_3;
                                    return [
                                        new docx_1.Paragraph({
                                            text: section.title,
                                            heading: headingLevel,
                                            pageBreakBefore: section.level === 1
                                        }),
                                        ...section.content.map(content => new docx_1.Paragraph({
                                            text: content,
                                            spacing: { after: 100 }
                                        }))
                                    ];
                                })
                            ]
                        }
                    ]
                });
                // 3. 生成文档
                const buffer = yield docx_1.Packer.toBuffer(doc);
                // 4. 发送文件
                const fileName = `${company.name}_AI解决方案建议书_${Date.now()}.docx`;
                res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
                res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(fileName)}"`);
                res.send(buffer);
                console.log('Word 文档导出完成');
            }
            catch (error) {
                console.error('导出 Word 文档失败:', error);
                throw error;
            }
        });
    }
    exportToPPT(company, recommendations, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                console.log('开始导出PPT文档...');
                // 1. 准备数据
                const content = yield this.documentGenerationService.generatePPTContent(company, recommendations);
                console.log('生成的PPT内容:', content);
                // 2. 调用PPTAgent API创建任务
                const formData = new form_data_1.default();
                formData.append('content', content);
                formData.append('numberOfPages', '15'); // 根据内容长度调整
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
                const response = yield axios_1.default.post('http://localhost:9297/api/upload', formData, {
                    headers: Object.assign(Object.assign({}, formData.getHeaders()), { 'Accept': 'application/json' })
                });
                const taskId = response.data.task_id;
                console.log('获取到任务ID:', taskId);
                // 3. 通过WebSocket监听生成进度
                console.log('开始监听生成进度...');
                return new Promise((resolve, reject) => {
                    const ws = new ws_1.default(`ws://localhost:9297/wsapi/${taskId}`);
                    let timeoutId = setTimeout(() => {
                        ws.close();
                        reject(new Error('PPT生成超时'));
                    }, 300000); // 5分钟超时
                    ws.on('message', (data) => __awaiter(this, void 0, void 0, function* () {
                        const message = JSON.parse(data.toString());
                        console.log(`生成进度: ${message.progress}%, 状态: ${message.status}`);
                        // 当进度为100%时，下载生成的PPT
                        if (message.progress === 100 && message.status.includes('Success')) {
                            clearTimeout(timeoutId);
                            console.log('PPT生成完成，开始下载...');
                            try {
                                const pptResponse = yield axios_1.default.get(`http://localhost:9297/api/download?task_id=${taskId}`, {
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
                            }
                            catch (error) {
                                ws.close();
                                reject(error);
                            }
                        }
                    }));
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
            }
            catch (error) {
                console.error('导出PPT文档失败:', error);
                res.status(500).json({ error: '导出PPT文档失败：' + (error instanceof Error ? error.message : String(error)) });
            }
        });
    }
    uploadContent(company, recommendations, numberOfPages, selectedModel) {
        return __awaiter(this, void 0, void 0, function* () {
            const content = yield this.documentGenerationService.generatePPTContent(company, recommendations);
            console.log('生成的PPT内容:', content);
            if (!content) {
                throw new Error('生成的PPT内容为空');
            }
            const formData = new form_data_1.default();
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
                const response = yield axios_1.default.post('http://localhost:9297/api/upload', formData, {
                    headers: Object.assign(Object.assign({}, formData.getHeaders()), { 'Accept': 'application/json' })
                });
                return response.data.task_id;
            }
            catch (error) {
                console.error('上传内容失败:', error);
                throw error;
            }
        });
    }
}
exports.NewExportService = NewExportService;
