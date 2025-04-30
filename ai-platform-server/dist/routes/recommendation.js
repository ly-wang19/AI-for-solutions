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
var __rest = (this && this.__rest) || function (s, e) {
    var t = {};
    for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p) && e.indexOf(p) < 0)
        t[p] = s[p];
    if (s != null && typeof Object.getOwnPropertySymbols === "function")
        for (var i = 0, p = Object.getOwnPropertySymbols(s); i < p.length; i++) {
            if (e.indexOf(p[i]) < 0 && Object.prototype.propertyIsEnumerable.call(s, p[i]))
                t[p[i]] = s[p[i]];
        }
    return t;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.recommendationRouter = void 0;
const express_1 = require("express");
const CompanyService_1 = require("../services/CompanyService");
const router = (0, express_1.Router)();
const companyService = new CompanyService_1.CompanyService();
// 获取公司的推荐方案
router.get("/:companyName/recommendations", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const company = yield companyService.getCompanyByName(req.params.companyName);
        if (!company) {
            return res.status(404).json({ error: "未找到公司" });
        }
        const recommendations = yield companyService.getCompanyRecommendations(req.params.companyName);
        const formattedRecommendations = recommendations.map((_a) => {
            var { id, createdAt, updatedAt, company } = _a, rest = __rest(_a, ["id", "createdAt", "updatedAt", "company"]);
            return rest;
        });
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
}));
// 保存公司的推荐方案
router.post("/:companyName/recommendations", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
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
        yield companyService.saveRecommendations(companyName, validRecommendations);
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
}));
exports.recommendationRouter = router;
