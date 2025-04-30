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
Object.defineProperty(exports, "__esModule", { value: true });
exports.exportRouter = void 0;
const express_1 = require("express");
const ExportService_1 = require("../services/ExportService");
const CompanyService_1 = require("../services/CompanyService");
const AIRecommendationService_1 = require("../services/AIRecommendationService");
const Company_1 = require("../entities/Company");
const AIRecommendation_1 = require("../entities/AIRecommendation");
const uuid_1 = require("uuid");
exports.exportRouter = (0, express_1.Router)();
const exportService = new ExportService_1.ExportService();
const companyService = new CompanyService_1.CompanyService();
const recommendationService = new AIRecommendationService_1.AIRecommendationService();
// GET路由处理程序
exports.exportRouter.get('/word', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { companyName } = req.query;
        if (!companyName) {
            return res.status(400).json({ error: '缺少公司名称参数' });
        }
        const company = yield companyService.getCompanyByName(companyName);
        if (!company) {
            return res.status(404).json({ error: '未找到公司' });
        }
        const recommendations = yield recommendationService.getRecommendations(companyName);
        yield exportService.exportToWord(company, recommendations, res);
    }
    catch (error) {
        console.error('导出Word失败:', error);
        res.status(500).json({ error: '导出Word失败' });
    }
}));
exports.exportRouter.get('/ppt', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { companyName } = req.query;
        if (!companyName) {
            return res.status(400).json({ error: '缺少公司名称参数' });
        }
        const company = yield companyService.getCompanyByName(companyName);
        if (!company) {
            return res.status(404).json({ error: '未找到公司' });
        }
        const recommendations = yield recommendationService.getRecommendations(companyName);
        yield exportService.exportToPPT(company, recommendations, res);
    }
    catch (error) {
        console.error('导出PPT失败:', error);
        res.status(500).json({ error: '导出PPT失败' });
    }
}));
// POST路由处理程序
exports.exportRouter.post('/word', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        console.log('收到Word导出请求:', JSON.stringify(req.body, null, 2));
        const { company: companyData, recommendations: recommendationsData } = req.body;
        if (!companyData) {
            console.error('缺少公司信息');
            return res.status(400).json({ error: '缺少公司信息' });
        }
        // 验证公司必需字段
        const requiredFields = ['name', 'founder', 'executives'];
        const missingFields = requiredFields.filter(field => !companyData[field]);
        if (missingFields.length > 0) {
            console.error('公司数据缺少必需字段:', missingFields);
            return res.status(400).json({ error: `公司数据缺少必需字段: ${missingFields.join(', ')}` });
        }
        // 验证创始人信息
        if (!companyData.founder.name || !Array.isArray(companyData.founder.views)) {
            console.error('创始人信息不完整');
            return res.status(400).json({ error: '创始人信息不完整' });
        }
        // 验证高管信息
        if (!Array.isArray(companyData.executives) || companyData.executives.length === 0) {
            console.error('缺少高管信息');
            return res.status(400).json({ error: '缺少高管信息' });
        }
        // 验证推荐方案
        if (!Array.isArray(recommendationsData) || recommendationsData.length === 0) {
            console.error('缺少推荐方案数据');
            return res.status(400).json({ error: '缺少推荐方案数据' });
        }
        // 构建公司对象
        const company = new Company_1.Company();
        Object.assign(company, companyData);
        // 构建推荐方案对象
        const recommendations = recommendationsData.map(recData => {
            const rec = new AIRecommendation_1.AIRecommendation();
            const id = (0, uuid_1.v4)(); // 生成唯一ID
            Object.assign(rec, Object.assign(Object.assign({}, recData), { id, recommendationId: `REC-${id.slice(0, 8)}`, predictedImpact: {
                    efficiency: 0,
                    costReduction: 0,
                    roiMonths: 0
                }, confidence: 1, company }));
            return rec;
        });
        console.log('开始导出Word文档...');
        console.log('公司信息:', JSON.stringify(company, null, 2));
        console.log('推荐方案:', JSON.stringify(recommendations, null, 2));
        yield exportService.exportToWord(company, recommendations, res);
    }
    catch (error) {
        console.error('Word导出失败:', error);
        console.error('错误堆栈:', error.stack);
        if (!res.headersSent) {
            res.status(500).json({
                error: 'Word导出失败',
                message: error.message,
                stack: error.stack
            });
        }
    }
}));
exports.exportRouter.post('/ppt', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        console.log('收到PPT导出请求:', JSON.stringify(req.body, null, 2));
        const { company: companyData, recommendations: recommendationsData } = req.body;
        if (!companyData) {
            console.error('缺少公司信息');
            return res.status(400).json({ error: '缺少公司信息' });
        }
        // 验证公司必需字段
        const requiredFields = ['name', 'founder', 'executives'];
        const missingFields = requiredFields.filter(field => !companyData[field]);
        if (missingFields.length > 0) {
            console.error('公司数据缺少必需字段:', missingFields);
            return res.status(400).json({ error: `公司数据缺少必需字段: ${missingFields.join(', ')}` });
        }
        // 验证创始人信息
        if (!companyData.founder.name || !Array.isArray(companyData.founder.views)) {
            console.error('创始人信息不完整');
            return res.status(400).json({ error: '创始人信息不完整' });
        }
        // 验证高管信息
        if (!Array.isArray(companyData.executives) || companyData.executives.length === 0) {
            console.error('缺少高管信息');
            return res.status(400).json({ error: '缺少高管信息' });
        }
        // 验证推荐方案
        if (!Array.isArray(recommendationsData) || recommendationsData.length === 0) {
            console.error('缺少推荐方案数据');
            return res.status(400).json({ error: '缺少推荐方案数据' });
        }
        // 构建公司对象
        const company = new Company_1.Company();
        Object.assign(company, companyData);
        // 构建推荐方案对象
        const recommendations = recommendationsData.map(recData => {
            const rec = new AIRecommendation_1.AIRecommendation();
            const id = (0, uuid_1.v4)(); // 生成唯一ID
            Object.assign(rec, Object.assign(Object.assign({}, recData), { id, recommendationId: `REC-${id.slice(0, 8)}`, predictedImpact: {
                    efficiency: 0,
                    costReduction: 0,
                    roiMonths: 0
                }, confidence: 1, company }));
            return rec;
        });
        console.log('开始导出PPT...');
        console.log('公司信息:', JSON.stringify(company, null, 2));
        console.log('推荐方案:', JSON.stringify(recommendations, null, 2));
        yield exportService.exportToPPT(company, recommendations, res);
    }
    catch (error) {
        console.error('PPT导出失败:', error);
        console.error('错误堆栈:', error.stack);
        if (!res.headersSent) {
            res.status(500).json({
                error: 'PPT导出失败',
                message: error.message,
                stack: error.stack
            });
        }
    }
}));
