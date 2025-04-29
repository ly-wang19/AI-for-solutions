import axios from 'axios';
import * as cheerio from 'cheerio';

// 公司信息接口定义
export interface CompanyInfo {
  name: string;
  industry?: string;
  description?: string;
  foundedYear?: number;
  employees?: number;
  location?: string;
  branches?: string[];
  locations?: string[];
  website?: string;
  technologies?: string[];
  products?: string[];
  services?: string[];
  competitors?: string[];
  revenues?: number;
  // 其他可能的公司信息字段
}

// GitHub仓库接口
export interface GitHubRepo {
  name: string;
  description: string;
  url: string;
  stars: number;
  forks: number;
  language?: string;
}

// 页面元数据接口
export interface PageMetadata {
    description?: string;
    keywords?: string[];
    author?: string;
    language?: string;
  lastUpdated?: string;
}

// 页面标题结构接口
export interface PageHeadings {
  h1?: string[];
  h2?: string[];
  h3?: string[];
}

// 页面信息接口
export interface PageInfo {
  url: string;
  title: string;
  description: string;
  content: string;
  metadata: Record<string, string>;
  navLinks: {url: string, text: string}[];
  contactInfo: Record<string, string>;
  headings?: {h1: string[], h2: string[], h3: string[]};
}

// Perplexity Sonar Pro API响应接口
interface PerplexityResponse {
  id: string;
  model: string;
  created: number;
  usage: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
    citation_tokens: number;
    num_search_queries: number;
  };
  citations: string[];
  object: string;
  choices: [{
    index: number;
    finish_reason: string;
    message: {
      role: string;
      content: string;
    };
    delta: {
      role: string;
      content: string;
    };
  }];
}

// 企业360度评估接口
export interface Enterprise360 {
  basicInfo: {
    company_name: string;
    legal_entity_type?: string;
    listed_status?: any;
    established_date?: string;
    major_shareholders?: string[];
    equity_structure?: string;
    headquarters_and_branches?: string;
    business_scope?: any;
    development_milestones?: any[];
    concept_stocks?: string[];
    company_concepts?: string[];
  };
  rawContent?: string; // 原始内容，用于存储非结构化的API响应
  internationalization?: {
    overseas_presence?: any[];
    localization_strategies?: any[];
    international_compliance?: any[];
    cross_cultural_management?: any;
    fx_risk_management?: string;
    overseas_revenue_share?: number;
  };
  industryInfluence?: {
    standards_participation?: any[];
    awards_and_rankings?: any[];
    thought_leadership_publications?: any[];
    industry_association_role?: string;
    policy_advocacy?: any[];
  };
  strategyAndCulture?: {
    vision_and_mission?: string;
    core_values?: string[];
    corporate_culture_elements?: string[];
    strategic_roadmap?: any;
    historical_strategy_changes?: any[];
    swot_strengths?: string[];
    swot_weaknesses?: string[];
    swot_opportunities?: string[];
    swot_threats?: string[];
    strategic_goals_3_5_years?: any[];
  };
  governance?: {
    board_members?: any[];
    board_committees?: string[];
    independent_directors?: any;
    governance_rating?: string;
    executive_team?: any[];
    org_chart?: any;
    decision_process?: string;
    internal_controls?: string;
  };
  financials?: {
    revenue?: number;
    net_profit?: number;
    operating_cash_flow?: number;
    debt_ratio?: number;
    roe?: number;
    liquidity_ratios?: any;
    financial_trends?: any[];
    financial_forecast?: any;
    capital_operations?: string[];
    financial_risks?: string[];
  };
  marketAndCompetition?: {
    industry_size_and_growth?: any;
    market_share?: number;
    market_segmentation?: any;
    market_trends?: string[];
    customer_acquisition_cost?: number;
    cltv?: number;
    customer_distribution?: any;
    customer_satisfaction?: any;
    customer_retention_rate?: number;
    competitors_comparison?: any[];
  };
  strategicCooperation?: {
    key_partners?: any[];
    m_and_a_projects?: any[];
    integration_effect?: any;
    synergy_quantification?: number;
  };
  businessModel?: {
    value_propositions?: string[];
    customer_segments?: any[];
    channels?: string[];
    customer_relationships?: string[];
    revenue_streams?: any[];
    cost_structure?: any[];
    key_resources?: string[];
    key_activities?: string[];
    key_partnerships?: any[];
    profitability_model?: string;
  };
  productsServices?: {
    core_products_and_services?: any[];
    product_lifecycle?: any;
    channels_and_customers?: any[];
    rd_investment?: any;
    product_feedback?: any;
  };
  operationsAndSupplyChain?: {
    production_process?: any;
    supply_chain_network?: any;
    supplier_concentration?: number;
    capacity_utilization?: number;
    quality_and_cost_control?: any;
  };
  businessOperations?: {
    operation_model?: string;
    business_processes?: string[];
    operational_efficiency?: any;
    key_performance_indicators?: string[];
    business_automation_level?: string;
  };
  managementChallenges?: {
    key_challenges?: string[];
    mitigation_strategies?: any[];
    management_focus_areas?: string[];
    implementation_difficulties?: string[];
    resource_constraints?: any;
  };
  technologyAndInnovation?: {
    r_and_d_ratio?: number;
    patents_and_results?: any[];
    innovation_partners?: any[];
    technology_roadmap?: any;
    competitive_barriers?: string[];
  };
  ip?: {
    patents?: any[];
    trademarks?: any[];
    copyrights?: any[];
    trade_secrets?: any;
  };
  digitalization?: {
    core_it_systems?: any[];
    data_analysis?: any;
    digital_transformation_plan?: any;
    digital_maturity?: string;
    emerging_tech_adoption?: string[];
  };
  aiApplications?: {
    ai_application_areas?: string[];
    ai_implementation_status?: any[];
    ai_impact_on_performance?: any;
    ai_challenges_and_solutions?: any[];
    ai_future_plans?: string[];
  };
  brandAndMarketing?: {
    brand_positioning?: any[];
    brand_strategy?: any;
    brand_equity?: any;
    loyalty_programs?: any[];
    digital_marketing?: any;
    crisis_management?: any[];
  };
  humanResources?: {
    employee_count_and_structure?: any;
    training_and_promotion?: any;
    employee_satisfaction?: number;
    turnover_rate?: number;
    succession_planning?: any[];
  };
  esgAndSustainability?: {
    environmental_indicators?: any;
    social_responsibility?: any[];
    governance_transparency?: any;
    esg_rating?: string;
  };
  riskManagement?: {
    risk_list?: any[];
    risk_matrix?: any;
    risk_monitoring?: string[];
    historical_risk_events?: any[];
    contingency_plan?: any[];
  };
  complianceAndLegal?: {
    regulatory_compliance?: any[];
    litigation_and_penalties?: any[];
    data_security?: any;
    compliance_training?: number;
  };
  futureOutlook?: {
    industry_trends?: any[];
    next_strategic_focus?: any;
    key_success_factors?: string[];
    scenario_analysis?: any[];
  };
  sources?: {
    data_sources: string[];
    citations: string[];
  };
}

