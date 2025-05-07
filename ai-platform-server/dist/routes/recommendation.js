"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.recommendationRouter = void 0;
const express_1 = require("express");
const CompanyService_1 = require("../services/CompanyService");
const router = (0, express_1.Router)();
const companyService = new CompanyService_1.CompanyService();
// 获取公司的推荐方案
router.get("/:companyName/recommendations", async (req, res) => {
    try {
        const company = await companyService.getCompanyByName(req.params.companyName);
        if (!company) {
            return res.status(404).json({ error: "未找到公司" });
        }
        const recommendations = await companyService.getCompanyRecommendations(req.params.companyName);
        const formattedRecommendations = recommendations.map(({ id, createdAt, updatedAt, company, ...rest }) => rest);
        res.json(formattedRecommendations);
    }
    catch (error) {
        console.error("获取推荐方案失败:", error);
        if (error instanceof Error) {
            res.status(500).json({ error: error.message });
        }
        else {
            res.status(500).json({ error: "发生未知错误" });
        }
    }
});
// 保存公司的推荐方案
router.post("/:companyName/recommendations", async (req, res) => {
    try {
        const companyName = req.params.companyName;
        const recommendations = Array.isArray(req.body) ? req.body : [req.body];
        console.log("接收到的推荐方案:", JSON.stringify(recommendations, null, 2));
        // 验证推荐方案格式
        const validRecommendations = recommendations.map(rec => ({
            recommendationId: rec.recommendationId,
            scenario: rec.scenario,
            solution: rec.solution,
            implementation: rec.implementation,
            benefits: rec.benefits,
            predictedImpact: rec.predictedImpact,
            confidence: rec.confidence
        }));
        await companyService.saveRecommendations(companyName, validRecommendations);
        res.json({ success: true });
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
exports.recommendationRouter = router;
//# sourceMappingURL=recommendation.js.map