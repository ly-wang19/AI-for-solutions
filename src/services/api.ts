import axios from 'axios';
import * as cheerio from 'cheerio';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import mammoth from 'mammoth';
import { openDB, DBSchema, IDBPDatabase } from 'idb';

// 初始化pdf.js
pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdfjs-dist/build/pdf.worker.mjs';

// 环境变量配置
const DEEPSEEK_API_KEY = import.meta.env.VITE_DEEPSEEK_API_KEY || '';
const DEEPSEEK_API_URL = 'https://api.deepseek.com/v1/chat/completions';
const SERPER_API_KEY = import.meta.env.VITE_SERPER_API_KEY || '';
const SERPER_API_URL = 'https://google.serper.dev/search';
const API_BASE_URL = import.meta.env.VITE_API_URL || '';
// 类型定义
export interface CompetitorInfo {
    name: string;
    products: string[];
    techStack: string[];
    strengths: string[];
    weaknesses: string[];
    marketShare: string;
    customerTypes: string[];
    pricing: {
        model: string;
        range: string;
    };
}

export interface CompetitorStrategy {
    name: string;
    description: string;
    implementation: string[];
    timeline: string;
    impact: string;
}

export interface CompetitorAnalysis {
    competitors: CompetitorInfo[];
    aiProviders: CompetitorSearchResult[];
    supplyChain: CompetitorSearchResult[];
    payment: CompetitorSearchResult[];
    logistics: CompetitorSearchResult[];
    marketing: CompetitorSearchResult[];
    customerService: CompetitorSearchResult[];
    dataAnalytics: CompetitorSearchResult[];
    solutionProviders: CompetitorSearchResult[];
    strategies: {
        strategies: CompetitorStrategy[];
        breakthroughPoints: string[];
        roadmap: {
            phase1: string[];
            phase2: string[];
        };
        expectedResults: {
            efficiency: string;
            cost: string;
            competitive: string;
        };
    };
    report: string;
}

export interface CompanySearchResult {
    name: string;
    description: string;
    industry: string;
    size: '大型企业' | '中型企业' | '小型企业' | '微型企业' | '未知规模';
    employeeCount: number;
    location: string;
    founded: string;
    founder: {
        name: string;
        background: string;
        views: string[];
    };
    website?: string;
    knowledgeFragments: string;
    businessPainPoints: string[];
    aiDigitalNeeds: string[];
    parsedFiles: { [key: string]: string };
    dataQuality: {
        score: number;
        issues?: string[];
    };
    executives: {
        name: string;
        position: string;
        views: string[];
    }[];
    competitorAnalysis?: CompetitorAnalysis;
}

export interface AIRecommendation {
  id: string;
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
  feedback?: { [key: string]: any; timestamp: number };
}

interface AIRecommendationInput {
  recommendationId?: string;
  scenario: string;
  solution: string;
  implementation: string;
  benefits?: string[];
  predictedImpact?: {
    efficiency: number;
    costReduction: number;
    roiMonths: number;
  };
  confidence?: number;
}

interface WebpageCache {
  content: string;
  timestamp: number;
}

// 数据库Schema
interface CompanyDBSchema extends DBSchema {
  searchResults: {
    key: string; // 公司名称
    value: {
      data: CompanySearchResult;
      metadata: {
        timestamp: number;
        sources: string[];
        confidence: number;
      };
    };
  };
  webpageCache: {
    key: string; // URL
    value: WebpageCache;
  };
  feedback: {
    key: string; // timestamp
    value: {
      companyId: string;
      recommendationId: string;
      relevance: number; // 1-5
      practicality: number; // 1-5
      comments?: string;
      timestamp: number;
    };
  };
  recommendations: {
    key: string; // 公司名称
    value: AIRecommendation[];
  };
}

const DB_NAME = 'enterprise-ai-assistant';
const CACHE_EXPIRY_DAYS = 7;

// 免费数据源配置
const DATA_SOURCES = {
  // 企业官网识别规则
  OFFICIAL_WEBSITE: {
    keyPages: ['关于我们', '公司简介', '发展历程', '企业文化', '招贤纳士'],
    keyElements: ['#about', '.company-profile', 'footer', '.introduction']
  },
  // 行业数据来源
  INDUSTRY_DATA: [
    {
      name: '国家统计局',
      url: 'http://www.stats.gov.cn',
      searchPath: '/s?q='
    },
    {
      name: '中国产业信息网',
      url: 'https://www.chyxx.com',
      searchPath: '/search?keyword='
    }
  ],
  // 政府公开数据
  GOV_DATA: [
    'http://www.gsxt.gov.cn' // 国家企业信用信息公示系统
  ]
};

// 文件解析服务
class FileParserService {
  public async parseFile(file: File): Promise<string> {
    const extension = file.name.split('.').pop()?.toLowerCase();
    
    try {
      if (file.type === 'application/pdf' || extension === 'pdf') {
        return await this.parsePDF(file);
      } 
      else if (file.type.includes('word') || ['docx', 'doc'].includes(extension || '')) {
        return await this.parseWord(file);
      }
      else if (file.type === 'text/plain' || extension === 'txt') {
        return await file.text();
      }
      else {
        throw new Error(`不支持的文件类型: ${file.name}`);
      }
    } catch (error) {
      console.error(`文件解析失败: ${file.name}`, error);
      throw new Error(`文件解析失败: ${file.name}`);
    }
  }

  private async parsePDF(file: File): Promise<string> {
    const dataBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: new Uint8Array(dataBuffer) }).promise;
    let text = '';
    
    // 限制最多解析10页防止性能问题
    for (let i = 1; i <= Math.min(pdf.numPages, 10); i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      text += content.items
        .map((item: any) => item.str)
        .filter((str: string) => str.trim().length > 0)
        .join(' ') + '\n';
    }
    return text;
  }

  private async parseWord(file: File): Promise<string> {
    const arrayBuffer = await file.arrayBuffer();
    const { text } = await mammoth.extractRawText({ buffer: arrayBuffer });
    return text || '';
  }
}

interface BaseSearchResult {
    title: string;
    snippet: string;
    type?: 'organic' | 'question' | 'related';
}

interface SearchResult extends BaseSearchResult {
    link: string;
}

interface QuestionResult extends BaseSearchResult {
    type: 'question';
}

interface RelatedResult extends BaseSearchResult {
    type: 'related';
}

type SearchResultType = SearchResult | QuestionResult | RelatedResult;

interface CompetitorSearchResult extends SearchResult {
    category: string;
    website: string;
}

interface CategorizedResults {
    aiProviders: CompetitorSearchResult[];
    supplyChain: CompetitorSearchResult[];
    payment: CompetitorSearchResult[];
    logistics: CompetitorSearchResult[];
    marketing: CompetitorSearchResult[];
    customerService: CompetitorSearchResult[];
    dataAnalytics: CompetitorSearchResult[];
    competitors: CompetitorSearchResult[];
    solutionProviders: CompetitorSearchResult[];
    strategies: {
        strategies: CompetitorStrategy[];
        breakthroughPoints: string[];
        roadmap: {
            phase1: string[];
            phase2: string[];
        };
        expectedResults: {
            efficiency: string;
            cost: string;
            competitive: string;
        };
    };
    report: string;
}

interface SerperResponse {
  organic?: Array<{
    title: string;
    snippet: string;
    link: string;
  }>;
  relatedQuestions?: Array<{
    question: string;
    answer: string;
  }>;
  relatedSearches?: Array<{
    query: string;
  }>;
}

// 网页抓取服务
class WebScraper {
  protected dbPromise: Promise<IDBPDatabase<CompanyDBSchema>>;

