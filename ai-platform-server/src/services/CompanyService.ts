import { AppDataSource } from '../config/data-source';
import { Company } from '../entities/Company';
import { AIRecommendation } from '../entities/AIRecommendation';

export class CompanyService {
  private companyRepository = AppDataSource.getRepository(Company);
  private recommendationRepository = AppDataSource.getRepository(AIRecommendation);

  private serializeData(data: any): any {
    if (typeof data === 'string') {
      try {
        return JSON.parse(data);
      } catch (e) {
        return data;
      }
    }
    return data;
  }

  public async findOrCreateCompany(companyData: Partial<Company>): Promise<Company> {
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

      let company = await this.companyRepository.findOne({
        where: { name: companyData.name }
      });

      if (!company) {
        company = this.companyRepository.create(companyData);
        await this.companyRepository.save(company);
      } else {
        this.companyRepository.merge(company, companyData);
        await this.companyRepository.save(company);
      }

      return company;
    } catch (error) {
      console.error('保存公司数据失败:', error);
      throw error;
    }
  }

  public async getCompanyByName(name: string): Promise<Company | null> {
    try {
      const company = await this.companyRepository.findOne({
        where: { name }
      });
      return company;
    } catch (error) {
      console.error('获取公司信息失败:', error);
      return null;
    }
  }

  public async getCompanyRecommendations(companyName: string): Promise<AIRecommendation[]> {
    try {
      const company = await this.getCompanyByName(companyName);
      if (!company) {
        throw new Error('公司不存在');
      }

      return await this.recommendationRepository.find({
        where: { company: { id: company.id } }
      });
    } catch (error) {
      console.error('获取推荐方案失败:', error);
      throw error;
    }
  }

  public async saveRecommendations(companyName: string, recommendations: any[]): Promise<void> {
    try {
      const company = await this.getCompanyByName(companyName);
      if (!company) {
        throw new Error('公司不存在');
      }

      // 删除旧的推荐方案
      await this.recommendationRepository.delete({ company: { id: company.id } });

      // 保存新的推荐方案
      const newRecommendations = recommendations.map(rec => ({
        ...rec,
        company: company
      }));

      await this.recommendationRepository.save(newRecommendations);
    } catch (error) {
      console.error('保存推荐方案失败:', error);
      throw error;
    }
  }

  async updateCompanyData(name: string, data: Partial<Company>): Promise<Company> {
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

    const company = await this.getCompanyByName(name);
    if (!company) {
      throw new Error('Company not found');
    }

    this.companyRepository.merge(company, data);
    return await this.companyRepository.save(company);
  }

  async saveCompany(company: Company): Promise<Company> {
    try {
      return await this.companyRepository.save(company);
    } catch (error) {
      console.error('保存公司信息失败:', error);
      throw error;
    }
  }
}
