import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Typography,
  TextField,
  Button,
  CircularProgress,
  Stepper,
  Step,
  StepLabel,
  Grid,
  Chip,
  Divider,
  Alert,
  Card,
  CardContent,
  Paper,
  useTheme,
  Fade,
  Snackbar,
  List,
  ListItem,
  ListItemIcon,
  ListItemText as MuiListItemText,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Collapse,
  IconButton,
} from '@mui/material';
import {
  Analytics,
  Assignment,
  TrendingUp,
  PlayArrow,
  Check,
  Warning,
  CheckCircle,
  Lightbulb,
  ExpandMore,
  ExpandLess,
  AutoAwesome,
  TrendingDown,
  TrendingFlat,
  DataUsage,
} from '@mui/icons-material';
import axios from 'axios';
import Navigation from './Navigation';

// 环境变量配置
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://ai-platform-api-wwfq.onrender.com';
const DEEPSEEK_API_KEY = import.meta.env.VITE_DEEPSEEK_API_KEY;

// 工具函数
const extractDateFromSnippet = (snippet: string): string | null => {
  // 匹配 "2024年x月x日" 或 "x月x日" 的格式
  const dateMatch = snippet.match(/(?:202[0-9]年)?(\d{1,2}月\d{1,2}日)/);
  if (dateMatch) {
    const currentYear = new Date().getFullYear();
    return dateMatch[0].startsWith(currentYear.toString()) ? 
      dateMatch[0] : 
      `${currentYear}年${dateMatch[1]}`;
  }
  return null;
};

const calculateCredibilityScore = (result: GoogleSearchResult): number => {
  let score = 0;
  
  // 检查来源可信度
  const credibleDomains = ['.gov.cn', '.edu.cn', '.org.cn', '.com.cn'];
  if (credibleDomains.some(domain => result.link.includes(domain))) {
    score += 3;
  }
  
  // 检查是否包含具体数据
  if (result.snippet.match(/\d+(?:\.\d+)?%|\d+亿|\d+万/)) {
    score += 2;
  }
  
  // 检查是否包含关键指标词
  const keyMetricTerms = ['增长率', '市场份额', '营收', '利润', '成本', 'ROI', '效率'];
  keyMetricTerms.forEach(term => {
    if (result.snippet.includes(term)) {
      score += 1;
    }
  });
  
  return score;
};

// API 服务
const api = {
  googleSearch: async (query: string): Promise<GoogleSearchResult[]> => {
    const maxRetries = 3;
    let retryCount = 0;

    while (retryCount < maxRetries) {
      try {
        // 添加时间限定和最新数据的关键词
        const currentYear = new Date().getFullYear();
        const searchQuery = `${query} ${currentYear} 最新数据 最新报告 最新统计`;
        
        const response = await axios.post<SerperResponse>(`${API_BASE_URL}/api/scrape/serper`, { 
          q: searchQuery,
          gl: 'cn',
          hl: 'zh-cn',
          num: 10,
          sort: 'date'
        }, {
          timeout: 10000, // 10秒超时
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          }
        });

        // 过滤和处理搜索结果
        const results = response.data.organic || [];
        return results
          .filter(result => {
            const hasYear = result.snippet.match(/202[0-9]/);
            const hasDate = result.snippet.match(/\d{1,2}月|\d{1,2}日/);
            return hasYear || hasDate;
          })
          .map(result => ({
            ...result,
            date: extractDateFromSnippet(result.snippet),
            credibilityScore: calculateCredibilityScore(result)
          }))
          .sort((a: any, b: any) => {
            if (a.date && b.date) {
              return new Date(b.date).getTime() - new Date(a.date).getTime();
            }
            return b.credibilityScore - a.credibilityScore;
          })
          .slice(0, 5);
      } catch (error: any) {
        console.error(`搜索尝试 ${retryCount + 1} 失败:`, error);
        
        if (error.code === 'ERR_NETWORK') {
          if (retryCount < maxRetries - 1) {
            retryCount++;
            // 指数退避重试
            await new Promise(resolve => setTimeout(resolve, Math.pow(2, retryCount) * 1000));
            continue;
          }
          throw new Error('无法连接到服务器，请稍后重试');
        }
        
        if (error.response) {
          // 服务器返回了错误状态码
          throw new Error(`服务器错误: ${error.response.status} - ${error.response.data?.message || '未知错误'}`);
        }
        
        throw error;
      }
    }
    
    throw new Error('搜索失败，请稍后重试');
  },
  
  deepseekAnalysis: async (prompt: string) => {
    try {
      const response = await axios.post('https://api.deepseek.com/v1/chat/completions', {
        model: 'deepseek-chat',
        messages: [
          {
            role: 'system',
            content: '你是一位专业的业务分析师，擅长多维度分析业务问题并提供可执行的建议。请以JSON格式返回分析结果。'
          },
          { 
            role: 'user', 
            content: `请以JSON格式返回分析结果。\n\n${prompt}` 
          }
        ],
        temperature: 0.3,
        max_tokens: 2000,
        response_format: { type: 'json_object' }
      }, {
        headers: {
          'Authorization': `Bearer ${DEEPSEEK_API_KEY}`,
          'Content-Type': 'application/json'
        }
      });
      return response.data;
    } catch (error) {
      console.error('DeepSeek分析失败:', error);
      throw error;
    }
  }
};

interface GoogleSearchResult {
  title: string;
  link: string;
  snippet: string;
  date?: string | null;  // 允许为 null
  credibilityScore?: number;
}

interface SerperResponse {
  organic: GoogleSearchResult[];
}

interface DataMetric {
  id: string;
  name: string;
  value: number | string;
  unit: string;
  trend?: 'up' | 'down' | 'stable';
  changeRate?: number;
  source?: string;
  dimension?: string;
  timestamp?: string;
  description?: string;
}

interface DimensionalAnalysis {
  dimension: string;
  insights: string[];
  metrics: DataMetric[];
  impact: string;
  suggestions: string[];
}

interface DataInsights {
  metrics: DataMetric[];
  summary: string[];
}

interface AnalysisResult {
  recommendation?: string;
  reasoning?: {
    marketAnalysis: string;
    competitorAnalysis: string;
    internalCapability: string;
    externalFactors: string;
    conclusionBasis: string;
  };
  dimensionalAnalysis?: DimensionalAnalysis[];
  dataInsights?: DataInsights;
  risks?: Array<{
    name: string;
    description: string;
    probability: string;
    monitoringFrequency: string;
    mitigation: {
      preventive: string[];
    };
  }>;
  benefits?: Array<{
    category: string;
    description: string;
    quantitativeTarget: {
      target: string;
      metric: string;
      current: string;
      timeline: string;
    };
  }>;
  alternatives?: Array<{
    type: string;
    name: string;
    description: string;
    innovationPoint: string;
    implementation: {
      approach: string;
      timeline: string;
    };
    impact: {
      business: string[];
    };
    applicableScenarios: string[];
    pros: string[];
    cons: string[];
    risks: string[];
  }>;
  actionItems?: ActionItem[];
  questionType: 'strategic' | 'operational' | 'financial' | 'market' | 'product' | 'other';
  requiredPanels: {
    dataInsights: boolean;
    dimensionalAnalysis: boolean;
    recommendation: boolean;
    reasoning: boolean;
    risks: boolean;
    benefits: boolean;
    alternatives: boolean;
    actionItems: boolean;
  };
  firstPrinciples?: {
    corePrinciples: {
      businessFormula: string;
      keyVariables: string[];
      causalRelations: Array<{
        cause: string;
        effect: string;
        relationship: string;
        direction: string;
      }>;
    };
  };
  correlations?: Array<{
    dimensions: string[];
    relationship: string;
    strength: string;
    insights: string[];
    opportunities: string[];
  }>;
  systemicInsights?: string[];
  timeline?: string;
}

interface ActionItem {
  id: string;
  title: string;
  description: string;
  priority: 'high' | 'medium' | 'low';
  status: 'pending' | 'in_progress' | 'completed';
  requiresHumanInput: boolean;
  systemAction?: {
    type: 'api_call' | 'workflow' | 'notification';
    endpoint?: string;
    params?: Record<string, any>;
    automated: boolean;
  };
}

interface ActionExecutionStep {
  id: string;
  title: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  result?: string;
  assignee?: string;
  subSteps?: ActionExecutionStep[];
}

interface StepResult {
  content: string;
  completed: boolean;
}

interface TaskAnalysisResult {
  goalDefinition: string;
  taskBreakdown: {
    id: string;
    title: string;
    description: string;
    assignee: string;
    priority: 'high' | 'medium' | 'low';
    estimatedHours: number;
    dependencies?: string[];
  }[];
  timeline: {
    startDate: string;
    endDate: string;
    milestones: {
      date: string;
      description: string;
    }[];
  };
  risks: {
    description: string;
    mitigation: string;
    owner: string;
  }[];
}

interface GoalAnalysisResult {
  overallGoal: string;
  specificObjectives: string[];
  expectedOutcomes: string[];
  successCriteria: string[];
}

// 添加问题类型定义
interface QuestionType {
  type: 'strategic' | 'operational' | 'financial' | 'market' | 'product' | 'other';
  requiredPanels: {
    dataInsights: boolean;
    dimensionalAnalysis: boolean;
    recommendation: boolean;
    reasoning: boolean;
    risks: boolean;
    benefits: boolean;
    alternatives: boolean;
    actionItems: boolean;
  };
  dimensions: string[];
}

