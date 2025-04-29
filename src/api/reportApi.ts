import { reportService, ReportHistory } from '../services/reportService';
import axios from 'axios';

import { reportTypes, reportTemplates, generateIndustryPrompt} from '../types/reportTypes';
// 环境变量
const DEEPSEEK_API_URL = import.meta.env.VITE_DEEPSEEK_API_URL || 'https://api.deepseek.com/v1/chat/completions';
const DEEPSEEK_API_KEY = import.meta.env.VITE_DEEPSEEK_API_KEY || '';

// 接口定义
export interface GenerateReportRequest {
  industry: string;
  reportId: number;
  prompt?: string;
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
      // 不再调用已被注释掉的 initializeTemplates 方法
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
      
      // 生成行业特定的提示词基础模板
      const basePromptTemplate = generateIndustryPrompt(industry, reportId);
      
      // 使用DeepSeek增强提示词模板
      const enhancedPrompt = await this.enhancePromptWithDeepSeek(industry, reportId, basePromptTemplate);
      
      // 使用增强后的提示词生成报告
      const content = await reportService.generateReport(industry, reportId, enhancedPrompt);
      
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

  // 使用DeepSeek增强提示词模板
  private async enhancePromptWithDeepSeek(industry: string, reportId: number, basePrompt: string): Promise<string> {
    try {
      console.log(reportTypes[reportId-1].role)
      // 发送请求给DeepSeek来增强提示词
      const response = await axios.post(
        DEEPSEEK_API_URL,
        {
          model: 'deepseek-reasoner',
          messages: [
            {
              role: 'system',
              content: `你是${reportTypes[reportId-1].role}，专长于根据${industry}行业特点设计最适合该${industry}行业的报告框架和分析维度。请基于用户提供的基础框架，增强和定制化行业报告提示词。`,
            },
            {
              role: 'user',
              content: `我需要为${industry}行业生成一份高质量的${reportTypes[reportId-1].title}报告提示词。我已经有一个基础框架，请帮我增强并使其更加专业化，针对${industry}行业的特点进行定制：\n\n${basePrompt}, 要符合现实口吻，接地气又显得很专业！`,
            },
          ],
          max_tokens: 3000,
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${DEEPSEEK_API_KEY}`,
          },
        }
      );

      // 从响应中提取增强后的提示词
      const enhancedPrompt = response.data.choices[0].message.content;
      console.log('DeepSeek增强后的提示词:', enhancedPrompt.substring(0, 200) + '...');
      return enhancedPrompt;
    } catch (error) {
      console.error('增强提示词时出错:', error);
      // 出错时返回原始提示词
      return basePrompt;
    }
  }


  // 批量生成报告
  public async generateReports(params: ReportGenerateParams): Promise<ApiResponse<{ contents: { [key: number]: string } }>> {
    try {
      if (!this.initialized) {
        await this.init();
      }

      // 为每个报告类型生成自定义提示词
      const customPrompts: { [key: number]: string } = {};
      
      // 逐个生成每种报告类型的增强提示词
      for (const reportId of params.reportIds) {
        // 生成行业特定的提示词
        const basePrompt = generateIndustryPrompt(params.industry, reportId);
        // 使用DeepSeek增强提示词
        const enhancedPrompt = await this.enhancePromptWithDeepSeek(params.industry, reportId, basePrompt);
        
        // 保存增强后的提示词
        customPrompts[reportId] = enhancedPrompt;
      }
      
      // 
      
      const results = await reportService.generateReports(params.industry, params.reportIds, customPrompts);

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