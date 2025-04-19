import axios from 'axios';
import { CompanySearchResult, AIRecommendation } from './api';

const DEEPSEEK_API_KEY = import.meta.env.VITE_DEEPSEEK_API_KEY || '';
const DEEPSEEK_API_URL = 'https://api.deepseek.com/v1/chat/completions';

interface AISolution {
    scenario: string;
    solution: string;
    benefits: string[];
    implementation: string;
    predictedImpact: {
        efficiency: number;
        costReduction: number;
        roiMonths: number;
    };
    confidence: number;
    detailedImplementation?: {
        phases: {
            title: string;
            description: string;
            timeline: string;
            deliverables: string[];
            risks: string[];
            mitigation: string[];
        }[];
        platformDesign: {
            architecture: string;
            components: {
                name: string;
                description: string;
                technologies: string[];
            }[];
            integrationPoints: string[];
            scalability: string;
        };
        mvp: {
            features: string[];
            timeline: string;
            resources: {
                team: string[];
                budget: string;
                tools: string[];
            };
            successMetrics: string[];
        };
    };
}

interface CompanyAISolution {
    name: string;
    description: string;
    painPoints: {
        title: string;
        description: string;
    }[];
    aiDigitalNeeds: {
        title: string;
        description: string;
    }[];
    aiSolutions: AISolution[];
    implementation: {
        title: string;
        description: string;
        tasks: string[];
    }[];
    benefits: {
        title: string;
        value: string;
        description: string;
    }[];
}

class AISolutionService {
    public async generateAISolution(companyInfo: CompanySearchResult, recommendations: AIRecommendation[]): Promise<CompanyAISolution> {
        try {
            console.log('开始生成AI解决方案...');
            console.log('公司信息:', companyInfo);
            console.log('AI推荐:', recommendations);

            // 验证输入数据
            if (!companyInfo) {
                throw new Error('缺少公司信息');
            }

            // 1. 构建基础解决方案
            const baseSolution = this.buildBaseSolution(companyInfo, recommendations || []);
            console.log('基础解决方案:', baseSolution);
            
            // 2. 只对缺失的部分调用DeepSeek API
            const missingParts = this.identifyMissingParts(baseSolution);
            console.log('缺失的部分:', missingParts);
            
            if (missingParts.length > 0) {
                try {
                    console.log('开始调用AI增强...');
                    const enhancedSolution = await this.enhanceSolutionWithAI(baseSolution, missingParts);
                    console.log('AI增强后的解决方案:', enhancedSolution);
                    return enhancedSolution;
                } catch (aiError) {
                    console.warn('AI增强失败，返回基础解决方案:', aiError);
                    return baseSolution;
                }
            }
            
            return baseSolution;
        } catch (error) {
            console.error('生成AI解决方案失败:', error);
            return this.buildBasicSolution(companyInfo);
        }
    }

    private buildBasicSolution(companyInfo: CompanySearchResult): CompanyAISolution {
        return {
            name: companyInfo.name,
            description: companyInfo.description || '暂无详细描述',
            painPoints: (companyInfo.businessPainPoints || []).map(point => ({
                title: point.split('：')[0] || point,
                description: point
            })),
            aiDigitalNeeds: (companyInfo.aiDigitalNeeds || []).map(need => ({
                title: need.split('：')[0] || need,
                description: need
            })),
            aiSolutions: [],
            implementation: [
                {
                    title: "第一阶段：需求分析",
                    description: "分析企业需求和现状",
                    tasks: ["需求调研", "现状评估", "方案设计"]
                }
            ],
            benefits: [
                {
                    title: "数字化转型",
                    value: "待评估",
                    description: "通过AI技术实现企业数字化转型"
                }
            ]
        };
    }

