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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const ScraperService_1 = require("../services/ScraperService");
const axios_1 = __importDefault(require("axios"));
const WebsiteCrawlerService_1 = __importDefault(require("../services/WebsiteCrawlerService"));
const router = (0, express_1.Router)();
// 创建一个锁机制，确保同一时间只有一个爬虫实例在运行
let crawlerInProgress = false;
const crawlerQueue = [];
// 处理爬虫队列
const processCrawlerQueue = () => __awaiter(void 0, void 0, void 0, function* () {
    if (crawlerInProgress || crawlerQueue.length === 0)
        return;
    crawlerInProgress = true;
    const next = crawlerQueue.shift();
    if (!next) {
        crawlerInProgress = false;
        return;
    }
    try {
        console.log(`开始处理队列中的爬虫任务: ${next.url}`);
        const results = yield WebsiteCrawlerService_1.default.crawl(next.url, next.companyName || '', next.config);
        next.resolve(results);
    }
    catch (error) {
        console.error(`队列中的爬虫任务失败: ${next.url}`, error);
        next.reject(error);
    }
    finally {
        crawlerInProgress = false;
        // 处理队列中的下一个任务
        setTimeout(processCrawlerQueue, 1000);
    }
});
// 将爬虫任务添加到队列
const enqueueCrawlerTask = (url, companyName = '', config = {}) => {
    return new Promise((resolve, reject) => {
        console.log(`添加爬虫任务到队列: ${url}`);
        crawlerQueue.push({ resolve, reject, url, companyName, config });
        processCrawlerQueue();
    });
};
// Serper API配置
const SERPER_API_KEY = process.env.SERPER_API_KEY || 'b27fc0d9f8c15ac9af3af27e0d0968d89c775f5e';
const SERPER_API_URL = 'https://google.serper.dev/search';
const DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY || 'sk-e5e01e96a116406f8107e402a3da13ff';
// 百度百科爬虫路由
router.get('/baidu/:name', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const scraperService = new ScraperService_1.ScraperService(); // 为每个请求创建新的实例
    try {
        const { name } = req.params;
        console.log(`开始抓取百度百科: ${name}`);
        // 初始化爬虫服务
        yield scraperService.initDriver();
        const content = yield scraperService.scrapeBaiduBaike(name);
        console.log(`百度百科抓取成功，内容长度: ${content.length}`);
        res.json({
            success: true,
            data: content,
            source: 'baidu'
        });
    }
    catch (error) {
        console.error('百度百科抓取失败:', error);
        console.error('错误详情:', error.message);
        if (error.stack) {
            console.error('错误堆栈:', error.stack);
        }
        res.status(500).json({
            success: false,
            error: '百度百科抓取失败',
            details: error.message,
            source: 'baidu'
        });
    }
    finally {
        try {
            yield scraperService.close();
        }
        catch (e) {
            console.error('关闭爬虫服务失败:', e);
        }
    }
}));
// 维基百科爬虫路由
router.get('/wiki/:name', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const scraperService = new ScraperService_1.ScraperService(); // 为每个请求创建新的实例
    try {
        const { name } = req.params;
        console.log(`开始抓取维基百科: ${name}`);
        // 初始化爬虫服务
        yield scraperService.initDriver();
        const content = yield scraperService.scrapeWikipedia(name);
        console.log(`维基百科抓取成功，内容长度: ${content.length}`);
        res.json({
            success: true,
            data: content,
            source: 'wikipedia'
        });
    }
    catch (error) {
        console.error('维基百科抓取失败:', error);
        console.error('错误详情:', error.message);
        if (error.stack) {
            console.error('错误堆栈:', error.stack);
        }
        res.status(500).json({
            success: false,
            error: '维基百科抓取失败',
            details: error.message,
            source: 'wikipedia'
        });
    }
    finally {
        try {
            yield scraperService.close();
        }
        catch (e) {
            console.error('关闭爬虫服务失败:', e);
        }
    }
}));
// 添加百度百科爬取路由
router.get('/baike/:name', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        console.log(`开始爬取百度百科: ${req.params.name}`);
        const scraperService = new ScraperService_1.ScraperService();
        const result = yield scraperService.scrapeBaike(req.params.name);
        res.json({ content: result });
    }
    catch (error) {
        console.error('百度百科爬取失败:', error);
        if (error instanceof Error) {
            res.status(500).json({ error: error.message });
        }
        else {
            res.status(500).json({ error: '未知错误' });
        }
    }
}));
// 添加Serper API代理路由
router.post('/serper', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { q, gl, hl, num, searchType } = req.body;
        if (!q) {
            return res.status(400).json({
                success: false,
                error: '缺少搜索查询参数'
            });
        }
        console.log(`代理Serper API搜索请求: ${q}${searchType ? ', 类型: ' + searchType : ''}`);
        // 确定API端点
        let apiUrl = SERPER_API_URL;
        if (searchType === 'images') {
            apiUrl = SERPER_API_URL + '/images';
        }
        // 调用Serper API
        const response = yield axios_1.default.post(apiUrl, Object.assign({ q, gl: gl || 'cn', hl: hl || 'zh-cn', num: num || 5 }, (searchType && { searchType })), {
            headers: {
                'X-API-KEY': SERPER_API_KEY,
                'Content-Type': 'application/json'
            },
            timeout: 15000 // 15秒超时
        });
        // 返回搜索结果
        console.log(`Serper API搜索成功: ${q}, 返回数据长度:`, JSON.stringify(response.data).length);
        res.json(response.data);
    }
    catch (error) {
        console.error('Serper API搜索请求失败:', error.message);
        // 处理图片搜索的特殊情况
        if (req.body.searchType === 'images') {
            // 返回一个替代图片结果
            return res.json({
                images: [
                    {
                        imageUrl: 'https://via.placeholder.com/150',
                        title: '替代图片 (API调用失败)',
                        source: '系统生成',
                        originalWidth: 150,
                        originalHeight: 150
                    }
                ]
            });
        }
        // 返回通用错误响应
        res.status(500).json({
            success: false,
            error: 'Serper API调用失败',
            message: error.message,
            // 返回空结果，避免前端崩溃
            organic: [],
            relatedQuestions: []
        });
    }
}));
// 公司网站识别路由
router.post('/company/website', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    try {
        const { companyName } = req.body;
        if (!companyName) {
            return res.status(400).json({
                success: false,
                error: '缺少公司名称参数'
            });
        }
        console.log(`开始查找公司官网: ${companyName}`);
        // 调用Serper API搜索公司官网
        const response = yield axios_1.default.post(SERPER_API_URL, {
            q: `${companyName} 官网`,
            gl: 'cn',
            hl: 'zh-cn',
            num: 5
        }, {
            headers: {
                'X-API-KEY': SERPER_API_KEY,
                'Content-Type': 'application/json'
            },
            timeout: 15000 // 15秒超时
        });
        // 提取第一个有效结果的链接作为官网
        let websiteUrl = '';
        if (((_b = (_a = response.data) === null || _a === void 0 ? void 0 : _a.organic) === null || _b === void 0 ? void 0 : _b.length) > 0) {
            // 过滤掉百科、知乎等非官网链接
            const filteredResults = response.data.organic.filter((result) => {
                var _a;
                const link = ((_a = result.link) === null || _a === void 0 ? void 0 : _a.toLowerCase()) || '';
                return !link.includes('baike.baidu.com') &&
                    !link.includes('wikipedia.org') &&
                    !link.includes('zhihu.com') &&
                    !link.includes('bilibili.com') &&
                    !link.includes('douyin.com') &&
                    !link.includes('weibo.com');
            });
            if (filteredResults.length > 0) {
                websiteUrl = filteredResults[0].link;
            }
        }
        if (!websiteUrl) {
            return res.status(404).json({
                success: false,
                error: '未找到公司官网',
                message: `无法找到 ${companyName} 的官方网站`
            });
        }
        console.log(`找到公司官网: ${websiteUrl}`);
        res.json({
            success: true,
            website: websiteUrl
        });
    }
    catch (error) {
        console.error('查找公司官网失败:', error);
        res.status(500).json({
            success: false,
            error: '查找公司官网失败',
            message: error.message
        });
    }
}));
// 网站爬虫路由
router.post('/website', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { url, companyName, config } = req.body;
        if (!url) {
            return res.status(400).json({
                success: false,
                message: '请提供网站URL',
                data: null
            });
        }
        console.log(`开始爬取网站: ${url}, 公司: ${companyName || '未指定'}`);
        // 爬取网站 - 修改：添加默认SPA处理支持
        const enhancedConfig = Object.assign(Object.assign({}, config), { usePuppeteer: (config === null || config === void 0 ? void 0 : config.usePuppeteer) !== false, puppeteerTimeout: (config === null || config === void 0 ? void 0 : config.puppeteerTimeout) || 30000, maxPages: (config === null || config === void 0 ? void 0 : config.maxPages) || 200, maxDepth: (config === null || config === void 0 ? void 0 : config.maxDepth) || 3, concurrentRequests: (config === null || config === void 0 ? void 0 : config.concurrentRequests) || 3 // 控制并发请求数
         });
        const startTime = Date.now();
        const results = yield enqueueCrawlerTask(url, companyName, enhancedConfig);
        // 对结果按 url 去重
        const uniqueMap = new Map();
        results.forEach(page => uniqueMap.set(page.url, page));
        const uniquePages = Array.from(uniqueMap.values());
        const endTime = Date.now();
        const processingTime = ((endTime - startTime) / 1000).toFixed(2);
        // 分析SPA页面
        const spaPages = uniquePages.filter((page) => page.url.includes('#/') || page.url.includes('#!')).length;
        console.log(`爬取完成，获取到 ${results.length} 个页面，其中SPA页面: ${spaPages}，耗时: ${processingTime}秒`);
        // 返回结果
        res.status(200).json({
            success: true,
            message: `成功爬取网站: ${url}`,
            data: {
                pages: uniquePages,
                meta: {
                    pageCount: uniquePages.length,
                    spaCount: spaPages,
                    processingTime
                }
            }
        });
    }
    catch (error) {
        console.error('爬取网站失败:', error);
        // 返回错误信息
        res.status(500).json({
            success: false,
            message: `爬取网站失败: ${error.message || '未知错误'}`,
            data: null
        });
    }
}));
// 直接爬取网站路由 - 强化版
router.post('/website/direct', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { url, companyName, config } = req.body;
        if (!url) {
            return res.status(400).json({
                success: false,
                message: '请提供网站URL',
                data: null
            });
        }
        console.log(`开始直接爬取网站(强化版): ${url}, 公司: ${companyName || '未指定'}`);
        // 确保配置使用Puppeteer
        const enhancedConfig = Object.assign(Object.assign({}, config), { usePuppeteer: true, puppeteerTimeout: (config === null || config === void 0 ? void 0 : config.puppeteerTimeout) || 30000, maxRetries: 3, concurrentRequests: (config === null || config === void 0 ? void 0 : config.concurrentRequests) || 3, maxPages: (config === null || config === void 0 ? void 0 : config.maxPages) || 200, maxDepth: (config === null || config === void 0 ? void 0 : config.maxDepth) || 3, requestDelay: (config === null || config === void 0 ? void 0 : config.requestDelay) || 500 // 更合理的请求间隔
         });
        // 爬取网站
        const startTime = Date.now();
        const results = yield enqueueCrawlerTask(url, companyName, enhancedConfig);
        // 去重
        const uniqueMap2 = new Map();
        results.forEach(page => uniqueMap2.set(page.url, page));
        const uniquePages2 = Array.from(uniqueMap2.values());
        const endTime = Date.now();
        const processingTime = ((endTime - startTime) / 1000).toFixed(2);
        // 分析SPA页面
        const spaPages2 = uniquePages2.filter((page) => page.url.includes('#/') || page.url.includes('#!')).length;
        console.log(`直接爬取完成，获取到 ${results.length} 个页面，其中SPA页面: ${spaPages2}，耗时: ${processingTime}秒`);
        // 返回结果
        res.status(200).json({
            success: true,
            message: `成功直接爬取网站: ${url}`,
            data: {
                pages: uniquePages2,
                meta: {
                    pageCount: uniquePages2.length,
                    spaCount: spaPages2,
                    processingTime,
                    enhanced: true
                }
            }
        });
    }
    catch (error) {
        console.error('直接爬取网站失败:', error);
        // 返回错误信息
        res.status(500).json({
            success: false,
            message: `直接爬取网站失败: ${error.message || '未知错误'}`,
            data: null
        });
    }
}));
// 备用爬取网站路由 - 最强版
router.post('/website/backup', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { url, companyName, config, forceUsePuppeteer } = req.body;
        if (!url) {
            return res.status(400).json({
                success: false,
                message: '请提供网站URL',
                data: null
            });
        }
        console.log(`开始备用爬取网站(最强版): ${url}, 公司: ${companyName || '未指定'}`);
        // 使用最强配置
        const ultimateConfig = Object.assign(Object.assign({}, config), { usePuppeteer: forceUsePuppeteer === false ? false : true, puppeteerTimeout: (config === null || config === void 0 ? void 0 : config.puppeteerTimeout) || 45000, maxRetries: 5, concurrentRequests: 2, requestDelay: (config === null || config === void 0 ? void 0 : config.requestDelay) || 800, respectRobotsTxt: false, maxPages: (config === null || config === void 0 ? void 0 : config.maxPages) || 300, maxDepth: (config === null || config === void 0 ? void 0 : config.maxDepth) || 4, 
            // 添加这些配置，确保爬取所有SPA路由
            ensureCrawlAllSpaRoutes: true, skipDuplicateSpaRoutes: false // 不跳过重复的SPA路由
         });
        // 爬取网站
        const startTime2 = Date.now();
        const results3 = yield enqueueCrawlerTask(url, companyName, ultimateConfig);
        // 去重
        const uniqueMap3 = new Map();
        results3.forEach(page => uniqueMap3.set(page.url, page));
        const uniquePages3 = Array.from(uniqueMap3.values());
        const endTime3 = Date.now();
        const processingTime3 = ((endTime3 - startTime2) / 1000).toFixed(2);
        // 分析SPA页面
        const spaPages3 = uniquePages3.filter((page) => page.url.includes('#/') || page.url.includes('#!')).length;
        console.log(`备用爬取完成，获取到 ${uniquePages3.length} 个页面，其中SPA页面: ${spaPages3}，耗时: ${processingTime3}秒`);
        // 如果有SPA页面，输出它们的信息
        if (spaPages3 > 0) {
            console.log(`SPA页面列表:`);
            uniquePages3.filter((page) => page.url.includes('#/') || page.url.includes('#!')).forEach((page, index) => {
                console.log(`${index + 1}. ${page.title} - ${page.url}`);
            });
        }
        // 返回结果
        res.status(200).json({
            success: true,
            message: `成功备用爬取网站: ${url}`,
            data: {
                pages: uniquePages3,
                meta: {
                    pageCount: uniquePages3.length,
                    spaCount: spaPages3,
                    processingTime: processingTime3,
                    ultimate: true
                }
            }
        });
    }
    catch (error) {
        console.error('备用爬取网站失败:', error);
        // 返回错误信息
        res.status(500).json({
            success: false,
            message: `备用爬取网站失败: ${error.message || '未知错误'}`,
            data: null
        });
    }
}));
// 获取单个页面内容路由
router.get('/page', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { url } = req.query;
        // 参数验证
        if (!url || typeof url !== 'string') {
            return res.status(400).json({
                success: false,
                message: '请提供有效的URL参数',
                data: null
            });
        }
        console.log(`获取单个页面内容: ${url}`);
        // 配置为仅爬取首页
        const config = {
            maxPages: 1,
            maxDepth: 0
        };
        // 爬取页面
        const results = yield WebsiteCrawlerService_1.default.crawl(url, '', config);
        // 返回结果
        if (results.length > 0) {
            res.status(200).json({
                success: true,
                message: '成功获取页面内容',
                data: results[0]
            });
        }
        else {
            res.status(404).json({
                success: false,
                message: '无法获取页面内容',
                data: null
            });
        }
    }
    catch (error) {
        console.error('获取页面内容失败:', error);
        // 返回错误信息
        res.status(500).json({
            success: false,
            message: `获取页面内容失败: ${error.message || '未知错误'}`,
            data: null
        });
    }
}));
// 企业360°综合评估路由：分多步提取各节模板数据
router.post('/enterprise360', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b, _c;
    console.log(`enterprise360: 请求开始, body=${JSON.stringify(req.body).slice(0, 100)}`);
    try {
        const { companyName, pages: clientPages } = req.body;
        console.log(`enterprise360: companyName=${companyName}, clientPagesProvided=${Array.isArray(clientPages) ? clientPages.length : 0}`);
        if (!companyName) {
            return res.status(400).json({ success: false, error: '缺少 companyName 参数' });
        }
        // 1. 确定要使用的页面列表
        let pages;
        if (clientPages && Array.isArray(clientPages) && clientPages.length > 0) {
            // 前端已传入爬取结果，直接使用
            pages = clientPages;
            console.log(`enterprise360: 使用前端提供的页面列表, count=${pages.length}`);
        }
        else {
            console.log('enterprise360: 无前端页面列表，开始官网查找并爬取');
            // 未提供页面列表，使用Serper API查找官网并爬取网站内容
            // 使用 Serper API 查找公司官网
            const searchResp = yield axios_1.default.post(SERPER_API_URL, { q: `${companyName} 官网`, gl: 'cn', hl: 'zh-cn', num: 5 }, { headers: { 'X-API-KEY': SERPER_API_KEY, 'Content-Type': 'application/json' }, timeout: 15000 });
            let websiteUrl = '';
            if (((_b = (_a = searchResp.data) === null || _a === void 0 ? void 0 : _a.organic) === null || _b === void 0 ? void 0 : _b.length) > 0) {
                const filtered = searchResp.data.organic.filter((r) => {
                    const link = (r.link || '').toLowerCase();
                    return !link.includes('baike.baidu.com') && !link.includes('wikipedia.org') && !link.includes('zhihu.com');
                });
                if (filtered.length > 0) {
                    websiteUrl = filtered[0].link;
                }
            }
            if (!websiteUrl) {
                console.log('enterprise360: 未找到官网, 返回404');
                return res.status(404).json({ success: false, error: '未找到公司官网' });
            }
            // 2. 爬取公司网站内容
            console.log(`enterprise360: 开始爬取网站内容: ${websiteUrl}`);
            const config = { maxPages: 50, maxDepth: 3, usePuppeteer: true, puppeteerTimeout: 15000, concurrentRequests: 3 };
            const rawPages = yield enqueueCrawlerTask(websiteUrl, companyName, config);
            const uniqueMap = new Map();
            rawPages.forEach(page => uniqueMap.set(page.url, page));
            pages = Array.from(uniqueMap.values());
            console.log(`enterprise360: 爬取完成, 页面数=${pages.length}`);
        }
        // 3. 使用 DeepSeek 一次性提取所有章节信息
        console.log('enterprise360: 调用DeepSeek进行全量提取');
        const sections = [
            { key: 'basicInfo', title: '公司基础信息', fields: 'company_name, legal_entity_type, listed_status, established_date, major_shareholders, equity_structure, headquarters_and_branches, business_scope, development_milestones, concept_stocks, company_concepts' },
            // { key: 'international', title: '国际化程度', fields: 'overseas_presence, localization_strategies, international_compliance, cross_cultural_management, fx_risk_management, overseas_revenue_share' },
            // { key: 'industryInfluence', title: '行业影响力', fields: 'standards_participation, awards_and_rankings, thought_leadership_publications, industry_association_role, policy_advocacy' },
            // { key: 'strategyCulture', title: '战略与企业文化', fields: 'vision_and_mission, core_values, corporate_culture_elements, strategic_roadmap, historical_strategy_changes, swot_strengths, swot_weaknesses, swot_opportunities, swot_threats, strategic_goals_3_5_years' },
            // { key: 'governance', title: '公司治理与组织', fields: 'board_members, board_committees, independent_directors, governance_rating, executive_team, org_chart, decision_process, internal_controls' },
            // { key: 'finance', title: '财务状况', fields: 'revenue, net_profit, operating_cash_flow, debt_ratio, roe, liquidity_ratios, financial_trends, financial_forecast, capital_operations, financial_risks' },
            // { key: 'industryMetrics', title: '行业特定指标', fields: 'industry_specific_metrics' },
            // { key: 'marketCompetitiveness', title: '市场与竞争', fields: 'industry_size_and_growth, market_share, market_segmentation, market_trends, customer_acquisition_cost, cltv, customer_distribution, customer_satisfaction, customer_retention_rate, competitors_comparison' },
            // { key: 'strategyMAndA', title: '战略合作与并购', fields: 'key_partners, m_and_a_projects, integration_effect, synergy_quantification' },
            // { key: 'businessModel', title: '商业模式', fields: 'value_propositions, customer_segments, channels, customer_relationships, revenue_streams, cost_structure, key_resources, key_activities, key_partnerships, profitability_model' },
            { key: 'productsServices', title: '产品与服务', fields: 'core_products_and_services, product_lifecycle, channels_and_customers, rd_investment, product_feedback' },
            // { key: 'operationsSupplyChain', title: '运营与供应链', fields: 'production_process, supply_chain_network, supplier_concentration, capacity_utilization, quality_and_cost_control' },
            // { key: 'techInnovation', title: '技术与创新', fields: 'r_and_d_ratio, patents_and_results, innovation_partners, technology_roadmap, competitive_barriers' },
            // { key: 'ipManagement', title: '知识产权管理', fields: 'patents, trademarks, copyrights, trade_secrets' },
            // { key: 'digitalInfo', title: '数字化与信息化', fields: 'core_it_systems, data_analysis, digital_transformation_plan, digital_maturity, emerging_tech_adoption' },
            // { key: 'aiApplications', title: 'AI在企业的应用', fields: 'ai_application_areas, ai_implementation_status, ai_impact_on_performance, ai_challenges_and_solutions, ai_future_plans' },
            // { key: 'brandMarketing', title: '品牌与营销', fields: 'brand_positioning, brand_strategy, brand_equity, loyalty_programs, digital_marketing, crisis_management' },
            // { key: 'hr', title: '人力资源', fields: 'employee_count_and_structure, training_and_promotion, employee_satisfaction, turnover_rate, succession_planning' },
            // { key: 'esg', title: 'ESG与可持续发展', fields: 'environmental_indicators, social_responsibility, governance_transparency, esg_rating' },
            // { key: 'riskManagement', title: '风险管理', fields: 'risk_list, risk_matrix, risk_monitoring, historical_risk_events, contingency_plan' },
            // { key: 'compliance', title: '合规与法律', fields: 'regulatory_compliance, litigation_and_penalties, data_security, compliance_training' },
            // { key: 'futureOutlook', title: '未来展望', fields: 'industry_trends, next_strategic_focus, key_success_factors, scenario_analysis' }
        ];
        const combinedFields = sections.map(sec => sec.fields).join(', ');
        const combinedPrompt = `请根据《企业360°综合评估报告》所有章节的模板字段 ${combinedFields}，从以下网页内容中一次性提取完整信息并返回JSON：\n\n${pages.map(p => p.content).join('\n\n')}`;
        const combinedResp = yield axios_1.default.post('https://api.deepseek.com/v1/chat/completions', {
            model: 'deepseek-chat',
            messages: [
                { role: 'system', content: '你是一位企业分析专家，请一次性提取所有章节字段并以JSON格式返回完整结果，不要额外说明。' },
                { role: 'user', content: combinedPrompt }
            ],
            temperature: 0.2,
            max_tokens: 4000,
            response_format: { type: 'json_object' }
        }, {
            headers: { 'Authorization': `Bearer ${DEEPSEEK_API_KEY}`, 'Content-Type': 'application/json' }
        });
        let results;
        try {
            results = JSON.parse(combinedResp.data.choices[0].message.content);
            console.log('enterprise360: DeepSeek 全量提取返回成功');
        }
        catch (_d) {
            results = combinedResp.data.choices[0].message.content;
            console.log('enterprise360: DeepSeek 返回内容非JSON，直接赋值');
        }
        // 4. 在循环前定义中文搜索关键词映射
        const searchTermsMap = {
            basicInfo: '公司名称 法律实体类型 上市状态 成立时间 主要股东及持股比例 股权结构 总部及分支机构 核心业务范围及营收占比 发展历程与里程碑 概念股 公司所属概念',
            // international: '海外分支机构运营数据 本地化策略成效 国际认证详情 跨文化管理评估 外汇风险管理策略 海外营收占比',
            // industryInfluence: '标准制定参与度 奖项与排名详情 行业影响力内容产出 行业协会职务 政策倡导案例',
            // strategyCulture: '愿景与使命 核心价值观 企业文化具体元素 战略实施阶段与时间表 历史战略调整及原因 SWOT 优势 劣势 机会 威胁 未来3-5年战略目标',
            // governance: '董事会成员与背景 董事会下属委员会 独立董事比例及背景 治理透明度评分 高管团队成员与背景 组织架构图 决策流程说明 内部控制与激励机制',
            // finance: '营业收入 净利润 经营现金流 资产负债率 ROE 流动比率 速动比率 近3-5年财务数据对比 未来3年营收利润预测 资本运作情况 财务风险与应对',
            // industryMetrics: '行业专属指标',
            // marketCompetitiveness: '行业规模与增速 市场份额 区域产品线市场表现 市场发展趋势 获客成本 客户生命周期价值 客户地域行业分布 客户满意度及趋势 客户留存率 主要竞争对手对比',
            // strategyMAndA: '合作伙伴合作成效 并购项目财务表现 整合效果评估 协同效应量化值',
            // businessModel: '价值主张 客户细分及占比 渠道 客户关系 收入来源及占比 成本结构分析 关键资源 关键活动 关键合作伙伴 盈利模式',
            productsServices: '核心产品和服务详情 产品生命周期管理 渠道与客户画像 研发投入及占比 用户评价 NPS值',
            // operationsSupplyChain: '生产服务流程图 供应链网络示意图 供应商集中度 产能利用率 质量与成本控制体系',
            // techInnovation: '研发投入占比 专利详情及商业价值 创新合作机构 技术发展路线图 技术壁垒分析',
            // ipManagement: '专利清单及价值 商标注册情况 著作权登记 商业秘密保护机制',
            // digitalInfo: '核心系统及供应商 数据分析能力评估 数字化转型路线图 数字化成熟度等级 新兴技术应用场景',
            // aiApplications: 'AI应用领域 AI项目实施状态 AI对企业绩效影响 AI应用挑战与解决方案 企业未来AI应用规划',
            // brandMarketing: '品牌定位演进史 品牌传播策略 品牌价值评估 忠诚度计划效果 数字化营销效果指标 危机公关响应记录',
            // hr: '员工结构（学历职级） 培训晋升数据 员工满意度 员工流失率 继任计划实施情况',
            // esg: '环境指标 能耗 回收率 社会责任项目成效 治理透明度评分 第三方ESG评级',
            // riskManagement: '风险清单 风险类型 概率 风险矩阵 风险监控指标 历史风险事件 应急预案',
            // compliance: '法规遵循审计结果 诉讼处罚详情 数据安全措施 合规培训覆盖率',
            // futureOutlook: '行业趋势预测 战略重点资源分配 成功要素分析 场景分析预案'
        };
        for (const sec of sections) {
            console.log(`enterprise360: 处理章节 ${sec.key}`);
            const secData = results[sec.key];
            const isEmpty = secData == null || (Array.isArray(secData) && secData.length === 0) || (typeof secData === 'object' && Object.keys(secData).length === 0);
            if (isEmpty) {
                console.log(`enterprise360: 章节 ${sec.key} 数据为空，使用Serper补充信息`);
                const keywords = searchTermsMap[sec.key] || sec.fields;
                const serperResp = yield axios_1.default.post(SERPER_API_URL, { q: `${companyName} ${sec.title} ${keywords}`, gl: 'cn', hl: 'zh-cn', num: 5 }, {
                    headers: { 'X-API-KEY': SERPER_API_KEY, 'Content-Type': 'application/json' }, timeout: 15000
                });
                const extraContent = ((_c = serperResp.data.organic) === null || _c === void 0 ? void 0 : _c.map((r) => r.snippet || '').join('\n')) || '';
                const secPrompt = `请根据"${sec.title}"字段模板 ${sec.fields}，从以下网页内容和补充信息中提取对应字段并返回JSON：\n\n网页内容：${pages.map(p => p.content).join('\n\n')}\n\n补充信息：${extraContent}`;
                const secResp = yield axios_1.default.post('https://api.deepseek.com/v1/chat/completions', {
                    model: 'deepseek-chat',
                    messages: [
                        { role: 'system', content: `你是一位企业分析专家，请提取${sec.title}字段并以JSON格式返回结果，不要额外说明。` },
                        { role: 'user', content: secPrompt }
                    ],
                    temperature: 0.2,
                    max_tokens: 1200,
                    response_format: { type: 'json_object' }
                }, {
                    headers: { 'Authorization': `Bearer ${DEEPSEEK_API_KEY}`, 'Content-Type': 'application/json' }
                });
                try {
                    results[sec.key] = JSON.parse(secResp.data.choices[0].message.content);
                    console.log(`enterprise360: 章节 ${sec.key} 补充提取成功`);
                }
                catch (_e) {
                    results[sec.key] = secResp.data.choices[0].message.content;
                    console.log(`enterprise360: 章节 ${sec.key} 补充提取非JSON，直接赋值`);
                }
            }
        }
        console.log(`enterprise360: 完成所有章节处理，返回结果 keys=${Object.keys(results).join(',')}`);
        return res.json({ success: true, data: results });
    }
    catch (error) {
        console.error('enterprise360: 运行失败', error);
        return res.status(500).json({ success: false, error: error.message });
    }
}));
exports.default = router;
