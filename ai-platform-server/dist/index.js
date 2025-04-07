"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("reflect-metadata");
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const database_1 = require("./config/database");
const CompanyService_1 = require("./services/CompanyService");
const ScraperService_1 = require("./services/ScraperService");
const app = (0, express_1.default)();
app.use((0, cors_1.default)());
app.use(express_1.default.json());
const companyService = new CompanyService_1.CompanyService();
const scraperService = new ScraperService_1.ScraperService();
// API路由
app.post('/api/companies', async (req, res) => {
    try {
        const company = await companyService.findOrCreateCompany(req.body);
        res.json(company);
    }
    catch (error) {
        if (error instanceof Error) {
            res.status(500).json({ error: error.message });
        }
        else {
            res.status(500).json({ error: 'An unknown error occurred' });
        }
    }
});
app.get('/api/companies/:name', async (req, res) => {
    try {
        const company = await companyService.getCompanyByName(req.params.name);
        if (!company) {
            return res.status(404).json({ error: 'Company not found' });
        }
        res.json(company);
    }
    catch (error) {
        if (error instanceof Error) {
            res.status(500).json({ error: error.message });
        }
        else {
            res.status(500).json({ error: 'An unknown error occurred' });
        }
    }
});
app.get('/api/companies/:name/recommendations', async (req, res) => {
    try {
        const company = await companyService.getCompanyByName(req.params.name);
        if (!company) {
            return res.status(404).json({ error: 'Company not found' });
        }
        const recommendations = await companyService.getCompanyRecommendations(req.params.name);
        // 返回数组格式的推荐方案，去掉不需要的字段
        const formattedRecommendations = recommendations.map(({ id, createdAt, updatedAt, company, ...rest }) => rest);
        res.json(formattedRecommendations);
    }
    catch (error) {
        console.error('Error getting recommendations:', error);
        if (error instanceof Error) {
            res.status(500).json({ error: error.message });
        }
        else {
            res.status(500).json({ error: 'An unknown error occurred' });
        }
    }
});
app.post('/api/companies/:name/recommendations', async (req, res) => {
    try {
        const company = await companyService.getCompanyByName(req.params.name);
        if (!company) {
            return res.status(404).json({ error: 'Company not found' });
        }
        // 确保 recommendations 是一个数组
        const recommendations = Array.isArray(req.body) ? req.body : [req.body];
        console.log('Received recommendations:', JSON.stringify(recommendations, null, 2));
        // 去除每个推荐中的 id 字段（如果存在）
        const cleanedRecommendations = recommendations.map(({ id, ...rest }) => rest);
        const savedRecommendations = await companyService.saveRecommendations(company, cleanedRecommendations);
        // 返回数组格式的推荐方案，去掉不需要的字段
        const formattedRecommendations = savedRecommendations.map(({ id, createdAt, updatedAt, company, ...rest }) => rest);
        res.json(formattedRecommendations);
    }
    catch (error) {
        console.error('Error saving recommendations:', error);
        if (error instanceof Error) {
            res.status(500).json({ error: error.message });
        }
        else {
            res.status(500).json({ error: 'An unknown error occurred' });
        }
    }
});
// 爬虫路由
app.get('/api/scrape/baike/:name', async (req, res) => {
    try {
        console.log(`开始爬取百度百科: ${req.params.name}`);
        const content = await scraperService.scrapeBaiduBaike(req.params.name);
        if (!content) {
            console.log(`未获取到百度百科内容: ${req.params.name}`);
            return res.status(404).json({ error: '未找到相关百度百科内容' });
        }
        console.log(`成功获取百度百科内容，长度: ${content.length}字符`);
        res.json({ content });
    }
    catch (error) {
        console.error('百度百科爬取失败:', error);
        if (error instanceof Error) {
            res.status(500).json({
                error: error.message,
                stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
            });
        }
        else {
            res.status(500).json({ error: '爬取过程中发生未知错误' });
        }
    }
});
// 启动服务器
const PORT = process.env.PORT || 3001;
database_1.AppDataSource.initialize()
    .then(() => {
    console.log('Database connection initialized');
    app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
    });
})
    .catch((error) => {
    console.error('Error initializing database:', error.message);
    process.exit(1);
});
//# sourceMappingURL=index.js.map