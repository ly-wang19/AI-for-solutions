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
exports.CompanyService = void 0;
const data_source_1 = require("../config/data-source");
const Company_1 = require("../entities/Company");
const AIRecommendation_1 = require("../entities/AIRecommendation");
class CompanyService {
    constructor() {
        this.companyRepository = data_source_1.AppDataSource.getRepository(Company_1.Company);
        this.recommendationRepository = data_source_1.AppDataSource.getRepository(AIRecommendation_1.AIRecommendation);
    }
    serializeData(data) {
        if (typeof data === 'string') {
            try {
                return JSON.parse(data);
            }
            catch (e) {
                return data;
            }
        }
        return data;
    }
    findOrCreateCompany(companyData) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                // 序列化数据
                if (typeof companyData.parsedFiles === 'string') {
                    companyData.parsedFiles = this.serializeData(companyData.parsedFiles);
                }
                if (typeof companyData.dataQuality === 'string') {
                    companyData.dataQuality = this.serializeData(companyData.dataQuality);
                }
                if (typeof companyData.businessPainPoints === 'string') {
                    companyData.businessPainPoints = this.serializeData(companyData.businessPainPoints);
                }
                if (typeof companyData.aiDigitalNeeds === 'string') {
                    companyData.aiDigitalNeeds = this.serializeData(companyData.aiDigitalNeeds);
                }
                let company = yield this.companyRepository.findOne({
                    where: { name: companyData.name }
                });
                if (!company) {
                    company = this.companyRepository.create(companyData);
                    yield this.companyRepository.save(company);
                }
                else {
                    this.companyRepository.merge(company, companyData);
                    yield this.companyRepository.save(company);
                }
                return company;
            }
            catch (error) {
                console.error('保存公司数据失败:', error);
                throw error;
            }
        });
    }
    getCompanyByName(name) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const company = yield this.companyRepository.findOne({
                    where: { name }
                });
                return company;
            }
            catch (error) {
                console.error('获取公司信息失败:', error);
                return null;
            }
        });
    }
    getCompanyRecommendations(companyName) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const company = yield this.getCompanyByName(companyName);
                if (!company) {
                    throw new Error('公司不存在');
                }
                return yield this.recommendationRepository.find({
                    where: { company: { id: company.id } }
                });
            }
            catch (error) {
                console.error('获取推荐方案失败:', error);
                throw error;
            }
        });
    }
    saveRecommendations(companyName, recommendations) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const company = yield this.getCompanyByName(companyName);
                if (!company) {
                    throw new Error('公司不存在');
                }
                // 删除旧的推荐方案
                yield this.recommendationRepository.delete({ company: { id: company.id } });
                // 保存新的推荐方案
                const newRecommendations = recommendations.map(rec => (Object.assign(Object.assign({}, rec), { company: company })));
                yield this.recommendationRepository.save(newRecommendations);
            }
            catch (error) {
                console.error('保存推荐方案失败:', error);
                throw error;
            }
        });
    }
    updateCompanyData(name, data) {
        return __awaiter(this, void 0, void 0, function* () {
            // 处理 JSON 数据
            if (data.parsedFiles) {
                data.parsedFiles = this.serializeData(data.parsedFiles);
            }
            if (data.dataQuality) {
                data.dataQuality = this.serializeData(data.dataQuality);
            }
            if (data.businessPainPoints) {
                data.businessPainPoints = this.serializeData(data.businessPainPoints);
            }
            if (data.aiDigitalNeeds) {
                data.aiDigitalNeeds = this.serializeData(data.aiDigitalNeeds);
            }
            const company = yield this.getCompanyByName(name);
            if (!company) {
                throw new Error('Company not found');
            }
            this.companyRepository.merge(company, data);
            return yield this.companyRepository.save(company);
        });
    }
    saveCompany(company) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                return yield this.companyRepository.save(company);
            }
            catch (error) {
                console.error('保存公司信息失败:', error);
                throw error;
            }
        });
    }
}
exports.CompanyService = CompanyService;
