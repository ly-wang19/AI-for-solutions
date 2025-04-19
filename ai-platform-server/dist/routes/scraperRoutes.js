"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const ScraperService_1 = require("../services/ScraperService");
const router = (0, express_1.Router)();
// 百度百科爬虫路由
router.get('/baidu/:name', async (req, res) => {
    const scraperService = new ScraperService_1.ScraperService(); // 为每个请求创建新的实例
    try {
        const { name } = req.params;
        console.log(`开始抓取百度百科: ${name}`);
        // 初始化爬虫服务
        await scraperService.initDriver();
        const content = await scraperService.scrapeBaiduBaike(name);
        console.log(`百度百科抓取成功，内容长度: ${content.length}`);
        res.json({
            success: true,
            data: content,
            source: 'baidu'
        });
    }
    catch (error) {
        console.error('百度百科抓取失败:', error);
        console.error('错误详情:', error.message);
        if (error.stack) {
            console.error('错误堆栈:', error.stack);
        }
        res.status(500).json({
            success: false,
            error: '百度百科抓取失败',
            details: error.message,
            source: 'baidu'
        });
    }
    finally {
        try {
            await scraperService.close();
        }
        catch (e) {
            console.error('关闭爬虫服务失败:', e);
        }
    }
});
// 维基百科爬虫路由
router.get('/wiki/:name', async (req, res) => {
    const scraperService = new ScraperService_1.ScraperService(); // 为每个请求创建新的实例
    try {
        const { name } = req.params;
        console.log(`开始抓取维基百科: ${name}`);
        // 初始化爬虫服务
        await scraperService.initDriver();
        const content = await scraperService.scrapeWikipedia(name);
        console.log(`维基百科抓取成功，内容长度: ${content.length}`);
        res.json({
            success: true,
            data: content,
            source: 'wikipedia'
        });
    }
    catch (error) {
        console.error('维基百科抓取失败:', error);
        console.error('错误详情:', error.message);
        if (error.stack) {
            console.error('错误堆栈:', error.stack);
        }
        res.status(500).json({
            success: false,
            error: '维基百科抓取失败',
            details: error.message,
            source: 'wikipedia'
        });
    }
    finally {
        try {
            await scraperService.close();
        }
        catch (e) {
            console.error('关闭爬虫服务失败:', e);
        }
    }
});
exports.default = router;
//# sourceMappingURL=scraperRoutes.js.map