  constructor() {
    this.dbPromise = openDB<CompanyDBSchema>(DB_NAME, 1, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('webpageCache')) {
          db.createObjectStore('webpageCache');
        }
        if (!db.objectStoreNames.contains('recommendations')) {
          db.createObjectStore('recommendations');
        }
      },
    });
  }

  public async scrapeOfficialWebsite(companyName: string): Promise<{ content: string; url: string }> {
    // 第一步：通过搜索引擎找到官网
    const searchResults = await this.searchWeb(`${companyName} 官网`);
    // 第二步：识别最可能的官网
    const officialSite = this.identifyOfficialSite(searchResults, companyName);
    if (!officialSite.url) return { content: '', url: '' };

    // 第三步：抓取官网内容
    const content = await this.scrapeWebsite(officialSite.url);
    console.log(content);
    return { content, url: officialSite.url };
  }

  public async searchWeb(query: string): Promise<SearchResultType[]> {
    try {
      console.log(`使用Serper API搜索: ${query}`);
      
      // 首先尝试使用Serper API
      const response = await axios.get<SerperResponse>(`${SERPER_API_URL}`, {
        headers: {
          'X-API-KEY': SERPER_API_KEY,
          'Content-Type': 'application/json'
        },
        params: {
          q: query
        },
        timeout: 5000 // 5秒超时
      });

      const results: SearchResultType[] = [];
      
      // 处理有机搜索结果
      if (response.data.organic) {
        const organicResults = await Promise.all(
          response.data.organic.map(item => this.transformSearchResult(item))
        );
        results.push(...organicResults);
      }

      // 处理相关问题
      if (response.data.relatedQuestions) {
        const questionResults = await Promise.all(
          response.data.relatedQuestions.map(item => this.transformSearchResult({
            title: item.question,
            snippet: item.answer,
            type: 'question'
          }))
        );
        results.push(...questionResults);
      }

      // 处理相关搜索
      if (response.data.relatedSearches) {
        const relatedResults = await Promise.all(
          response.data.relatedSearches.map(item => this.transformSearchResult({
            title: item.query,
            snippet: '',
            type: 'related'
          }))
        );
        results.push(...relatedResults);
      }

      return results;
    } catch (error) {
      console.error('Serper API搜索失败:', error);
      
      // 尝试使用后端API作为备选方案
      try {
        console.log('尝试使用后端API搜索...');
        const backendApiUrl = import.meta.env.VITE_API_URL;
        if (backendApiUrl) {
          const apiUrl = `${backendApiUrl}/api/scraper/search?q=${encodeURIComponent(query)}`;
          console.log(`调用后端API: ${apiUrl}`);
          
          const response = await axios.get(apiUrl, { timeout: 10000 });
          if (response.data && Array.isArray(response.data.results)) {
            return response.data.results.map((item: any) => ({
              title: item.title || '搜索结果',
              snippet: item.snippet || item.description || '',
              link: item.link || '',
              type: 'organic'
            }));
          }
        }
      } catch (backendError) {
        console.error('后端API搜索失败:', backendError);
      }
      
      // 返回一些模拟数据以避免UI崩溃
      return [
        {
          title: `搜索 "${query}" 的结果`,
          snippet: '无法连接到搜索服务，请稍后再试。',
          link: '',
          type: 'organic'
        } as SearchResult
      ];
    }
  }

  private async transformSearchResult(result: any): Promise<SearchResultType> {
    if (result.type === 'question') {
      return {
        title: result.title,
        snippet: result.snippet,
        type: 'question'
      } as QuestionResult;
    } else if (result.type === 'related') {
      return {
        title: result.title,
        snippet: result.snippet,
        type: 'related'
      } as RelatedResult;
    } else {
      return {
        title: result.title,
        snippet: result.snippet,
        link: result.link || '',
        type: 'organic'
      } as SearchResult;
    }
  }

  /**
   * 从搜索结果中识别企业官网
   * @param results 搜索引擎结果数组
   * @param companyName 企业名称（中文）
   * @returns 最可能的官网URL和标题
   */
  private identifyOfficialSite(results: any[], companyName: string): { url: string; title: string } {
      if (!results || results.length === 0) {
          console.log('搜索结果为空，无法识别官网');
          return { url: '', title: '' };
      }

      // 1. 准备企业名称的所有可能变体（中英文组合）
      const nameVariations = this.getNameVariations(companyName);
      // 2. 官网常见关键词（中英文）
      const officialKeywords = ['官网', '官方网站', '官方', '首页', '欢迎您', 'enterprise', 'official', 'home'];
      // 3. 需要排除的非官网域名关键词
      const blacklist = ['baike', 'wikipedia', 'map', 'news', 'blog', 'weibo', 'zhihu', 'tianyancha'];

      for (const result of results) {
          if (!result || !result.link) {
              continue;
          }
          
          // 排除百科/社交媒体等非官网结果
          if (blacklist.some(term => result.link.includes(term))) {
              continue;
          }
          
          // 检查标题/链接是否含有关键词
          const isOfficial = officialKeywords.some(kw => 
              (result.title && result.title.includes(kw)) || 
              result.link.includes(kw));
          console.log(`检查: ${result.title} | 关键词: ${isOfficial}`);
          
          // 提取主域名进行比较
          const domain = this.extractDomain(result.link);
          // 检查域名是否包含企业名称变体
          const matchesName = nameVariations.some(name => 
              domain.includes(name.toLowerCase()));
          
          console.log(`检测: ${result.link} | 域名: ${domain} | 匹配: ${matchesName}`);
          
          // 满足任意条件即视为官网
          if (isOfficial || matchesName) {
              return {
                  url: this.normalizeUrl(result.link), // 标准化URL
                  title: result.title || ''
              };
          }
      }
      
      // 默认返回第一条结果
      return results[0] ? { 
          url: this.normalizeUrl(results[0].link),
          title: results[0].title || ''
      } : { url: '', title: '' };
  }

  /**
   * 生成企业名称变体（支持中英文）
   * @example "瑞幸咖啡" -> ["瑞幸", "瑞幸咖啡", "luckin", "luckincoffee"]
   */
  private getNameVariations(companyName: string): string[] {
      const variations = [];
      
      // 中文变体
      variations.push(companyName); // 全称
      if (companyName.length >= 2) {
          variations.push(companyName.slice(0, 2)); // 前2字
          if (companyName.length > 4) {
              variations.push(companyName.slice(0, 4)); // 前4字
          }
      }
      
      // 常见企业英文名映射（需根据实际情况补充）
      const nameMap: Record<string, string[]> = {
          '瑞幸': ['luckin', 'luckincoffee'],
          '腾讯': ['tencent'],
          '阿里巴巴': ['alibaba'],       
          '东方甄选': ['eastbuy', 'dfzx', 'dongfangzhenxuan'],
          '抖音': ['douyin', 'bytedance'],
          // 可继续添加其他企业...
      };
      
      // 添加英文变体
      for (const [zhName, enNames] of Object.entries(nameMap)) {
          if (companyName.includes(zhName)) {
              variations.push(...enNames);
          }
      }
      
      return variations;
  }

  /**
   * 提取主域名核心部分
   * @example "https://www.luckincoffee.com.cn" -> "luckincoffee"
   */
  private extractDomain(url: string): string {
      try {
          return new URL(url).hostname
              .replace('www.', '')
              .split('.')[0];
      } catch {
          return url;
      }
  }
  private normalizeUrl(url: string): string {
      return url.startsWith('http') ? url : `https://${url}`;
  }
  public async scrapeWebsite(url: string): Promise<string> {
    try {
      // 检查缓存
      const db = await this.dbPromise;
      const cached = await db.get('webpageCache', url);
      
      if (cached && Date.now() - cached.timestamp < CACHE_EXPIRY_DAYS * 24 * 60 * 60 * 1000) {
        return cached.content;
      }

      // 直接请求，如果遇到 CORS 错误，再考虑使用代理
      try {
        const response = await axios.get(url);
        const $ = cheerio.load(response.data);
        
        // 移除不需要的元素
        $('script, style, noscript, iframe, img, video, audio').remove();
        $('[style*="display: none"]').remove();
        
        // 获取文本内容
        const content = $('body').text().replace(/\s+/g, ' ').trim();

        // 更新缓存
        await db.put('webpageCache', {
          content,
          timestamp: Date.now()
        }, url);

        return content;
      } catch (directError) {
        // 如果直接请求失败，尝试使用 CORS 代理
        const corsProxies = [
          'https://api.allorigins.win/raw?url=',
          'https://cors-anywhere.herokuapp.com/',
          'https://api.codetabs.com/v1/proxy?quest='
        ];

        for (const proxy of corsProxies) {
          try {
            const response = await axios.get(`${proxy}${encodeURIComponent(url)}`);
            const $ = cheerio.load(response.data);
            
            // 移除不需要的元素
            $('script, style, noscript, iframe, img, video, audio').remove();
            $('[style*="display: none"]').remove();
            
            // 获取文本内容
            const content = $('body').text().replace(/\s+/g, ' ').trim();

            // 更新缓存
            await db.put('webpageCache', {
              content,
              timestamp: Date.now()
            }, url);

            return content;
          } catch (proxyError) {
            console.error(`Proxy ${proxy} failed:`, proxyError);
            continue;
          }
        }
      }

      throw new Error('All request methods failed');
    } catch (error) {
      console.error('Error scraping website:', error);
      return '';
    }
  }

  public async scrapeIndustryData(industry: string): Promise<string> {
    let allContent = '';
    
    for (const source of DATA_SOURCES.INDUSTRY_DATA) {
      try {
        const searchUrl = `${source.url}${source.searchPath}${encodeURIComponent(industry)}`;
        const content = await this.scrapeWebsite(searchUrl);
        allContent += `${source.name}数据:\n${content}\n\n`;
      } catch (error) {
        console.error(`行业数据抓取失败: ${source.name}`, error);
      }
    }
    
    return allContent;
  }

  public async scrapeBaiduBaike(companyName: string): Promise<string> {
    try {
      console.log(`开始请求百度百科内容: ${companyName}`);
      const response = await axios.get(
        `${API_BASE_URL}/api/scrape/baike/${encodeURIComponent(companyName)}`
      );
      
      if (!response.data || !response.data.content) {
        console.log('百度百科返回空内容');
        return '';
      }
      
      console.log(`成功获取百度百科内容，长度: ${response.data.content.length} 字符`);
      console.log(`百度百科内容:\n${response.data.content}`);
      return response.data.content;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        console.error('百度百科请求失败:', {
          message: error.message,
          status: error.response?.status,
          statusText: error.response?.statusText,
          data: error.response?.data
        });
        
        // 处理特定的错误状态
        if (error.response?.status === 404) {
          console.log('未找到相关百度百科内容');
          return '';
        }
        
        if (error.response?.status === 500) {
          console.error('服务器爬取错误:', error.response.data);
          return '';
        }
      } else {
        console.error('百度百科请求发生未知错误:', error);
      }
      return '';
    }
  }
}

