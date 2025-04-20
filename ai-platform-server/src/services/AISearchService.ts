import {By, until, WebDriver, WebElement} from 'selenium-webdriver';
import { ScraperService } from './ScraperService';
import { Key } from 'selenium-webdriver';


interface SearchResult {
    content: string;
    links: LinkItem[];
    status: 'success' | 'error';
    error?: string;
}

interface LinkItem {
    title: string;
    source: string;
    url?: string;
}

export class AISearchService {
    private scraperService: ScraperService;

    constructor() {
        this.scraperService = new ScraperService();
    }
            // URL验证函数示例
    public isValidUrl(url: string): boolean {
                try {
                    new URL(url);
                    return true;
                } catch {
                    return false;
                }
            }
    public async searchMitata(query: string) {
        const driver = await this.scraperService.initDriver();
        try {
            console.log('开始搜索秘塔...');
            // 访问秘塔搜索页面
            await driver.get('https://metaso.cn/');
            console.log('已访问秘塔首页');
            
            // 等待页面加载
            await new Promise(resolve => setTimeout(resolve, 3000));
            
            // 截图调试
            await this.scraperService.takeScreenshot('mitata_home');
            console.log('秘塔页面截图完成');
            
            // 使用XPath定位输入框
            const inputXPath = '//*[@id="searchRoot"]/div[2]/div/div[1]/div/div[2]/div[4]/form/div[1]/textarea';
            console.log(`尝试使用XPath查找输入框: ${inputXPath}`);
            
            try {
                // 等待输入框加载
                const searchInput = await driver.wait(
                    until.elementLocated(By.xpath(inputXPath)),
                    15000
                );
                console.log('找到秘塔输入框');
                
                // 清除并输入搜索内容
                await searchInput.clear();
                await searchInput.sendKeys(query);
                console.log('已输入查询内容:', query);
                ////*[@id="searchRoot"]/div[2]/div/div[1]/div/div[2]/div[5]/button[3]
                const searchRootxpath = '//*[@id="searchRoot"]/div[2]/div/div[1]/div/div[2]/div[5]/button[3]';
                console.log(`尝试使用XPath查找按钮: ${searchRootxpath}`);
                // 等待按钮加载
                const sendButton0 = await driver.wait(
                    until.elementLocated(By.xpath(searchRootxpath)),
                    10000
                );
                console.log('点击深入研究');
                await sendButton0.click();
                // 截图
                await this.scraperService.takeScreenshot('mitata_after_input');
                
                // 使用XPath定位提交按钮
                const buttonXPath = '//*[@id="searchRoot"]/div[2]/div/div[1]/div/div[2]/div[4]/form/div[2]/div[3]';
                console.log(`尝试使用XPath查找按钮: ${buttonXPath}`);
                
                // 等待按钮加载
                const sendButton = await driver.wait(
                    until.elementLocated(By.xpath(buttonXPath)),
                    10000
                );
                console.log('找到秘塔发送按钮');
                
                // 点击发送按钮
                await sendButton.click();
                console.log('已点击发送按钮');
                
                // 截图
                await this.scraperService.takeScreenshot('mitata_after_submit');
                
                // 等待搜索结果加载 - 使用用户提供的XPath
                // //*[@id="search-page-scroller"]/div/div/div[1]/div[3]/div[6]/div[2]
                const contentXPath = '//*[@id="search-page-scroller"]';
                const linksXPath = '//*[@id="search-page-scroller"]';
                
                console.log(`等待搜索结果加载: ${contentXPath}`);
                
                try {
                    // 等待结果加载，最多30秒
                    await driver.wait(
                        until.elementLocated(By.xpath(contentXPath)),
                        90000
                    );
                    console.log('搜索结果加载完成');
                } catch (e) {
                    console.log('等待特定结果元素超时，将尝试获取页面可见内容');
                }
                
                // 额外等待一段时间，确保结果完全加载
                await new Promise(resolve => setTimeout(resolve, 5000));
                
                // 截图
                await this.scraperService.takeScreenshot('mitata_results');
                
                // 获取搜索结果内容
                let content = '';
                try {
                    const contentElement = await driver.findElement(By.xpath(contentXPath));
                    content = await contentElement.getText();
                    console.log(`获取到内容: ${content.substring(0, 50)}...`);
                } catch (e) {
                    console.log('无法找到特定内容元素，尝试获取页面全部文本');
                    content = await driver.findElement(By.css('body')).getText();
                }
                
                // 获取参考链接
                const links = [];
                try {
                    const linkElements = await driver.findElements(By.xpath(linksXPath));
                    console.log(`找到 ${linkElements.length} 个链接元素`);
                    
                    // 获取所有链接
                    for (const linkElement of linkElements) {
                        try {
                            // 尝试在此元素内查找<a>标签
                            const anchorElements = await linkElement.findElements(By.css('a'));
                            for (const anchor of anchorElements) {
                                const href = await anchor.getAttribute('href');
                                if (href && href.startsWith('http')) {
                                    links.push(href);
                                    console.log(`找到链接: ${href}`);
                                }
                            }
                        } catch (e) {
                            console.log('获取链接时出错:', e);
                        }
                    }
                } catch (e) {
                    console.log('查找链接元素时出错:', e);
                    
                    // 尝试使用CSS选择器查找所有链接
                    try {
                        const fallbackLinks = await driver.findElements(By.css('a[href*="http"]'));
                        for (const link of fallbackLinks) {
                            const href = await link.getAttribute('href');
                            if (href && href.startsWith('http')) {
                                links.push(href);
                            }
                        }
                        console.log(`使用备用方法找到 ${links.length} 个链接`);
                    } catch (e2) {
                        console.log('备用链接查找也失败:', e2);
                    }
                }
                
                console.log('秘塔搜索完成, 内容长度:', content.length, '链接数:', links.length);
                console.log(content, links);
                return {
                    content: content.trim() || '未找到相关内容',
                    links: links,
                    status: 'success'
                };
                
            } catch (inputError) {
                console.error('定位秘塔输入框失败:', inputError);
                
                // 尝试常规选择器作为备选方案
                console.log('尝试使用常规CSS选择器作为备选');
                
                // 尝试查找多种可能的搜索框选择器
                const possibleSelectors = [
                    'textarea.search-consult-textarea', 
                    'input[type="text"]', 
                    'input[placeholder*="搜索"]',
                    'input[placeholder*="问题"]',
                    'textarea[placeholder*="问"]',
                    'textarea'
                ];
                
                let searchInput = null;
                for (const selector of possibleSelectors) {
                    try {
                        console.log(`尝试查找选择器: ${selector}`);
                        const elements = await driver.findElements(By.css(selector));
                        if (elements.length > 0) {
                            console.log(`找到 ${elements.length} 个元素匹配选择器 ${selector}`);
                            for (let i = 0; i < elements.length; i++) {
                                const element = elements[i];
                                try {
                                    const isDisplayed = await element.isDisplayed();
                                    const isEnabled = await element.isEnabled();
                                    if (isDisplayed && isEnabled) {
                                        searchInput = element;
                                        console.log(`选择了元素 #${i} 作为搜索框`);
                                        break;
                                    }
                                } catch (e) {
                                    console.log(`检查元素 #${i} 状态时出错:`, e);
                                }
                            }
                            if (searchInput) break;
                        }
                    } catch (e) {
                        console.log(`查找选择器 ${selector} 失败:`, e);
                    }
                }
                
                if (!searchInput) {
                    console.error('无法找到搜索框');
                    await this.scraperService.takeScreenshot('mitata_no_searchbox');
                    throw new Error('无法找到搜索框');
                }
                
                // 清除并输入搜索内容
                await searchInput.clear();
                await searchInput.sendKeys(query);
                console.log('已输入查询内容:', query);
                
                // 截图
                await this.scraperService.takeScreenshot('mitata_after_input');
                
                // 尝试查找发送按钮
                const possibleButtonSelectors = [
                    'button.send-arrow-button',
                    'button[type="submit"]',
                    'button.search-button',
                    'button:has(.send-icon)',
                    'button.search-btn',
                    'button.submit'
                ];
                
                let sendButton = null;
                for (const selector of possibleButtonSelectors) {
                    try {
                        const elements = await driver.findElements(By.css(selector));
                        if (elements.length > 0) {
                            for (let i = 0; i < elements.length; i++) {
                                const element = elements[i];
                                const isDisplayed = await element.isDisplayed();
                                const isEnabled = await element.isEnabled();
                                
                                if (isDisplayed && isEnabled) {
                                    sendButton = element;
                                    console.log(`选择了按钮作为发送按钮`);
                                    break;
                                }
                            }
                            if (sendButton) break;
                        }
                    } catch (e) {
                        console.log(`查找按钮选择器 ${selector} 失败:`, e);
                    }
                }
                
                // 如果找不到按钮，尝试回车发送
                if (!sendButton) {
                    console.log('未找到发送按钮，尝试使用回车键发送');
                    await searchInput.sendKeys(Key.RETURN);
                } else {
                    // 点击发送按钮
                    await sendButton.click();
                    console.log('已点击发送按钮');
                }
                
                // 等待结果完全加载
                await new Promise(resolve => setTimeout(resolve, 10000));
                
                // 截图
                await this.scraperService.takeScreenshot('mitata_results');
                
                // 获取页面上所有可见文本
                const bodyText = await driver.findElement(By.css('body')).getText();
                
                // 获取所有链接
                const allLinks = await driver.findElements(By.css('a[href*="http"]'));
                const links = [];
                for (const link of allLinks) {
                    const href = await link.getAttribute('href');
                    if (href && href.startsWith('http')) {
                        links.push(href);
                    }
                }
                
                console.log('秘塔搜索完成 (备选方法), 内容长度:', bodyText.length, '链接数:', links.length);
                
                return {
                    content: bodyText || '未找到相关内容',
                    links: links,
                    status: 'success'
                };
            }
            
        } catch (error) {
            console.error('秘塔搜索失败:', error);
            return {
                content: '',
                links: [],
                status: 'error',
                error: error instanceof Error ? error.message : '搜索失败'
            };
        } finally {
            await this.scraperService.close();
        }
    }


