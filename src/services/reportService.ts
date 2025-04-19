import axios from 'axios';
import { openDB, DBSchema, IDBPDatabase } from 'idb';
import { reportTypes, reportTemplates } from '../types/reportTypes';

// 环境变量
const DEEPSEEK_API_KEY = import.meta.env.VITE_DEEPSEEK_API_KEY || '';
const DEEPSEEK_API_URL = 'https://api.deepseek.com/v1/chat/completions';
const SERPER_API_KEY = import.meta.env.VITE_SERPER_API_KEY || '';
const SERPER_API_URL = 'https://google.serper.dev/search';
const API_BASE_URL = import.meta.env.VITE_API_URL || '';

// 报告类型定义
export interface ReportTemplate {
  id: number;
  title: string;
  description: string;
  template: string;
}

// 历史记录类型定义
export interface ReportHistory {
  id: string;
  industry: string;
  reports: number[];
  date: string;
  status: 'completed' | 'processing' | 'failed';
  content?: { [key: number]: string };
}

// 数据库Schema
interface ReportDBSchema extends DBSchema {
  history: {
    key: string; // 报告ID
    value: ReportHistory;
  };
  templates: {
    key: number; // 模板ID
    value: ReportTemplate;
  };
}

const DB_NAME = 'enterprise-report-generator';
const DB_VERSION = 1;

// 添加对图表等高级内容支持的系统提示
const SYSTEM_PROMPT = `你是一个专业的企业战略顾问和行业分析师，擅长撰写高质量的企业战略分析报告。请根据指令生成一份针对特定行业的专业分析报告。

报告应该包含:
1. 具体的数据支持和实际案例
2. 清晰的行业洞察
3. 适当的可视化内容
4. 融合麦肯锡战略分析框架与Gartner技术成熟度模型，并引入德勤商业验证方法论：

数据可视化格式要求:
- 使用 mermaid 语法创建图表，必须确保语法完全正确且符合最新规范
- 请使用最简单、兼容性最好的 mermaid 语法，避免使用复杂或实验性功能
- 图表内不要使用中文引号，请使用英文引号
- 图表中不能使用特殊符号或表情符号
- 遵循严格的语法要求：行与行之间不能有多余空行，每个元素定义后必须使用正确的连接符

常用兼容性最好的图表类型和示例:

## 饼图示例 (最兼容)
\`\`\`mermaid
pie
title 市场份额
"企业A" : 30.1
"企业B" : 20.7
"企业C" : 15.6
"其他" : 33.6
\`\`\`

## 流程图示例 (最兼容)
\`\`\`mermaid
graph TD
A[市场分析] --> B[竞争格局]
A --> C[技术趋势]
A --> D[用户需求]
B --> E[战略建议]
C --> E
D --> E
\`\`\`

## 甘特图示例 (最兼容)
\`\`\`mermaid
gantt
title 项目时间线
dateFormat YYYY-MM-DD
section 规划阶段
需求分析: 2023-01-01, 2023-01-30
方案设计: 2023-02-01, 2023-03-15
section 实施阶段
开发: 2023-03-16, 2023-05-15
测试: 2023-05-16, 2023-06-15
\`\`\`

确保所有图表都严格遵循以上示例格式，不要使用任何复杂特性或自定义样式。报告中的其他内容应符合markdown格式规范，标题从一级标题开始，保持统一编号和层次结构。`;

export class ReportService {
  private dbPromise: Promise<IDBPDatabase<ReportDBSchema>>;