// 公司信息提取服务
class CompanyInfoExtractor {
    public async extractCompanyInfo(companyName: string, knowledgeFragments: string): Promise<CompanySearchResult> {
        try {
            const prompt = `你是一位专业的企业情报分析师，请从以下信息中提取结构化数据：

            # 原始信息：
            ${knowledgeFragments}
            
            # 提取要求：
            1. 企业名称固定为："${companyName}"
            2. 员工人数：若信息中有明确的员工人数范围，取中间合理值；若没有明确数值或范围，需依据相关背景信息进行合理估算，并说明估算依据（若有）。
            3. 成立时间：将成立时间准确转换为 "YYYY年" 的格式，并严格验证其合理性，确保时间信息符合逻辑和实际情况。
            4. 行业：使用中国标准行业分类来准确界定该企业所属行业，要求分类精确、符合标准。
            5. 创始人信息/董事长：详细提取创始人的姓名、背景（包括教育背景、职业经历等相关信息）以及主要观点（关于企业发展、行业趋势等方面的核心观点）。优先提取董事长，没有创始人信息就提取现在董事长信息！
            6. 高管信息：重点提取 CTO（首席技术官）、CIO（首席信息官）等关键人物对于信息化、数字化、AI 需求以及企业问题的看法和发言。确保提取的观点和发言内容准确、完整，能够反映出高管的核心思想和态度。
            
            # 输出JSON格式：
            {   "name": "${companyName}",
                "description": "200字左右的综合描述，突出核心业务",
                "industry": "标准化行业名称",
                "employeeCount": 数字,
                "location": "省/市名称",
                "founded": "YYYY年",
                "website": "公司官网URL",
                "founder": {
                    "name": "创始人姓名",
                    "background": "创始人背景",
                    "views": ["观点1", "观点2", "观点3"]
                },
                "executives": [
                    {
                        "name": "高管姓名",
                        "position": "职位",
                        "views": ["观点1", "观点2", "观点3"]
                    }
                ]
            }`;

            const response = await axios.post(
                'https://api.deepseek.com/v1/chat/completions',
                {
                    model: 'deepseek-chat',
                    messages: [
                        { 
                            role: 'system', 
                            content: '你擅长从多源信息中提取准确的企业数据，会验证数据的合理性和一致性' 
                        },
                        { role: 'user', content: prompt },
                    ],
                    temperature: 0.2, // 降低随机性
                    max_tokens: 1500,
                    response_format: { type: 'json_object' },
                },
                {
                    headers: {
                        Authorization: `Bearer ${DEEPSEEK_API_KEY}`,
                        'Content-Type': 'application/json'
                    }
                }
            );

            const rawData = JSON.parse(response.data.choices[0].message.content);
            console.log('提取的企业原始数据:', rawData);
            return rawData;
        } catch (error) {
            console.error('API调用失败,使用模拟数据:', error);
            // 返回基本的模拟数据
            return {
                name: companyName,
                description: '暂无详细描述',
                industry: '未知行业',
                size: '未知规模' as const,
                employeeCount: 0,
                location: '未知',
                founded: '未知',
                founder: {
                    name: '未知',
                    background: '暂无背景信息',
                    views: ['暂无观点']
                },
                website: '',
                knowledgeFragments: '',
                businessPainPoints: ['需要进行数字化转型', '提高运营效率', '降低运营成本'],
                aiDigitalNeeds: ['智能化业务流程', '数据分析和决策支持', 'AI客服系统'],
                parsedFiles: {},
                dataQuality: {
                    score: 60,
                    issues: ['API调用失败,使用模拟数据']
                },
                executives: []
            };
        }
    }

    private validateCompanyData(rawData: any, companyName: string): CompanySearchResult {
        const currentYear = new Date().getFullYear();
        
        // 验证成立年份
        let foundedYear = '未知';
        if (rawData.founded) {
            const yearMatch = rawData.founded.match(/(19|20)\d{2}/);
            if (yearMatch) {
                const year = parseInt(yearMatch[0]);
                if (year >= 1900 && year <= currentYear) {
                    foundedYear = `${year}年`;
                }
            }
        }

        // 验证员工人数
        let employeeCount = 0;
        if (typeof rawData.employeeCount === 'number') {
            employeeCount = Math.max(0, rawData.employeeCount);
        }

        // 标准化行业
        const industry = this.standardizeIndustry(rawData.industry);

        return {
            name: companyName,
            description: this.cleanText(rawData.description || '暂无官方描述'),
            industry,
            size: this.getCompanySize(employeeCount),
            employeeCount,
            location: this.cleanLocation(rawData.location),
            founded: foundedYear,
            founder: {
                name: this.cleanText(rawData.founder?.name || '未知'),
                background: this.cleanText(rawData.founder?.background || '未知'),
                views: this.validateArray(rawData.founder?.views, '观点')
            },
            executives: this.validateArray(rawData.executives, '高管').map((e: any) => ({
                name: this.cleanText(e.name || '未知'),
                position: this.cleanText(e.position || '未知'),
                views: this.validateArray(e.views, '观点')
            })),
            businessPainPoints: this.validateArray(rawData.businessPainPoints, '业务痛点'),
            aiDigitalNeeds: this.validateArray(rawData.aiDigitalNeeds, 'AI需求'),
            parsedFiles: {},
            knowledgeFragments: '',
            dataQuality: { score: 80 },
        };
    }

    // 辅助方法...
    private standardizeIndustry(industry: string = ''): string {
        const industries = [
            '制造业', '信息技术', '金融', '医疗健康', '教育', 
            '零售', '房地产', '能源', '交通运输', '农业'
        ];
        
        const matched = industries.find(i => industry.includes(i));
        return matched || '其他行业';
    }

    private getCompanySize(employeeCount: number) {
        if (employeeCount <= 0) return '未知规模';
        if (employeeCount <= 50) return '微型企业';
        if (employeeCount <= 300) return '小型企业';
        if (employeeCount <= 1000) return '中型企业';
        return '大型企业';
    }

    private cleanLocation(location: string = ''): string {
        const provinces = [
            '北京', '天津', '上海', '重庆',
            '河北', '山西', '吉林', '辽宁', '黑龙江',
            '陕西', '甘肃', '青海', '山东', '福建',
            '浙江', '台湾', '河南', '湖北', '湖南',
            '江西', '江苏', '安徽', '广东', '海南',
            '四川', '贵州', '云南',
            '内蒙古', '广西', '西藏',
            '宁夏', '新疆',
            '香港', '澳门'
        ];
        return provinces.find(p => location.includes(p)) || location.slice(0, 20) || '未知';
    }

    private cleanText(text: string): string {
        return text.replace(/\s+/g, ' ')
            .replace(/[^\w\u4e00-\u9fa5，。、；：！？（）「」【】]/g, '')
            .trim();
    }

    private validateArray(items: any, type: string): string[] {
        if (!Array.isArray(items)) return [`暂无${type}`];
        return items.slice(0, 5)
            .filter((item: any) => typeof item === 'string' && item.trim().length > 0)
            .map((item: string) => item.trim());
    }

    private assessDataQuality(data: CompanySearchResult): CompanySearchResult['dataQuality'] {
        let score = 100;
        const issues: string[] = [];

        // 检查关键字段
        if (data.description.includes('暂无')) {
            score -= 15;
            issues.push('企业描述不完整');
        }

        if (data.industry === '其他行业') {
            score -= 10;
            issues.push('行业分类不精确');
        }

        if (data.founded === '未知') {
            score -= 10;
            issues.push('成立时间未知');
        }

        if (data.employeeCount === 0) {
            score -= 5;
            issues.push('员工人数未知');
        }

        // 检查数据一致性
        if (data.size === '大型企业' && data.employeeCount < 1000) {
            score -= 10;
            issues.push('企业规模与员工数不一致');
        }

        return {
            score: Math.max(0, score),
            issues: issues.length > 0 ? issues : undefined,
        };
    }

    private getEmptyCompanyData(companyName: string): CompanySearchResult {
        return {
            name: companyName,
            description: '',
            industry: '未知行业',
            size: '未知规模',
            employeeCount: 0,
            location: '未知',
            founded: '未知',
            founder: {
                name: '未知',
                background: '未知',
                views: ['暂无观点']
            },
            executives: [],
            businessPainPoints: ['暂无业务痛点'],
            aiDigitalNeeds: ['暂无数字化需求'],
            parsedFiles: {},
            knowledgeFragments: '',
            dataQuality: {
                score: 0,
                issues: ['数据获取失败'],
            },
        };
    }
}

// AI需求提取服务
interface ExtractResult {
    businessPainPoints: string[];
    aiDigitalNeeds: string[];
    validatedNeeds?: {
        businessPainPoints: string[];
        aiDigitalNeeds: string[];
    };
}

class AINeedsExtractor {
    public async extractAINeeds(
        companyInfo: CompanySearchResult,
        knowledgeFragments: string
    ): Promise<ExtractResult> {
        const prompt = `你是一位专业的AI解决方案架构师，请从以下信息中提取企业的业务痛点和AI需求：

        # 企业背景：
        名称：${companyInfo.name}
        行业：${companyInfo.industry}
        规模：${companyInfo.size}
        成立时间：${companyInfo.founded}
        
        # 创始人观点：
        ${companyInfo.founder.views.join('\n')}
        
        # 高管观点：
        ${companyInfo.executives.map(e => `${e.position} ${e.name}: ${e.views.join(', ')}`).join('\n')}
        
        # 其他信息：
        ${knowledgeFragments}
        
        # 提取要求：
        1. 业务痛点：列出3-6个最核心的痛点，必须与企业实际业务相关
        2. AI需求：列出3-6个最迫切的数字化需求，必须与AI技术相关
        3. 需求必须与创始人或高管的观点有直接关联
        4. 每个需求都要有具体的应用场景
        # 输出JSON格式：
        {
            "businessPainPoints": ["痛点1", "痛点2", "痛点3", "痛点4", "痛点5"],
            "aiDigitalNeeds": ["需求1", "需求2", "需求3", "需求4", "需求5"]
        }`;

        const response = await axios.post(
            'https://api.deepseek.com/v1/chat/completions',
            {
                model: 'deepseek-chat',
                messages: [
                    { 
                        role: 'system', 
                        content: '你是企业数字化需求分析师，擅长识别最核心的业务需求' 
                    },
                    { role: 'user', content: prompt },
                ],
                temperature: 0.3,
                response_format: { type: 'json_object' },
            },
            {
                headers: {
                    Authorization: `Bearer ${DEEPSEEK_API_KEY}`,
                    'Content-Type': 'application/json',
                },
            }
        );

        const result = JSON.parse(response.data.choices[0].message.content);
        console.log('验证并优先处理核心需求:', result);
        return {
            businessPainPoints: result.businessPainPoints || [],
            aiDigitalNeeds: result.aiDigitalNeeds || [],
            validatedNeeds: {
                businessPainPoints: result.businessPainPoints || [],
                aiDigitalNeeds: result.aiDigitalNeeds || []
            }
        };
    }
}

