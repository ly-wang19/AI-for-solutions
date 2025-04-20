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
exports.CompanyController = void 0;
const data_source_1 = require("../config/data-source");
const Company_1 = require("../entities/Company");
const logger_1 = __importDefault(require("../config/logger"));
class CompanyController {
    constructor() {
        this.companyRepository = data_source_1.AppDataSource.getRepository(Company_1.Company);
    }
    getAllCompanies(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                logger_1.default.info('获取所有公司列表');
                const companies = yield this.companyRepository.find();
                res.json(companies);
            }
            catch (error) {
                logger_1.default.error('获取公司列表失败:', error);
                console.error('获取公司列表失败:', error);
                res.status(500).json({ error: '获取公司列表失败', details: error.message });
            }
        });
    }
    getCompanyByName(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                logger_1.default.info(`获取公司信息: ${req.params.name}`);
                const company = yield this.companyRepository.findOne({
                    where: { name: req.params.name }
                });
                if (!company) {
                    logger_1.default.warn(`公司不存在: ${req.params.name}`);
                    return res.status(404).json({ error: '公司不存在' });
                }
                res.json(company);
            }
            catch (error) {
                logger_1.default.error(`获取公司信息失败: ${req.params.name}`, error);
                console.error('获取公司信息失败:', error);
                res.status(500).json({ error: '获取公司信息失败', details: error.message });
            }
        });
    }
    createCompany(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                logger_1.default.info(`创建新公司: ${req.body.name}`);
                const companyData = req.body;
                // 检查公司是否已存在
                const existingCompany = yield this.companyRepository.findOne({
                    where: { name: companyData.name }
                });
                if (existingCompany) {
                    logger_1.default.warn(`公司已存在: ${companyData.name}`);
                    // 如果存在，则更新而不是创建
                    const updatedCompany = this.companyRepository.merge(existingCompany, companyData);
                    const savedCompany = yield this.companyRepository.save(updatedCompany);
                    // 处理可能是单个对象或数组的情况
                    if (Array.isArray(savedCompany)) {
                        if (savedCompany.length > 0) {
                            const firstCompany = savedCompany[0];
                            logger_1.default.info(`公司更新成功: ${firstCompany.name}`);
                        }
                        else {
                            logger_1.default.info(`公司更新成功但无法获取名称`);
                        }
                    }
                    else {
                        const companyObject = savedCompany;
                        logger_1.default.info(`公司更新成功: ${companyObject.name}`);
                    }
                    return res.status(200).json(savedCompany);
                }
                // 确保默认值
                if (!companyData.founder) {
                    companyData.founder = { name: '', background: '', views: [] };
                }
                if (!companyData.executives) {
                    companyData.executives = [];
                }
                // 创建新公司
                const company = this.companyRepository.create(companyData);
                const savedCompany = yield this.companyRepository.save(company);
                // 处理可能是单个对象或数组的情况，使用类型断言解决TS类型问题
                if (Array.isArray(savedCompany)) {
                    if (savedCompany.length > 0) {
                        const firstCompany = savedCompany[0];
                        logger_1.default.info(`公司创建成功: ${firstCompany.name}`);
                    }
                    else {
                        logger_1.default.info(`公司创建成功但无法获取名称`);
                    }
                }
                else {
                    // 单个对象的情况
                    const companyObject = savedCompany;
                    logger_1.default.info(`公司创建成功: ${companyObject.name}`);
                }
                res.status(201).json(savedCompany);
            }
            catch (error) {
                logger_1.default.error(`创建公司失败: ${req.body.name}`, error);
                console.error('创建公司失败:', error);
                res.status(500).json({ error: '创建公司失败', details: error.message });
            }
        });
    }
    updateCompany(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                logger_1.default.info(`更新公司: ${req.params.name}`);
                const company = yield this.companyRepository.findOne({
                    where: { name: req.params.name }
                });
                if (!company) {
                    logger_1.default.warn(`公司不存在: ${req.params.name}`);
                    return res.status(404).json({ error: '公司不存在' });
                }
                const updatedCompany = this.companyRepository.merge(company, req.body);
                const savedCompany = yield this.companyRepository.save(updatedCompany);
                // 处理可能是单个对象或数组的情况
                if (Array.isArray(savedCompany)) {
                    if (savedCompany.length > 0) {
                        const firstCompany = savedCompany[0];
                        logger_1.default.info(`公司更新成功: ${firstCompany.name}`);
                    }
                    else {
                        logger_1.default.info(`公司更新成功但无法获取名称`);
                    }
                }
                else {
                    const companyObject = savedCompany;
                    logger_1.default.info(`公司更新成功: ${companyObject.name}`);
                }
                res.json(savedCompany);
            }
            catch (error) {
                logger_1.default.error(`更新公司失败: ${req.params.name}`, error);
                console.error('更新公司失败:', error);
                res.status(500).json({ error: '更新公司失败', details: error.message });
            }
        });
    }
    deleteCompany(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                logger_1.default.info(`删除公司: ${req.params.name}`);
                const company = yield this.companyRepository.findOne({
                    where: { name: req.params.name }
                });
                if (!company) {
                    logger_1.default.warn(`公司不存在: ${req.params.name}`);
                    return res.status(404).json({ error: '公司不存在' });
                }
                yield this.companyRepository.remove(company);
                logger_1.default.info(`公司删除成功: ${req.params.name}`);
                res.status(204).send();
            }
            catch (error) {
                logger_1.default.error(`删除公司失败: ${req.params.name}`, error);
                console.error('删除公司失败:', error);
                res.status(500).json({ error: '删除公司失败', details: error.message });
            }
        });
    }
}
exports.CompanyController = CompanyController;
