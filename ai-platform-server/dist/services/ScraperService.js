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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ScraperService = void 0;
const selenium_webdriver_1 = require("selenium-webdriver");
const chrome_1 = __importDefault(require("selenium-webdriver/chrome"));
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const axios_1 = __importDefault(require("axios"));
const cheerio = __importStar(require("cheerio"));
// 添加请求重试机制
async function withRetry(fn, retries = 3, delay = 2000, errorMessage = '操作失败') {
    let lastError;
    for (let attempt = 1; attempt <= retries; attempt++) {
        try {
            return await fn();
        }
        catch (error) {
            lastError = error;
            console.error(`${errorMessage} (尝试 ${attempt}/${retries}):`, error);
            if (attempt < retries) {
                console.log(`${delay / 1000}秒后重试...`);
                await new Promise(resolve => setTimeout(resolve, delay));
            }
        }
    }
    throw lastError;
}
// 添加axio请求头帮助函数
function getHttpHeaders() {
    return {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/123.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8',
        'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8',
        'Cache-Control': 'no-cache',
        'Pragma': 'no-cache'
    };
}
class ScraperService {
    constructor() {
        this.driver = null;
    }
    async initDriver() {
        if (!this.driver) {
            try {
                console.log('初始化 Chrome WebDriver...');
                const chromeOptions = {
                    'args': [
                        '--headless=new', // 使用新版无头模式
                        '--no-sandbox',
                        '--disable-dev-shm-usage',
                        '--disable-gpu',
                        '--window-size=1920,1080',
                        '--disable-notifications',
                        '--disable-infobars',
                        '--disable-extensions',
                        '--disable-software-rasterizer',
                        '--ignore-certificate-errors',
                        '--remote-debugging-port=0', // 使用动态端口
                        '--disable-web-security',
                        '--allow-running-insecure-content',
                        '--disable-background-networking',
                        '--disable-background-timer-throttling',
                        '--disable-backgrounding-occluded-windows',
                        '--disable-breakpad',
                        '--disable-client-side-phishing-detection',
                        '--disable-component-update',
                        '--disable-default-apps',
                        '--disable-hang-monitor',
                        '--disable-popup-blocking',
                        '--disable-prompt-on-repost',
                        '--disable-sync',
                        '--force-color-profile=srgb',
                        '--metrics-recording-only',
                        '--no-first-run',
                        '--password-store=basic',
                        '--use-mock-keychain',
                        '--user-agent=Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/123.0.0.0 Safari/537.36',
                        '--disable-blink-features=AutomationControlled'
                    ],
                    'excludeSwitches': ['enable-automation'],
                    'binary': process.platform === 'darwin' ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' : undefined
                };
                // 设置 ChromeDriver 路径
                const chromeDriverPath = require('chromedriver').path;
                console.log('ChromeDriver 路径:', chromeDriverPath);
                const service = new chrome_1.default.ServiceBuilder(chromeDriverPath);
                console.log('正在创建 WebDriver 实例...');
                this.driver = await new selenium_webdriver_1.Builder()
                    .forBrowser('chrome')
                    .setChromeService(service)
                    .withCapabilities({
                    'browserName': 'chrome',
                    'goog:chromeOptions': chromeOptions
                })
                    .build();
                // 设置页面加载超时
                await this.driver.manage().setTimeouts({
                    implicit: 10000,
                    pageLoad: 60000, // 增加超时时间
                    script: 30000
                });
                // 添加隐藏自动化特征
                await this.driver.executeScript("Object.defineProperty(navigator, 'webdriver', {get: () => undefined})");
                console.log('Chrome WebDriver 初始化成功');
                return this.driver;
            }
            catch (error) {
                console.error('Chrome WebDriver 初始化失败:', error);
                if (error.stack) {
                    console.error('错误堆栈:', error.stack);
                }
                throw new Error(`无法初始化 Chrome WebDriver: ${error.message || '未知错误'}`);
            }
        }
        return this.driver;
    }
    async takeScreenshot(driver, name) {
        try {
            const screenshot = await driver.takeScreenshot();
            const screenshotPath = path_1.default.join(__dirname, '..', '..', 'screenshots');
            if (!fs_1.default.existsSync(screenshotPath)) {
                fs_1.default.mkdirSync(screenshotPath, { recursive: true });
            }
            fs_1.default.writeFileSync(path_1.default.join(screenshotPath, `${name}-${Date.now()}.png`), screenshot, 'base64');
            console.log(`截图已保存: ${name}.png`);
        }
        catch (error) {
            console.error('截图失败:', error);
        }
    }
    async scrapeBaiduBaike(companyName) {
        // 直接使用axios获取百度百科内容
        try {
            console.log(`使用axios直接请求百度百科: ${companyName}`);
            const response = await withRetry(() => axios_1.default.get(`https://baike.baidu.com/item/${encodeURIComponent(companyName)}`, {
                headers: getHttpHeaders(),
                timeout: 15000, // 减少超时时间，快速失败
                maxRedirects: 5 // 允许重定向
            }), 3, // 重试3次
            2000, // 每次重试间隔2秒
            '百度百科请求失败');
            console.log(`百度百科页面请求成功，状态码: ${response.status}`);
            const $ = cheerio.load(response.data);
            // 移除无关元素
            $('.before-content').remove();
            $('.side-content').remove();
            $('.lemmaWgt-promotion-vbaike').remove();
            $('.lemmaWgt-promotion-slide').remove();
            $('.lemmaWgt-sideRecommend').remove();
            $('.lemma-catalog').remove();
            $('.album-list').remove();
            $('.rs-container-foot').remove();
            $('script').remove();
            $('style').remove();
            $('.lemmaWgt-searchHeader').remove();
            // 提取内容
            let content = '';
            // 提取标题
            const title = $('h1.lemmaTitle').text().trim();
            if (title) {
                content += `标题: ${title}\n\n`;
            }
            // 提取摘要
            const summary = $('.lemma-summary').text().trim();
            if (summary) {
                content += `摘要: ${summary}\n\n`;
            }
            // 提取基本信息表格
            const basicInfo = {};
            const basicInfoRows = $('.basic-info tr');
            basicInfoRows.each((_, row) => {
                const name = $(row).find('th').text().trim();
                const value = $(row).find('td').text().trim();
                if (name && value) {
                    basicInfo[name] = value;
                }
            });
            if (Object.keys(basicInfo).length > 0) {
                content += `基本信息:\n`;
                for (const [key, value] of Object.entries(basicInfo)) {
                    content += `${key}: ${value}\n`;
                }
                content += '\n';
            }
            // 提取所有章节和内容
            const sections = [];
            let currentTitle = '';
            let currentContent = [];
            // 获取所有标题和段落
            $('.para-title, .para').each((_, el) => {
                if ($(el).hasClass('para-title')) {
                    // 如果有之前的内容，保存它
                    if (currentTitle || currentContent.length > 0) {
                        sections.push({
                            title: currentTitle,
                            content: [...currentContent]
                        });
                    }
                    // 开始一个新章节
                    const titleText = $(el).text().trim().replace(/\[\d+\]/g, '');
                    currentTitle = titleText;
                    currentContent = [];
                }
                else if ($(el).hasClass('para')) {
                    const paraText = $(el).text().trim();
                    if (paraText) {
                        currentContent.push(paraText);
                    }
                }
            });
            // 添加最后一个章节
            if (currentTitle || currentContent.length > 0) {
                sections.push({
                    title: currentTitle,
                    content: currentContent
                });
            }
            // 如果没有找到结构化章节，尝试获取所有段落
            if (sections.length === 0) {
                const allParagraphs = $('.para').map((_, el) => $(el).text().trim()).get().filter(p => p.length > 0);
                if (allParagraphs.length > 0) {
                    sections.push({
                        title: '',
                        content: allParagraphs
                    });
                }
            }
            // 格式化输出所有章节
            for (const section of sections) {
                if (section.title) {
                    content += `【${section.title}】\n`;
                }
                if (section.content.length > 0) {
                    content += section.content.join('\n\n') + '\n\n';
                }
            }
            // 如果没有提取到结构化内容，获取所有文本
            if (!content || content.length < 100) {
                console.log('未能通过结构化方式提取内容，获取所有可见文本');
                content = $('.main-content').text().trim() || $('body').text().trim();
            }
            // 清理文本
            content = this.cleanText(content);
            console.log(`成功提取百度百科内容，长度: ${content.length}字符`);
            return content;
        }
        catch (axiosError) {
            console.error('使用axios获取百度百科内容失败:', axiosError);
            console.log('尝试使用WebDriver获取百度百科内容');
            // 如果axios方法失败，回退到使用WebDriver
            let driver = null;
            try {
                console.log(`开始使用WebDriver抓取百度百科: ${companyName}`);
                driver = await this.initDriver();
                // 访问百度百科页面
                await withRetry(async () => {
                    const searchUrl = `https://baike.baidu.com/item/${encodeURIComponent(companyName)}`;
                    console.log(`访问百度百科: ${searchUrl}`);
                    await driver.get(searchUrl);
                    await driver.wait(selenium_webdriver_1.until.elementLocated(selenium_webdriver_1.By.css('.main-content')), 10000);
                    await driver.sleep(2000);
                }, 3, 2000, '访问百度百科失败');
                await this.takeScreenshot(driver, 'baidu-page');
                // 获取页面内容
                const pageSource = await driver.getPageSource();
                const $ = cheerio.load(pageSource);
                // 清理页面
                $('.before-content').remove();
                $('.side-content').remove();
                $('.lemmaWgt-promotion-vbaike').remove();
                $('.lemmaWgt-promotion-slide').remove();
                $('.lemmaWgt-sideRecommend').remove();
                $('.lemma-catalog').remove();
                $('.rs-container-foot').remove();
                $('script').remove();
                $('style').remove();
                $('.lemmaWgt-searchHeader').remove();
                // 提取内容
                let content = '';
                // 提取标题
                const title = $('h1.lemmaTitle').text().trim();
                if (title) {
                    content += `标题: ${title}\n\n`;
                }
                // 提取摘要
                const summary = $('.lemma-summary').text().trim();
                if (summary) {
                    content += `摘要: ${summary}\n\n`;
                }
                // 提取基本信息表格
                const basicInfo = {};
                const basicInfoRows = $('.basic-info tr');
                basicInfoRows.each((_, row) => {
                    const name = $(row).find('th').text().trim();
                    const value = $(row).find('td').text().trim();
                    if (name && value) {
                        basicInfo[name] = value;
                    }
                });
                if (Object.keys(basicInfo).length > 0) {
                    content += `基本信息:\n`;
                    for (const [key, value] of Object.entries(basicInfo)) {
                        content += `${key}: ${value}\n`;
                    }
                    content += '\n';
                }
                // 提取所有章节和内容
                $('.para-title h2, .para-title h3, .para').each((_, el) => {
                    if ($(el).is('h2') || $(el).is('h3')) {
                        content += `【${$(el).text().trim().replace(/\[\d+\]/g, '')}】\n`;
                    }
                    else if ($(el).hasClass('para')) {
                        const text = $(el).text().trim();
                        if (text) {
                            content += `${text}\n\n`;
                        }
                    }
                });
                // 如果没有内容，则获取整个正文区域
                if (!content || content.length < 100) {
                    content = $('.main-content').text().trim();
                }
                // 如果仍然没有内容，获取整个页面文本
                if (!content || content.length < 100) {
                    content = $('body').text().trim();
                }
                // 清理内容
                content = this.cleanText(content);
                console.log(`成功提取百度百科内容，长度: ${content.length}字符`);
                return content;
            }
            catch (seleniumError) {
                console.error('WebDriver获取百度百科内容失败:', seleniumError);
                throw new Error(`百度百科内容获取失败: ${seleniumError.message}`);
            }
            finally {
                if (driver) {
                    try {
                        await driver.quit();
                        this.driver = null;
                    }
                    catch (quitError) {
                        console.error('关闭WebDriver失败:', quitError);
                    }
                }
            }
        }
    }
    async scrapeWikipedia(companyName) {
        // 使用axios直接请求维基百科
        try {
            console.log(`使用axios直接请求维基百科: ${companyName}`);
            // 尝试直接请求中文维基百科
            const response = await withRetry(() => axios_1.default.get(`https://zh.wikipedia.org/wiki/${encodeURIComponent(companyName)}`, {
                headers: getHttpHeaders(),
                timeout: 15000,
                maxRedirects: 5
            }), 2, // 重试次数减少，快速失败
            2000, '维基百科请求失败');
            console.log(`维基百科页面请求成功，状态码: ${response.status}`);
            const $ = cheerio.load(response.data);
            // 移除不需要的元素
            $('#mw-navigation').remove();
            $('#footer').remove();
            $('#catlinks').remove();
            $('.printfooter').remove();
            $('.noprint').remove();
            $('.mw-editsection').remove();
            $('.reference').remove();
            $('script').remove();
            $('style').remove();
            $('.mw-jump-link').remove();
            $('.mw-disambig').remove();
            // 提取内容
            let content = '';
            // 提取标题
            const title = $('#firstHeading').text().trim();
            if (title) {
                content += `标题: ${title}\n\n`;
            }
            // 提取信息框
            const infobox = $('.infobox').text().trim();
            if (infobox) {
                content += `基本信息:\n${infobox}\n\n`;
            }
            // 提取所有章节
            const sections = [];
            let currentHeading = '';
            let currentParagraphs = [];
            // 先获取所有段落和标题
            $('.mw-parser-output > *').each((_, el) => {
                // 获取标题
                if ($(el).is('h2') || $(el).is('h3') || $(el).is('h4')) {
                    // 保存之前的章节数据
                    if (currentHeading || currentParagraphs.length > 0) {
                        sections.push({
                            heading: currentHeading,
                            content: [...currentParagraphs]
                        });
                    }
                    // 开始新章节
                    currentHeading = $(el).find('.mw-headline').text().trim();
                    currentParagraphs = [];
                }
                // 获取段落
                else if ($(el).is('p')) {
                    const text = $(el).text().trim();
                    if (text && text.length > 0) {
                        currentParagraphs.push(text);
                    }
                }
                // 获取列表内容
                else if ($(el).is('ul, ol')) {
                    const listItems = $(el).find('li').map((_, li) => '• ' + $(li).text().trim()).get().filter(text => text.length > 0);
                    if (listItems.length > 0) {
                        currentParagraphs.push(listItems.join('\n'));
                    }
                }
                // 获取表格内容
                else if ($(el).is('table') && !$(el).hasClass('infobox')) {
                    const tableText = $(el).text().trim().replace(/\s+/g, ' ');
                    if (tableText && tableText.length > 0) {
                        currentParagraphs.push(`[表格] ${tableText}`);
                    }
                }
            });
            // 添加最后一个章节
            if (currentHeading || currentParagraphs.length > 0) {
                sections.push({
                    heading: currentHeading,
                    content: currentParagraphs
                });
            }
            // 格式化输出所有章节
            for (const section of sections) {
                if (section.heading) {
                    content += `【${section.heading}】\n`;
                }
                if (section.content.length > 0) {
                    content += section.content.join('\n\n') + '\n\n';
                }
            }
            // 如果内容不足，提取主要内容
            if (content.length < 100) {
                const mainContent = $('.mw-parser-output p').map((_, el) => $(el).text().trim()).get()
                    .filter(text => text.length > 0)
                    .join('\n\n');
                if (mainContent) {
                    content += `内容:\n${mainContent}`;
                }
            }
            // 如果没有内容，尝试获取整个正文区域
            if (!content || content.length < 100) {
                content = $('.mw-parser-output').text().trim();
            }
            content = this.cleanText(content);
            console.log(`成功提取维基百科内容，长度: ${content.length}字符`);
            return content;
        }
        catch (axiosError) {
            console.error('使用axios获取维基百科内容失败:', axiosError);
            // 尝试通过Google搜索结果获取维基百科摘要
            try {
                console.log('尝试从搜索引擎获取维基百科摘要...');
                const searchQuery = `${companyName} site:zh.wikipedia.org`;
                const searchUrl = `https://www.google.com/search?q=${encodeURIComponent(searchQuery)}`;
                const searchResponse = await withRetry(() => axios_1.default.get(searchUrl, {
                    headers: {
                        ...getHttpHeaders(),
                        'Accept': 'text/html'
                    },
                    timeout: 10000
                }), 2, 1500, '搜索引擎请求失败');
                const $ = cheerio.load(searchResponse.data);
                // 提取搜索结果摘要
                const snippets = $('.g .VwiC3b').map((_, el) => $(el).text().trim()).get();
                if (snippets.length > 0) {
                    let content = `维基百科摘要 (通过搜索引擎):\n\n`;
                    content += snippets.join('\n\n');
                    console.log(`成功从搜索引擎获取维基百科摘要，长度: ${content.length}字符`);
                    return content;
                }
            }
            catch (searchError) {
                console.error('从搜索引擎获取维基百科摘要失败:', searchError);
            }
            // 如果上述方法都失败，尝试使用WebDriver
            let driver = null;
            try {
                console.log(`开始使用WebDriver抓取维基百科: ${companyName}`);
                driver = await this.initDriver();
                // 访问维基百科页面
                await withRetry(async () => {
                    const wikiUrl = `https://zh.wikipedia.org/wiki/${encodeURIComponent(companyName)}`;
                    console.log(`访问维基百科: ${wikiUrl}`);
                    await driver.get(wikiUrl);
                    await driver.wait(selenium_webdriver_1.until.elementLocated(selenium_webdriver_1.By.css('.mw-parser-output')), 10000);
                    await driver.sleep(2000);
                }, 2, 2000, '访问维基百科失败');
                await this.takeScreenshot(driver, 'wiki-page');
                // 获取页面源代码
                const pageSource = await driver.getPageSource();
                const $ = cheerio.load(pageSource);
                // 移除不需要的元素
                $('#mw-navigation').remove();
                $('#footer').remove();
                $('#catlinks').remove();
                $('.printfooter').remove();
                $('.noprint').remove();
                $('.mw-editsection').remove();
                $('.reference').remove();
                $('script').remove();
                $('style').remove();
                // 提取内容
                let content = '';
                // 提取标题
                const title = $('#firstHeading').text().trim();
                if (title) {
                    content += `标题: ${title}\n\n`;
                }
                // 提取信息框
                const infobox = $('.infobox').text().trim();
                if (infobox) {
                    content += `基本信息:\n${infobox}\n\n`;
                }
                // 提取所有标题和段落
                $('.mw-parser-output > h2, .mw-parser-output > h3, .mw-parser-output > p, .mw-parser-output > ul, .mw-parser-output > ol').each((_, el) => {
                    if ($(el).is('h2') || $(el).is('h3')) {
                        const heading = $(el).find('.mw-headline').text().trim();
                        if (heading) {
                            content += `【${heading}】\n`;
                        }
                    }
                    else if ($(el).is('p')) {
                        const text = $(el).text().trim();
                        if (text) {
                            content += `${text}\n\n`;
                        }
                    }
                    else if ($(el).is('ul') || $(el).is('ol')) {
                        const listItems = $(el).find('li').map((_, item) => '• ' + $(item).text().trim()).get();
                        if (listItems.length > 0) {
                            content += listItems.join('\n') + '\n\n';
                        }
                    }
                });
                // 如果没有提取到内容，获取所有可见文本
                if (!content || content.length < 100) {
                    content = $('.mw-parser-output').text().trim();
                }
                // 如果仍然没有内容
                if (!content || content.length < 100) {
                    content = $('body').text().trim();
                }
                content = this.cleanText(content);
                console.log(`成功提取维基百科内容，长度: ${content.length}字符`);
                return content;
            }
            catch (seleniumError) {
                console.error('WebDriver获取维基百科内容失败:', seleniumError);
                // 实在获取不到，返回一个提示信息
                return `未能获取到关于 ${companyName} 的维基百科内容。`;
            }
            finally {
                if (driver) {
                    try {
                        await driver.quit();
                        this.driver = null;
                    }
                    catch (quitError) {
                        console.error('关闭WebDriver失败:', quitError);
                    }
                }
            }
        }
    }
    async scrapeUrl(companyName) {
        try {
            // 这里实现爬虫逻辑，获取公司数据
            // 示例数据
            return {
                description: '公司描述',
                industry: '行业',
                size: '规模',
                employeeCount: 1000,
                location: '地点',
                founded: '成立时间',
                businessPainPoints: ['业务痛点1', '业务痛点2'],
                aiDigitalNeeds: ['AI需求1', 'AI需求2'],
                parsedFiles: {},
                knowledgeFragments: '知识片段',
                dataQuality: {
                    score: 90,
                    issues: []
                }
            };
        }
        catch (error) {
            console.error('爬取公司数据失败:', error);
            throw error;
        }
    }
    cleanText(text) {
        // 移除多余的空格和换行
        return text
            .replace(/\[\d+\]/g, '') // 移除引用标记 [1], [2] 等
            .replace(/\s*\n\s*/g, '\n') // 标准化换行周围的空白
            .replace(/\n{3,}/g, '\n\n') // 连续三个以上的换行缩减为两个
            .replace(/\s{2,}/g, ' ') // 连续多个空格缩减为一个
            .replace(/•\s+/g, '• ') // 规范化列表项
            .replace(/【\s+/g, '【') // 去除标题前的空格
            .replace(/\s+】/g, '】') // 去除标题后的空格
            .replace(/^\s+|\s+$/gm, '') // 去除每行开头和结尾的空白
            .trim();
    }
    async close() {
        if (this.driver) {
            try {
                await this.driver.quit();
                this.driver = null;
                console.log('WebDriver已成功关闭');
            }
            catch (error) {
                if (error instanceof Error) {
                    console.error('关闭 WebDriver 失败:', error.message);
                }
                else {
                    console.error('关闭 WebDriver 失败:', error);
                }
            }
        }
    }
}
exports.ScraperService = ScraperService;
//# sourceMappingURL=ScraperService.js.map