// 竞品分析服务
// class CompetitorAnalysisService {
//     private apiBaseUrl = 'http://localhost:3001/api';
//     private webScraper = new WebScraper();

//     private async identifyCompetitors(searchResults: SearchResultType[], companyInfo: CompanySearchResult): Promise<CompetitorSearchResult[]> {
//         const prompt = `
// 请分析以下搜索结果，严格判断哪些是${companyInfo.name}的直接竞争对手：

// 公司信息：
// - 名称：${companyInfo.name}
// - 行业：${companyInfo.industry}
// - 主要业务：${companyInfo.description}

// 搜索结果：
// ${JSON.stringify(searchResults, null, 2)}

// 判断标准：
// 1. 必须是同行业企业
// 2. 主要业务领域有显著重叠
// 3. 目标客户群体相似
// 4. 产品或服务有直接竞争关系
// 5. 排除上下游供应商、合作伙伴等非直接竞争关系

// 请以JSON格式返回结果：
// {
//     "competitors": [
//         {
//             "name": "企业名称",
//             "reason": "判定为竞争对手的具体理由",
//             "businessOverlap": "业务重叠程度（高/中/低）",
//             "competitionLevel": "竞争程度（直接/间接）",
//             "evidence": "支持判断的具体证据",
//             "marketShare": "市场份额",
//             "customerTypes": "目标客户群体",
//             "pricing": "定价策略",
//             "products": ["产品1", "产品2", "产品3"],
//             "techStack": ["技术栈1", "技术栈2", "技术栈3"],
//             "strengths": ["优势1", "优势2", "优势3"],
//             "weaknesses": ["劣势1", "劣势2", "劣势3"]
//         }
//     ]
// }`;

//         const response = await axios.post(
//             'https://api.deepseek.com/v1/chat/completions',
//             {
//                 model: 'deepseek-chat',
//                 messages: [
//                     { role: 'system', content: '你是竞争对手分析专家，擅长严格判断企业间的竞争关系' },
//                     { role: 'user', content: prompt }
//                 ],
//                 temperature: 0.2,
//                 response_format: { type: 'json_object' }
//             },
//             {
//                 headers: {
//                     'Authorization': `Bearer ${DEEPSEEK_API_KEY}`,
//                     'Content-Type': 'application/json'
//                 }
//             }
//         );

//         const result = JSON.parse(response.data.choices[0].message.content);
        
//         // 只返回确定是直接竞争对手的结果
//         return result.competitors
//             .filter((comp: any) => comp.competitionLevel === '直接' && comp.businessOverlap !== '低')
//             .map((comp: any) => ({
//                 title: comp.name,
//                 link: '',
//                 snippet: comp.reason,
//                 category: 'competitor',
//                 website: '',
//                 products: comp.products,
//                 strengths: comp.strengths,
//                 weaknesses: comp.weaknesses,
//                 techStack: comp.techStack,
//                 marketShare: comp.marketShare,
//                 customerTypes: comp.customerTypes,
//                 pricing: comp.pricing
//             }));
//     }

//     private async analyzeSuppliers(searchResults: SearchResultType[], companyInfo: CompanySearchResult): Promise<{
//         aiProviders: CompetitorSearchResult[];
//         softwareProviders: CompetitorSearchResult[];
//         capabilities: {
//             provider: string;
//             capabilities: string[];
//             strengths: string[];
//             weaknesses: string[];
//             rating: number;
//         }[];
//     }> {
//         const prompt = `
// 请分析以下搜索结果，识别${companyInfo.name}可能使用的软件和AI供应商，并评估其能力：

// 公司信息：
// - 名称：${companyInfo.name}
// - 行业：${companyInfo.industry}
// - AI需求：${companyInfo.aiDigitalNeeds.join('、')}

// 搜索结果：
// ${JSON.stringify(searchResults, null, 2)}

// 分析要求：
// 1. 识别相关的软件供应商和AI服务提供商
// 2. 评估每个供应商的技术能力和服务质量
// 3. 分析其产品/服务是否适合该企业需求
// 4. 评估供应商的市场表现和客户反馈

// 请以JSON格式返回分析结果：
// {
//     "suppliers": {
//         "aiProviders": [
//             {
//                 "name": "供应商名称",
//                 "mainProducts": ["主要产品/服务"],
//                 "suitability": "适用度评分(1-5)",
//                 "capabilities": ["能力1", "能力2"],
//                 "strengths": ["优势1", "优势2"],
//                 "weaknesses": ["劣势1", "劣势2"],
//                 "marketPerformance": "市场表现描述"
//             }
//         ],
//         "softwareProviders": [
//             {
//                 "name": "供应商名称",
//                 "mainProducts": ["主要产品/服务"],
//                 "suitability": "适用度评分(1-5)",
//                 "capabilities": ["能力1", "能力2"],
//                 "strengths": ["优势1", "优势2"],
//                 "weaknesses": ["劣势1", "劣势2"],
//                 "marketPerformance": "市场表现描述"
//             }
//         ]
//     }
// }`;

//         const response = await axios.post(
//             'https://api.deepseek.com/v1/chat/completions',
//             {
//                 model: 'deepseek-chat',
//                 messages: [
//                     { role: 'system', content: '你是AI和软件供应商分析专家' },
//                     { role: 'user', content: prompt }
//                 ],
//                 temperature: 0.2,
//                 response_format: { type: 'json_object' }
//             },
//             {
//                 headers: {
//                     'Authorization': `Bearer ${DEEPSEEK_API_KEY}`,
//                     'Content-Type': 'application/json'
//                 }
//             }
//         );

//         const result = JSON.parse(response.data.choices[0].message.content);
        
//         return {
//             aiProviders: result.suppliers.aiProviders.map((provider: any) => ({
//                 title: provider.name,
//                 link: '',
//                 snippet: `主要产品：${provider.mainProducts.join('、')}`,
//                 category: 'aiProvider',
//                 website: ''
//             })),
//             softwareProviders: result.suppliers.softwareProviders.map((provider: any) => ({
//                 title: provider.name,
//                 link: '',
//                 snippet: `主要产品：${provider.mainProducts.join('、')}`,
//                 category: 'softwareProvider',
//                 website: ''
//             })),
//             capabilities: [...result.suppliers.aiProviders, ...result.suppliers.softwareProviders].map((provider: any) => ({
//                 provider: provider.name,
//                 capabilities: provider.capabilities,
//                 strengths: provider.strengths,
//                 weaknesses: provider.weaknesses,
//                 rating: provider.suitability
//             }))
//         };
//     }

//     private async generateCompetitorReport(
//         competitors: CompetitorInfo[],
//         suppliers: {
//             aiProviders: CompetitorSearchResult[];
//             softwareProviders: CompetitorSearchResult[];
//             capabilities: {
//                 provider: string;
//                 capabilities: string[];
//                 strengths: string[];
//                 weaknesses: string[];
//                 rating: number;
//             }[];
//         },
//         strategies: any,
//         companyInfo: CompanySearchResult
//     ): Promise<string> {
//         const prompt = `
// 请基于以下信息生成一份详细的竞品分析报告：

// 公司信息：
// ${JSON.stringify(companyInfo, null, 2)}

// 竞争对手分析：
// ${JSON.stringify(competitors, null, 2)}

// 供应商分析：
// ${JSON.stringify(suppliers, null, 2)}

// 差异化策略：
// ${JSON.stringify(strategies, null, 2)}

// 报告要求：
// 1. 市场竞争格局概述
// 2. 主要竞争对手详细分析
// 3. 软件与AI供应商能力评估
//    - 供应商整体实力评估
//    - 技术能力分析
//    - 服务质量评价
//    - 适用性分析
// 4. 竞争优势与劣势对比
// 5. 差异化策略建议
// 6. 实施路线图
// 7. 风险分析与应对措施
// 8. AI解决方案建议

// 请用Markdown格式输出报告，注意层级结构和重点突出。不要出现后面识别不了的，比如mermaid代码`;

//         const response = await axios.post(
//             'https://api.deepseek.com/v1/chat/completions',
//             {
//                 model: 'deepseek-chat',
//                 messages: [
//                     { role: 'system', content: '你是商业分析专家' },
//                     { role: 'user', content: prompt }
//                 ],
//                 temperature: 0.3,
//                 max_tokens: 3000
//             },
//             {
//                 headers: {
//                     'Authorization': `Bearer ${DEEPSEEK_API_KEY}`,
//                     'Content-Type': 'application/json'
//                 }
//             }
//         );

//         return response.data.choices[0].message.content;
//     }

//     public async analyzeCompetitors(companyInfo: CompanySearchResult): Promise<CompetitorAnalysis> {
//         try {
//             // 1. 搜索相关企业
//             const categorizedResults = await this.searchCompetitors(companyInfo);
//             const searchResults = [
//                 ...categorizedResults.competitors,
//                 ...categorizedResults.aiProviders,
//                 ...categorizedResults.solutionProviders
//             ];
            
//             // 2. 严格识别直接竞争对手
//             const competitors = await this.identifyCompetitors(searchResults, companyInfo);
            
//             // 3. 分析供应商
//             const suppliersAnalysis = await this.analyzeSuppliers(searchResults, companyInfo);
            
//             // 4. 生成差异化策略
//             const competitorInfos = competitors.map(c => ({
//                 name: c.title,
//                 products: c.products,
//                 techStack: c.techStack,
//                 strengths: c.strengths,
//                 weaknesses: c.weaknesses,
//                 marketShare: c.marketShare,
//                 customerTypes: c.customerTypes,
//                 pricing: c.pricing
//             }));

//             const strategies = await this.generateDifferentiationStrategies(competitorInfos, companyInfo);
            
