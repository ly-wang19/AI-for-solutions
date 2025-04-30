import axios from 'axios';
import * as cheerio from 'cheerio';
import { URL } from 'url';
import * as path from 'path';
import * as puppeteer from 'puppeteer';
import { CheerioAPI } from 'cheerio';

// 页面信息类型
export interface PageInfo {
  url: string;
  title: string;
  content: string;
  type: 'about' | 'product' | 'contact' | 'home' | 'other' | 'team' | 'career' | 'news' | 'technology' | 'investor';
  metadata: {
    description?: string;
    keywords?: string[];
    images?: string[];
    lastUpdated?: string;
    author?: string;
    language?: string;
  };
  headings: {
    h1: string[];
    h2: string[];
    h3: string[];
  };
  links: string[];
  downloadUrls: string[];
}

// 爬虫配置类型
export interface CrawlerConfig {
  maxPages?: number; // 最大爬取页面数
  maxDepth?: number; // 最大爬取深度
  timeout?: number; // 请求超时时间
  includePatterns?: string[]; // 包含链接模式
  excludePatterns?: string[]; // 排除链接模式
  respectRobotsTxt?: boolean; // 是否遵守robots.txt
  downloadResources?: boolean; // 是否下载资源
  concurrentRequests?: number; // 并发请求数
  requestDelay?: number; // 请求延迟时间
  useGoogleCache?: boolean; // 是否使用Google缓存
  maxRetries?: number; // 最大重试次数
  usePuppeteer?: boolean; // 是否使用Puppeteer
  puppeteerTimeout?: number; // Puppeteer等待时间
  puppeteerWaitForSelector?: string; // 等待选择器出现
  skipDuplicateSpaRoutes?: boolean; // 是否跳过重复的SPA路由
  ensureCrawlAllSpaRoutes?: boolean; // 确保爬取所有SPA路由
}

// 默认爬虫配置
const DEFAULT_CONFIG: CrawlerConfig = {
  maxPages: 200,
  maxDepth: 5,
  timeout: 30000,
  includePatterns: [],
  excludePatterns: [
    '.(jpg|jpeg|png|gif|bmp|svg|webp|mp4|webm|mp3|pdf|doc|docx|xls|xlsx|ppt|pptx|zip|rar)$',
    '/login',
    '/register',
    '/logout',
    '/cart',
    '/checkout',
    '/account',
    '/feed',
    '/rss',
    '/sitemap',
    '/404',
    '/500'
  ],
  respectRobotsTxt: true,
  downloadResources: false,
  concurrentRequests: 8,
  requestDelay: 200,
  usePuppeteer: true, // 默认启用Puppeteer
  puppeteerTimeout: 30000, // 增加默认等待时间到30秒
  puppeteerWaitForSelector: 'body', // 默认等待body元素加载完成
  skipDuplicateSpaRoutes: false
};

export class WebsiteCrawlerService {
  // 爬虫配置
  private config: CrawlerConfig;
  
  // 已访问的URL集合
  private visitedUrls: Set<string> = new Set();
  
  // 爬取的页面信息
  private pages: PageInfo[] = [];
  
  // 基础URL (用于将相对路径转为绝对路径)
  private baseUrl: string = '';
  
  // 公司域名 (用于限制爬虫范围)
  private companyDomain: string = '';
  
  // 爬取深度跟踪
  private depthMap: Map<string, number> = new Map();
  
  // 重要关键词(用于识别页面类型)
  private keywordMap: {[key: string]: string[]} = {
    about: ['关于', '公司', '简介', '介绍', '历史', '发展', 'about', 'company', 'profile', 'history'],
    product: ['产品', '服务', '解决方案', '方案', 'product', 'service', 'solution'],
    contact: ['联系', '咨询', '地址', '电话', 'contact', 'inquiry', 'address', 'phone'],
    team: ['团队', '管理层', '领导', '专家', '成员', 'team', 'management', 'leader', 'expert'],
    career: ['招聘', '加入', '职位', '人才', 'career', 'job', 'position', 'talent', 'join', 'recruit'],
    news: ['新闻', '动态', '资讯', '公告', 'news', 'update', 'announcement', 'press'],
    technology: ['技术', '研发', '创新', '专利', 'technology', 'innovation', 'patent', 'research', 'development'],
    investor: ['投资者', '股东', '财报', '年报', '投资', 'investor', 'shareholder', 'financial', 'report', 'annual']
  };
  
  // Robots.txt解析后的规则
  private robotsRules: { disallow: string[], allow: string[] } = { disallow: [], allow: [] };

  // Puppeteer浏览器实例
  private browser: puppeteer.Browser | null = null;
  
  // 已爬取的SPA路由
  private crawledSpaRoutes: Set<string> = new Set();
  
  constructor(config?: Partial<CrawlerConfig>) {
    this.config = { ...DEFAULT_CONFIG, ...config };
  }
  
  /**
   * 启动爬虫程序
   * @param startUrl 起始URL (公司官网)
   * @param companyName 公司名称
   * @param config 爬虫配置(可选)
   * @returns 爬取的页面信息
   */
  public async crawl(
    startUrl: string, 
    companyName: string,
    config?: Partial<CrawlerConfig>
  ): Promise<PageInfo[]> {
    // 重置状态
    this.visitedUrls = new Set();
    this.pages = [];
    this.depthMap = new Map();
    this.crawledSpaRoutes = new Set(); // 清空已爬取的SPA路由
    
    // 在crawl开始前，对初始URL进行规范化，避免重复
    startUrl = this.normalizeUrl(startUrl);
    
    // 解析域名
    try {
      const parsedUrl = new URL(startUrl);
      this.companyDomain = parsedUrl.hostname;
      this.baseUrl = this.getBaseUrl(startUrl);
    } catch (error) {
      console.error(`解析URL失败: ${startUrl}`, error);
      return [];
    }
    
    // 使用默认配置扩展用户配置
    this.config = {
      ...{
        maxPages: 20,
        maxDepth: 2,
        timeout: 10000,
        includePatterns: [],
        excludePatterns: [
          // 默认排除模式
          '\\.(css|jpg|jpeg|png|gif|ico|js|svg|woff|woff2|ttf|eot|map)$',
          '\\?(attachment|download|preview)',
          '\\.(pdf|zip|rar|tar|gz|doc|docx|xls|xlsx|ppt|pptx|mp3|mp4|avi|mov)$',
          '/wp-admin/',
          '/wp-login.php',
          '/admin/',
          '/login/',
          '/logout/',
          '/cart/',
          '/checkout/',
          '/my-account/',
          '/feed/',
          '/xmlrpc.php',
          '/wp-json/',
          '/api/',
          '/rss/',
          '/cdn-cgi/',
          '/wp-content/',
          '/404',
          '/page/[0-9]+/'
        ],
        respectRobotsTxt: true,
        downloadResources: false,
        concurrentRequests: 5,
        requestDelay: 300,
        usePuppeteer: true, // 默认启用Puppeteer
        puppeteerTimeout: 30000, // 增加默认等待时间到30秒
        puppeteerWaitForSelector: 'body', // 默认等待body元素加载完成
        skipDuplicateSpaRoutes: false
      },
      ...config
    };
    
    // 对爬取页面数量进行限制，避免无限爬取
    if (this.config.maxPages! > 1000) {
      this.config.maxPages = 1000;
      console.warn('限制最大页面数为1000');
    }
    
    // 针对特定网站进行配置调整
    this.adjustConfigForSpecificSites();
    
    // 对于备份/高级模式的爬取，增加页面限制
    if (config?.maxRetries || config?.ensureCrawlAllSpaRoutes) {
      // 备份模式提高页面限制
      const limit = Math.max(this.config.maxPages || 0, 200);
      this.config.maxPages = limit;
    }
    
    try {
      // 初始化Puppeteer浏览器
      if (this.config.usePuppeteer) {
        this.browser = await puppeteer.launch({
          headless: true,
          args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']
        });
      }
      
      // 获取robots.txt规则
      if (this.config.respectRobotsTxt) {
        await this.parseRobotsTxt();
      }
      
      // 爬取首页
      await this.crawlPage(startUrl, 0, 'home');
      
      // 如果使用Puppeteer并且检测到网站可能是SPA应用，分析其路由
      if (this.config.usePuppeteer) {
        // 更积极地查找并爬取SPA路由
        await this.crawlSpaRoutes(startUrl);
        
        // 确保重要页面都被爬取到
        await this.ensureImportantPages();
        
        // 检测JS中硬编码的前端路由
        await this.detectHardcodedRoutes(startUrl);
      }
      
      // 合并处理所有找到的链接
      for (let depth = 0; depth < this.config.maxDepth!; depth++) {
        // 找出当前深度的所有链接
        const depthLinks = Array.from(this.depthMap.entries())
          .filter(([_, linkDepth]) => linkDepth === depth)
          .map(([link, _]) => link);
        
        // 如果当前深度已经没有链接，提前结束
        if (depthLinks.length === 0) {
          break;
        }
        
        // 计算每页最大链接数
        const maxLinksPerPage = this.calculateMaxLinksPerPage(depth);
        
        console.log(`深度 ${depth}: 找到 ${depthLinks.length} 个链接，优先级排序后将爬取 ${Math.min(maxLinksPerPage, depthLinks.length)} 个`);
        
        // 按照页面类型对链接进行优先级排序
        const prioritizedLinks = this.prioritizeLinks(depthLinks, 'other');
        
        // 限制每层的爬取数量，避免爬取太多页面
        const linksToProcess = prioritizedLinks.slice(0, maxLinksPerPage);
        
        // 批量爬取链接
        await this.processBatchLinks(linksToProcess, depth + 1);
        
        // 检查是否达到最大页面数限制
        if (this.pages.length >= this.config.maxPages!) {
          console.log(`已达到最大页面数 ${this.config.maxPages}`);
          break;
        }
      }
      
      // 关闭Puppeteer浏览器
      if (this.browser) {
        await this.browser.close();
        this.browser = null;
      }
      
      console.log(`爬取完成，共${this.pages.length}个页面`);
      return this.pages;
    } catch (error) {
      console.error('爬取过程中发生错误:', error);
      // 确保关闭浏览器
      if (this.browser) {
        await this.browser.close();
        this.browser = null;
      }
      return this.pages;
    }
  }
  