    private buildBaseSolution(companyInfo: CompanySearchResult, recommendations: AIRecommendation[]): CompanyAISolution {
        // 1. 构建痛点分析
        const painPoints = (companyInfo.businessPainPoints || []).map(point => ({
            title: point.split('：')[0] || point,
            description: point
        }));

        // 2. 构建AI数字化需求
        const aiDigitalNeeds = (companyInfo.aiDigitalNeeds || []).map(need => ({
            title: need.split('：')[0] || need,
            description: need
        }));

        // 3. 构建AI解决方案
        const aiSolutions = recommendations.map(rec => ({
            scenario: rec.scenario,
            solution: rec.solution,
            benefits: rec.benefits || [],
            implementation: rec.implementation,
            predictedImpact: rec.predictedImpact,
            confidence: rec.confidence || 0.8
        }));

        // 4. 构建实施路径
        const implementation = [
            {
                title: "第一阶段：需求分析与方案设计",
                description: "深入分析企业需求，设计详细的AI解决方案",
                tasks: [
                    "需求调研与分析",
                    "技术方案设计",
                    "资源规划与预算"
                ]
            },
            {
                title: "第二阶段：系统开发与测试",
                description: "开发AI系统并进行全面测试",
                tasks: [
                    "系统开发",
                    "功能测试",
                    "性能优化"
                ]
            },
            {
                title: "第三阶段：部署与培训",
                description: "系统部署和人员培训",
                tasks: [
                    "系统部署",
                    "人员培训",
                    "试运行"
                ]
            }
        ];

        // 5. 计算总体收益
        const totalEfficiency = aiSolutions.reduce((sum, sol) => sum + (sol.predictedImpact?.efficiency || 0), 0);
        const totalCostReduction = aiSolutions.reduce((sum, sol) => sum + (sol.predictedImpact?.costReduction || 0), 0);
        const avgRoiMonths = aiSolutions.length > 0 
            ? aiSolutions.reduce((sum, sol) => sum + (sol.predictedImpact?.roiMonths || 0), 0) / aiSolutions.length
            : 12;

        const benefits = [
            {
                title: "整体效率提升",
                value: `${totalEfficiency.toFixed(1)}%`,
                description: "通过AI技术实现的整体运营效率提升"
            },
            {
                title: "成本节约",
                value: `${totalCostReduction.toFixed(1)}%`,
                description: "通过AI技术实现的运营成本降低"
            },
            {
                title: "投资回收期",
                value: `${avgRoiMonths.toFixed(1)}个月`,
                description: "AI项目投资回收的平均时间"
            }
        ];

        return {
            name: companyInfo.name,
            description: companyInfo.description || '暂无详细描述',
            painPoints,
            aiDigitalNeeds,
            aiSolutions,
            implementation,
            benefits
        };
    }

    private identifyMissingParts(solution: CompanyAISolution): string[] {
        const missingParts: string[] = [];
        
        // 检查每个AI解决方案是否缺少detailedImplementation
        solution.aiSolutions.forEach((sol, index) => {
            if (!sol.detailedImplementation) {
                missingParts.push(`aiSolutions[${index}].detailedImplementation`);
            }
        });
        
        return missingParts;
    }

