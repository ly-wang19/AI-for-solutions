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


// 配置选择器
const SELECTORS = {
    INPUT_BOX: By.id('chat-input-box'),
    RESULT_CONTENT: By.css('[class*="marklang"]'),
    REFERENCE_ITEM: By.css('[class*="reference-item"]'),
    REFERENCE_TITLE: By.css('[class*="title"]'), 
    REFERENCE_SOURCE: By.css('[class*="source"]'),
  };
  

export class AISearchService {
    private scraperService: ScraperService;
    private metasoCookiesConfig: {
        sessionCookies: Array<{name: string, value: string, domain: string, path?: string}>,
        functionalCookies: Array<{name: string, value: string, domain: string, path?: string}>
    } = {
        // 登录态cookie，如果过期需要更新
        sessionCookies: [
            { name: 'aljyungf_tc', value: 'a2e2766b7da840d0783f5061a0212f1759513086609a672656d3dfde004d60a7', domain: '.metaso.cn', path: '/' },
            { name: 'JSESSIONID', value: 'A56433023CC881C96CAA6F469A57FB49', domain: 'metaso.cn', path: '/api' }
        ],
        // 功能性cookie，不涉及登录状态但可能影响功能
        functionalCookies: [
            { name: '_eventtn_id_UMO2dYNwFz', value: '090s4i1e55', domain: '.metaso.cn', path: '/' },
            { name: 'newSearch', value: 'false', domain: 'metaso.cn', path: '/' },
            { name: 'tid', value: '6d435881-36b6-4580-99c6-48361506697e', domain: 'metaso.cn', path: '/' },
            { name: 'random-seed', value: '0.8312708442500952', domain: 'metaso.cn', path: '/' },
            { name: 'hideLeftMenu', value: '1', domain: 'metaso.cn', path: '/' }
        ]
    };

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
        let retries = 2; // 最多重试2次
        