// 数据洞察组件
const DataInsightPanel = ({ dataInsights }: { dataInsights: DataInsights }) => {
  // 添加空值检查
  const metrics = dataInsights?.metrics || [];
  const summary = dataInsights?.summary || [];

  return (
    <Paper sx={{ p: 3, mb: 3 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <DataUsage sx={{ mr: 1 }} color="primary" />
        <Typography variant="h6">数据洞察</Typography>
      </Box>
      
      {/* 数据指标卡片 */}
      {metrics.length > 0 ? (
        <Grid container spacing={2}>
          {metrics.map((metric) => (
            <Grid item xs={12} sm={6} md={4} key={metric.id}>
              <Card 
                sx={{ 
                  height: '100%',
                  transition: 'transform 0.2s',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: 4
                  }
                }}
              >
                <CardContent>
                  <Typography variant="subtitle1" gutterBottom color="primary">
                    {metric.name}
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                    <Typography variant="h5" component="div" sx={{ fontWeight: 'bold' }}>
                      {metric.value}
                      {metric.unit && (
                        <Typography component="span" variant="body2" sx={{ ml: 0.5 }}>
                          {metric.unit}
                        </Typography>
                      )}
                    </Typography>
                    {metric.trend && (
                      <Box sx={{ ml: 1 }}>
                        {metric.trend === 'up' && <TrendingUp color="success" />}
                        {metric.trend === 'down' && <TrendingDown color="error" />}
                        {metric.trend === 'stable' && <TrendingFlat color="info" />}
                      </Box>
                    )}
                  </Box>
                  {metric.changeRate && (
                    <Typography 
                      variant="body2" 
                      color={metric.trend === 'up' ? 'success.main' : 'error.main'}
                      sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}
                    >
                      {metric.changeRate > 0 ? '+' : ''}{metric.changeRate}%
                    </Typography>
                  )}
                  {metric.description && (
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                      {metric.description}
                    </Typography>
                  )}
                  <Divider sx={{ my: 1 }} />
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="caption" color="text.secondary">
                      来源: {metric.source}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {metric.timestamp}
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      ) : (
        <Alert severity="info">暂无相关数据指标</Alert>
      )}

      {/* 数据要点总结 */}
      {summary.length > 0 && (
        <Box sx={{ mt: 3 }}>
          <Typography variant="subtitle1" gutterBottom color="primary">
            数据要点总结
          </Typography>
          <Grid container spacing={2}>
            {summary.map((point, index) => (
              <Grid item xs={12} md={6} key={index}>
                <Card sx={{ height: '100%' }}>
                  <CardContent>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <Lightbulb color="primary" />
                      <Typography>{point}</Typography>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>
      )}
    </Paper>
  );
};

// 多维分析组件
const DimensionalAnalysisPanel = ({ 
  analysis,
  correlations,
  systemicInsights,
  activeDimension,
  onDimensionChange 
}: { 
  analysis: any[];
  correlations?: any[];
  systemicInsights?: string[];
  activeDimension: string;
  onDimensionChange: (dimension: string) => void;
}) => {
  // 添加数据验证
  const validAnalysis = Array.isArray(analysis) ? analysis : [];
  const currentDimension = validAnalysis.find(
    dim => (dim.dimension === activeDimension || dim.name === activeDimension)
  );

  // 调试日志
  console.log('维度数据:', {
    validAnalysis,
    activeDimension,
    currentDimension
  });

  return (
    <Card sx={{ mb: 3 }}>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
          <Analytics sx={{ mr: 1 }} color="primary" />
          <Typography variant="h6">多维度分析</Typography>
        </Box>

        {/* 系统性洞察 */}
        {systemicInsights && systemicInsights.length > 0 && (
          <Box sx={{ mb: 3 }}>
            <Typography variant="subtitle1" color="primary" gutterBottom>
              系统性洞察
            </Typography>
            <Card variant="outlined" sx={{ bgcolor: 'primary.lighter' }}>
              <CardContent>
                <List dense>
                  {systemicInsights.map((insight, index) => (
                    <ListItem key={index}>
                      <ListItemIcon>
                        <AutoAwesome color="primary" />
                      </ListItemIcon>
                      <MuiListItemText primary={insight} />
                    </ListItem>
                  ))}
                </List>
              </CardContent>
            </Card>
          </Box>
        )}

        {/* 维度选择器 */}
        <Grid container spacing={2}>
          <Grid item xs={12}>
            <Paper 
              elevation={0}
              sx={{ 
                p: 2, 
                mb: 3,
                bgcolor: 'background.default',
                borderRadius: 2
              }}
            >
              <Typography 
                variant="subtitle2" 
                color="text.secondary"
                sx={{ mb: 2 }}
              >
                选择分析维度 ({validAnalysis.length}个维度)
              </Typography>
              <Box 
                sx={{ 
                  display: 'flex', 
                  gap: 1.5, 
                  flexWrap: 'wrap',
                  '& .MuiChip-root': {
                    transition: 'all 0.2s ease-in-out',
                    '&:hover': {
                      transform: 'translateY(-2px)',
                      boxShadow: 1
                    }
                  }
                }}
              >
                {validAnalysis.map((dim, index) => {
                  const dimensionName = dim?.name || dim?.dimension || `维度${index + 1}`;
                  const dimensionDescription = dim?.description || '';
                  return (
                    <Chip
                      key={index}
                      label={dimensionName}
                      onClick={() => onDimensionChange(dimensionName)}
                      color={activeDimension === dimensionName ? "primary" : "default"}
                      variant={activeDimension === dimensionName ? "filled" : "outlined"}
                      title={dimensionDescription}
                      sx={{ 
                        borderRadius: '8px',
                        px: 1,
                        fontSize: '0.9rem',
                        fontWeight: activeDimension === dimensionName ? 600 : 400,
                        '&.MuiChip-filled': {
                          boxShadow: 2
                        }
                      }}
                    />
                  );
                })}
              </Box>
              {validAnalysis.length === 0 && (
                <Typography color="text.secondary" sx={{ mt: 1 }}>
                  暂无可用的分析维度
                </Typography>
              )}
            </Paper>
          </Grid>

          {/* 当前维度的详细分析 */}
          {currentDimension && (
            <Grid item xs={12}>
              <Fade in timeout={500}>
                <Card sx={{ mb: 3 }}>
                  <CardContent>
                    {/* 维度标题 */}
                    <Box sx={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      mb: 3,
                      pb: 2,
                      borderBottom: '1px solid',
                      borderColor: 'divider'
                    }}>
                      <Analytics sx={{ mr: 1 }} color="primary" />
                      <Typography variant="h6" color="primary">
                        {currentDimension.name || currentDimension.dimension} 分析
                      </Typography>
                    </Box>

                    {/* 维度描述 */}
                    {currentDimension.description && (
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                        {currentDimension.description}
                      </Typography>
                    )}

                    {/* 核心指标 */}
                    {currentDimension.metrics && currentDimension.metrics.length > 0 && (
                      <Box sx={{ mb: 3 }}>
                        <Typography variant="subtitle1" color="primary" gutterBottom>
                          关键指标
                        </Typography>
                        <Grid container spacing={2}>
                          {currentDimension.metrics.map((metric: any, idx: number) => (
                            <Grid item xs={12} sm={6} md={4} key={idx}>
                              <Card 
                                variant="outlined" 
                                sx={{ 
                                  height: '100%',
                                  transition: 'transform 0.2s',
                                  '&:hover': {
                                    transform: 'translateY(-4px)',
                                    boxShadow: 2
                                  }
                                }}
                              >
                                <CardContent>
                                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                                    {typeof metric === 'object' ? metric.name : metric}
                                  </Typography>
                                  {typeof metric === 'object' && (
                                    <>
                                      <Typography variant="h6" color="primary">
                                        {metric.value} {metric.unit}
                                      </Typography>
                                      {metric.trend && (
                                        <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                                          {metric.trend === 'up' && <TrendingUp color="success" />}
                                          {metric.trend === 'down' && <TrendingDown color="error" />}
                                          {metric.trend === 'stable' && <TrendingFlat color="info" />}
                                          <Typography variant="body2" sx={{ ml: 1 }}>
                                            {metric.changeRate && `${metric.changeRate > 0 ? '+' : ''}${metric.changeRate}%`}
                                          </Typography>
                                        </Box>
                                      )}
                                    </>
                                  )}
                                </CardContent>
                              </Card>
                            </Grid>
                          ))}
                        </Grid>
                      </Box>
                    )}

                    {/* 分析洞察 */}
                    {currentDimension.insights && currentDimension.insights.length > 0 && (
                      <Box sx={{ mb: 3 }}>
                        <Typography variant="subtitle1" color="primary" gutterBottom>
                          分析洞察
                        </Typography>
                        <Grid container spacing={2}>
                          {currentDimension.insights.map((insight: any, idx: number) => (
                            <Grid item xs={12} key={idx}>
                              <Card variant="outlined">
                                <CardContent>
                                  <Box sx={{ display: 'flex', gap: 1 }}>
                                    <Lightbulb color="primary" />
                                    <Typography>
                                      {typeof insight === 'object' ? insight.finding : insight}
                                    </Typography>
                                  </Box>
                                  {typeof insight === 'object' && insight.evidence && (
                                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1, pl: 4 }}>
                                      证据：{insight.evidence}
                                    </Typography>
                                  )}
                                </CardContent>
                              </Card>
                            </Grid>
                          ))}
                        </Grid>
                      </Box>
                    )}

                    {/* 改进建议 */}
                    {currentDimension.recommendations && currentDimension.recommendations.length > 0 && (
                      <Box>
                        <Typography variant="subtitle1" color="primary" gutterBottom>
                          改进建议
                        </Typography>
                        <Grid container spacing={2}>
                          {currentDimension.recommendations.map((rec: any, idx: number) => (
                            <Grid item xs={12} md={6} key={idx}>
                              <Card 
                                variant="outlined"
                                sx={{
                                  height: '100%',
                                  bgcolor: 'success.lighter'
                                }}
                              >
                                <CardContent>
                                  <Box sx={{ display: 'flex', gap: 1 }}>
                                    <PlayArrow color="success" />
                                    <Typography>
                                      {typeof rec === 'object' ? rec.action : rec}
                                    </Typography>
                                  </Box>
                                  {typeof rec === 'object' && rec.rationale && (
                                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1, pl: 4 }}>
                                      原因：{rec.rationale}
                                    </Typography>
                                  )}
                                </CardContent>
                              </Card>
                            </Grid>
                          ))}
                        </Grid>
                      </Box>
                    )}

                    {/* 如果没有数据显示提示信息 */}
                    {(!currentDimension.metrics || currentDimension.metrics.length === 0) && 
                     (!currentDimension.insights || currentDimension.insights.length === 0) && 
                     (!currentDimension.recommendations || currentDimension.recommendations.length === 0) && (
                      <Alert severity="info" sx={{ mt: 2 }}>
                        暂无该维度的详细分析数据
                      </Alert>
                    )}
                  </CardContent>
                </Card>
              </Fade>
            </Grid>
          )}
        </Grid>

        {/* 维度关联分析 */}
        {correlations && correlations.length > 0 && (
          <Box sx={{ mt: 3 }}>
            <Typography variant="subtitle1" color="primary" gutterBottom>
              维度关联分析
            </Typography>
            <Grid container spacing={2}>
              {correlations.map((correlation, index) => (
                <Grid item xs={12} md={6} key={index}>
                  <Card variant="outlined">
                    <CardContent>
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                        <Typography variant="subtitle2" color="text.secondary">
                          {correlation.dimensions.join(' ↔ ')}
                        </Typography>
                        <Chip 
                          label={correlation.strength}
                          size="small"
                          color={
                            correlation.strength === '强' ? 'error' :
                            correlation.strength === '中' ? 'warning' : 
                            'info'
                          }
                          sx={{ ml: 1 }}
                        />
                      </Box>
                      <Typography variant="body2" paragraph>
                        {correlation.relationship}
                      </Typography>
                      <Divider sx={{ my: 1 }} />
                      <Typography variant="subtitle2" color="primary" gutterBottom>
                        机会点
                      </Typography>
                      <List dense>
                        {correlation.opportunities.map((opportunity: string, idx: number) => (
                          <ListItem key={idx}>
                            <ListItemIcon>
                              <Lightbulb color="warning" />
                            </ListItemIcon>
                            <MuiListItemText primary={opportunity} />
                          </ListItem>
                        ))}
                      </List>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Box>
        )}
      </CardContent>
    </Card>
  );
};

// 洞察总结组件
const InsightSummaryPanel = ({ 
  recommendation,
  reasoning,
  risks,
  benefits,
  alternatives,
  requiredPanels
}: {
  recommendation: any,
  reasoning: any,
  risks: any[],
  benefits: any[],
  alternatives: any[],
  requiredPanels: {
    dataInsights: boolean;
    dimensionalAnalysis: boolean;
    recommendation: boolean;
    reasoning: boolean;
    risks: boolean;
    benefits: boolean;
    alternatives: boolean;
    actionItems: boolean;
  }
}) => {
  // 添加空值检查的辅助函数
  const safeArray = (arr: any[] | undefined | null): any[] => {
    return Array.isArray(arr) ? arr : [];
  };

  return (
    <Paper sx={{ p: 3, mb: 3 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <AutoAwesome sx={{ mr: 1 }} color="primary" />
        <Typography variant="h6">洞察总结</Typography>
      </Box>

      {/* 总体建议 */}
      {requiredPanels.recommendation && recommendation && (
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="subtitle1" color="primary" gutterBottom>
              总体建议
            </Typography>
            <Box sx={{ mb: 2 }}>
              <Typography variant="h6" gutterBottom>
                {typeof recommendation?.mainStrategy === 'string'
                  ? recommendation.mainStrategy
                  : typeof recommendation?.mainStrategy === 'object'
                    ? recommendation.mainStrategy.mainStrategy
                    : ''}
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    关键行动
                  </Typography>
                  <List dense>
                    {Array.isArray(recommendation?.keyActions)
                      ? recommendation.keyActions.map((action: string, index: number) => (
                          <ListItem key={index}>
                            <ListItemIcon>
                              <PlayArrow color="primary" />
                            </ListItemIcon>
                            <MuiListItemText primary={action} />
                          </ListItem>
                        ))
                      : Array.isArray(recommendation?.mainStrategy?.keyActions)
                        ? recommendation.mainStrategy.keyActions.map((action: string, index: number) => (
                            <ListItem key={index}>
                              <ListItemIcon>
                                <PlayArrow color="primary" />
                              </ListItemIcon>
                              <MuiListItemText primary={action} />
                            </ListItem>
                          ))
                        : null}
                  </List>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    所需资源
                  </Typography>
                  <List dense>
                    {Array.isArray(recommendation?.requiredResources)
                      ? recommendation.requiredResources.map((resource: string, index: number) => (
                          <ListItem key={index}>
                            <ListItemIcon>
                              <Assignment color="primary" />
                            </ListItemIcon>
                            <MuiListItemText primary={resource} />
                          </ListItem>
                        ))
                      : Array.isArray(recommendation?.mainStrategy?.requiredResources)
                        ? recommendation.mainStrategy.requiredResources.map((resource: string, index: number) => (
                            <ListItem key={index}>
                              <ListItemIcon>
                                <Assignment color="primary" />
                              </ListItemIcon>
                              <MuiListItemText primary={resource} />
                            </ListItem>
                          ))
                        : null}
                  </List>
                </Grid>
              </Grid>
              <Box sx={{ mt: 2 }}>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                  预期结果
                </Typography>
                <Typography variant="body1">
                  {typeof recommendation?.expectedResults === 'string'
                    ? recommendation.expectedResults
                    : recommendation?.mainStrategy?.expectedResults || ''}
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
                  预计完成时间：{recommendation?.timeline || recommendation?.mainStrategy?.timeline || '待定'}
                </Typography>
              </Box>
            </Box>
          </CardContent>
        </Card>
      )}

      {/* 推理过程 */}
      {requiredPanels.reasoning && reasoning && (
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="subtitle1" color="primary" gutterBottom>
              推理过程
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                  市场分析
                </Typography>
                <Typography variant="body2">{reasoning?.marketAnalysis || ''}</Typography>
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                  竞争对手分析
                </Typography>
                <Typography variant="body2">{reasoning?.competitorAnalysis || ''}</Typography>
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                  内部能力分析
                </Typography>
                <Typography variant="body2">{reasoning?.internalCapability || ''}</Typography>
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                  外部影响因素
                </Typography>
                <Typography variant="body2">{reasoning?.externalFactors || ''}</Typography>
              </Grid>
            </Grid>
            <Box sx={{ mt: 2 }}>
              <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                结论依据
              </Typography>
              <Typography variant="body2">{reasoning?.conclusionBasis || ''}</Typography>
            </Box>
          </CardContent>
        </Card>
      )}

      {/* 风险和收益 */}
      {requiredPanels.risks && (
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={12} md={6}>
            <Card sx={{ height: '100%', bgcolor: 'error.lighter' }}>
              <CardContent>
                <Typography variant="subtitle1" color="error" gutterBottom>
                  潜在风险
                </Typography>
                <List dense>
                  {safeArray(risks).map((risk, index) => (
                    <ListItem key={index}>
                      <ListItemIcon>
                        <Warning color="error" />
                      </ListItemIcon>
                      <MuiListItemText 
                        primary={risk?.name || ''}
                        secondary={
                          <Box>
                            <Typography variant="body2" component="div">
                              {risk?.description || ''}
                            </Typography>
                            <Box sx={{ mt: 1 }}>
                              <Chip 
                                label={`概率: ${risk?.probability || '未知'}`} 
                                size="small" 
                                sx={{ mr: 1, mb: 1 }}
                              />
                              <Chip 
                                label={`监控: ${risk?.monitoringFrequency || '未设置'}`} 
                                size="small" 
                                sx={{ mb: 1 }}
                              />
                            </Box>
                            <Typography variant="body2" color="text.secondary">
                              应对措施：{safeArray(risk?.mitigation?.preventive).join(', ') || '无'}
                            </Typography>
                          </Box>
                        }
                      />
                    </ListItem>
                  ))}
                </List>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={6}>
            <Card sx={{ height: '100%', bgcolor: 'success.lighter' }}>
              <CardContent>
                <Typography variant="subtitle1" color="success" gutterBottom>
                  预期收益
                </Typography>
                <List dense>
                  {safeArray(benefits).map((benefit, index) => (
                    <ListItem key={index}>
                      <ListItemIcon>
                        <CheckCircle color="success" />
                      </ListItemIcon>
                      <MuiListItemText 
                        primary={benefit?.category || ''}
                        secondary={
                          <Box>
                            <Typography variant="body2" component="div">
                              {benefit?.description || ''}
                            </Typography>
                            <Box sx={{ mt: 1 }}>
                              <Typography variant="body2" color="text.secondary">
                                目标: {benefit?.quantitativeTarget?.target || '未设置'} ({benefit?.quantitativeTarget?.metric || ''})
                              </Typography>
                              <Typography variant="body2" color="text.secondary">
                                当前: {benefit?.quantitativeTarget?.current || '未知'}
                              </Typography>
                              <Typography variant="caption" display="block">
                                达成时间: {benefit?.quantitativeTarget?.timeline || '待定'}
                              </Typography>
                            </Box>
                          </Box>
                        }
                      />
                    </ListItem>
                  ))}
                </List>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* 替代方案 */}
      {requiredPanels.alternatives && alternatives && alternatives.length > 0 && (
        <Card>
          <CardContent>
            <Typography variant="subtitle1" color="primary" gutterBottom>
              替代方案分析
            </Typography>
            <Grid container spacing={2}>
              {safeArray(alternatives).map((alternative, index) => (
                <Grid item xs={12} key={index}>
                  <Card variant="outlined" sx={{ mb: 2 }}>
                    <CardContent>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                        <Chip 
                          label={alternative?.type || '其他'}
                          color={
                            alternative?.type === '技术路线' ? 'info' :
                            alternative?.type === '业务模式' ? 'primary' :
                            alternative?.type === '管理方法' ? 'secondary' :
                            alternative?.type === '市场策略' ? 'success' :
                            'default'
                          }
                          sx={{ borderRadius: 1 }}
                        />
                        <Typography variant="h6">
                          {alternative?.name || '未命名方案'}
                        </Typography>
                      </Box>

                      <Typography variant="body2" paragraph>
                        {alternative?.description || '暂无描述'}
                      </Typography>

                      <Box sx={{ mb: 2 }}>
                        <Typography variant="subtitle2" color="primary" gutterBottom>
                          创新亮点
                        </Typography>
                        <Typography variant="body2">
                          {alternative?.innovationPoint || '暂无创新亮点'}
                        </Typography>
                      </Box>

                      <Grid container spacing={2}>
                        <Grid item xs={12} md={4}>
                          <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                            实施路径
                          </Typography>
                          <Box sx={{ bgcolor: 'action.hover', p: 2, borderRadius: 1 }}>
                            <Typography variant="body2" gutterBottom>
                              {alternative?.implementation?.approach || '暂无实施路径'}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              预计周期: {alternative?.implementation?.timeline || '待定'}
                            </Typography>
                          </Box>
                        </Grid>

                        <Grid item xs={12} md={4}>
                          <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                            业务影响
                          </Typography>
                          <List dense>
                            {safeArray(alternative?.impact?.business).map((impact: string, idx: number) => (
                              <ListItem key={idx}>
                                <ListItemIcon>
                                  <TrendingUp color="primary" fontSize="small" />
                                </ListItemIcon>
                                <MuiListItemText primary={impact} />
                              </ListItem>
                            ))}
                          </List>
                        </Grid>

                        <Grid item xs={12} md={4}>
                          <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                            适用场景
                          </Typography>
                          <List dense>
                            {safeArray(alternative?.applicableScenarios).map((scenario: string, idx: number) => (
                              <ListItem key={idx}>
                                <ListItemIcon>
                                  <CheckCircle color="success" fontSize="small" />
                                </ListItemIcon>
                                <MuiListItemText primary={scenario} />
                              </ListItem>
                            ))}
                          </List>
                        </Grid>
                      </Grid>

                      <Divider sx={{ my: 2 }} />

                      <Grid container spacing={2}>
                        <Grid item xs={12} md={6}>
                          <Box>
                            <Typography variant="subtitle2" color="success.main" gutterBottom>
                              优势与机会
                            </Typography>
                            <List dense>
                              {safeArray(alternative?.pros).map((pro: string, idx: number) => (
                                <ListItem key={idx}>
                                  <ListItemIcon>
                                    <CheckCircle color="success" fontSize="small" />
                                  </ListItemIcon>
                                  <MuiListItemText primary={pro} />
                                </ListItem>
                              ))}
                            </List>
                          </Box>
                        </Grid>
                        <Grid item xs={12} md={6}>
                          <Box>
                            <Typography variant="subtitle2" color="error.main" gutterBottom>
                              挑战与风险
                            </Typography>
                            <List dense>
                              {[...safeArray(alternative?.cons), ...safeArray(alternative?.risks)].map((item: string, idx: number) => (
                                <ListItem key={idx}>
                                  <ListItemIcon>
                                    <Warning color="error" fontSize="small" />
                                  </ListItemIcon>
                                  <MuiListItemText primary={item} />
                                </ListItem>
                              ))}
                            </List>
                          </Box>
                        </Grid>
                      </Grid>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </CardContent>
        </Card>
      )}
    </Paper>
  );
};

// 行动建议组件
const ActionRecommendationPanel = ({ 
  actionItems,
  onExecuteAction,
  actionStatus
}: {
  actionItems: ActionItem[],
  onExecuteAction: (action: ActionItem) => void,
  actionStatus: 'idle' | 'processing' | 'completed'
}) => {
  return (
    <Paper sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <Assignment sx={{ mr: 1 }} color="primary" />
        <Typography variant="h6">行动建议</Typography>
      </Box>

      <Grid container spacing={2}>
        {actionItems.map((action) => (
          <Grid item xs={12} key={action.id}>
            <Card sx={{ 
              p: 2, 
              border: '1px solid',
              borderColor: 'divider',
              transition: 'all 0.2s',
              '&:hover': {
                transform: 'translateY(-2px)',
                boxShadow: 3
              }
            }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                  {action.title}
                </Typography>
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Chip
                    label={action.requiresHumanInput ? '需要人工' : '自动化'}
                    color={action.requiresHumanInput ? 'warning' : 'success'}
                    size="small"
                    sx={{ borderRadius: 1 }}
                  />
                  <Chip
                    label={action.priority}
                    color={
                      action.priority === 'high' ? 'error' : 
                      action.priority === 'medium' ? 'warning' : 
                      'info'
                    }
                    size="small"
                    sx={{ borderRadius: 1 }}
                  />
                </Box>
              </Box>

              <Typography variant="body2" sx={{ mb: 2 }}>
                {action.description}
              </Typography>

              {action.systemAction && (
                <Box sx={{ mb: 2, p: 1, bgcolor: 'action.hover', borderRadius: 1 }}>
                  <Typography variant="caption" color="text.secondary">
                    自动化操作: {
                      action.systemAction.type === 'api_call' ? 'API调用' :
                      action.systemAction.type === 'workflow' ? '工作流触发' :
                      '发送通知'
                    }
                  </Typography>
                </Box>
              )}

              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Chip
                  label={
                    action.status === 'completed' ? '已完成' : 
                    action.status === 'in_progress' ? '进行中' : 
                    '待执行'
                  }
                  color={
                    action.status === 'completed' ? 'success' :
                    action.status === 'in_progress' ? 'warning' :
                    'default'
                  }
                  size="small"
                  sx={{ borderRadius: 1 }}
                />
                {action.status !== 'completed' && (
                  <Button
                    variant="contained"
                    size="small"
                    onClick={() => onExecuteAction(action)}
                    disabled={actionStatus === 'processing'}
                    startIcon={
                      actionStatus === 'processing' ? <CircularProgress size={20} /> :
                      action.requiresHumanInput ? <Assignment /> :
                      <AutoAwesome />
                    }
                    sx={{
                      borderRadius: 1,
                      textTransform: 'none'
                    }}
                  >
                    {action.requiresHumanInput ? '开始执行' : '自动执行'}
                  </Button>
                )}
              </Box>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Paper>
  );
};

// 添加第一性原理分析面板组件
const FirstPrinciplesPanel = ({ 
  firstPrinciples 
}: { 
  firstPrinciples: any 
}) => {
  return (
    <Paper sx={{ p: 3, mb: 3 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <AutoAwesome sx={{ mr: 1 }} color="primary" />
        <Typography variant="h6">第一性原理分析</Typography>
      </Box>

      {/* 核心业务公式 */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="subtitle1" color="primary" gutterBottom>
            核心业务公式
          </Typography>
          <Box sx={{ 
            p: 2, 
            bgcolor: 'background.default', 
            borderRadius: 1,
            fontFamily: 'monospace'
          }}>
            <Typography variant="h5" align="center">
              {firstPrinciples.corePrinciples.businessFormula}
            </Typography>
          </Box>
        </CardContent>
      </Card>

      {/* 关键变量拆解 */}
      <Grid container spacing={3}>
        {Object.entries(firstPrinciples.variableBreakdown).map(([variable, breakdown]: [string, any]) => (
          <Grid item xs={12} md={6} key={variable}>
            <Card>
              <CardContent>
                <Typography variant="subtitle1" color="primary" gutterBottom>
                  {variable} 拆解
                </Typography>
                
                <List dense>
                  <ListItem>
                    <ListItemIcon>
                      <Assignment color="primary" />
                    </ListItemIcon>
                    <MuiListItemText 
                      primary="组成因素"
                      secondary={breakdown.components.join(', ')}
                    />
                  </ListItem>
                  
                  <ListItem>
                    <ListItemIcon>
                      <TrendingUp color="primary" />
                    </ListItemIcon>
                    <MuiListItemText 
                      primary="影响因素"
                      secondary={breakdown.influencingFactors.join(', ')}
                    />
                  </ListItem>
                  
                  <ListItem>
                    <ListItemIcon>
                      <Analytics color="primary" />
                    </ListItemIcon>
                    <MuiListItemText 
                      primary="衡量指标"
                      secondary={breakdown.metrics.join(', ')}
                    />
                  </ListItem>
                  
                  <ListItem>
                    <ListItemIcon>
                      <AutoAwesome color="primary" />
                    </ListItemIcon>
                    <MuiListItemText 
                      primary="可控杠杆"
                      secondary={breakdown.levers.join(', ')}
                    />
                  </ListItem>
                </List>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* 因果关系 */}
      <Card sx={{ mt: 3 }}>
        <CardContent>
          <Typography variant="subtitle1" color="primary" gutterBottom>
            因果关系分析
          </Typography>
          <List dense>
            {firstPrinciples.corePrinciples.causalRelations.map((relation: any, index: number) => (
              <ListItem key={index}>
                <ListItemIcon>
                  {relation.direction === '正相关' ? (
                    <TrendingUp color="success" />
                  ) : (
                    <TrendingDown color="error" />
                  )}
                </ListItemIcon>
                <MuiListItemText 
                  primary={`${relation.cause} → ${relation.effect}`}
                  secondary={relation.relationship}
                />
              </ListItem>
            ))}
          </List>
        </CardContent>
      </Card>

      {/* 量化模型 */}
      <Card sx={{ mt: 3 }}>
        <CardContent>
          <Typography variant="subtitle1" color="primary" gutterBottom>
            量化分析模型
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                核心指标
              </Typography>
              <List dense>
                {firstPrinciples.quantitativeModel.metrics.map((metric: string, index: number) => (
                  <ListItem key={index}>
                    <ListItemIcon>
                      <Analytics color="primary" />
                    </ListItemIcon>
                    <MuiListItemText primary={metric} />
                  </ListItem>
                ))}
              </List>
            </Grid>
            <Grid item xs={12} md={6}>
              <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                关键杠杆点
              </Typography>
              <List dense>
                {firstPrinciples.quantitativeModel.keyLevers.map((lever: string, index: number) => (
                  <ListItem key={index}>
                    <ListItemIcon>
                      <AutoAwesome color="primary" />
                    </ListItemIcon>
                    <MuiListItemText primary={lever} />
                  </ListItem>
                ))}
              </List>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
    </Paper>
  );
};

const generateDimensionalAnalysis = async (
  question: string, 
  firstPrinciplesResult: any,
  searchResults: GoogleSearchResult[]
) => {
  try {
    // 1. 基于第一性原理分析确定维度
    const dimensionPrompt = `基于以下第一性原理分析结果，确定需要分析的关键维度：

问题：${question}

核心业务公式：${firstPrinciplesResult.corePrinciples.businessFormula}
关键变量：${JSON.stringify(firstPrinciplesResult.corePrinciples.keyVariables)}
因果关系：${JSON.stringify(firstPrinciplesResult.corePrinciples.causalRelations)}

请分析并返回需要重点关注的分析维度，格式如下：
{
  "dimensions": [
    {
      "name": "维度名称",
      "description": "为什么需要分析这个维度",
      "keyVariables": ["相关的关键变量"],
      "dataPoints": ["需要收集的数据点"],
      "analysisApproach": "分析方法"
    }
  ]
}`;

    const dimensionsResponse = await api.deepseekAnalysis(dimensionPrompt);
    const dimensionsResult = JSON.parse(dimensionsResponse.choices[0].message.content);
    
    // 2. 对每个维度进行深入分析
    const analysisPromises = dimensionsResult.dimensions.map(async (dimension: any) => {
      const dimensionPrompt = `请对以下维度进行深入分析：

问题：${question}
维度：${dimension.name}
维度说明：${dimension.description}
关键变量：${JSON.stringify(dimension.keyVariables)}
需要关注的数据点：${JSON.stringify(dimension.dataPoints)}

相关搜索数据：
${searchResults
  .filter(result => 
    dimension.keyVariables.some((variable: string) => 
      result.snippet.toLowerCase().includes(variable.toLowerCase())
    )
  )
  .map(result => `- ${result.title}\n${result.snippet}`)
  .join('\n\n')}

请返回以下JSON格式的分析结果：
{
  "dimension": "${dimension.name}",
  "metrics": [
    {
      "name": "指标名称",
      "value": "具体数值",
      "unit": "单位",
      "trend": "up/down/stable",
      "changeRate": "变化率",
      "source": "数据来源",
      "importance": "对决策的重要性说明"
    }
  ],
  "insights": [
    {
      "finding": "发现的问题或机会",
      "evidence": "支持证据",
      "impact": "影响程度",
      "urgency": "紧迫程度"
    }
  ],
  "recommendations": [
    {
      "action": "建议的行动",
      "rationale": "建议理由",
      "expectedOutcome": "预期效果",
      "timeframe": "建议执行时间",
      "priority": "优先级"
    }
  ],
  "risks": [
    {
      "risk": "潜在风险",
      "probability": "发生概率",
      "impact": "影响程度",
      "mitigation": "缓解措施"
    }
  ]
}`;

      const analysisResponse = await api.deepseekAnalysis(dimensionPrompt);
      return JSON.parse(analysisResponse.choices[0].message.content);
    });

    const dimensionalAnalysis = await Promise.all(analysisPromises);

    // 3. 生成维度间的关联分析
    const correlationPrompt = `基于以下维度分析结果，分析维度间的关联关系：

${JSON.stringify(dimensionalAnalysis, null, 2)}

请返回以下JSON格式的关联分析：
{
  "correlations": [
    {
      "dimensions": ["维度A", "维度B"],
      "relationship": "关系描述",
      "strength": "强/中/弱",
      "insights": ["关联带来的洞察"],
      "opportunities": ["可以利用的机会"]
    }
  ],
  "systemicInsights": [
    "从整体系统角度的洞察"
  ]
}`;

    const correlationResponse = await api.deepseekAnalysis(correlationPrompt);
    const correlationResult = JSON.parse(correlationResponse.choices[0].message.content);

    return {
      dimensions: dimensionalAnalysis,
      correlations: correlationResult.correlations,
      systemicInsights: correlationResult.systemicInsights
    };
  } catch (error) {
    console.error('生成维度分析失败:', error);
    throw error;
  }
};

const BusinessDecisionPanel: React.FC = () => {
  const theme = useTheme();
  const [businessQuestion, setBusinessQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [searchResults, setSearchResults] = useState<GoogleSearchResult[]>([]);
  const [actionStatus, setActionStatus] = useState<'idle' | 'processing' | 'completed'>('idle');
  const [error, setError] = useState<string | null>(null);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'error' as 'error' | 'success'
  });
  const [searchExpanded, setSearchExpanded] = useState(false);
  const [executionDialogOpen, setExecutionDialogOpen] = useState(false);
  const [currentAction, setCurrentAction] = useState<ActionItem | null>(null);
  const [executionSteps, setExecutionSteps] = useState<ActionExecutionStep[]>([]);
  const [stepResults, setStepResults] = useState<Record<string, StepResult>>({});
  const [dimensions, setDimensions] = useState<string[]>([]);
  const [activeDimension, setActiveDimension] = useState<string>('');

  const steps = ['问题输入', '多维分析', '洞察建议', '行动执行'];

  const handleSnackbarClose = () => {
    setSnackbar(prev => ({ ...prev, open: false }));
  };

  const showError = (message: string) => {
    setSnackbar({
      open: true,
      message,
      severity: 'error'
    });
    setError(message);
  };

  const queryBusinessMetrics = async (question: string): Promise<DataInsights> => {
    try {
      // 1. 构建多个维度的搜索查询
      const searchQueries = [
        // 基础数据查询
        `${question} 最新数据 具体数字`,
        // 市场表现查询
        `${question} 市值 股价 市场表现 行业排名`,
        // 财务指标查询
        `${question} 营收 利润 增长率 财务指标`,
        // 运营指标查询
        `${question} 运营数据 效率 成本`,
        // 竞争对手对比
        `${question} 竞争对手 对标公司 市场份额`,
        // 行业趋势
        `${question} 行业趋势 市场预期 分析师观点`
      ];

      // 2. 并行执行多个搜索请求
      const searchPromises = searchQueries.map(query => api.googleSearch(query));
      const searchResultsArray = await Promise.all(searchPromises);
      
      // 3. 合并所有搜索结果
      const allSearchResults = searchResultsArray.flat();

      // 4. 构建更智能的数据提取提示词
      const dataPrompt = `请从以下搜索结果中提取关键数据指标和洞察。要求：
1. 数据要求：
   - 提取所有具体的数字指标（包括但不限于：股价、市值、增长率、份额等）
   - 标注数据的时间点，确保是最新数据
   - 对数据进行同比、环比分析
   - 识别数据变化趋势

2. 分析维度：
   - 市场表现：股价、市值、估值水平等
   - 财务指标：营收、利润、现金流等
   - 运营指标：效率、成本、产能等
   - 行业对比：市场份额、竞争优势等
   - 未来预期：增长预测、市场预期等

3. 分析要求：
   - 突出关键变化和异常点
   - 分析数据背后的原因
   - 对比行业标准和竞争对手
   - 预测可能的发展趋势

搜索结果：
${allSearchResults.map(result => `
标题：${result.title}
内容：${result.snippet}
日期：${result.date || '未知'}
来源：${result.link}
---`).join('\n')}

请返回 JSON 格式：
{
  "metrics": [
    {
      "id": "唯一标识",
      "name": "指标名称",
      "value": "具体数值",
      "unit": "单位",
      "trend": "up/down/stable",
      "changeRate": "变化百分比",
      "source": "数据来源",
      "timestamp": "数据时间",
      "description": "数据说明",
      "dimension": "所属维度"
    }
  ],
  "summary": [
    "关键发现1",
    "关键发现2"
  ]
}`;

      const dataResponse = await api.deepseekAnalysis(dataPrompt);
      const extractedData = JSON.parse(dataResponse.choices[0].message.content);

      // 5. 如果没有提取到足够的数据，进行补充分析
      if (!extractedData.metrics || extractedData.metrics.length < 3) {
        const supplementaryPrompt = `基于问题"${question}"，请补充以下维度的预估数据和分析：
1. 市场规模和潜力
2. 行业平均水平
3. 标杆企业表现
4. 未来增长预期
请保持与之前相同的JSON格式返回。`;

        const supplementaryResponse = await api.deepseekAnalysis(supplementaryPrompt);
        const supplementaryData = JSON.parse(supplementaryResponse.choices[0].message.content);
        
        // 合并补充数据
        extractedData.metrics = [
          ...(extractedData.metrics || []),
          ...(supplementaryData.metrics || [])
        ];
        extractedData.summary = [
          ...(extractedData.summary || []),
          ...(supplementaryData.summary || [])
        ];
      }

      // 6. 数据清洗和格式化
      const cleanedMetrics = extractedData.metrics.map((metric: any) => ({
        ...metric,
        value: typeof metric.value === 'string' ? metric.value.trim() : metric.value,
        changeRate: metric.changeRate ? parseFloat(metric.changeRate) : undefined,
        timestamp: metric.timestamp || '最新数据',
        description: metric.description || `${metric.name}的最新数据`,
        id: metric.id || Math.random().toString(36).substr(2, 9)
      }));

      // 7. 按维度对指标进行分组和排序
      const sortedMetrics = cleanedMetrics.sort((a: any, b: any) => {
        // 优先按时间排序
        const timeA = new Date(a.timestamp).getTime() || 0;
        const timeB = new Date(b.timestamp).getTime() || 0;
        if (timeB !== timeA) return timeB - timeA;
        
        // 其次按变化率排序
        const changeA = a.changeRate || 0;
        const changeB = b.changeRate || 0;
        return Math.abs(changeB) - Math.abs(changeA);
      });

      return {
        metrics: sortedMetrics,
        summary: extractedData.summary || []
      };
    } catch (error) {
      console.error('数据获取失败:', error);
      return {
        metrics: [],
        summary: ['暂时无法获取相关数据，请稍后重试']
      };
    }
  };

  const getMetricsKeywords = (dimension: string): string => {
    const keywords: Record<string, string> = {
      '市场维度': '市场规模 市场份额 增长率',
      '财务维度': '营收 利润率 投资回报',
      '运营维度': '运营效率 成本结构 生产力',
      '客户维度': '客户满意度 用户增长 留存率',
      '产品维度': '产品性能 用户评分 市场反馈',
      '技术维度': '技术创新 研发投入 专利数量',
      '人力维度': '人员规模 人才结构 培训投入',
      '风险维度': '风险指数 合规性 安全性',
      '战略维度': '战略目标 市场定位 发展规划'
    };
    
    return keywords[dimension] || '关键指标 统计数据';
  };

  const analyzeQuestionType = async (question: string, firstPrinciplesResult: any): Promise<QuestionType> => {
    const typePrompt = `基于第一性原理分析结果，判断问题类型和所需分析维度：

问题：${question}

核心业务公式：${firstPrinciplesResult.corePrinciples.businessFormula}
关键变量：${JSON.stringify(firstPrinciplesResult.keyVariables)}

请基于以下框架分析：
1. 问题类型判断
   - 战略类：关注长期竞争力和市场地位
   - 运营类：关注日常运营效率和流程优化
   - 财务类：关注财务指标和资源配置
   - 市场类：关注市场机会和客户需求
   - 产品类：关注产品创新和质量提升

2. 分析维度选择（基于关键变量）
   - 每个关键变量对应的分析维度
   - 维度间的逻辑关系
   - 分析的优先级排序

3. 所需分析工具
   - 数据分析需求
   - 定性分析方法
   - 可视化需求

请返回 JSON 格式：
{
  "type": "问题类型",
  "analysis": {
    "needsDataInsights": "是否需要数据洞察",
    "needsDimensionalAnalysis": "是否需要多维分析",
    "needsRecommendation": "是否需要总体建议",
    "needsReasoning": "是否需要推理过程",
    "needsRisks": "是否需要风险分析",
    "needsBenefits": "是否需要收益分析",
    "needsAlternatives": "是否需要替代方案",
    "needsActionItems": "是否需要行动建议"
  },
  "dimensions": {
    "primaryDimensions": ["基于关键变量的主要维度"],
    "secondaryDimensions": ["支持性分析维度"],
    "relationships": ["维度间的关系"]
  },
  "analysisTools": {
    "dataAnalysis": ["所需数据分析方法"],
    "qualitativeAnalysis": ["所需定性分析方法"],
    "visualization": ["所需可视化方式"]
  }
}`;

    const response = await api.deepseekAnalysis(typePrompt);
    const result = JSON.parse(response.choices[0].message.content);

    return {
      type: result.type,
      requiredPanels: result.analysis,
      dimensions: [...result.dimensions.primaryDimensions, ...result.dimensions.secondaryDimensions]
    };
  };

  const analyzeQuestion = async (question: string) => {
    setLoading(true);
    setError(null);
    setActiveStep(0);
    
    try {
      // 1. 搜索相关数据
      const searchResults = await api.googleSearch(question);
      setSearchResults(searchResults);

      // 2. 获取数据洞察
      const dataInsights = await queryBusinessMetrics(question);
      
      // 3. 基于第一性原理分析问题
      const firstPrinciplesPrompt = `请分析以下业务问题并返回JSON格式的第一性原理分析结果：

问题：${question}

搜索到的相关数据：
${searchResults.map(result => `- ${result.title}\n${result.snippet}`).join('\n\n')}

请返回如下JSON格式的分析结果：
{
  "corePrinciples": {
    "businessFormula": "核心业务公式",
    "keyVariables": ["关键变量1", "关键变量2"],
    "causalRelations": [
      {
        "cause": "原因变量",
        "effect": "结果变量",
        "relationship": "关系描述",
        "direction": "正相关/负相关"
      }
    ]
  },
  "variableBreakdown": {
    "变量1": {
      "components": ["组成因素1", "组成因素2"],
      "influencingFactors": ["影响因素1", "影响因素2"],
      "metrics": ["衡量指标1", "衡量指标2"],
      "levers": ["可控杠杆1", "可控杠杆2"]
    }
  },
  "quantitativeModel": {
    "metrics": ["核心指标1", "核心指标2"],
    "relationships": ["关系1", "关系2"],
    "sensitivityFactors": ["敏感因素1", "敏感因素2"],
    "keyLevers": ["关键杠杆1", "关键杠杆2"]
  }
}`;

      const firstPrinciplesResponse = await api.deepseekAnalysis(firstPrinciplesPrompt);
      const firstPrinciplesResult = JSON.parse(firstPrinciplesResponse.choices[0].message.content);

      // 4. 生成多维度分析
      const dimensionalAnalysis = await generateDimensionalAnalysis(
        question,
        firstPrinciplesResult,
        searchResults
      );

      // 5. 整合分析结果
      const analysisResult: AnalysisResult = {
        firstPrinciples: firstPrinciplesResult,
        dimensionalAnalysis: dimensionalAnalysis.dimensions,
        correlations: dimensionalAnalysis.correlations,
        systemicInsights: dimensionalAnalysis.systemicInsights,
        dataInsights: dataInsights,
        recommendation: '',
        reasoning: {
          marketAnalysis: '',
          competitorAnalysis: '',
          internalCapability: '',
          externalFactors: '',
          conclusionBasis: ''
        },
        risks: [],
        benefits: [],
        alternatives: [],
        actionItems: [], // 这里需要生成行动建议
        questionType: 'strategic',
        requiredPanels: {
          dataInsights: true,
          dimensionalAnalysis: true,
          recommendation: true,
          reasoning: true,
          risks: true,
          benefits: true,
          alternatives: true,
          actionItems: true
        }
      };

      // 生成行动建议
      const actionPrompt = `基于以下分析结果，生成具体的行动建议：

问题：${question}

维度分析：${JSON.stringify(dimensionalAnalysis.dimensions, null, 2)}
系统洞察：${JSON.stringify(dimensionalAnalysis.systemicInsights, null, 2)}

请生成具体的行动建议，包括：
1. 立即可执行的行动
2. 中期改进措施
3. 长期战略行动

返回JSON格式：
{
  "actionItems": [
    {
      "id": "唯一ID",
      "title": "行动标题",
      "description": "详细描述",
      "priority": "high/medium/low",
      "status": "pending",
      "requiresHumanInput": true/false,
      "systemAction": {
        "type": "api_call/workflow/notification",
        "automated": true/false
      }
    }
  ]
}`;

      const actionResponse = await api.deepseekAnalysis(actionPrompt);
      const actionResult = JSON.parse(actionResponse.choices[0].message.content);
      
      // 更新分析结果中的行动建议
      analysisResult.actionItems = actionResult.actionItems;

      // 生成洞察总结
      const insightPrompt = `基于以下分析结果，生成洞察总结：

问题：${question}

维度分析：${JSON.stringify(dimensionalAnalysis.dimensions, null, 2)}
系统洞察：${JSON.stringify(dimensionalAnalysis.systemicInsights, null, 2)}

请生成详细的洞察总结，包括：
1. 总体建议
2. 推理过程
3. 风险和收益分析
4. 替代方案分析

返回JSON格式：
{
  "recommendation": {
    "mainStrategy": "主要策略",
    "keyActions": ["关键行动1", "关键行动2"],
    "requiredResources": ["所需资源1", "所需资源2"],
    "expectedResults": "预期结果",
    "timeline": "时间规划"
  },
  "reasoning": {
    "marketAnalysis": "市场分析",
    "competitorAnalysis": "竞争对手分析",
    "internalCapability": "内部能力分析",
    "externalFactors": "外部影响因素",
    "conclusionBasis": "结论依据"
  },
  "risks": [
    {
      "name": "风险名称",
      "description": "风险描述",
      "probability": "发生概率",
      "monitoringFrequency": "监控频率",
      "mitigation": {
        "preventive": ["预防措施1", "预防措施2"]
      }
    }
  ],
  "benefits": [
    {
      "category": "收益类别",
      "description": "收益描述",
      "quantitativeTarget": {
        "target": "目标值",
        "metric": "衡量指标",
        "current": "当前值",
        "timeline": "达成时间"
      }
    }
  ],
  "alternatives": [
    {
      "type": "方案类型",
      "name": "方案名称",
      "description": "方案描述",
      "innovationPoint": "创新亮点",
      "implementation": {
        "approach": "实施路径",
        "timeline": "预计周期"
      },
      "impact": {
        "business": ["业务影响1", "业务影响2"]
      },
      "applicableScenarios": ["适用场景1", "适用场景2"],
      "pros": ["优势1", "优势2"],
      "cons": ["劣势1", "劣势2"],
      "risks": ["风险1", "风险2"]
    }
  ]
}`;

      const insightResponse = await api.deepseekAnalysis(insightPrompt);
      const insightResult = JSON.parse(insightResponse.choices[0].message.content);
      
      // 更新分析结果
      analysisResult.recommendation = insightResult.recommendation;
      analysisResult.reasoning = insightResult.reasoning;
      analysisResult.risks = insightResult.risks;
      analysisResult.benefits = insightResult.benefits;
      analysisResult.alternatives = insightResult.alternatives;
      analysisResult.dataInsights = dataInsights; // 添加数据洞察结果

      setAnalysisResult(analysisResult);
      setActiveStep(4);
      
    } catch (error: any) {
      console.error('分析过程中出现错误:', error);
      setError(error.response?.data?.error?.message || '分析过程中出现错误，请重试');
    } finally {
      setLoading(false);
    }
  };

  const handleAnalysisResponse = (result: AnalysisResult): void => {
    // 确保数据洞察部分有正确的结构
    const processedResult = {
      ...result,
      dataInsights: {
        metrics: result.dataInsights?.metrics || [],
        summary: result.dataInsights?.summary || []
      },
      // 确保替代方案数据存在
      alternatives: result.alternatives || [],
      // 确保其他必要的数据结构
      risks: result.risks || [],
      benefits: result.benefits || [],
      actionItems: result.actionItems || [],
      requiredPanels: {
        ...result.requiredPanels,
        alternatives: true // 确保显示替代方案面板
      }
    };
    setAnalysisResult(processedResult);
    setActiveStep(4);
  };

  const executeAction = async (actionItem: ActionItem) => {
    setActionStatus('processing');
    try {
      setCurrentAction(actionItem);
      setExecutionDialogOpen(true);
      
      // 检查是否已有任务分析结果
      const hasTaskAnalysis = stepResults['goal-definition']?.completed && 
                            stepResults['task-breakdown']?.completed && 
                            stepResults['resource-assignment']?.completed;
                          
      // 检查是否已有执行规划结果
      const hasExecutionPlanning = stepResults['timeline-planning']?.completed && 
                                 stepResults['risk-assessment']?.completed;
      
      // 初始化或更新执行步骤状态
      const initialSteps: ActionExecutionStep[] = [
        {
          id: 'task-analysis',
          title: '任务分析与分工',
          status: hasTaskAnalysis ? 'completed' : 'pending',
          subSteps: [
            { id: 'goal-definition', title: '目标定义', status: hasTaskAnalysis ? 'completed' : 'pending' },
            { id: 'task-breakdown', title: '任务拆解', status: hasTaskAnalysis ? 'completed' : 'pending' },
            { id: 'resource-assignment', title: '人员分配', status: hasTaskAnalysis ? 'completed' : 'pending' }
          ]
        },
        {
          id: 'execution-planning',
          title: '执行规划',
          status: hasExecutionPlanning ? 'completed' : 'pending',
          subSteps: [
            { id: 'timeline-planning', title: '时间规划', status: hasExecutionPlanning ? 'completed' : 'pending' },
            { id: 'risk-assessment', title: '风险评估', status: hasExecutionPlanning ? 'completed' : 'pending' }
          ]
        },
        {
          id: 'automation',
          title: '自动化执行',
          status: 'pending',
          subSteps: actionItem.systemAction ? [
            { 
              id: 'api-call', 
              title: `调用${actionItem.systemAction.type === 'api_call' ? 'API' : 
                     actionItem.systemAction.type === 'workflow' ? '工作流' : '通知服务'}`,
              status: 'pending'
            },
            { id: 'result-check', title: '结果验证', status: 'pending' }
          ] : undefined
        }
      ];
      setExecutionSteps(initialSteps);
      
      // 如果没有任务分析结果，执行任务分析
      if (!hasTaskAnalysis) {
        await executeActionSteps(initialSteps, actionItem);
      }
      
      // 如果没有执行规划结果，生成执行规划
      if (!hasExecutionPlanning) {
        await generateExecutionPlanning(actionItem);
      }
      
      // 如果有自动化操作，执行自动化流程
      if (actionItem.systemAction?.automated) {
        await executeAutomatedAction(actionItem);
      }
      
    } catch (error) {
      console.error('执行操作失败:', error);
      setError('执行操作失败，请稍后重试');
    } finally {
      setActionStatus('idle');
    }
  };

  const generateExecutionPlanning = async (actionItem: ActionItem) => {
    try {
      await updateStepStatus('execution-planning', 'processing');
      
      // 获取已有的任务分析结果
      const goalResult = stepResults['goal-definition']?.content;
      const taskResult = stepResults['task-breakdown']?.content;
      const assignmentResult = stepResults['resource-assignment']?.content;
      
      if (!goalResult || !taskResult || !assignmentResult) {
        throw new Error('缺少必要的任务分析结果');
      }
      
      // 生成时间规划
      const timelinePrompt = `请基于以下任务信息制定时间规划：

任务目标：${goalResult}
任务分解：${taskResult}
人员分配：${assignmentResult}

请返回 JSON 格式的时间规划，包括：
1. 项目起止时间
2. 关键里程碑
3. 可交付成果
4. 任务依赖关系`;

      const timelineResponse = await api.deepseekAnalysis(timelinePrompt);
      const timelineResult = JSON.parse(timelineResponse.choices[0].message.content);
      
      setStepResults(prev => ({
        ...prev,
        'timeline-planning': {
          content: `项目周期：${timelineResult.startDate} 至 ${timelineResult.endDate}\n\n里程碑：\n${
            timelineResult.milestones.map((m: any) => 
              `- ${m.date}: ${m.description}\n  交付物：${m.deliverables.join(', ')}`
            ).join('\n')
          }`,
          completed: true
        }
      }));
      
      // 生成风险评估
      const riskPrompt = `请基于以下项目信息进行风险评估：

任务目标：${goalResult}
执行计划：${JSON.stringify(timelineResult, null, 2)}

请评估各类风险并提供应对措施，包括：
1. 业务风险
2. 技术风险
3. 资源风险
4. 时间风险
5. 成本风险
6. 质量风险`;

      const riskResponse = await api.deepseekAnalysis(riskPrompt);
      const riskResult = JSON.parse(riskResponse.choices[0].message.content);
      
      setStepResults(prev => ({
        ...prev,
        'risk-assessment': {
          content: riskResult.risks.map((risk: any) =>
            `- ${risk.category} - ${risk.description}\n  影响：${risk.impact}\n  措施：${risk.mitigation}`
          ).join('\n\n'),
          completed: true
        }
      }));
      
      await updateStepStatus('execution-planning', 'completed');
      
    } catch (error) {
      console.error('生成执行规划失败:', error);
      await updateStepStatus('execution-planning', 'failed', '执行规划生成失败');
      throw error;
    }
  };

  const executeAutomatedAction = async (actionItem: ActionItem) => {
    try {
      await updateStepStatus('automation', 'processing');
      
      if (actionItem.systemAction?.automated) {
        // 更新API调用状态
        const automationStep = executionSteps.find(step => step.id === 'automation');
        if (automationStep?.subSteps) {
          automationStep.subSteps[0].status = 'processing';
        }
        
        // 根据不同的操作类型执行自动化操作
        switch (actionItem.systemAction.type) {
          case 'api_call':
            await axios.post(
              actionItem.systemAction.endpoint || `${API_BASE_URL}/api/external`,
              actionItem.systemAction.params
            );
            break;
            
          case 'workflow':
            await axios.post(`${API_BASE_URL}/workflow/trigger`, {
              workflowId: actionItem.systemAction.params?.workflowId,
              actionId: actionItem.id,
              parameters: actionItem.systemAction.params
            });
            break;
            
          case 'notification':
            await axios.post(`${API_BASE_URL}/notifications/send`, {
              type: actionItem.systemAction.params?.notificationType,
              recipients: actionItem.systemAction.params?.recipients,
              content: actionItem.description
            });
            break;
        }
        
        // 更新执行结果
        if (automationStep?.subSteps) {
          automationStep.subSteps[0].status = 'completed';
          automationStep.subSteps[1].status = 'completed';
        }
        
        await updateStepStatus('automation', 'completed');
        updateActionStatus(actionItem.id, 'completed');
        
        setSnackbar({
          open: true,
          message: '自动化执行完成',
          severity: 'success'
        });
      }
    } catch (error) {
      console.error('自动化执行失败:', error);
      await updateStepStatus('automation', 'failed', '自动化执行失败');
      updateActionStatus(actionItem.id, 'pending');
      throw error;
    }
  };

  const updateActionStatus = (actionId: string, status: ActionItem['status']) => {
    setAnalysisResult(prev => {
      if (!prev?.actionItems) return prev;
      return {
        ...prev,
        actionItems: prev.actionItems.map(item =>
          item.id === actionId ? { ...item, status } : item
        )
      };
    });
  };

  const executeActionSteps = async (steps: ActionExecutionStep[], actionItem: ActionItem) => {
    try {
      // 更新任务分析状态
      await updateStepStatus('task-analysis', 'processing');
      
      // 目标定义分析
      const goalPrompt = `请基于以下业务行动项定义具体目标，并以 JSON 格式返回分析结果：

业务背景：${businessQuestion}

行动项：
标题：${actionItem.title}
描述：${actionItem.description}
优先级：${actionItem.priority}

请按照以下 JSON 格式返回分析结果：
{
  "overallGoal": "总体目标描述",
  "specificObjectives": [
    "具体目标1",
    "具体目标2"
  ],
  "expectedOutcomes": [
    "预期成果1",
    "预期成果2"
  ],
  "successCriteria": [
    "成功标准1",
    "成功标准2"
  ]
}`;

      const goalResponse = await api.deepseekAnalysis(goalPrompt);
      const goalResult = JSON.parse(goalResponse.choices[0].message.content) as GoalAnalysisResult;
      
      if (!goalResult) {
        throw new Error('目标分析结果为空');
      }

      setStepResults(prev => ({
        ...prev,
        'goal-definition': {
          content: `总体目标：${goalResult.overallGoal}\n\n具体目标：\n${goalResult.specificObjectives.map((obj: string) => `- ${obj}`).join('\n')}\n\n预期成果：\n${goalResult.expectedOutcomes.map((out: string) => `- ${out}`).join('\n')}\n\n成功标准：\n${goalResult.successCriteria.map((crit: string) => `- ${crit}`).join('\n')}`,
          completed: true
        }
      }));
      
      // 任务拆解分析
      const taskPrompt = `请基于以下业务行动项进行任务拆解，并以 JSON 格式返回分析结果：

业务背景：${businessQuestion}

行动项：
标题：${actionItem.title}
描述：${actionItem.description}
优先级：${actionItem.priority}

总体目标：${goalResult.overallGoal}

请按照以下 JSON 格式返回任务拆解结果：
{
  "taskBreakdown": [
    {
      "id": "task-1",
      "title": "任务标题",
      "description": "详细任务描述",
      "priority": "high|medium|low",
      "estimatedHours": 预计工时,
      "dependencies": ["依赖的任务ID"]
    }
  ]
}`;

      const taskResponse = await api.deepseekAnalysis(taskPrompt);
      const taskResult = JSON.parse(taskResponse.choices[0].message.content);
      
      if (!taskResult?.taskBreakdown?.length) {
        throw new Error('任务拆解结果为空');
      }

      setStepResults(prev => ({
        ...prev,
        'task-breakdown': {
          content: taskResult.taskBreakdown.map((task: any) => 
            `- ${task.title} (${task.estimatedHours}小时)\n  ${task.description}`
          ).join('\n'),
          completed: true
        }
      }));

      // 人员分配分析
      const assignmentPrompt = `请基于以下任务进行人员分配，并以 JSON 格式返回分配方案：

任务清单：
${taskResult.taskBreakdown.map((task: any) => 
  `${task.title}：${task.description} (预计${task.estimatedHours}小时)`
).join('\n')}

请为每个任务分配最合适的角色和人员，考虑：
1. 专业技能匹配度
2. 工作量平衡
3. 团队协作效果

请按照以下 JSON 格式返回分配方案：
{
  "assignments": [
    {
      "taskId": "任务ID",
      "taskTitle": "任务标题",
      "assignee": "负责人姓名和角色",
      "reason": "分配理由"
    }
  ]
}`;

      const assignmentResponse = await api.deepseekAnalysis(assignmentPrompt);
      const assignmentResult = JSON.parse(assignmentResponse.choices[0].message.content);
      
      if (!assignmentResult?.assignments?.length) {
        throw new Error('人员分配结果为空');
      }

      setStepResults(prev => ({
        ...prev,
        'resource-assignment': {
          content: assignmentResult.assignments.map((assignment: any) => 
            `- ${assignment.assignee}\n  负责：${assignment.taskTitle || '未指定任务'}\n  原因：${assignment.reason}`
          ).join('\n'),
          completed: true
        }
      }));

      await updateStepStatus('task-analysis', 'completed');
      
      // 更新执行规划状态
      await updateStepStatus('execution-planning', 'processing');
      
      // 时间规划分析
      const timelinePrompt = `请基于以下任务和人员分配制定时间规划，并以 JSON 格式返回规划结果：

任务和人员：
${assignmentResult.assignments.map((assignment: any) => {
  const task = taskResult.taskBreakdown.find((t: any) => t.id === assignment.taskId);
  return task ? `${task.title}：${assignment.assignee} (${task.estimatedHours}小时)` : '';
}).filter(Boolean).join('\n')}

请制定详细的时间规划，包括：
1. 开始和结束时间
2. 重要里程碑
3. 任务间的依赖关系

请按照以下 JSON 格式返回规划：
{
  "timeline": {
    "startDate": "开始日期",
    "endDate": "结束日期",
    "milestones": [
      {
        "date": "里程碑日期",
        "description": "里程碑描述",
        "deliverables": ["可交付成果1", "可交付成果2"]
      }
    ],
    "dependencies": [
      {
        "taskId": "任务ID",
        "dependsOn": ["依赖任务ID"],
        "type": "finish_to_start|start_to_start|finish_to_finish"
      }
    ]
  }
}`;

      const timelineResponse = await api.deepseekAnalysis(timelinePrompt);
      const timelineResult = JSON.parse(timelineResponse.choices[0].message.content);
      
      if (!timelineResult?.timeline) {
        throw new Error('时间规划结果为空');
      }

      setStepResults(prev => ({
        ...prev,
        'timeline-planning': {
          content: `项目周期：${timelineResult.timeline.startDate} 至 ${timelineResult.timeline.endDate}\n\n里程碑：\n${
            timelineResult.timeline.milestones.map((m: any) => 
              `- ${m.date}: ${m.description}\n  交付物：${m.deliverables.join(', ')}`
            ).join('\n')
          }`,
          completed: true
        }
      }));

      // 风险评估分析
      const riskPrompt = `请基于以下项目信息进行风险评估，并以 JSON 格式返回评估结果：

业务背景：${businessQuestion}
行动目标：${goalResult.overallGoal}
执行计划：${JSON.stringify(timelineResult, null, 2)}

请评估可能的风险，包括：
1. 业务风险
2. 技术风险
3. 资源风险
4. 时间风险
5. 成本风险
6. 质量风险

请按照以下 JSON 格式返回评估结果：
{
  "risks": [
    {
      "category": "风险类别",
      "description": "风险描述",
      "impact": "影响程度(high|medium|low)",
      "probability": "发生概率(high|medium|low)",
      "mitigation": "缓解措施",
      "contingency": "应急计划",
      "owner": "负责人",
      "monitoringMetrics": ["监控指标1", "监控指标2"]
    }
  ]
}`;

      const riskResponse = await api.deepseekAnalysis(riskPrompt);
      const riskResult = JSON.parse(riskResponse.choices[0].message.content);
      
      if (!riskResult?.risks?.length) {
        throw new Error('风险评估结果为空');
      }

      setStepResults(prev => ({
        ...prev,
        'risk-assessment': {
          content: riskResult.risks.map((risk: any) =>
            `- ${risk.category} - ${risk.description}\n  影响：${risk.impact}\n  概率：${risk.probability}\n  措施：${risk.mitigation}\n  应急：${risk.contingency}\n  负责人：${risk.owner}\n  监控指标：${risk.monitoringMetrics.join(', ')}`
          ).join('\n\n'),
          completed: true
        }
      }));

      await updateStepStatus('execution-planning', 'completed');
      
      // 更新行动项状态
      updateActionStatus(actionItem.id, 'in_progress');
      
      setSnackbar({
        open: true,
        message: '任务分析和规划完成',
        severity: 'success'
      });
      
    } catch (error) {
      console.error('执行步骤失败:', error);
      setError('执行步骤失败，请稍后重试');
      await updateStepStatus('task-analysis', 'failed', '任务分析失败');
      await updateStepStatus('execution-planning', 'failed', '执行规划失败');
    }
  };

  const updateStepStatus = async (
    stepId: string,
    status: ActionExecutionStep['status'],
    result?: string
  ) => {
    setExecutionSteps(prevSteps => {
      return prevSteps.map(step => {
        if (step.id === stepId) {
          return {
            ...step,
            status,
            result,
            subSteps: step.subSteps?.map(subStep => ({
              ...subStep,
              status: status === 'completed' ? 'completed' : subStep.status
            }))
          };
        }
        return step;
      });
    });
    
    // 模拟步骤执行时间
    await new Promise(resolve => setTimeout(resolve, 1500));
  };

  const handleAssignmentConfirm = async (actionId?: string) => {
    if (!actionId) return;
    
    try {
      // 更新任务状态为进行中
      updateActionStatus(actionId, 'in_progress');
      
      // 发送人员分配结果到后端
      const assignmentData = stepResults['resource-assignment'];
      if (assignmentData) {
        await axios.post(`${API_BASE_URL}/task-assignment`, {
          actionId,
          assignments: assignmentData.content
        });
      }
      
      setSnackbar({
        open: true,
        message: '人员分配已确认，任务开始执行',
        severity: 'success'
      });
      
      // 关闭对话框
      setExecutionDialogOpen(false);
    } catch (error) {
      console.error('人员分配确认失败:', error);
      setError('人员分配确认失败，请重试');
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <Navigation />
      
      {/* 顶部横幅 */}
      <Box
        sx={{
          pt: { xs: '5rem', sm: '6rem' },
          pb: { xs: 4, sm: 5 },
          background: `linear-gradient(135deg, ${theme.palette.primary.dark} 20%, ${theme.palette.primary.main} 80%)`,
          color: 'white',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1 }}>
          <Fade in timeout={800}>
            <Typography 
              variant="h4" 
              gutterBottom
              sx={{
                fontWeight: 700,
                textAlign: 'center',
                mb: 2,
                fontSize: { xs: '1.75rem', sm: '2.5rem' },
              }}
            >
              业务决策分析面板
            </Typography>
          </Fade>
        </Container>
      </Box>

      {/* 主要内容区域 */}
      <Container maxWidth="lg" sx={{ mt: -4, mb: 8, position: 'relative' }}>
        <Paper 
          elevation={2}
          sx={{ 
            p: { xs: 2, sm: 3 },
            borderRadius: 2,
            bgcolor: 'background.paper',
          }}
        >
          <Stepper 
            activeStep={activeStep} 
            sx={{ 
              mb: 4,
              py: 3,
              px: { xs: 1, sm: 3 },
              bgcolor: 'transparent',
            }}
          >
            {steps.map((label) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>

          {error && (
            <Alert severity="error" sx={{ mb: 3 }}>
              {error}
            </Alert>
          )}

          {/* 问题输入区域 */}
          <Card sx={{ mb: 3 }}>
            <CardContent sx={{ p: 3 }}>
              <Typography 
                variant="h6" 
                gutterBottom
                sx={{ 
                  fontWeight: 600,
                  color: 'primary.main',
                  mb: 2 
                }}
              >
                业务问题描述
              </Typography>
              <TextField
                fullWidth
                multiline
                rows={3}
                value={businessQuestion}
                onChange={(e) => setBusinessQuestion(e.target.value)}
                placeholder="请输入您的业务问题..."
                sx={{ mb: 3 }}
              />
              <Button
                variant="contained"
                onClick={() => analyzeQuestion(businessQuestion)}
                disabled={!businessQuestion || loading}
                startIcon={loading ? <CircularProgress size={20} /> : <Analytics />}
                sx={{
                  py: 1,
                  px: 4,
                  fontWeight: 600,
                }}
              >
                开始分析
              </Button>
            </CardContent>
          </Card>

          {/* 修改搜索结果展示区域
          {searchResults.length > 0 && (
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Typography variant="h6">
                    最新数据来源
                  </Typography>
                  <IconButton onClick={() => setSearchExpanded(!searchExpanded)}>
                    {searchExpanded ? <ExpandLess /> : <ExpandMore />}
                  </IconButton>
                </Box>
                <Collapse in={searchExpanded}>
                  <Grid container spacing={2}>
                    {searchResults.map((result: any, index) => (
                      <Grid item xs={12} key={index}>
                        <Box sx={{ 
                          p: 2, 
                          border: '1px solid #eee', 
                          borderRadius: 1,
                          bgcolor: result.credibilityScore > 4 ? 'success.lighter' : 'background.paper'
                        }}>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                            <Typography variant="subtitle1" color="primary">
                              {result.title}
                            </Typography>
                            {result.date && (
                              <Chip 
                                label={result.date}
                                size="small"
                                color="primary"
                                variant="outlined"
                              />
                            )}
                          </Box>
                          <Typography variant="body2" sx={{ mt: 1 }}>
                            {result.snippet}
                          </Typography>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 1 }}>
                            <Button
                              href={result.link}
                              target="_blank"
                              rel="noopener noreferrer"
                              size="small"
                              startIcon={<Analytics />}
                            >
                              查看详情
                            </Button>
                            <Chip 
                              label={`可信度: ${result.credibilityScore}/10`}
                              size="small"
                              color={result.credibilityScore > 4 ? "success" : "default"}
                            />
                          </Box>
                        </Box>
                      </Grid>
                    ))}
                  </Grid>
                </Collapse>
              </CardContent>
            </Card>
          )} 

          {/* 分析结果展示 */}
          {activeStep === 4 && analysisResult && (
            <Box sx={{ mt: 3 }}>
              {/* 数据洞察面板 */}
              {analysisResult.dataInsights && (
                <DataInsightPanel dataInsights={analysisResult.dataInsights} />
              )}
              
              {/* 多维分析面板 */}
              {analysisResult.dimensionalAnalysis && analysisResult.dimensionalAnalysis.length > 0 && (
                <DimensionalAnalysisPanel 
                  analysis={analysisResult.dimensionalAnalysis}
                  correlations={analysisResult.correlations}
                  systemicInsights={analysisResult.systemicInsights}
                  activeDimension={activeDimension}
                  onDimensionChange={setActiveDimension}
                />
              )}
              
              {/* 洞察总结面板 */}
              <InsightSummaryPanel 
                recommendation={{
                  mainStrategy: analysisResult.recommendation,
                  keyActions: analysisResult.actionItems?.map(item => item.title) || [],
                  requiredResources: analysisResult.actionItems?.map(item => item.description) || [],
                  expectedResults: analysisResult.benefits?.map(benefit => benefit.description).join('\n') || '',
                  timeline: analysisResult.timeline || '待定'
                }}
                reasoning={{
                  marketAnalysis: analysisResult.reasoning?.marketAnalysis || '',
                  competitorAnalysis: analysisResult.reasoning?.competitorAnalysis || '',
                  internalCapability: analysisResult.reasoning?.internalCapability || '',
                  externalFactors: analysisResult.reasoning?.externalFactors || '',
                  conclusionBasis: analysisResult.reasoning?.conclusionBasis || ''
                }}
                risks={analysisResult.risks || []}
                benefits={analysisResult.benefits || []}
                alternatives={analysisResult.alternatives || []}
                requiredPanels={analysisResult.requiredPanels}
              />
              
              {/* 行动建议面板 */}
              {analysisResult.actionItems && analysisResult.actionItems.length > 0 && (
                <ActionRecommendationPanel 
                  actionItems={analysisResult.actionItems}
                  onExecuteAction={executeAction}
                  actionStatus={actionStatus}
                />
              )}
            </Box>
          )}
        </Paper>
      </Container>

      {/* 添加执行弹窗 */}
      <Dialog
        open={executionDialogOpen}
        onClose={() => setExecutionDialogOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <AutoAwesome color="primary" />
            <Typography variant="h6">
              {currentAction?.requiresHumanInput ? 
                '任务分析与人工分配' : 
                'AI 自动化执行'} - {currentAction?.title}
            </Typography>
          </Box>
        </DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2 }}>
            {executionSteps.map((step) => (
              <Card key={step.id} sx={{ mb: 2 }}>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                    {step.status === 'completed' ? (
                      <CheckCircle color="success" />
                    ) : step.status === 'processing' ? (
                      <CircularProgress size={20} />
                    ) : step.status === 'failed' ? (
                      <Warning color="error" />
                    ) : (
                      <PlayArrow color="disabled" />
                    )}
                    <Typography variant="subtitle1">
                      {step.title}
                    </Typography>
                  </Box>
                  
                  {step.subSteps && (
                    <List dense>
                      {step.subSteps.map((subStep) => (
                        <ListItem key={subStep.id}>
                          <ListItemIcon>
                            {subStep.status === 'completed' ? (
                              <CheckCircle color="success" fontSize="small" />
                            ) : subStep.status === 'processing' ? (
                              <CircularProgress size={16} />
                            ) : (
                              <PlayArrow color="disabled" fontSize="small" />
                            )}
                          </ListItemIcon>
                          <MuiListItemText 
                            primary={subStep.title}
                            secondary={
                              stepResults[subStep.id]?.completed && (
                                <Box 
                                  component="div" 
                                  sx={{ 
                                    mt: 1,
                                    p: 2,
                                    bgcolor: 'action.hover',
                                    borderRadius: 1
                                  }}
                                >
                                  <Typography 
                                    component="div" 
                                    variant="body2"
                                    sx={{ whiteSpace: 'pre-wrap' }}
                                  >
                                    {stepResults[subStep.id]?.content}
                                  </Typography>
                                  {subStep.id === 'resource-assignment' && 
                                   stepResults[subStep.id]?.completed && 
                                   !stepResults['timeline-planning']?.completed && (
                                    <Button
                                      variant="contained"
                                      size="small"
                                      color="primary"
                                      sx={{ mt: 1 }}
                                      onClick={() => generateExecutionPlanning(currentAction!)}
                                    >
                                      生成执行规划
                                    </Button>
                                  )}
                                </Box>
                              )
                            }
                          />
                        </ListItem>
                      ))}
                    </List>
                  )}
                </CardContent>
              </Card>
            ))}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setExecutionDialogOpen(false)}>
            关闭
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleSnackbarClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          onClose={handleSnackbarClose}
          severity={snackbar.severity}
          variant="filled"
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default BusinessDecisionPanel; 