    public async searchDeepSeek(query: string): Promise<SearchResult> {
        const driver = await this.scraperService.initDriver();
        try {
            // 访问百度智能搜索页面
            await driver.get('https://chat.baidu.com/search?pd=csaitab&setype=csaitab&source=pc_csaitab&extParams=%7B%22enter_type%22%3A%22search_b_tab%22%2C%22sa%22%3A%22vs_tab%22%7D&word=&dyTabStr=MCwxMiwzLDEsMiwxMyw3LDYsNSw5');
            
            // 等待页面加载完成
            await driver.wait(until.elementLocated(By.xpath('//*[@id="chat-input-box"]')), 15000);
            await this.scraperService.takeScreenshot('baidu_page_loaded');
            // 输入查询内容
            const inputBox = await driver.findElement(By.xpath('//*[@id="chat-input-box"]'));
            await this.simulateHumanTyping(inputBox, query);
            await this.scraperService.takeScreenshot('baidu_after_input');
    
            // 发送回车进行搜索
            await inputBox.sendKeys(Key.RETURN);
            console.log('已发送查询请求');
    
            // 等待结果加载
            await this.waitForResults(driver);
    
            // 获取内容结果
            const content = await this.extractContent(driver);
            
            // 获取参考链接
            const links = await this.extractReferences(driver);
    
            return {
                content: content.trim(),
                links: links,
                status: 'success'
            };
        } catch (error) {
            console.error('百度搜索失败:', error);
            await this.scraperService.takeScreenshot('baidu_error');
            return {
                content: '',
                links: [],
                status: 'error',
                error: error instanceof Error ? error.message : 'Unknown error'
            };
        } finally {
            await this.scraperService.close();
        }
    }
    
