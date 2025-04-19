"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AISearchService = void 0;
const selenium_webdriver_1 = require("selenium-webdriver");
const ScraperService_1 = require("./ScraperService");
const selenium_webdriver_2 = require("selenium-webdriver");
class AISearchService {
    constructor() {
        this.scraperService = new ScraperService_1.ScraperService();
    }
    async searchMitata(query) {
        const driver = await this.scraperService.initDriver();
        try {
            // 访问秘塔搜索页面
            await driver.get('https://metaso.cn/');
            // 等待搜索框加载并输入
            const searchInput = await driver.wait(selenium_webdriver_1.until.elementLocated(selenium_webdriver_1.By.css('textarea.search-consult-textarea')), 10000);
            await searchInput.clear();
            await searchInput.sendKeys(query);
            // 等待发送按钮可点击
            const sendButton = await driver.wait(selenium_webdriver_1.until.elementLocated(selenium_webdriver_1.By.css('button.send-arrow-button')), 5000);
            // 等待按钮变为可点击状态
            await driver.wait(selenium_webdriver_1.until.elementIsEnabled(sendButton), 5000);
            // 点击发送按钮
            await sendButton.click();
            // 等待结果加载
            await driver.wait(selenium_webdriver_1.until.elementLocated(selenium_webdriver_1.By.css('.result-content, .search-result, .content')), 15000);
            // 获取结果内容
            const contentElements = await driver.findElements(selenium_webdriver_1.By.css('.result-content, .search-result, .content'));
            let content = '';
            for (const element of contentElements) {
                content += await element.getText() + '\n';
            }
            // 获取参考链接
            const links = await driver.findElements(selenium_webdriver_1.By.css('a[href*="http"]'));
            const linkUrls = await Promise.all(links.map(link => link.getAttribute('href')));
            return {
                content: content.trim() || '未找到相关内容',
                links: linkUrls.filter(url => url && url.startsWith('http')),
                status: 'success'
            };
        }
        catch (error) {
            console.error('秘塔搜索失败:', error);
            return {
                content: '',
                links: [],
                status: 'error',
                error: '搜索失败'
            };
        }
        finally {
            await this.scraperService.close();
        }
    }
    async searchDeepSeek(query) {
        const driver = await this.scraperService.initDriver();
        try {
            // 访问DeepSeek搜索页面
            await driver.get('https://chat.baidu.com/');
            // 等待输入框加载并输入
            const searchInput = await driver.wait(selenium_webdriver_1.until.elementLocated(selenium_webdriver_1.By.css('div#chat-input-box')), 10000);
            await searchInput.clear();
            await searchInput.sendKeys(query);
            // 按回车发送
            await searchInput.sendKeys(selenium_webdriver_2.Key.RETURN);
            // 等待回复内容加载
            await driver.wait(selenium_webdriver_1.until.elementLocated(selenium_webdriver_1.By.css('div.cosd-markdown-content')), 15000);
            // 获取回复内容
            const contentElements = await driver.findElements(selenium_webdriver_1.By.css('div.cosd-markdown-content'));
            let content = '';
            for (const element of contentElements) {
                content += await element.getText() + '\n';
            }
            // 获取参考链接
            const referenceItems = await driver.findElements(selenium_webdriver_1.By.css('div.reference-item_1ztmo_1'));
            const links = [];
            for (const item of referenceItems) {
                try {
                    const title = await item.findElement(selenium_webdriver_1.By.css('div.text_1ztmo_26')).getText();
                    const source = await item.findElement(selenium_webdriver_1.By.css('div.source_1ztmo_32')).getText();
                    links.push({
                        title: title,
                        source: source
                    });
                }
                catch (e) {
                    console.log('获取参考链接失败:', e);
                }
            }
            return {
                content: content.trim(),
                links: links,
                status: 'success'
            };
        }
        catch (error) {
            console.error('DeepSeek搜索失败:', error);
            return {
                content: '',
                links: [],
                status: 'error',
                error: '搜索失败'
            };
        }
        finally {
            await this.scraperService.close();
        }
    }
    async searchQuarkAI(query) {
        const driver = await this.scraperService.initDriver();
        try {
            // 访问夸克AI搜索页面
            await driver.get('https://quark.sm.cn/');
            // 等待搜索框加载并输入
            const searchInput = await driver.wait(selenium_webdriver_1.until.elementLocated(selenium_webdriver_1.By.css('input[type="text"], input[placeholder*="搜索"]')), 10000);
            await searchInput.clear();
            await searchInput.sendKeys(query);
            // 点击搜索按钮或按回车
            try {
                const searchButton = await driver.findElement(selenium_webdriver_1.By.css('button[type="submit"], .search-button'));
                await searchButton.click();
            }
            catch (_a) {
                await searchInput.submit();
            }
            // 等待结果加载
            await driver.wait(selenium_webdriver_1.until.elementLocated(selenium_webdriver_1.By.css('.ai-result, .result-content, .content')), 15000);
            // 获取结果内容
            const contentElements = await driver.findElements(selenium_webdriver_1.By.css('.ai-result, .result-content, .content'));
            let content = '';
            for (const element of contentElements) {
                content += await element.getText() + '\n';
            }
            // 获取参考链接
            const links = await driver.findElements(selenium_webdriver_1.By.css('a[href*="http"]'));
            const linkUrls = await Promise.all(links.map(link => link.getAttribute('href')));
            return {
                content: content.trim(),
                links: linkUrls.filter(url => url && url.startsWith('http')),
                status: 'success'
            };
        }
        catch (error) {
            console.error('夸克AI搜索失败:', error);
            return {
                content: '',
                links: [],
                status: 'error',
                error: '搜索失败'
            };
        }
        finally {
            await this.scraperService.close();
        }
    }
    async searchAll(query) {
        try {
            const [mitataResult, deepseekResult, quarkResult] = await Promise.all([
                this.searchMitata(query),
                this.searchDeepSeek(query),
                this.searchQuarkAI(query)
            ]);
            return {
                '秘塔': mitataResult,
                'DeepSeek': deepseekResult,
                '夸克AI': quarkResult
            };
        }
        catch (error) {
            console.error('搜索失败:', error);
            return {
                '秘塔': { content: '', links: [], status: 'error', error: '搜索失败' },
                'DeepSeek': { content: '', links: [], status: 'error', error: '搜索失败' },
                '夸克AI': { content: '', links: [], status: 'error', error: '搜索失败' }
            };
        }
    }
}
exports.AISearchService = AISearchService;
//# sourceMappingURL=AISearchService.js.map