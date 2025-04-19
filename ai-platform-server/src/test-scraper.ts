import { ScraperService } from './services/ScraperService';
import fs from 'fs';
import path from 'path';

// 创建测试结果目录
const resultsDir = path.join(__dirname, '..', 'test-results');
if (!fs.existsSync(resultsDir)) {
  fs.mkdirSync(resultsDir, { recursive: true });
}

async function saveResults(filename: string, content: string) {
  const filePath = path.join(resultsDir, filename);
  fs.writeFileSync(filePath, content, 'utf-8');
  console.log(`结果已保存到: ${filePath}`);
}

async function testScraper() {
  const scraperService = new ScraperService();
  const testNames = process.argv.slice(2).length > 0 
    ? process.argv.slice(2) 
    : ['马云', '马斯克', '李彦宏', '苹果公司', '微软'];

  console.log(`开始测试爬虫，测试对象: ${testNames.join(', ')}`);
  
  for (const name of testNames) {
    console.log(`\n=============== 测试对象: ${name} ===============`);
    
    try {
      // 测试百度百科
      console.log(`\n[测试] 百度百科爬取: ${name}`);
      const startBaidu = Date.now();
      const baiduContent = await scraperService.scrapeBaiduBaike(name).catch(err => {
        console.error(`百度百科爬取失败: ${err.message}`);
        return `爬取失败: ${err.message}`;
      });
      const endBaidu = Date.now();
      
      console.log(`百度百科爬取${baiduContent.includes('爬取失败') ? '失败' : '成功'}`);
      console.log(`用时: ${(endBaidu - startBaidu) / 1000}秒`);
      console.log(`内容长度: ${baiduContent.length}字符`);
      console.log(`内容预览: ${baiduContent.substring(0, 100)}...`);
      
      // 保存结果
      await saveResults(`${name}-baidu-${Date.now()}.txt`, baiduContent);
      
      // 测试维基百科
      console.log(`\n[测试] 维基百科爬取: ${name}`);
      const startWiki = Date.now();
      const wikiContent = await scraperService.scrapeWikipedia(name).catch(err => {
        console.error(`维基百科爬取失败: ${err.message}`);
        return `爬取失败: ${err.message}`;
      });
      const endWiki = Date.now();
      
      console.log(`维基百科爬取${wikiContent.includes('爬取失败') ? '失败' : '成功'}`);
      console.log(`用时: ${(endWiki - startWiki) / 1000}秒`);
      console.log(`内容长度: ${wikiContent.length}字符`);
      console.log(`内容预览: ${wikiContent.substring(0, 100)}...`);
      
      // 保存结果
      await saveResults(`${name}-wiki-${Date.now()}.txt`, wikiContent);
      
    } catch (error: any) {
      console.error(`测试失败: ${error.message}`);
    }
  }
  
  // 关闭
  try {
    await scraperService.close();
    console.log('\n所有测试完成，WebDriver已关闭');
  } catch (error: any) {
    console.error('关闭WebDriver失败:', error);
  }
  
  process.exit(0);
}

// 执行测试
console.log('启动爬虫测试...');
testScraper().catch(err => {
  console.error('测试执行失败:', err);
  process.exit(1);
}); 