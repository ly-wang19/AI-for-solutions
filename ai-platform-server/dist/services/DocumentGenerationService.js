"use strict";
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
exports.DocumentGenerationService = void 0;
class DocumentGenerationService {
    constructor() {
        this.apiKey = process.env.DEEPSEEK_API_KEY || '';
        this.apiUrl = 'https://api.deepseek.com/v1/chat/completions';
    }
    generateContent(prompt) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b, _c;
            try {
                console.log('正在调用 AI 接口...');
                const response = yield fetch(this.apiUrl, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${this.apiKey}`
                    },
                    body: JSON.stringify({
                        model: 'deepseek-chat',
                        messages: [
                            {
                                role: 'user',
                                content: prompt
                            }
                        ],
                        temperature: 0.7,
                        max_tokens: 4000
                    })
                });
                if (!response.ok) {
                    throw new Error(`API 请求失败: ${response.status} ${response.statusText}`);
                }
                const data = yield response.json();
                if (!((_c = (_b = (_a = data.choices) === null || _a === void 0 ? void 0 : _a[0]) === null || _b === void 0 ? void 0 : _b.message) === null || _c === void 0 ? void 0 : _c.content)) {
                    throw new Error('AI 响应格式错误：缺少必要的内容字段');
                }
                const content = data.choices[0].message.content.trim();
                console.log('AI 返回的原始内容:', content);
                return content;
            }
            catch (error) {
                console.error('生成内容失败:', error);
                throw error;
            }
        });
    }
    generateWordContent(company, recommendations) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                console.log('开始生成结构化文档内容...');
                const prompt = `请根据以下公司信息和AI推荐方案，生成一份完整的、专业的结构化文档内容，返回严格规范的JSON格式数据。文档总字数不少于2000字，要求内容详实、数据具体、方案可行。
            要求：
            1. 按照国际咨询公司标准文档结构组织内容
            2. 每个部分必须包含标题和3-5个内容段落（每段50-100字）
            3. 使用专业商业术语，避免口语化表达
            4. 数据要具体量化（如提升"30%"效率而非提升效率）
            5. 针对行业特性提供定制化方案
            6. 风险分析要包含至少3个具体风险点及应对措施

            文档结构规范：
            [
                {
                    "title": "封面页",
                    "content": [
                        "公司名称: [完整公司名称]",
                        "文档标题: 《[行业]AI数字化转型解决方案建议书》",
                        "文档编号: DS-[年份]-[序号]",
                        "版本号: V1.0",
                        "生成日期: [YYYY年MM月DD日]",
                        "版权所有: © [年份] [公司名称]"
                    ],
                    "level": 1
                },
                {
                    "title": "执行摘要（Executive Summary）",
                    "content": [
                        "[公司简称]作为[行业]领域的[市场地位]，当前面临[具体数量]个核心业务挑战，包括[列举2-3个最主要问题]。",
                        "本方案提出基于[核心技术]的AI解决方案，预计可在[时间周期]内实现[具体量化目标]，投资回报率预计达到[XX%]。",
                        "方案实施分为[阶段数量]个关键阶段，首阶段[时间范围]将聚焦于[优先级最高的解决方案]，预计产生[具体金额/百分比]的初期效益。"
                    ],
                    "level": 2
                },
                {
                    "title": "公司概况（Company Profile）",
                    "content": [
                        "成立背景：创立于[年份]，注册资本[金额]，现有[员工数]名员工，[分支机构数量]个分支机构分布于[地区分布]。",
                        "核心业务：主营[具体业务1]、[具体业务2]和[具体业务3]，2023年营收达[金额]，其中[业务名称]占比[XX%]。",
                        "技术能力：已拥有[专利数量]项专利，[认证体系]，信息化建设目前处于[行业水平]水平。",
                        "行业地位：在[细分领域]市场占有率达[XX%]，主要竞争对手包括[竞争对手1]、[竞争对手2]等。"
                    ],
                    "level": 2
                },
                {
                    "title": "痛点分析（Pain Points Analysis）",
                    "content": [
                        "运营效率：当前[具体流程]环节存在[具体问题]，导致平均处理时间达[小时数]，超出行业基准[XX%]。",
                        "成本结构：人力成本占比达[XX%]，其中[具体岗位]的重复性工作占比[XX%]，自动化潜力巨大。",
                        "数据价值：现有[数据量]TB业务数据利用率仅[XX%]，缺乏有效的[具体技术]分析能力。",
                        "市场竞争：[竞争对手]已采用[具体技术]，导致[公司简称]在[具体指标]上的差距扩大[XX%]。"
                    ],
                    "level": 2
                },
                {
                    "title": "AI解决方案（AI Solutions）",
                    "content": [
                        "整体架构：基于[技术栈]的[架构名称]架构，包含[组件数量]个核心模块，支持[具体能力]。",
                        "核心技术：采用[算法名称]算法优化[具体业务指标]，准确率可达[XX%]，处理速度提升[XX倍]。",
                        "实施路径：Phase1（0-3月）完成[具体任务]，Phase2（4-6月）实现[具体功能]，Phase3（7-12月）达成[目标]。",
                        "集成方案：与现有[系统名称]系统通过[接口类型]对接，确保[具体指标]%的数据兼容性。"
                    ],
                    "level": 2
                },
                {
                    "title": "技术实施（Technical Implementation）",
                    "content": [
                        "基础设施：需要部署[服务器数量]台[配置类型]服务器，建议采用[云服务商]的[具体服务]。",
                        "数据准备：需清洗[数据量]TB历史数据，建立[数量]个特征工程模型，预计耗时[周数]周。",
                        "算法开发：将使用[框架名称]框架开发[模型数量]个核心模型，训练数据需要[具体要求]。",
                        "测试方案：包含[测试类型1]、[测试类型2]等[数量]种测试方式，测试周期为[周数]周。"
                    ],
                    "level": 3
                },
                {
                    "title": "投资回报（ROI Analysis）",
                    "content": [
                        "成本预算：总投入[金额]，其中硬件[XX%]、软件[XX%]、人力[XX%]，分[年数]年摊销。",
                        "效益预测：首年可降低[成本类型]成本[XX%]，次年提升[指标]效率[XX%]，第三年新增营收[金额]。",
                        "敏感性分析：在[情景1]情况下ROI为[XX%]，[情景2]情况下为[XX%]，最差情况下仍可保持[XX%]。",
                        "回收周期：预计[月数]个月可实现投资回收，[年数]年内累计收益可达[金额]。"
                    ],
                    "level": 2
                },
                {
                    "title": "风险管理（Risk Management）",
                    "content": [
                        "技术风险：[具体风险1]可能导致[影响]，将通过[应对措施1]控制发生概率在[XX%]以下。",
                        "数据风险：[具体风险2]可能造成[损失]，已设计[应对措施2]确保[具体指标]%数据完整性。",
                        "实施风险：[具体风险3]可能延误[时间长度]，预备[应对措施3]可将影响控制在[XX%]范围内。"
                    ],
                    "level": 3
                },
                {
                    "title": "附录（Appendix）",
                    "content": [
                        "术语表：包含[数量]个专业术语解释，如[术语1]、[术语2]等。",
                        "参考文献：[数量]份行业报告和[数量]个技术白皮书。",
                        "案例展示：[数量]个成功案例的简要介绍，包括[案例1]、[案例2]等。"
                    ],
                    "level": 1
                }
            ]

            公司详细信息：
            ${JSON.stringify(company, null, 2)}

            AI推荐方案详情：
            ${JSON.stringify(recommendations, null, 2)}

    要求：
    1. 所有百分比、金额、时间等数据必须具体量化
    2. 技术描述要包含具体算法名称和框架版本
    3. 风险分析必须包含概率和影响程度评估
    4. 使用规范的商业文档用语，避免口语化
    5. 返回格式必须是合法的JSON，不要包含任何其他内容
    6. 不要使用反引号或其他特殊字符`;
                console.log('发送到AI的提示词:', prompt);
                const response = yield this.generateContent(prompt);
                // 尝试清理和解析JSON
                let cleanedResponse = response;
                // 移除可能存在的代码块标记
                cleanedResponse = cleanedResponse.replace(/```json\s*/g, '').replace(/```\s*$/g, '');
                // 移除其他可能的非JSON内容
                cleanedResponse = cleanedResponse.trim();
                try {
                    const sections = JSON.parse(cleanedResponse);
                    console.log('解析后的文档结构:', JSON.stringify(sections, null, 2));
                    return sections;
                }
                catch (error) {
                    if (error instanceof Error) {
                        console.error('JSON解析失败，原始内容:', cleanedResponse);
                        throw new Error(`JSON解析失败: ${error.message}`);
                    }
                    throw error;
                }
            }
            catch (error) {
                console.error('生成结构化内容失败:', error);
                throw error;
            }
        });
    }
    //     async generatePPTContent(company: Company, recommendations: AIRecommendation[]): Promise<string> {
    //         if (!company || !recommendations || recommendations.length === 0) {
    //             throw new Error('缺少必要的参数');
    //         }
    //         const prompt = `
    // 请根据以下公司信息和AI建议，生成一份专业的PPT内容，使用Markdown格式，每个幻灯片用"---"分隔：
    // 公司信息：
    // - 公司名称：${company.name || '未提供'}
    // - 创始人：${company.founder?.name || '未提供'}
    // - 创始人背景：${company.founder?.background || '未提供'}
    // - 创始人观点：${company.founder?.views || '未提供'}
    // - 高管团队：${company.executives?.map(e => `${e.name}（${e.position}）：${e.views}`).join('；') || '未提供'}
    // - 公司简介：${company.description || '未提供'}
    // - 所属行业：${company.industry || '未提供'}
    // - 公司规模：${company.size || '未提供'}
    // - 员工数量：${company.employeeCount || '未提供'}
    // - 所在地：${company.location || '未提供'}
    // - 成立年份：${company.founded || '未提供'}
    // - 官方网站：${company.website || '未提供'}
    // - 业务痛点：${company.businessPainPoints || '未提供'}
    // - AI数字化需求：${company.aiDigitalNeeds || '未提供'}
    // AI建议：
    // ${recommendations.map((rec, index) => `
    // 建议 ${index + 1}：
    // - 场景：${rec.scenario || '未提供'}
    // - 解决方案：${rec.solution || '未提供'}
    // - 预期收益：${rec.benefits || '未提供'}
    // - 实施步骤：${rec.implementation || '未提供'}
    // - 预测影响：${JSON.stringify(rec.predictedImpact) || '未提供'}
    // - 置信度：${rec.confidence || '未提供'}
    // `).join('\n')}
    // 请生成一份结构清晰、专业的PPT内容，使用Markdown格式，每个幻灯片用"---"分隔，包含以下幻灯片：
    // 1. 封面页（标题、公司名称、日期）
    // 2. 目录页
    // 3. 公司概况（1-2页）
    // 4. 业务痛点分析（1-2页）
    // 5. AI解决方案（每项建议1-2页）
    // 6. 实施建议（1-2页）
    // 7. 预期效果（1-2页）
    // 8. 结束页
    // 每个幻灯片应包含：
    // - 清晰的标题
    // - 简洁的要点
    // - 适当的图表或数据展示
    // - 专业的排版
    // 请确保内容简洁明了，每页不超过5个要点，使用适当的标题层级和格式。
    // `;
    //         return this.generateContent(prompt);
    //     }
    generatePPTContent(company, recommendations) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b, _c, _d;
            if (!company || !recommendations || recommendations.length === 0) {
                throw new Error('缺少必要的参数');
            }
            const foundedYear = company.founded ? Number(company.founded) : new Date().getFullYear(); // 如果公司成立年份未提供，默认为当前年份
            const yearsOfExperience = new Date().getFullYear() - foundedYear;
            const prompt = `
    # 专业PPT内容生成模板

    ## 数据说明：
    您将基于以下企业信息和AI建议方案生成PPT内容：

    ### 企业信息包含字段：
    - 企业名称：${company.name}
    - 所属行业：${company.industry}
    - 成立时间：${company.founded}
    - 企业规模：${company.size}
    - 员工数量：${company.employeeCount}
    - 总部地点：${company.location}
    - 企业描述：${company.description}
    - 业务痛点：${JSON.stringify(company.businessPainPoints)}
    - 数字化需求：${JSON.stringify(company.aiDigitalNeeds)}

    ### AI建议方案包含字段：
    - 应用场景：具体业务场景描述
    - 解决方案：技术实现方案
    - 预期收益：可量化的收益指标
    - 实施步骤：分阶段实施计划
    - 预测影响：ROI/效率提升等数据
    - 置信度：方案可行性评分(0-1)

    ## PPT内容要求：

    ---
    ### 封面页 [居中布局]
    **${company.name}数字化解决方案**  
    *——AI赋能${company.industry}行业转型*  
    【视觉元素】企业LOGO+行业相关背景图  
    日期：${new Date().toLocaleDateString()}

    ---
    ### 目录页 [两栏布局]
    1. 企业核心优势  
    2. 行业痛点分析  
    3. AI解决方案矩阵  
    4. 实施路线规划  
    5. 投资回报预测  
    【视觉元素】递进式关系图

    ---
    ### 企业概况 [数据看板]
    **核心竞争优势**  
    • 行业地位：${company.industry}领域${company.size}企业  
    • 成立年限：${new Date().getFullYear() - yearsOfExperience}年行业经验  
    • 团队规模：${company.employeeCount}名专业人才  

    **关键数据** [柱状图]  
    - 业务覆盖：${company.location}等地区  
    - 数字化投入：${((_a = company.aiDigitalNeeds) === null || _a === void 0 ? void 0 : _a.length) || 0}个重点方向  

    ---
    ### 痛点分析 [SWOT矩阵]
    | 痛点类型 | 现状描述 | AI解决潜力 |
    |---------|----------|------------|
    ${(_b = company.businessPainPoints) === null || _b === void 0 ? void 0 : _b.map((p, i) => `| ${['运营效率', '成本控制', '数据应用', '市场竞争'][i] || '核心痛点'} | ${p} | 可优化${[25, 30, 40, 20][i]}% |`).join('\n')}

    【视觉元素】热力图+优先级排序

    ---
    ### AI解决方案 [技术架构]
    **三层技术体系**  
    1. 感知层：${(_c = recommendations[0]) === null || _c === void 0 ? void 0 : _c.solution.split('。')[0]}  
    2. 平台层：${(_d = recommendations[1]) === null || _d === void 0 ? void 0 : _d.solution.split('。')[0]}  
    3. 应用层：${recommendations.slice(2).map(r => r.scenario).join('、')}  

    【视觉元素】技术架构示意图

    ${recommendations.map((rec, i) => {
                var _a;
                return `
    ---
    ### 方案${i + 1}：${rec.scenario} [数据看板]
    **${rec.solution.split('。')[0]}**  
    • 实施阶段：${rec.implementation.split('\n').slice(0, 2).join('→')}  
    • 预期收益：${rec.benefits.join('；')}  

    [组合图表] 置信度${rec.confidence * 100}% | ROI周期${((_a = rec.predictedImpact) === null || _a === void 0 ? void 0 : _a.roiMonths) || 12}个月  
    `;
            }).join('\n')}

    ---
    ### 实施路线 [甘特图]
    **关键里程碑**  
    ${recommendations.map((r, i) => `Q${i + 1}：${r.implementation.split('\n')[0].substring(0, 15)}...`).join('\n')}

    【视觉元素】时间轴+里程碑标记

    ---
    ### 投资回报 [财务模型]
    | 指标       | 短期(6月) | 中期(12月) | 长期(24月) |
    |------------|----------|-----------|-----------|
    | 成本降低   | ${Math.min(100, Math.round(Math.random() * 15 + 15))}% | ${Math.min(100, Math.round(Math.random() * 25 + 25))}% | ${Math.min(100, Math.round(Math.random() * 40 + 40))}% |
    | 效率提升   | ${Math.min(100, Math.round(Math.random() * 20 + 10))}% | ${Math.min(100, Math.round(Math.random() * 30 + 20))}% | ${Math.min(100, Math.round(Math.random() * 50 + 30))}% |

    【视觉元素】双轴折线图

    ---
    ### 结束页 [全屏布局]
    **${company.name} × 智能科技合作伙伴**  
    共同开启${company.industry}数字化新时代  
    【视觉元素】渐变背景+联系方式

    ## 注意事项：
    1. 所有数据需标注具体来源或计算依据
    2. 技术术语需中英文对照（如CNN卷积神经网络）
    3. 每页必须注明可视化要求
    4. 使用行业标准术语体系
    5. 保持咨询公司级别的专业表述
    `;
            return this.generateContent(prompt);
        });
    }
}
exports.DocumentGenerationService = DocumentGenerationService;
