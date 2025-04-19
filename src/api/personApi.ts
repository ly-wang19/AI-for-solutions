import axios from 'axios';

const DEEPSEEK_API_URL = import.meta.env.VITE_DEEPSEEK_API_URL || 'https://api.deepseek.com/v1';
const DEEPSEEK_API_KEY = import.meta.env.VITE_DEEPSEEK_API_KEY;
const SERPER_API_KEY = import.meta.env.VITE_SERPER_API_KEY;
const SERPER_API_URL = 'https://google.serper.dev/search';
const BACKEND_API_URL = import.meta.env.VITE_BACKEND_API_URL || 'http://localhost:3001';

interface AcademicSearchResult {
  title: string;
  authors?: string[];
  source?: string;
  year?: number;
  citationCount?: number;
  url: string;
  type?: 'academic' | 'book';
  summary?: string;
  confidence?: number;
}

interface PatentSearchResult {
  title: string;
  patentNumber?: string;
  applicant?: string;
  publicationDate?: string;
  abstract?: string;
}

interface PinyinName {
  western: string; // 西方格式 (名在前，姓在后)
  chinese: string; // 中国格式 (姓在前，名在后)
}

interface BusinessEntity {
  name: string;
  role: '创始人' | '投资人' | '高管';
  stake?: string;
  verification: {
    sourceCount: number;
    lastConfirmed: string;
  };
}

interface PersonSearchRequest {
  name: string;
  searchKeywords?: string[];
  forceRefresh?: boolean; // 添加强制刷新选项，忽略缓存
}

interface PersonSearchResponse {
  status: 'success' | 'error';
  data?: {
    name: string;
    photo?: string;
    basicInfo: {
      birthDate?: string;
      nationality?: string;
      occupation?: string[];
      education?: string[];
      citations?: string[];
    };
    achievements: {
      title: string;
      description: string;
      year: string;
      source: string;
    }[];
    expertise: {
      works: {
        title: string;
        description: string;
        year: string;
        source: string;
      }[];
      businessModel?: string;
      keyInsights?: string[];
      logicSystem?: string;
    };
    business: {
      companies: BusinessEntity[];
      investments: {
        sector: string;
        amount?: string;
        year: string;
      }[];
    };
    relationships: {
      type: string;
      name: string;
      description: string;
      strength?: number;
    }[];
    recentActivities: {
      date: string;
      event: string;
      source: string;
    }[];
    academic?: {
      publications: AcademicSearchResult[];
      patents: PatentSearchResult[];
    };
    credibility?: {
      academicScore: number;
      patentScore: number;
      verifiedSources: string[];
    };
    visualization?: {
      timeline?: {
        date: string;
        event: string;
        type: string;
      }[];
      relationNodes?: {
        id: string;
        type: 'person' | 'company';
        size: number;
      }[];
      relationLinks?: {
        source: string;
        target: string;
        label: string;
      }[];
    };
    conflict_sources?: {
      field: string;
      sources: string[];
    }[];
    careerPath?: {
      title: string;
      steps: {
        phase: string;
        description: string;
        actions: string[];
        resources?: string[];
        duration?: string;
      }[];
      keyQualities: string[];
      challenges: string[];
      advices: string[];
    };
    encyclopediaContent: string;
    searchResults: any[];
    relatedQuestions: any[];
  };
  message?: string;
  fromCache?: boolean;
}

class PersonApi {
  private initialized = false;
  // 添加缓存存储
  private searchCache: Map<string, any> = new Map();
  // 设置缓存过期时间（24小时，单位：毫秒）
  private cacheTTL: number = 24 * 60 * 60 * 1000;

  public async init() {
    if (this.initialized) return;
    this.initialized = true;
  }

  private cleanJsonString(str: string): string {
    // 移除可能的 Markdown 代码块标记
    return str.replace(/```json\n?|\n?```/g, '').trim();
  }

  // 从缓存中获取数据
  private getCachedData(key: string): any | null {
    if (!key || !this.searchCache.has(key)) return null;
    
    const cachedItem = this.searchCache.get(key);
    if (!cachedItem) return null;
    
    const now = Date.now();
    
    // 检查缓存是否过期
    if (now - cachedItem.timestamp > this.cacheTTL) {
      this.searchCache.delete(key);
      return null;
    }
    
    console.log(`从缓存中获取 "${key}" 的数据`);
    return cachedItem.data;
  }
  
  // 将数据存入缓存
  private setCachedData(key: string, data: any): void {
    if (!key) return;
    
    this.searchCache.set(key, {
      data,
      timestamp: Date.now()
    });
    console.log(`已将 "${key}" 的数据存入缓存`);
    
    // 简单管理缓存大小，如果超过50条记录，删除最早的缓存
    if (this.searchCache.size > 50) {
      const oldestKey = this.searchCache.keys().next().value;
      if (oldestKey) {
        this.searchCache.delete(oldestKey);
        console.log(`缓存超过限制，已删除最早的缓存项: ${oldestKey}`);
      }
    }
  }

  private async searchAcademicSources(name: string): Promise<AcademicSearchResult[]> {
    // 获取拼音名
    const pinyinName = await this.translateNameToPinyin(name);
    console.log('获取到拼音名:', pinyinName);
    
    // 定义数据源接口
    interface Source {
      name: string;
      query: string;
      parser: (items: any[]) => AcademicSearchResult[];
    }
    
    // 创建学术论文源
    const sources: Source[] = [
      // 学术论文来源 - 中文名
      {
        name: 'Google Scholar (中文名)',
        query: `site:scholar.google.com "${name}"`,
        parser: (items: any[]) => items.map(item => ({
          title: item.title,
          authors: item.authors?.split(', '),
          source: item.citation,
          year: parseInt(item.year) || undefined,
          url: item.link,
          type: 'academic' as const
        }))
      },
      {
        name: 'CNKI (中文名)',
        query: `site:cnki.net "${name}" 作者`,
        parser: (items: any[]) => items.map(item => ({
          title: item.title.replace(/【.*】/g, ''),
          source: '中国知网',
          year: parseInt(item.date?.slice(0,4)) || undefined,
          url: `https://kns.cnki.net/kcms2/article/abstract?v=${item.link}`,
          type: 'academic' as const
        }))
      }
    ];
    
    // 如果有拼音名，添加拼音名的搜索源
    if (pinyinName) {
      // 西方格式拼音名 (名在前姓在后)
      sources.push({
        name: 'Google Scholar (Western Format)',
        query: `site:scholar.google.com "${pinyinName.western}"`,
        parser: (items: any[]) => items.map(item => ({
          title: item.title,
          authors: item.authors?.split(', '),
          source: item.citation,
          year: parseInt(item.year) || undefined,
          url: item.link,
          type: 'academic' as const
        }))
      });
      
      // 中国格式拼音名 (姓在前名在后)
      sources.push({
        name: 'Google Scholar (Chinese Format)',
        query: `site:scholar.google.com "${pinyinName.chinese}"`,
        parser: (items: any[]) => items.map(item => ({
          title: item.title,
          authors: item.authors?.split(', '),
          source: item.citation,
          year: parseInt(item.year) || undefined,
          url: item.link,
          type: 'academic' as const
        }))
      });
    }
    
    // 添加出版著作搜索
    const bookSources: Source[] = [
      {
        name: '出版著作-当当',
        query: `site:dangdang.com "${name}" 著 作者`,
        parser: (items: any[]) => items.map(item => ({
          title: item.title,
          authors: [name],
          source: '当当网',
          year: item.date ? parseInt(item.date.slice(0,4)) : undefined,
          url: item.link,
          type: 'book' as const
        }))
      },
      {
        name: '出版著作-京东',
        query: `site:jd.com "${name}" 著 作者`,
        parser: (items: any[]) => items.map(item => ({
          title: item.title,
          authors: [name],
          source: '京东图书',
          year: item.date ? parseInt(item.date.slice(0,4)) : undefined,
          url: item.link,
          type: 'book' as const
        }))
      },
      {
        name: '出版著作-豆瓣',
        query: `site:book.douban.com "${name}" 著 作者`,
        parser: (items: any[]) => items.map(item => ({
          title: item.title,
          authors: [name],
          source: '豆瓣读书',
          year: item.date ? parseInt(item.date.slice(0,4)) : undefined,
          url: item.link,
          type: 'book' as const
        }))
      }
    ];
    
    // 合并学术来源和书籍来源
    sources.push(...bookSources);
    
    console.log(`开始搜索${sources.length}个学术和著作来源...`);
    
    // 执行所有搜索
    const results = await Promise.all(sources.map(async ({ name, query, parser }) => {
      try {
        console.log(`搜索来源: ${name}, 查询: ${query}`);
        const response = await axios.post(
          SERPER_API_URL,
          { q: query, gl: 'cn', hl: 'zh-cn', num: 3 },
          { headers: { 'X-API-KEY': SERPER_API_KEY } }
        );
        
        if (!response.data.organic || response.data.organic.length === 0) {
          console.log(`来源 ${name} 没有找到结果`);
          return [];
        }
        
        const parsedResults = parser(response.data.organic || []);
        console.log(`来源 ${name} 找到 ${parsedResults.length} 条结果`);
        return parsedResults;
      } catch (error) {
        console.error(`搜索来源 ${name} 时出错:`, error);
        return [];
      }
    }));
    
    // 合并结果并去重
    const flatResults = results.flat();
    console.log(`总计找到 ${flatResults.length} 条未去重结果`);
    
    // 按标题去重
    const uniqueResults: AcademicSearchResult[] = [];
    const seenTitles = new Set<string>();
    
    for (const result of flatResults) {
      // 创建标题的规范化版本用于去重
      const normalizedTitle = result.title.toLowerCase().trim();
      if (!seenTitles.has(normalizedTitle)) {
        seenTitles.add(normalizedTitle);
        uniqueResults.push(result);
      }
    }
    
    console.log(`去重后剩余 ${uniqueResults.length} 条结果`);
    
    // 使用大模型分析和总结结果
    const academicResults = await this.summarizeAcademicResults(name, uniqueResults);
    
    return academicResults.slice(0, 8); // 返回最多8条结果
  }
  
  /**
   * 使用大模型对学术成果和著作进行分析和总结
   */
  private async summarizeAcademicResults(name: string, results: AcademicSearchResult[]): Promise<AcademicSearchResult[]> {
    if (!results || results.length === 0) {
      console.log('没有学术成果可供总结');
      return [];
    }
    
    try {
      console.log(`开始总结${results.length}条学术成果和著作...`);
      
      // 提取前10条结果进行总结
      const topResults = results.slice(0, 10);
      
      const prompt = `
请分析和总结以下${name}的学术成果和著作信息:

${topResults.map((result, index) => `
${index + 1}. ${result.title || '未知标题'}
   类型: ${result.type === 'book' ? '出版著作' : '学术论文'}
   来源: ${result.source || '未知'}
   年份: ${result.year || '未知'}
   作者: ${result.authors?.join(', ') || name}
`).join('\n')}

对于每一项:
1. 总结其学术或实用价值
2. 确定最准确的年份（如果能从标题或内容推断）
3. 评估这确实是${name}的作品的可信度
4. 为每项添加简短的1-2句摘要描述其主要内容

只返回一个JSON数组，每个成果一个对象，包含以下字段:
- title: 原标题
- authors: 作者数组
- source: 来源
- year: 年份（如果能确定）
- url: 原URL
- type: 类型 (academic或book)
- summary: 你的1-2句摘要
- confidence: 这确实是该人作品的置信度(0-100)

不要提供任何解释，只返回JSON数组。
`;

      const summaryResponse = await this.callDeepSeekAPI(prompt);
      if (Array.isArray(summaryResponse)) {
        console.log(`大模型成功总结了${summaryResponse.length}条学术成果`);
        
        // 将大模型总结的结果与原始结果合并
        const enhancedResults = summaryResponse.map(item => {
          return {
            title: item.title,
            authors: item.authors || [name],
            source: item.source,
            year: item.year,
            url: item.url,
            type: item.type,
            summary: item.summary,
            confidence: item.confidence
          };
        });
        
        // 按置信度排序，过滤掉置信度低的结果
        return enhancedResults
          .filter(item => item.confidence > 30)
          .sort((a, b) => (b.confidence || 0) - (a.confidence || 0));
      } else {
        console.error('大模型总结学术成果失败，使用原始结果');
        return results;
      }
    } catch (error) {
      console.error('总结学术成果时出错:', error);
      return results;
    }
  }

  private async searchPatents(name: string): Promise<PatentSearchResult[]> {
    const patentQueries = [
      `inventor:"${name}" site:patents.google.com`,
      `申请人:"${name}" site:pss-system.gov.cn`
    ];

    const results = await Promise.all(patentQueries.map(async query => {
      const response = await axios.post(
        SERPER_API_URL,
        { q: query, gl: 'cn', num: 2 },
        { headers: { 'X-API-KEY': SERPER_API_KEY } }
      );
      return response.data.organic.map((item: any) => ({
        title: item.title,
        patentNumber: item.title.match(/[A-Z]{2}?\d+/)?.[0],
        applicant: item.snippet?.match(/申请人[:：](.+?)[\.\s]/)?.[1],
        publicationDate: item.date,
        abstract: item.snippet
      }));
    }));

    return results.flat().filter(p => p.patentNumber).slice(0, 3);
  }