//             // 5. 生成完整报告
//             const report = await this.generateCompetitorReport(
//                 competitorInfos,
//                 suppliersAnalysis,
//                 strategies,
//                 companyInfo
//             );

//             return {
//                 competitors: competitorInfos,
//                 aiProviders: suppliersAnalysis.aiProviders,
//                 supplyChain: [],
//                 payment: [],
//                 logistics: [],
//                 marketing: [],
//                 customerService: [],
//                 dataAnalytics: [],
//                 solutionProviders: suppliersAnalysis.softwareProviders,
//                 strategies,
//                 report
//             };
//         } catch (error) {
//             console.error('竞品分析失败:', error);
//             throw error;
//         }
//     }

//     private async generateDifferentiationStrategies(
//         competitors: CompetitorInfo[],
//         companyInfo: CompanySearchResult
//     ): Promise<{
//         strategies: CompetitorStrategy[];
//         breakthroughPoints: string[];
//         roadmap: {
//             phase1: string[];
//             phase2: string[];
//         };
//         expectedResults: {
//             efficiency: string;
//             cost: string;
//             competitive: string;
//         };
//     }> {
//         const prompt = `
// 基于以下信息，为${companyInfo.name}制定差异化竞争策略：

// 公司信息：
// ${JSON.stringify(companyInfo, null, 2)}

// 竞争对手分析：
// ${JSON.stringify(competitors, null, 2)}

// 请提供：
// 1. 3-5个差异化策略，每个策略包含：
//    - 策略名称
//    - 详细描述
//    - 具体实施步骤
//    - 实施时间线
//    - 预期效果
// 2. 2-3个突破点
// 3. 分两阶段的实施路线图
// 4. 预期效果评估（效率提升、成本节约、竞争力提升）

// 请以JSON格式输出分析结果，格式如下：
// {
//     "strategies": [
//         {
//             "name": "策略名称",
//             "description": "详细描述",
//             "implementation": ["步骤1", "步骤2"],
//             "timeline": "实施时间",
//             "impact": "预期效果"
//         }
//     ],
//     "breakthroughPoints": ["突破点1", "突破点2"],
//     "roadmap": {
//         "phase1": ["任务1", "任务2"],
//         "phase2": ["任务1", "任务2"]
//     },
//     "expectedResults": {
//         "efficiency": "效率提升指标",
//         "cost": "成本节约指标",
//         "competitive": "竞争力提升指标"
//     }
// }

// 注意：请确保返回的是有效的JSON格式数据。`;

//         try {
//             const response = await axios.post(
//                 'https://api.deepseek.com/v1/chat/completions',
//                 {
//                     model: 'deepseek-chat',
//                     messages: [
//                         { role: 'system', content: '你是战略咨询专家' },
//                         { role: 'user', content: prompt }
//                     ],
//                     temperature: 0.3,
//                     max_tokens: 2000,
//                     response_format: { type: 'json_object' }
//                 },
//                 {
//                     headers: {
//                         'Authorization': `Bearer ${DEEPSEEK_API_KEY}`,
//                         'Content-Type': 'application/json'
//                     }
//                 }
//             );

//             if (!response.data || !response.data.choices || !response.data.choices[0]) {
//                 throw new Error('无效的API响应格式');
//             }

//             const result = JSON.parse(response.data.choices[0].message.content);
            
//             if (!result || !Array.isArray(result.strategies) || !Array.isArray(result.breakthroughPoints)) {
//                 throw new Error('无效的策略数据格式');
//             }

//             return {
//                 strategies: result.strategies || [],
//                 breakthroughPoints: result.breakthroughPoints || [],
//                 roadmap: {
//                     phase1: result.roadmap?.phase1 || [],
//                     phase2: result.roadmap?.phase2 || []
//                 },
//                 expectedResults: {
//                     efficiency: result.expectedResults?.efficiency || '',
//                     cost: result.expectedResults?.cost || '',
//                     competitive: result.expectedResults?.competitive || ''
//                 }
//             };
//         } catch (error) {
//             console.error('生成差异化策略失败:', error);
//             if (axios.isAxiosError(error)) {
//                 console.error('API错误详情:', {
//                     status: error.response?.status,
//                     data: error.response?.data,
//                     message: error.message
//                 });
//             }
            
//             return {
//                 strategies: [],
//                 breakthroughPoints: [],
//                 roadmap: {
//                     phase1: [],
//                     phase2: []
//                 },
//                 expectedResults: {
//                     efficiency: '',
//                     cost: '',
//                     competitive: ''
//                 }
//             };
//         }
//     }

//     private async searchCompetitors(companyInfo: CompanySearchResult): Promise<CategorizedResults> {
//         // 构建更精确的搜索关键词列表
//         const searchQueries = [
//             // 1. 直接竞争对手
//             `${companyInfo.name} 主要竞争对手 市场份额`,
//             `${companyInfo.name} 行业排名前10`,
//             `${companyInfo.name} 市场份额 分析报告`,
//             `${companyInfo.name} 领先企业 优势分析`,
            
//             // 2. 竞争对手详细信息
//             `${companyInfo.name} 竞争对手 优势 劣势`,
//             `${companyInfo.name} 竞争对手 产品 服务`,
//             `${companyInfo.name} 竞争对手 技术 系统`,
//             `${companyInfo.name} 竞争对手 市场定位`,
            
//             // 3. 行业分析
//             `${companyInfo.name} 行业分析 竞争格局`,
//             `${companyInfo.name} 行业 市场规模 增长`,
//             `${companyInfo.name} 行业 发展趋势 机遇`,
//             `${companyInfo.name} 行业 竞争策略 分析`,
            
//             // 4. 技术和创新
//             `${companyInfo.name} 技术创新 领先企业`,
//             `${companyInfo.name} 行业 数字化转型 案例`,
//             `${companyInfo.name} 行业 智能化 解决方案`,
//             `${companyInfo.name} 行业 技术革新 趋势`
//         ];

//         // 初始化结果对象
//         const categorizedResults: CategorizedResults = {
//             aiProviders: [],
//             supplyChain: [],
//             payment: [],
//             logistics: [],
//             marketing: [],
//             customerService: [],
//             dataAnalytics: [],
//             competitors: [],
//             solutionProviders: [],
//             strategies: {
//                 strategies: [],
//                 breakthroughPoints: [],
//                 roadmap: {
//                     phase1: [],
//                     phase2: []
//                 },
//                 expectedResults: {
//                     efficiency: '',
//                     cost: '',
//                     competitive: ''
//                 }
//             },
//             report: ''
//         };

//         // 并行执行所有搜索
//         console.log('开始执行竞品搜索...');
//         const searchPromises = searchQueries.map(async query => {
//             try {
//                 console.log(`搜索关键词: ${query}`);
//                 const results = await this.webScraper.searchWeb(query);
//                 return {
//                     query,
//                     results: results || []
//                 };
//             } catch (error) {
//                 console.error(`搜索失败: ${query}`, error);
//                 return {
//                     query,
//                     results: []
//                 };
//             }
//         });

//         const allResults = await Promise.all(searchPromises);
//         console.log('搜索完成，开始处理结果...');

//         // 处理搜索结果
//         for (const {query, results} of allResults) {
//             if (!results || results.length === 0) continue;
            
//             const processedResults = await this.processSearchResults(results);
            
//             // 根据查询关键词分类结果
//             if (query.includes('竞争对手') || query.includes('领先企业') || query.includes('排名') || query.includes('市场份额')) {
//                 categorizedResults.competitors.push(...processedResults);
//             } else if (query.includes('技术创新') || query.includes('数字化') || query.includes('智能化')) {
//                 categorizedResults.aiProviders.push(...processedResults);
//             }
//         }

//         // 对每个类别的结果进行去重和清理
//         Object.keys(categorizedResults).forEach((category) => {
//             const typedCategory = category as keyof CategorizedResults;
//             if (Array.isArray(categorizedResults[typedCategory])) {
//                 const results = categorizedResults[typedCategory] as CompetitorSearchResult[];
//                 const uniqueResults = new Map<string, CompetitorSearchResult>();
                
//                 results.forEach((result: CompetitorSearchResult) => {
//                     if (result.title && !uniqueResults.has(result.title)) {
//                         let website = '';
//                         if (result.link) {
//                             try {
//                                 const url = new URL(result.link);
//                                 website = url.hostname;
//                             } catch (e) {
//                                 website = result.link;
//                             }
//                         }
                        
//                         uniqueResults.set(result.title, {
//                             ...result,
//                             category: typedCategory,
//                             website
//                         });
//                     }
//                 });
                
//                 categorizedResults[typedCategory] = Array.from(uniqueResults.values()) as any;
//             }
//         });

//         // 将搜索结果转换为 CompetitorInfo 格式
//         const competitors = categorizedResults.competitors.map(result => ({
//             name: result.title || '',
//             products: result.snippet ? [result.snippet] : [],
//             techStack: [],
//             strengths: [],
//             weaknesses: [],
//             marketShare: '未知',
//             customerTypes: [],
//             pricing: {
//                 model: '未知',
//                 range: '未知'
//             }
//         }));

//         // 生成策略和报告
//         try {
//             const strategies = await this.generateDifferentiationStrategies(competitors, companyInfo);
//             if (strategies) {
//                 categorizedResults.strategies = strategies;
//                 console.log('策略生成成功:', strategies);
//             }
            
//             const report = await this.generateCompetitorReport(competitors, strategies || categorizedResults.strategies, companyInfo);
//             if (report) {
//                 categorizedResults.report = report;
//                 console.log('报告生成成功');
//             }
//         } catch (error) {
//             console.error('生成策略和报告失败:', error);
//         }

//         console.log('竞品分析完成，返回结果');
//         return categorizedResults;
//     }

