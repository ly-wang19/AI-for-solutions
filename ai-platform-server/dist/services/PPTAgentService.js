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
Object.defineProperty(exports, "__esModule", { value: true });
exports.PPTAgentService = void 0;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const child_process_1 = require("child_process");
class PPTAgentService {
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
    }
    generatePPT(data, outputPath) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                console.log('开始生成PPT...');
                console.log('数据:', JSON.stringify(data, null, 2));
                // 1. 准备模板
                const templatePath = path.join(this.TEMPLATE_DIR, 'solution_template.pptx');
                if (!fs.existsSync(templatePath)) {
                    yield this.generatePPTTemplate(templatePath);
                }
                // 2. 准备数据
                const jsonData = {
                    company: {
                        name: data.company.name || '',
                        industry: data.company.industry || '',
                        size: data.company.size || '',
                        employeeCount: data.company.employeeCount || '',
                        location: data.company.location || '',
                        founded: data.company.founded || '',
                        website: data.company.website || '',
                        description: data.company.description || '',
                        businessPainPoints: data.company.businessPainPoints || '',
                        aiDigitalNeeds: data.company.aiDigitalNeeds || ''
                    },
                    recommendations: data.recommendations.map(rec => ({
                        scenario: rec.scenario || '',
                        solution: rec.solution || '',
                        implementation: rec.implementation || '',
                        predictedImpact: JSON.stringify(rec.predictedImpact || {})
                    })),
                    content: data.customContent || {},
                    currentDate: new Date().toLocaleDateString('zh-CN')
                };
                const jsonPath = path.join(this.OUTPUT_DIR, `temp_${Date.now()}.json`);
                fs.writeFileSync(jsonPath, JSON.stringify(jsonData, null, 2));
                console.log('数据已保存到临时文件:', jsonPath);
                // 3. 调用Python服务生成PPT
                yield this.renderPPTDocument(templatePath, jsonPath, outputPath);
                // 4. 清理临时文件
                fs.unlinkSync(jsonPath);
                console.log('PPT生成完成');
            }
            catch (error) {
                console.error('生成PPT失败:', error);
                throw error;
            }
        });
    }
    generatePPTTemplate(templatePath) {
        return __awaiter(this, void 0, void 0, function* () {
            const template = {
                slides: [
                    {
                        title: "封面",
                        content: [
                            "{{company.name}}",
                            "AI数字化解决方案建议书",
                            "{{currentDate}}"
                        ]
                    },
                    {
                        title: "目录",
                        content: [
                            "1. 执行摘要",
                            "2. 公司概况",
                            "3. 业务痛点分析",
                            "4. AI解决方案",
                            "5. 实施建议",
                            "6. 预期效果",
                            "7. 附录"
                        ]
                    },
                    {
                        title: "执行摘要",
                        content: [
                            "{{content.executiveSummary}}"
                        ]
                    },
                    {
                        title: "公司概况",
                        content: [
                            "基本信息",
                            "- 公司名称：{{company.name}}",
                            "- 所属行业：{{company.industry}}",
                            "- 公司规模：{{company.size}}",
                            "- 员工数量：{{company.employeeCount}}",
                            "- 所在地：{{company.location}}",
                            "- 成立时间：{{company.founded}}",
                            "- 官方网站：{{company.website}}",
                            "",
                            "公司简介",
                            "{{company.description}}",
                            "",
                            "核心优势",
                            "{{content.coreAdvantages}}"
                        ]
                    },
                    {
                        title: "业务痛点分析",
                        content: [
                            "当前业务挑战",
                            "{{company.businessPainPoints}}",
                            "",
                            "数字化转型需求",
                            "{{company.aiDigitalNeeds}}",
                            "",
                            "详细分析",
                            "{{content.painPointsAnalysis}}"
                        ]
                    },
                    {
                        title: "AI解决方案",
                        content: [
                            "{{#recommendations}}",
                            "### {{scenario}}",
                            "#### 解决方案概述",
                            "{{solution}}",
                            "",
                            "#### 技术架构",
                            "{{content.technicalArchitecture}}",
                            "",
                            "#### 实施路径",
                            "{{implementation}}",
                            "",
                            "#### 预期效果",
                            "{{predictedImpact}}",
                            "",
                            "#### 风险评估",
                            "{{content.riskAssessment}}",
                            "{{/recommendations}}"
                        ]
                    },
                    {
                        title: "实施建议",
                        content: [
                            "实施步骤",
                            "{{content.implementationSteps}}",
                            "",
                            "时间规划",
                            "{{content.timeline}}",
                            "",
                            "资源需求",
                            "{{content.resourceRequirements}}",
                            "",
                            "注意事项",
                            "{{content.considerations}}"
                        ]
                    },
                    {
                        title: "预期效果",
                        content: [
                            "短期收益",
                            "{{content.shortTermBenefits}}",
                            "",
                            "长期价值",
                            "{{content.longTermValue}}",
                            "",
                            "投资回报分析",
                            "{{content.roiAnalysis}}"
                        ]
                    },
                    {
                        title: "附录",
                        content: [
                            "术语表",
                            "{{content.glossary}}",
                            "",
                            "参考资料",
                            "{{content.references}}"
                        ]
                    }
                ]
            };
            fs.writeFileSync(templatePath, JSON.stringify(template, null, 2));
        });
    }
    renderPPTDocument(templatePath, jsonPath, outputPath) {
        return __awaiter(this, void 0, void 0, function* () {
            return new Promise((resolve, reject) => {
                const pythonProcess = (0, child_process_1.spawn)('python', [
                    path.join(__dirname, '../python/generate_ppt.py'),
                    templatePath,
                    jsonPath,
                    outputPath
                ]);
                pythonProcess.stdout.on('data', (data) => {
                    console.log(`Python输出: ${data}`);
                });
                pythonProcess.stderr.on('data', (data) => {
                    console.error(`Python错误: ${data}`);
                });
                pythonProcess.on('close', (code) => {
                    if (code === 0) {
                        resolve();
                    }
                    else {
                        reject(new Error(`Python进程退出，代码: ${code}`));
                    }
                });
            });
        });
    }
}
exports.PPTAgentService = PPTAgentService;