    private async waitForResults(driver: WebDriver): Promise<void> {
        try {
            // 双重等待策略：先固定等待再轮询检查
            await new Promise(resolve => setTimeout(resolve, 5000));
            
            const maxAttempts = 5;
            for (let attempt = 1; attempt <= maxAttempts; attempt++) {
                const results = await driver.findElements(By.xpath('//*[@id="1"]/div'));
                if (results.length > 0) {
                    const isVisible = await results[0].isDisplayed();
                    if (isVisible) return;
                }
                await new Promise(resolve => setTimeout(resolve, 2000));
            }
            throw new Error('结果加载超时');
        } catch (error) {
            console.log('使用标准等待方法未找到结果内容');
            throw error;
        }
    }
    
    private async extractContent(driver: WebDriver): Promise<string> {
        try {
            const contentElement = await driver.findElement(By.xpath('//*[@id="1"]/div'));
            return await contentElement.getText();
        } catch (error) {
            console.log('内容提取失败，尝试备用方案');
            return await this.extractFallbackContent(driver);
        }
    }
    
    private async extractFallbackContent(driver: WebDriver): Promise<string> {
        let content = '';
        try {
            const elements = await driver.findElements(By.css('.marklang, .cosd-markdown-content'));
            for (const element of elements) {
                if (await element.isDisplayed()) {
                    content += await element.getText() + '\n';
                }
            }
            return content;
        } catch (error) {
            console.log('备用内容提取失败，返回body文本');
            return await driver.findElement(By.css('body')).getText();
        }
    }
    
