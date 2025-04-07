"use strict";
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
    }
    async initDriver() {
        if (!this.driver) {
            console.log('初始化 Chrome WebDriver...');
            const options = new chrome_1.default.Options()
                // .addArguments('--headless=new')  // 使用新的无头模式
                .addArguments('--no-sandbox')
                .addArguments('--disable-dev-shm-usage')
                .addArguments('--disable-gpu')
                .addArguments('--window-size=1920,1080')
                .addArguments('--disable-notifications')
                .addArguments('--disable-infobars')
                .addArguments('--disable-extensions')
                .addArguments('--disable-software-rasterizer')
                .addArguments('--ignore-certificate-errors')
                .addArguments('--remote-debugging-port=9222');
            const service = new chrome_1.default.ServiceBuilder()
                .setPort(9515);
            this.driver = await new selenium_webdriver_1.Builder()
                .forBrowser('chrome')
                .withCapabilities(options)
                .build();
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
            fs_1.default.writeFileSync(path_1.default.join(screenshotPath, `${name}.png`), screenshot, 'base64');
            console.log(`截图已保存: ${name}.png`);
        }
        catch (error) {
            console.error('截图失败:', error);
        }
    }
    async scrapeBaiduBaike(companyName) {
        let driver = null;
        try {
            console.log(`开始抓取百度百科: ${companyName}`);
            driver = await this.initDriver();
            // 1. 访问百度百科页面
            const searchUrl = `https://baike.baidu.com/item/${encodeURIComponent(companyName)}?fromModule=lemma_search-box`;
            console.log(`访问搜索页面: ${searchUrl}`);
            await driver.get(searchUrl);
            // 等待页面基本加载
            await driver.wait(selenium_webdriver_1.until.elementLocated(selenium_webdriver_1.By.tagName('body')), 10000);
            await driver.sleep(2000); // 给页面一些额外加载时间
            await this.takeScreenshot(driver, 'search-page');
            // 2. 获取当前页面URL并检查是否需要处理搜索结果
            const currentUrl = await driver.getCurrentUrl();
            console.log(`当前页面URL: ${currentUrl}`);
            // 3. 优先提取摘要和基本信息
            const contentSelectors = [
                '.lemma-summary .data-text', // 词条摘要
                '.basic-info', // 基本信息卡片
                '.main-lemmaWrapper_KelgY .para', // 主要内容区域的段落
                'div[class*="content"] .para' // 任何包含content的区域的段落
            ];
            let content = '';
            for (const selector of contentSelectors) {
                try {
                    const elements = await driver.findElements(selenium_webdriver_1.By.css(selector));
                    for (const element of elements) {
                        const text = await element.getText();
                        console.log(`Found content: ${text}`);
                        if (text.trim()) {
                            content += text.trim() + '\n';
                        }
                    }
                }
                catch (e) {
                    console.log(`选择器 ${selector} 未找到内容`);
                }
            }
            // 4. 如果没有提取到内容，尝试提取整个页面的文本
            if (!content && driver) {
                console.log('未能提取到内容，尝试获取页面全文...');
                const bodyText = await driver.findElement(selenium_webdriver_1.By.tagName('body')).getText();
                content = bodyText.substring(0, Math.min(bodyText.length, 10000)); // 限制长度
            }
            if (driver) {
                await this.takeScreenshot(driver, 'article-page');
            }
            console.log(`成功提取内容，长度: ${content.length}字符`);
            return content;
        }
        catch (error) {
            console.error(`页面加载超时: ${companyName}`, error);
            if (driver) {
                await this.takeScreenshot(driver, 'timeout-error');
            }
            throw error;
        }
        finally {
            if (driver) {
                console.log('关闭 WebDriver');
                await driver.quit();
                this.driver = null;
            }
        }
    }
    async close() {
        if (this.driver) {
            try {
                await this.driver.quit();
                this.driver = null;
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