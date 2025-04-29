import axios from 'axios';
import { openDB, DBSchema, IDBPDatabase } from 'idb';
import { reportTypes, reportTemplates } from '../types/reportTypes';

// 环境变量


const DEEPSEEK_API_KEY = import.meta.env.VITE_DEEPSEEK_API_KEY || '';
const DEEPSEEK_API_URL = 'https://api.deepseek.com/v1/chat/completions';
// const SERPER_API_KEY = import.meta.env.VITE_SERPER_API_KEY || '';
// const SERPER_API_URL = 'https://google.serper.dev/search';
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
const SYSTEM_PROMPT = `你是一名多功能顶级报告撰写分析师，请根据指令生成一份针对特定行业的专业分析报告。`;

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

  // // 初始化模板数据
  // public async initializeTemplates() {
  //   const db = await this.dbPromise;
  //   const tx = db.transaction('templates', 'readwrite');
  //   // const store = tx.objectStore('templates');

  //   // const templatesData = [
  //   //   {
  //   //     id: 1,
  //   //     title: '行业分析报告（战略决策版·增强型）',
  //   //     description: '三维分析模型升级，含政策时效、技术代际、价值密度等量化维度',
  //   //     template: reportTemplates[1],
  //   //     analysisDimensions: ['政策牵引力矩阵', '技术成熟度曲线', '经济价值热力图', '产业链风险图谱']
  //   //   },
  //   //   {
  //   //     id: 2,
  //   //     title: '商业模式解构报告（数据驱动版）',
  //   //     description: '基于JTBD理论与动态护城河模型的深度解构',
  //   //     template: reportTemplates[2],
  //   //     analysisDimensions: ['价值主张量化模型', '核心资源护城河指数', '财务引擎阶梯模型', '价值链方差分析']
  //   //   },
  //   //   {
  //   //     id: 3,
  //   //     title: '竞品分析报告（生态位穿透版）',
  //   //     description: '融合数字生态成熟度与动态竞争矩阵的多维分析',
  //   //     template: reportTemplates[3],
  //   //     analysisDimensions: ['生态位分类体系', '技术专利质量评估', '竞争格局三维矩阵', '破局点可行性分析']
  //   //   },
  //   //   {
  //   //     id: 4,
  //   //     title: '决策链穿透访谈报告（量化决策版）',
  //   //     description: '三级决策者需求建模与ICE+R优先级评估',
  //   //     template: reportTemplates[4],
  //   //     analysisDimensions: ['决策者痛点热力图', '审批效率指数', '需求优先级矩阵', '决策流程可视化']
  //   //   },
  //   //   {
  //   //     id: 5,
  //   //     title: '全场景数字化及AI产品（创新）',
  //   //     description: '全场景创新解决方案',
  //   //     template: reportTemplates[5],
  //   //     analysisDimensions: ['数据资产目录体系', '算法引擎性能指标', 'HEART体验监测', '创新可行性评估']
  //   //   },
  //   //   {
  //   //     id: 6,
  //   //     title: '解决方案路演架构（投资人友好版）',
  //   //     description: '损失量化金字塔与财务模型可视化设计',
  //   //     template: reportTemplates[6],
  //   //     analysisDimensions: ['痛点三级量化', '专利防御矩阵', 'ROI爬坡曲线', '三维应急预案']
  //   //   },
  //   // ];

  //   // for (const template of reportTypes) {
  //   //   await store.put(template);
  //   // }

  //   // await tx.done;
  //   // return templatesData;
  // }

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
  public async generateReport(industry: string, reportId: number, customPrompt?: string): Promise<string> {
    try {
        // 获取报告类型
        const reportType = reportTypes.find((r: { id: number; title: string }) => r.id === reportId)?.title;
        if (!reportType) {
            throw new Error(`报告类型ID ${reportId} 不存在`);
        }

        // 获取当前日期
        const currentDate = new Date().toISOString().split('T')[0];

        // 使用推理模型生成搜索关键词
        const searchPrompt = `当前日期是 ${currentDate}，请为 ${industry} 行业的 ${customPrompt} 报告模版提示词生成 5 个最相关的搜索关键词，用于获取撰写报告所需的最新数据和分析。关键词应该包含行业名称、分析维度、时间范围等要素。请以数组形式返回，例如 ["关键词1", "关键词2", "关键词3", "关键词4", "关键词5"]。`;

        const searchKeywordsResponse = await axios.post(
            DEEPSEEK_API_URL,
            {
                model: 'deepseek-reasoner',
                messages: [
                    {
                        role: 'system',
                        content: '你是一个专业的行业/公司分析师，擅长生成精准的搜索关键词。返回格式为数组，严格按照这个生成！！！ ["关键词1", "关键词2", "关键词3", "关键词4", "关键词5"]。',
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

        // 直接从响应中获取关键词数组（字符串形式）
        const searchKeywordsStr = searchKeywordsResponse.data.choices[0].message.content;
        let searchKeywords;
        try {
            searchKeywords = JSON.parse(searchKeywordsStr);
        } catch (parseError) {
            console.error('解析关键词数组时出错:', parseError);
            searchKeywords = [industry, industry +' ' + reportTypes[reportId-1].title, industry + '最新进展']
            // throw new Error('无法解析大模型返回的关键词数组，请检查大模型返回格式。');
        }
        console.log('搜索关键词:', searchKeywords);
        searchKeywords.push(industry+"最新进展")
        searchKeywords.push(industry+"大佬发言")
        // searchKeywords.push(industry+"最新进展量子位")
        // searchKeywords.push(industry+"最新进展机器之心")
        // searchKeywords.push("最新进展agent")
        // 使用生成的搜索关键词获取行业数据
        const searchData = await this.getIndustrySearchData(industry, searchKeywords);
        console.log('搜索数据:', searchData);

        // 确定使用的提示词 - 使用传入的自定义提示词或者备用
        const finalPrompt = customPrompt || `请生成一份关于${industry}行业的详细分析报告，类型为${reportType}`;
        console.log('使用的提示词:', finalPrompt);
        console.log( `你是${reportTypes[reportId-1].role}，专长于根据${industry}行业, 擅长撰写${reportTypes[reportId-1].title}`+SYSTEM_PROMPT)
        // 使用推理模型生成报告
        const response = await axios.post(
            DEEPSEEK_API_URL,
            {
                model: 'deepseek-reasoner',
                messages: [
                    {
                        role: 'system',
                        // content: `你是${reportTypes[reportId-1].role}，专长于根据${industry}行业, 擅长撰写${reportTypes[reportId-1].title}`+SYSTEM_PROMPT,
                        content: SYSTEM_PROMPT,
                    },
                    {
                        role: 'user',
                        content: `${finalPrompt}\n\n参考以下数据:\n\n${JSON.stringify(searchData, null, 2)},报告文字不低于5000字。 如果有数据要展示，数据可视化格式要求:
- 使用 mermaid 语法创建图表，必须确保语法完全正确且符合最新规范
- 请使用最简单、兼容性最好的 mermaid 语法，避免使用复杂或实验性功能
- 图表内不要使用中文引号，请使用英文引号
- 图表中不能使用特殊符号或表情符号
- 遵循严格的语法要求：行与行之间不能有多余空行，每个元素定义后必须使用正确的连接符
- 甘特图必须使用YYYY-MM-DD日期格式，不要使用季度(Q1/Q2)等非标准日期格式
- 所有图表必须尽可能简单，确保能够正常渲染

严格遵守以下内容要求：
- 不要在报告中添加虚假的字数统计（如"报告全文共XX字"）
- 不要使用未来日期，当前日期是${new Date().toISOString().split('T')[0]}，不要声明数据截止到未来日期
- 所有数据预测和趋势分析应明确标记为"预测"或"趋势展望"
- 不要声称报告基于尚未发生的数据或事件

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

确保所有图表都严格遵循以上示例格式，不要使用任何复杂特性或自定义样式。报告中的其他内容应符合markdown格式规范，标题从一级标题开始，保持统一编号和层次结构。`,
                    },
                ],
                max_tokens: 8000,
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
            date: currentDate,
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
    reportIds: number[],
    customPrompts?: { [key: number]: string }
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
        // 使用指定的自定义提示词或者null
        const customPrompt = customPrompts ? customPrompts[reportId] : undefined;
        console.log(`报告ID ${reportId} ${customPrompt ? '使用自定义提示词' : '使用默认提示词'}`);
        
        const content = await this.generateReport(industry, reportId, customPrompt);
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
          `${API_BASE_URL}/api/scrape/serper`,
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
          return axios.get(`${API_BASE_URL}/api/scrape/search?q=${encodeURIComponent(query)}`)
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

      // 添加特定行业数据网站的爬取
      const specificDataPromises = this.scrapeIndustrySpecificWebsites(industry);

      // 并行执行所有搜索和爬取任务
      const allPromises = [...searchPromises, ...specificDataPromises];
      const responses = await Promise.all(allPromises);
      console.log('搜索和爬取结果数量:', responses.length);
      
      // 分离普通搜索结果和专业数据源结果
      const searchResults = responses.slice(0, searchPromises.length);
      const specificDataResults = responses.slice(searchPromises.length);
      
      // 合并搜索结果
      const mergedSearchResults = {
        organic: this.mergeAndDedupResults(searchResults.map(r => r.data.organic || [])),
        relatedQuestions: this.mergeAndDedupResults(searchResults.map(r => r.data.relatedQuestions || [])),
      };
      
      // 处理特定网站数据
      const industrySpecificData = this.processSpecificWebsiteData(specificDataResults);
      
      // 合并所有结果
      return {
        ...mergedSearchResults,
        industrySpecificData
      };
    } catch (error) {
      console.error('获取行业数据失败:', error);
      return {
        organic: [],
        relatedQuestions: [],
        industrySpecificData: []
      };
    }
  }

  // 爬取特定行业数据网站
  private scrapeIndustrySpecificWebsites(industry: string): Promise<any>[] {
    // 定义行业特定数据源
    const specificDataSources = [
      {
        name: '36氪',
        // url: `${API_BASE_URL}/api/scrape/specific?url=https://www.jiqizhixin.com/search?q=${encodeURIComponent(industry)}`,
         url: `${API_BASE_URL}/api/scrape/${encodeURIComponent(industry+"36氪")}`,
        type: 'ai-agent'
      },
        {
        name: '量子位',
        // url: `${API_BASE_URL}/api/scrape/specific?url=https://www.jiqizhixin.com/search?q=${encodeURIComponent(industry)}`,
         url: `${API_BASE_URL}/api/scrape/${encodeURIComponent(industry+"量子位")}`,
        type: 'ai-agent'
      },
      {
        name: '机器之心',
        // url: `${API_BASE_URL}/api/scrape/specific?url=https://www.jiqizhixin.com/search?q=${encodeURIComponent(industry)}`,
         url: `${API_BASE_URL}/api/scrape/${encodeURIComponent(industry+"机器之心")}`,
        type: 'ai-agent'
      },
      {
        name: 'Hugging Face',
        url: `${API_BASE_URL}/api/scrape/${encodeURIComponent("agent")}`,
        type: 'ai-agent'
      },
      // {
      //   name: '国家统计局',
      //   url: `${API_BASE_URL}/api/scrape/specific?url=https://data.stats.gov.cn/search.htm&keyword=${encodeURIComponent(industry)}`,
      //   type: 'official'
      // },
      // {
      //   name: '中国产业信息网',
      //   url: `${API_BASE_URL}/api/scrape/specific?url=https://www.chyxx.com/search/${encodeURIComponent(industry)}.html`,
      //   type: 'industry'
      // },
      // {
      //   name: '艾媒咨询',
      //   url: `${API_BASE_URL}/api/scrape/specific?url=https://www.iimedia.cn/search.jsp?keyword=${encodeURIComponent(industry)}`,
      //   type: 'research'
      // },
      // {
      //   name: '前瞻产业研究院',
      //   url: `${API_BASE_URL}/api/scrape/specific?url=https://www.qianzhan.com/search/q-${encodeURIComponent(industry)}.html`,
      //   type: 'research'
      // },
      // {
      //   name: '智研咨询',
      //   url: `${API_BASE_URL}/api/scrape/specific?url=https://www.chyxx.com/research/${encodeURIComponent(industry)}/`,
      //   type: 'research'
      // },
      {
        name: '搜狗微信搜索',
        url: `${API_BASE_URL}/api/scrape/specific?url=https://weixin.sogou.com/weixin?type=2&query=${encodeURIComponent(industry)}`,
        type: 'wechat'
      },
      // {
      //   name: '百度文心一言',
      //   url: `${API_BASE_URL}/api/scrape/specific?url=https://chat.baidu.com/search?pd=csaitab&setype=csaitab&q=${encodeURIComponent(industry)}`,
      //   type: 'ai-search'
      // },
      // {
      //   name: '360智脑',
      //   url: `${API_BASE_URL}/api/scrape/specific?url=https://www.n.cn/search/${encodeURIComponent(industry)}`,
      //   type: 'ai-search'
      // },
      // {
      //   name: '秘塔搜索',
      //   url: `${API_BASE_URL}/api/scrape/specific?url=https://metaso.cn/search?q=${encodeURIComponent(industry)}`,
      //   type: 'ai-search'
      // }
    ];
    
    // 根据行业添加特定的专业数据源
    const industrySpecificSources = this.getIndustrySpecificDataSources(industry);
    const allDataSources = [...specificDataSources, ...industrySpecificSources];

    // 创建爬取任务
    return allDataSources.map(source => {
      return axios.get(source.url, {
        timeout: 20000,
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        }
      })
      .then(response => {
        return {
          data: {
            source: source.name,
            type: source.type,
            results: response.data.results || [],
            stats: response.data.stats || null
          }
        };
      })
      .catch(error => {
        console.error(`爬取${source.name}失败:`, error);
        return {
          data: {
            source: source.name,
            type: source.type,
            results: [],
            error: true
          }
        };
      });
    });
  }
  
  // 根据行业获取特定的专业数据源
  private getIndustrySpecificDataSources(industry: string): any[] {
    // 行业特定数据源映射表
    const industryDataSourceMap: {[key: string]: any[]} = {
      '医疗': [
        {
          name: '丁香园',
          url: `${API_BASE_URL}/api/scrape/specific?url=https://www.dxy.cn/search/index?keyword=${encodeURIComponent(industry)}`,
          type: 'medical'
        },
        {
          name: '医脉通',
          url: `${API_BASE_URL}/api/scrape/specific?url=https://www.medlive.cn/search/result?keywords=${encodeURIComponent(industry)}`,
          type: 'medical'
        }
      ],
      '教育': [
        {
          name: '中国教育信息网',
          url: `${API_BASE_URL}/api/scrape/specific?url=http://www.edu.cn/search?q=${encodeURIComponent(industry)}`,
          type: 'education'
        }
      ],
      '金融': [
        {
          name: '东方财富网',
          url: `${API_BASE_URL}/api/scrape/specific?url=https://so.eastmoney.com/web/s?keyword=${encodeURIComponent(industry)}`,
          type: 'finance'
        },
        {
          name: '中国人民银行',
          url: `${API_BASE_URL}/api/scrape/specific?url=http://www.pbc.gov.cn/rmyh/105226/105442/index.html?keywords=${encodeURIComponent(industry)}`,
          type: 'finance'
        }
      ],
      '制造': [
        {
          name: '中国制造网',
          url: `${API_BASE_URL}/api/scrape/specific?url=https://cn.made-in-china.com/market/${encodeURIComponent(industry)}/`,
          type: 'manufacturing'
        }
      ],
      '科技': [
        {
          name: '36氪',
          url: `${API_BASE_URL}/api/scrape/specific?url=https://36kr.com/search/articles/${encodeURIComponent(industry)}`,
          type: 'tech'
        },
        {
          name: 'IT桔子',
          url: `${API_BASE_URL}/api/scrape/specific?url=https://www.itjuzi.com/search?keyword=${encodeURIComponent(industry)}`,
          type: 'tech'
        }
      ],
      '智慧医疗': [
        {
          name: '动脉网',
          url: `${API_BASE_URL}/api/scrape/specific?url=https://vcbeat.net/?s=${encodeURIComponent(industry)}`,
          type: 'medical-tech'
        },
        {
          name: '健康界',
          url: `${API_BASE_URL}/api/scrape/specific?url=https://www.cn-healthcare.com/search?q=${encodeURIComponent(industry)}`,
          type: 'medical'
        }
      ],
      '智能体1': [
        {
          name: '36氪',
          // url: `${API_BASE_URL}/api/scrape/specific?url=https://www.jiqizhixin.com/search?q=${encodeURIComponent(industry)}`,
           url: `${API_BASE_URL}/api/scrape/${encodeURIComponent(industry+"36氪")}`,
          type: 'ai-agent'
        },
          {
          name: '量子位',
          // url: `${API_BASE_URL}/api/scrape/specific?url=https://www.jiqizhixin.com/search?q=${encodeURIComponent(industry)}`,
           url: `${API_BASE_URL}/api/scrape/${encodeURIComponent(industry+"量子位")}`,
          type: 'ai-agent'
        },
        {
          name: '机器之心',
          // url: `${API_BASE_URL}/api/scrape/specific?url=https://www.jiqizhixin.com/search?q=${encodeURIComponent(industry)}`,
           url: `${API_BASE_URL}/api/scrape/${encodeURIComponent(industry+"机器之心")}`,
          type: 'ai-agent'
        },
        {
          name: 'Hugging Face',
          url: `${API_BASE_URL}/api/scrape/${encodeURIComponent("agent")}`,
          type: 'ai-agent'
        }
      ],
      '人形机器人': [
        {
          name: '高工机器人网',
          url: `${API_BASE_URL}/api/scrape/${encodeURIComponent(industry)}`,
          type: 'robotics'
        },
        {
          name: 'OFweek机器人网',
          url: `${API_BASE_URL}/api/scrape/specific?url=https://robot.ofweek.com/CAT-201710-humanoid.html?q=${encodeURIComponent(industry)}`,
          type: 'robotics'
        },
        {
          name: '中国机器人产业联盟',
          url: `${API_BASE_URL}/api/scrape/specific?url=http://cria.mei.net.cn/search?q=${encodeURIComponent(industry)}`,
          type: 'robotics'
        }
      ],
      '半导体': [
        {
          name: '半导体行业观察',
          url: `${API_BASE_URL}/api/scrape/specific?url=https://www.semi.org.cn/site/search?keywords=${encodeURIComponent(industry)}`,
          type: 'semiconductor'
        },
        {
          name: 'EE Times',
          url: `${API_BASE_URL}/api/scrape/specific?url=https://www.eet-china.com/search?q=${encodeURIComponent(industry)}`,
          type: 'semiconductor'
        },
        {
          name: '中国电子网',
          url: `${API_BASE_URL}/api/scrape/specific?url=https://www.cena.com.cn/search?q=${encodeURIComponent(industry)}`,
          type: 'semiconductor'
        },
        {
          name: '集微网',
          url: `${API_BASE_URL}/api/scrape/specific?url=https://www.laoyaoba.com/search?keyword=${encodeURIComponent(industry)}`,
          type: 'semiconductor'
        }
      ]
    };
    
    // 查找匹配的行业特定数据源
    for (const [key, sources] of Object.entries(industryDataSourceMap)) {
      if (industry.includes(key)) {
        return sources;
      }
    }
    
    // 如果没有匹配的特定行业数据源，返回空数组
    return [];
  }
  
  // 处理特定网站数据，整合为有用的格式
  private processSpecificWebsiteData(specificDataResults: any[]): any[] {
    const processedData = specificDataResults
      .filter(result => result.data && Array.isArray(result.data.results) && result.data.results.length > 0)
      .map(result => {
        // 提取最多5个最相关的结果
        const topResults = result.data.results.slice(0, 5).map((item: any) => ({
          title: item.title || '',
          link: item.link || '',
          summary: item.summary || item.snippet || '',
          date: item.date || '',
          source: result.data.source
        }));
        
        return {
          source: result.data.source,
          type: result.data.type,
          results: topResults,
          hasStats: !!result.data.stats
        };
      });
    
    // 按类型分组，确保数据多样性
    const groupedByType: {[key: string]: any[]} = {};
    processedData.forEach(item => {
      if (!groupedByType[item.type]) {
        groupedByType[item.type] = [];
      }
      groupedByType[item.type].push(item);
    });
    
    // 从每个类型中选取一些结果，确保多样性
    const finalResults: any[] = [];
    Object.values(groupedByType).forEach(group => {
      group.forEach(item => {
        finalResults.push(item);
      });
    });
    
    return finalResults;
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
    
    // 清理报告中的虚假字数统计和未来日期
    content = this.cleanReportContent(content);
    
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

  // 清理报告内容，移除不准确的字数统计和未来日期
  private cleanReportContent(content: string): string {
    const currentDate = new Date();
    const currentYear = currentDate.getFullYear();
    const currentMonth = currentDate.getMonth() + 1; // JavaScript月份从0开始
    
    // 清理虚假字数统计
    content = content.replace(/报告全文共\s*[\d,\.]+\s*字/g, '');
    content = content.replace(/总计\s*[\d,\.]+\s*字/g, '');
    content = content.replace(/共计\s*[\d,\.]+\s*字/g, '');
    
    // 清理未来日期
    // 匹配类似"数据截止到2025年6月"的模式
    const futureDatePattern = new RegExp(`数据截止(到|至)?(\\d{4})年(\\d{1,2})月`, 'g');
    content = content.replace(futureDatePattern, (match, p1, year, month) => {
      // 如果年份大于当前年份，或者同年但月份大于当前月份，则替换为当前日期
      if (parseInt(year) > currentYear || (parseInt(year) === currentYear && parseInt(month) > currentMonth)) {
        return `数据截止至${currentYear}年${currentMonth}月`;
      }
      return match; // 如果是过去的日期，保持不变
    });
    
    // 清理其他可能的未来日期表述
    content = content.replace(new RegExp(`(${currentYear + 1}|${currentYear + 2}|${currentYear + 3})年(的)?数据显示`, 'g'), 
      `${currentYear}年预测数据显示`);
    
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
        } else if (mermaidCode.includes('dateFormat YYYY-Q')) {
          // 替换季度格式为标准日期格式
          mermaidCode = mermaidCode.replace(/dateFormat YYYY-Q/, 'dateFormat YYYY-MM-DD');
          
          // 替换季度表示法，例如 2025-Q1 转换为 2025-01-01
          mermaidCode = mermaidCode.replace(/(\d{4})-Q1/g, '$1-01-01');
          mermaidCode = mermaidCode.replace(/(\d{4})-Q2/g, '$1-04-01');
          mermaidCode = mermaidCode.replace(/(\d{4})-Q3/g, '$1-07-01');
          mermaidCode = mermaidCode.replace(/(\d{4})-Q4/g, '$1-10-01');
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