    private async enhanceSolutionWithAI(solution: CompanyAISolution, missingParts: string[]): Promise<CompanyAISolution> {
        if (!DEEPSEEK_API_KEY) {
            console.warn('缺少DeepSeek API密钥，跳过AI增强');
            return solution;
        }

        // 为每个解决方案生成独特的详细实施计划
        const enhancedSolutions = await Promise.all(
            solution.aiSolutions.map(async (sol) => {
                const prompt = this.buildEnhancementPrompt(solution, missingParts, sol);
                console.log(`为方案 "${sol.scenario}" 生成AI增强提示词:`, prompt);
                
                try {
                    console.log('开始调用DeepSeek API...');
                    const response = await axios.post(
                        DEEPSEEK_API_URL,
                        {
                            model: 'deepseek-chat',
                            messages: [
                                { 
                                    role: 'system', 
                                    content: `你是一位专业的AI解决方案架构师，请为"${sol.scenario}"场景生成详细的实施计划。请严格按照指定的JSON格式输出结果。` 
                                },
                                { role: 'user', content: prompt }
                            ],
                            temperature: 0.3,
                            max_tokens: 4000,
                            response_format: { type: 'json_object' }
                        },
                        {
                            headers: {
                                'Authorization': `Bearer ${DEEPSEEK_API_KEY}`,
                                'Content-Type': 'application/json'
                            }
                        }
                    );

                    console.log('DeepSeek API响应:', response.data);

                    const content = response.data.choices[0]?.message?.content;
                    if (!content) {
                        throw new Error('No content in response');
                    }

                    let jsonContent = content;
                    if (content.includes('```json')) {
                        jsonContent = content
                            .split('```json')[1]
                            .split('```')[0]
                            .trim();
                    }

                    console.log('解析后的JSON内容:', jsonContent);
                    const enhancedParts = JSON.parse(jsonContent);
                    console.log('增强部分:', enhancedParts);
                    
                    // 验证JSON格式
                    this.validateEnhancedParts(enhancedParts);
                    
                    return {
                        ...sol,
                        detailedImplementation: enhancedParts
                    };
                } catch (error) {
                    console.error(`为方案 "${sol.scenario}" 生成AI增强失败:`, error);
                    return sol;
                }
            })
        );

        const finalSolution = {
            ...solution,
            aiSolutions: enhancedSolutions
        };

        console.log('最终解决方案:', finalSolution);
        return finalSolution;
    }

//     private buildEnhancementPrompt(solution: CompanyAISolution, missingParts: string[], currentSolution: AISolution): string {
//         return `请基于以下企业信息和特定AI解决方案，作为专业的AI解决方案架构师，生成详细的实施计划。请确保每个部分都基于具体的AI数字化需求和当前解决方案场景，提供可执行的方案。

// 当前解决方案场景：${currentSolution.scenario}
// 解决方案描述：${currentSolution.solution}

// 输出必须严格按照以下JSON格式：

// {
//     "phases": [
//         {
//             "title": "阶段标题",
//             "description": "阶段描述",
//              "timeline": "[日期 功能1, 日期 功能2]",// 时间线，详细到日期，里程碑成果
//             "deliverables": ["交付物1", "交付物2"],
//             "risks": ["风险1", "风险2"],
//             "mitigation": ["应对措施1", "应对措施2"]
//         }
//     ],
//     "platformDesign": {
//         "architecture": "架构描述",
//         "components": [
//             {
//                 "name": "组件名称",
//                 "description": "组件描述",
//                 "technologies": ["技术1", "技术2"]
//             }
//         ],
//         "integrationPoints": ["集成点1", "集成点2"],
//         "scalability": "可扩展性描述"
//     },
//     "mvp": {
//         "features": ["功能1（描述一下）", "功能2（描述一下）"],
//         "timeline": "[日期 功能1, 日期 功能2]",// 时间线，详细到日期，里程碑成果
//         "resources": {
//             "team": ["数量*角色1", "数量*角色2"],
//             "budget": "预算（详细给出预算计算的逻辑）",
//             "tools": ["软件（API费用）", "硬件（CPU、GPU）资源，详细到数量"]
//         },
//         "successMetrics": ["指标1", "指标2"]
//     }
// }

// # 企业信息：
// 名称：${solution.name}
// 描述：${solution.description}

// # 业务痛点：
// ${solution.painPoints.map(p => `- ${p.title}: ${p.description}`).join('\n')}

// # AI数字化需求：
// ${solution.aiDigitalNeeds.map(n => `- ${n.title}: ${n.description}`).join('\n')}

// # 当前解决方案：
// 场景：${currentSolution.scenario}
// 解决方案：${currentSolution.solution}
// 预期收益：${currentSolution.benefits.join(', ')}
// 实施路径：${currentSolution.implementation}

// 具体要求：

// 1. 分阶段实施计划：
//    - 必须针对当前解决方案场景"${currentSolution.scenario}"
//    - 每个阶段必须对应具体的AI数字化需求
//    - 明确每个阶段要解决的具体问题
//    - 详细说明每个阶段的技术实现路径
//    - 提供具体的交付物和验收标准
//    - 风险评估要针对具体的技术实现

// 2. 平台架构设计：
//    - 架构设计必须针对"${currentSolution.scenario}"场景
//    - 每个组件要说明解决的具体问题
//    - 技术选型要说明为什么选择这些技术
//    - 集成点要说明与现有系统的具体对接方式
//    - 可扩展性要说明如何支持未来的业务增长

// 3. MVP版本规划：
//    - 必须针对"${currentSolution.scenario}"场景设计MVP
//    - 明确MVP要验证的核心假设
//    - 详细说明每个功能的具体实现方式
//    - 提供具体的开发时间节点
//    - 明确团队配置和具体职责
//    - 设定可量化的成功指标

// 4. 预期收益计算：
//    - 基于"${currentSolution.scenario}"场景计算效率提升
//    - 详细说明成本节约的计算方法
//    - 提供ROI的具体计算过程
//    - 考虑实施周期和资源投入
//    - 设定阶段性目标

// 请基于以上要求，生成专业、具体、可执行的解决方案。每个部分都要有详细的技术实现细节和具体的业务价值。`;
//     }
private buildEnhancementPrompt(solution: CompanyAISolution, missingParts: string[], currentSolution: AISolution): string {
    const systemTime = new Date().toISOString().split('T')[0];
    return `作为企业级AI解决方案首席架构师，请基于严谨的技术评估框架生成实施计划。输出需保持原JSON结构，但遵循以下增强型描述规范：
    当前解决方案场景：${currentSolution.scenario}
    解决方案描述：${currentSolution.solution}
# 字段强化标准
◼ phases阶段描述（至少3个阶段，偏项目管理，每个阶段要解决具体问题）：
   - timeline示例："[2024-03-15 数据管道搭建, 2024-04-20 模型训练集群部署]"
   - deliverables要求："[特征工程模块(v1.0)|验收标准：支持10种数据转换操作, 模型监控面板|验收标准：5类实时指标可视化]"
   - risks需量化："[GPU资源不足（概率30%影响延迟）, 数据标注质量差（概率25%影响准确率）]"

◼ platformDesign架构设计：
   - components技术栈示例：
     {
       "name": "实时推理引擎",
       "description": "TensorFlow Serving 2.8集群（支持动态批量处理）",
       "technologies": ["TensorFlow Serving 2.8（吞吐量优化）", "Kubernetes（自动扩缩容）"]
     }
   - integrationPoints示例："[CRM系统API对接（REST/HTTPS+JWT认证）, 数据仓库CDC管道（Debezium+Kafka）]"

◼ MVP版本规范：
   - features示例：["图像分类模型（ResNet50迁移学习）", "实时仪表盘（React+Echarts）"]
   - resources预算逻辑："云成本=($5/小时 GPU实例 × 300小时) + ($0.1/万次 API调用 × 50万次)"
   - successMetrics量化："[分类准确率≥95%（测试集）, 推理延迟≤200ms（P99）]"
   - team团队配置：["3*数据工程师", "2*MLOps工程师"],列出所有团队成员


# 强化校验规则（不改变原结构）
1. 时间格式校验：YYYY-MM-DD（ISO 8601）
2. 技术栈命名：框架+版本号（如PyTorch 1.12）
3. 性能指标：必须包含比较运算符（>95%, ≤200ms）
4. 风险描述：需标注概率和影响（格式：概率% 影响维度）

# 保留原有JSON结构但升级描述精度的模板示例
{
    "phases": [
        {
            "title": "数据基础设施搭建",
            "description": "构建支持分布式训练的数据管道 | 技术标准：Apache Beam流水线实现10万条/秒吞吐量",
            "timeline": "[2024-03-15 数据湖搭建, 2024-04-01 特征存储上线]",
            "deliverables": ["Schema注册表（Avro格式支持）", "数据质量监控仪表盘"],
            "risks": ["数据漂移（20%概率影响模型效果）", "存储成本超支（35%概率）"],
            "mitigation": ["实施数据版本控制（DVC）", "启用S3智能分层存储"]
        }
    ],
    "platformDesign": {
        "architecture": "混合云架构（AWS EC2 + 本地GPU集群）",
        "components": [
            {
                "name": "模型训练集群",
                "description": "基于Kubeflow的分布式训练环境 | 资源配置：8节点v100 GPU",
                "technologies": ["Kubeflow 1.7（Pipeline编排）", "NVIDIA DGX系统"]
            }
        ],
        "integrationPoints": ["ERP系统数据接口（JDBC连接池）", "BI系统API（OAuth2.0认证）"],
        "scalability": "支持从10节点到100节点的线性扩展（K8s HPA配置）"
    },
    "mvp": {
        "features": ["客户分群模型（XGBoost实现）", "预测结果可视化（Tableau嵌入）"],
        "timeline": "[2024-02-20 特征工程完成, 2024-03-10 首个模型部署]",
        "resources": {
            "team": ["3*数据工程师", "2*MLOps工程师", ..],
            "budget": "总成本$25k = 开发成本($15k) + 云资源($8k) + 标注服务($2k)",
            "tools": ["Databricks（$2k/月）", "NVIDIA T4 GPU×4, API 费用"]
        },
        "successMetrics": ["AUC≥0.85", "QPS≥50"]
    }
}

请严格保持此JSON结构，但所有字段值必须包含：
1. 技术参数（版本/配置/性能指标）
2. 量化标准（数值运算符/概率值）
3. 实现路径关键细节（如特定算法/协议）
4. 业务影响映射（对应#AI数字化需求中的具体条目）
5. 日期必须从系统时间${systemTime}开始，格式为YYYY-MM-DD
6. 团队配置必须列出所有团队成员
`;
}
    private validateEnhancedParts(parts: any): void {
        // 验证phases
        if (!Array.isArray(parts.phases)) {
            throw new Error('phases必须是数组');
        }
        parts.phases.forEach((phase: any) => {
            if (!Array.isArray(phase.deliverables)) {
                throw new Error('phase.deliverables必须是数组');
            }
            if (!Array.isArray(phase.risks)) {
                throw new Error('phase.risks必须是数组');
            }
            if (!Array.isArray(phase.mitigation)) {
                throw new Error('phase.mitigation必须是数组');
            }
        });

        // 验证platformDesign
        if (!Array.isArray(parts.platformDesign.components)) {
            throw new Error('platformDesign.components必须是数组');
        }
        if (!Array.isArray(parts.platformDesign.integrationPoints)) {
            throw new Error('platformDesign.integrationPoints必须是数组');
        }

        // 验证mvp
        if (!Array.isArray(parts.mvp.features)) {
            throw new Error('mvp.features必须是数组');
        }
        if (!Array.isArray(parts.mvp.resources.team)) {
            throw new Error('mvp.resources.team必须是数组');
        }
        if (!Array.isArray(parts.mvp.resources.tools)) {
            throw new Error('mvp.resources.tools必须是数组');
        }
        if (!Array.isArray(parts.mvp.successMetrics)) {
            throw new Error('mvp.successMetrics必须是数组');
        }
    }
}

export const aiSolutionService = new AISolutionService();
export type { CompanyAISolution, AISolution }; 