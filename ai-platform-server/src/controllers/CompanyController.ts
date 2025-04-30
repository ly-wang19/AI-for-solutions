import { Request, Response } from 'express';
import { AppDataSource } from '../config/data-source';
import { Company } from '../entities/Company';
import logger from '../config/logger';

export class CompanyController {
    private companyRepository = AppDataSource.getRepository(Company);

    async getAllCompanies(req: Request, res: Response) {
        try {
            logger.info('获取所有公司列表');
            const companies = await this.companyRepository.find();
            res.json(companies);
        } catch (error) {
            logger.error('获取公司列表失败:', error);
            console.error('获取公司列表失败:', error);
            res.status(500).json({ error: '获取公司列表失败', details: (error as Error).message });
        }
    }

    async getCompanyByName(req: Request, res: Response) {
        try {
            logger.info(`获取公司信息: ${req.params.name}`);
            const company = await this.companyRepository.findOne({
                where: { name: req.params.name }
            });
            
            if (!company) {
                logger.warn(`公司不存在: ${req.params.name}`);
                return res.status(404).json({ error: '公司不存在' });
            }
            
            res.json(company);
        } catch (error) {
            logger.error(`获取公司信息失败: ${req.params.name}`, error);
            console.error('获取公司信息失败:', error);
            res.status(500).json({ error: '获取公司信息失败', details: (error as Error).message });
        }
    }

    async createCompany(req: Request, res: Response) {
        try {
            logger.info(`创建新公司: ${req.body.name}`);
            const companyData = req.body;
            
            // 检查公司是否已存在
            const existingCompany = await this.companyRepository.findOne({
                where: { name: companyData.name }
            });
            
            if (existingCompany) {
                logger.warn(`公司已存在: ${companyData.name}`);
                // 如果存在，则更新而不是创建
                const updatedCompany = this.companyRepository.merge(existingCompany, companyData);
                const savedCompany = await this.companyRepository.save(updatedCompany);
                
                // 处理可能是单个对象或数组的情况
                if (Array.isArray(savedCompany)) {
                    if (savedCompany.length > 0) {
                        const firstCompany = savedCompany[0] as Company;
                        logger.info(`公司更新成功: ${firstCompany.name}`);
                    } else {
                        logger.info(`公司更新成功但无法获取名称`);
                    }
                } else {
                    const companyObject = savedCompany as Company;
                    logger.info(`公司更新成功: ${companyObject.name}`);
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
            const savedCompany = await this.companyRepository.save(company);
            
            // 处理可能是单个对象或数组的情况，使用类型断言解决TS类型问题
            if (Array.isArray(savedCompany)) {
                if (savedCompany.length > 0) {
                    const firstCompany = savedCompany[0] as Company;
                    logger.info(`公司创建成功: ${firstCompany.name}`);
                } else {
                    logger.info(`公司创建成功但无法获取名称`);
                }
            } else {
                // 单个对象的情况
                const companyObject = savedCompany as Company;
                logger.info(`公司创建成功: ${companyObject.name}`);
            }
            
            res.status(201).json(savedCompany);
        } catch (error) {
            logger.error(`创建公司失败: ${req.body.name}`, error);
            console.error('创建公司失败:', error);
            res.status(500).json({ error: '创建公司失败', details: (error as Error).message });
        }
    }

    async updateCompany(req: Request, res: Response) {
        try {
            logger.info(`更新公司: ${req.params.name}`);
            const company = await this.companyRepository.findOne({
                where: { name: req.params.name }
            });
            
            if (!company) {
                logger.warn(`公司不存在: ${req.params.name}`);
                return res.status(404).json({ error: '公司不存在' });
            }

            const updatedCompany = this.companyRepository.merge(company, req.body);
            const savedCompany = await this.companyRepository.save(updatedCompany);
            
            // 处理可能是单个对象或数组的情况
            if (Array.isArray(savedCompany)) {
                if (savedCompany.length > 0) {
                    const firstCompany = savedCompany[0] as Company;
                    logger.info(`公司更新成功: ${firstCompany.name}`);
                } else {
                    logger.info(`公司更新成功但无法获取名称`);
                }
            } else {
                const companyObject = savedCompany as Company;
                logger.info(`公司更新成功: ${companyObject.name}`);
            }
            
            res.json(savedCompany);
        } catch (error) {
            logger.error(`更新公司失败: ${req.params.name}`, error);
            console.error('更新公司失败:', error);
            res.status(500).json({ error: '更新公司失败', details: (error as Error).message });
        }
    }

    async deleteCompany(req: Request, res: Response) {
        try {
            logger.info(`删除公司: ${req.params.name}`);
            const company = await this.companyRepository.findOne({
                where: { name: req.params.name }
            });
            
            if (!company) {
                logger.warn(`公司不存在: ${req.params.name}`);
                return res.status(404).json({ error: '公司不存在' });
            }

            await this.companyRepository.remove(company);
            logger.info(`公司删除成功: ${req.params.name}`);
            res.status(204).send();
        } catch (error) {
            logger.error(`删除公司失败: ${req.params.name}`, error);
            console.error('删除公司失败:', error);
            res.status(500).json({ error: '删除公司失败', details: (error as Error).message });
        }
    }
} 