import { CompanyService } from './CompanyService';
import { ScraperService } from './ScraperService';
import { Company } from '../entities/Company';

export class CompanyDataService {
  private companyService: CompanyService;
  private scraperService: ScraperService;

  constructor() {
    this.companyService = new CompanyService();
    this.scraperService = new ScraperService();
  }

  async getCompanyData(companyName: string): Promise<Company> {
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
    } catch (error) {
      console.error('获取公司数据失败:', error);
      throw error;
    }
  }

  private async fetchCompanyData(companyName: string): Promise<Company> {
    try {
      // 使用爬虫服务获取公司数据
      const companyData = await this.scraperService.scrapeUrl(companyName);
      
      // 创建新的公司实体
      const company = new Company();
      company.name = companyName;
      company.description = companyData.description || '';
      company.industry = companyData.industry || '未知行业';
      company.size = companyData.size || '未知规模';
      company.employeeCount = companyData.employeeCount || 0;
      company.location = companyData.location || '未知';
      company.founded = companyData.founded || '未知';
      company.businessPainPoints = companyData.businessPainPoints || ['暂无业务痛点'];
      company.aiDigitalNeeds = companyData.aiDigitalNeeds || ['暂无数字化需求'];
      company.parsedFiles = companyData.parsedFiles || {};
      company.knowledgeFragments = companyData.knowledgeFragments || '';
      company.dataQuality = companyData.dataQuality || { score: 0, issues: ['数据获取失败'] };

      return company;
    } catch (error) {
      console.error('获取公司数据失败:', error);
      throw error;
    }
  }

  async close() {
    await this.scraperService.close();
  }
} 