  private generateSearchKeywords(name: string): string[] {
    const currentYear = new Date().getFullYear();
    
    // 多维度搜索指令
    return [

      // 基础信息
      name,
      // `${name} site:https://zh.wikipedia.org/zh-hans/`,
    //   `${name} 教育经历 师承关系`,
      
    // //   // 商业维度
    //   `${name} 持股比例 公司架构`,
    //   `${name} 投资案例 filetype:pdf`, 
    //   `${name} 商业模式演变 site:bloomberg.com`,
      
    //   // 观点追踪
    //   `${name} 行业观点 ${currentYear-1}-${currentYear}`,
    //   `${name} 公开演讲 transcript`,
      
    // //   // 关系网络
    //   `${name} 合作伙伴 竞争对手`,
    //   `${name} 社交媒体互动 -粉丝`,
      
    // //   // 动态监测
    //   `${name} 最新动态 after:${currentYear}-01-01`,
    //   `${name} 采访 访谈 site:douyin.com`,
      
    //   // 新闻动态 - 增加新闻相关关键词
    //   `${name} 最新消息 after:${currentYear-1}-12-01`,
    //   `${name} 新闻报道 site:news.baidu.com`,
    //   `${name} 最新报道 site:news.sina.com.cn`,
    //   `${name} 最新动态 site:news.qq.com`,
    //   `${name} 热搜 site:weibo.com`,

    //   // 学术增强
    //   `${name} filetype:pdf site:scholar.google.com`,
    //   `${name} 第一作者 site:cnki.net`,
      
    //   // 专利增强
    //   `inventor:"${name}" site:patents.google.com`,
    //   `申请人:"${name}" site:pss-system.gov.cn`
    ];
  }

  private async getPersonSearchData(name: string, keywords: string[]): Promise<any> {
    try {
      // 1. 首先获取百度百科和维基百科的数据
      console.log('开始获取百科数据...');
      
      // 搜索人物照片
      console.log('搜索人物照片...');
      const photoSearchResponse = await axios.post(
        SERPER_API_URL + '/images',
        { q: `${name} 照片`, gl: 'cn', hl: 'zh-cn', searchType: 'images', num: 5 },
        { headers: { 'X-API-KEY': SERPER_API_KEY } }
      );
      
      const photoUrl = photoSearchResponse.data.images?.[0]?.imageUrl || '';
      console.log('获取到照片URL:', photoUrl ? '成功' : '未找到');
      
      // 分别处理每个请求，避免Promise.all导致全部失败
      let baiduData = { data: { success: false, data: '' } };
      let wikiData = { data: { success: false, data: '' } };
      
      try {
        console.log('尝试获取百度百科数据...');
        baiduData = await axios.get(`${BACKEND_API_URL}/api/scraper/baidu/${encodeURIComponent(name)}`, {
          timeout: 45000, // 增加超时时间到45秒
        });
        console.log('百度百科数据获取成功');
        console.log(baiduData.data);
      } catch (error) {
        console.error('百度百科抓取失败:', error);
        // 失败时不影响继续执行
      }
      
      try {
        console.log('尝试获取维基百科数据...');
        wikiData = await axios.get(`${BACKEND_API_URL}/api/scraper/wiki/${encodeURIComponent(name)}`, {
          timeout: 45000, // 增加超时时间到45秒
        });
        console.log('维基百科数据获取成功');
        console.log(wikiData.data);
      } catch (error) {
        console.error('维基百科抓取失败:', error);
        // 失败时不影响继续执行
      }

      // 处理百科数据
      let encyclopediaContent = '';
      if (baiduData.data?.success && baiduData.data.data) {
        encyclopediaContent += '【百度百科】\n' + baiduData.data.data + '\n\n';
      }
      if (wikiData.data?.success && wikiData.data.data) {
        encyclopediaContent += '【维基百科】\n' + wikiData.data.data;
      }

      // 如果获取失败，尝试使用备用方法获取
      if (!encyclopediaContent) {
        try {
          console.log('尝试使用备用方法获取百科内容...');
          
          // 尝试通过搜索引擎获取相关百科内容
          const keywordsToBaiduWiki = `${name} 百度百科`;
          const keywordsToWikipedia = `${name} 维基百科`;
          
          const [baiduWikiResult, wikipediaResult] = await Promise.all([
            axios.post(
              SERPER_API_URL,
              { q: keywordsToBaiduWiki, gl: 'cn', hl: 'zh-cn', num: 1 },
              { 
                headers: { 'X-API-KEY': SERPER_API_KEY },
                timeout: 30000
              }
            ).catch(() => null),
            
            axios.post(
              SERPER_API_URL,
              { q: keywordsToWikipedia, gl: 'cn', hl: 'zh-cn', num: 1 },
              { 
                headers: { 'X-API-KEY': SERPER_API_KEY },
                timeout: 30000
              }
            ).catch(() => null)
          ]);
          
          // 从搜索结果中提取摘要
          if (baiduWikiResult?.data?.organic?.[0]?.snippet) {
            encyclopediaContent += '【搜索引擎 - 百度百科】\n' + 
              baiduWikiResult.data.organic[0].snippet + '\n\n';
          }
          
          if (wikipediaResult?.data?.organic?.[0]?.snippet) {
            encyclopediaContent += '【搜索引擎 - 维基百科】\n' + 
              wikipediaResult.data.organic[0].snippet;
          }
        } catch (backupError) {
          console.error('备用方法获取百科内容失败:', backupError);
        }
      }

      // 如果有百科内容，将其添加到搜索关键词中
      if (encyclopediaContent) {
        console.log('成功获取百科内容，长度:', encyclopediaContent.length);
        // 将百科内容添加到搜索关键词
        keywords = [
          ...keywords,
          `"${name}" site:baike.baidu.com`,
          `"${name}" site:wikipedia.org`
        ];
      } else {
        console.log('未能获取百科内容，仅使用搜索引擎数据');
      }

      // 2. 然后进行常规搜索
      console.log('开始搜索引擎搜索...');
      // 限制并发请求数量，避免过多同时请求
      const batchSize = 3;
      const organicResults: Array<any> = [];
      const relatedQuestions: Array<any> = [];
      
      // 分批处理搜索请求
      for (let i = 0; i < keywords.length; i += batchSize) {
        const batch = keywords.slice(i, i + batchSize);
        const batchPromises = batch.map(keyword => 
          axios.post(
            SERPER_API_URL,
            {
              q: `${keyword}`,
              gl: 'cn',
              hl: 'zh-cn',
              num: 5,
            },
            {
              headers: {
                'X-API-KEY': SERPER_API_KEY,
                'Content-Type': 'application/json',
              },
              timeout: 30000 // 保持30秒超时
            }
          ).catch(error => {
            console.error(`搜索"${keyword}"失败:`, error);
            return { data: { organic: [] } };
          })
        );
        
        const batchResponses = await Promise.all(batchPromises);
        
        // 合并结果
        batchResponses.forEach(response => {
          if (response.data.organic) {
            organicResults.push(...response.data.organic);
          }
          if (response.data.relatedQuestions) {
            relatedQuestions.push(...response.data.relatedQuestions);
          }
        });
        
        // 添加短暂延迟避免API限制
        if (i + batchSize < keywords.length) {
          await new Promise(resolve => setTimeout(resolve, 300));
        }
      }
      
      // 3. 整合所有数据
      const mergedResults = {
        encyclopediaContent,  // 百科内容
        organic: this.mergeAndDedupResults(organicResults),
        relatedQuestions: this.mergeAndDedupResults(relatedQuestions),
      };

      console.log(`搜索结果获取成功，条目数: ${mergedResults.organic.length}`);

      // 合并所有结果
      return {
        encyclopediaContent,
        organic: mergedResults,
        relatedQuestions,
        publications: [],
        patents: [],
        photoUrl // 确保将照片URL添加到返回结果中
      };
    } catch (error) {
      console.error('获取人物搜索数据时出错:', error);
      return null;
    }
  }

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
    
