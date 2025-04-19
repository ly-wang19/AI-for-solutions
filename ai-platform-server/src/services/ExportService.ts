import { Company } from '../entities/Company';
import { AIRecommendation } from '../entities/AIRecommendation';
import { Response } from 'express';
import { NewExportService } from './NewExportService';

export class ExportService {
    private newExportService: NewExportService;

    constructor() {
        this.newExportService = new NewExportService();
    }

    async exportToWord(company: Company, recommendations: AIRecommendation[], res: Response): Promise<void> {
        await this.newExportService.exportToWord(company, recommendations, res);
    }

    async exportToPPT(company: Company, recommendations: AIRecommendation[], res: Response): Promise<void> {
        await this.newExportService.exportToPPT(company, recommendations, res);
    }
} 