  constructor() {
    this.dbPromise = openDB<ReportDBSchema>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('history')) {
          db.createObjectStore('history', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('templates')) {
          db.createObjectStore('templates', { keyPath: 'id' });
        }
      },
    });
  }

  // 初始化模板数据
  public async initializeTemplates() {
    const db = await this.dbPromise;
    const tx = db.transaction('templates', 'readwrite');
    const store = tx.objectStore('templates');

    const templatesData = [
      {
        id: 1,
        title: '行业分析报告（战略决策版·增强型）',
        description: '三维分析模型升级，含政策时效、技术代际、价值密度等量化维度',
        template: reportTemplates[1],
        analysisDimensions: ['政策牵引力矩阵', '技术成熟度曲线', '经济价值热力图', '产业链风险图谱']
      },
      {
        id: 2,
        title: '商业模式解构报告（数据驱动版）',
        description: '基于JTBD理论与动态护城河模型的深度解构',
        template: reportTemplates[2],
        analysisDimensions: ['价值主张量化模型', '核心资源护城河指数', '财务引擎阶梯模型', '价值链方差分析']
      },
      {
        id: 3,
        title: '竞品分析报告（生态位穿透版）',
        description: '融合数字生态成熟度与动态竞争矩阵的多维分析',
        template: reportTemplates[3],
        analysisDimensions: ['生态位分类体系', '技术专利质量评估', '竞争格局三维矩阵', '破局点可行性分析']
      },
      {
        id: 4,
        title: '决策链穿透访谈报告（量化决策版）',
        description: '三级决策者需求建模与ICE+R优先级评估',
        template: reportTemplates[4],
        analysisDimensions: ['决策者痛点热力图', '审批效率指数', '需求优先级矩阵', '决策流程可视化']
      },
      {
        id: 5,
        title: '全场景数字化及AI产品（创新）',
        description: '全场景创新解决方案',
        template: reportTemplates[5],
        analysisDimensions: ['数据资产目录体系', '算法引擎性能指标', 'HEART体验监测', '创新可行性评估']
      },
      {
        id: 6,
        title: '解决方案路演架构（投资人友好版）',
        description: '损失量化金字塔与财务模型可视化设计',
        template: reportTemplates[6],
        analysisDimensions: ['痛点三级量化', '专利防御矩阵', 'ROI爬坡曲线', '三维应急预案']
      },
    ];

    for (const template of templatesData) {
      await store.put(template);
    }

    await tx.done;
    return templatesData;
  }

  // 获取所有报告模板
  public async getAllTemplates(): Promise<ReportTemplate[]> {
    const db = await this.dbPromise;
    return db.getAll('templates');
  }

  // 获取历史记录
  public async getHistory(): Promise<ReportHistory[]> {
    const db = await this.dbPromise;
    return db.getAll('history');
  }

  // 获取单个历史记录
  public async getHistoryById(id: string): Promise<ReportHistory | undefined> {
    const db = await this.dbPromise;
    return db.get('history', id);
  }

  // 保存历史记录
  public async saveHistory(history: ReportHistory): Promise<string> {
    try {
      console.log('保存历史记录:', history);
      
      // 确保内容是有效的
      if (history.content) {
        console.log('报告内容键值:', Object.keys(history.content));
        
        // 检查内容对象中每个报告的内容
        for (const [reportId, content] of Object.entries(history.content)) {
          if (!content || typeof content !== 'string' || content.trim() === '') {
            console.warn(`报告ID ${reportId} 的内容为空或无效`);
          } else {
            console.log(`报告ID ${reportId} 的内容长度: ${content.length}`);
          }
        }
      } else {
        console.warn('历史记录内容为空');
      }
      
      const db = await this.dbPromise;
      await db.put('history', history);
      return history.id;
    } catch (error) {
      console.error('保存历史记录失败:', error);
      throw error;
    }
  }

  // 生成报告
  public async generateReport(industry: string, reportId: number): Promise<string> {
    try {
      // 获取模板
      const template = reportTemplates[reportId];
      if (!template) {
        throw new Error(`Template with ID ${reportId} not found`);
      }
      console.log('模板:', template);
      // 替换模板中的变量
      const prompt = template.replace(/{行业}/g, industry);

      // 使用推理模型生成搜索关键词
      const searchPrompt = `请为${industry}行业生成5个最相关的搜索关键词，用于获取行业最新数据和分析。关键词应该包含行业名称、分析维度、时间范围等要素。`;
      
      const searchKeywordsResponse = await axios.post(
        DEEPSEEK_API_URL,
        {
          model: 'deepseek-reasoner',
          messages: [
            {
              role: 'system',
              content: '你是一个专业的行业/公司分析师，擅长生成精准的搜索关键词。',
            },
            {
              role: 'user',
              content: searchPrompt,
            },
          ],
          max_tokens: 2000,
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${DEEPSEEK_API_KEY}`,
          },
        }
      );
      console.log('搜索关键词生成:', searchKeywordsResponse);
      // 从推理结果中提取搜索关键词
      const reasoningContent = searchKeywordsResponse.data.choices[0].message.reasoning_content;
      const searchKeywords = this.extractSearchKeywords(reasoningContent, industry);
      console.log('搜索关键词:', searchKeywords);
      // 使用生成的搜索关键词获取行业数据
      const searchData = await this.getIndustrySearchData(industry, searchKeywords);
      console.log('搜索数据:', searchData);
      // 使用推理模型生成报告
      const response = await axios.post(
        DEEPSEEK_API_URL,
        {
          model: 'deepseek-reasoner',
          messages: [
            {
              role: 'system',
              content: SYSTEM_PROMPT,
            },
            {
              role: 'user',
              content: `我需要一份关于${industry}行业的报告，请按照以下要求撰写:\n\n${prompt}\n\n报告类型: ${reportTypes.find((r: { id: number; title: string }) => r.id === reportId)?.title}\n\n参考以下行业数据:\n\n${JSON.stringify(searchData, null, 2)}`,
            },
          ],
          max_tokens: 4000,
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${DEEPSEEK_API_KEY}`,
          },
        }
      );

      // 获取API响应中的报告内容
      const reportContent = response.data.choices[0].message.content;
      const reportReasoningContent = response.data.choices[0].message.reasoning_content;
      console.log('报告内容:', reportContent);
      console.log('报告推理内容:', reportReasoningContent);
      // 处理报告内容，检查是否有创建mermaid图表的需求
      const processedContent = this.enhanceReportContent(reportContent, industry, reportId);
      console.log('处理后的报告内容:', processedContent);
      // 创建历史记录
      const historyRecord: ReportHistory = {
        id: Date.now().toString(),
        industry,
        reports: [reportId],
        date: new Date().toISOString().split('T')[0],
        status: 'completed',
        content: {
          [reportId]: processedContent
        }
      };

      // 保存历史记录
      await this.saveHistory(historyRecord);

      return processedContent;
    } catch (error) {
      console.error('Error generating report:', error);
      throw new Error('Failed to generate report. Please try again later.');
    }
  }

  // 批量生成多个报告
  public async generateReports(
    industry: string,
    reportIds: number[]
  ): Promise<{ [key: number]: string }> {
    const results: { [key: number]: string } = {};
    const historyRecord: ReportHistory = {
      id: Date.now().toString(),
      industry,
      reports: reportIds,
      date: new Date().toISOString().split('T')[0],
      status: 'processing',
      content: {},
    };

    // 保存初始历史记录
    await this.saveHistory(historyRecord);
    console.log('初始化历史记录，ID:', historyRecord.id);

    try {
      // 并行生成所有报告
      const promises = reportIds.map(async (reportId) => {
        console.log(`开始生成报告ID ${reportId}`);
        const content = await this.generateReport(industry, reportId);
        console.log(`报告ID ${reportId} 生成完成，内容长度: ${content.length}`);
        
        results[reportId] = content;
        return { reportId, content };
      });

      const generatedReports = await Promise.all(promises);
      console.log('所有报告生成完成:', generatedReports.map(r => r.reportId));

      // 更新历史记录
      historyRecord.status = 'completed';
      historyRecord.content = results;
      
      console.log('更新历史记录状态为completed');
      console.log('保存报告内容:', Object.keys(results).map(id => `ID:${id}, 长度:${results[Number(id)].length}`));
      
      await this.saveHistory(historyRecord);
      return results;
    } catch (error) {
      // 更新历史记录为失败状态
      console.error('生成报告过程中出错:', error);
      historyRecord.status = 'failed';
      await this.saveHistory(historyRecord);
      throw error;
    }
  }

  // 从推理内容中提取搜索关键词
  private extractSearchKeywords(reasoningContent: string, industry: string): string[] {
    // 使用正则表达式提取关键词
    const keywordRegex = /[0-9]\.\s*([^\n]+)/g;
    const matches = reasoningContent.matchAll(keywordRegex);
    const keywords = Array.from(matches, match => match[1].trim());
    return keywords.length > 0 ? keywords : this.generateSearchKeywords(industry);
  }

  // 获取行业搜索数据
  public async getIndustrySearchData(industry: string, keywords: string[]): Promise<any> {
    try {
      // 使用后端代理API而不是直接调用Serper
      const searchPromises = keywords.map(keyword => {
        const query = industry + ' ' + keyword;
        console.log(`通过后端代理搜索: ${query}`);
        
        // 使用后端代理API
        return axios.post(
          `${API_BASE_URL}/api/scraper/serper`,
          {
            q: query,
            gl: 'cn',
            hl: 'zh-cn',
            num: 5
          },
          {
            timeout: 15000 // 增加超时时间
          }
        ).catch(error => {
          console.error(`搜索"${keyword}"失败:`, error);
          // 如果后端代理失败，尝试使用备选搜索API
          return axios.get(`${API_BASE_URL}/api/scraper/search?q=${encodeURIComponent(query)}`)
            .then(response => {
              // 将备选API的结果转换成Serper格式
              return {
                data: {
                  organic: response.data.results.map((item: any) => ({
                    title: item.title,
                    link: item.link,
                    snippet: item.snippet
                  }))
                }
              };
            })
            .catch(backupError => {
              console.error(`备选搜索"${keyword}"也失败:`, backupError);
              return { data: { organic: [] } };
            });
        });
      });

      const responses = await Promise.all(searchPromises);
      console.log('搜索结果数量:', responses.length);
      
      // 合并搜索结果
      const mergedResults = {
        organic: this.mergeAndDedupResults(responses.map(r => r.data.organic || [])),
        relatedQuestions: this.mergeAndDedupResults(responses.map(r => r.data.relatedQuestions || [])),
      };

      return mergedResults;
    } catch (error) {
      console.error('获取行业数据失败:', error);
      return {
        organic: [],
        relatedQuestions: []
      };
    }
  }

  // 生成针对行业的多个搜索关键词
  private generateSearchKeywords(industry: string): string[] {
    const currentYear = new Date().getFullYear();
    const lastYear = currentYear - 1;
    
    return [
      `${industry} 行业分析 最新 ${currentYear}年`,
      `${industry} 行业发展趋势 ${currentYear}-${currentYear+5}`,
      `${industry} 市场规模 数据 ${lastYear}-${currentYear}`,
      `${industry} 领先企业 市场份额 对比`,
      `${industry} 最新政策 技术创新`,
    ];
  }

  // 合并并去重搜索结果
  private mergeAndDedupResults(resultArrays: any[][]): any[] {
    const allResults = resultArrays.flat();
    const uniqueResults = [];
    const seenTitles = new Set();
    
    for (const result of allResults) {
      if (result.title && !seenTitles.has(result.title)) {
        seenTitles.add(result.title);
        uniqueResults.push(result);
      }
    }
    
    return uniqueResults.slice(0, 10); // 限制返回结果数量
  }

  // 处理并增强报告内容
  private enhanceReportContent(content: string, industry: string, reportId: number): string {
    // 检查是否已经包含mermaid图表
    const hasMermaid = content.includes('```mermaid');
    
    // 如果没有mermaid图表，并且是特定类型的报告，可以自动添加
    if (!hasMermaid) {
      // 根据报告类型添加合适的图表
      if (reportId === 1) { // 行业分析报告
        content += `\n\n## 行业趋势可视化\n\n\`\`\`mermaid
pie
title ${industry}行业主要参与者市场份额
"头部企业" : 45
"中型企业" : 30
"小型企业" : 15
"新兴创业公司" : 10
\`\`\`\n\n`;
      } else if (reportId === 2) { // 竞品分析报告
        content += `\n\n## 竞争态势分析\n\n\`\`\`mermaid
graph TD
A[市场格局] --> B[现有竞争者]
A --> C[潜在进入者]
A --> D[替代品威胁]
A --> E[供应商议价能力]
A --> F[购买者议价能力]
B --> G[竞争强度]
C --> G
D --> G
E --> G
F --> G
\`\`\`\n\n`;
      } else if (reportId === 5) { // 解决方案路演架构
        content += `\n\n## 实施路线图\n\n\`\`\`mermaid
gantt
title ${industry}解决方案实施计划
dateFormat YYYY-MM-DD
section 阶段一
需求分析: 2023-01-01, 2023-01-30
方案设计: 2023-02-01, 2023-03-15
section 阶段二
开发实施: 2023-03-16, 2023-05-15
测试优化: 2023-05-16, 2023-06-15
section 阶段三
部署上线: 2023-06-16, 2023-06-30
效果评估: 2023-07-01, 2023-07-30
\`\`\`\n\n`;
      }
    } else {
      // 尝试修复现有的 mermaid 图表语法
      content = this.fixMermaidSyntax(content);
    }
    
    return content;
  }

  // 修复 mermaid 语法的辅助方法
  private fixMermaidSyntax(content: string): string {
    // 使用正则表达式找到所有 mermaid 代码块
    const mermaidBlockRegex = /```mermaid\n([\s\S]*?)```/g;
    
    return content.replace(mermaidBlockRegex, (match, mermaidCode) => {
      // 检测和修复常见问题
      
      // 1. 修复饼图语法
      if (mermaidCode.includes('pie title')) {
        mermaidCode = mermaidCode.replace(/pie title/g, 'pie\ntitle');
      }
      
      // 2. 删除多余的空行
      mermaidCode = mermaidCode.replace(/\n\s*\n/g, '\n');
      
      // 3. 确保使用英文引号
      mermaidCode = mermaidCode.replace(/[""]([^""]+)[""](\s*:)/g, '"$1"$2');
      mermaidCode = mermaidCode.replace(/['']([^'']+)[''](\s*:)/g, '"$1"$2');
      
      // 4. 修复甘特图日期格式
      if (mermaidCode.includes('gantt')) {
        // 检查是否有日期格式定义
        if (!mermaidCode.includes('dateFormat')) {
          mermaidCode = mermaidCode.replace(/gantt\n/, 'gantt\ndateFormat YYYY-MM-DD\n');
        }
        
        // 修复任务定义格式 (使用冒号而不是逗号)
        mermaidCode = mermaidCode.replace(/(\w+)(\s*),(\s*)([0-9-]+)(\s*),(\s*)([0-9-]+)/g, '$1: $4, $7');
      }
      
      return '```mermaid\n' + mermaidCode + '```';
    });
  }
}

// 导出服务实例
export const reportService = new ReportService();