//     private async processSearchResults(results: SearchResultType[]): Promise<CompetitorSearchResult[]> {
//         return results
//             .filter((result): result is SearchResult => 
//                 'link' in result && 
//                 typeof result.link === 'string' &&
//                 typeof result.title === 'string' &&
//                 typeof result.snippet === 'string' &&
//                 !String(result.link).includes('baike.baidu.com') && // 排除百科
//                 !String(result.link).includes('zhihu.com') && // 排除知乎
//                 !String(result.link).includes('weibo.com') // 排除微博
//             )
//             .map(result => ({
//                 ...result,
//                 category: '',
//                 website: ''
//             }));
//     }

//   }
// 企业数据服务
class CompanyDataService extends WebScraper {
    private fileParser = new FileParserService();
    private apiBaseUrl = import.meta.env.VITE_API_URL
      ? `${import.meta.env.VITE_API_URL}/api`
      : `${API_BASE_URL}/api`;
    private companyInfoExtractor = new CompanyInfoExtractor();
    private aiNeedsExtractor = new AINeedsExtractor();

    public async searchCompany(companyName: string, files: File[] = []): Promise<CompanySearchResult> {
        console.log(`开始搜索公司: ${companyName}`);
        console.log(`API基础URL: ${this.apiBaseUrl}`);

        try {
            // 1. 首先检查数据库中是否已有数据
            try {
                const response = await axios.get(`${this.apiBaseUrl}/companies/${encodeURIComponent(companyName)}`);
                if (response.data) {
                    console.log(`从数据库获取公司数据: ${companyName}`);
                    return response.data;
                }
            } catch (error: any) {
                console.log('数据库查询失败:', error);
            }

            console.log(`开始获取公司数据: ${companyName}`);
            
            console.log(`获取官网数据: ${companyName}`);
            // 2. 如果没有数据，则从各个数据源获取
            const officialSite = await this.scrapeOfficialWebsite(companyName);
            
            
            // 使用多个关键词进行搜索
            const searchKeywords = [
                companyName,
                `${companyName} 信息化`,
                `${companyName} 数字化转型`,
                // `${companyName} 员工人数`,
                // `${companyName} 董事长`,
                // `${companyName} 所属行业`,
                // `${companyName} 高管`,
                // `${companyName} AI需求`,
                // `${companyName} 创始人 背景 行业 趋势 企业问题`,
                // `${companyName} 创始人 信息化、数字化、AI 需求以及企业问题`,
                // `${companyName} 高管 信息化、数字化、AI 需求以及企业问题`,
                // `${companyName} 业务痛点`,
                // `${companyName} 数字化需求`,
                // `${companyName} 股吧`,
                // `${companyName} 雪球`,
                // `${companyName} 东方财富网`,
                `${companyName} 同花顺`,
                `${companyName} 维基百科`,
                `${companyName} 百度百科`,
                // `${companyName} 企查查`,
                // `${companyName} 天眼查`,
                // `${companyName} 启信宝`,
                // `${companyName} 爱企查`
            ];
            
            // 并行执行所有搜索
            const searchResults = await Promise.all(
                searchKeywords.map(keyword => this.searchWeb(keyword))
            );
            
            // 合并所有搜索结果
            const searchData = searchResults.flat();
            console.log(`多个关键词进行搜索: ${searchData}`);
            
            const baikeData = await this.scrapeBaiduBaike(companyName);
            // const baikeData = '';
            console.log(`数据源获取结果:`, {
                officialSite: officialSite.content ? '成功' : '失败',
                searchData: searchData.length > 0 ? '成功' : '失败',
                baikeData: baikeData ? '成功' : '失败'
            });

            // 构建知识片段
            const searchFragments = [];
            
            // 添加官网内容
            if (officialSite.content) {
                searchFragments.push(`[官网内容] ${officialSite.content}`);
            }
            
            // 添加搜索结果，按类型分组
            if (searchData && searchData.length > 0) {
                const groupedResults = searchData.reduce((acc, result) => {
                    const type = result.type || 'other';
                    if (!acc[type]) acc[type] = [];
                    acc[type].push(result);
                    return acc;
                }, {} as Record<string, typeof searchData>);

                for (const [type, results] of Object.entries(groupedResults)) {
                    searchFragments.push(
                        `[${type}搜索结果]\n${results.map(r => `${r.title}: ${r.snippet}`).join('\n')}`
                    );
                }
            }
            
            // 添加百度百科内容
            if (baikeData) {
                searchFragments.push(`[百度百科] ${baikeData}`);
            }

            // 处理上传的文件
            const parsedFiles: { [key: string]: string } = {};
            let fileContents = '';
            
            if (files && files.length > 0) {
                console.log(`开始处理 ${files.length} 个上传文件`);
                for (const file of files) {
                    try {
                        const content = await this.fileParser.parseFile(file);
                        parsedFiles[file.name] = content;
                        fileContents += `[文件: ${file.name}]\n${content}\n\n`;
                        console.log(`文件 ${file.name} 解析成功，长度: ${content.length} 字符`);
                    } catch (error) {
                        console.error(`文件 ${file.name} 解析失败:`, error);
                    }
                }
            }

            // 合并所有内容
            const knowledgeFragments = [
                ...searchFragments,
                fileContents
            ].filter(Boolean).join('\n\n');
            
            // 3. 提取基本信息
            const basicInfo = await this.companyInfoExtractor.extractCompanyInfo(companyName, knowledgeFragments);
            // basicInfo.website = officialSite.url;
            // basicInfo.knowledgeFragments = knowledgeFragments;
            // basicInfo.knowledgeFragments = '';
            console.log('提取的企业数据:', basicInfo);

            // 4. 提取业务痛点和AI需求
            const { businessPainPoints, aiDigitalNeeds } = await this.aiNeedsExtractor.extractAINeeds(basicInfo, knowledgeFragments);
            console.log('验证并优先处理核心需求:', { businessPainPoints, aiDigitalNeeds });

            // 5. 构建完整的企业数据 
            const result: CompanySearchResult = {
                ...basicInfo,
                businessPainPoints,
                aiDigitalNeeds,
                parsedFiles,
                knowledgeFragments,
                dataQuality: {
                    score: this.calculateDataQuality(basicInfo, businessPainPoints, aiDigitalNeeds),
                    issues: this.identifyDataIssues(basicInfo, businessPainPoints, aiDigitalNeeds)
                }
            };

            // 6. 获取竞品分析数据
            // try {
            //     console.log('开始获取竞品分析数据...');
            //     const competitorAnalysis = await new CompetitorAnalysisService().analyzeCompetitors(result);
            //     result.competitorAnalysis = competitorAnalysis;
            //     console.log('竞品分析数据获取成功:', competitorAnalysis);
            // } catch (error) {
            //     console.error('竞品分析失败:', error);
            // }

            // 7. 保存到数据库
            try {
                // 数据验证
                if (!result.name || !result.description) {
                    throw new Error('公司名称和描述不能为空');
                }

                // 确保数据格式正确
                const saveData = {
                    name: result.name,
                    description: result.description,
                    industry: result.industry || '未知行业',
                    size: result.size || '未知规模',
                    employeeCount: result.employeeCount || 0,
                    location: result.location || '未知',
                    founded: result.founded || '未知',
                    website: result.website || '',
                    founder: {
                        name: result.founder?.name || '',
                        background: result.founder?.background || '',
                        views: result.founder?.views?.filter(Boolean) || []
                    },
                    executives: (result.executives || []).map(exec => ({
                        name: exec.name || '',
                        position: exec.position || '',
                        views: exec.views?.filter(Boolean) || []
                    })),
                    businessPainPoints: (result.businessPainPoints || []).filter(Boolean),
                    aiDigitalNeeds: (result.aiDigitalNeeds || []).filter(Boolean),
                    parsedFiles: result.parsedFiles || {},
                    knowledgeFragments: (result.knowledgeFragments || '').slice(0, 5000), // 限制长度为5000字符，避免请求体过大
                    dataQuality: {
                        score: result.dataQuality?.score || 0,
                        issues: result.dataQuality?.issues || []
                    }
                };

                console.log('准备发送请求:', {
                    url: `${this.apiBaseUrl}/companies`,
                    data: {
                        ...saveData,
                        knowledgeFragments: `${saveData.knowledgeFragments.substring(0, 100)}...(长度:${saveData.knowledgeFragments.length})`
                    }
                });

                try {
                    const response = await axios.post(`${this.apiBaseUrl}/companies`, saveData, {
                        timeout: 30000, // 增加超时时间到30秒
                        headers: {
                            'Content-Type': 'application/json',
                            'Accept': 'application/json'
                        },
                        maxContentLength: 10 * 1024 * 1024, // 设置最大内容长度为10MB
                        maxBodyLength: 10 * 1024 * 1024     // 设置最大请求体长度为10MB
                    });
                    
                    if (response.status !== 200 && response.status !== 201) {
                        throw new Error(`保存失败: ${response.statusText}`);
                    }

                    console.log(`公司数据已保存到数据库: ${companyName}`);
                    return result;
                } catch (error: any) {
                    console.error('保存公司数据失败:', error);
                    if (error.response) {
                        console.error('错误详情:', {
                            status: error.response.status,
                            statusText: error.response.statusText,
                            data: error.response.data,
                            requestData: {
                                name: result.name,
                                industry: result.industry,
                                size: result.size
                            }
                        });
                    }
                    
                    // 如果是服务器错误，尝试使用简化的数据再次提交
                    if (error.response && error.response.status === 500) {
                        console.log('尝试使用简化数据重新提交...');
                        const simplifiedData = {
                            name: result.name,
                            description: result.description,
                            industry: result.industry || '未知行业',
                            size: result.size || '未知规模',
                            employeeCount: result.employeeCount || 0,
                            location: result.location || '未知',
                            founded: result.founded || '未知',
                            website: result.website || '',
                            businessPainPoints: (result.businessPainPoints || []).filter(Boolean),
                            aiDigitalNeeds: (result.aiDigitalNeeds || []).filter(Boolean),
                            dataQuality: {
                                score: result.dataQuality?.score || 0,
                                issues: result.dataQuality?.issues || []
                            }
                        };
                        
                        try {
                            const retryResponse = await axios.post(`${this.apiBaseUrl}/companies`, simplifiedData, {
                                timeout: 30000,
                                headers: {
                                    'Content-Type': 'application/json',
                                    'Accept': 'application/json'
                                }
                            });
                            
                            if (retryResponse.status === 200 || retryResponse.status === 201) {
                                console.log('使用简化数据保存成功');
                                return result;
                            }
                        } catch (retryError) {
                            console.error('使用简化数据保存失败:', retryError);
                        }
                    }
                    
                    throw new Error(`保存公司数据失败: ${error.message}`);
                }
            } catch (error: any) {
                console.error('保存公司数据失败:', error);
                if (error.response) {
                    console.error('错误详情:', {
                        status: error.response.status,
                        statusText: error.response.statusText,
                        data: error.response.data,
                        requestData: {
                            name: result.name,
                            industry: result.industry,
                            size: result.size
                        }
                    });
                }
                throw new Error(`保存公司数据失败: ${error.message}`);
            }
        } catch (error: any) {
            console.error('数据抓取失败:', error);
            console.error('企业数据获取失败:', error);
            console.error('API错误详情:', {
                status: error.response?.status,
                statusText: error.response?.statusText,
                data: error.response?.data
            });
            throw error;
        }
    }

