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
const express_1 = require("express");
const CompanyService_1 = require("../services/CompanyService");
const axios_1 = __importDefault(require("axios"));
const router = (0, express_1.Router)();
const companyService = new CompanyService_1.CompanyService();
// Serper API配置
const SERPER_API_KEY = process.env.SERPER_API_KEY || 'b27fc0d9f8c15ac9af3af27e0d0968d89c775f5e';
const SERPER_API_URL = 'https://google.serper.dev/search';
// 创建或更新公司
router.post("/", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        console.log("接收到的公司数据:", JSON.stringify(req.body, null, 2));
        const company = yield companyService.findOrCreateCompany(req.body);
        console.log("保存的公司数据:", JSON.stringify(company, null, 2));
        res.json(company);
    }
    catch (error) {
        console.error("保存公司数据失败:", error);
        if (error instanceof Error) {
            res.status(500).json({ error: error.message });
        }
        else {
            res.status(500).json({ error: "发生未知错误" });
        }
    }
}));
// 获取公司信息
router.get("/:name", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const company = yield companyService.getCompanyByName(req.params.name);
        if (!company) {
            return res.status(404).json({ error: "未找到公司" });
        }
        res.json(company);
    }
    catch (error) {
        if (error instanceof Error) {
            res.status(500).json({ error: error.message });
        }
        else {
            res.status(500).json({ error: "发生未知错误" });
        }
    }
}));
// 公司网站识别路由
router.post('/company/website', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    try {
        const { companyName } = req.body;
        if (!companyName) {
            return res.status(400).json({
                success: false,
                error: '缺少公司名称参数'
            });
        }
        console.log(`开始查找公司官网: ${companyName}`);
        // 调用Serper API搜索公司官网
        const response = yield axios_1.default.post(SERPER_API_URL, {
            q: `${companyName} 官网`,
            gl: 'cn',
            hl: 'zh-cn',
            num: 5
        }, {
            headers: {
                'X-API-KEY': SERPER_API_KEY,
                'Content-Type': 'application/json'
            },
            timeout: 15000 // 15秒超时
        });
        // 提取第一个有效结果的链接作为官网
        let websiteUrl = '';
        if (((_b = (_a = response.data) === null || _a === void 0 ? void 0 : _a.organic) === null || _b === void 0 ? void 0 : _b.length) > 0) {
            // 过滤掉百科、知乎等非官网链接
            const filteredResults = response.data.organic.filter((result) => {
                var _a;
                const link = ((_a = result.link) === null || _a === void 0 ? void 0 : _a.toLowerCase()) || '';
                return !link.includes('baike.baidu.com') &&
                    !link.includes('wikipedia.org') &&
                    !link.includes('zhihu.com') &&
                    !link.includes('bilibili.com') &&
                    !link.includes('douyin.com') &&
                    !link.includes('weibo.com');
            });
            if (filteredResults.length > 0) {
                websiteUrl = filteredResults[0].link;
            }
        }
        if (!websiteUrl) {
            return res.status(404).json({
                success: false,
                error: '未找到公司官网',
                message: `无法找到 ${companyName} 的官方网站`
            });
        }
        console.log(`找到公司官网: ${websiteUrl}`);
        res.json({
            success: true,
            website: websiteUrl
        });
    }
    catch (error) {
        console.error('查找公司官网失败:', error);
        res.status(500).json({
            success: false,
            error: '查找公司官网失败',
            message: error.message
        });
    }
}));
exports.default = router;