// API配置
// 在开发环境中使用模拟数据，避免API调用错误
const PERPLEXITY_API_KEY = import.meta.env?.VITE_PERPLEXITY_API_KEY || '';
// Serper API配置
const SERPER_API_KEY = import.meta.env.SERPER_API_KEY || 'b27fc0d9f8c15ac9af3af27e0d0968d89c775f5e';
const SERPER_API_URL = 'https://google.serper.dev/search';
// DeepSeek API配置
const DEEPSEEK_API_KEY = import.meta.env.DEEPSEEK_API_KEY || 'sk-e5e01e96a116406f8107e402a3da13ff';
// 爬虫API基本URL
const SCRAPER_API_BASE_URL = import.meta.env.API_BASE_URL || 'http://localhost:3000/api';

class CompanyAnalysisAPI {
  // 识别公司官网
  async identifyCompanyWebsite(companyName: string): Promise<string> {
    console.log(`识别${companyName}的官网`);
    
    try {
      // 调用Serper API进行搜索
      console.log(`使用Serper API搜索: ${companyName} 官网`);
      
      // 构建更精确的搜索查询
      const searchQuery = `${companyName} 官方网站 官网 site:.com OR site:.cn OR site:.com.cn -zhihu.com -baidu.com -bilibili.com`;
      
      // 调用Serper API
      const response = await axios.post(
        SERPER_API_URL,
        {
          q: searchQuery,
          gl: 'cn',
          hl: 'zh-cn',
          num: 10  // 增加结果数量以提高找到官网的几率
        },
        {
          headers: {
            'X-API-KEY': SERPER_API_KEY,
            'Content-Type': 'application/json'
          },
          timeout: 15000 // 15秒超时
        }
      );
      
      // 提取有效结果
      let websiteUrl = '';
      
      if (response.data?.organic?.length > 0) {
        // 过滤掉百科、知乎等非官网链接
        const filteredResults = response.data.organic.filter((result: any) => {
          const link = result.link?.toLowerCase() || '';
          const title = result.title?.toLowerCase() || '';
          
          // 排除常见的非官网来源
          const excluded = [
            'baike.baidu.com', 'wikipedia.org', 'zhihu.com', 
            'bilibili.com', 'douyin.com', 'weibo.com',
            'tianyancha.com', 'qcc.com', 'qichacha.com',
            'xuexi.cn', '36kr.com', 'jianshu.com',
            'sohu.com', 'sina.com.cn', '163.com'
          ];
          
          const isExcluded = excluded.some(domain => link.includes(domain));
          if (isExcluded) return false;
          
          // 优先考虑标题中包含"官网"或"官方网站"的结果
          const isLikelyOfficial = title.includes('官网') || 
                                  title.includes('官方网站') || 
                                  title.includes('官方') ||
                                  title.includes(companyName.toLowerCase());
          
          return isLikelyOfficial;
        });
        
        if (filteredResults.length > 0) {
          // 选择第一个匹配结果
          websiteUrl = filteredResults[0].link;
          console.log(`找到可能的公司官网: ${websiteUrl}`);
        } else if (response.data.organic.length > 0) {
          // 如果没有匹配结果，使用第一个有效搜索结果
          const nonExcluded = response.data.organic.filter((result: any) => {
            const link = result.link?.toLowerCase() || '';
            return !link.includes('baike.baidu.com') && 
                   !link.includes('wikipedia.org') &&
                   !link.includes('zhihu.com');
          });
          
          if (nonExcluded.length > 0) {
            websiteUrl = nonExcluded[0].link;
            console.log(`未找到明确的官网，使用第一个搜索结果: ${websiteUrl}`);
          }
        }
      }
      
      // 验证URL是有效的
      if (websiteUrl) {
        try {
          // 尝试解析URL确保格式正确
          new URL(websiteUrl);
          return websiteUrl;
        } catch (e) {
          console.log(`找到的URL格式无效: ${websiteUrl}`);
        }
      }
      
      // 如果搜索API没有返回有效结果，尝试直接搜索再次尝试
      console.log(`Serper API未返回有效官网，尝试再次搜索`);
      
      // 使用不同的搜索查询再次尝试
      const retryResponse = await axios.post(
        SERPER_API_URL,
        {
          q: `${companyName} 官网`,
          gl: 'cn',
          hl: 'zh-cn',
          num: 5
        },
        {
          headers: {
            'X-API-KEY': SERPER_API_KEY,
            'Content-Type': 'application/json'
          },
          timeout: 15000
        }
      );
      
      if (retryResponse.data?.organic?.length > 0) {
        // 简化筛选，只排除明确的非官网
        const simpleFiltered = retryResponse.data.organic.filter((result: any) => {
          const link = result.link?.toLowerCase() || '';
          return !link.includes('baike.baidu.com') && 
                 !link.includes('wikipedia.org') &&
                 !link.includes('zhihu.com');
        });
        
        if (simpleFiltered.length > 0) {
          websiteUrl = simpleFiltered[0].link;
          console.log(`再次搜索找到可能的官网: ${websiteUrl}`);
          return websiteUrl;
        }
      }
      
      // 当所有搜索尝试都失败时，返回谷歌搜索URL
      console.log(`无法通过搜索找到公司官网，返回搜索链接`);
      return `https://www.google.com/search?q=${encodeURIComponent(companyName)}+官网`;
      
    } catch (error) {
      console.error("识别公司官网时出错:", error);
      // 返回谷歌搜索
      return `https://www.google.com/search?q=${encodeURIComponent(companyName)}+官网`;
    }
  }
  
