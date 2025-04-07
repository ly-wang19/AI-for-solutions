"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CompanyService = void 0;
const database_1 = require("../config/database");
const Company_1 = require("../entities/Company");
const AIRecommendation_1 = require("../entities/AIRecommendation");
class CompanyService {
    constructor() {
        this.companyRepository = database_1.AppDataSource.getRepository(Company_1.Company);
        this.recommendationRepository = database_1.AppDataSource.getRepository(AIRecommendation_1.AIRecommendation);
    }
    async findOrCreateCompany(companyData) {
        let company = await this.companyRepository.findOne({ where: { name: companyData.name } });
        if (!company) {
            company = this.companyRepository.create(companyData);
        }
        else {
            // 更新现有数据
            this.companyRepository.merge(company, companyData);
        }
        return await this.companyRepository.save(company);
    }
    async getCompanyByName(name) {
        return await this.companyRepository.findOne({
            where: { name },
            relations: ['recommendations']
        });
    }
    async saveRecommendations(company, recommendations) {
        console.log('Saving recommendations for company:', company.name);
        console.log('Recommendations to save:', JSON.stringify(recommendations, null, 2));
        try {
            const savedRecommendations = await Promise.all(recommendations.map(async (rec) => {
                console.log('Creating recommendation:', rec.recommendationId);
                const recommendation = this.recommendationRepository.create({
                    ...rec,
                    company
                });
                console.log('Saving recommendation:', recommendation);
                return await this.recommendationRepository.save(recommendation);
            }));
            console.log('Successfully saved recommendations:', savedRecommendations.length);
            return savedRecommendations;
        }
        catch (error) {
            console.error('Error saving recommendations:', error);
            throw error;
        }
    }
    async updateCompanyData(name, data) {
        const company = await this.getCompanyByName(name);
        if (!company) {
            throw new Error(`Company ${name} not found`);
        }
        this.companyRepository.merge(company, data);
        return await this.companyRepository.save(company);
    }
    async getCompanyRecommendations(name) {
        const company = await this.getCompanyByName(name);
        if (!company) {
            throw new Error(`Company ${name} not found`);
        }
        return await this.recommendationRepository.find({
            where: { company: { id: company.id } },
            order: { createdAt: 'DESC' }
        });
    }
}
exports.CompanyService = CompanyService;
//# sourceMappingURL=CompanyService.js.map