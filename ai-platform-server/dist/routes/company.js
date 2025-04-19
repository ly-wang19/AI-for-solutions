"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const CompanyService_1 = require("../services/CompanyService");
const router = (0, express_1.Router)();
const companyService = new CompanyService_1.CompanyService();
// 创建或更新公司
router.post("/", async (req, res) => {
    try {
        console.log("接收到的公司数据:", JSON.stringify(req.body, null, 2));
        const company = await companyService.findOrCreateCompany(req.body);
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
});
// 获取公司信息
router.get("/:name", async (req, res) => {
    try {
        const company = await companyService.getCompanyByName(req.params.name);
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
});
// 保存公司的推荐方案
router.post("/:name/recommendations", async (req, res) => {
    try {
        const company = await companyService.getCompanyByName(req.params.name);
        if (!company) {
            return res.status(404).json({ error: "未找到公司" });
        }
        const recommendations = req.body;
        await companyService.saveRecommendations(req.params.name, recommendations);
        res.json({ message: "推荐方案保存成功" });
    }
    catch (error) {
        console.error("保存推荐方案失败:", error);
        if (error instanceof Error) {
            res.status(500).json({ error: error.message });
        }
        else {
            res.status(500).json({ error: "发生未知错误" });
        }
    }
});
exports.default = router;
//# sourceMappingURL=company.js.map