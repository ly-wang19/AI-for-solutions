"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CompanyDataService = void 0;
const CompanyService_1 = require("./CompanyService");
const ScraperService_1 = require("./ScraperService");
const Company_1 = require("../entities/Company");
class CompanyDataService {
    constructor() {
        this.companyService = new CompanyService_1.CompanyService();
        this.scraperService = new ScraperService_1.ScraperService();
    }
    async getCompanyData(companyName) {
        try {
            // 首先检查数据库中是否存在公司数据
            let company = await this.companyService.getCompanyByName(companyName);
            if (!company) {
                // 如果数据库中不存在，则获取新数据
                company = await this.fetchCompanyData(companyName);
                // 保存到数据库
                company = await this.companyService.saveCompany(company);
            }
            return company;
        }
        catch (error) {
            console.error('获取公司数据失败:', error);
            throw error;
        }
    }
    async fetchCompanyData(companyName) {
        try {
            // 构造基本公司数据
            const company = new Company_1.Company();
            company.name = companyName;
            company.description = '暂无描述';
            company.industry = '未知行业';
            company.size = '未知规模';
            company.employeeCount = 0;
            company.location = '未知';
            company.founded = '未知';
            company.businessPainPoints = ['暂无业务痛点'];
            company.aiDigitalNeeds = ['暂无数字化需求'];
            company.parsedFiles = {};
            company.knowledgeFragments = '';
            company.dataQuality = { score: 0, issues: ['数据采集中'] };
            // 尝试获取百度百科内容
            try {
                const baikeContent = await this.scraperService.scrapeBaike(companyName);
                if (baikeContent) {
                    company.knowledgeFragments = baikeContent;
                    company.dataQuality.score = 0.5;
                }
            }
            catch (e) {
                console.error('获取百度百科失败:', e);
            }
            return company;
        }
        catch (error) {
            console.error('获取公司数据失败:', error);
            throw error;
        }
    }
    async close() {
        // 可能需要关闭爬虫服务的资源
        // this.scraperService.close();
    }
}
exports.CompanyDataService = CompanyDataService;
//# sourceMappingURL=CompanyDataService.js.map