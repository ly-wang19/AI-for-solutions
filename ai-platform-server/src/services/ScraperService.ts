import { Builder, WebDriver, By, until } from 'selenium-webdriver';
import chrome from 'selenium-webdriver/chrome';
import fs from 'fs';
import path from 'path';

export class ScraperService {
    private driver: WebDriver | null = null;
    private screenshotCounter: number = 0;
    private screenshotDir: string;

    constructor() {
        // 创建截图目录
        this.screenshotDir = path.join(__dirname, '../../screenshots');
        if (!fs.existsSync(this.screenshotDir)) {
            fs.mkdirSync(this.screenshotDir, { recursive: true });
        }
    }

    public async initDriver(): Promise<WebDriver> {
        if (this.driver) {
            return this.driver;
        }

        console.log('初始化Chrome WebDriver...');
        
        // 生成唯一的用户数据目录
        const tempDir = path.join(__dirname, '../../chrome-user-data', `chrome-data-${Date.now()}-${Math.floor(Math.random() * 10000)}`);
        console.log(`使用临时用户数据目录: ${tempDir}`);
        
        // 确保目录存在
        if (!fs.existsSync(path.dirname(tempDir))) {
            fs.mkdirSync(path.dirname(tempDir), { recursive: true });
        }
        
        // 配置Chrome选项
        const options = new chrome.Options();
        options.addArguments(
            '--headless',            // 无头模式
            '--disable-gpu',         // 禁用GPU加速
            '--no-sandbox',          // 禁用沙盒模式
            '--disable-dev-shm-usage', // 禁用/dev/shm使用
            '--window-size=1920,1080', // 设置窗口大小
            '--disable-infobars',    // 禁用信息栏
            '--disable-extensions',  // 禁用扩展
            '--disable-popup-blocking', // 禁用弹窗拦截
            '--lang=zh-CN',           // 设置语言为中文
            `--user-data-dir=${tempDir}` // 指定唯一的用户数据目录
        );
        
        // 初始化WebDriver
        this.driver = await new Builder()
          .forBrowser('chrome')
          .setChromeOptions(options)
          .build();

        // 设置页面加载超时
        await this.driver.manage().setTimeouts({
            implicit: 10000,     // 元素查找超时
            pageLoad: 30000,     // 页面加载超时
            script: 30000        // 脚本执行超时
        });

        console.log('Chrome WebDriver初始化完成');
        
        return this.driver;
    }

    public async takeScreenshot(prefix: string = 'screen'): Promise<string | null> {
        if (!this.driver) {
            console.error('无法截图：WebDriver未初始化');
            return null;
        }
        
        try {
            const screenshotData = await this.driver.takeScreenshot();
            const filename = `${prefix}_${Date.now()}_${++this.screenshotCounter}.png`;
            const filePath = path.join(this.screenshotDir, filename);
            
            fs.writeFileSync(filePath, screenshotData, 'base64');
            console.log(`截图已保存: ${filePath}`);
            return filePath;
        } catch (error) {
            console.error('截图失败:', error);
            return null;
        }
    }

    public async close(): Promise<void> {
        if (this.driver) {
            try {
                await this.driver.quit();
                console.log('WebDriver已关闭');
            } catch (error) {
                console.error('关闭WebDriver时出错:', error);
            } finally {
                this.driver = null;
            }
        }
    }

    // 实现百度百科爬取方法
    public async scrapeBaiduBaike(companyName: string): Promise<string> {
        const driver = await this.initDriver();
        try {
            console.log(`开始爬取百度百科: ${companyName}`);
            
            // 访问百度百科搜索页面
            await driver.get(`https://baike.baidu.com/search?word=${encodeURIComponent(companyName)}`);
            
            // 截图记录
            await this.takeScreenshot(`baidu_baike_search_${companyName}`);
            
            // 等待页面加载
            await driver.sleep(2000);
            
            // 查找第一个搜索结果并点击
            const searchResults = await driver.findElements(By.css('.search-list a'));
            if (searchResults.length > 0) {
                const firstResultUrl = await searchResults[0].getAttribute('href');
                console.log(`找到百度百科搜索结果，打开链接: ${firstResultUrl}`);
                
                // 直接访问链接
                await driver.get(firstResultUrl);
                
                // 等待百科正文加载
                await driver.wait(until.elementLocated(By.css('.main-content')), 10000);
                
                // 截图记录
                await this.takeScreenshot(`baidu_baike_content_${companyName}`);
                
                // 获取正文内容
                const contentElement = await driver.findElement(By.css('.main-content'));
                const content = await contentElement.getText();
                
                console.log(`百度百科内容获取成功，长度: ${content.length} 字符`);
                return content;
            } else {
                console.log(`未找到 ${companyName} 的百度百科搜索结果`);
                return '';
            }
        } catch (error) {
            console.error('百度百科爬取失败:', error);
            throw error;
        }
    }
    
    // 实现维基百科爬取方法
    public async scrapeWikipedia(companyName: string): Promise<string> {
        const driver = await this.initDriver();
        try {
            console.log(`开始爬取维基百科: ${companyName}`);
            
            // 访问维基百科搜索页面
            await driver.get(`https://zh.wikipedia.org/wiki/Special:搜索?search=${encodeURIComponent(companyName)}`);
            
            // 截图记录
            await this.takeScreenshot(`wiki_search_${companyName}`);
            
            // 等待页面加载
            await driver.sleep(2000);
            
            // 查找搜索结果
            const searchResults = await driver.findElements(By.css('.mw-search-result-heading a, .searchResultImage a'));
            if (searchResults.length > 0) {
                const firstResultUrl = await searchResults[0].getAttribute('href');
                console.log(`找到维基百科搜索结果，打开链接: ${firstResultUrl}`);
                
                // 直接访问链接
                await driver.get(firstResultUrl);
                
                // 等待百科正文加载
                await driver.wait(until.elementLocated(By.css('#mw-content-text')), 10000);
                
                // 截图记录
                await this.takeScreenshot(`wiki_content_${companyName}`);
                
                // 获取正文内容
                const contentElement = await driver.findElement(By.css('#mw-content-text'));
                const content = await contentElement.getText();
                
                console.log(`维基百科内容获取成功，长度: ${content.length} 字符`);
                return content;
            } else {
                console.log(`未找到 ${companyName} 的维基百科搜索结果`);
                
                // 检查是否直接跳转到了条目页面
                const directContentElement = await driver.findElements(By.css('#mw-content-text'));
                if (directContentElement.length > 0) {
                    const content = await directContentElement[0].getText();
                    console.log(`维基百科直接跳转到条目页面，内容长度: ${content.length} 字符`);
                    return content;
                }
                
                return '';
            }
        } catch (error) {
            console.error('维基百科爬取失败:', error);
            throw error;
        }
    }
    
    // 统一的百科爬取方法
    public async scrapeBaike(companyName: string): Promise<string> {
        try {
            // 首先尝试百度百科
            const baiduContent = await this.scrapeBaiduBaike(companyName);
            
            // 如果百度百科有内容，直接返回
            if (baiduContent.trim()) {
                return baiduContent;
            }
            
            // 如果百度百科没有内容，尝试维基百科
            console.log(`百度百科未找到内容，尝试维基百科: ${companyName}`);
            const wikiContent = await this.scrapeWikipedia(companyName);
            
            return wikiContent || `未找到关于 ${companyName} 的百科信息`;
        } catch (error) {
            console.error('统一百科爬取失败:', error);
            throw error;
        } finally {
            // 确保关闭WebDriver
            await this.close();
        }
    }
}