  /**
   * 检测JavaScript文件中硬编码的前端路由
   */
  private async detectHardcodedRoutes(baseUrl: string): Promise<void> {
    if (!this.browser) return;
    
    try {
      console.log('开始检测硬编码的前端路由...');
      
      // 创建新页面
      const page = await this.browser.newPage();
      
      // 设置请求拦截器来捕获JavaScript文件
      await page.setRequestInterception(true);
      
      const jsContents: string[] = [];
      
      page.on('request', async (request) => {
        // 处理请求，只关注HTML和JavaScript
        const resourceType = request.resourceType();
        if (['document', 'script'].includes(resourceType)) {
          request.continue();
        } else {
          request.abort();
        }
      });
      
      page.on('response', async (response) => {
        const url = response.url();
        const resourceType = response.request().resourceType();
        
        if (resourceType === 'script' && response.status() === 200) {
          try {
            const content = await response.text();
            if (content && content.length > 0) {
              jsContents.push(content);
            }
          } catch (e) {
            // 忽略无法读取的响应
          }
        }
      });
      
      // 访问基础URL
      await page.goto(baseUrl, { 
        waitUntil: 'networkidle2',
        timeout: this.config.puppeteerTimeout || 30000
      });
      
      // 等待加载完成
      await page.evaluate(() => new Promise(resolve => setTimeout(resolve, 2000)));
      
      // 分析JavaScript内容查找可能的路由
      const routes = new Set<string>();
      
      for (const jsContent of jsContents) {
        // 查找所有可能的路由定义
        // 匹配 path: '/some-path' 或 path: "/some-path" 模式
        const pathMatches = jsContent.match(/path\s*:\s*(['"])(\/[^'"]+)\1/g);
        
        if (pathMatches) {
          pathMatches.forEach(match => {
            const path = match.match(/path\s*:\s*(['"])(\/[^'"]+)\1/)?.[2];
            if (path) {
              routes.add(path);
            }
          });
        }
        
        // 查找路由组件定义
        // 匹配像 component: 'HelloWorld' 或 component: () => import('./views/About.vue') 这样的模式
        const componentMatches = jsContent.match(/component\s*:\s*(?:['"][^'"]+['"]|(?:\(\)\s*=>\s*import\s*\(['"][^'"]+['"]\)))/g);
        
        if (componentMatches) {
          componentMatches.forEach(match => {
            // 从组件名称推断可能的路由路径
            const componentName = match.match(/component\s*:\s*['"]([^'"]+)['"]/)?.[1] || 
                                 match.match(/import\s*\(['"]([^'"]+)['"]\)/)?.[1];
            
            if (componentName) {
              // 根据组件名称推断路由
              let routePath = componentName.replace(/\.vue$|\.js$/, '')
                                         .replace(/^\.\/views\/|^\.\/components\/|^\.\/pages\//, '')
                                         .replace(/([A-Z])/g, '-$1').toLowerCase();
              
              if (routePath.startsWith('-')) {
                routePath = routePath.substring(1);
              }
              
              if (!routePath.startsWith('/')) {
                routePath = '/' + routePath;
              }
              
              routes.add(routePath);
            }
          });
        }
        
        // 查找路由数组定义
        if (jsContent.includes('routes') && jsContent.includes('path') && jsContent.includes('component')) {
          // 可能存在路由数组，尝试提取所有可能的路径
          const routeBlocks = jsContent.match(/\{\s*path\s*:\s*['"][^'"]+['"]\s*,\s*(?:name|component)[^}]*\}/g);
          
          if (routeBlocks) {
            routeBlocks.forEach(block => {
              const path = block.match(/path\s*:\s*(['"])([^'"]+)\1/)?.[2];
              if (path) {
                routes.add(path.startsWith('/') ? path : '/' + path);
              }
            });
          }
        }
      }
      
      console.log(`从JS文件中检测到 ${routes.size} 个可能的前端路由`);
      
      // 尝试访问这些路由
      for (const route of routes) {
        try {
          if (this.pages.length >= this.config.maxPages!) {
            console.log('已达到最大页面数，停止检测更多路由');
            break;
          }
          
          const fullUrl = new URL(route, baseUrl).href;
          
          // 跳过已爬取的URL
          if (this.visitedUrls.has(this.normalizeUrl(fullUrl))) {
            continue;
          }
          
          console.log(`尝试访问检测到的路由: ${fullUrl}`);
          
          // 使用Puppeteer爬取
          await this.crawlWithPuppeteer(fullUrl, 1);
        } catch (error) {
          console.error(`访问路由失败: ${route}`, error);
        }
      }
      
      await page.close();
      
    } catch (error) {
      console.error('检测硬编码路由时出错:', error);
    }
  }
  
  /**
   * 为特定网站调整爬虫配置
   */
  private adjustConfigForSpecificSites(): void {
    // 检查是否是知特定网站，如智齿科技
    if (this.companyDomain.includes('zhichi.com')) {
      console.log('检测到智齿科技网站，应用特定配置');
      
      // 增加Puppeteer超时时间
      this.config.puppeteerTimeout = 60000; // 增加到60秒
      console.log(`调整Puppeteer超时时间: ${this.config.puppeteerTimeout}ms`);
      
      // 增加网页加载等待时间
      this.config.puppeteerWaitForSelector = '#app'; // 等待Vue应用容器加载
      console.log(`调整等待选择器: ${this.config.puppeteerWaitForSelector}`);
      
      // 减少并发请求数，避免过载
      this.config.concurrentRequests = 3;
      
      // 增加请求间隔，避免触发反爬虫
      this.config.requestDelay = 1000;
    }
    
    // 根据公司域名动态调整配置
    if (this.companyDomain.includes('.com.cn') || this.companyDomain.endsWith('.cn')) {
      console.log('检测到中国大陆网站，应用适合的配置');
      // 增加超时时间和延迟，中国站点可能加载较慢
      this.config.timeout = Math.max(this.config.timeout || 30000, 45000);
      this.config.puppeteerTimeout = Math.max(this.config.puppeteerTimeout || 30000, 60000);
      this.config.requestDelay = Math.max(this.config.requestDelay || 200, 1000);
    }
  }
  
  /**
   * 爬取单页应用(SPA)的路由
   * @param baseUrl 网站基础URL
   */
  private async crawlSpaRoutes(baseUrl: string): Promise<void> {
    try {
      console.log(`开始爬取SPA路由...`);
      if (!this.browser) {
        this.browser = await puppeteer.launch({
          headless: true,
          args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']
        });
      }
      
      const page = await this.browser.newPage();
      await page.setViewport({ width: 1366, height: 768 });
      
      // 设置用户代理
      await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36');
      
      console.log(`使用Puppeteer分析首页路由: ${baseUrl}`);
      
      // 设置超时
      const timeout = this.config.puppeteerTimeout || 10000;
      console.log(`SPA路由分析: 导航超时设置为 ${timeout}ms`);
      await page.goto(baseUrl, { 
        waitUntil: 'networkidle2',
        timeout: timeout
      });
      
      // 等待一段时间让JS加载完成
      await page.evaluate(() => new Promise(resolve => setTimeout(resolve, 2000)));
      
      // 查找是否基于Vue.js
      const isVue = await page.evaluate(() => {
        // @ts-ignore - 访问可能存在的Vue全局对象
        return window.__NUXT__ !== undefined || 
               // @ts-ignore
               window.$nuxt !== undefined || 
               document.querySelector('[data-server-rendered]') !== null ||
               // @ts-ignore
               window.__vue__ !== undefined ||
               // 检查Vue特有的标记
               document.querySelector('[data-v-]') !== null || 
               document.querySelector('.v-application') !== null ||
               // 查找特定框架的标记
               document.querySelector('#app') !== null || 
               document.querySelector('#q-app') !== null ||
               // 检查Vue的全局变量
               // @ts-ignore
               (typeof Vue !== 'undefined') ||
               // @ts-ignore
               (window.Vue !== undefined);
      });
      
      const routes = new Set<string>();
      
      // 检查是否是Vue应用并提取路由
      if (isVue) {
        await this.findVueRouterLinks(page, baseUrl, routes);
      }
      
      // 关闭页面
      await page.close();
      
      console.log(`从Vue应用提取到 ${routes.size} 个前端路由`);
      
      // 转换为爬取任务并去重
      const validRoutes = Array.from(routes)
        .filter(route => {
          // 移除过滤条件，确保所有提取的路由都被处理
          // 只过滤空路由和重复URL
          if (!route || route === '/') {
            return false;
          }
          
          // 构建完整URL
          const fullUrl = this.normalizeUrl(new URL(route, baseUrl).href);
          
          // 检查此SPA路由是否已经爬取过
          // 修改：不再跳过已有的SPA路由，以确保所有路由都被爬取
          if (this.config.skipDuplicateSpaRoutes !== false && this.crawledSpaRoutes.has(fullUrl)) {
            console.log(`跳过已爬取的SPA路由: ${fullUrl}`);
            return false;
          }
          
          return true;
        })
        .map(route => {
          // 构建完整URL
          return this.normalizeUrl(new URL(route, baseUrl).href);
        });
      
      console.log(`找到 ${validRoutes.length} 个有效SPA路由`);
      console.log(`将爬取 ${validRoutes.length} 个SPA路由`);
      
      // 爬取每个SPA路由
      for (const routeUrl of validRoutes) {
        // 记录这个SPA路由已被爬取
        this.crawledSpaRoutes.add(routeUrl);
        
        try {
          // 默认使用about类型，在爬取过程中会进一步确定
          await this.crawlWithPuppeteer(routeUrl, 1, 'about');
      } catch (error) {
          console.error(`爬取SPA路由失败: ${routeUrl}`, error);
        }
      }
      
      console.log(`SPA路由爬取完成`);
      } catch (error) {
      console.error('爬取SPA路由时出错:', error);
    }
  }
  
  /**
   * 在Vue应用中查找路由链接
   */
  private async findVueRouterLinks(page: puppeteer.Page, baseUrl: string, routes: Set<string>): Promise<void> {
    try {
      // 1. 先使用新方法直接获取路由配置
      const directRoutes = await this.getVueRouterConfig(page);
      directRoutes.forEach(route => {
        if (route.startsWith('#')) {
          routes.add(route);
        } else if (route.startsWith('/')) {
          routes.add(route);
        } else if (!route.includes('://')) {
          routes.add(`/${route}`);
        }
      });
      
      // 2. 提取Vue Router路由
      const vueRoutes = await page.evaluate(() => {
        const extractedRoutes: string[] = [];
        
        // 尝试从Vue Router实例中获取路由
        // @ts-ignore - 访问Vue的全局对象
        if (window.$nuxt && window.$nuxt.$router) {
          // @ts-ignore
          const router = window.$nuxt.$router;
          router.options.routes.forEach((route: any) => {
            if (route.path) {
              extractedRoutes.push(route.path);
            }
            // 处理嵌套路由
            if (route.children) {
              route.children.forEach((childRoute: any) => {
                if (childRoute.path) {
                  // 确保添加父路由路径
                  const fullPath = route.path === '/' 
                    ? childRoute.path 
                    : `${route.path}/${childRoute.path.replace(/^\//, '')}`;
                  extractedRoutes.push(fullPath);
                }
              });
            }
          });
        }
        
        // 尝试通过全局变量获取路由配置
        // @ts-ignore - 访问Nuxt的全局对象
        if (window.__NUXT__ && window.__NUXT__.state && window.__NUXT__.state.Router) {
          // @ts-ignore
          const routerState = window.__NUXT__.state.Router;
          if (routerState.routes) {
            routerState.routes.forEach((route: any) => {
              if (route.path) {
                extractedRoutes.push(route.path);
              }
            });
          }
        }
        
        // 尝试通过DOM元素的属性提取可能的路由
        const routerLinks = Array.from(document.querySelectorAll('a[href^="/"], a[href^="#/"]'));
        routerLinks.forEach((link: Element) => {
          const href = link.getAttribute('href');
          if (href && (href.startsWith('/') || href.startsWith('#/'))) {
            extractedRoutes.push(href);
          }
        });
        
        // 寻找其他可能包含路由信息的元素
        const allElements = Array.from(document.querySelectorAll('*'));
        const routeAttrElements = allElements.filter(el => {
          const attrs = Array.from(el.attributes);
          return attrs.some(attr => 
            attr.name.includes('route') || 
            attr.name.includes('path') || 
            attr.value.includes('route') ||
            attr.value.match(/\{\s*path\s*:/));
        });
        
        // 提取更深层次的Vue路由配置，通常在初始化数据中
        try {
          const scriptTags = Array.from(document.querySelectorAll('script:not([src])'));
          scriptTags.forEach(script => {
            const content = script.textContent || '';
            const routeMatches = content.match(/path\s*:\s*['"]([^'"]+)['"]/g);
            if (routeMatches) {
              routeMatches.forEach(match => {
                const path = match.match(/path\s*:\s*['"]([^'"]+)['"]/)?.[1];
                if (path) {
                  extractedRoutes.push(path);
                }
              });
            }
          });
        } catch (e) {
          console.error('提取脚本标签中的路由失败', e);
        }
        
        return Array.from(new Set(extractedRoutes));
      });
      
      // 将提取的路由添加到集合中
      vueRoutes.forEach(route => {
        // 处理以#开头的路由
        if (route.startsWith('#')) {
          routes.add(route);
        } else if (route.startsWith('/')) {
          // 保留以/开头的路由，确保每一个路由都被处理
          routes.add(route);
        } else if (!route.includes('://')) {
          // 非绝对URL且不以/开头的路由
          routes.add(`/${route}`);
        }
      });
      
      // 接下来，在页面上查找所有链接，特别是那些可能是SPA路由的链接
      const hrefs = await page.evaluate(() => {
        const links = Array.from(document.querySelectorAll('a[href]'));
        return links.map(link => link.getAttribute('href')).filter(href => href !== null && href !== '') as string[];
      });
      
      // 处理找到的链接
      hrefs.forEach(href => {
        try {
          // 排除外部链接、邮件链接等
          if (href.startsWith('http:') || href.startsWith('https:')) {
            const url = new URL(href);
            // 检查是否是同一域名下的链接
            if (url.hostname === new URL(baseUrl).hostname) {
              // 将路径和hash部分作为可能的SPA路由
              const pathWithHash = url.pathname + url.hash;
              if (pathWithHash && pathWithHash !== '/') {
                routes.add(pathWithHash);
              }
            }
          } else if (href.startsWith('/') || href.startsWith('#/') || href.startsWith('#!')) {
            // 内部链接或前端路由
            routes.add(href);
          }
        } catch (e) {
          // 忽略无法解析的URL
        }
      });
      
      // 尝试模拟用户点击一些关键元素
      const clickableElements = await page.$$('button, .nav-item, .menu-item, a[href^="#"]');
      for (const element of clickableElements.slice(0, 10)) { // 限制点击次数
        try {
          await element.click();
          // 使用page.evaluate替代waitForTimeout
          await page.evaluate(() => new Promise(resolve => setTimeout(resolve, 500)));
          
          // 获取当前URL
          const currentUrl = await page.url();
          const url = new URL(currentUrl);
          if (url.hash && (url.hash.startsWith('#/') || url.hash.startsWith('#!'))) {
            routes.add(url.hash);
          }
        } catch (e) {
          // 忽略点击错误
        }
      }
      
      // 3. 模拟路由跳转
      const typicalRoutes = [
        '#/home', '#/about', '#/aboutus', '#/product', '#/products', 
        '#/service', '#/services', '#/contact', '#/news', '#/team',
        '#/', '/home', '/about', '/products', '/services', '/contact', 
        '/news', '/team', '/careers', '/investors', '/join'
      ];
      
      // 为常见路由添加中文版本
      const chineseRoutes = [
        '#/首页', '#/关于', '#/关于我们', '#/产品', '#/服务', '#/联系', 
        '#/联系我们', '#/新闻', '#/团队', '#/招聘', '#/投资者',
        '/首页', '/关于', '/关于我们', '/产品', '/服务', '/联系',
        '/联系我们', '/新闻', '/团队', '/招聘', '/投资者'
      ];
      
      // 合并所有可能的路由
      const possibleRoutes = [...typicalRoutes, ...chineseRoutes];
      
      // 尝试执行这些路由跳转来检测更多路由
      for (const routePath of possibleRoutes) {
        try {
          // 如果路由以#开头，使用location.hash更改
          if (routePath.startsWith('#')) {
            await page.evaluate((path) => {
              window.location.hash = path;
            }, routePath);
          } else {
            // 尝试使用Vue Router API导航
            const success = await page.evaluate((path) => {
              try {
                // @ts-ignore
                if (window.$router) {
                  // @ts-ignore
                  window.$router.push(path);
                  return true;
                }
                // @ts-ignore
                if (window.$nuxt && window.$nuxt.$router) {
                  // @ts-ignore
                  window.$nuxt.$router.push(path);
                  return true;
                }
                return false;
              } catch (e) {
                console.error('路由跳转失败:', e);
                return false;
              }
            }, routePath);
            
            if (!success) {
              // 如果直接使用Router API失败，回退到修改URL
              await page.evaluate((path) => {
                try {
                  // 尝试使用history API
                  window.history.pushState({}, '', path);
                } catch (e) {
                  console.error('修改URL失败:', e);
                }
              }, routePath);
            }
          }
          
          // 等待可能的页面变化
          await page.evaluate(() => new Promise(resolve => setTimeout(resolve, 300)));
          
          // 获取当前URL和页面内容的路由信息
          const currentInfo = await page.evaluate(() => {
            return {
              url: window.location.href,
              // 检查是否有新内容显示
              hasContent: document.body.innerText.length > 100
            };
          });
          
          // 如果是有效路由，添加到集合中
          if (currentInfo.hasContent) {
            const url = new URL(currentInfo.url);
            if (url.hash) {
              routes.add(url.hash);
            }
            if (url.pathname && url.pathname !== '/') {
              routes.add(url.pathname);
            }
          }
          
        } catch (e) {
          // 忽略单个路由处理的错误
        }
      }
      
    } catch (error) {
      console.error('提取Vue路由时出错:', error);
    }
  }
  
  /**
   * 添加一个新方法用于直接获取路由配置
   */
  private async getVueRouterConfig(page: puppeteer.Page): Promise<string[]> {
    try {
      // 直接执行脚本来获取Vue路由配置
      return await page.evaluate(() => {
        const routes: string[] = [];
        
        // 直接访问Vue Router实例
        try {
          // @ts-ignore
          if (window.$router) {
            // @ts-ignore
            const router = window.$router;
            if (router.options && router.options.routes) {
              router.options.routes.forEach((route: any) => {
                if (route.path) routes.push(route.path);
                // 处理嵌套路由
                if (route.children) {
                  route.children.forEach((child: any) => {
                    if (child.path) {
                      const fullPath = route.path === '/' 
                        ? child.path 
                        : `${route.path}/${child.path.replace(/^\//, '')}`;
                      routes.push(fullPath);
                    }
                  });
                }
              });
            }
            
            // 获取当前已定义的路由 - 适用于动态创建的路由
            if (router.getRoutes) {
              const definedRoutes = router.getRoutes();
              definedRoutes.forEach((route: any) => {
                if (route.path) routes.push(route.path);
              });
            }
                    }
                  } catch (e) {
          console.error('获取Vue Router实例失败:', e);
        }
        
        // 尝试获取常见的导航栏数据
        try {
          // 尝试访问菜单配置
          // @ts-ignore
          if (window.app && window.app.$options && window.app.$options.data) {
            // @ts-ignore
            const appData = window.app.$options.data();
            if (appData && appData.menu) {
              appData.menu.forEach((item: any) => {
                if (item.path) routes.push(item.path);
                if (item.children) {
                  item.children.forEach((child: any) => {
                    if (child.path) routes.push(child.path);
                  });
                }
              });
            }
          }
        } catch (e) {
          console.error('获取菜单配置失败:', e);
        }
        
        // 尝试搜索所有脚本中的路由定义
        try {
          document.querySelectorAll('script').forEach((script) => {
            const content = script.textContent || '';
            if (content.includes('routes') || content.includes('path:')) {
              // 提取路径定义
              const pathMatches = content.match(/path\s*:\s*['"]([^'"]+)['"]/g);
              if (pathMatches) {
                pathMatches.forEach((match) => {
                  const path = match.match(/path\s*:\s*['"]([^'"]+)['"]/)?.[1];
                  if (path) routes.push(path);
                });
              }
            }
          });
        } catch (e) {
          console.error('解析脚本内容失败:', e);
        }
        
        // 通过history路由模式查找
        if (routes.length === 0) {
          document.querySelectorAll('a[href^="/"]').forEach((link) => {
            const href = link.getAttribute('href');
            if (href && !href.includes('.')) { // 排除静态资源链接
              routes.push(href);
            }
          });
        }
        
        // 通过hash路由模式查找
        document.querySelectorAll('a[href^="#/"]').forEach((link) => {
          const href = link.getAttribute('href');
          if (href) {
            routes.push(href);
          }
        });
        
        return Array.from(new Set(routes)); // 去重
      });
    } catch (error) {
      console.error('获取Vue路由配置失败:', error);
      return [];
    }
  }
  
  /**
   * 使用Puppeteer爬取页面，适用于SPA应用
   * @param url 页面URL
   * @param depth 爬取深度
   * @param pageType 可选的页面类型
   */
  private async crawlWithPuppeteer(url: string, depth: number, pageType?: PageInfo['type']): Promise<void> {
    if (!this.browser || this.pages.length >= this.config.maxPages!) return;
    
    // 规范化URL以防重复爬取
    url = this.normalizeUrl(url);
    
    // 防止重复爬取和超出深度限制 - 修改：不使用crawledSpaRoutes
    if (this.visitedUrls.has(url) || depth > this.config.maxDepth!) {
      return;
    }
    
    // 先标记为已访问，避免并发情况下多次爬取同一页面
    this.visitedUrls.add(url);
    // 修改：不记录到crawledSpaRoutes中
    // this.crawledSpaRoutes.add(url);
    
    console.log(`使用Puppeteer爬取页面: ${url} (深度: ${depth})`);
    
    // 添加重试机制
    let retries = 0;
    const MAX_RETRIES = 3;
    
    while (retries <= MAX_RETRIES) {
      let browserPage = null;
      
      try {
        // 创建新页面
        browserPage = await this.browser.newPage();
        
        // 设置视窗大小，使用更大的尺寸以查看更多内容
        await browserPage.setViewport({ width: 1920, height: 1080 });
        
        // 提高默认超时设置
        const navigationTimeout = this.config.puppeteerTimeout || 30000;
        browserPage.setDefaultNavigationTimeout(navigationTimeout);
        
        // 拦截资源请求，跳过图片、字体等资源加载加快速度
        await browserPage.setRequestInterception(true);
        browserPage.on('request', (req) => {
          const resourceType = req.resourceType();
          if (['image', 'font', 'media'].includes(resourceType)) {
            req.abort();
          } else {
            req.continue();
          }
        });
        
        // 监听控制台消息，帮助调试
        browserPage.on('console', msg => {
          if (msg.type() === 'error') {
            console.log(`页面控制台错误 (${url}):`, msg.text());
          }
        });
        
        // 检查是否是SPA路由
        const isSpaRoute = url.includes('#/') || url.includes('#!');
        
        // 对SPA路由的特殊处理
        if (isSpaRoute) {
          // 分离基础URL和路由路径
          const urlParts = url.split('#');
          const baseUrlPart = urlParts[0];
          const routePart = '#' + urlParts[1];
          
          // 先导航到基础URL
          await browserPage.goto(baseUrlPart, { 
            waitUntil: 'networkidle2', 
            timeout: navigationTimeout 
          });
          
          // 等待页面加载
          await browserPage.waitForSelector(this.config.puppeteerWaitForSelector || 'body', { 
            timeout: navigationTimeout 
          });
          
          // 直接修改页面URL切换到目标路由
          await browserPage.evaluate((route) => {
            window.location.hash = route.substring(1); // 移除#符号
          }, routePart);
          
          // 等待路由变化后的内容加载
          await new Promise(r => setTimeout(r, 3000));
        } else {
          // 普通页面的导航
          await browserPage.goto(url, { 
            waitUntil: 'networkidle2',
            timeout: navigationTimeout
          });
        }
        
        // 等待页面内容加载
        await browserPage.waitForSelector(this.config.puppeteerWaitForSelector || 'body', { 
          timeout: navigationTimeout
        });
        
        // 获取页面内容
        const title = await browserPage.title();
        const content = await browserPage.content();
        
        // 使用cheerio分析内容
        const $ = cheerio.load(content);
        
        // 提取页面主要内容
        const mainContent = this.extractMainContent($);
        
        // 确定页面类型
        const detectedPageType = pageType || this.getPageType(url, title, $);
        
        // 提取元数据
        const metadata = this.extractMetadata($);
        
        // 提取页面标题结构
        const headings = {
          h1: $('h1').get().map(el => $(el).text().trim()),
          h2: $('h2').get().map(el => $(el).text().trim()),
          h3: $('h3').get().map(el => $(el).text().trim())
        };
        
        // 提取链接和可下载资源
        const links = this.extractLinks($, url);
        const downloadUrls = this.extractDownloadUrls($, url);
        
        // 额外提取SPA路由
        const spaLinks: string[] = [];
        
        // 查找页面中的SPA链接
        $('a[href^="#/"], a[href^="#!"]').get().forEach(element => {
          const href = element.attribs['href'];
          if (href) {
            const fullRoute = `${this.baseUrl}${href}`;
            spaLinks.push(fullRoute);
          }
        });
        
        // 从页面中提取Vue路由链接
        const vueLinks = await browserPage.evaluate(() => {
          const links: string[] = [];
          try {
            // 尝试查找Vue router-link组件
            const routerLinks = document.querySelectorAll('router-link, [role="routerlink"], a[href^="#/"], a[href^="#!"]');
            
            routerLinks.forEach(link => {
              const href = link.getAttribute('href');
              const to = link.getAttribute('to');
              
              if (href && (href.startsWith('#/') || href.startsWith('#!'))) {
                links.push(href);
              } else if (to) {
                if (!to.startsWith('/')) {
                  links.push('#/' + to);
                } else {
                  links.push('#' + to);
                }
              }
            });
          } catch (e) {
            // 忽略错误
          }
          
          return links;
        });
        
        // 添加Vue路由链接
        vueLinks.forEach(link => {
          const fullLink = link.startsWith('#') ? `${this.baseUrl}${link}` : `${this.baseUrl}#${link}`;
          spaLinks.push(fullLink);
        });
        
        // 只有内容不为空时才保存页面
        if (mainContent && mainContent.trim().length > 50) {
          // 存储页面信息
          this.pages.push({
            url,
            title,
            content: mainContent,
            type: detectedPageType,
            metadata,
            headings,
            links: [...links, ...spaLinks],
            downloadUrls
          });
        }
        
        // 关闭页面
        await browserPage.close();
        
        // 处理新发现的SPA路由 - 在该方法内也需要修改过滤逻辑
        if (depth < this.config.maxDepth! && this.pages.length < this.config.maxPages!) {
          // 修改：不使用crawledSpaRoutes进行过滤，只检查visitedUrls
          const newSpaRoutes = spaLinks.filter(link => !this.visitedUrls.has(link));
          
          if (newSpaRoutes.length > 0) {
            // 修改：不限制每页处理的新SPA路由数量
            // const maxNewRoutes = Math.min(8, newSpaRoutes.length);
            // for (let i = 0; i < maxNewRoutes; i++) {
            for (let i = 0; i < newSpaRoutes.length; i++) {
              if (this.pages.length < this.config.maxPages!) {
                await this.crawlWithPuppeteer(newSpaRoutes[i], depth + 1);
              }
            }
          }
        }
        
        // 如果成功，跳出重试循环
        break;
        
      } catch (error) {
        retries++;
        const errorMessage = error instanceof Error ? error.message : String(error);
        console.error(`Puppeteer爬取失败 (第${retries}次尝试): ${url}`, errorMessage);
        
        // 如果是超时错误，下次尝试增加更多时间
        if (errorMessage.includes('timeout') && browserPage) {
          const increasedTimeout = (this.config.puppeteerTimeout || 30000) + (10000 * retries);
          browserPage.setDefaultNavigationTimeout(increasedTimeout);
        }
        
        // 等待一段时间再重试
        if (retries <= MAX_RETRIES) {
          const waitTime = 2000 * retries; // 逐步增加等待时间
          await new Promise(r => setTimeout(r, waitTime));
        }
        
        // 关闭页面（如果存在）
        if (browserPage) {
          try {
            await browserPage.close();
          } catch (e) {
            // 忽略关闭页面时的错误
          }
        }
        
        // 如果已经达到最大重试次数，避免后续再次尝试
        if (retries > MAX_RETRIES) {
          // 对于重要的页面类型，即使失败也添加基本信息
          if (['about', 'product', 'contact', 'team'].includes(pageType || this.guessPageTypeFromUrl(url))) {
            this.pages.push({
              url,
              title: url.includes('about') ? '关于我们' : url.includes('product') ? '产品' : url.includes('contact') ? '联系我们' : '团队',
              content: `无法完全爬取该页面内容: ${url}`,
              type: (pageType || this.guessPageTypeFromUrl(url)) as PageInfo['type'],
              metadata: { description: '', keywords: [], images: [] },
              headings: { h1: [], h2: [], h3: [] },
              links: [],
              downloadUrls: []
            });
          }
        }
      }
    }
  }
  
  /**
   * 解析robots.txt
   */
  private async parseRobotsTxt(): Promise<void> {
    try {
      const robotsUrl = `${this.baseUrl}/robots.txt`;
      const response = await axios.get<string>(robotsUrl, { timeout: this.config.timeout });
      const lines = response.data.split('\n');
      
      let currentUserAgent = '*';
      const rules = { disallow: [] as string[], allow: [] as string[] };
      
      for (const line of lines) {
        const trimmedLine = line.trim();
        if (!trimmedLine || trimmedLine.startsWith('#')) continue;
        
        const [directive, value] = trimmedLine.split(':').map((part: string) => part.trim());
        
        if (directive?.toLowerCase() === 'user-agent') {
          currentUserAgent = value;
          continue;
        }
        
        // 只处理适用于所有用户代理或我们的爬虫的规则
        if (currentUserAgent === '*' || currentUserAgent === 'WebsiteCrawlerService') {
          if (directive?.toLowerCase() === 'disallow' && value) {
            rules.disallow.push(value);
          } else if (directive?.toLowerCase() === 'allow' && value) {
            rules.allow.push(value);
          }
        }
      }
      
      this.robotsRules = rules;
      console.log(`解析robots.txt: 禁止路径${rules.disallow.length}个, 允许路径${rules.allow.length}个`);
    } catch (error) {
      console.warn('获取robots.txt失败，将继续爬取:', error);
    }
  }
  
  /**
   * 检查URL是否被robots.txt禁止
   * @param url 要检查的URL
   * @returns 是否被禁止
   */
  private isDisallowedByRobots(url: string): boolean {
    if (!this.config.respectRobotsTxt || !this.robotsRules) return false;
    
    try {
      const parsedUrl = new URL(url);
      const path = parsedUrl.pathname;
      
      // 检查允许规则(优先)
      for (const allowPattern of this.robotsRules.allow) {
        if (path.startsWith(allowPattern)) {
          return false;
        }
      }
      
      // 检查禁止规则
      for (const disallowPattern of this.robotsRules.disallow) {
        if (path.startsWith(disallowPattern)) {
          return true;
        }
      }
      
      return false;
    } catch (error) {
      console.warn('解析URL失败 (isDisallowedByRobots):', url, error);
      return false;
    }
  }
  
  /**
   * 确保爬取重要页面
   */
  private async ensureImportantPages(): Promise<void> {
    if (this.pages.length >= this.config.maxPages!) return;
    
    // 查找重要页面类型
    const pageTypes = ['about', 'product', 'contact', 'team', 'career', 'news', 'service', 'technology', 'investor'] as const;
    
    for (const type of pageTypes) {
      // 检查是否已有该类型的页面
      const hasType = this.pages.some(page => page.type === type);
      // 修改：即使已有该类型页面，也继续爬取所有匹配的URL
      // if (hasType) continue;
      
      // 查找可能的URL
      const urls = this.findUrlsByKeywords(this.keywordMap[type] || []);
      
      // 修改：尝试爬取所有找到的URL而不只是第一个
      if (urls.length > 0 && this.pages.length < this.config.maxPages!) {
        for (const url of urls) {
          if (!this.visitedUrls.has(url)) {
            await this.crawlPage(url, 1, type as PageInfo['type']);
            // 删除break，允许处理所有URL
            // break;
          }
        }
      }
    }
  }
  
  /**
   * 提取页面的主要内容
   * @param $ cheerio加载的文档
   * @returns 清理后的主要内容文本
   */
  private extractMainContent($: any): string {
    // 尝试常见的主要内容区域选择器
    const mainSelectors = [
      'main', 'article', '#content', '.content', 
      '.main-content', '.article-content', '.post-content'
    ];
    
    let mainContent = '';
    
    // 尝试通过选择器找到主要内容区域
    for (const selector of mainSelectors) {
      const selected = $(selector);
      if (selected.length > 0) {
        // 移除不需要的元素，减少处理量
        selected.find('script, style, nav, footer, header').remove();
        mainContent = this.cleanText(selected.text());
        break;
      }
    }
    
    // 如果没找到主要内容区域，提取body内容但排除导航、页脚等
    if (!mainContent) {
      // 克隆body以避免修改原始DOM
      const bodyClone = $('body').clone();
      // 移除不需要的元素
      bodyClone.find('nav, header, footer, aside, .navigation, .menu, .footer, .header, .sidebar, script, style').remove();
      mainContent = this.cleanText(bodyClone.text());
      
      // 如果内容太长，截断它
      const MAX_CONTENT_LENGTH = 10000; // 限制内容长度
      if (mainContent.length > MAX_CONTENT_LENGTH) {
        mainContent = mainContent.substring(0, MAX_CONTENT_LENGTH) + '...';
      }
    }
    
    return mainContent;
  }
  
  /**
   * 爬取单个页面
   * @param url 页面URL
   * @param depth 当前深度
   * @param pageType 页面类型（可选）
   */
  private async crawlPage(url: string, depth: number, pageType?: PageInfo['type']): Promise<void> {
    // 规范化URL以统一处理重复链接
    url = this.normalizeUrl(url);
    
    // 检查URL是否应该被排除
    if (this.isUrlExcluded(url)) {
      console.log(`URL被排除规则排除: ${url}`);
      return;
    }
    
    // 检查是否被robots.txt禁止
    if (this.isDisallowedByRobots(url)) {
      console.log(`URL被robots.txt禁止: ${url}`);
      return;
    }
    
    // 防止无限递归，限制最大深度
    if (depth > this.config.maxDepth!) {
      console.log(`达到最大深度限制 (${this.config.maxDepth})，跳过: ${url}`);
      return;
    }

    // 检查是否已访问
    if (this.visitedUrls.has(url)) {
      console.log(`URL已被访问，跳过: ${url}`);
      return;
    }
    
    // 检查是否达到页面上限
    if (this.pages.length >= this.config.maxPages!) {
      console.log(`已达到最大页面数量限制 (${this.config.maxPages})，停止爬取`);
      return;
    }

    // 标记为已访问
    this.visitedUrls.add(url);
    // 保存URL的深度信息
    this.depthMap.set(url, depth);
    
    // 检查是否是SPA的URL（包含#/）
    if ((url.includes('#/') || url.includes('#!')) && this.config.usePuppeteer && this.browser) {
      console.log(`检测到SPA路由: ${url}，使用Puppeteer爬取`);
      await this.crawlWithPuppeteer(url, depth, pageType);
      return;
    }

    console.log(`开始爬取页面: ${url} (深度: ${depth}/${this.config.maxDepth})`);
    
    let content = '';
    let title = '';
    let links: string[] = [];
    let downloadUrls: string[] = [];
    let metadata: PageInfo['metadata'] = { images: [] };
    let headings = { h1: [] as string[], h2: [] as string[], h3: [] as string[] };
    
    try {
      // 尝试多次获取页面内容(处理网络不稳定的情况)
      let response: any;
      let retries = 0;
      const MAX_RETRIES = 3;
      
      while (retries < MAX_RETRIES) {
        try {
          response = await axios.get(url, {
            timeout: this.config.timeout,
            headers: {
              // 使用更真实的浏览器头信息，避免被检测为爬虫
              'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/114.0.0.0 Safari/537.36',
              'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8',
              'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8',
              'Cache-Control': 'no-cache',
              'Pragma': 'no-cache',
              'Sec-Ch-Ua': '"Not.A/Brand";v="8", "Chromium";v="114"',
              'Sec-Ch-Ua-Mobile': '?0',
              'Sec-Ch-Ua-Platform': '"Windows"',
              'Sec-Fetch-Dest': 'document',
              'Sec-Fetch-Mode': 'navigate',
              'Sec-Fetch-Site': 'none',
              'Sec-Fetch-User': '?1',
              'Upgrade-Insecure-Requests': '1',
              'Referer': this.baseUrl
            },
            // 跟随重定向
            maxRedirects: 5 as number
          });
          break; // 成功获取，跳出循环
        } catch (error) {
          retries++;
          if (retries >= MAX_RETRIES) {
            throw error; // 重试次数用完，抛出错误
          }
          console.log(`获取页面失败，第${retries}次重试: ${url}`);
          await new Promise(r => setTimeout(r, 1000)); // 等待1秒再重试
        }
      }
      
      if (!response) {
        throw new Error(`无法获取页面内容: ${url}`);
      }
      
      const contentType = response.headers['content-type'] || '';
      
      // 只处理HTML页面
      if (!contentType.includes('text/html')) {
        console.log(`跳过非HTML内容: ${url}, 类型: ${contentType}`);
        return;
      }
      
      const html = response.data;
      console.log(`成功获取页面HTML，长度: ${html.length}`);
      console.log(html);
      
      // 加载HTML
      const $ = cheerio.load(html);
      
      // 提取标题
      title = $('title').text().trim() || '无标题';
      console.log(`页面标题: ${title}`);
      
      // 提取页面内容
      content = this.extractMainContent($);
      
      // 如果内容为空，尝试其他方式提取
      if (!content || content.trim().length < 50) {
        console.log(`使用备用方式提取内容: ${url}`);
        // 尝试获取所有可见文本
        content = $('body').text().replace(/\s+/g, ' ').trim();
      }
      
      console.log(`提取内容长度: ${content.length} 字符`);
      console.log(content);
      // 确定页面类型
      const detectedPageType = pageType || this.getPageType(url, title, $);
      console.log(`页面类型: ${detectedPageType}`);
      
      // 提取元数据
      metadata = this.extractMetadata($);
      
      // 提取页面标题结构
      headings = {
        h1: $('h1').get().map(el => $(el).text().trim()),
        h2: $('h2').get().map(el => $(el).text().trim()),
        h3: $('h3').get().map(el => $(el).text().trim())
      };
      
      // 提取链接
      links = this.extractLinks($, url);
      
      // 提取可下载资源链接
      downloadUrls = this.extractDownloadUrls($, url);
      
      // 存储页面信息
      this.pages.push({
        url,
        title,
        content,
        type: detectedPageType,
        metadata,
        headings,
        links,
        downloadUrls
      });
      
      console.log(`成功添加页面: ${url}, 当前已爬取页面数: ${this.pages.length}/${this.config.maxPages}`);
      
      // 如果已达到最大页面数，提前返回
      if (this.pages.length >= this.config.maxPages!) {
        console.log(`已达到最大页面数量限制 (${this.config.maxPages})，停止爬取`);
        return;
      }
      
      // 计算本层最大链接数
      const maxLinksToFollow = this.calculateMaxLinksPerPage(depth);
      
      // 选择性爬取子链接
      const prioritizedLinks = this.prioritizeLinks(links, detectedPageType);
      const linksToFollow = prioritizedLinks.slice(0, maxLinksToFollow);
      
      // 打印当前深度和链接限制信息
      console.log(`深度 ${depth}: 找到 ${links.length} 个链接，优先级排序后将爬取 ${linksToFollow.length} 个`);
      
      // 改用分批并发爬取子链接
      await this.processBatchLinks(linksToFollow, depth + 1);
    } catch (error) {
      console.error(`爬取页面失败 (crawlPage): ${url}`, error);
      
      // 即使失败，也添加一个基本的页面信息
      if (!this.pages.some(page => page.url === url)) {
        this.pages.push({
          url,
          title: url.includes('about') ? '关于我们' : url.includes('product') ? '产品' : url.includes('contact') ? '联系我们' : '团队',
          content: `无法完全爬取该页面内容: ${url}`,
          type: (pageType || this.guessPageTypeFromUrl(url)) as PageInfo['type'],
          metadata: metadata || { description: '', keywords: [], images: [] },
          headings: headings || { h1: [], h2: [], h3: [] },
          links: [],
          downloadUrls: []
        });
        console.log(`添加了失败页面的基本信息: ${url}`);
      }
    }
  }
  
  /**
   * 分批处理链接以控制并发量
   * @param links 要处理的链接列表
   * @param depth 爬取深度
   */
  private async processBatchLinks(links: string[], depth: number): Promise<void> {
    // 如果没有链接，直接返回
    if (links.length === 0) return;
    
    // 确定批次大小 (并发请求数)
    const batchSize = this.config.concurrentRequests || 5;
    
    // 分批处理链接
    for (let i = 0; i < links.length; i += batchSize) {
      // 创建当前批次的链接数组
      const batch = links.slice(i, i + batchSize);
      
      console.log(`处理第 ${i/batchSize + 1} 批链接，共 ${batch.length} 个`);
      
      // 并行爬取当前批次的链接
      await Promise.all(
        batch.map(link => this.crawlPage(link, depth))
      );
      
      // 批次之间添加延迟，避免请求过于密集
      if (i + batchSize < links.length) {
        await new Promise(r => setTimeout(r, this.config.requestDelay || 200));
      }
    }
  }
  
  /**
   * 根据深度计算每个页面最大链接数
   * @param depth 当前深度
   * @returns 链接数量限制
   */
  private calculateMaxLinksPerPage(depth: number): number {
    // 随着深度增加，链接数指数减少，优先广度扫描重要页面
    // 深度0: 10链接，深度1: 8链接，深度2: 5链接，深度3及以上: 3链接
    if (depth === 0) return 10;
    if (depth === 1) return 8;
    if (depth === 2) return 5;
    return 3;
  }
  
  /**
   * 优先排序链接列表
   * @param links 链接列表
   * @param currentType 当前页面类型
   * @returns 排序后的链接列表
   */
  private prioritizeLinks(links: string[], currentType: PageInfo['type']): string[] {
    // 根据当前页面类型和URL深度排序链接
    const prioritized = [...links].sort((a, b) => {
      let aScore = 0;
      let bScore = 0;
      
      // 计算URL深度分数(更短的路径更优先)
      try {
        const aDepth = (new URL(a).pathname.match(/\//g) || []).length;
        aScore -= aDepth * 2;
      } catch (error) {
        // URL解析失败，降低优先级
        aScore -= 10;
      }
      
      try {
        const bDepth = (new URL(b).pathname.match(/\//g) || []).length;
        bScore -= bDepth * 2;
      } catch (error) {
        // URL解析失败，降低优先级
        bScore -= 10;
      }
      
      // 优先同类型页面
      const guessedType = this.guessPageTypeFromUrl(a);
      if (guessedType === currentType) {
        aScore += 10;
      }
      
      const guessedTypeB = this.guessPageTypeFromUrl(b);
      if (guessedTypeB === currentType) {
        bScore += 10;
      }
      
      // 优先重要页面类型
      if (['about', 'product', 'contact', 'team'].includes(guessedType)) {
        aScore += 5;
      }
      
      if (['about', 'product', 'contact', 'team'].includes(guessedTypeB)) {
        bScore += 5;
      }
      
      // 包含重要关键词的URL优先
      Object.values(this.keywordMap).flat().forEach(keyword => {
        if (a.toLowerCase().includes(keyword.toLowerCase())) {
          aScore += 2;
        }
      });
      
      Object.values(this.keywordMap).flat().forEach(keyword => {
        if (b.toLowerCase().includes(keyword.toLowerCase())) {
          bScore += 2;
        }
      });
      
      return bScore - aScore;
    });
    
    return prioritized;
  }
  
  /**
   * 基于URL猜测页面类型
   * @param url 页面URL
   * @returns 猜测的页面类型
   */
  private guessPageTypeFromUrl(url: string): PageInfo['type'] {
    const urlLower = url.toLowerCase();
    
    for (const [type, keywords] of Object.entries(this.keywordMap)) {
      for (const keyword of keywords) {
        if (urlLower.includes(keyword.toLowerCase())) {
          return type as PageInfo['type'];
        }
      }
    }
    
    return 'other';
  }
  
  /**
   * 清理文本内容(删除多余空白字符等)
   * @param text 原始文本
   * @returns 清理后的文本
   */
  private cleanText(text: string): string {
    return text
      .replace(/\s+/g, ' ')
      .replace(/\n+/g, '\n')
      .trim();
  }
  
  /**
   * 提取页面元数据
   * @param $ Cheerio实例
   * @returns 元数据对象
   */
  private extractMetadata($: any): PageInfo['metadata'] {
    // 创建元数据对象并初始化所有字段
    const metadata: PageInfo['metadata'] = {
      description: '',
      keywords: [],
      images: [],
      language: '',
      author: '',
      lastUpdated: ''
    };
    
    // 提取描述
    const description = $('meta[name="description"]').attr('content') ||
                        $('meta[property="og:description"]').attr('content');
    if (description) {
      metadata.description = description;
    }
    
    // 提取关键词
    const keywords = $('meta[name="keywords"]').attr('content');
    if (keywords) {
      metadata.keywords = keywords.split(',').map((k: string) => k.trim());
    }
    
    // 提取图片 - 限制数量避免内存占用过大
    const maxImagesToExtract = 10;
    let imageCount = 0;
    
    $('img').each((index: number, img: any) => {
      if (imageCount >= maxImagesToExtract) return false; // 超过限制，停止提取
      
      const src = $(img).attr('src');
      if (!src) return;
      
      try {
        const absoluteSrc = new URL(src, this.baseUrl).href;
        if (metadata.images) {
          metadata.images.push(absoluteSrc);
          imageCount++;
        }
      } catch (error) {
        console.warn('无法解析图片URL:', src);
      }
    });
    
    // 提取最后更新时间
    const lastUpdated = $('meta[name="last-modified"]').attr('content') ||
                        $('time').attr('datetime');
    if (lastUpdated) {
      metadata.lastUpdated = lastUpdated;
    }
    
    // 提取作者
    const author = $('meta[name="author"]').attr('content');
    if (author) {
      metadata.author = author;
    }
    
    // 提取语言
    const language = $('html').attr('lang');
    if (language) {
      metadata.language = language;
    }
    
    return metadata;
  }
  
  /**
   * 提取页面中的链接
   * @param $ Cheerio实例
   * @param currentUrl 当前页面URL
   * @returns 有效的链接数组
   */
  private extractLinks($: any, currentUrl: string): string[] {
    const links: string[] = [];
    const seen = new Set<string>();
    
    console.log(`开始从页面提取链接: ${currentUrl}`);
    
    // 打印所有a标签的href属性，用于调试
    const allHrefs: string[] = [];
    $('a').each((_: number, link: any) => {
      const href = $(link).attr('href');
      if (href) {
        allHrefs.push(href);
      }
    });
    console.log(`页面上找到 ${allHrefs.length} 个原始链接`);
    
    // 提取所有菜单和导航链接
    const navLinks: string[] = [];
    $('nav a, .nav a, .navbar a, .menu a, .navigation a, header a, .header a, .top-menu a, .main-menu a').each((index: number, link: any) => {
      const href = $(link).attr('href');
      if (href && !href.startsWith('javascript:')) {
        const absoluteUrl = this.resolveUrl(currentUrl, href);
        if (absoluteUrl) {
          navLinks.push(absoluteUrl);
        }
      }
    });
    console.log(`提取到 ${navLinks.length} 个导航链接`);
    
    // 处理所有链接，但优先处理导航链接
    const processLinks = (hrefs: string[]) => {
      for (const href of hrefs) {
        if (!href) continue;
        
        // 跳过空链接和javascript:链接
        if (href === '' || href.startsWith('javascript:')) continue;
        
        // 跳过外部邮件链接
        if (href.startsWith('mailto:')) continue;
        
        // 跳过电话链接
        if (href.startsWith('tel:')) continue;
        
        try {
          // 特殊处理SPA路由链接
          if (href.startsWith('#/') || href.startsWith('#!')) {
            const spaFullUrl = currentUrl.split('#')[0] + href;
            if (!seen.has(spaFullUrl)) {
              seen.add(spaFullUrl);
              links.push(spaFullUrl);
              continue;
            }
          }
          
          // 处理锚点链接（如 #section）
          if (href === '#' || (href.startsWith('#') && !href.startsWith('#/') && !href.startsWith('#!'))) {
            continue; // 跳过普通锚点
          }
          
          let hrefWithoutAnchor = href;
          if (href.includes('#') && !href.startsWith('#')) {
            hrefWithoutAnchor = href.split('#')[0];
            // 如果分割后为空，跳过
            if (!hrefWithoutAnchor) continue;
          }
          
          // 处理相对URL
          let absoluteUrl = hrefWithoutAnchor;
          
          if (!hrefWithoutAnchor.startsWith('http://') && !hrefWithoutAnchor.startsWith('https://')) {
            // 处理以/开头的相对路径
            if (hrefWithoutAnchor.startsWith('/')) {
              absoluteUrl = `${this.baseUrl}${hrefWithoutAnchor}`;
            } else {
              // 处理其他相对路径
              const currentPathname = new URL(currentUrl).pathname;
              const currentDirPath = currentPathname.substring(0, currentPathname.lastIndexOf('/') + 1);
              absoluteUrl = new URL(hrefWithoutAnchor, `${this.baseUrl}${currentDirPath}`).href;
            }
          }
          
          // 规范化URL
          const cleanUrl = this.normalizeUrl(absoluteUrl);
          
          // 如果URL已经处理过，跳过
          if (seen.has(cleanUrl)) continue;
          seen.add(cleanUrl);
          
          // 检查URL是否被排除
          if (this.isUrlExcluded(cleanUrl)) {
            console.log(`URL被排除: ${cleanUrl}`);
            continue;
          }
          
          // 检查是否为外部链接
          let hostname;
          try {
            hostname = new URL(cleanUrl).hostname;
          } catch (error) {
            console.warn(`无法解析域名: ${cleanUrl}`);
            continue; // 跳过无效URL
          }
          
          // 检查是否为内部链接（同域或子域）
          const isInternalDomain = hostname === this.companyDomain || 
                                  hostname.endsWith('.' + this.companyDomain) ||
                                  this.companyDomain.endsWith('.' + hostname);
          
          if (isInternalDomain && 
              (cleanUrl.startsWith('http://') || cleanUrl.startsWith('https://'))) {
            links.push(cleanUrl);
          } else {
            console.log(`跳过外部链接: ${cleanUrl}, 域名: ${hostname}`);
          }
        } catch (error) {
          console.warn(`处理链接时出错: ${href}`, error);
        }
      }
    };
    
    // 先处理导航链接
    processLinks(navLinks);
    
    // 再处理所有其他链接
    $('a').each((_: number, link: any) => {
      const href = $(link).attr('href');
      if (href) processLinks([href]);
    });
    
    console.log(`共提取出 ${links.length} 个有效链接`);
    return links;
  }
  
  /**
   * 提取可下载资源URL
   * @param $ Cheerio实例
   * @param currentUrl 当前页面URL
   * @returns 下载资源URL数组
   */
  private extractDownloadUrls($: any, currentUrl: string): string[] {
    const downloadUrls: string[] = [];
    const seen = new Set<string>();
    
    // 查找所有下载链接
    $('a[href$=".pdf"], a[href$=".doc"], a[href$=".docx"], a[href$=".xls"], a[href$=".xlsx"], a[href$=".ppt"], a[href$=".pptx"], a[href$=".zip"], a[href$=".rar"]').each((index: number, link: any) => {
      const href = $(link).attr('href');
      if (!href) return;
      
      try {
        const absoluteUrl = new URL(href, currentUrl).href;
        if (!seen.has(absoluteUrl)) {
          seen.add(absoluteUrl);
          downloadUrls.push(absoluteUrl);
        }
      } catch (error) {
        console.warn('无法解析下载URL:', href);
      }
    });
    
    return downloadUrls;
  }
  
  /**
   * 根据关键词查找匹配的URL
   * @param keywords 关键词数组
   * @returns 匹配的URL数组
   */
  private findUrlsByKeywords(keywords: string[]): string[] {
    const matchedUrls: Set<string> = new Set();
    
    // 遍历已爬取的页面中的链接
    for (const page of this.pages) {
      for (const keyword of keywords) {
        const keywordLower = keyword.toLowerCase();
        
        // 检查URL
        if (page.url.toLowerCase().includes(keywordLower)) {
          matchedUrls.add(page.url);
        }
        
        // 检查标题
        if (page.title.toLowerCase().includes(keywordLower)) {
          matchedUrls.add(page.url);
        }
        
        // 检查页面内容 - 新增内容搜索
        if (page.content.toLowerCase().includes(keywordLower)) {
          matchedUrls.add(page.url);
        }
        
        // 检查页面中的链接
        for (const link of page.links) {
          if (link.toLowerCase().includes(keywordLower)) {
            matchedUrls.add(link);
          }
        }
      }
    }
    
    // 新增：检查常见SPA路由匹配
    if (this.config.usePuppeteer) {
      const baseUrl = this.baseUrl;
      // 构建常见的SPA路由列表
      for (const keyword of keywords) {
        // 创建可能的SPA路由路径
        const possiblePaths = [
          `${baseUrl}/#/${keyword}`,
          `${baseUrl}/#${keyword}`,
          `${baseUrl}/#!/${keyword}`,
          `${baseUrl}/#!${keyword}`,
          `${baseUrl}/#/pages/${keyword}`,
          `${baseUrl}/#/page/${keyword}`,
          `${baseUrl}/#/view/${keyword}`
        ];
        
        // 添加这些路径
        possiblePaths.forEach(path => matchedUrls.add(path));
      }
    }
    
    return Array.from(matchedUrls);
  }
  
  /**
   * 检查URL是否被排除
   * @param url 要检查的URL
   * @returns 是否应该排除
   */
  private isUrlExcluded(url: string): boolean {
    // 检查包含模式(如果配置了)
    if (this.config.includePatterns && this.config.includePatterns.length > 0) {
      const isIncluded = this.config.includePatterns.some(pattern => {
        const regex = new RegExp(pattern);
        return regex.test(url);
      });
      
      if (!isIncluded) return true;
    }
    
    // 检查排除模式
    if (this.config.excludePatterns) {
      const isExcluded = this.config.excludePatterns.some(pattern => {
        const regex = new RegExp(pattern);
        return regex.test(url);
      });
      
      if (isExcluded) return true;
    }
    
    return false;
  }
  
  /**
   * 标准化URL
   * @param url URL
   * @returns 标准化后的URL
   */
  private normalizeUrl(url: string): string {
    try {
      // 确保URL格式正确
      if (!url.startsWith('http://') && !url.startsWith('https://')) {
        url = 'https://' + url;
      }
      
      const parsedUrl = new URL(url);
      
      // 规范化路径
      let path = parsedUrl.pathname;
      
      // 不再强制添加尾部斜杠，保留原URL的路径格式
      // if (!path.endsWith('/')) path += '/';
      
      // 重建URL，去除不必要的部分
      return `${parsedUrl.protocol}//${parsedUrl.host}${path}${parsedUrl.search}`;
    } catch (error) {
      console.warn('URL格式无效，无法规范化:', url);
      // 如果无法解析，返回原始URL但确保它有协议前缀
      if (!url.startsWith('http://') && !url.startsWith('https://')) {
        return 'https://' + url;
      }
      return url;
    }
  }
  
  /**
   * 获取基础URL
   * @param url 完整URL
   * @returns 基础URL (协议 + 域名)
   */
  private getBaseUrl(url: string): string {
    try {
      // 确保URL格式正确
      if (!url.startsWith('http://') && !url.startsWith('https://')) {
        url = 'https://' + url;
      }
      
      const parsedUrl = new URL(url);
      return `${parsedUrl.protocol}//${parsedUrl.host}`;
    } catch (error) {
      console.warn('无法获取基础URL:', url);
      // 尝试一个基本的解析方案
      const match = url.match(/^(https?:\/\/[^\/]+)/i);
      if (match) return match[1];
      
      // 如果以上都失败，构建一个基本的URL
      if (!url.startsWith('http://') && !url.startsWith('https://')) {
        return 'https://' + url.split('/')[0];
      }
      
      // 分离协议和域名部分
      const parts = url.split('/');
      if (parts.length >= 3) {
        return parts[0] + '//' + parts[2];
      }
      
      return url;
    }
  }
  
  /**
   * 获取页面类型
   * @param url 页面URL
   * @param title 页面标题
   * @param $ Cheerio实例
   * @returns 页面类型
   */
  private getPageType(url: string, title: string, $: any): PageInfo['type'] {
    const urlLower = url.toLowerCase();
    const titleLower = title.toLowerCase();
    const bodyText = $('body').text().toLowerCase();
    
    // 检查每种页面类型的关键词
    for (const [type, keywords] of Object.entries(this.keywordMap)) {
      for (const keyword of keywords) {
        const keywordLower = keyword.toLowerCase();
        if (
          urlLower.includes(keywordLower) ||
          titleLower.includes(keywordLower) ||
          bodyText.includes(keywordLower)
        ) {
          return type as PageInfo['type'];
        }
      }
    }
    
    // 检查是否是首页
    if (
      url === this.baseUrl || 
      url === this.baseUrl + '/' ||
      url === this.baseUrl + '/index.html' ||
      url === this.baseUrl + '/index.php' ||
      url === this.baseUrl + '/home'
    ) {
      return 'home';
    }
    
    return 'other';
  }

  /**
   * 解析URL
   * @param baseUrl 基础URL
   * @param href 相对URL
   * @returns 解析后的完整URL
   */
  private resolveUrl(baseUrl: string, href: string): string | null {
    try {
      const parsedUrl = new URL(href, baseUrl);
      return parsedUrl.href;
    } catch (error) {
      console.warn('无法解析相对URL:', href, error);
      return null;
    }
  }
}

export default new WebsiteCrawlerService(); 