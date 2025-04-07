import { Request, Response } from 'express';
import { getRepository } from 'typeorm';
import { Company } from '../entities/Company';

export class CompanyController {
    private companyRepository = getRepository(Company);

    async getAllCompanies(req: Request, res: Response) {
        try {
            const companies = await this.companyRepository.find();
            res.json(companies);
        } catch (error) {
            console.error('获取公司列表失败:', error);
            res.status(500).json({ error: '获取公司列表失败' });
        }
    }

    async getCompanyByName(req: Request, res: Response) {
        try {
            const company = await this.companyRepository.findOne({
                where: { name: req.params.name }
            });
            if (!company) {
                return res.status(404).json({ error: '公司不存在' });
            }
            res.json(company);
        } catch (error) {
            console.error('获取公司信息失败:', error);
            res.status(500).json({ error: '获取公司信息失败' });
        }
    }

    async createCompany(req: Request, res: Response) {
        try {
            const companyData = req.body;
            const company = this.companyRepository.create(companyData);
            const savedCompany = await this.companyRepository.save(company);
            res.status(201).json(savedCompany);
        } catch (error) {
            console.error('创建公司失败:', error);
            res.status(500).json({ error: '创建公司失败' });
        }
    }

    async updateCompany(req: Request, res: Response) {
        try {
            const company = await this.companyRepository.findOne({
                where: { name: req.params.name }
            });
            if (!company) {
                return res.status(404).json({ error: '公司不存在' });
            }

            const updatedCompany = this.companyRepository.merge(company, req.body);
            const savedCompany = await this.companyRepository.save(updatedCompany);
            res.json(savedCompany);
        } catch (error) {
            console.error('更新公司失败:', error);
            res.status(500).json({ error: '更新公司失败' });
        }
    }

    async deleteCompany(req: Request, res: Response) {
        try {
            const company = await this.companyRepository.findOne({
                where: { name: req.params.name }
            });
            if (!company) {
                return res.status(404).json({ error: '公司不存在' });
            }

            await this.companyRepository.remove(company);
            res.status(204).send();
        } catch (error) {
            console.error('删除公司失败:', error);
            res.status(500).json({ error: '删除公司失败' });
        }
    }
} 