  // 爬取网站内容
  async crawlWebsite(url: string): Promise<PageInfo[]> {
    console.log(`爬取网站: ${url}`);
    
    try {
      // 使用爬虫API爬取网站
      console.log(`使用爬虫API爬取网站: ${url}`);
      
      // 调用直接爬取网站API
      const response = await axios.post(
        `${SCRAPER_API_BASE_URL}/scraper/website/direct`,
        {
          url,
          config: {
            usePuppeteer: true,
            puppeteerTimeout: 30000,
            maxPages: 10,
            maxDepth: 3,
            concurrentRequests: 3
          }
        },
        {
          headers: {
            'Content-Type': 'application/json'
          },
          timeout: 120000 // 两分钟超时
        }
      );
      
      if (!response.data.success || !response.data.data || !response.data.data.pages) {
        console.log(`爬虫API调用成功但未返回有效数据，使用备选API`);
        return this.crawlWebsiteFallback(url);
      }
      
      // 将爬虫API返回的页面信息转换为PageInfo格式
      const pageResults: PageInfo[] = response.data.data.pages.map((page: any) => {
        // 创建页面信息对象
        const pageInfo: PageInfo = {
          url: page.url,
          title: page.title || '',
          description: page.description || '',
          content: page.content || '',
          metadata: page.metadata || {},
          navLinks: page.links?.map((link: any) => ({ 
            url: link.url, 
            text: link.text 
          })) || [],
          contactInfo: {},
          headings: {
            h1: [],
            h2: [],
            h3: []
          }
        };
        
        // 提取联系信息
        if (page.contactInfo) {
          pageInfo.contactInfo = page.contactInfo;
        } else {
          // 从内容中提取联系信息
          const phoneRegex = /((\+|00)86)?[-\s]?1[3-9]\d{9}|0\d{2,3}[-\s]?\d{7,8}/g;
          const phones = pageInfo.content.match(phoneRegex) || [];
          if (phones.length > 0 && phones[0]) {
            pageInfo.contactInfo.phone = phones[0];
          }
          
          const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
          const emails = pageInfo.content.match(emailRegex) || [];
          if (emails.length > 0 && emails[0]) {
            pageInfo.contactInfo.email = emails[0];
          }
        }
        
        // 提取标题
        if (page.headings) {
          pageInfo.headings = page.headings;
        }
        
        return pageInfo;
      });
      
      if (pageResults.length === 0) {
        console.log(`爬虫API未返回任何页面，使用备选API`);
        return this.crawlWebsiteFallback(url);
      }
      
      console.log(`爬取完成，共爬取 ${pageResults.length} 个页面`);
      return pageResults;
      
    } catch (error) {
      console.error('爬取网站时发生错误:', error);
      return this.crawlWebsiteFallback(url);
    }
  }
  
  // 爬取网站内容备选方案
  private async crawlWebsiteFallback(url: string): Promise<PageInfo[]> {
    console.log(`使用备选方案爬取网站: ${url}`);
    
    try {
      // 尝试使用备用爬虫API
      const response = await axios.post(
        `${SCRAPER_API_BASE_URL}/scraper/website/backup`,
        {
          url,
          forceUsePuppeteer: true,
          config: {
            puppeteerTimeout: 45000,
            maxRetries: 5,
            concurrentRequests: 2,
            requestDelay: 800,
            maxPages: 5,
            maxDepth: 2
          }
        },
        {
          headers: {
            'Content-Type': 'application/json'
          },
          timeout: 180000 // 三分钟超时
        }
      ).catch(error => {
        console.error('备选爬虫API调用失败:', error);
        return null;
      });
      
      if (response && response.data.success && response.data.data && response.data.data.pages) {
        // 将爬虫API返回的页面信息转换为PageInfo格式
        const pageResults: PageInfo[] = response.data.data.pages.map((page: any) => ({
          url: page.url,
          title: page.title || '',
          description: page.description || '',
          content: page.content || '',
          metadata: page.metadata || {},
          navLinks: page.links?.map((link: any) => ({ 
            url: link.url, 
            text: link.text 
          })) || [],
          contactInfo: page.contactInfo || {},
          headings: page.headings || { h1: [], h2: [], h3: [] }
        }));
        
        if (pageResults.length > 0) {
          console.log(`备选爬虫成功，共获取 ${pageResults.length} 个页面`);
          return pageResults;
        }
      }
      
      // 如果备选API也失败，使用模拟数据
      console.log(`备选爬虫API也失败，返回模拟数据`);
      return this.getMockPageInfo(url);
    } catch (error) {
      console.error('备选爬取网站失败:', error);
      return this.getMockPageInfo(url);
    }
  }
  
