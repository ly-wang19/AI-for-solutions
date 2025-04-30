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
const ScraperService_1 = require("./services/ScraperService");
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
// 创建测试结果目录
const resultsDir = path_1.default.join(__dirname, '..', 'test-results');
if (!fs_1.default.existsSync(resultsDir)) {
    fs_1.default.mkdirSync(resultsDir, { recursive: true });
}
function saveResults(filename, content) {
    return __awaiter(this, void 0, void 0, function* () {
        const filePath = path_1.default.join(resultsDir, filename);
        fs_1.default.writeFileSync(filePath, content, 'utf-8');
        console.log(`结果已保存到: ${filePath}`);
    });
}
function testScraper() {
    return __awaiter(this, void 0, void 0, function* () {
        const scraperService = new ScraperService_1.ScraperService();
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
                const baiduContent = yield scraperService.scrapeBaiduBaike(name).catch(err => {
                    console.error(`百度百科爬取失败: ${err.message}`);
                    return `爬取失败: ${err.message}`;
                });
                const endBaidu = Date.now();
                console.log(`百度百科爬取${baiduContent.includes('爬取失败') ? '失败' : '成功'}`);
                console.log(`用时: ${(endBaidu - startBaidu) / 1000}秒`);
                console.log(`内容长度: ${baiduContent.length}字符`);
                console.log(`内容预览: ${baiduContent.substring(0, 100)}...`);
                // 保存结果
                yield saveResults(`${name}-baidu-${Date.now()}.txt`, baiduContent);
                // 测试维基百科
                console.log(`\n[测试] 维基百科爬取: ${name}`);
                const startWiki = Date.now();
                const wikiContent = yield scraperService.scrapeWikipedia(name).catch(err => {
                    console.error(`维基百科爬取失败: ${err.message}`);
                    return `爬取失败: ${err.message}`;
                });
                const endWiki = Date.now();
                console.log(`维基百科爬取${wikiContent.includes('爬取失败') ? '失败' : '成功'}`);
                console.log(`用时: ${(endWiki - startWiki) / 1000}秒`);
                console.log(`内容长度: ${wikiContent.length}字符`);
                console.log(`内容预览: ${wikiContent.substring(0, 100)}...`);
                // 保存结果
                yield saveResults(`${name}-wiki-${Date.now()}.txt`, wikiContent);
            }
            catch (error) {
                console.error(`测试失败: ${error.message}`);
            }
        }
        // 关闭
        try {
            yield scraperService.close();
            console.log('\n所有测试完成，WebDriver已关闭');
        }
        catch (error) {
            console.error('关闭WebDriver失败:', error);
        }
        process.exit(0);
    });
}
// 执行测试
console.log('启动爬虫测试...');
testScraper().catch(err => {
    console.error('测试执行失败:', err);
    process.exit(1);
});