    return uniqueResults.slice(0, 10);
  }

  private calculateCredibility(data: any) {
    const academicScore = Math.min(
      (data?.academic?.publications?.length || 0) * 10 +
      (data?.academic?.patents?.length || 0) * 15, 100
    );
    
    return {
      academicScore,
      patentScore: (data?.academic?.patents?.filter((p: any) => p.applicant).length || 0) * 30,
      verifiedSources: Array.from(new Set(data?.sources || []))
    };
  }

  private buildVisualizationData(data: any) {
    return {
      timeline: data.recentActivities?.map((activity: any) => ({
        date: activity.date,
        event: activity.event,
        type: 'activity'
      })),
      relationNodes: [
        { id: data.name, type: 'person' as const, size: 1 },
        ...data.relationships?.map((rel: any) => ({
          id: rel.name,
          type: 'person' as const,
          size: rel.strength || 0.5
        })) || [],
        ...data.business?.companies?.map((company: any) => ({
          id: company.name,
          type: 'company' as const,
          size: 0.8
        })) || []
      ],
      relationLinks: [
        ...data.relationships?.map((rel: any) => ({
          source: data.name,
          target: rel.name,
          label: rel.type
        })) || [],
        ...data.business?.companies?.map((company: any) => ({
          source: data.name,
          target: company.name,
          label: company.role
        })) || []
      ]
    };
  }

  public async searchPerson(request: PersonSearchRequest): Promise<PersonSearchResponse> {
    try {
      if (!this.initialized) {
        await this.init();
      }

      if (!DEEPSEEK_API_KEY || !SERPER_API_KEY) {
        throw new Error('API keys are not configured');
      }

      const name = request.name;
      const cacheKey = name.toLowerCase().trim();
      const forceRefresh = request.forceRefresh || false;
      
      // 如果没有强制刷新，尝试从缓存获取数据
      if (!forceRefresh) {
        const cachedData = this.getCachedData(cacheKey);
        if (cachedData) {
          console.log(`使用缓存数据返回 ${name} 的搜索结果`);
          return {
            status: 'success',
            data: cachedData,
            fromCache: true
          };
        }
      } else {
        console.log(`强制刷新 ${name} 的搜索结果，忽略缓存`);
      }

      const searchKeywords = this.generateSearchKeywords(name);
      console.log('searchKeywords搜索关键词', searchKeywords); 
      const searchData = await this.getPersonSearchData(name, searchKeywords);
      console.log('searchData搜索数据', searchData);
      if (!searchData) {
        throw new Error('无法获取搜索数据');
      }

      // 处理百科内容
      const encyclopediaContent = searchData.encyclopediaContent || '';
      
      // 使用DeepSeek模型处理搜索数据，提取结构化信息
      const processedData = await this.processPersonData(name, searchData);
      console.log('processedData处理后的数据', processedData);
      // 如果模型处理成功，使用处理后的数据；否则使用基础数据结构
      const data = processedData || {
        name: request.name,
        photo: searchData.photoUrl || '', // 确保照片URL被包含
        basicInfo: {
          birthDate: '',
          nationality: '',
          occupation: [] as string[],
          education: [] as string[],
          citations: [] as string[]
        },
        achievements: [],
        business: {
          companies: [],
          investments: []
        },
        relationships: [],
        recentActivities: [],
        academic: {
          publications: [],
          patents: []
        },
        credibility: {
          academicScore: 0,
          patentScore: 0,
          verifiedSources: []
        },
        visualization: {
          timeline: [],
          relationNodes: [],
          relationLinks: []
        },
        // 添加媒体存在和舆论热度信息
        mediaPresence: [],
        publicSentiment: '',
        encyclopediaContent, // 添加百科内容
        searchResults: Array.isArray(searchData.organic) ? searchData.organic : [], // 添加搜索结果
        relatedQuestions: searchData.relatedQuestions || [] // 添加相关问题
      };

      // 将结果存入缓存
      this.setCachedData(cacheKey, data);

      return {
        status: 'success',
        data,
        fromCache: false
      };

    } catch (error) {
      console.error('Error searching person:', error);
      return {
        status: 'error',
        message: error instanceof Error ? error.message : '搜索失败，请重试',
      };
    }
  }

  // 使用DeepSeek模型处理人物数据，提取结构化信息
  private async processPersonData(name: string, searchData: any): Promise<any> {
    try {
      // 准备百科内容和搜索结果
      const encyclopediaContent = searchData.encyclopediaContent || '';
      const searchResults = JSON.stringify(Array.isArray(searchData.organic) ? searchData.organic.slice(0, 5) : []);
      
      console.log('开始分步调用DeepSeek模型处理人物数据...');
      
      // 检查API密钥是否配置
      if (!DEEPSEEK_API_KEY) {
        throw new Error('未配置DeepSeek API密钥');
      }
      
      // 第一步：提取基本信息和身份定位
      console.log('为身份信息搜索额外关键词...');
      const identityKeywords = [`${name} 基本信息`, `${name} 出生日期`, `${name} 教育经历`, `${name} 国籍`, `${name} 联系方式`];
      const identitySearchData = await this.performSpecificSearch(name, identityKeywords);
      const identitySearchResults = JSON.stringify(identitySearchData.slice(0, 3) || []);
      const identityData = await this.extractIdentityData(name, encyclopediaContent, searchResults, identitySearchResults);
      console.log('identityData身份信息提取:', identityData);
      console.log('完成身份信息提取:', Object.keys(identityData));
      
      // 第二步：提取专业洞见和贡献
      console.log('为专业洞见搜索额外关键词...');
      const expertiseKeywords = [`${name} 代表作品`, `${name} 商业模式`, `${name} 核心观点`, `${name} 理论体系`];
      const expertiseSearchData = await this.performSpecificSearch(name, expertiseKeywords);
      const expertiseSearchResults = JSON.stringify(expertiseSearchData.slice(0, 3) || []);
      const expertiseData = await this.extractExpertiseData(name, encyclopediaContent, searchResults, expertiseSearchResults);
      console.log('expertiseData专业洞见提取:', expertiseData);
      console.log('完成专业洞见提取:', Object.keys(expertiseData));
      
      // 第三步：提取关系网络和活动
      console.log('为关系网络搜索额外关键词...');
      const relationKeywords = [`${name} 合作伙伴`, `${name} 导师`, `${name} 竞争对手`, `${name} 最新活动`, `${name} 师兄弟`, `${name} 亲人`];
      const relationSearchData = await this.performSpecificSearch(name, relationKeywords);
      const relationSearchResults = JSON.stringify(relationSearchData.slice(0, 3) || []);
      const relationData = await this.extractRelationData(name, encyclopediaContent, searchResults, relationSearchResults);
      console.log('relationData关系网络提取:', relationData);
      console.log('完成关系网络提取:', Object.keys(relationData));
      
      // 第四步：提取媒体影响和社会评价
      console.log('为媒体影响搜索额外关键词...');
      const mediaKeywords = [`${name} 媒体报道`, `${name} 社交媒体`, `${name} 公众评价`,`${name} 社会影响`,`${name} 热点事件`,`${name} 网络热点`,`${name} 热搜`];
      const mediaSearchData = await this.performSpecificSearch(name, mediaKeywords);
      const mediaSearchResults = JSON.stringify(mediaSearchData.slice(0, 3) || []);
      const mediaData = await this.extractMediaData(name, encyclopediaContent, searchResults, mediaSearchResults);
      console.log('mediaData媒体影响提取:', mediaData); 
      console.log('完成媒体影响提取:', Object.keys(mediaData));
      
      // 新增：第五步：提取投资数据
      console.log('为投资数据搜索额外关键词...');
      const investmentKeywords = [
        `${name} 投资案例`, 
        `${name} 创投 portfolio`, 
        `${name} 投资布局`,
        `${name} 投资金额 轮次`,
        `${name} 天使投资人`
      ];
      const investmentSearchData = await this.performSpecificSearch(name, investmentKeywords);
      const investmentSearchResults = JSON.stringify(investmentSearchData.slice(0, 5) || []);
      const investmentData = await this.extractInvestmentsData(name, encyclopediaContent, investmentSearchResults);
      console.log('investmentData投资数据提取:', investmentData);
      console.log('完成投资数据提取, 获取到投资项目数:', investmentData.investments?.length || 0);
      
      // 新增：第六步：提取成长路径数据
      console.log('为成长路径搜索额外关键词...');
      const careerPathKeywords = [
        `${name} 成功秘诀`, 
        `${name} 经验分享`, 
        `${name} 成长经历`,
        `${name} 建议 年轻人`,
        `${name} 演讲 经验`,
        `如何成为下一个${name}`
      ];
      const careerPathSearchData = await this.performSpecificSearch(name, careerPathKeywords);
      const careerPathSearchResults = JSON.stringify(careerPathSearchData.slice(0, 5) || []);
      const careerPathData = await this.extractCareerPathData(name, encyclopediaContent, careerPathSearchResults, expertiseData);
      console.log('careerPathData成长路径提取:', careerPathData);
      console.log('完成成长路径提取, 获取到步骤数:', careerPathData.careerPath?.steps?.length || 0);
      
      // 第七步：获取最新新闻动态
      console.log('搜索最新新闻报道...');
      const currentYear = new Date().getFullYear();
      const newsKeywords = [
        `${name} 最新消息 after:${currentYear-1}-01-01`, 
        `${name} 新闻报道`, 
        `${name} 最新动态`,
        // 增加更多具体新闻源关键词
        `${name} site:news.sina.com.cn`,
        `${name} site:news.baidu.com`,
        `${name} site:news.qq.com`,
        `${name} site:news.163.com`,
        `${name} site:sohu.com/a`
      ];
      
      // 单独多批次处理新闻搜索以获取更多结果
      let allNewsResults: any[] = [];
      console.log('开始多批次新闻搜索，关键词数量:', newsKeywords.length);
      
      for (let i = 0; i < newsKeywords.length; i++) {
        try {
          const keyword = newsKeywords[i];
          console.log(`执行第${i+1}个新闻关键词搜索: ${keyword}`);
          const results = await this.performSpecificSearch(name, [keyword]);
          
          if (results.length > 0) {
            console.log(`关键词"${keyword}"获取到${results.length}条结果`);
            // 确保每条新闻都有链接
            const validResults = results.filter(item => item.link && item.title);
            allNewsResults.push(...validResults);
          }
        } catch (error) {
          console.error(`新闻关键词"${newsKeywords[i]}"搜索失败:`, error);
          // 单个关键词失败不影响整体
          continue;
        }
      }
      
      // 去重合并
      const uniqueNews = this.dedupNewsResults(allNewsResults);
      console.log(`获取到${uniqueNews.length}条去重后的最新新闻`);

      const encyclopediaSummary= await this.generateEncyclopediaSummary(name, encyclopediaContent)

      // 最后：合并所有数据并格式化
      const combinedData = {
        ...identityData,
        ...expertiseData,
        ...relationData,
        ...mediaData, // 新的直接结构
        ...investmentData, // 新增投资数据合并
        ...careerPathData, // 新增成长路径数据合并
        // 添加百科总结
        encyclopediaSummary: encyclopediaSummary
      }
      
      console.log('合并后的数据是否包含媒体信息:', {
        hasMediaPresence: Boolean(combinedData.mediaPresence),
        mediaPresenceLength: combinedData.mediaPresence?.length || 0,
        hasPublicSentiment: Boolean(combinedData.publicSentiment)
      });
      
      // 将合并后的数据转换为应用所需的格式
      const formattedData = this.formatModelResponse(name, combinedData, encyclopediaContent, {
        ...searchData,
        // 增强搜索结果中的新闻内容
        recentNews: uniqueNews
      });
      
      console.log('数据处理完成，关键字段:',
        '基本信息:', Object.keys(formattedData.basicInfo),
        '成就数量:', formattedData.achievements.length,
        '关系数量:', formattedData.relationships.length,
        '投资数量:', formattedData.business.investments.length,
        '成长路径步骤:', formattedData.careerPath?.steps.length,
        '百科内容长度:', formattedData.encyclopediaContent?.length
      );
      console.log('formattedData', formattedData);
      return formattedData;
    } catch (error) {
      console.error('处理人物数据时出错:', error);
      // 备用方法：直接从内容中提取基本信息
      const encyclopediaContent = searchData.encyclopediaContent || '';
      const basicData = this.extractBasicDataFromContent(name, encyclopediaContent);

      return basicData;
    }
  }
  
  // 为特定主题执行搜索
  private async performSpecificSearch(name: string, keywords: string[]): Promise<any[]> {
    try {
      console.log(`执行特定搜索，关键词: ${keywords.join(', ')}`);
      
      // 限制并发请求数量
      const batchSize = 2;
      const organicResults: Array<any> = [];
      
      // 分批处理搜索请求
      for (let i = 0; i < keywords.length; i += batchSize) {
        const batch = keywords.slice(i, i + batchSize);
        const batchPromises = batch.map(keyword => 
          axios.post(
            SERPER_API_URL,
            {
              q: keyword,
              gl: 'cn',
              hl: 'zh-cn',
              num: 3,
            },
            {
              headers: {
                'X-API-KEY': SERPER_API_KEY,
                'Content-Type': 'application/json',
              },
              timeout: 20000
            }
          ).catch(error => {
            console.error(`搜索"${keyword}"失败:`, error);
            return { data: { organic: [] } };
          })
        );
        
        const batchResponses = await Promise.all(batchPromises);
        
        // 合并结果
        batchResponses.forEach(response => {
          if (response.data.organic) {
            organicResults.push(...response.data.organic);
          }
        });
        
        // 添加短暂延迟避免API限制
        if (i + batchSize < keywords.length) {
          await new Promise(resolve => setTimeout(resolve, 300));
        }
      }
      
      // 去重并返回
      const uniqueResults = this.mergeAndDedupResults(organicResults);
      console.log(`特定搜索完成，获取结果数: ${uniqueResults.length}`);
      return uniqueResults;
    } catch (error) {
      console.error('特定主题搜索失败:', error);
      return [];
    }
  }
  
  // 第一步：提取身份信息和基本资料
  private async extractIdentityData(name: string, encyclopediaContent: string, searchResults: string, identitySearchResults: string): Promise<any> {
    const prompt = `
# 任务：提取人物身份信息和基本资料

## 人物：${name}

## 提供的信息来源：
### 百科内容:
${encyclopediaContent}

### 搜索结果:
${searchResults}

### 身份相关特定搜索结果:
${identitySearchResults}

## 请提取以下信息（以JSON格式输出）：

\`\`\`json
{
  "basicInfo": {
    "name": "人物全名",
    "occupation": ["职业1", "职业2"], 
    "nationality": "国籍",
    "birthDate": "出生日期",
    "education": ["教育经历1", "教育经历2"],
    "coreIdentity": "核心身份（如'互联网企业家'、'AI研究学者','投资人',等能概括其核心价值的身份）",
    "industryStatus": 8  // 根据行业影响力评分1-10，8表示较高影响力
  }
}
\`\`\`

注意事项：
1. 必须严格遵循上述JSON结构，字段名不可更改
2. 所有字段必须保留，如无信息可留空数组[]或空字符串""
3. 只关注基本信息和身份部分，忽略其他类型的数据
4. industryStatus评分要根据人物在行业中的实际影响力评估
5. 数据必须客观准确，直接从提供的信息源中提取
6. 特别注意身份相关特定搜索结果，可能包含最新的精准信息
`;

    try {
      const response = await this.callDeepSeekAPI(prompt);
      return this.parseModelResponse(response, 'basicInfo');
    } catch (error) {
      console.error('提取身份信息失败:', error);
      return { 
        basicInfo: {
          name: name,
          occupation: [],
          nationality: '',
          birthDate: '',
          education: [],
          coreIdentity: '',
          industryStatus: 0
        }
      };
    }
  }
  
  // 第二步：提取专业洞见和贡献
  private async extractExpertiseData(name: string, encyclopediaContent: string, searchResults: string, expertiseSearchResults: string): Promise<any> {
    // 调整关键词搜索策略，针对不同类型人物
    let personType = "unknown";
    
    // 识别人物类型
    if (encyclopediaContent.includes("企业家") || 
        encyclopediaContent.includes("CEO") || 
        encyclopediaContent.includes("董事长") || 
        encyclopediaContent.includes("创始人") ||
        encyclopediaContent.includes("公司") ||
        encyclopediaContent.includes("集团")) {
      personType = "business";
    } else if (encyclopediaContent.includes("教授") || 
               encyclopediaContent.includes("研究员") || 
               encyclopediaContent.includes("学者") ||
               encyclopediaContent.includes("论文")) {
      personType = "academic";
    } else if (encyclopediaContent.includes("政治家") || 
               encyclopediaContent.includes("部长") || 
               encyclopediaContent.includes("主席") ||
               encyclopediaContent.includes("总理") ||
               encyclopediaContent.includes("总统")) {
      personType = "political";
    }
    
    console.log(`识别到人物类型: ${personType}`);
    
    // 根据人物类型调整提示词
    let typeSpecificPrompt = "";
    if (personType === "business") {
      typeSpecificPrompt = `
注意: 识别到${name}可能是商业人物，请特别注意提取以下内容:
1. 商业模式和企业经营理念
2. 创业历程和关键决策
3. 行业贡献和创新思路
4. 管理哲学和领导风格
5. 对行业发展的预测和展望
6. 底层思维逻辑和做事原则
7. 值得借鉴的思考方式和行动模式
`;
    } else if (personType === "academic") {
      typeSpecificPrompt = `
注意: 识别到${name}可能是学术人物，请特别注意提取以下内容:
1. 研究领域和学术贡献
2. 理论创新和学术成果
3. 核心论点和研究方法
4. 对学术领域的影响
5. 未来研究方向和学术展望
6. 底层思维逻辑和研究原则
7. 值得借鉴的思考方式和研究方法
`;
    } else if (personType === "political") {
      typeSpecificPrompt = `
注意: 识别到${name}可能是政治人物，请特别注意提取以下内容:
1. 政治理念和施政方针
2. 重要政策和决策
3. 政治生涯关键事件
4. 治国理政思想
5. 国内外政策主张
6. 底层思维逻辑和治理原则
7. 值得借鉴的领导方法和决策机制
`;
    } else {
      typeSpecificPrompt = `
注意: 请特别注意提取以下内容:
1. 核心专长和主要成就
2. 个人理念和价值观
3. 行为模式和特点
4. 专业贡献和影响
5. 未来发展方向
6. 底层思维逻辑和做事原则
7. 值得借鉴的思考方式和行动模式
`;
    }

    const prompt = `
# 任务：提取人物专业洞见和贡献

## 人物：${name}

## 提供的信息来源：
### 百科内容:
${encyclopediaContent}

### 搜索结果:
${searchResults}

### 专业领域特定搜索结果:
${expertiseSearchResults}

${typeSpecificPrompt}

## 请提取以下信息（以JSON格式输出）：

\`\`\`json
{
  "expertise": {
    "works": [
      {"title": "代表作品1", "description": "详细描述", "year": "年份", "source": "来源"},
      {"title": "代表作品2", "description": "详细描述", "year": "年份", "source": "来源"}
    ],
    "businessModel": "详细描述该人物的商业模式、创新点或理论体系",
    "keyInsights": ["关键观点1", "关键观点2", "关键观点3", ...],
    "logicSystem": "详细描述该人物的底层思维逻辑和方法论, 包括决策逻辑、行动原则、价值判断等不低于200字"
  },
  "valueDerivation": {
    "inspirations": ["方法论启发1", "方法论启发2", ... ],
    "industryPredictions": ["行业预测1", "行业预测2", ...],
    "riskAlerts": ["风险提示1", "风险提示2", ...],
    "learningPoints": ["可借鉴要点1", "可借鉴要点2", "可借鉴要点3", ...]
  }
}
\`\`\`

注意事项：
1. 必须严格遵循上述JSON结构，字段名不可更改
2. 重点关注该人物的专业贡献、核心观点和思想体系，每一项不低于200字
3. works应包含能体现该人物价值和成就的代表作品或项目，如果是企业家，可以是创立的公司、产品或项目
4. businessModel应详细描述其独特的商业模式或理论体系，对于非商业人物，可描述其专业领域的理论或方法论
5. keyInsights应提取该人物的标志性观点或思想
6. logicSystem应详细分析该人物的思维模式、决策逻辑和行动原则
7. valueDerivation部分应提取对行业的启发、预测、潜在风险和可借鉴要点
8. learningPoints应重点提取我们可以从该人物身上学习的具体方法、思路和原则
9. 尽可能全面提取相关信息，每个数组至少提供3个元素
10. 如果无法找到足够多的信息，可以基于现有信息进行合理推断，但须标明推断来源
11. 专业领域特定搜索结果包含该人物的代表作品和核心观点信息，请充分利用
12. 不要太官方没有营养
`;

    try {
      console.log('发送专业洞见提取请求，提示词长度:', prompt.length);
      const response = await this.callDeepSeekAPI(prompt);
      console.log('专业洞见API响应长度:', response.length);
      
      // 记录模型原始返回数据的一部分
      if (response && response.length > 0) {
        console.log('专业洞见原始返回(前200字符):', response.substring(0, 200));
      }
      
      const parsedData = this.parseModelResponse(response, 'expertise');
      
      // 检测数据是否为空并添加默认值
      if (!parsedData.expertise || !parsedData.expertise.works || parsedData.expertise.works.length === 0) {
        console.log('提取专业洞见数据为空，尝试从百科内容生成默认值');
        
        // 从百科内容中提取可能的成就或作品
        const achievements = [];
        const sentences = encyclopediaContent.split(/[。！？\.!?]/);
        
        // 查找可能包含成就的句子
        for (const sentence of sentences) {
          if (sentence.includes('创立') || 
              sentence.includes('创办') || 
              sentence.includes('成立') || 
              sentence.includes('推出') || 
              sentence.includes('研发')) {
            achievements.push({
              title: sentence.trim(),
              description: sentence.trim(),
              year: '',
              source: '百科内容'
            });
          }
        }
        
        // 如果找到成就，添加到expertise中
        if (achievements.length > 0) {
          parsedData.expertise = parsedData.expertise || {};
          parsedData.expertise.works = achievements.slice(0, 3);
        }
        
        // 提取可能的商业模式或关键洞见
        let businessModelText = '';
        for (const sentence of sentences) {
          if (sentence.includes('模式') || 
              sentence.includes('理念') || 
              sentence.includes('战略') || 
              sentence.includes('愿景') ||
              sentence.includes('特点')) {
            businessModelText += sentence.trim() + '。';
          }
        }
        
        if (businessModelText) {
          parsedData.expertise = parsedData.expertise || {};
          parsedData.expertise.businessModel = businessModelText;
        }
      }
      
      // 确保结构完整
      if (!parsedData.expertise) parsedData.expertise = {};
      if (!parsedData.expertise.works) parsedData.expertise.works = [];
      if (!parsedData.expertise.keyInsights) parsedData.expertise.keyInsights = [];
      if (!parsedData.expertise.logicSystem) parsedData.expertise.logicSystem = "未能提取到该人物的底层思维逻辑";
      if (!parsedData.valueDerivation) parsedData.valueDerivation = {};
      if (!parsedData.valueDerivation.inspirations) parsedData.valueDerivation.inspirations = [];
      if (!parsedData.valueDerivation.industryPredictions) parsedData.valueDerivation.industryPredictions = [];
      if (!parsedData.valueDerivation.riskAlerts) parsedData.valueDerivation.riskAlerts = [];
      if (!parsedData.valueDerivation.learningPoints) parsedData.valueDerivation.learningPoints = [];
      
      return parsedData;
    } catch (error) {
      console.error('提取专业洞见失败:', error);
      // 返回默认结构
      return { 
        expertise: {
          works: [],
          businessModel: '',
          keyInsights: [],
          logicSystem: ''
        },
        valueDerivation: {
          inspirations: [],
          industryPredictions: [],
          riskAlerts: [],
          learningPoints: []
        }
      };
    }
  }
  
  // 第三步：提取关系网络和活动
  private async extractRelationData(name: string, encyclopediaContent: string, searchResults: string, relationSearchResults: string): Promise<any> {
    const prompt = `
# 任务：提取人物关系网络和活动轨迹，以及进行人物类型分析

## 人物：${name}

## 提供的信息来源：
### 百科内容:
${encyclopediaContent}

### 搜索结果:
${searchResults}

### 关系网络特定搜索结果:
${relationSearchResults}

## 请提取以下信息（以JSON格式输出）：

\`\`\`json
{
  "relationships": {
    "mentors": [
      {"name": "导师1", "description": "关系描述", "strength": 0.9, "relation_type": "学术导师"},
      {"name": "导师2", "description": "关系描述", "strength": 0.8, "relation_type": "人生导师"}
    ],
    "partners": [
      {"name": "合作伙伴1", "description": "关系描述", "strength": 0.9, "relation_type": "商业合作伙伴"},
      {"name": "合作伙伴2", "description": "关系描述", "strength": 0.8, "relation_type": "项目合作方"}
    ],
    "competitors": [
      {"name": "竞争对手1", "description": "关系描述", "strength": 0.9, "relation_type": "直接竞争对手"},
      {"name": "竞争对手2", "description": "关系描述", "strength": 0.7, "relation_type": "行业竞争者"}
    ],
    "associates": [
      {"name": "关联人物1", "description": "关系描述", "strength": 0.6, "relation_type": "同事"},
      {"name": "关联人物2", "description": "关系描述", "strength": 0.5, "relation_type": "朋友"}
    ],
    "organizations": [
      {"name": "组织1", "description": "关系描述", "strength": 0.9, "relation_type": "创始人"},
      {"name": "组织2", "description": "关系描述", "strength": 0.7, "relation_type": "顾问"}
    ]
  },
  "recentActivities": {
    "events": [
      {"date": "2023-01-01", "event": "事件详细描述", "source": "来源"},
      {"date": "2022-11-15", "event": "事件详细描述", "source": "来源"}
    ]
  },
  "personType": {
    "primaryType": "business", // 可选值: business(商业人物), academic(学术人物), technical(技术人物), political(政治人物), public_figure(公众人物), other(其他)
    "confidence": 0.9, // 0-1之间的置信度
    "secondaryType": "technical", // 次要类型，如果有的话
    "description": "详细描述该人物的类型特征和影响领域",
    "keyTraits": ["特质1", "特质2", "特质3"] // 该人物的关键特质
  }
}
\`\`\`

注意事项：
1. 必须严格遵循上述JSON结构，字段名不可更改
2. 重点提取人际关系网络，尽可能全面提供人物关系的详细信息
3. relation_type 应详细说明关系的具体类型，例如"学术导师"、"商业伙伴"、"政治盟友"等具体描述
4. strength表示关系强度，范围0-1，值越高表示关系越紧密
5. organizations包含与该人物有关的所有重要组织机构，并说明关系类型
6. personType部分需要通过分析判断该人物的主要类型和次要类型
7. 主要的人物类型包括: business(商业人物), academic(学术人物), technical(技术人物), political(政治人物), public_figure(公众人物), other(其他)
8. 在personType.description中详细说明为什么将该人物判断为该类型
9. 提取的关系应尽可能具体，明确标明关系类型和强度
10. 特别关注关系网络特定搜索结果中的合作伙伴、导师和竞争对手信息
`;

    try {
      console.log('发送关系网络提取请求...');
      const response = await this.callDeepSeekAPI(prompt);
      console.log('关系网络API响应长度:', response.length);
      
      const parsedData = this.parseModelResponse(response, 'relationships');
      
      // 确保结构完整和格式统一
      this.normalizeRelationshipData(parsedData, name);
      
      return parsedData;
    } catch (error) {
      console.error('提取关系网络失败:', error);
      
      // 发生错误时，尝试生成一些基本关系
      const backupRelations = this.extractPotentialRelations(name, encyclopediaContent, searchResults);
      
      return { 
        relationships: backupRelations,
        recentActivities: {
          events: []
        },
        personType: {
          primaryType: this.determinePersonTypeFromText(encyclopediaContent, searchResults),
          confidence: 0.6,
          secondaryType: "other",
          description: "基于内容分析自动判断",
          keyTraits: []
        }
      };
    }
  }
  
  // 标准化关系数据
  private normalizeRelationshipData(data: any, coreName: string): void {
    if (!data) return;
    
    // 确保relationships对象存在
    if (!data.relationships) {
      data.relationships = {};
    }
    
    // 确保所有关系类别都存在
    const relationCategories = ['mentors', 'partners', 'competitors', 'associates', 'organizations'];
    relationCategories.forEach(category => {
      if (!data.relationships[category]) {
        data.relationships[category] = [];
      }
      
      // 转换字符串数组为对象数组(兼容旧格式)
      if (Array.isArray(data.relationships[category])) {
        data.relationships[category] = data.relationships[category].map((item: any) => {
          if (typeof item === 'string') {
            return {
              name: item,
              description: "",
              strength: 0.7,
              relation_type: this.getDefaultRelationType(category)
            };
          }
          return item;
        });
      }
    });
    
    // 确保recentActivities存在
    if (!data.recentActivities) {
      data.recentActivities = { events: [] };
    } else if (!data.recentActivities.events) {
      data.recentActivities.events = [];
    }
    
    // 确保personType存在
    if (!data.personType) {
      data.personType = {
        primaryType: this.determinePersonTypeFromText("", ""),
        confidence: 0.6,
        secondaryType: "other",
        description: "自动判断的人物类型",
        keyTraits: []
      };
    }
  }
  
  // 获取默认关系类型
  private getDefaultRelationType(category: string): string {
    switch (category) {
      case 'mentors': return "导师";
      case 'partners': return "合作伙伴";
      case 'competitors': return "竞争对手";
      case 'associates': return "关联人物";
      case 'organizations': return "相关组织";
      default: return "未知关系";
    }
  }
  
  // 根据文本判断人物类型（备用方法）
  private determinePersonTypeFromText(encyclopediaContent: string, searchResults: string): "business" | "academic" | "technical" | "political" | "public_figure" | "other" {
    const combinedText = (encyclopediaContent + " " + searchResults).toLowerCase();
    
    // 检测是否是商业人物
    if (
      combinedText.includes("企业家") ||
      combinedText.includes("ceo") ||
      combinedText.includes("总裁") ||
      combinedText.includes("董事") ||
      combinedText.includes("创始人") ||
      combinedText.includes("创业者") ||
      combinedText.includes("创立了") ||
      combinedText.includes("创办了") ||
      combinedText.includes("公司") ||
      combinedText.includes("企业")
    ) {
      return "business";
    }
    
    // 检测是否是学术人物
    if (
      combinedText.includes("教授") ||
      combinedText.includes("研究员") ||
      combinedText.includes("学者") ||
      combinedText.includes("科学家") ||
      combinedText.includes("研究") ||
      combinedText.includes("论文") ||
      combinedText.includes("学术")
    ) {
      return "academic";
    }
    
    // 检测是否是技术人物
    if (
      combinedText.includes("工程师") ||
      combinedText.includes("技术") ||
      combinedText.includes("开发者") ||
      combinedText.includes("架构师") ||
      combinedText.includes("技术") ||
      combinedText.includes("创新") ||
      combinedText.includes("发明")
    ) {
      return "technical";
    }
    
    // 检测是否是政治人物
    if (
      combinedText.includes("政治") ||
      combinedText.includes("官员") ||
      combinedText.includes("部长") ||
      combinedText.includes("主席") ||
      combinedText.includes("总理") ||
      combinedText.includes("总统") ||
      combinedText.includes("政府") ||
      combinedText.includes("政策")
    ) {
      return "political";
    }
    
    // 检测是否是公众人物
    if (
      combinedText.includes("艺人") ||
      combinedText.includes("明星") ||
      combinedText.includes("演员") ||
      combinedText.includes("歌手") ||
      combinedText.includes("主持人") ||
      combinedText.includes("演艺") ||
      combinedText.includes("表演")
    ) {
      return "public_figure";
    }
    
    // 默认返回其他类型
    return "other";
  }
  
  // 从内容中提取潜在关系
  private extractPotentialRelations(name: string, encyclopediaContent: string, searchResults: string): any {
    console.log('尝试从内容中提取潜在关系');
    
    const mentors: string[] = [];
    const partners: string[] = [];
    const competitors: string[] = [];
    
    // 合并内容以便分析
    const combinedContent = encyclopediaContent + ' ' + searchResults;
    
    // 尝试从内容中提取可能的名字
    const possibleNames = this.extractPossibleNames(combinedContent);
    console.log(`提取到${possibleNames.length}个可能的名字`);
    
    // 根据内容规则分配关系类型
    possibleNames.forEach(personName => {
      if (personName === name) return; // 跳过自己
      
      const nameContext = this.getNameContext(combinedContent, personName);
      
      if (nameContext.includes('导师') || 
          nameContext.includes('老师') || 
          nameContext.includes('指导') || 
          nameContext.includes('师从') ||
          nameContext.includes('受教于')) {
        mentors.push(personName);
      } else if (nameContext.includes('合作') || 
                nameContext.includes('伙伴') || 
                nameContext.includes('一起') || 
                nameContext.includes('共同') ||
                nameContext.includes('团队') ||
                nameContext.includes('朋友')) {
        partners.push(personName);
      } else if (nameContext.includes('竞争') || 
                nameContext.includes('对手') || 
                nameContext.includes('对立') || 
                nameContext.includes('竞争对手') ||
                nameContext.includes('行业竞争')) {
        competitors.push(personName);
      } else {
        // 默认归为合作伙伴
        partners.push(personName);
      }
    });
    
    // 提取可能的组织/公司
    const organizations = this.extractOrganizations(combinedContent);
    organizations.forEach(org => {
      if (!partners.includes(org)) {
        partners.push(org);
      }
    });
    
    // 限制每类关系的数量
    return {
      mentors: mentors.slice(0, 3),
      partners: partners.slice(0, 5),
      competitors: competitors.slice(0, 3)
    };
  }
  
  // 从文本中提取可能的人名
  private extractPossibleNames(text: string): string[] {
    const names: string[] = [];
    
    // 中文人名特征: 通常2-4个字符
    const chineseNameRegex = /[\u4e00-\u9fa5]{2,4}/g;
    const chineseMatches = text.match(chineseNameRegex) || [];
    
    // 英文人名特征: 首字母大写的连续单词
    const englishNameRegex = /[A-Z][a-z]+ [A-Z][a-z]+/g;
    const englishMatches = text.match(englishNameRegex) || [];
    
    // 合并并去重
    const allMatches = [...chineseMatches, ...englishMatches];
    const uniqueNames = Array.from(new Set(allMatches));
    
    // 简单过滤一些明显的非人名
    const filteredNames = uniqueNames.filter(name => {
      // 过滤掉常见的非人名词语
      return !name.match(/公司|集团|有限|责任|大学|学校|研究|科技|政府|机构|组织|部门|中心|国家|城市|地区|时间|企业|产品|服务|基本|简介|概述|历史|发展|未来|中国|美国|日本|欧洲|亚洲|非洲|全球|世界|国际/);
    });
    
    return filteredNames.slice(0, 10); // 限制数量
  }
  
  // 获取名字的上下文
  private getNameContext(text: string, name: string): string {
    const nameIndex = text.indexOf(name);
    if (nameIndex === -1) return '';
    
    // 提取名字前后的文本
    const startIndex = Math.max(0, nameIndex - 50);
    const endIndex = Math.min(text.length, nameIndex + name.length + 50);
    
    return text.substring(startIndex, endIndex);
  }
  
  // 提取可能的组织名称
  private extractOrganizations(text: string): string[] {
    const organizations: string[] = [];
    
    // 常见的组织后缀
    const orgSuffixes = ['公司', '集团', '有限公司', '企业', '学院', '大学', '研究所', '机构', '中心', '协会', '基金会', 'Inc', 'LLC', 'Corp', 'Company', 'Group'];
    
    // 尝试匹配组织名称
    orgSuffixes.forEach(suffix => {
      const regex = new RegExp(`[\\u4e00-\\u9fa5a-zA-Z0-9\\s]{2,20}${suffix}`, 'g');
      const matches = text.match(regex) || [];
      organizations.push(...matches);
    });
    
    // 去重
    return Array.from(new Set(organizations)).slice(0, 5); // 限制数量
  }
  
  // 第四步：提取媒体影响和社会评价
  private async extractMediaData(name: string, encyclopediaContent: string, searchResults: string, mediaSearchResults: string): Promise<any> {
    // 确定主要媒体平台列表，用于在内容中搜索
    const commonMediaPlatforms = [
      '新浪微博', '微信公众号', '知乎', '抖音', '快手', '今日头条', 
      '小红书', 'B站', '网易', '腾讯', '新华网', '人民网', 
      '央视', 'CCTV', '凤凰网', '财经', '证券', '彭博社',
      '路透社', '福布斯', '商业周刊', '经济学人','微博','新浪','搜狐','网易','腾讯','百度','阿里巴巴','京东','小米','华为','苹果','谷歌','微软','亚马逊','特斯拉','Facebook','Twitter','Instagram','TikTok','YouTube','LinkedIn','Pinterest','Reddit','Snapchat','Telegram','WeChat','Weibo','X（原Twitter）','YouTube','TikTok','Pinterest','Reddit','Snapchat','Telegram','WeChat','Weibo','X（原Twitter）'
    ];
    
    const prompt = `你是一个新闻记者，需要提取人物媒体影响和社会评价
# 任务：提取人物媒体影响和社会评价

## 人物：${name}

## 提供的信息来源：
### 百科内容:
${encyclopediaContent}

### 搜索结果:
${searchResults}

### 媒体相关特定搜索结果:
${mediaSearchResults}

## 请提取以下信息（以JSON格式输出）：

\`\`\`json
{
  "recentActivities": {
    "mediaPresence": ["媒体平台1", "媒体平台2", "媒体平台3"],
    "publicSentiment": "详细描述该人物的舆论热度和公众评价，需要包含正面和负面信息，比较尖锐评价",
    "hotEvents": [
      {
        "title": "热点事件标题1",
        "description": "事件具体描述",
        "time": "事件发生时间",
        "impact": "事件影响"
      },
      {
        "title": "热点事件标题2",
        "description": "事件具体描述",
        "time": "事件发生时间",
        "impact": "事件影响"
      },
      {
        "title": "热点事件标题3",
        "description": "事件具体描述",
        "time": "事件发生时间",
        "impact": "事件影响"
      }
        ,
      {
        "title": "热点事件标题4",
        "description": "事件具体描述",
        "time": "事件发生时间",
        "impact": "事件影响"
      }
    ]
  },
  "credibility": {
    "academicScore": 75,
    "patentScore": 60,
    "verifiedSources": ["可靠信息来源1", "可靠信息来源2"]
  }
}
\`\`\`

注意事项：
1. 必须严格遵循上述JSON结构，字段名不可更改
2. mediaPresence应列出该人物活跃的主要媒体平台和社交账号
3. publicSentiment应描述公众对该人物的整体评价和舆论热度
4. hotEvents应列出与该人物相关的3个以上网络热点事件，包含事件标题、描述、时间和影响，不限制具体个数
5. 热点事件应该是有争议性或高曝光度的事件，可以是正面也可以是负面
6. 媒体平台可以包括社交媒体、新闻媒体、专业平台等
7. 尽可能全面提取相关信息，即使找不到完整信息也尽量填充部分字段
8. 特别关注媒体相关特定搜索结果中的媒体平台和公众评价信息
9. 如果是企业家或商业人物，可以关注其企业的媒体报道和公众形象
`;

    try {
      console.log('发送媒体影响提取请求，提示词长度:', prompt.length);
      const response = await this.callDeepSeekAPI(prompt);
      console.log('媒体影响API响应长度:', response.length);
      
      if (response && response.length > 0) {
        console.log('媒体影响原始返回(前200字符):', response.substring(0, 200));
      }
      
      const parsedData = this.parseModelResponse(response, 'media');
      
      // 检查数据并补充
      if (!parsedData.recentActivities?.mediaPresence || parsedData.recentActivities.mediaPresence.length === 0) {
        console.log('未检测到媒体平台数据，尝试从内容中提取');
        
        // 从内容中检测媒体平台
        const detectedPlatforms = [];
        for (const platform of commonMediaPlatforms) {
          if (encyclopediaContent.includes(platform) || 
              searchResults.includes(platform) || 
              mediaSearchResults.includes(platform)) {
            detectedPlatforms.push(platform);
          }
        }
        
        // 如果找到平台，添加到数据中
        if (detectedPlatforms.length > 0) {
          parsedData.recentActivities = parsedData.recentActivities || {};
          parsedData.recentActivities.mediaPresence = detectedPlatforms;
        }
      }
      
      // 如果publicSentiment为空，尝试生成
      if (!parsedData.recentActivities?.publicSentiment) {
        // 检查名字是否出现在新闻标题中
        let newsCount = 0;
        let hasPositiveNews = false;
        let hasNegativeNews = false;
        
        try {
          const organicItems = JSON.parse(searchResults);
          if (Array.isArray(organicItems)) {
            organicItems.forEach(item => {
              if (item.title && item.title.includes(name)) {
                newsCount++;
                // 简单情感分析
                if (item.title.includes('成功') || 
                    item.title.includes('成就') || 
                    item.title.includes('荣誉')) {
                  hasPositiveNews = true;
                }
                if (item.title.includes('争议') || 
                    item.title.includes('批评') || 
                    item.title.includes('问题')) {
                  hasNegativeNews = true;
                }
              }
            });
          }
        } catch (e) {
          console.log('搜索结果解析失败，跳过新闻分析');
        }
        
        // 基于分析生成舆论描述
        let sentiment = '';
        if (newsCount > 5) {
          sentiment = `${name}在媒体曝光度较高，有${newsCount}条相关新闻报道。`;
          if (hasPositiveNews && !hasNegativeNews) {
            sentiment += '公众评价整体正面，主要关注其成就和贡献。';
          } else if (hasNegativeNews && !hasPositiveNews) {
            sentiment += '公众评价存在一定争议，有批评声音。';
          } else if (hasPositiveNews && hasNegativeNews) {
            sentiment += '公众评价褒贬不一，既有肯定也有质疑。';
          } else {
            sentiment += '公众评价较为中性，主要聚焦其专业领域表现。';
          }
        } else {
          sentiment = `${name}媒体曝光度一般，公众评价信息有限。`;
        }
        
        parsedData.recentActivities = parsedData.recentActivities || {};
        parsedData.recentActivities.publicSentiment = sentiment;
      }
      
      // 如果热点事件为空，尝试生成默认热点事件
      if (!parsedData.recentActivities?.hotEvents || parsedData.recentActivities.hotEvents.length === 0) {
        console.log('未检测到热点事件，尝试从搜索结果中提取');
        
        const hotEvents = [];
        
        try {
          // 从搜索结果中查找可能的热点事件
          const organicItems = Array.isArray(JSON.parse(searchResults)) ? JSON.parse(searchResults) : [];
          const mediaItems = Array.isArray(JSON.parse(mediaSearchResults)) ? JSON.parse(mediaSearchResults) : [];
          
          // 合并两种搜索结果
          const allItems = [...organicItems, ...mediaItems];
          
          // 查找包含热点词的新闻
          const hotKeywords = ['热点', '热搜', '争议', '事件', '风波', '爆料', '曝光', '回应', '澄清', '声明'];
          
          for (const item of allItems) {
            if (!item.title) continue;
            
            // 检查标题是否包含人名和热点词
            if (item.title.includes(name) && hotKeywords.some(keyword => item.title.includes(keyword))) {
              hotEvents.push({
                title: item.title,
                description: item.snippet || '暂无详细描述',
                time: item.date || '近期',
                impact: '引发广泛关注和讨论'
              });
              
              // 最多提取2个热点事件
              if (hotEvents.length >= 2) break;
            }
          }
          
          if (hotEvents.length > 0) {
            parsedData.recentActivities = parsedData.recentActivities || {};
            parsedData.recentActivities.hotEvents = hotEvents;
          }
        } catch (e) {
          console.log('提取热点事件失败:', e);
        }
      }
      
      // 确保结构完整
      if (!parsedData.recentActivities) parsedData.recentActivities = {};
      if (!parsedData.recentActivities.mediaPresence) parsedData.recentActivities.mediaPresence = [];
      if (!parsedData.recentActivities.publicSentiment) parsedData.recentActivities.publicSentiment = '';
      if (!parsedData.recentActivities.hotEvents) parsedData.recentActivities.hotEvents = [];
      if (!parsedData.credibility) parsedData.credibility = {};
      if (!parsedData.credibility.academicScore) parsedData.credibility.academicScore = 0;
      if (!parsedData.credibility.patentScore) parsedData.credibility.patentScore = 0;
      if (!parsedData.credibility.verifiedSources) parsedData.credibility.verifiedSources = [];
      
      console.log('完成媒体影响提取:', {
        mediaPresenceCount: parsedData.recentActivities.mediaPresence.length,
        hasPublicSentiment: Boolean(parsedData.recentActivities.publicSentiment),
        hotEventsCount: parsedData.recentActivities.hotEvents.length
      });
      
      return parsedData;
    } catch (error) {
      console.error('提取媒体影响失败:', error);
      
      // 生成基本的空结构但带有一些默认信息
      return { 
        recentActivities: {
          mediaPresence: ['新闻媒体', '企业官网'],
          publicSentiment: `未找到关于${name}的具体公众评价信息。`,
          hotEvents: []
        },
        credibility: {
          academicScore: 0,
          patentScore: 0,
          verifiedSources: ['百科内容']
        }
      };
    }
  }
  
  // 生成百科内容摘要
  private async generateEncyclopediaSummary(name: string, encyclopediaContent: string): Promise<string> {
    if (!encyclopediaContent) return '';
    
    const prompt = `
# 任务：生成人物百科内容的精炼摘要

## 人物：${name}

## 百科内容:
${encyclopediaContent}

## 请生成600字以上的精炼摘要，突出以下方面：
1. 核心身份和地位
2. 主要成就和贡献
3. 职业生涯关键节点
4. 社会影响和评价
5. 未来发展

摘要应当客观、全面、简洁，突出最重要的信息点，避免冗余内容, 不要出现"【百度百科】"、"【维基百科】"等字样, 如果没有详细数据，请返回"暂无详细数据"，不需要备注描述。
`;

    try {
      const response = await this.callDeepSeekAPI(prompt, false);
      // 对于摘要，我们不需要解析JSON
      if (response && typeof response === 'string') {
        return response.trim();
      }
      return '';
    } catch (error) {
      console.error('生成百科摘要失败:', error);
      return '';
    }
  }
  
  // 生成个人履历
  private async generateBiography(name: string, encyclopediaContent: string): Promise<string> {
    if (!encyclopediaContent) return '';
    
    // 提取原始百科内容，去除模型总结部分
    let originalContent = encyclopediaContent;
    if (encyclopediaContent.includes('【模型总结】')) {
      originalContent = encyclopediaContent.split('【模型总结】')[1];
      if (originalContent.includes('\n\n')) {
        originalContent = originalContent.split('\n\n')[1];
      }
    }
    
    const prompt = `
# 任务：重新编排人物百科内容，生成结构化个人履历

## 人物：${name}

## 原始百科内容:
${originalContent}

## 请重新编排和组织上述内容，生成一份结构清晰、重点突出的个人履历，包括以下几个部分：

1. 早期生活与教育背景
2. 职业生涯发展
3. 主要成就与贡献
4. 个人生活与社会活动（如有）

要求：
- 保持客观准确，不添加无根据的信息
- 使用第三人称叙述
- 按时间顺序或重要性排列信息
- 分段清晰，易于阅读
- 保留原文中的关键事实和数据
- 去除冗余和重复内容
- 整体长度控制在原文的80%左右

输出格式要求：直接输出文本内容，无需添加标题或额外标记。
`;

    try {
      console.log('开始生成个人履历...');
      const response = await this.callDeepSeekAPI(prompt, false);
      console.log('个人履历生成完成，长度:', response?.length);
      
      // 直接返回重新排版的文本
      if (response && typeof response === 'string') {
        return response.trim();
      }
      return '';
    } catch (error) {
      console.error('生成个人履历失败:', error);
      // 如果生成失败，返回原始内容但去掉标记
      return originalContent.replace(/【百度百科】|【维基百科】/g, '').trim();
    }
  }

  // 调用DeepSeek API的通用方法
  private async callDeepSeekAPI(prompt: string, jsonResponse: boolean = true): Promise<any> {
    try {
      const response = await axios.post(
        DEEPSEEK_API_URL+'/chat/completions',
        {
          model: 'deepseek-chat',
          messages: [
            {
              role: 'system',
              content: '你是一个专业的信息提取分析师，擅长将非结构化文本转换为精确的结构化数据。你的工作是从人物相关信息中提取关键数据点，重视准确性和全面性。'
            },
            {
              role: 'user',
              content: prompt
            }
          ],
          temperature: 0.1,
          max_tokens: 4000,
          response_format: jsonResponse ? { type: "json_object" } : undefined
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${DEEPSEEK_API_KEY}`
          },
          timeout: 60000
        }
      );
      
      if (response.data && response.data.choices && response.data.choices.length > 0) {
        return response.data.choices[0].message.content;
      } else {
        throw new Error('API返回格式不符合预期');
      }
    } catch (error) {
      console.error('调用DeepSeek API失败:', error);
      throw error;
    }
  }
  
  // 解析模型响应
  private parseModelResponse(modelResponse: string, responseType: string): any {
    try {
      const cleanJsonString = this.cleanJsonString(modelResponse);
      const parsedData = JSON.parse(cleanJsonString);
      console.log(`解析${responseType}数据成功, 字段:`, Object.keys(parsedData));
      return parsedData;
    } catch (error) {
      console.error(`解析${responseType}数据失败:`, error);
      throw error;
    }
  }

  // 从百科内容中提取基本信息的备用方法
  private extractBasicDataFromContent(name: string, content: string): any {
    const basicInfo = {
      birthDate: '',
      nationality: '',
      occupation: [] as string[],
      education: [] as string[],
      citations: [] as string[]
    };

    // 尝试从内容中提取关键信息
    if (content) {
      // 提取出生日期 - 简单正则匹配
      const birthDateMatch = content.match(/(?:出生|生于)[:：\s]*([\d年月日\-]+)/);
      if (birthDateMatch) {
        basicInfo.birthDate = birthDateMatch[1].trim();
      }
      
      // 提取国籍
      const nationalityMatch = content.match(/(?:国籍|籍贯)[:：\s]*([^\n,，。；;]+)/);
      if (nationalityMatch) {
        basicInfo.nationality = nationalityMatch[1].trim();
      }
      
      // 提取职业
      const occupationMatch = content.match(/(?:职业|身份|是一名|是一位)[:：\s]*([^\n,，。；;]+)/);
      if (occupationMatch) {
        const occupations = occupationMatch[1].split(/[,，、]/);
        basicInfo.occupation = occupations.map(o => o.trim()).filter(o => o.length > 0).slice(0, 3);
      }
      
      // 提取教育背景
      const educationMatch = content.match(/(?:毕业于|就读于|教育背景|学历)[:：\s]*([^\n,，。；;]+)/);
      if (educationMatch) {
        basicInfo.education = [educationMatch[1].trim()];
      }
    }

    // 如果职业信息为空，添加一个基本描述
    if (basicInfo.occupation.length === 0) {
      basicInfo.occupation = ['公众人物'];
    }

    return {
      name: name,
      basicInfo: basicInfo,
      achievements: [],
      business: {
        companies: [],
        investments: []
      },
      relationships: [],
      recentActivities: [],
      academic: {
        publications: [],
        patents: []
      },
      credibility: {
        academicScore: 0,
        patentScore: 0,
        verifiedSources: []
      },
      visualization: {
        timeline: [],
        relationNodes: [
          { id: name, type: 'person' as const, size: 1 }
        ],
        relationLinks: []
      },
      encyclopediaContent: content,
      searchResults: (content ? [{
        title: `${name} - 百科信息`,
        snippet: content.substring(0, 200) + '...',
        link: '#'
      }] : []),
      relatedQuestions: []
    };
  }

  // 将模型输出转换为应用所需的数据格式
  private formatModelResponse(name: string, modelData: any, encyclopediaContent: string, searchData: any): any {
    try {
      console.log('格式化模型响应，模型数据结构:', Object.keys(modelData));
      
      // 如果有百科总结，记录一下
      if (modelData.encyclopediaSummary) {
        console.log('检测到百科总结，长度:', modelData.encyclopediaSummary.length);
      }
      
      // 构建基本信息
      const basicInfo = {
        birthDate: modelData.basicInfo?.birthDate || '',
        nationality: modelData.basicInfo?.nationality || '',
        occupation: modelData.basicInfo?.occupation || [],
        education: modelData.basicInfo?.education ? 
                  (Array.isArray(modelData.basicInfo.education) ? 
                   modelData.basicInfo.education : 
                   [modelData.basicInfo.education]) : 
                  [],
        citations: [],
        // 添加人物类型信息
        personType: modelData.personType?.primaryType || 'other',
        secondaryType: modelData.personType?.secondaryType || '',
        coreIdentity: modelData.basicInfo?.coreIdentity || modelData.personType?.description || '',
        industryStatus: modelData.basicInfo?.industryStatus || 0
      };

      // 构建成就列表
      const achievements: Array<{
        title: string;
        description: string;
        year: string;
        source: string;
      }> = [];
      
      // 从expertise.works提取成就
      if (modelData.expertise?.works && Array.isArray(modelData.expertise.works)) {
        modelData.expertise.works.forEach((work: any) => {
          if (typeof work === 'object') {
            achievements.push({
              title: work.title || '',
              description: work.description || '',
              year: work.year || '',
              source: work.source || '模型分析'
            });
          } else if (typeof work === 'string') {
            achievements.push({
              title: work,
              description: '',
              year: '',
              source: '模型分析'
            });
          }
        });
      }

      // 从expertise中提取专业洞见相关数据
      const expertise = modelData.expertise || {};
      const works = expertise.works || [];
      const businessModel = expertise.businessModel || '';
      const keyInsights = expertise.keyInsights || [];
      const logicSystem = expertise.logicSystem || '';

      // 构建商业信息
      const companies: Array<{
        name: string;
        role: string;
        verification: {
          sourceCount: number;
          lastConfirmed: string;
        };
      }> = [];
      
      // 从organizations获取组织数据（优先）
      if (modelData.relationships?.organizations && Array.isArray(modelData.relationships.organizations)) {
        modelData.relationships.organizations.forEach((org: any) => {
          if (typeof org === 'object' && org.name) {
            companies.push({
              name: org.name,
              role: org.relation_type || '相关组织',
              verification: {
                sourceCount: 1,
                lastConfirmed: new Date().toISOString().split('T')[0]
              }
            });
          }
        });
      }
      // 如果没有organizations数据，从partners获取商业合作伙伴
      else if (modelData.relationships?.partners && Array.isArray(modelData.relationships.partners) && companies.length === 0) {
        modelData.relationships.partners.forEach((partner: any, index: number) => {
          // 判断是否可能是组织而非人
          if (typeof partner === 'object' && partner.name && 
              (this.looksLikeOrganization(partner.name) || 
              (partner.relation_type && 
               (partner.relation_type.includes('公司') || 
                partner.relation_type.includes('组织') || 
                partner.relation_type.includes('企业'))))) {
            
            companies.push({
              name: partner.name,
              role: partner.relation_type || '合作伙伴',
              verification: {
                sourceCount: 1,
                lastConfirmed: new Date().toISOString().split('T')[0]
              }
            });
          }
        });
      }

      // 提取投资数据
      const investments = modelData.investments && Array.isArray(modelData.investments) 
        ? modelData.investments.map((investment: any) => ({
            sector: investment.sector || '未知领域',
            amount: investment.amount || '',
            year: investment.year || '未知时间'
          }))
        : [];

      // 构建关系网络
      const relationships: Array<{
        type: string;
        name: string;
        description: string;
        strength?: number;
      }> = [];
      
      // 添加所有类型的人物关系
      const relationshipTypes = ['mentors', 'partners', 'competitors', 'associates'];
      relationshipTypes.forEach(relType => {
        if (modelData.relationships?.[relType] && Array.isArray(modelData.relationships[relType])) {
          modelData.relationships[relType].forEach((rel: any) => {
            if (typeof rel === 'object' && rel.name) {
              // 跳过已添加到companies的组织
              const isOrganization = this.looksLikeOrganization(rel.name);
              const alreadyInCompanies = companies.some(comp => comp.name === rel.name);
              
              if (!isOrganization || !alreadyInCompanies) {
                relationships.push({
                  type: rel.relation_type || this.getRelationTypeLabel(relType),
                  name: rel.name,
                  description: rel.description || '',
                  strength: rel.strength || this.getDefaultStrength(relType)
                });
              }
            } else if (typeof rel === 'string' && rel.trim()) {
              relationships.push({
                type: this.getRelationTypeLabel(relType),
                name: rel,
                description: '',
                strength: this.getDefaultStrength(relType)
              });
            }
          });
        }
      });

      // 构建最近活动
      const recentActivities: Array<{
        date: string;
        event: string;
        source: string;
      }> = [];
      
      // 从recentActivities.events获取活动信息
      if (modelData.recentActivities?.events && Array.isArray(modelData.recentActivities.events)) {
        modelData.recentActivities.events.forEach((activity: any) => {
          if (typeof activity === 'object' && activity.event) {
            recentActivities.push({
              date: activity.date || new Date().toISOString().split('T')[0],
              event: activity.event,
              source: activity.source || '模型分析'
            });
          } else if (typeof activity === 'string' && activity.trim()) {
            recentActivities.push({
              date: new Date().toISOString().split('T')[0],
              event: activity,
              source: '模型分析'
            });
          }
        });
      }

      // 构建视觉化数据
      const relationNodes = [
        { id: name, type: 'person' as const, size: 1 },
        ...relationships
          .filter(rel => !companies.some(comp => comp.name === rel.name)) // 避免与公司重复
          .map(rel => ({
            id: rel.name,
            type: 'person' as const,
            size: rel.strength || 0.5
          })),
        ...companies.map(company => ({
          id: company.name,
          type: 'company' as const,
          size: 0.8
        }))
      ];

      const relationLinks = [
        ...relationships.map(rel => ({
          source: name,
          target: rel.name,
          label: rel.type
        })),
        ...companies.map(company => ({
          source: name,
          target: company.name,
          label: company.role
        }))
      ];
      
      // 如果关系网络为空，尝试从其他数据中生成基本网络
      if (relationNodes.length <= 1) {
        console.log('关系网络为空，尝试生成基础网络...');
        
        // 从成就中提取可能的关系
        if (achievements.length > 0) {
          achievements.forEach(achievement => {
            if (achievement.title && achievement.title.length > 1) {
              // 如果成就标题看起来像组织名称，添加为公司关系
              if (this.looksLikeOrganization(achievement.title)) {
                relationNodes.push({
                  id: achievement.title,
                  type: 'company' as const,
                  size: 0.7
                });
                
                relationLinks.push({
                  source: name,
                  target: achievement.title,
                  label: '创建/参与'
                });
              }
            }
          });
        }
        
        // 从其他职业信息中提取
        if (basicInfo.occupation && basicInfo.occupation.length > 0) {
          // 根据职业生成相关组织
          const relatedOrgs = this.getRelatedOrganizationsByOccupation(basicInfo.occupation);
          relatedOrgs.forEach(org => {
            relationNodes.push({
              id: org.name,
              type: 'company' as const,
              size: 0.6
            });
            
            relationLinks.push({
              source: name,
              target: org.name,
              label: org.relation
            });
          });
        }
        
        // 如果仍然没有关系，添加一些基本节点
        if (relationNodes.length <= 1) {
          // 添加至少一个基本节点，确保图表能显示
          relationNodes.push(
            { id: `${name}的行业圈`, type: 'company' as const, size: 0.7 }
          );
          
          relationLinks.push({
            source: name,
            target: `${name}的行业圈`,
            label: '所属'
          });
        }
        
        console.log(`生成了基础关系网络，节点数: ${relationNodes.length}, 连接数: ${relationLinks.length}`);
      }

      // 添加价值衍生层信息
      const conflict_sources: Array<{
        field: string;
        sources: string[];
      }> = [];
      
      // 添加底层思维逻辑
      if (modelData.expertise?.logicSystem) {
        conflict_sources.push({
          field: '底层思维逻辑',
          sources: [modelData.expertise.logicSystem]
        });
      }

      // 添加方法论启发
      if (modelData.valueDerivation?.inspirations && Array.isArray(modelData.valueDerivation.inspirations) && modelData.valueDerivation.inspirations.length > 0) {
        conflict_sources.push({
          field: '方法论启发',
          sources: modelData.valueDerivation.inspirations
        });
      }
      
      // 添加可借鉴点
      if (modelData.valueDerivation?.learningPoints && Array.isArray(modelData.valueDerivation.learningPoints) && modelData.valueDerivation.learningPoints.length > 0) {
        conflict_sources.push({
          field: '可借鉴要点',
          sources: modelData.valueDerivation.learningPoints
        });
      }
      
      // 添加行业预测
      if (modelData.valueDerivation?.industryPredictions && Array.isArray(modelData.valueDerivation.industryPredictions) && modelData.valueDerivation.industryPredictions.length > 0) {
        conflict_sources.push({
          field: '行业预测',
          sources: modelData.valueDerivation.industryPredictions
        });
      }
      
      // 添加风险提示
      if (modelData.valueDerivation?.riskAlerts && Array.isArray(modelData.valueDerivation.riskAlerts) && modelData.valueDerivation.riskAlerts.length > 0) {
        conflict_sources.push({
          field: '风险提示',
          sources: modelData.valueDerivation.riskAlerts
        });
      }
      
      // 处理新闻数据
      // 确保每条新闻都有链接、标题和内容，避免前端显示问题
      const processedRecentNews = (searchData.recentNews || []).map((news: any) => {
        // 补充和修正新闻项
        return {
          ...news,
          date: news.date || news.time || news.published || '', // 兼容不同的日期字段
          title: news.title || '相关新闻',
          snippet: news.snippet || news.description || '查看详情',
          link: news.link || news.url || '#',
          source: news.source || news.displayLink || news.site || '网络来源'
        };
      }).filter((news: any) => news.title && news.link); // 过滤掉没有标题或链接的项
      
      console.log(`处理后的新闻数量: ${processedRecentNews.length}`);
      
      // 处理百科内容，使用同步方式处理而不是异步
      let processedEncyclopediaContent = encyclopediaContent;
      
      // 清理百科内容 - 移除百度百科底部导航条和其他无关内容
      const cleanBaikeContent = (text: string) => {
        if (!text) return text;
        
        // 移除百度底部导航
        let cleaned = text;
        
        const navigationPatterns = [
          /网页新闻贴吧知道网盘图片视频地图文库资讯.*/gs,
          /百度首页登录注册进入词条全站搜索帮助.*/gs,
          /参考资料编辑.*/gs,
          /相关词条分类推荐.*/gs
        ];
        
        navigationPatterns.forEach(pattern => {
          cleaned = cleaned.replace(pattern, '');
        });
        
        // 移除多余空行
        cleaned = cleaned.replace(/\n{3,}/g, '\n\n').trim();
        
        return cleaned;
      };
      
      // 清理百科内容
      processedEncyclopediaContent = cleanBaikeContent(processedEncyclopediaContent);
      
      // 提取摘要和详细内容
      let personalSummary = '';
      let detailedBiography = '';
      let wikiStyleContent = '';
      
      // 使用模型总结作为人物概要
      if (modelData.encyclopediaSummary && typeof modelData.encyclopediaSummary === 'string' && modelData.encyclopediaSummary.length > 10) {
        // 清理模型总结中的markdown标记和注释
        personalSummary = modelData.encyclopediaSummary
          .replace(/（注：[^）]*）/g, '') // 移除注释
          .replace(/\*\*/g, '') // 移除markdown加粗
          .replace(/\n+/g, '\n') // 规范化换行
          .replace(/^#+\s+/gm, '') // 移除markdown标题
          .trim();
      } else {
        // 如果没有模型总结，尝试从内容中提取第一段作为概要
        const firstParagraph = processedEncyclopediaContent.split('\n\n')[0];
        if (firstParagraph && firstParagraph.length > 20) {
          personalSummary = firstParagraph;
        } else {
          personalSummary = `${name}的个人概要信息`;
        }
      }
      
      // 处理个人履历 - 清理来源标记
      detailedBiography = processedEncyclopediaContent
        .replace(/【百度百科】|【维基百科】/g, '')
        .replace(/来源：百度引擎|来源：维基百科引擎|来源：必应引擎/gi, '')
        .replace(/数据来源：.*$/gm, '')
        .replace(/\n{3,}/g, '\n\n')
        .trim();
      
      // 创建维基百科风格的内容 - 简化处理避免死循环
      try {
        // 限制内容长度，防止处理过大的内容导致性能问题
        const limitedContent = detailedBiography.length > 10000 ? 
          detailedBiography.substring(0, 10000) + "..." : 
          detailedBiography;
          
        // 使用更简单的分段方式
        const paragraphs = limitedContent.split('\n\n');
        let formattedWiki = '';
        
        // 简介部分 (第一段)
        if (paragraphs.length > 0) {
          formattedWiki += `== 简介 ==\n${paragraphs[0]}\n\n`;
        }
        
        // 生平部分 (接下来的几段)
        const lifeParagraphs = paragraphs.slice(1, Math.min(4, paragraphs.length));
        if (lifeParagraphs.length > 0) {
          formattedWiki += `== 生平 ==\n${lifeParagraphs.join('\n\n')}\n\n`;
        }
        
        // 事业部分 (接下来的几段)
        const careerParagraphs = paragraphs.slice(4, Math.min(8, paragraphs.length));
        if (careerParagraphs.length > 0) {
          formattedWiki += `== 事业 ==\n${careerParagraphs.join('\n\n')}\n\n`;
        }
        
        // 成就部分 (剩余内容)
        const achievementParagraphs = paragraphs.slice(8, Math.min(paragraphs.length, 12));
        if (achievementParagraphs.length > 0) {
          formattedWiki += `== 成就 ==\n${achievementParagraphs.join('\n\n')}`;
        }
        
        wikiStyleContent = formattedWiki;
      } catch (error) {
        console.error('生成维基风格内容失败:', error);
        // 出错时使用简单的格式化方式
        wikiStyleContent = `== ${name}的详细资料 ==\n${detailedBiography.substring(0, 2000)}`;
      }
      
      // 构建最终的百科内容格式
      processedEncyclopediaContent = JSON.stringify({
        summary: personalSummary,
        biography: detailedBiography,
        wikiContent: wikiStyleContent
      });
      
      // 完整格式化后的数据
      const finalData = {
        name,
        photo: searchData.photoUrl ,
        basicInfo,
        achievements,
        expertise: {
          works,
          businessModel,
          keyInsights,
          logicSystem
        },
        business: {
          companies,
          investments
        },
        relationships,
        recentActivities,
        // 添加显式的recentNews字段确保是数组
        recentNews: Array.isArray(processedRecentNews) ? processedRecentNews : [],
        academic: {
          publications: searchData.publications || [],
          patents: searchData.patents || []
        },
        credibility: {
          academicScore: modelData.credibility?.academicScore || 0,
          patentScore: modelData.credibility?.patentScore || 0,
          verifiedSources: modelData.credibility?.verifiedSources || []
        },
        visualization: {
          timeline: recentActivities.map((activity: any) => ({
            date: activity.date,
            event: activity.event,
            type: 'activity'
          })),
          relationNodes,
          relationLinks
        },
        conflict_sources: conflict_sources,
        careerPath: modelData.careerPath || null,
        // 添加百科总结
        encyclopediaContent: processedEncyclopediaContent || `【模型总结】\n${modelData.encyclopediaSummary || ''}\n\n无详细百科内容`,
        encyclopediaSummary: modelData.encyclopediaSummary || '',
        searchResults: searchData.organic || [], 
        relatedQuestions: searchData.relatedQuestions || [],
        // 添加媒体存在和舆论热度信息为顶级属性
        mediaPresence: modelData.recentActivities?.mediaPresence || [],
        publicSentiment: modelData.recentActivities?.publicSentiment || '',
        // 添加热点事件
        hotEvents: modelData.recentActivities?.hotEvents || [],
        // 直接添加valueDerivation数据
        valueDerivation: {
          learningPoints: modelData.valueDerivation?.learningPoints || [],
          inspirations: modelData.valueDerivation?.inspirations || [],
          industryPredictions: modelData.valueDerivation?.industryPredictions || [],
          riskAlerts: modelData.valueDerivation?.riskAlerts || []
        }
      };
      
      console.log('最终数据是否包含媒体信息:', {
        hasMediaPresence: Boolean(finalData.mediaPresence),
        mediaPresenceLength: finalData.mediaPresence.length,
        hasPublicSentiment: Boolean(finalData.publicSentiment),
        hasHotEvents: Boolean(finalData.hotEvents),
        hotEventsCount: finalData.hotEvents.length
      });
      
      // 确认数据包含expertise和处理后的百科内容
      console.log('最终数据包含expertise:', {
        hasExpertise: Boolean(finalData.expertise),
        hasWorks: Boolean(finalData.expertise?.works),
        worksLength: finalData.expertise?.works?.length || 0,
        keyInsightsCount: finalData.expertise?.keyInsights?.length || 0,
        hasBusinessModel: Boolean(finalData.expertise?.businessModel),
        hasLogicSystem: Boolean(finalData.expertise?.logicSystem)
      });
      
      // 检查achievements数据
      console.log('成就数据完整性:', {
        achievementsCount: finalData.achievements?.length || 0,
        achievement1: finalData.achievements?.[0] ? '有数据' : '无数据'
      });
      
      // 检查business数据
      console.log('商业数据完整性:', {
        companiesCount: finalData.business?.companies?.length || 0,
        investmentsCount: finalData.business?.investments?.length || 0
      });
      
      // 检查关系和可视化数据
      console.log('关系和可视化数据:', {
        relationshipsCount: finalData.relationships?.length || 0,
        relationNodesCount: finalData.visualization?.relationNodes?.length || 0,
        relationLinksCount: finalData.visualization?.relationLinks?.length || 0
      });
      
      // 检查所有顶级字段是否存在
      console.log('数据完整性检查 - 顶级字段:', Object.keys(finalData));
      
      console.log('百科内容处理情况:', {
        contentLength: finalData.encyclopediaContent?.length || 0,
        contentStartsWith: finalData.encyclopediaContent?.substring(0, 50) || '',
        contentType: typeof finalData.encyclopediaContent
      });
      
      // 确保返回数据中不存在undefined字段，设置默认值
      if (!finalData.expertise) {
        finalData.expertise = {
          works: works || [],
          businessModel: businessModel || '',
          keyInsights: keyInsights || [],
          logicSystem: logicSystem || ''
        };
        console.log('添加默认expertise数据');
      }
      
      if (!finalData.business) {
        finalData.business = {
          companies: companies || [],
          investments: investments || []
        };
        console.log('添加默认business数据');
      }
      
      if (!finalData.visualization) {
        finalData.visualization = {
          timeline: recentActivities.map((activity: any) => ({
            date: activity.date,
            event: activity.event,
            type: 'activity'
          })),
          relationNodes: relationNodes || [{ id: name, type: 'person', size: 1 }],
          relationLinks: relationLinks || []
        };
        console.log('添加默认visualization数据');
      }
      
      // 最终数据完整性检查
      console.log('最终数据完整性检查通过:', {
        hasExpertise: Boolean(finalData.expertise),
        expertiseWorksCount: finalData.expertise?.works?.length || 0,
        businessCompaniesCount: finalData.business?.companies?.length || 0,
        visualizationNodesCount: finalData.visualization?.relationNodes?.length || 0
      });
      
      return finalData;
    } catch (error) {
      console.error('格式化模型响应时出错:', error);
      return {
        name,
        photo: searchData.photoUrl || '',
        basicInfo: {
          birthDate: '',
          nationality: '',
          occupation: [],
          education: []
        },
        achievements: [],
        business: {
          companies: [],
          investments: []
        },
        relationships: [],
        recentActivities: [],
        academic: {
          publications: [],
          patents: []
        },
        credibility: {
          academicScore: 0,
          patentScore: 0,
          verifiedSources: []
        },
        visualization: {
          timeline: [],
          relationNodes: [{ id: name, type: 'person', size: 1 }],
          relationLinks: []
        },
        mediaPresence: [], // 确保错误情况下也提供空数组
        publicSentiment: '', // 确保错误情况下也提供空字符串
        hotEvents: [], // 确保错误情况下也提供空数组
        encyclopediaContent,
        searchResults: searchData.organic || [],
        relatedQuestions: [],
        // 添加空的valueDerivation字段，确保前端不会报错
        valueDerivation: {
          learningPoints: [],
          inspirations: [],
          industryPredictions: [],
          riskAlerts: []
        }
      };
    }
  }

  // 判断文本是否像组织名称
  private looksLikeOrganization(text: string): boolean {
    const orgKeywords = ['公司', '集团', '企业', '学院', '大学', '研究所', '机构', '中心', '协会', '有限', 'Inc', 'Corp', 'Company', 'Group', 'LLC'];
    
    // 检查是否包含组织关键字
    for (const keyword of orgKeywords) {
      if (text.includes(keyword)) {
        return true;
      }
    }
    
    // 检查长度，组织名称通常较长
    if (text.length >= 4 && /[\u4e00-\u9fa5]/.test(text)) {
      return true;
    }
    
    return false;
  }
  
  // 对新闻结果进行去重
  private dedupNewsResults(newsResults: any[]): any[] {
    const uniqueUrls = new Set<string>();
    const uniqueTitles = new Set<string>();
    const result: any[] = [];
    
    for (const news of newsResults) {
      // 如果URL或标题已经存在，则跳过
      if (news.link && uniqueUrls.has(news.link)) continue;
      if (news.title && uniqueTitles.has(news.title)) continue;
      
      // 记录已存在的URL和标题
      if (news.link) uniqueUrls.add(news.link);
      if (news.title) uniqueTitles.add(news.title);
      
      // 确保每条新闻都有snippet字段
      if (!news.snippet && news.description) {
        news.snippet = news.description;
      } else if (!news.snippet) {
        news.snippet = '查看详情';
      }
      
      // 标准化日期字段
      if (!news.date && news.formattedDate) {
        news.date = news.formattedDate;
      } else if (!news.date && news.time) {
        news.date = news.time;
      } else if (!news.date && news.published) {
        news.date = news.published;
      }
      
      // 确保有来源字段
      if (!news.source && news.displayLink) {
        news.source = news.displayLink;
      } else if (!news.source) {
        news.source = '网络来源';
      }
      
      result.push(news);
    }
    
    return result;
  }
  
  // 根据职业获取可能的相关组织
  private getRelatedOrganizationsByOccupation(occupations: string[]): Array<{name: string, relation: string}> {
    const relatedOrgs: Array<{name: string, relation: string}> = [];
    
    occupations.forEach(occupation => {
      // 根据职业类型生成可能的组织关系
      if (occupation.includes('企业家') || occupation.includes('创始人') || occupation.includes('CEO') || occupation.includes('总裁')) {
        relatedOrgs.push({ name: '企业家协会', relation: '会员' });
        relatedOrgs.push({ name: '商业联盟', relation: '成员' });
      }
      
      if (occupation.includes('学者') || occupation.includes('教授') || occupation.includes('研究')) {
        relatedOrgs.push({ name: '学术研究机构', relation: '研究员' });
        relatedOrgs.push({ name: '高等教育联盟', relation: '成员' });
      }
      
      if (occupation.includes('政治') || occupation.includes('官员')) {
        relatedOrgs.push({ name: '政府机构', relation: '任职' });
      }
      
      if (occupation.includes('医生') || occupation.includes('医师')) {
        relatedOrgs.push({ name: '医师协会', relation: '成员' });
      }
      
      if (occupation.includes('律师')) {
        relatedOrgs.push({ name: '律师协会', relation: '成员' });
      }
      
      if (occupation.includes('工程师')) {
        relatedOrgs.push({ name: '工程师协会', relation: '成员' });
      }
      
      if (occupation.includes('艺术') || occupation.includes('设计')) {
        relatedOrgs.push({ name: '艺术家协会', relation: '成员' });
      }
    });
    
    // 如果没有匹配到特定职业，添加一个通用组织
    if (relatedOrgs.length === 0) {
      relatedOrgs.push({ name: '行业协会', relation: '成员' });
    }
    
    return relatedOrgs.slice(0, 2); // 限制返回数量
  }

  // 获取关系类型标签
  private getRelationTypeLabel(relationCategory: string): string {
    switch (relationCategory) {
      case 'mentors': return '导师';
      case 'partners': return '合作伙伴';
      case 'competitors': return '竞争对手';
      case 'associates': return '关联人物';
      case 'academic_relations': return '学术关系';
      case 'organizations': return '相关组织';
      case 'investments': return '投资关系';
      default: return '相关人物';
    }
  }
  
  // 获取默认关系强度
  private getDefaultStrength(relationCategory: string): number {
    switch (relationCategory) {
      case 'mentors': return 0.9;
      case 'partners': return 0.8;
      case 'competitors': return 0.7;
      case 'associates': return 0.6;
      default: return 0.5;
    }
  }

  private async extractInvestmentsData(name: string, encyclopediaContent: string, searchResults: string): Promise<any> {
    const prompt = `
# 任务：提取${name}的投资数据和商业布局

## 人物：${name}

## 提供的信息来源：
### 百科内容:
${encyclopediaContent}

### 搜索结果:
${searchResults}

## 请提取以下信息（以JSON格式输出）：

\`\`\`json
{
  "investments": [
    {
      "sector": "行业/领域名称，例如：人工智能、医疗健康、新能源等",
      "amount": "投资金额，例如：1亿美元、5000万人民币等",
      "year": "投资年份，例如：2021年"
    }
  ]
}
\`\`\`

注意事项：
1. 必须严格遵循上述JSON结构，字段名不可更改
2. 专注于提取${name}作为投资人的投资案例，而非他人对其创立企业的投资
3. 对于无法确定具体金额的投资，可将amount字段留空
4. 投资年份应尽可能精确，如无精确年份可使用大致时间范围
5. 如果没有明确的投资信息，返回空数组
6. 根据文本内容提取实际的投资数据，不要编造
7. 优先提取具有明确金额和年份的投资案例
`;

    try {
      console.log('发送投资数据提取请求...');
      const response = await this.callDeepSeekAPI(prompt);
      console.log('投资数据API响应长度:', response.length);
      
      // 解析模型响应
      const parsedData = this.parseModelResponse(response, 'investments');
      
      // 确保结构完整
      if (!parsedData.investments) {
        parsedData.investments = [];
      }
      
      // 确保每个投资项目都有所需的字段
      parsedData.investments = parsedData.investments.map((investment: any) => {
        return {
          sector: investment.sector || '未知领域',
          amount: investment.amount || '',
          year: investment.year || '未知时间'
        };
      });
      
      return parsedData;
    } catch (error) {
      console.error('提取投资数据失败:', error);
      return { 
        investments: []
      };
    }
  }

  private async extractCareerPathData(name: string, encyclopediaContent: string, searchResults: string, expertiseData: any): Promise<any> {
    const prompt = `
# 任务：提取如何成为下一个${name}的实用性指南

## 人物：${name}

## 提供的信息来源：
### 百科内容:
${encyclopediaContent}

### 搜索结果:
${searchResults}

### 专业洞见:
${JSON.stringify(expertiseData, null, 2)}

## 请提取以下信息（以JSON格式输出）：

\`\`\`json
{
  "careerPath": {
    "title": "如何成为下一个${name}的实用指南",
    "steps": [
      {
        "phase": "步骤名称（如：基础知识积累、行业入门等）",
        "description": "详细描述这一阶段需要做什么以及为什么重要",
        "actions": ["具体行动1", "具体行动2", "具体行动3"],
        "resources": ["推荐资源1", "推荐资源2"],
        "duration": "预估时间（如：2-3年）"
      }
    ],
    "keyQualities": ["成功所需的关键品质1", "关键品质2", "关键品质3"],
    "challenges": ["将面临的主要挑战1", "主要挑战2", "主要挑战3"],
    "advices": ["实用建议1", "实用建议2", "实用建议3"]
  }
}
\`\`\`

注意事项：
1. 必须严格遵循上述JSON结构，字段名不可更改
2. 内容必须务实且可操作，确保每个步骤都有具体的行动建议
3. 步骤应该是循序渐进的，从基础到进阶，至少包含4-6个步骤
4. 所有建议应该基于${name}的实际经历和成功要素，不要过于空泛
5. 关注实用性，确保对普通人而言是合理可行的，避免不切实际的建议
6. 专注${name}的专业领域，考虑当今社会环境下的可行性
7. 挑战部分应该诚实面对可能遇到的困难，并在建议中提供应对方法
8. 资源推荐应包括书籍、课程、工具、社区等具体可获取的资源
`;

    try {
      console.log('发送成长路径提取请求...');
      const response = await this.callDeepSeekAPI(prompt);
      console.log('成长路径API响应长度:', response.length);
      
      // 解析模型响应
      const parsedData = this.parseModelResponse(response, 'careerPath');
      
      // 确保结构完整
      if (!parsedData.careerPath) {
        parsedData.careerPath = {
          title: `如何成为下一个${name}的实用指南`,
          steps: [],
          keyQualities: [],
          challenges: [],
          advices: []
        };
      }
      
      // 确保每个步骤都有必要的字段
      if (parsedData.careerPath.steps) {
        parsedData.careerPath.steps = parsedData.careerPath.steps.map((step: any) => {
          return {
            phase: step.phase || '未定义阶段',
            description: step.description || '',
            actions: Array.isArray(step.actions) ? step.actions : [],
            resources: Array.isArray(step.resources) ? step.resources : [],
            duration: step.duration || ''
          };
        });
      }
      
      return parsedData;
    } catch (error) {
      console.error('提取成长路径数据失败:', error);
      return { 
        careerPath: {
          title: `如何成为下一个${name}的实用指南`,
          steps: [],
          keyQualities: [],
          challenges: [],
          advices: []
        }
      };
    }
  }

  private async translateNameToPinyin(name: string): Promise<PinyinName | null> {
    if (!name || !/[\u4e00-\u9fa5]/.test(name)) {
      return null; // 如果不包含中文字符，则返回null
    }

    try {
      console.log(`尝试将 "${name}" 翻译成拼音格式...`);
      
      const prompt = `
请将以下中文名字翻译成准确的拼音格式，提供两种格式：
1. 西方格式（名在前，姓在后）
2. 中国拼音格式（姓在前，名在后）

中文名字: ${name}

只返回一个JSON格式的结果，不需要任何解释，格式如下：
{
  "western": "名 姓", 
  "chinese": "姓名"
}
`;

      const response = await this.callDeepSeekAPI(prompt);
      if (response && response.western) {
        console.log(`成功将 "${name}" 翻译成拼音: ${response.western}, ${response.chinese}`);
        return { western: response.western, chinese: response.chinese };
      } else {
        console.error('翻译名字失败，未得到预期格式的响应');
        return null;
      }
    } catch (error) {
      console.error('翻译名字时出错:', error);
      return null;
    }
  }
}

export const personApi = new PersonApi(); 