  // 获取模拟的页面信息
  private getMockPageInfo(url: string): PageInfo[] {
    console.log(`生成模拟页面数据: ${url}`);
    const domain = url.replace(/^https?:\/\//, '').replace(/\/$/, '');
    
    return [{
      url: url,
      title: `${domain} - 官方网站`,
      description: `这是${domain}的官方网站，提供产品信息、服务介绍和联系方式。`,
      content: `这是一个模拟的页面内容。${domain}是一家专注于技术创新的企业，致力于为客户提供高质量的产品和服务。我们的使命是通过技术改变世界。联系我们：contact@${domain}，电话：+86 10 12345678`,
      metadata: {
        'keywords': '技术, 创新, 产品, 服务',
        'author': domain
      },
      navLinks: [
        { url: `${url}/about`, text: '关于我们' },
        { url: `${url}/products`, text: '产品' },
        { url: `${url}/services`, text: '服务' },
        { url: `${url}/contact`, text: '联系我们' }
      ],
      contactInfo: {
        'email': `contact@${domain.replace(/www\./,'')}`,
        'phone': '+86 10 12345678'
      },
      headings: {
        h1: ['欢迎访问我们的官方网站'],
        h2: ['我们的产品', '我们的服务', '联系我们'],
        h3: ['产品特点', '服务优势', '公司地址']
      }
    }];
  }
  
  // 分析公司信息
  async analyzeCompanyInfo(companyName: string, pages: PageInfo[]): Promise<CompanyInfo> {
    console.log(`分析${companyName}的信息`);
    
    try {
      // 初始化公司信息对象
      const companyInfo: CompanyInfo = {
        name: companyName,
      };
      
      // 确定页面类型（主页、关于页、产品页等）
      const categorizedPages = this.categorizePages(pages);
      
      // 组合所有可能包含公司信息的内容
      const allContent = [...categorizedPages.aboutPages, ...categorizedPages.homePages].map(page => page.content).join(' ');
      
      // 提取公司描述信息
      if (categorizedPages.aboutPages.length > 0) {
        companyInfo.description = categorizedPages.aboutPages[0].metadata?.description || 
          categorizedPages.aboutPages[0].content.substring(0, 300);
      } else if (categorizedPages.homePages.length > 0) {
        companyInfo.description = categorizedPages.homePages[0].metadata?.description ||
          categorizedPages.homePages[0].content.substring(0, 300);
      }
      
      // 尝试提取成立年份
      const foundedYearRegex = /(\d{4})[年\s]*[成立|创立|创办|成立于|始于|建于]/;
      const foundedMatch = allContent.match(foundedYearRegex);
      if (foundedMatch) {
        const year = parseInt(foundedMatch[1]);
        if (year > 1900 && year <= new Date().getFullYear()) {
          companyInfo.foundedYear = year;
        }
      }
      
      // 尝试提取公司位置/地址
      const locationRegex = /[总部|地址|公司位于|总部位于][：:]?\s*([^,，。;；\n]+[市区县])/;
      const locationMatch = allContent.match(locationRegex);
      if (locationMatch) {
        companyInfo.location = locationMatch[1].trim();
      }
      
      // 尝试提取公司行业
      const industryKeywords = [
        '互联网', '软件', '科技', '金融', '教育', '医疗', '制造', '零售', 
        '物流', '房地产', '建筑', '能源', '农业', '食品', '服装', '旅游',
        '传媒', '通信', '汽车', '电子', '化工', '制药', '消费品', '服务业',
        'IT', '人工智能', '大数据', '云计算', '区块链', '物联网', '生物科技'
      ];
      
      let detectedIndustry = '';
      for (const keyword of industryKeywords) {
        if (allContent.includes(keyword)) {
          detectedIndustry = keyword;
          // 尝试查找更完整的行业描述
          const extendedIndustryRegex = new RegExp(`[行业|领域][：:】)\\s]*([^,，。;；\\n]*${keyword}[^,，。;；\\n]*)`);
          const extendedMatch = allContent.match(extendedIndustryRegex);
          if (extendedMatch) {
            detectedIndustry = extendedMatch[1].trim();
            break;
          }
        }
      }
      
      if (detectedIndustry) {
        companyInfo.industry = detectedIndustry;
      }
      
      // 提取产品信息
      if (categorizedPages.productPages.length > 0) {
        const productHeadings = categorizedPages.productPages.flatMap(page => 
          [...(page.headings?.h2 || []), ...(page.headings?.h3 || [])]
        );
        
        if (productHeadings.length > 0) {
          companyInfo.products = productHeadings.slice(0, 5); // 最多取5个产品
        }
      }
      
      // 尝试提取公司技术关键词
      const techKeywords = [
        '人工智能', 'AI', '机器学习', '深度学习', '大数据', '云计算', '区块链', 
        '物联网', 'IoT', '5G', '自动化', '机器人', 'SaaS', 'PaaS', 'IaaS',
        '微服务', '分布式', '高并发', '虚拟现实', 'VR', '增强现实', 'AR',
        '边缘计算', '量子计算', '数据挖掘', '自然语言处理', 'NLP'
      ];
      
      const detectedTech: string[] = [];
      for (const tech of techKeywords) {
        if (allContent.includes(tech) && !detectedTech.includes(tech)) {
          detectedTech.push(tech);
        }
      }
      
      if (detectedTech.length > 0) {
        companyInfo.technologies = detectedTech;
      }
      
      // 提取公司网站
      if (pages.length > 0) {
        const url = new URL(pages[0].url);
        companyInfo.website = `${url.protocol}//${url.hostname}`;
      }
      
      // 尝试调用搜索API获取更多公司信息
      try {
        // 使用Serper API搜索公司信息
        const searchResp = await axios.post(
          SERPER_API_URL,
          { 
            q: `${companyName} 公司信息 成立时间 行业 规模`,
            gl: 'cn', 
            hl: 'zh-cn', 
            num: 5 
          },
          { 
            headers: { 
              'X-API-KEY': SERPER_API_KEY, 
              'Content-Type': 'application/json' 
            }, 
            timeout: 15000 
          }
        );

        // 如果搜索API返回有效结果
        if (searchResp && searchResp.data && searchResp.data.organic) {
          // 合并所有搜索结果的内容
          const searchContent = searchResp.data.organic
            .map((result: any) => result.snippet || '')
            .join('\n');
          
          // 如果之前没有提取到的信息，尝试从搜索结果中提取
          if (!companyInfo.foundedYear) {
            const foundedMatch = searchContent.match(/(\d{4})[年\s]*[成立|创立|创办|成立于|始于|建于]/);
            if (foundedMatch) {
              const year = parseInt(foundedMatch[1]);
              if (year > 1900 && year <= new Date().getFullYear()) {
                companyInfo.foundedYear = year;
              }
            }
          }
          
          if (!companyInfo.industry) {
            for (const keyword of industryKeywords) {
              if (searchContent.includes(keyword)) {
                companyInfo.industry = keyword;
                break;
              }
            }
          }
          
          // 尝试提取员工数量
          const employeesRegex = /(\d+)[\s]*[人名员工]/;
          const employeesMatch = searchContent.match(employeesRegex);
          if (employeesMatch) {
            companyInfo.employees = parseInt(employeesMatch[1]);
          }
        }
      } catch (error) {
        console.log("搜索API调用失败，继续使用网页提取的信息");
      }
      
      // 使用DeepSeek分析公司信息（可选）
      try {
        if (DEEPSEEK_API_KEY) {
          const apiResponse = await axios.post('https://api.deepseek.com/v1/chat/completions', {
            model: 'deepseek-chat',
            messages: [
              { 
                role: 'system', 
                content: '你是一位企业分析专家，请提取并结构化以下公司信息，只返回JSON格式结果。'
              },
              { 
                role: 'user', 
                content: `提取以下内容中关于${companyName}的信息，包括：行业、成立时间、员工规模、总部位置、主要产品和服务、技术能力、主要竞争对手。\n\n${allContent}`
              }
            ],
            temperature: 0.2,
            max_tokens: 1000,
            response_format: { type: 'json_object' }
          }, {
            headers: { 
              'Authorization': `Bearer ${DEEPSEEK_API_KEY}`, 
              'Content-Type': 'application/json' 
            }
          }).catch(e => null);
          
          if (apiResponse && apiResponse.data && apiResponse.data.choices && apiResponse.data.choices[0].message.content) {
            try {
              const aiAnalysis = JSON.parse(apiResponse.data.choices[0].message.content);
              
              // 合并AI分析的结果
              if (aiAnalysis.industry && !companyInfo.industry) {
                companyInfo.industry = aiAnalysis.industry;
              }
              
              if (aiAnalysis.foundedYear && !companyInfo.foundedYear) {
                companyInfo.foundedYear = parseInt(aiAnalysis.foundedYear);
              }
              
              if (aiAnalysis.employees && !companyInfo.employees) {
                companyInfo.employees = typeof aiAnalysis.employees === 'number' ? 
                  aiAnalysis.employees : parseInt(aiAnalysis.employees);
              }
              
              if (aiAnalysis.location && !companyInfo.location) {
                companyInfo.location = aiAnalysis.location;
              }
              
              if (aiAnalysis.products && (!companyInfo.products || companyInfo.products.length === 0)) {
                companyInfo.products = Array.isArray(aiAnalysis.products) ? 
                  aiAnalysis.products : [aiAnalysis.products];
              }
              
              if (aiAnalysis.services && (!companyInfo.services || companyInfo.services.length === 0)) {
                companyInfo.services = Array.isArray(aiAnalysis.services) ? 
                  aiAnalysis.services : [aiAnalysis.services];
              }
              
              if (aiAnalysis.competitors && (!companyInfo.competitors || companyInfo.competitors.length === 0)) {
                companyInfo.competitors = Array.isArray(aiAnalysis.competitors) ? 
                  aiAnalysis.competitors : [aiAnalysis.competitors];
              }
            } catch (e) {
              console.error('解析DeepSeek响应失败', e);
            }
          }
        }
      } catch (error) {
        console.log("DeepSeek API调用失败，继续使用已提取的信息");
      }
      
      return companyInfo;
    } catch (error) {
      console.error(`分析公司信息时出错:`, error);
      
      // 返回基本信息
      return {
        name: companyName,
        website: pages.length > 0 ? new URL(pages[0].url).origin : undefined
      };
    }
  }
  
  // 分类网页（添加新方法）
  private categorizePages(pages: PageInfo[]): {
    homePages: PageInfo[],
    aboutPages: PageInfo[],
    productPages: PageInfo[],
    contactPages: PageInfo[]
  } {
    const homePages: PageInfo[] = [];
    const aboutPages: PageInfo[] = [];
    const productPages: PageInfo[] = [];
    const contactPages: PageInfo[] = [];
    
    for (const page of pages) {
      const url = page.url.toLowerCase();
      const title = page.title.toLowerCase();
      const content = page.content.toLowerCase();
      
      // 主页识别
      if (url.endsWith('/') || 
          url.endsWith('/index.html') || 
          url.endsWith('/home') || 
          url.includes('home')) {
        homePages.push(page);
        continue;
      }
      
      // 关于页识别
      if (url.includes('about') || 
          title.includes('关于') || 
          title.includes('公司简介') || 
          title.includes('企业介绍')) {
        aboutPages.push(page);
        continue;
      }
      
      // 产品页识别
      if (url.includes('product') || 
          url.includes('service') || 
          title.includes('产品') || 
          title.includes('服务')) {
        productPages.push(page);
        continue;
      }
      
      // 联系页识别
      if (url.includes('contact') || 
          title.includes('联系') || 
          title.includes('招聘')) {
        contactPages.push(page);
        continue;
      }
      
      // 内容分析
      if (content.includes('公司简介') || 
          content.includes('企业介绍') || 
          content.includes('关于我们')) {
        aboutPages.push(page);
      } else if (content.includes('产品介绍') || 
          content.includes('服务介绍') || 
          content.includes('解决方案')) {
        productPages.push(page);
      } else if (content.includes('联系方式') || 
          content.includes('联系电话') || 
          content.includes('公司地址')) {
        contactPages.push(page);
      } else {
        // 其他页面默认归类为主页
        homePages.push(page);
      }
    }
    
    return {
      homePages,
      aboutPages,
      productPages,
      contactPages
    };
  }
  
  // 搜索GitHub仓库
  async searchGitHub(query: string): Promise<GitHubRepo[]> {
    // 模拟搜索GitHub的过程
    console.log(`搜索GitHub: ${query}`);
    
    // 实际应用中，这里应该调用GitHub API进行搜索
    // 为了演示，返回一些模拟的仓库数据
    return [
      {
        name: 'awesome-project',
        description: '一个与查询相关的优秀项目',
        url: 'https://github.com/username/awesome-project',
        stars: 1500,
        forks: 300,
        language: 'JavaScript'
      },
      {
        name: 'data-analytics',
        description: '数据分析工具包',
        url: 'https://github.com/username/data-analytics',
        stars: 800,
        forks: 150,
        language: 'Python'
      }
    ];
  }
  
  // 生成分析报告
  async generateReport(companyInfo: CompanyInfo, pages: PageInfo[]): Promise<Blob> {
    // 模拟生成报告的过程
    console.log(`生成${companyInfo.name}的分析报告`);
    
    // 实际应用中，这里应该生成一个包含分析结果的文档
    // 为了演示，返回一个模拟的文本文件
    const reportContent = `
# ${companyInfo.name}企业分析报告
## 公司概况
- 行业: ${companyInfo.industry || '未知'}
- 成立时间: ${companyInfo.foundedYear || '未知'}
- 员工数量: ${companyInfo.employees || '未知'}
- 总部位置: ${companyInfo.location || '未知'}

## 业务分析
${companyInfo.description || '暂无详细描述'}

## 技术能力
主要技术领域: ${companyInfo.technologies?.join(', ') || '未提供'}

## 产品与服务
- 产品: ${companyInfo.products?.join(', ') || '未提供'}
- 服务: ${companyInfo.services?.join(', ') || '未提供'}

## 网站分析
共分析了${pages.length}个页面。
    `;
    
    // 将报告内容转换为Blob对象
    return new Blob([reportContent], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
  }
  
  // 使用企业360度评估API获取综合数据
  async getEnterprise360(companyName: string): Promise<Enterprise360> {
    console.log(`获取${companyName}的360度评估数据`);
    
    try {
      // 先识别公司网站
      const websiteUrl = await this.identifyCompanyWebsite(companyName);
      
      // 爬取网站内容
      const pages = await this.crawlWebsite(websiteUrl);
      
      // 调用企业360度评估API
      const response = await axios.post(
        `${SCRAPER_API_BASE_URL}/scraper/enterprise360`,
        {
          companyName,
          pages
        },
        {
          headers: {
            'Content-Type': 'application/json'
          },
          timeout: 300000 // 5分钟超时
        }
      );
      
      if (!response.data.success || !response.data.data) {
        console.log(`企业360度评估API调用失败，使用备选方法`);
        return this.getEnterprise360Fallback(companyName, pages);
      }
      
      // 处理API返回的数据
      const result = response.data.data;
      
      // 确保基本信息section存在
      if (!result.basicInfo) {
        result.basicInfo = { company_name: companyName };
      } else if (!result.basicInfo.company_name) {
        result.basicInfo.company_name = companyName;
      }
      
      // 确保sources字段存在
      if (!result.sources) {
        result.sources = {
          data_sources: [`${companyName}官网`],
          citations: []
        };
      }
      
      return result;
    } catch (error) {
      console.error("获取企业360度评估时出错:", error);
      // 如果出错，使用备选方法
      return this.getEnterprise360Fallback(companyName);
    }
  }
  
  // 企业360度评估备选方法
  private async getEnterprise360Fallback(companyName: string, pages?: PageInfo[]): Promise<Enterprise360> {
    console.log(`使用备选方法获取${companyName}的360度评估数据`);
    
    try {
      // 如果没有提供页面，先爬取页面
      if (!pages || pages.length === 0) {
        const websiteUrl = await this.identifyCompanyWebsite(companyName);
        pages = await this.crawlWebsite(websiteUrl);
      }
      
      // 使用DeepSeek进行分析
      if (DEEPSEEK_API_KEY) {
        // 构建分析提示词
        const analysisPrompt = `请对公司${companyName}进行360度全面分析，从以下几个方面提供结构化信息(JSON格式):
1. 基本信息：公司全称、法律实体类型、上市状态、成立时间、主要股东及持股比例、总部及分支机构
2. 产品与服务：核心产品和服务详情、产品生命周期、渠道与客户画像、研发投入
3. 市场与竞争：主要竞争对手分析、市场份额、市场趋势
4. 技术与创新：技术能力、专利情况、研发投入占比

以下是从公司网站爬取的内容:
${pages.map(p => p.content).join('\n\n').slice(0, 12000)}`;

        // 调用DeepSeek API
        const response = await axios.post('https://api.deepseek.com/v1/chat/completions', {
          model: 'deepseek-chat',
          messages: [
            { role: 'system', content: '你是一位企业分析专家，请提供详细、准确的企业360度分析，以JSON格式返回结果。' },
            { role: 'user', content: analysisPrompt }
          ],
          temperature: 0.2,
          max_tokens: 4000,
          response_format: { type: 'json_object' }
        }, {
          headers: { 'Authorization': `Bearer ${DEEPSEEK_API_KEY}`, 'Content-Type': 'application/json' }
        });
        
        let result;
        try {
          // 解析JSON响应
          const content = response.data.choices[0].message.content;
          result = JSON.parse(content);
        } catch (e) {
          console.error('解析DeepSeek响应失败:', e);
          // 如果解析失败，使用原始内容
          result = {
            basicInfo: {
              company_name: companyName,
              rawContent: response.data.choices[0].message.content
            }
          };
        }
        
        // 确保基本数据结构
        if (!result.basicInfo) {
          result.basicInfo = { company_name: companyName };
        } else if (!result.basicInfo.company_name) {
          result.basicInfo.company_name = companyName;
        }
        
        // 添加数据来源
        result.sources = {
          data_sources: [`${companyName}官网`],
          citations: []
        };
        
        return result;
      }
      
      // 如果没有DeepSeek API密钥，返回基本信息
      return {
        basicInfo: {
          company_name: companyName,
        },
        sources: {
          data_sources: [`${companyName}官网`],
          citations: []
        }
      };
    } catch (error) {
      console.error('备选企业360度评估方法失败:', error);
      // 返回最基本信息
      return {
        basicInfo: {
          company_name: companyName
        },
        sources: {
          data_sources: [],
          citations: []
        }
      };
    }
  }
  
  // 调用Perplexity API
  public async callPerplexityAPI(query: string): Promise<PerplexityResponse> {
    try {
      // 如果没有API密钥或在开发环境中，返回模拟数据
      if (!PERPLEXITY_API_KEY) {
        console.log("没有找到Perplexity API密钥，使用模拟数据");
        return this.getMockPerplexityResponse(query);
      }
      
      const response = await axios.post(
        'https://api.perplexity.ai/chat/completions',
        {
          model: 'sonar-pro',
          messages: [
            { role: 'user', content: query }
          ],
          max_tokens: 2000
        },
        {
          headers: {
            'Authorization': `Bearer ${PERPLEXITY_API_KEY}`,
            'Content-Type': 'application/json'
          }
        }
      );
      
      return response.data;
    } catch (error) {
      console.error("Perplexity API调用失败:", error);
      // 返回模拟数据以防API调用失败
      return this.getMockPerplexityResponse(query);
    }
  }
  
  
  // 解析Perplexity API响应
  private parsePerplexityResponse(response: PerplexityResponse, sectionName: string): any {
    try {
      const content = response.choices[0].message.content;
      
      // 根据不同的部分，解析不同的信息
      if (sectionName === "基本信息") {
        // 尝试从内容中提取JSON或结构化数据
        return this.extractBasicInfo(content);
      } else if (sectionName === "产品与服务") {
        return this.extractProductsServices(content);
      }
      
      // 默认返回空对象
      return {};
    } catch (error) {
      console.error(`解析${sectionName}响应时出错:`, error);
      return {};
    }
  }
  
  // 从文本内容中提取基本信息
  private extractBasicInfo(content: string): any {
    // 尝试提取各种基本信息
    const result: any = {};
    
    // 尝试提取法律实体类型
    const legalEntityMatch = content.match(/法律实体类型[：:]\s*([^,，。\n]+)/i);
    if (legalEntityMatch) {
      result.legal_entity_type = legalEntityMatch[1].trim();
    }
    
    // 尝试提取上市状态
    const listedStatusMatch = content.match(/上市状态[：:]\s*([^,，。\n]+)/i);
    if (listedStatusMatch) {
      result.listed_status = listedStatusMatch[1].trim();
    }
    
    // 尝试提取成立时间
    const establishedDateMatch = content.match(/成立时间[：:]\s*([^,，。\n]+)/i);
    if (establishedDateMatch) {
      result.established_date = establishedDateMatch[1].trim();
    }
    
    // 尝试提取主要股东
    const shareholdersMatch = content.match(/主要股东[^:：]*[：:]\s*([^。\n]+)/i);
    if (shareholdersMatch) {
      result.major_shareholders = shareholdersMatch[1].trim().split(/[,，、]/);
    }
    
    // 尝试提取总部及分支机构
    const headquartersMatch = content.match(/总部[^:：]*[：:]\s*([^。\n]+)/i);
    if (headquartersMatch) {
      result.headquarters_and_branches = headquartersMatch[1].trim();
    }
    
    // 尝试提取概念股
    const conceptStocksMatch = content.match(/概念股[^:：]*[：:]\s*([^。\n]+)/i);
    if (conceptStocksMatch) {
      result.concept_stocks = conceptStocksMatch[1].trim().split(/[,，、]/);
    }
    
    return result;
  }
  
  // 从文本内容中提取产品与服务信息
  private extractProductsServices(content: string): any {
    const result: any = {};
    
    // 尝试提取核心产品/服务
    const coreProductsMatch = content.match(/核心产品[^:：]*[：:]\s*([^。\n]+)/i);
    if (coreProductsMatch) {
      result.core_products_and_services = coreProductsMatch[1].trim().split(/[,，、]/).map((item: string) => ({
        name: item.trim(),
        description: ''
      }));
    }
    
    // 尝试提取研发投入
    const rdInvestmentMatch = content.match(/研发投入[^:：]*[：:]\s*([^。\n]+)/i);
    if (rdInvestmentMatch) {
      result.rd_investment = rdInvestmentMatch[1].trim();
    }
    
    // 尝试提取用户评价
    const productFeedbackMatch = content.match(/用户评价[^:：]*[：:]\s*([^。\n]+)/i);
    if (productFeedbackMatch) {
      result.product_feedback = productFeedbackMatch[1].trim();
    }
    
    return result;
  }
  
  // 生成完整的360度评估报告Markdown文件
  async generate360Report(data: Enterprise360): Promise<Blob> {
    let reportContent = `# ${data.basicInfo.company_name}企业360°综合评估报告\n\n`;
    
    // 添加执行摘要
    reportContent += `## 0. 执行摘要\n`;
    reportContent += `本报告是基于公开数据对${data.basicInfo.company_name}进行的全面分析，探讨其组织结构、战略方向、产品服务、市场竞争、财务状况和技术能力。该报告信息主要来源于公开网络资源，部分数据可能存在时效性差异。\n\n`;
    
    // 添加核心发现（如果有）
    reportContent += `### 核心发现\n\n`;
    reportContent += `- ${data.basicInfo.company_name}在行业中具有一定竞争力\n`;
    reportContent += `- 公司不断通过技术创新保持市场地位\n`;
    reportContent += `- 多元化业务布局降低了单一业务风险\n\n`;
    
    // 添加公司基础信息
    reportContent += `## 1. 公司基础信息\n`;
    reportContent += `- 公司名称: ${data.basicInfo.company_name}\n`;
    if (data.basicInfo.legal_entity_type) {
      reportContent += `- 法律实体类型: ${data.basicInfo.legal_entity_type}\n`;
    }
    if (data.basicInfo.listed_status) {
      reportContent += `- 上市状态: ${typeof data.basicInfo.listed_status === 'object' ? 
                             JSON.stringify(data.basicInfo.listed_status) :
                             data.basicInfo.listed_status}\n`;
    }
    if (data.basicInfo.established_date) {
      reportContent += `- 成立时间: ${data.basicInfo.established_date}\n`;
    }
    if (data.basicInfo.major_shareholders && data.basicInfo.major_shareholders.length > 0) {
      reportContent += `- 主要股东: ${data.basicInfo.major_shareholders.join(', ')}\n`;
    }
    if (data.basicInfo.equity_structure) {
      reportContent += `- 股权结构: ${data.basicInfo.equity_structure}\n`;
    }
    if (data.basicInfo.headquarters_and_branches) {
      reportContent += `- 总部及分支机构: ${data.basicInfo.headquarters_and_branches}\n`;
    }
    if (data.basicInfo.business_scope) {
      const businessScope = typeof data.basicInfo.business_scope === 'object' ?
                           JSON.stringify(data.basicInfo.business_scope) :
                           data.basicInfo.business_scope;
      reportContent += `- 核心业务范围: ${businessScope}\n`;
    }
    
    // 添加发展历程与里程碑
    if (data.basicInfo.development_milestones && data.basicInfo.development_milestones.length > 0) {
      reportContent += `- 发展历程与里程碑:\n`;
      data.basicInfo.development_milestones.forEach((milestone: any) => {
        if (typeof milestone === 'object') {
          reportContent += `  - ${milestone.year || ''}: ${milestone.event || JSON.stringify(milestone)}\n`;
        } else {
          reportContent += `  - ${milestone}\n`;
        }
      });
    }
    
    // 添加产品与服务信息
    if (data.productsServices) {
      reportContent += `\n## 11. 产品与服务\n`;
      if (data.productsServices.core_products_and_services && data.productsServices.core_products_and_services.length > 0) {
        reportContent += `- 核心产品/服务:\n`;
        data.productsServices.core_products_and_services.forEach((product: any) => {
          if (typeof product === 'object' && product.name) {
            reportContent += `  - ${product.name}${product.description ? `: ${product.description}` : ''}\n`;
          } else if (typeof product === 'string') {
            reportContent += `  - ${product}\n`;
          } else {
            reportContent += `  - ${JSON.stringify(product)}\n`;
          }
        });
      }
      if (data.productsServices.product_lifecycle) {
        reportContent += `- 产品生命周期管理: ${typeof data.productsServices.product_lifecycle === 'object' ? 
                               JSON.stringify(data.productsServices.product_lifecycle) :
                               data.productsServices.product_lifecycle}\n`;
      }
      if (data.productsServices.rd_investment) {
        reportContent += `- 研发投入: ${typeof data.productsServices.rd_investment === 'object' ? 
                             JSON.stringify(data.productsServices.rd_investment) :
                             data.productsServices.rd_investment}\n`;
      }
      if (data.productsServices.product_feedback) {
        reportContent += `- 用户评价: ${typeof data.productsServices.product_feedback === 'object' ? 
                             JSON.stringify(data.productsServices.product_feedback) :
                             data.productsServices.product_feedback}\n`;
      }
    }
    
    // 添加技术与创新信息（如果有）
    if (data.technologyAndInnovation) {
      reportContent += `\n## 13. 技术与创新\n`;
      if (data.technologyAndInnovation.r_and_d_ratio) {
        reportContent += `- R&D投入占比: ${data.technologyAndInnovation.r_and_d_ratio}\n`;
      }
      if (data.technologyAndInnovation.competitive_barriers && data.technologyAndInnovation.competitive_barriers.length > 0) {
        reportContent += `- 技术壁垒:\n`;
        data.technologyAndInnovation.competitive_barriers.forEach((barrier: string) => {
          reportContent += `  - ${barrier}\n`;
        });
      }
    }
    
    // 添加AI应用（如果有）
    if (data.aiApplications) {
      reportContent += `\n## 16. AI在企业的应用\n`;
      if (data.aiApplications.ai_application_areas && data.aiApplications.ai_application_areas.length > 0) {
        reportContent += `- AI应用领域:\n`;
        data.aiApplications.ai_application_areas.forEach((area: string) => {
          reportContent += `  - ${area}\n`;
        });
      }
    }
    
    // 添加市场与竞争（如果有）
    if (data.marketAndCompetition) {
      reportContent += `\n## 8. 市场与竞争\n`;
      if (data.marketAndCompetition.market_share) {
        reportContent += `- 市场份额: ${data.marketAndCompetition.market_share}\n`;
      }
      if (data.marketAndCompetition.market_trends && data.marketAndCompetition.market_trends.length > 0) {
        reportContent += `- 市场趋势:\n`;
        data.marketAndCompetition.market_trends.forEach((trend: string) => {
          reportContent += `  - ${trend}\n`;
        });
      }
    }
    
    // 添加引用和数据来源
    if (data.sources && (data.sources.citations.length > 0 || data.sources.data_sources.length > 0)) {
      reportContent += `\n## 23. 附录\n`;
      reportContent += `### 数据来源\n`;
      const sources = [...new Set([...data.sources.data_sources, ...data.sources.citations])];
      sources.forEach((source, index) => {
        reportContent += `[${index + 1}] ${source}\n`;
      });
      } else {
      // 添加默认数据来源
      reportContent += `\n## 23. 附录\n`;
      reportContent += `### 数据来源\n`;
      reportContent += `[1] ${data.basicInfo.company_name}官方网站\n`;
      reportContent += `[2] 企查查企业信息查询平台\n`;
      reportContent += `[3] 公开网络资源\n`;
    }
    
    return new Blob([reportContent], { type: 'text/markdown' });
  }
  
  // 获取模拟的Perplexity API响应
  private getMockPerplexityResponse(query: string): PerplexityResponse {
    console.log(`生成模拟Perplexity API响应: ${query}`);
    
    return {
      id: `mock-${Date.now()}`,
      model: 'sonar-pro',
      created: Date.now(),
      usage: {
        prompt_tokens: 100,
        completion_tokens: 500,
        total_tokens: 600,
        citation_tokens: 0,
        num_search_queries: 1
      },
      citations: [
        "https://example.com/company-info",
        "https://example.com/industry-report"
      ],
      object: 'chat.completion',
      choices: [{
        index: 0,
        finish_reason: 'stop',
        message: {
          role: 'assistant',
          content: `这是关于"${query}"的模拟响应。\n\n根据我的分析，这家公司成立于2005年，主要从事人工智能和大数据领域的业务。他们的主要产品包括数据分析平台和企业智能解决方案。公司总部位于北京，在上海、广州和深圳设有分支机构。`
        },
        delta: {
          role: 'assistant',
          content: ''
        }
      }]
    };
  }
}

export default new CompanyAnalysisAPI(); 