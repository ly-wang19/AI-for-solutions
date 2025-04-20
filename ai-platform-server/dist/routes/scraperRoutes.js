"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const ScraperService_1 = require("../services/ScraperService");
const axios_1 = __importDefault(require("axios"));
const router = (0, express_1.Router)();
// Serper API配置
const SERPER_API_KEY = process.env.SERPER_API_KEY || 'b27fc0d9f8c15ac9af3af27e0d0968d89c775f5e';
const SERPER_API_URL = 'https://google.serper.dev/search';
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
// 添加百度百科爬取路由
router.get('/baike/:name', async (req, res) => {
    try {
        console.log(`开始爬取百度百科: ${req.params.name}`);
        const scraperService = new ScraperService_1.ScraperService();
        const result = await scraperService.scrapeBaike(req.params.name);
        res.json({ content: result });
    }
    catch (error) {
        console.error('百度百科爬取失败:', error);
        if (error instanceof Error) {
            res.status(500).json({ error: error.message });
        }
        else {
            res.status(500).json({ error: '未知错误' });
        }
    }
});
// 添加Serper API代理路由
router.post('/serper', async (req, res) => {
    try {
        const { q, gl, hl, num, searchType } = req.body;
        if (!q) {
            return res.status(400).json({
                success: false,
                error: '缺少搜索查询参数'
            });
        }
        console.log(`代理Serper API搜索请求: ${q}${searchType ? ', 类型: ' + searchType : ''}`);
        // 确定API端点
        let apiUrl = SERPER_API_URL;
        if (searchType === 'images') {
            apiUrl = SERPER_API_URL + '/images';
        }
        // 调用Serper API
        const response = await axios_1.default.post(apiUrl, {
            q,
            gl: gl || 'cn',
            hl: hl || 'zh-cn',
            num: num || 5,
            ...(searchType && { searchType })
        }, {
            headers: {
                'X-API-KEY': SERPER_API_KEY,
                'Content-Type': 'application/json'
            },
            timeout: 15000 // 15秒超时
        });
        // 返回搜索结果
        console.log(`Serper API搜索成功: ${q}, 返回数据长度:`, JSON.stringify(response.data).length);
        res.json(response.data);
    }
    catch (error) {
        console.error('Serper API搜索请求失败:', error.message);
        // 处理图片搜索的特殊情况
        if (req.body.searchType === 'images') {
            // 返回一个替代图片结果
            return res.json({
                images: [
                    {
                        imageUrl: 'https://via.placeholder.com/150',
                        title: '替代图片 (API调用失败)',
                        source: '系统生成',
                        originalWidth: 150,
                        originalHeight: 150
                    }
                ]
            });
        }
        // 返回通用错误响应
        res.status(500).json({
            success: false,
            error: 'Serper API调用失败',
            message: error.message,
            // 返回空结果，避免前端崩溃
            organic: [],
            relatedQuestions: []
        });
    }
});
exports.default = router;
//# sourceMappingURL=scraperRoutes.js.map