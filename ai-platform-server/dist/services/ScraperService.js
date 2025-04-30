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
exports.ScraperService = void 0;
const selenium_webdriver_1 = require("selenium-webdriver");
const chrome_1 = __importDefault(require("selenium-webdriver/chrome"));
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
class ScraperService {
    constructor() {
        this.driver = null;
        this.screenshotCounter = 0;
        // 创建截图目录
        this.screenshotDir = path_1.default.join(__dirname, '../../screenshots');
        if (!fs_1.default.existsSync(this.screenshotDir)) {
            fs_1.default.mkdirSync(this.screenshotDir, { recursive: true });
        }
    }
    initDriver() {
        return __awaiter(this, void 0, void 0, function* () {
            if (this.driver) {
                return this.driver;
            }
            console.log('初始化Chrome WebDriver...');
            // 生成唯一的用户数据目录
            const tempDir = path_1.default.join(__dirname, '../../chrome-user-data', `chrome-data-${Date.now()}-${Math.floor(Math.random() * 10000)}`);
            console.log(`使用临时用户数据目录: ${tempDir}`);
            // 确保目录存在
            if (!fs_1.default.existsSync(path_1.default.dirname(tempDir))) {
                fs_1.default.mkdirSync(path_1.default.dirname(tempDir), { recursive: true });
            }
            // 配置Chrome选项
            const options = new chrome_1.default.Options();
            options.addArguments('--headless', // 无头模式
            '--disable-gpu', // 禁用GPU加速
            '--no-sandbox', // 禁用沙盒模式
            '--disable-dev-shm-usage', // 禁用/dev/shm使用
            '--window-size=1920,1080', // 设置窗口大小
            '--disable-infobars', // 禁用信息栏
            '--disable-extensions', // 禁用扩展
            '--disable-popup-blocking', // 禁用弹窗拦截
            '--lang=zh-CN', // 设置语言为中文
            `--user-data-dir=${tempDir}` // 指定唯一的用户数据目录
            );
            // 初始化WebDriver
            this.driver = yield new selenium_webdriver_1.Builder()
                .forBrowser('chrome')
                .setChromeOptions(options)
                .build();
            // 设置页面加载超时
            yield this.driver.manage().setTimeouts({
                implicit: 10000, // 元素查找超时
                pageLoad: 30000, // 页面加载超时
                script: 30000 // 脚本执行超时
            });
            console.log('Chrome WebDriver初始化完成');
            return this.driver;
        });
    }
    takeScreenshot() {
        return __awaiter(this, arguments, void 0, function* (prefix = 'screen') {
            if (!this.driver) {
                console.error('无法截图：WebDriver未初始化');
                return null;
            }
            try {
                const screenshotData = yield this.driver.takeScreenshot();
                const filename = `${prefix}_${Date.now()}_${++this.screenshotCounter}.png`;
                const filePath = path_1.default.join(this.screenshotDir, filename);
                fs_1.default.writeFileSync(filePath, screenshotData, 'base64');
                console.log(`截图已保存: ${filePath}`);
                return filePath;
            }
            catch (error) {
                console.error('截图失败:', error);
                return null;
            }
        });
    }
    close() {
        return __awaiter(this, void 0, void 0, function* () {
            if (this.driver) {
                try {
                    yield this.driver.quit();
                    console.log('WebDriver已关闭');
                }
                catch (error) {
                    console.error('关闭WebDriver时出错:', error);
                }
                finally {
                    this.driver = null;
                }
            }
        });
    }
    // 实现百度百科爬取方法
    scrapeBaiduBaike(companyName) {
        return __awaiter(this, void 0, void 0, function* () {
            const driver = yield this.initDriver();
            try {
                console.log(`开始爬取百度百科: ${companyName}`);
                // 访问百度百科搜索页面
                yield driver.get(`https://baike.baidu.com/search?word=${encodeURIComponent(companyName)}`);
                // 截图记录
                yield this.takeScreenshot(`baidu_baike_search_${companyName}`);
                // 等待页面加载
                yield driver.sleep(2000);
                // 查找第一个搜索结果并点击
                const searchResults = yield driver.findElements(selenium_webdriver_1.By.css('.search-list a'));
                if (searchResults.length > 0) {
                    const firstResultUrl = yield searchResults[0].getAttribute('href');
                    console.log(`找到百度百科搜索结果，打开链接: ${firstResultUrl}`);
                    // 直接访问链接
                    yield driver.get(firstResultUrl);
                    // 等待百科正文加载
                    yield driver.wait(selenium_webdriver_1.until.elementLocated(selenium_webdriver_1.By.css('.main-content')), 10000);
                    // 截图记录
                    yield this.takeScreenshot(`baidu_baike_content_${companyName}`);
                    // 获取正文内容
                    const contentElement = yield driver.findElement(selenium_webdriver_1.By.css('.main-content'));
                    const content = yield contentElement.getText();
                    console.log(`百度百科内容获取成功，长度: ${content.length} 字符`);
                    return content;
                }
                else {
                    console.log(`未找到 ${companyName} 的百度百科搜索结果`);
                    return '';
                }
            }
            catch (error) {
                console.error('百度百科爬取失败:', error);
                throw error;
            }
        });
    }
    // 实现维基百科爬取方法
    scrapeWikipedia(companyName) {
        return __awaiter(this, void 0, void 0, function* () {
            const driver = yield this.initDriver();
            try {
                console.log(`开始爬取维基百科: ${companyName}`);
                // 访问维基百科搜索页面
                yield driver.get(`https://zh.wikipedia.org/wiki/Special:搜索?search=${encodeURIComponent(companyName)}`);
                // 截图记录
                yield this.takeScreenshot(`wiki_search_${companyName}`);
                // 等待页面加载
                yield driver.sleep(2000);
                // 查找搜索结果
                const searchResults = yield driver.findElements(selenium_webdriver_1.By.css('.mw-search-result-heading a, .searchResultImage a'));
                if (searchResults.length > 0) {
                    const firstResultUrl = yield searchResults[0].getAttribute('href');
                    console.log(`找到维基百科搜索结果，打开链接: ${firstResultUrl}`);
                    // 直接访问链接
                    yield driver.get(firstResultUrl);
                    // 等待百科正文加载
                    yield driver.wait(selenium_webdriver_1.until.elementLocated(selenium_webdriver_1.By.css('#mw-content-text')), 10000);
                    // 截图记录
                    yield this.takeScreenshot(`wiki_content_${companyName}`);
                    // 获取正文内容
                    const contentElement = yield driver.findElement(selenium_webdriver_1.By.css('#mw-content-text'));
                    const content = yield contentElement.getText();
                    console.log(`维基百科内容获取成功，长度: ${content.length} 字符`);
                    return content;
                }
                else {
                    console.log(`未找到 ${companyName} 的维基百科搜索结果`);
                    // 检查是否直接跳转到了条目页面
                    const directContentElement = yield driver.findElements(selenium_webdriver_1.By.css('#mw-content-text'));
                    if (directContentElement.length > 0) {
                        const content = yield directContentElement[0].getText();
                        console.log(`维基百科直接跳转到条目页面，内容长度: ${content.length} 字符`);
                        return content;
                    }
                    return '';
                }
            }
            catch (error) {
                console.error('维基百科爬取失败:', error);
                throw error;
            }
        });
    }
    // 统一的百科爬取方法
    scrapeBaike(companyName) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                // 首先尝试百度百科
                const baiduContent = yield this.scrapeBaiduBaike(companyName);
                // 如果百度百科有内容，直接返回
                if (baiduContent.trim()) {
                    return baiduContent;
                }
                // 如果百度百科没有内容，尝试维基百科
                console.log(`百度百科未找到内容，尝试维基百科: ${companyName}`);
                const wikiContent = yield this.scrapeWikipedia(companyName);
                return wikiContent || `未找到关于 ${companyName} 的百科信息`;
            }
            catch (error) {
                console.error('统一百科爬取失败:', error);
                throw error;
            }
            finally {
                // 确保关闭WebDriver
                yield this.close();
            }
        });
    }
}
exports.ScraperService = ScraperService;
