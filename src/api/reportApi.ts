import { reportService, ReportHistory } from '../services/reportService';
import axios from 'axios';

// 环境变量
const DEEPSEEK_API_URL = import.meta.env.VITE_DEEPSEEK_API_URL || 'https://api.deepseek.com/v1/chat/completions';
const DEEPSEEK_API_KEY = import.meta.env.VITE_DEEPSEEK_API_KEY || '';

// 接口定义
export interface GenerateReportRequest {
  industry: string;
  reportId: number;
  prompt: string;
  searchKeywords?: string[];
}

export interface GenerateReportsRequest {
  industry: string;
  reportIds: number[];
  searchKeywords?: string[];
}

export interface GenerateReportResponse {
  content: string;
  reasoningContent?: string;
  status: 'success' | 'error';
  message?: string;
}

export interface GenerateReportsResponse {
  contents: { [key: number]: string };
  reasoningContents?: { [key: number]: string };
  status: 'success' | 'error';
  message?: string;
}

export interface GetHistoryResponse {
  history: ReportHistory[];
  status: 'success' | 'error';
  message?: string;
}

interface ReportGenerateParams {
  industry: string;
  reportIds: number[];
}

interface ApiResponse<T> {
  status: 'success' | 'error';
  message?: string;
  [key: string]: any;
}

// API类
class ReportApi {
  private initialized = false;

  // 初始化API
  public async init() {
    if (this.initialized) return;
    
    try {
      await reportService.initializeTemplates();
      this.initialized = true;
      console.log('Report API initialized successfully');
    } catch (error) {
      console.error('Failed to initialize Report API:', error);
    }
  }

  // 生成单个报告
  public async generateReport(request: GenerateReportRequest): Promise<GenerateReportResponse> {
    try {
      const { industry, reportId } = request;
      const content = await reportService.generateReport(industry, reportId);
      return {
        content,
        status: 'success',
      };
    } catch (error) {
      console.error('Error generating report:', error);
      return {
        content: '',
        status: 'error',
        message: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  // 批量生成报告
  public async generateReports(params: ReportGenerateParams): Promise<ApiResponse<{ contents: { [key: number]: string } }>> {
    try {
      if (!this.initialized) {
        await this.init();
      }

      const results: { [key: number]: string } = {};
      for (const reportId of params.reportIds) {
        const content = await reportService.generateReport(params.industry, reportId);
        results[reportId] = content;
      }

      return {
        status: 'success',
        contents: results,
      };
    } catch (error) {
      console.error('Error generating reports:', error);
      return {
        status: 'error',
        message: error instanceof Error ? error.message : '生成报告失败，请重试',
      };
    }
  }

  // 获取历史记录
  public async getHistory(): Promise<ApiResponse<{ history: ReportHistory[] }>> {
    try {
      if (!this.initialized) {
        await this.init();
      }

      const history = await reportService.getHistory();
      return {
        status: 'success',
        history,
      };
    } catch (error) {
      console.error('Error fetching history:', error);
      return {
        status: 'error',
        message: error instanceof Error ? error.message : '获取历史记录失败，请重试',
      };
    }
  }

  // 获取单个历史记录
  public async getHistoryById(id: string): Promise<ApiResponse<{ record: ReportHistory | null }>> {
    try {
      if (!this.initialized) {
        await this.init();
      }

      const record = await reportService.getHistoryById(id);
      return {
        status: 'success',
        record: record || null,
      };
    } catch (error) {
      console.error('Error fetching history record:', error);
      return {
        status: 'error',
        message: error instanceof Error ? error.message : '获取历史记录详情失败，请重试',
      };
    }
  }

  // 搜索行业数据
  public async searchIndustryData(industry: string): Promise<ApiResponse<any>> {
    try {
      if (!this.initialized) {
        await this.init();
      }

      // 使用推理模型生成搜索关键词
      const searchPrompt = `请为${industry}行业生成5个最相关的搜索关键词，用于获取行业最新数据和分析。关键词应该包含行业名称、分析维度、时间范围等要素。`;
      
      const searchKeywordsResponse = await axios.post(
        DEEPSEEK_API_URL,
        {
          model: 'deepseek-reasoner',
          messages: [
            {
              role: 'system',
              content: '你是一个专业的行业/公司分析师，擅长生成精准的搜索关键词。',
            },
            {
              role: 'user',
              content: searchPrompt,
            },
          ],
          max_tokens: 2000,
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${DEEPSEEK_API_KEY}`,
          },
        }
      );

      // 从推理结果中提取搜索关键词
      const reasoningContent = searchKeywordsResponse.data.choices[0].message.reasoning_content;
      const searchKeywords = this.extractSearchKeywords(reasoningContent, industry);

      const data = await reportService.getIndustrySearchData(industry, searchKeywords);
      return {
        status: 'success',
        data,
      };
    } catch (error) {
      console.error('Error searching industry data:', error);
      return {
        status: 'error',
        message: error instanceof Error ? error.message : '搜索行业数据失败，请重试',
      };
    }
  }

  // 从推理内容中提取搜索关键词
  private extractSearchKeywords(reasoningContent: string, industry: string): string[] {
    // 使用正则表达式提取关键词
    const keywordRegex = /[0-9]\.\s*([^\n]+)/g;
    const matches = reasoningContent.matchAll(keywordRegex);
    const keywords = Array.from(matches, match => match[1].trim());
    return keywords.length > 0 ? keywords : [
      `${industry} 行业分析 最新 ${new Date().getFullYear()}年`,
      `${industry} 行业发展趋势 ${new Date().getFullYear()}-${new Date().getFullYear()+5}`,
      `${industry} 市场规模 数据 ${new Date().getFullYear()-1}-${new Date().getFullYear()}`,
      `${industry} 领先企业 市场份额 对比`,
      `${industry} 最新政策 技术创新`,
    ];
  }
}

// 导出API实例
export const reportApi = new ReportApi();