    private async extractReferences(driver: WebDriver): Promise<LinkItem[]> {
        const links: LinkItem[] = [];
        try {
            const referenceContainer = await driver.findElement(By.xpath('//*[@id="0"]/div/div/div[2]/div[2]'));
            const items = await referenceContainer.findElements(By.css('.reference-item_1ztmo_1'));
    
            for (const item of items) {
                try {
                    const titleElement = await item.findElement(By.css('.text_1ztmo_26'));
                    const sourceElement = await item.findElement(By.css('.source_1ztmo_32'));
                    
                    const title = await titleElement.getText();
                    const source = await sourceElement.getText();
                    
                    // 尝试提取真实链接
                    const actualLink = await this.extractActualLink(item);
                    
                    links.push({
                        title: title,
                        source: source,
                        url: actualLink || ''
                    });
                } catch (e) {
                    console.log('单个引用项提取失败:', e);
                }
            }
        } catch (error) {
            console.log('结构化引用提取失败，尝试查找所有链接');
            return await this.extractAllLinks(driver);
        }
        return links;
    }
    
    // 或直接在参数位置使用类型引用（备用方案）
    private async extractActualLink(element: import('selenium-webdriver').WebElement): Promise<string> {
        try {
            // 尝试从点击处理器中提取真实URL
            const onclick = await element.getAttribute('onclick');
            const match = onclick.match(/window\.open\('(.*?)'/);
            if (match && match[1]) {
                return decodeURIComponent(match[1]);
            }
        } catch (e) {
            /* 忽略错误 */
        }
        
        try {
            // 查找嵌套链接
            const link = await element.findElement(By.css('a'));
            return await link.getAttribute('href');
        } catch (e) {
            return '';
        }
    }
    
    private async extractAllLinks(driver: WebDriver): Promise<LinkItem[]> {
        const links: LinkItem[] = [];
        try {
            const anchors = await driver.findElements(By.css('a[href*="http"]'));
            for (const anchor of anchors) {
                try {
                    const href = await anchor.getAttribute('href');
                    const text = await anchor.getText();
                    if (href && href.startsWith('http')) {
                        links.push({
                            title: text || href,
                            source: new URL(href).hostname,
                            url: href
                        });
                    }
                } catch (e) {
                    console.log('链接提取失败:', e);
                }
            }
        } catch (e) {
            console.log('全链接提取失败:', e);
        }
        return links;
    }
    
    private async simulateHumanTyping(element: WebElement, text: string): Promise<void> {
        await element.clear();
        for (const char of text) {
            await element.sendKeys(char);
            await new Promise(resolve => 
                setTimeout(resolve, Math.random() * 50 + 50));
        }
    }
    

    public async searchQuarkAI(query: string) {
        const driver = await this.scraperService.initDriver();
        try {
            console.log('开始搜索夸克AI...');
            // 访问夸克AI搜索页面
            await driver.get('https://quark.sm.cn/');
            
            // 截图调试
            await driver.takeScreenshot().then(
                data => console.log('夸克页面截图完成')
            );
            
            // 等待页面加载
            await new Promise(resolve => setTimeout(resolve, 3000));
            
            // 等待搜索框加载并输入
            try {
                const searchInput = await driver.wait(
                    until.elementLocated(By.css('input.search-input, input[type="search"], input[placeholder*="搜索"]')),
                    20000
                );
                console.log('找到夸克搜索框');
                await searchInput.clear();
                await searchInput.sendKeys(query);
                await searchInput.sendKeys(Key.RETURN);
                console.log('夸克搜索框输入并回车');
            } catch (e) {
                console.error('夸克搜索框操作失败:', e);
                // 尝试点击页面中间唤出搜索框
                const body = await driver.findElement(By.tagName('body'));
                await body.click();
                await new Promise(resolve => setTimeout(resolve, 1000));
                
                const searchInput = await driver.wait(
                    until.elementLocated(By.css('input.search-input, input[type="search"], input[placeholder*="搜索"]')),
                    20000
                );
                await searchInput.clear();
                await searchInput.sendKeys(query);
                await searchInput.sendKeys(Key.RETURN);
                console.log('夸克搜索框第二次尝试输入并回车');
            }
            
            // 等待结果加载
            await driver.wait(
                until.elementLocated(By.css('.ai-result, .result-content, .content, .search-results')),
                30000
            );
            
            // 给页面充分时间加载AI结果
            await new Promise(resolve => setTimeout(resolve, 8000));
            
            // 截图调试
            await driver.takeScreenshot().then(
                data => console.log('夸克结果页面截图完成')
            );
            
            // 获取结果内容
            const contentElements = await driver.findElements(By.css('.ai-result, .result-content, .content, .search-results, .ai-answer'));
            let content = '';
            for (const element of contentElements) {
                const text = await element.getText();
                console.log('获取夸克内容片段:', text.substring(0, 50) + '...');
                content += text + '\n';
            }
            
            // 获取参考链接
            const links = await driver.findElements(By.css('.result-url, a[href*="http"]:not([href*="quark.sm.cn"])'));
            const linkUrls = await Promise.all(
                links.map(async link => {
                    try {
                        return await link.getAttribute('href');
                    } catch (e) {
                        console.error('获取链接失败:', e);
                        return null;
                    }
                })
            );
            
            console.log('夸克AI搜索完成, 内容长度:', content.length, '链接数:', linkUrls.filter(Boolean).length);
            
            return {
                content: content.trim(),
                links: linkUrls.filter(url => url && url.startsWith('http')),
                status: 'success'
            };
        } catch (error) {
            console.error('夸克AI搜索失败:', error);
            return {
                content: '',
                links: [],
                status: 'error',
                error: error instanceof Error ? error.message : '搜索失败'
            };
        } finally {
            await this.scraperService.close();
        }
    }

    public async searchSingle(engine: string, query: string) {
        console.log(`单独搜索 ${engine}: ${query}`);
        try {
            switch(engine) {
                case '秘塔':
                    return await this.searchMitata(query);
                case 'DeepSeek':
                    return await this.searchDeepSeek(query);
                case '夸克AI':
                    return await this.searchQuarkAI(query);
                default:
                    return {
                        content: '',
                        links: [],
                        status: 'error',
                        error: '不支持的搜索引擎'
                    };
            }
        } catch (error) {
            console.error(`${engine}搜索失败:`, error);
            return {
                content: '',
                links: [],
                status: 'error',
                error: error instanceof Error ? error.message : '搜索失败'
            };
        }
    }

    public async searchAll(query: string) {
        console.log(`开始全部搜索: ${query}`);
        try {
            // 避免并行搜索可能导致的资源争用问题，改为串行搜索
            const mitataResult = await this.searchMitata(query);
            const deepseekResult = await this.searchDeepSeek(query);
            const quarkResult = await this.searchQuarkAI(query);

            return {
                '秘塔': mitataResult,
                'DeepSeek': deepseekResult,
                '夸克AI': quarkResult
            };
        } catch (error) {
            console.error('搜索失败:', error);
            return {
                '秘塔': { content: '', links: [], status: 'error', error: '搜索失败' },
                'DeepSeek': { content: '', links: [], status: 'error', error: '搜索失败' },
                '夸克AI': { content: '', links: [], status: 'error', error: '搜索失败' }
            };
        }
    }
} 