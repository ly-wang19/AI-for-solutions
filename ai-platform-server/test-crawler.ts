import WebsiteCrawlerService from './src/services/WebsiteCrawlerService';

async function testCrawler() {
  console.log('开始测试爬虫...');
  
  try {
    const url = 'https://www.muyuanfoods.com/';
    const companyName = '牧原食品';
    
    console.log(`爬取网站: ${url}`);
    
    // 设置爬虫配置
    const config = {
      maxPages: 30,           // 最多爬取30个页面
      maxDepth: 3,            // 最大深度3层
      usePuppeteer: true,     // 启用Puppeteer处理SPA
      puppeteerTimeout: 15000, // 15秒超时
      concurrentRequests: 3    // 并发数降低，避免被封
    };
    
    // 开始爬取
    const startTime = Date.now();
    const pages = await WebsiteCrawlerService.crawl(url, companyName, config);
    const endTime = Date.now();
    
    console.log(`爬取完成，耗时: ${(endTime - startTime) / 1000}秒`);
    console.log(`爬取到 ${pages.length} 个页面`);
    
    // 打印每个页面的URL和标题
    console.log('\n爬取的页面:');
    pages.forEach((page, index) => {
      console.log(`${index + 1}. ${page.title} - ${page.url} (类型: ${page.type})`);
    });
    
    // 分析特殊路由
    const spaPages = pages.filter(page => page.url.includes('#/') || page.url.includes('#!'));
    console.log(`\n其中SPA页面数量: ${spaPages.length}`);
    if (spaPages.length > 0) {
      console.log('SPA页面列表:');
      spaPages.forEach((page, index) => {
        console.log(`${index + 1}. ${page.title} - ${page.url}`);
      });
    }
  } catch (error) {
    console.error('测试失败:', error);
  }
}

// 运行测试
testCrawler().catch(error => {
  console.error('测试脚本执行失败:', error);
}); 