    private calculateDataQuality(companyInfo: CompanySearchResult, businessPainPoints: string[], aiDigitalNeeds: string[]): number {
        let score = 100;

        // 检查基本信息完整性
        if (!companyInfo.description) score -= 10;
        if (!companyInfo.industry) score -= 10;
        if (!companyInfo.size) score -= 10;
        if (!companyInfo.location) score -= 10;
        if (!companyInfo.founded) score -= 10;
        if (!companyInfo.founder.name) score -= 10;

        // 检查业务痛点和AI需求
        if (businessPainPoints.length === 0) score -= 10;
        if (aiDigitalNeeds.length === 0) score -= 10;

        return Math.max(0, score);
    }

    private identifyDataIssues(companyInfo: CompanySearchResult, businessPainPoints: string[], aiDigitalNeeds: string[]): string[] | undefined {
        const issues: string[] = [];

        if (!companyInfo.description) issues.push('缺少企业描述');
        if (!companyInfo.industry) issues.push('缺少行业信息');
        if (!companyInfo.size) issues.push('缺少企业规模信息');
        if (!companyInfo.location) issues.push('缺少地理位置信息');
        if (!companyInfo.founded) issues.push('缺少成立时间信息');
        if (!companyInfo.founder.name) issues.push('缺少创始人信息');
        if (businessPainPoints.length === 0) issues.push('缺少业务痛点信息');
        if (aiDigitalNeeds.length === 0) issues.push('缺少AI需求信息');

        return issues.length > 0 ? issues : undefined;
    }
}

// AI推荐服务
class AIRecommendationService {
    private dbPromise: Promise<IDBPDatabase<CompanyDBSchema>>;
    private apiBaseUrl = import.meta.env.VITE_API_URL
      ? `${import.meta.env.VITE_API_URL}/api`
      : `${API_BASE_URL}/api`;

    constructor() {
        this.dbPromise = openDB<CompanyDBSchema>(DB_NAME, 1);
    }

    public async getAIRecommendations(
        companyInfo: CompanySearchResult
    ): Promise<AIRecommendation[]> {
        try {
            // 1. 首先检查数据库中是否已有推荐
            const response = await axios.get(
                `${this.apiBaseUrl}/companies/${companyInfo.name}/recommendations`
            );
            
            if (response.data && response.data.length > 0) {
                console.log(`从数据库获取AI推荐: ${companyInfo.name}`);
                return response.data;
            }

            console.log(`开始生成AI推荐: ${companyInfo.name}`);
            
            // 2. 生成新的推荐方案
            const recommendations = await this.generateAndSaveRecommendations(companyInfo);
            
            // // 3. 保存到数据库
            // await axios.post(
            //     `${this.apiBaseUrl}/companies/${companyInfo.name}/recommendations`,
            //     recommendations
            // );
            // console.log(`AI推荐已保存到数据库: ${companyInfo.name}`);
            
            return recommendations;
        } catch (error) {
            if (axios.isAxiosError(error) && error.response?.status === 404) {
                console.log('数据库中没有找到推荐方案，开始生成新的推荐方案');
                return this.generateAndSaveRecommendations(companyInfo);
            }
            console.error('获取推荐方案失败:', error);
            throw error;
        }
    }

    // 生成并保存新的推荐方案
    private async generateAndSaveRecommendations(companyInfo: CompanySearchResult): Promise<AIRecommendation[]> {
        console.log('开始生成新的推荐方案...');
        console.log('公司信息:', JSON.stringify(companyInfo, null, 2));

        // 1. 验证并优先处理核心需求
        const validatedNeeds = await this.validateAndPrioritizeNeeds(companyInfo);
        console.log('验证并优先处理核心需求:', validatedNeeds);

        if (!validatedNeeds || validatedNeeds.length === 0) {
            console.error('无法识别有效的业务需求');
            throw new Error('无法识别有效的业务需求');
        }

        // 2. 生成初步推荐方案
        const recommendations = await this.generateRecommendations(
            companyInfo, 
            validatedNeeds.map(need => need.need)
        );
        console.log('生成的初步推荐方案:', recommendations);

        // 3. 添加实施效果预测
        const recommendationsWithImpact = await Promise.all(
            recommendations.map(async rec => ({
                ...rec,
                predictedImpact: await this.predictImpact(companyInfo, rec),
                recommendationId: this.generateId(rec.scenario)
            }))
        );
        console.log('添加实施效果预测后的推荐方案:', recommendationsWithImpact);

        // 4. 保存推荐方案到数据库
        try {
            console.log('准备保存的推荐方案:', JSON.stringify({
                ...recommendationsWithImpact[0],
                implementation: '...(省略)', 
                solution: '...(省略)' 
            }, null, 2));
            
            // 限制请求体大小
            const trimmedRecommendations = recommendationsWithImpact.map(rec => ({
                ...rec,
                implementation: typeof rec.implementation === 'string' 
                    ? rec.implementation.slice(0, 2000) 
                    : rec.implementation,
                solution: rec.solution.slice(0, 2000)
            }));
            
            const saveResponse = await axios.post(
                `${this.apiBaseUrl}/companies/${encodeURIComponent(companyInfo.name)}/recommendations`,
                trimmedRecommendations,
                {
                    timeout: 30000, // 增加超时时间到30秒
                    headers: {
                        'Content-Type': 'application/json',
                        'Accept': 'application/json'
                    },
                    maxContentLength: 5 * 1024 * 1024, // 设置最大内容长度为5MB
                    maxBodyLength: 5 * 1024 * 1024     // 设置最大请求体长度为5MB
                }
            );
            console.log('保存推荐方案响应:', saveResponse.data);
            console.log('推荐方案已保存到数据库');
            return recommendationsWithImpact;
        } catch (error) {
            console.error('保存推荐方案失败:', error);
            if (axios.isAxiosError(error)) {
                console.error('错误详情:', error.response?.data);
                console.error('请求 URL:', error.config?.url);
                console.error('请求状态码:', error.response?.status);
                
                // 如果是服务器错误，尝试使用极简化的数据再次提交
                if (error.response?.status === 500) {
                    console.log('尝试使用极简化数据重新保存推荐方案...');
                    try {
                        // 极简化推荐数据
                        const ultraSimplifiedRecommendations = recommendationsWithImpact.map(rec => ({
                            id: rec.id || this.generateId(rec.scenario),
                            scenario: rec.scenario.slice(0, 200),
                            solution: rec.solution.slice(0, 200),
                            benefits: rec.benefits.slice(0, 3).map(b => b.slice(0, 100)),
                            implementation: typeof rec.implementation === 'string' 
                                ? rec.implementation.slice(0, 200) 
                                : typeof rec.implementation === 'object' && rec.implementation 
                                  ? (rec.implementation as string[]).length > 0
                                    ? (rec.implementation as string[])[0].slice(0, 200)
                                    : '实施步骤'
                                  : '实施步骤',
                            predictedImpact: {
                                efficiency: rec.predictedImpact.efficiency,
                                costReduction: rec.predictedImpact.costReduction,
                                roiMonths: rec.predictedImpact.roiMonths
                            },
                            confidence: rec.confidence
                        }));
                        
                        const retryResponse = await axios.post(
                            `${this.apiBaseUrl}/companies/${encodeURIComponent(companyInfo.name)}/recommendations`,
                            ultraSimplifiedRecommendations.slice(0, 3), // 只保存前三个推荐
                            {
                                timeout: 30000,
                                headers: {
                                    'Content-Type': 'application/json',
                                    'Accept': 'application/json'
                                }
                            }
                        );
                        console.log('使用极简化数据保存成功:', retryResponse.status);
                    } catch (retryError) {
                        console.error('使用极简化数据保存失败:', retryError);
                    }
                }
            }
            // 即使保存失败，也返回生成的推荐方案
            console.log('返回未保存的推荐方案');
            return recommendationsWithImpact;
        }
    }