        while (retries >= 0) {
            try {
                console.log(`开始搜索秘塔${retries < 2 ? '（重试#' + (2-retries) + '）' : ''}...`);
                
                // 先访问一次域名，以便能够设置cookie
                await driver.get('https://metaso.cn/');
                console.log('初次访问秘塔域名，准备设置cookie');
                
                // 设置所有cookie
                try {
                    for (const cookie of this.metasoCookiesConfig.sessionCookies) {
                        await driver.manage().addCookie({
                            name: cookie.name,
                            value: cookie.value,
                            domain: cookie.domain,
                            path: cookie.path || '/',
                        });
                        console.log(`设置session cookie ${cookie.name} 成功`);
                    }
                    
                    for (const cookie of this.metasoCookiesConfig.functionalCookies) {
                        await driver.manage().addCookie({
                            name: cookie.name,
                            value: cookie.value,
                            domain: cookie.domain,
                            path: cookie.path || '/',
                        });
                    }
                    console.log('所有cookie设置完成');
                } catch (e) {
                    console.log('设置cookie时出错:', e);
                }
                
                // 重新访问页面以应用cookie
                await driver.get('https://metaso.cn/');
                console.log('已访问秘塔首页（应用cookie后）');
                
                // 截图检查
                await this.scraperService.takeScreenshot('mitata_after_cookie');
                
                // 等待页面加载
                await new Promise(resolve => setTimeout(resolve, 3000));
                
                // 使用JavaScript强制移除登录弹窗，很激进的方式
                try {
                    await driver.executeScript(`
                        // 移除所有遮罩层和模态框
                        function removeLoginObstacles() {
                            // 移除遮罩层
                            const backdrops = document.querySelectorAll('.MuiBackdrop-root, [aria-hidden="true"]');
                            backdrops.forEach(el => el.parentNode && el.parentNode.removeChild(el));
                            
                            // 移除登录弹窗
                            const dialogs = document.querySelectorAll('.MuiDialog-root, .MuiModal-root, [role="dialog"]');
                            dialogs.forEach(el => el.parentNode && el.parentNode.removeChild(el));
                            
                            // 移除body上的样式，防止无法滚动
                            document.body.style.overflow = 'auto';
                            document.body.style.paddingRight = '0px';
                            
                            // 移除禁止点击的样式
                            const allElements = document.querySelectorAll('*');
                            allElements.forEach(el => {
                                if (window.getComputedStyle(el).pointerEvents === 'none') {
                                    el.style.pointerEvents = 'auto';
                                }
                            });
                            
                            return "已移除登录障碍";
                        }
                        
                        // 设置登录状态的本地存储
                        function setLocalStorageLogin() {
                            try {
                                localStorage.setItem('loggedIn', 'true');
                                localStorage.setItem('token', 'mock_token_for_login');
                                localStorage.setItem('user', JSON.stringify({id: 'user123', name: 'AutoUser'}));
                                return "已设置本地存储登录状态";
                            } catch (e) {
                                return "设置本地存储失败: " + e;
                            }
                        }
                        
                        const result1 = removeLoginObstacles();
                        const result2 = setLocalStorageLogin();
                        
                        // 每500ms清理一次，确保新加载的弹窗也被移除
                        setInterval(removeLoginObstacles, 500);
                        
                        return { removeResult: result1, storageResult: result2 };
                    `);
                    
                    console.log('已执行JavaScript清理登录弹窗');
                    await new Promise(resolve => setTimeout(resolve, 1000));
                } catch (e) {
                    console.log('执行JavaScript清理失败:', e);
                }
                
                // 处理可能的cookie/隐私弹窗
                try {
                    console.log('检查并处理可能的cookie/隐私弹窗...');
                    
                    // 查找常见的cookie/隐私同意按钮文本
                    const cookieButtonTexts = ['接受', '同意', '知道了', '我同意', 'Accept', 'Agree', 'OK', 'Got it'];
                    
                    for (const text of cookieButtonTexts) {
                        try {
                            const xpathExpr = `//button[contains(text(), '${text}')] | //div[contains(text(), '${text}') and @role='button']`;
                            const buttons: WebElement[] = await driver.findElements(By.xpath(xpathExpr));
                            
                            if (buttons.length > 0) {
                                console.log(`找到可能的cookie按钮，文本包含: ${text}`);
                                for (const button of buttons) {
                                    if (await button.isDisplayed()) {
                                        await button.click();
                                        console.log('已点击cookie/隐私同意按钮');
                                        await new Promise(resolve => setTimeout(resolve, 1000));
                                        break;
                                    }
                                }
                                break;
                            }
                        } catch (e) {
                            console.log(`查找cookie按钮(${text})时出错:`, e);
                        }
                    }
                    
                    // 使用JavaScript自动接受cookie
                    await driver.executeScript(`
                        // 设置常见的cookie接受标记
                        document.cookie = "cookie_consent=true; path=/; max-age=31536000";
                        document.cookie = "privacy_accepted=true; path=/; max-age=31536000";
                        document.cookie = "gdpr_consent=true; path=/; max-age=31536000";
                        
                        // 尝试自动关闭cookie弹窗
                        const closeButtons = document.querySelectorAll('.close-button, .close, .dismiss');
                        closeButtons.forEach(btn => {
                            if (btn.offsetParent !== null) { // 确保元素可见
                                btn.click();
                            }
                        });
                    `);
                    
                } catch (e) {
                    console.log('处理cookie/隐私弹窗时出错:', e);
                }
                
                // 检查并处理可能出现的模态对话框或弹窗
                try {
                    console.log('检查页面上是否有模态对话框或弹窗...');
                    
                    // 尝试查找常见的模态框元素
                    const modalElements: WebElement[] = await driver.findElements(
                        By.css('.MuiModal-root, .MuiDialog-root, .modal, [role="dialog"], .MuiBackdrop-root')
                    );
                    
                    if (modalElements.length > 0) {
                        console.log(`发现 ${modalElements.length} 个可能的模态框元素，尝试关闭`);
                        
                        // 尝试方法1：点击ESC键关闭模态框
                        await driver.actions().sendKeys(Key.ESCAPE).perform();
                        console.log('已发送ESC键尝试关闭模态框');
                        await new Promise(resolve => setTimeout(resolve, 1000));
                        
                        // 尝试方法2：查找并点击关闭按钮
                        const closeButtons: WebElement[] = await driver.findElements(
                            By.css('.close-button, .MuiDialogActions-root button, button[aria-label="关闭"], .close, .MuiIconButton-root')
                        );
                        
                        for (const button of closeButtons) {
                            try {
                                if (await button.isDisplayed()) {
                                    console.log('找到关闭按钮，尝试点击');
                                    await button.click();
                                    break;
                                }
                            } catch (e) {
                                console.log('点击关闭按钮失败:', e);
                            }
                        }
                        
                        // 尝试方法3：使用JavaScript移除模态框
                        await driver.executeScript(`
                            document.querySelectorAll('.MuiModal-root, .MuiDialog-root, .modal, [role="dialog"], .MuiBackdrop-root').forEach(el => {
                                if (el && el.parentNode) {
                                    el.parentNode.removeChild(el);
                                }
                            });
                            // 移除body上的no-scroll类
                            document.body.classList.remove('no-scroll', 'modal-open');
                            document.body.style.overflow = 'auto';
                        `);
                        console.log('已尝试使用JavaScript移除模态框');
                        
                        await new Promise(resolve => setTimeout(resolve, 1000));
                    } else {
                        console.log('未检测到模态框元素');
                    }
                } catch (e) {
                    console.log('处理模态框时出错:', e);
                }
                
                // 专门处理微信登录弹窗
                try {
                    console.log('检查是否有微信登录弹窗...');
                    
                    // 获取页面源码检查是否有登录相关文本
                    const pageSource = await driver.getPageSource();
                    const loginTexts = ['微信扫码', '登录后', '免费使用', '手机验证', '微信登录'];
                    const hasLoginModal = loginTexts.some(text => pageSource.includes(text));
                    
                    if (hasLoginModal) {
                        console.log('检测到微信登录弹窗，尝试关闭...');
                        
                        // 截图记录
                        await this.scraperService.takeScreenshot('mitata_login_modal');
                        
                        // 尝试方法1：寻找关闭按钮
                        try {
                            // 首先尝试点击截图中右上角的X按钮
                            const closeButtonXPath = '//*[@data-testid="CloseIcon"] | //button[contains(@class, "MuiButtonBase-root") and contains(@class, "MuiIconButton-root") and .//svg]';
                            const specificCloseButtons: WebElement[] = await driver.findElements(By.xpath(closeButtonXPath));
                            
                            if (specificCloseButtons.length > 0) {
                                for (const button of specificCloseButtons) {
                                    if (await button.isDisplayed()) {
                                        console.log('找到明确的关闭按钮，尝试点击');
                                        await button.click();
                                        console.log('已点击特定关闭按钮');
                                        await new Promise(resolve => setTimeout(resolve, 1000));
                                        break;
                                    }
                                }
                            } else {
                                // 查找常规关闭按钮（通常在右上角）
                                const closeButtons: WebElement[] = await driver.findElements(
                                    By.css('button.close, .close-button, .MuiIconButton-root, [aria-label="关闭"]')
                                );
                                
                                for (const button of closeButtons) {
                                    if (await button.isDisplayed()) {
                                        await button.click();
                                        console.log('已点击登录弹窗关闭按钮');
                                        await new Promise(resolve => setTimeout(resolve, 1000));
                                        break;
                                    }
                                }
                            }
                        } catch (e) {
                            console.log('关闭登录弹窗失败:', e);
                        }
                        
                        // 尝试方法2：使用JavaScript查找并点击右上角的X按钮
                        try {
                            await driver.executeScript(`
                                // 查找通用关闭按钮
                                const closeElements = [
                                    ...document.querySelectorAll('svg[viewBox="0 0 24 24"]'),  // MUI关闭图标
                                    ...document.querySelectorAll('button.close'),
                                    ...document.querySelectorAll('.MuiDialog-root .MuiIconButton-root'),
                                    ...document.querySelectorAll('[aria-label="关闭"]'),
                                    ...document.querySelectorAll('.modal-close'),
                                    ...document.querySelectorAll('.dialog-close')
                                ];
                                
                                // 筛选可见的按钮
                                for (const el of closeElements) {
                                    if (el && el.offsetParent !== null) {
                                        el.click();
                                        return true;
                                    }
                                }
                                
                                // 寻找右上角的X图标
                                const modalElement = document.querySelector('.MuiDialog-root, .MuiModal-root, .modal, [role="dialog"]');
                                if (modalElement) {
                                    const rect = modalElement.getBoundingClientRect();
                                    // 在弹窗右上角区域查找所有元素
                                    const elements: WebElement[] = document.elementsFromPoint(rect.right - 20, rect.top + 20);
                                    for (const el of elements) {
                                        if (el.tagName === 'BUTTON' || el.tagName === 'DIV' || el.tagName === 'SPAN' || el.tagName === 'SVG') {
                                            el.click();
                                            return true;
                                        }
                                    }
                                }
                                
                                return false;
                            `);
                            console.log('使用JavaScript尝试关闭登录弹窗');
                        } catch (e) {
                            console.log('JavaScript关闭登录弹窗失败:', e);
                        }
                        
                        // 方法3：如果无法关闭，则尝试继续操作，但要记录已遇到登录墙
                        console.log('警告：可能无法完全关闭登录弹窗，搜索结果可能受限');
                        
                        // 检查登录弹窗是否仍然存在
                        await new Promise(resolve => setTimeout(resolve, 2000));
                        
                        const loginElements: WebElement[] = await driver.findElements(
                            By.xpath('//*[contains(text(), "微信扫码") or contains(text(), "登录后") or contains(text(), "免费使用")]')
                        );
                        
                        if (loginElements.length > 0 && await loginElements[0].isDisplayed()) {
                            console.log('登录弹窗仍然存在，无法绕过');
                            
                            // 备选方案：尝试直接访问搜索页面而不是首页
                            try {
                                console.log('尝试直接访问秘塔搜索页面...');
                                // 直接构建搜索URL
                                const searchUrl = `https://metaso.cn/search?q=${encodeURIComponent(query)}`;
                                await driver.get(searchUrl);
                                console.log(`已访问直接搜索URL: ${searchUrl}`);
                                
                                // 等待页面加载
                                await new Promise(resolve => setTimeout(resolve, 5000));
                                await this.scraperService.takeScreenshot('mitata_direct_search');
                                
                                // 再次检查登录弹窗
                                const loginCheck: WebElement[] = await driver.findElements(
                                    By.xpath('//*[contains(text(), "微信扫码") or contains(text(), "登录后") or contains(text(), "免费使用")]')
                                );
                                
                                if (loginCheck.length > 0 && await loginCheck[0].isDisplayed()) {
                                    console.log('直接搜索URL仍然需要登录，无法绕过登录要求');
                                    throw new Error('秘塔搜索需要登录，无法绕过');
                                } else {
                                    console.log('成功使用直接搜索URL绕过登录');
                                }
                            } catch (directError) {
                                console.log('直接搜索URL尝试失败:', directError);
                                throw new Error('秘塔搜索需要登录，请先登录账号');
                            }
                        }
                    }
                } catch (e: unknown) {
                    console.log('处理登录弹窗时出错:', e);
                    
                    // 如果错误是由于需要登录导致的，直接退出
                    if (e instanceof Error && e.message && e.message.includes('需要登录')) {
                        return {
                            content: '',
                            links: [],
                            status: 'error',
                            error: '秘塔搜索服务需要登录：秘塔现要求通过微信扫码或手机验证登录后才能使用服务。'
                        };
                    }
                }
                
                // 检查页面是否完全加载
                const readyState = await driver.executeScript("return document.readyState");
                console.log(`页面加载状态: ${readyState}`);
                if (readyState !== 'complete') {
                    console.log('页面未完全加载，等待额外时间');
                    await new Promise(resolve => setTimeout(resolve, 5000));
                }
                
                // 检查是否有验证码或登录提示
                const pageSource = await driver.getPageSource();
                if (pageSource.includes('验证码') || pageSource.includes('captcha')) {
                    console.log('检测到验证码，截图以供分析');
                    await this.scraperService.takeScreenshot('mitata_captcha');
                    throw new Error('网站要求验证码');
                }
                
                // 截图调试
                await this.scraperService.takeScreenshot('mitata_home');
                console.log('秘塔页面截图完成');
                
                // 使用XPath定位输入框
                const inputXPath = '//*[@id="searchRoot"]/div[2]/div/div[1]/div/div[2]/div[4]/form/div[1]/textarea';
                console.log(`尝试使用XPath查找输入框: ${inputXPath}`);
                
                // 备选XPath集合，防止网站结构变化
                const alternativeInputXPaths = [
                    inputXPath,
                    '//textarea[contains(@class, "search-consult-textarea")]',
                    '//textarea[contains(@placeholder, "问")]',
                    '//div[contains(@class, "search")]//textarea',
                    '//form//textarea'
                ];
                
                try {
                    // 尝试所有可能的XPath
                    let searchInput: WebElement | null = null;
                    let usedXPath = '';
                    
                    for (const xpath of alternativeInputXPaths) {
                        try {
                            console.log(`尝试XPath: ${xpath}`);
                            const elements: WebElement[] = await driver.findElements(By.xpath(xpath));
                            if (elements.length > 0) {
                                for (const element of elements) {
                                    if (await element.isDisplayed() && await element.isEnabled()) {
                                        searchInput = element;
                                        usedXPath = xpath;
                                        break;
                                    }
                                }
                                if (searchInput) break;
                            }
                        } catch (e) {
                            console.log(`XPath ${xpath} 查找失败:`, e);
                        }
                    }
                    
                    if (!searchInput) {
                        throw new Error('无法找到输入框通过所有备选XPath');
                    }
                    
                    console.log(`找到秘塔输入框 (使用XPath: ${usedXPath})`);
                    
                    // 清除并输入搜索内容
                    await searchInput.clear();
                    // 使用模拟输入而不是直接sendKeys
                    for (const char of query) {
                        await searchInput.sendKeys(char);
                        await new Promise(resolve => setTimeout(resolve, Math.random() * 10 + 10));
                    }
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
                    try {
                        // 等待元素可交互
                        await driver.wait(until.elementIsVisible(sendButton0), 10000);
                        await driver.wait(until.elementIsEnabled(sendButton0), 10000);
                        // 尝试正常点击
                        await sendButton0.click();
                        console.log('成功点击深入研究按钮（常规方式）');
                    } catch (clickError) {
                        console.log('深入研究按钮点击失败，尝试备选方案:', clickError);
                        try {
                            // 尝试滚动到按钮位置
                            await driver.executeScript("arguments[0].scrollIntoView(true);", sendButton0);
                            await new Promise(resolve => setTimeout(resolve, 1000));
                            
                            // 尝试JavaScript点击
                            await driver.executeScript("arguments[0].click();", sendButton0);
                            console.log('成功点击深入研究按钮（JavaScript方式）');
                        } catch (jsClickError) {
                            console.error('所有点击方式都失败:', jsClickError);
                            // 继续执行，因为这个按钮可能不是必须的
                            console.log('跳过深入研究按钮点击');
                        }
                    }
                    // 截图
                    await this.scraperService.takeScreenshot('mitata_after_input');
                    
                    // 使用XPath定位提交按钮
                    const buttonXPath = '//*[@id="searchRoot"]/div[2]/div/div[1]/div/div[2]/div[4]/form/div[2]/div[3]';
                    console.log(`尝试使用XPath查找按钮: ${buttonXPath}`);
                    
                    // 再次检查是否有模态框
                    await this.handlePossibleModalOrOverlay(driver);
                    
                    // 等待按钮加载
                    const sendButton: WebElement | null = await driver.wait(
                        until.elementLocated(By.xpath(buttonXPath)),
                        10000
                    );
                    console.log('找到秘塔发送按钮');
                    
                    // 截图当前状态
                    await this.scraperService.takeScreenshot('mitata_before_send_button_click');
                    
                    // 点击发送按钮
                    try {
                        // 尝试正常点击
                        await sendButton.click();
                        console.log('成功点击发送按钮（常规方式）');
                    } catch (clickError) {
                        console.log('常规点击失败，尝试备选方案:', clickError);
                        
                        // 再次处理可能的模态框
                        await this.handlePossibleModalOrOverlay(driver);
                        
                        try {
                            // 尝试滚动到按钮位置
                            await driver.executeScript("arguments[0].scrollIntoView(true);", sendButton);
                            await new Promise(resolve => setTimeout(resolve, 1000));
                            
                            // 尝试JavaScript点击
                            await driver.executeScript("arguments[0].click();", sendButton);
                            console.log('成功点击发送按钮（JavaScript方式）');
                        } catch (jsClickError) {
                            console.error('JavaScript点击也失败:', jsClickError);
                            
                            // 尝试使用更激进的方法：移除所有遮罩并强制点击
                            try {
                                await driver.executeScript(`
                                    // 移除所有可能的遮罩层
                                    document.querySelectorAll('.MuiBackdrop-root, .overlay, [aria-hidden="true"]').forEach(el => {
                                        if (el && el.parentNode) el.parentNode.removeChild(el);
                                    });
                                    
                                    // 查找并触发点击提交表单
                                    let forms = document.querySelectorAll('form');
                                    if (forms.length > 0) {
                                        forms[0].submit();
                                        return true;
                                    }
                                    
                                    // 查找所有发送按钮并点击
                                    let buttons = document.querySelectorAll('button, [role="button"], [aria-label*="发送"], [aria-label*="搜索"]');
                                    for (let btn of buttons) {
                                        if (btn.textContent.includes('发送') || 
                                            btn.getAttribute('aria-label')?.includes('发送') ||
                                            btn.getAttribute('aria-label')?.includes('搜索')) {
                                            btn.click();
                                            return true;
                                        }
                                    }
                                    
                                    // 最后尝试回车提交
                                    let inputs = document.querySelectorAll('textarea, input');
                                    if (inputs.length > 0) {
                                        let event = new KeyboardEvent('keypress', {
                                            key: 'Enter',
                                            code: 'Enter',
                                            keyCode: 13,
                                            which: 13,
                                            bubbles: true
                                        });
                                        inputs[0].dispatchEvent(event);
                                        return true;
                                    }
                                    
                                    return false;
                                `);
                                console.log('尝试了强制JavaScript提交');
                            } catch (forceError) {
                                console.error('所有点击方式都失败:', forceError);
                                throw new Error('无法点击发送按钮');
                            }
                        }
                    }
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
                        console.error('超时详情:', e instanceof Error ? e.message : '未知错误');
                        // 捕获并保存当前页面截图，以便分析错误
                        await this.scraperService.takeScreenshot('mitata_timeout_error');
                        
                        // 记录当前页面URL，帮助诊断问题
                        const currentUrl = await driver.getCurrentUrl();
                        console.log(`当前页面URL: ${currentUrl}`);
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
                    const links: LinkItem[] = [];
                    try {
                        const linkElements: WebElement[] = await driver.findElements(By.xpath(linksXPath));
                        console.log(`找到 ${linkElements.length} 个链接元素`);
                        // 获取所有链接
                        for (const linkElement of linkElements) {
                            try {
                                // 尝试在此元素内查找<a>标签
                                const anchorElements: WebElement[] = await linkElement.findElements(By.css('a'));
                                for (const anchor of anchorElements) {
                                    const href = await anchor.getAttribute('href');
                                    if (href && href.startsWith('http')) {
                                        links.push({ title: href, source: new URL(href).hostname, url: href });
                                        console.log(`找到链接: ${href}`);
                                    }
                                }
                            } catch (e) {
                                console.log('获取链接时出错:', e);
                            }
                        }
                    } catch (e) {
                        // 备选方案：使用CSS选择器直接获取所有链接
                        console.log('查找链接元素时出错:', e);
                        try {
                            const fallbackLinks: WebElement[] = await driver.findElements(By.css('a[href*="http"]'));
                            for (const link of fallbackLinks) {
                                const href = await link.getAttribute('href');
                                if (href && href.startsWith('http')) {
                                    links.push({ title: href, source: new URL(href).hostname, url: href });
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
                    
                    let searchInput: WebElement | null = null;
                    for (const selector of possibleSelectors) {
                        try {
                            console.log(`尝试查找选择器: ${selector}`);
                            const elements: WebElement[] = await driver.findElements(By.css(selector));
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
                    
                    let sendButton: WebElement | null = null;
                    for (const selector of possibleButtonSelectors) {
                        try {
                            const elements: WebElement[] = await driver.findElements(By.css(selector));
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
                    const allLinks: WebElement[] = await driver.findElements(By.css('a[href*="http"]'));
                    const links: LinkItem[] = [];
                    for (const link of allLinks) {
                        const href = await link.getAttribute('href');
                        if (href && href.startsWith('http')) {
                            links.push({ title: href, source: new URL(href).hostname, url: href });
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
                if (retries > 0) {
                    console.log(`搜索失败，将重试，剩余重试次数: ${retries}`);
                    retries--;
                    // 重置状态后继续循环
                    continue;
                }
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
        
        // 如果所有重试都失败，返回错误
        return {
            content: '',
            links: [],
            status: 'error',
            error: '达到最大重试次数，搜索失败'
        };
    }

    /**
     * 更新秘塔网站的Cookie配置
     * @param cookies 新的cookie配置
     */
    public updateMetasoCookies(cookies: {
        sessionCookies?: Array<{name: string, value: string, domain: string, path?: string}>,
        functionalCookies?: Array<{name: string, value: string, domain: string, path?: string}>
    }): void {
        if (cookies.sessionCookies) {
            this.metasoCookiesConfig.sessionCookies = cookies.sessionCookies;
        }
        if (cookies.functionalCookies) {
            this.metasoCookiesConfig.functionalCookies = cookies.functionalCookies;
        }
        console.log('已更新秘塔Cookie配置');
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
            console.log(content)
            // 获取参考链接
            const links = await this.extractReferences(driver);
            console.log(links)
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
    private async extractContent(driver: WebDriver): Promise<string> {
        const contentElement = await driver.findElement(SELECTORS.RESULT_CONTENT);
        const content = await contentElement.getText();
        return content;
    }
    private async extractReferences(driver: WebDriver): Promise<LinkItem[]> {
        const links: LinkItem[] = [];
        try {
          const items: WebElement[] = await driver.findElements(SELECTORS.REFERENCE_ITEM);
          for (const item of items) {
            try {
              const title = await item.findElement(SELECTORS.REFERENCE_TITLE).getText();
              const source = await item.findElement(SELECTORS.REFERENCE_SOURCE).getText();
              const url = await this.extractActualLink(item);
              links.push({ title, source, url });
            } catch (e) {
              console.error('提取单个引用失败:', e);
            }
          }
        } catch (error) {
          console.log('结构化引用提取失败，回退到全链接提取');
          return this.extractAllLinks(driver);
        }
        return links;
      }
      
    private async waitForResults(driver: WebDriver): Promise<void> {
        await driver.wait(
          until.elementLocated(SELECTORS.RESULT_CONTENT),
          15000,
          '结果内容未加载'
        );
        const contentElement = await driver.findElement(SELECTORS.RESULT_CONTENT);
        await driver.wait(
          until.elementTextMatches(contentElement, /\S/), // 等待非空文本
          10000
        );
      }
      
    
    // 或直接在参数位置使用类型引用（备用方案）
    private async extractActualLink(element: WebElement): Promise<string> {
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
            const anchors: WebElement[] = await driver.findElements(By.css('a[href*="http"]'));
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
            const contentElements: WebElement[] = await driver.findElements(By.css('.ai-result, .result-content, .content, .search-results, .ai-answer'));
            let content = '';
            for (const element of contentElements) {
                const text = await element.getText();
                console.log('获取夸克内容片段:', text.substring(0, 50) + '...');
                content += text + '\n';
            }
            
            // 获取参考链接
            const links: WebElement[] = await driver.findElements(By.css('.result-url, a[href*="http"]:not([href*="quark.sm.cn"])'));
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
            let mitataResult;
            try {
                console.log('尝试执行秘塔搜索...');
                mitataResult = await this.searchMitata(query);
            } catch (mitataError) {
                console.error('秘塔搜索失败:', mitataError);
                mitataResult = {
                    content: '',
                    links: [],
                    status: 'error',
                    error: '秘塔搜索现需要微信登录，暂不可用。请使用其他搜索引擎。'
                };
            }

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
                '秘塔': { content: '', links: [], status: 'error', error: '秘塔搜索现需要微信登录，暂不可用' },
                'DeepSeek': { content: '', links: [], status: 'error', error: '搜索失败' },
                '夸克AI': { content: '', links: [], status: 'error', error: '搜索失败' }
            };
        }
    }

    private async handlePossibleModalOrOverlay(driver: WebDriver): Promise<void> {
        try {
            // 尝试查找常见的模态框元素
            const modalElements: WebElement[] = await driver.findElements(
                By.css('.MuiModal-root, .MuiDialog-root, .modal, [role="dialog"], .MuiBackdrop-root')
            );
            
            if (modalElements.length > 0) {
                console.log(`发现 ${modalElements.length} 个可能的模态框元素，尝试关闭`);
                
                // 尝试方法1：点击ESC键关闭模态框
                await driver.actions().sendKeys(Key.ESCAPE).perform();
                console.log('已发送ESC键尝试关闭模态框');
                await new Promise(resolve => setTimeout(resolve, 1000));
                
                // 尝试方法2：查找并点击关闭按钮
                const closeButtons: WebElement[] = await driver.findElements(
                    By.css('.close-button, .MuiDialogActions-root button, button[aria-label="关闭"], .close, .MuiIconButton-root')
                );
                
                for (const button of closeButtons) {
                    try {
                        if (await button.isDisplayed()) {
                            console.log('找到关闭按钮，尝试点击');
                            await button.click();
                            break;
                        }
                    } catch (e) {
                        console.log('点击关闭按钮失败:', e);
                    }
                }
                
                // 尝试方法3：使用JavaScript移除模态框
                await driver.executeScript(`
                    document.querySelectorAll('.MuiModal-root, .MuiDialog-root, .modal, [role="dialog"], .MuiBackdrop-root').forEach(el => {
                        if (el && el.parentNode) {
                            el.parentNode.removeChild(el);
                        }
                    });
                    // 移除body上的no-scroll类
                    document.body.classList.remove('no-scroll', 'modal-open');
                    document.body.style.overflow = 'auto';
                `);
                console.log('已尝试使用JavaScript移除模态框');
                
                await new Promise(resolve => setTimeout(resolve, 1000));
            } else {
                console.log('未检测到模态框元素');
            }
        } catch (e) {
            console.log('处理模态框时出错:', e);
        }
    }
} 