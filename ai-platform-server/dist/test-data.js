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
const data_source_1 = require("./config/data-source");
const Company_1 = require("./entities/Company");
const AIRecommendation_1 = require("./entities/AIRecommendation");
function insertTestData() {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            // 初始化数据库连接
            console.log('正在初始化数据库连接...');
            yield data_source_1.AppDataSource.initialize();
            console.log('数据库连接已初始化');
            // 创建测试公司
            const company = new Company_1.Company();
            company.name = "牧原股份";
            company.description = "牧原食品股份有限公司是一家专注于生猪养殖的农牧企业";
            company.industry = "农业/养殖";
            company.size = "大型企业";
            company.employeeCount = 50000;
            company.location = "河南省南阳市";
            company.founded = "2000-01-01";
            company.founder = {
                name: "秦英林",
                background: "农业企业家",
                views: ["科技创新", "规模化养殖"]
            };
            company.executives = [
                {
                    name: "秦英林",
                    position: "董事长",
                    views: ["数字化转型", "智能养殖"]
                }
            ];
            company.businessPainPoints = [
                "生产效率需要提升",
                "成本控制压力大",
                "疫病防控难度高"
            ];
            company.aiDigitalNeeds = [
                "智能养殖系统",
                "数字化管理平台",
                "AI疫病预警"
            ];
            // 保存公司数据
            console.log('正在保存公司数据...');
            const savedCompany = yield data_source_1.AppDataSource.manager.save(company);
            console.log('公司数据已保存');
            // 创建测试推荐方案
            const recommendations = [
                {
                    title: "智能养殖解决方案",
                    scenario: "生猪养殖全流程",
                    solution: "基于AI和IoT的智能养殖系统",
                    benefits: [
                        "提高生产效率30%",
                        "降低人工成本20%",
                        "提升存活率15%"
                    ],
                    implementation: "分阶段实施，包括硬件部署、软件开发和人员培训",
                    predictedImpact: {
                        efficiency: 30,
                        costReduction: 20,
                        roiMonths: 12
                    },
                    confidence: 0.85,
                    company: savedCompany
                },
                {
                    title: "AI疫病预警系统",
                    scenario: "疫病防控",
                    solution: "基于机器学习的疫病预警和防控系统",
                    benefits: [
                        "提前预警疫病风险",
                        "降低疫病发生率25%",
                        "减少防疫成本15%"
                    ],
                    implementation: "系统开发、模型训练、试点运行",
                    predictedImpact: {
                        efficiency: 25,
                        costReduction: 15,
                        roiMonths: 8
                    },
                    confidence: 0.9,
                    company: savedCompany
                }
            ];
            // 保存推荐方案
            console.log('正在保存推荐方案...');
            for (const rec of recommendations) {
                const recommendation = new AIRecommendation_1.AIRecommendation();
                Object.assign(recommendation, rec);
                yield data_source_1.AppDataSource.manager.save(recommendation);
            }
            console.log('推荐方案已保存');
        }
        catch (error) {
            console.error('插入测试数据失败:', error);
        }
        finally {
            // 关闭数据库连接
            if (data_source_1.AppDataSource.isInitialized) {
                yield data_source_1.AppDataSource.destroy();
                console.log('数据库连接已关闭');
            }
        }
    });
}
// 运行插入测试数据
console.log('开始插入测试数据...');
insertTestData().then(() => {
    console.log('测试数据插入完成');
}).catch(error => {
    console.error('插入测试数据出错:', error);
});