    private async validateAndPrioritizeNeeds(
        companyInfo: CompanySearchResult
    ): Promise<{ need: string; type: 'painPoint' | 'digital'; confidence: number }[]> {
        const prompt = `请分析以下企业需求，筛选出最核心的3-5个需求：

        # 企业背景：
        名称：${companyInfo.name}
        行业：${companyInfo.industry}
        规模：${companyInfo.size}
        成立时间：${companyInfo.founded}
        
        # 业务痛点：
        ${companyInfo.businessPainPoints.join('\n')}
        
        # 数字化需求：
        ${companyInfo.aiDigitalNeeds.join('\n')}
        
        # 筛选标准：
        1. 与企业核心业务直接相关
        2. 有明确的AI/数字化解决方案
        3. 实施后能产生显著效益
        
        # 输出JSON格式：
        {
            "validatedNeeds": [
                {
                    "need": "具体需求描述",
                    "type": "painPoint|digital",
                    "confidence": 置信度(1-5)
                }
            ]
        }

        # 注意事项：
        - 所有数据必须有信息支撑
        - 矛盾数据取出现频率高的
        - 数字必须合理（如成立时间不能在未来）`;

        const response = await axios.post(
            'https://api.deepseek.com/v1/chat/completions',
            {
                model: 'deepseek-chat',
                messages: [
                    { 
                        role: 'system', 
                        content: '你是企业数字化需求分析师，擅长识别最核心的业务需求' 
                    },
                    { role: 'user', content: prompt },
                ],
                temperature: 0.3,
                response_format: { type: 'json_object' },
            },
            {
                headers: {
                    Authorization: `Bearer ${DEEPSEEK_API_KEY}`,
                    'Content-Type': 'application/json',
                },
            }
        );

        const result = JSON.parse(response.data.choices[0].message.content);
        console.log('验证并优先处理核心需求:', result);
        return result.validatedNeeds || [];
    }

    private async generateRecommendations(
        companyInfo: CompanySearchResult,
        needs: string[]
    ): Promise<AIRecommendation[]> {
        interface AIRecommendationResponse {
            recommendationId: string;
            scenario: string;
            solution: string;
            implementation: string[] | string;
            benefits: string[];
            predictedImpact: {
                efficiency: number;
                costReduction: number;
                roiMonths: number;
            };
            confidence: number;
        }

        interface AIRecommendationsResult {
            recommendations: AIRecommendationResponse[];
        }

        const prompt = `作为企业数字化转型顾问，请基于${companyInfo.industry}行业特征和${companyInfo.name}的企业现状，设计覆盖全域业务场景的AI解决方案。
            具体要求：根据以下公司信息和AI数字化需求，生成具体的AI解决方案建议：
              公司名称：${companyInfo.name}
              公司简介：${companyInfo.description || '无'}
              所属行业：${companyInfo.industry || '无'}
              公司规模：${companyInfo.size || '无'}
              员工数：${companyInfo.employeeCount || '未知'}
              成立时间：${companyInfo.founded || '未知'}
              主要痛点：${companyInfo.businessPainPoints?.join('、') || '无'}
              AI数字化需求：${needs.join('、')}

              请针对每个需求，生成一个具体的AI解决方案，包含以下内容：
              1. 应用场景：具体描述在哪些业务场景下使用
              2. 全场景覆盖：包含但不限于以下业务域
                - 生产运营：智能制造、质量控制、设备预测维护
                - 客户服务：智能客服、个性化推荐、客户旅程优化
                - 管理决策：商业智能、风险预测、资源调度
                - 供应链：需求预测、智能仓储、物流优化
              3. 解决方案：详细说明AI技术如何解决问题
              4. 实施步骤：列出具体的实施步骤和注意事项
              5. 预期收益：包括效率提升、成本节约、投资回报周期等量化指标
              6. 置信度：对该方案的可行性评估（0-1之间）

              输出格式：
              {
                "recommendations": [
                  {
                    "recommendationId": "唯一ID",
                    "scenario": "应用场景描述",
                    "solution": "解决方案详细说明",
                    "implementation": "实施步骤和注意事项",
                    "benefits": ["收益1", "收益2", "收益3"],
                    "predictedImpact": {
                      "efficiency": 提升效率百分比（0-100）,
                      "costReduction": 成本节约百分比（0-100）,
                      "roiMonths": 投资回收期（月）
                    },
                    "confidence": 置信度（0-1）
                  }
                ]
              }

              注意：
              1. 每个建议都要针对具体的业务场景
              2. 解决方案要具体可行
              3. 实施步骤要清晰
              4. 收益要有量化指标
              5. 置信度要基于方案的可行性评估`;

        try {
            const response = await axios.post(
                'https://api.deepseek.com/v1/chat/completions',
                {
                    model: 'deepseek-chat',
                    messages: [
                        { 
                            role: 'system', 
                            content: '作为AI解决方案架构师，擅长根据企业需求生成具体的AI解决方案。请确保输出格式严格按照要求的JSON格式。' 
                        },
                        { role: 'user', content: prompt }
                    ],
                    temperature: 0.3,
                    max_tokens: 2000
                },
                {
                    headers: {
                        'Authorization': `Bearer ${DEEPSEEK_API_KEY}`,
                        'Content-Type': 'application/json'
                    }
                }
            );

            const content = response.data.choices[0]?.message?.content;
            if (!content) {
                throw new Error('No content in response');
            }

            try {
                // 处理可能包含的markdown格式
                let jsonContent = content;
                if (content.includes('```json')) {
                    jsonContent = content
                        .split('```json')[1]  // 获取json代码块内容
                        .split('```')[0]      // 移除结尾的```
                        .trim();              // 移除多余空格
                }

                const parsed = JSON.parse(jsonContent) as AIRecommendationsResult;
                if (!Array.isArray(parsed.recommendations)) {
                    throw new Error('Invalid recommendations format');
                }

                // 处理每个推荐方案，确保格式一致
                return parsed.recommendations.map((rec: AIRecommendationResponse) => ({
                    id: rec.recommendationId,  // 使用 recommendationId 作为 id
                    recommendationId: rec.recommendationId,
                    scenario: rec.scenario,
                    solution: rec.solution,
                    implementation: Array.isArray(rec.implementation) 
                        ? rec.implementation.join('\n') 
                        : rec.implementation,
                    benefits: Array.isArray(rec.benefits) ? rec.benefits : [],
                    predictedImpact: {
                        efficiency: Number(rec.predictedImpact?.efficiency) || 0,
                        costReduction: Number(rec.predictedImpact?.costReduction) || 0,
                        roiMonths: Number(rec.predictedImpact?.roiMonths) || 0
                    },
                    confidence: Number(rec.confidence) || 0
                }));
            } catch (error) {
                console.error('解析AI推荐结果失败:', error);
                console.error('原始内容:', content);
                throw new Error('Invalid response format');
            }
        } catch (error) {
            if (axios.isAxiosError(error) && error.response) {
                console.error('API错误详情:', error.response.data);
            }
            console.error('生成AI推荐失败:', error);
            throw error;
        }
    }

    private async predictImpact(
        companyInfo: CompanySearchResult,
        recommendation: Omit<AIRecommendation, 'id' | 'predictedImpact'>
    ): Promise<AIRecommendation['predictedImpact']> {
        const prompt = `请预测以下AI解决方案的实施效果：

        # 企业背景：
        行业：${companyInfo.industry}
        规模：${companyInfo.size}
        员工数：${companyInfo.employeeCount}
        
        # 解决方案：
        ${recommendation.scenario}
        ${recommendation.solution}
        
        # 预测要求：
        1. 效率提升百分比（合理范围）
        2. 成本降低百分比（合理范围）
        3. 投资回收期（月）
        
        # 注意事项：
        - 大型企业效率提升通常为10-25%
        - 小型企业成本降低通常为15-40%
        - 技术密集型方案回收期较短
        
        # 输出JSON格式：
        {
            "efficiency": 数字,
            "costReduction": 数字,
            "roiMonths": 数字
        }`;

        const response = await axios.post(
            'https://api.deepseek.com/v1/chat/completions',
            {
                model: 'deepseek-chat',
                messages: [
                    { 
                        role: 'system', 
                        content: '你是企业数字化效果预测专家，能给出合理的效益预测' 
                    },
                    { role: 'user', content: prompt },
                ],
                temperature: 0.1, // 低随机性
                response_format: { type: 'json_object' },
            },
            {
                headers: {
                    Authorization: `Bearer ${DEEPSEEK_API_KEY}`,
                    'Content-Type': 'application/json',
                },
            }
        );

        const result = JSON.parse(response.data.choices[0].message.content);
        return {
            efficiency: Math.min(100, Math.max(0, result.efficiency || 0)),
            costReduction: Math.min(100, Math.max(0, result.costReduction || 0)),
            roiMonths: Math.max(1, Math.min(36, result.roiMonths || 12)),
        };
    }

    private generateId(scenario: string): string {
        return scenario
            .replace(/[^\w\u4e00-\u9fa5]/g, '')
            .slice(0, 20)
            .toLowerCase();
    }

    public feedback: Omit<AIRecommendation['feedback'], 'timestamp'> = {};
}

// //根据AI场景推荐，生成AI全场景产品解决方案的静态"多网页"。——构建xx公司AI提质增效平台

// class AIplatformService {
//     1. 根据AI场景推荐，生成AI全场景产品解决方案的静态"多网页"。
//     2. 生成公司AI提质增效平台
// }



class ExportService {
  async exportToWord(company: CompanySearchResult, recommendations: AIRecommendation[]) {
      const response = await axios.post(
          `${API_BASE_URL}/api/export/word`,
          { company, recommendations },
          { responseType: 'blob' }
      );
      return response;
  }

  async exportToPPT(company: CompanySearchResult, recommendations: AIRecommendation[]) {
      const response = await axios.post(
          `${API_BASE_URL}/api/export/ppt`,
          { company, recommendations },
          { responseType: 'blob' }
      );
      return response;
  }
}

// 导出API服务
const api = {
    companyData: new CompanyDataService(),
    recommendations: new AIRecommendationService(),
    export: new ExportService(),
    // competitors: new CompetitorAnalysisService()
};

export default api;