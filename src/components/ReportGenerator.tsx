import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Container,
  Typography,
  TextField,
  Button,
  Card,
  CardContent,
  Grid,
  Stepper,
  Step,
  StepLabel,
  Paper,
  Divider,
  Chip,
  LinearProgress,
  Tabs,
  Tab,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  CircularProgress,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Snackbar,
  Alert,
  Fade,
  useTheme,
  List,
  ListItem,
  ListItemText,
  InputAdornment,
  Link,
} from '@mui/material';
import { styled } from '@mui/material/styles';
import Navigation from './Navigation';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import PreviewIcon from '@mui/icons-material/Preview';
import HistoryIcon from '@mui/icons-material/History';
import DownloadIcon from '@mui/icons-material/Download';
import CloseIcon from '@mui/icons-material/Close';
import SearchIcon from '@mui/icons-material/Search';
import { reportApi } from '../api/reportApi';
import { reportService, ReportHistory } from '../services/reportService';
import { reportTypes, reportTemplates } from '../types/reportTypes';
import ReactMarkdown from 'react-markdown';
import mermaid from 'mermaid';
import remarkGfm from 'remark-gfm';

const StyledCard = styled(Card)(({ theme }) => ({
  marginBottom: theme.spacing(2),
  '&:hover': {
    boxShadow: theme.shadows[4],
  },
}));

// Markdown样式
const MarkdownContainer = styled(Box)(({ theme }) => ({
  '& h1': {
    fontSize: '1.8rem',
    marginBottom: '1rem',
    fontWeight: 600,
    color: theme.palette.primary.main,
  },
  '& h2': {
    fontSize: '1.5rem',
    marginBottom: '0.875rem',
    fontWeight: 600,
    borderBottom: `1px solid ${theme.palette.divider}`,
    paddingBottom: '0.5rem',
  },
  '& h3': {
    fontSize: '1.25rem',
    marginBottom: '0.75rem',
    fontWeight: 600,
  },
  '& h4': {
    fontSize: '1.1rem',
    marginBottom: '0.625rem',
    fontWeight: 600,
  },
  '& p': {
    marginBottom: '1rem',
    lineHeight: 1.7,
  },
  '& ul, & ol': {
    paddingLeft: '2rem',
    marginBottom: '1rem',
  },
  '& li': {
    marginBottom: '0.5rem',
  },
  '& table': {
    width: '100%',
    borderCollapse: 'collapse',
    marginBottom: '1.5rem',
    border: `1px solid ${theme.palette.divider}`,
    tableLayout: 'fixed',
    whiteSpace: 'normal',
    wordWrap: 'break-word',
    maxWidth: '100%',
    display: 'block',
    overflowX: 'auto',
  },
  '& th, & td': {
    padding: '0.75rem',
    border: `1px solid ${theme.palette.divider}`,
    textAlign: 'left',
    verticalAlign: 'top',
    minWidth: '100px',
  },
  '& th': {
    backgroundColor: theme.palette.action.hover,
    fontWeight: 600,
    textAlign: 'left',
  },
  '& tr:nth-of-type(even)': {
    backgroundColor: theme.palette.action.hover,
  },
  '& code': {
    backgroundColor: theme.palette.grey[100],
    padding: '0.2rem 0.4rem',
    borderRadius: '3px',
    fontFamily: 'monospace',
    fontSize: '0.875rem',
    wordBreak: 'break-word',
  },
  '& pre': {
    backgroundColor: theme.palette.grey[100],
    padding: '1rem',
    borderRadius: '4px',
    overflowX: 'auto',
    fontFamily: 'monospace',
    fontSize: '0.875rem',
    marginBottom: '1rem',
  },
  '& pre code': {
    backgroundColor: 'transparent',
    padding: 0,
    borderRadius: 0,
    whiteSpace: 'pre',
  },
  '& blockquote': {
    borderLeft: `4px solid ${theme.palette.primary.main}`,
    paddingLeft: '1rem',
    margin: '0 0 1rem 0',
    fontStyle: 'italic',
    color: theme.palette.text.secondary,
  },
  '& img': {
    maxWidth: '100%',
    height: 'auto',
  },
  '& hr': {
    margin: '1rem 0',
    border: 0,
    borderTop: `1px solid ${theme.palette.divider}`,
  },
}));

// 智慧医疗行业的示例报告数据
const sampleReport = `
《AI+智慧医疗竞品分析报告》节选：
■ 生态位分析：
- 平台型：腾讯觅影（接入300家三甲医院影像数据）
- 垂直型：推想医疗（肺结节检测准确率91.7%）
- 跨界型：平安健康（保险+AI诊断组合式创新）

■ 技术穿透对比：
┌────────────┬───────┬───────┐
│ 指标         │ A企业 │ B企业 │
├────────────┼───────┼───────┤
│ 影像分析延迟 │ 800ms │ 1200ms│
│ 多模态支持   │ 6种   │ 3种   │
└────────────┴───────┴───────┘
`;

interface HistoryRecord {
  id: string;
  industry: string;
  reports: number[];
  date: string;
  status: 'completed' | 'processing' | 'failed';
}

// 在组件顶部添加调试函数
const debugInspectData = (data: any, label: string = '') => {
  // 只在开发环境下输出调试信息
  if (process.env.NODE_ENV !== 'development') return;
  
  try {
    console.log(`======= ${label || 'DEBUG DATA'} =======`);
    if (typeof data === 'object' && data !== null) {
      console.log('数据类型:', typeof data, Array.isArray(data) ? '[Array]' : '{Object}');
      console.log('键列表:', Object.keys(data || {}));
      
      if (Array.isArray(data)) {
        console.log('数组长度:', data.length);
        if (data.length > 0) {
          console.log('第一项示例:', data[0]);
        }
      } else if (data) {
        for (const [key, value] of Object.entries(data)) {
          const valueType = typeof value;
          let valuePreview: any = value;
          
          if (valueType === 'object' && value !== null) {
            valuePreview = Array.isArray(value) 
              ? `[Array(${value.length})]` 
              : `{Object: ${Object.keys(value as object).join(', ')}}`;
          } else if (valueType === 'string' && (value as string).length > 50) {
            valuePreview = `${(value as string).substring(0, 50)}...`;
          }
          
          console.log(`${key}: (${valueType}) ${valuePreview}`);
        }
      }
    } else {
      console.log('数据值:', data);
    }
    console.log(`======= END ${label || 'DEBUG DATA'} =======`);
  } catch (error) {
    console.error('调试输出错误:', error);
  }
};

// 添加渲染控制hook
const useForceRender = () => {
  const [, setTick] = useState(0);
  return () => setTick(tick => tick + 11);
};

const ReportGenerator: React.FC = () => {
  // 添加强制渲染相关状态
  const forceRender = useForceRender();
  const renderCount = useRef(0);
  const mermaidTimer = useRef<NodeJS.Timeout>();
  const observerRef = useRef<MutationObserver>();
  
  // 初始化 mermaid
  useEffect(() => {
    try {
      mermaid.initialize({
        startOnLoad: false,
        theme: 'default',
        securityLevel: 'loose',
        flowchart: { curve: 'linear' },
      });
      // 只在开发环境下输出日志
      if (process.env.NODE_ENV === 'development') {
        console.log('Mermaid 初始化成功');
      }
    } catch (error) {
      console.error('Mermaid 初始化失败:', error);
    }
  }, []);

  // Markdown特殊字符与图表处理函数
  const processMarkdownContent = (content: string) => {
    if (!content) return '';
    
    // 处理特殊符号表格 (如果表格使用了特殊符号如┌─┐│等)
    const processedContent = content
      .replace(/┌/g, '+')
      .replace(/┐/g, '+')
      .replace(/└/g, '+')
      .replace(/┘/g, '+')
      .replace(/─/g, '-')
      .replace(/│/g, '|')
      .replace(/├/g, '+')
      .replace(/┤/g, '+')
      .replace(/┬/g, '+')
      .replace(/┴/g, '+')
      .replace(/┼/g, '+')
      // 处理可能导致显示问题的其他特殊字符
      .replace(/```mermaid\s*\n/g, '\n```mermaid\n') // 确保mermaid代码块前有换行
      .replace(/\*\*/g, '**') // 确保加粗语法正确渲染
      .replace(/\*([^*]+)\*/g, '*$1*') // 确保斜体语法正确渲染
      .replace(/\_\_/g, '__') // 确保下划线语法正确渲染
      .replace(/\[(.*?)\]\((.*?)\)/g, '[$1]($2)') // 确保链接语法正确渲染
      .replace(/^\s*[-+*]\s+/gm, '- ') // 统一列表标记格式
      .replace(/^\s*(\d+)\.\s+/gm, '$1. '); // 统一有序列表格式
    
    return processedContent;
  };

  const [industry, setIndustry] = useState('');
  const [activeStep, setActiveStep] = useState(0);
  const [selectedReports, setSelectedReports] = useState<number[]>([]);
  const [tabValue, setTabValue] = useState(0);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewContent, setPreviewContent] = useState('');
  const [historyRecords, setHistoryRecords] = useState<HistoryRecord[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [generatedReports, setGeneratedReports] = useState<{[key: number]: string}>({});
  const [alertOpen, setAlertOpen] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');
  const [alertSeverity, setAlertSeverity] = useState<'success' | 'error' | 'info' | 'warning'>('success');
  const theme = useTheme();

  // 添加搜索状态
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredHistoryRecords, setFilteredHistoryRecords] = useState<HistoryRecord[]>([]);
  const [industrySearchResults, setIndustrySearchResults] = useState<any>(null);

  const steps = ['输入行业信息', '选择报告类型', '生成报告'];

  // 初始化API
  useEffect(() => {
    reportApi.init();
  }, []);

  // 加载历史记录
  const fetchHistory = async () => {
    try {
      setIsLoading(true);
      const response = await reportApi.getHistory();
      if (response.status === 'success') {
        setHistoryRecords(response.history);
        // 只在开发环境下输出日志
        if (process.env.NODE_ENV === 'development') {
          console.log('历史记录加载成功:', response.history.length);
        }
      } else {
        console.error('获取历史记录失败:', response.message);
        setAlertMessage('获取历史记录失败，请重试');
        setAlertSeverity('error');
        setAlertOpen(true);
      }
    } catch (error) {
      console.error('获取历史记录错误:', error);
      setAlertMessage('获取历史记录失败，请重试');
      setAlertSeverity('error');
      setAlertOpen(true);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleIndustryChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setIndustry(event.target.value);
  };

  const handleReportSelect = (reportId: number) => {
    setSelectedReports(prev => 
      prev.includes(reportId)
        ? prev.filter(id => id !== reportId)
        : [...prev, reportId]
    );
  };

  const handleNext = () => {
    if (activeStep === steps.length - 2) {
      // 在进入最后一步前开始生成报告
      generateReports();
    }
    setActiveStep(prev => prev + 1);
  };

  const handleBack = () => {
    setActiveStep(prev => prev - 1);
  };

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const handlePreviewClick = (reportId: number) => {
    const template = reportTemplates[reportId];
    // 应用相同的处理函数到预览内容
    setPreviewContent(processMarkdownContent(template.replace(/{行业}/g, industry || '行业')));
    setPreviewOpen(true);
  };

  const handlePreviewClose = () => {
    setPreviewOpen(false);
  };

  const handleAlertClose = () => {
    setAlertOpen(false);
  };

  // 生成报告的API调用
  const generateReports = async () => {
    setIsGenerating(true);
    const generatedContent: {[key: number]: string} = {};

    try {
      // 显示生成开始通知
      setAlertMessage('报告生成中，请稍候...');
      setAlertSeverity('success');
      setAlertOpen(true);
      
      // 只在开发环境下输出日志
      if (process.env.NODE_ENV === 'development') {
        console.log('发送报告生成请求:', { industry, reportIds: selectedReports });
      }
      
      const response = await reportApi.generateReports({
        industry,
        reportIds: selectedReports,
      });

      // 只在开发环境下输出日志
      if (process.env.NODE_ENV === 'development') {
        console.log('报告生成响应:', response);
      }

      if (response.status === 'success') {
        // 检查报告内容是否有效
        let hasEmptyReports = false;
        
        if (response.contents) {
          // 检查每个报告是否有内容
          selectedReports.forEach(reportId => {
            if (!response.contents[reportId] || response.contents[reportId].trim() === '') {
              console.warn(`报告ID ${reportId} 内容为空`);
              hasEmptyReports = true;
            }
          });
        } else {
          console.error('返回的报告内容无效:', response);
          hasEmptyReports = true;
        }
        
        setGeneratedReports(response.contents || {});
        
        // 添加到历史记录 (API自动保存了记录，这里只更新本地状态)
        const newRecord: ReportHistory = {
          id: Date.now().toString(),
          industry,
          reports: selectedReports,
          date: new Date().toISOString().split('T')[0],
          status: 'completed',
          content: response.contents,
        };

        setHistoryRecords(prev => [newRecord, ...prev]);
        
        // 根据是否有空报告设置不同的提示
        if (hasEmptyReports) {
          setAlertMessage('部分报告生成失败，请检查内容或重试');
          setAlertSeverity('error');
        } else {
          setAlertMessage('报告生成成功!');
          setAlertSeverity('success');
        }
        setAlertOpen(true);
      } else {
        throw new Error(response.message || '报告生成失败');
      }
    } catch (error) {
      console.error('Error generating reports:', error);
      setAlertMessage('报告生成失败，请重试。');
      setAlertSeverity('error');
      setAlertOpen(true);
    } finally {
      setIsGenerating(false);
    }
  };

  // 查看历史报告
  const handleViewHistoryReport = async (recordId: string) => {
    try {
      setIsLoading(true);
      console.log('查看历史报告ID:', recordId);
      const response = await reportApi.getHistoryById(recordId);
      console.log('获取历史记录响应:', response);
      
      if (response.status === 'success' && response.record) {
        const { record } = response;
        setIndustry(record.industry);
        setSelectedReports(record.reports);
        
        // 确保content存在且有数据
        if (record.content && Object.keys(record.content).length > 0) {
          setGeneratedReports(record.content);
        } else {
          console.error('历史记录中没有内容数据');
          setGeneratedReports({});
        }
        
        // 强制设置到第三步并显示生成结果标签页
        setActiveStep(2);
        setTabValue(1);
        
        // 添加通知
        setAlertMessage('已加载历史报告数据');
        setAlertSeverity('success');
        setAlertOpen(true);
      } else {
        throw new Error(response.message || '无法加载历史报告数据');
      }
    } catch (error) {
      console.error('加载历史报告错误:', error);
      setAlertMessage('无法加载历史报告，请重试。');
      setAlertSeverity('error');
      setAlertOpen(true);
    } finally {
      setIsLoading(false);
    }
  };

  // 处理搜索
  const handleSearch = (event: React.ChangeEvent<HTMLInputElement>) => {
    const query = event.target.value.toLowerCase();
    setSearchQuery(query);
    
    if (!query) {
      setFilteredHistoryRecords(historyRecords);
      return;
    }
    
    const filtered = historyRecords.filter(record => 
      record.industry.toLowerCase().includes(query) || 
      record.reports.some(id => {
        const report = reportTypes.find(r => r.id === id);
        return report?.title.toLowerCase().includes(query);
      })
    );
    
    setFilteredHistoryRecords(filtered);
  };

  // 进行行业搜索
  const searchIndustryData = async () => {
    try {
      if (!industry) {
        setAlertMessage('请先输入行业名称');
        setAlertSeverity('warning');
        setAlertOpen(true);
        return;
      }

      setIsLoading(true);
      setAlertMessage(`正在搜索${industry}相关数据...`);
      setAlertSeverity('info');
      setAlertOpen(true);

      // 调用搜索API
      const response = await reportApi.searchIndustryData(industry);
      
      if (response.status === 'success' && response.data) {
        setIndustrySearchResults(response.data);
        setAlertMessage('行业数据搜索完成');
        setAlertSeverity('success');
        setAlertOpen(true);
      } else {
        throw new Error('搜索行业数据失败');
      }
    } catch (error) {
      console.error('搜索行业数据错误:', error);
      setAlertMessage('搜索行业数据失败，请重试');
      setAlertSeverity('error');
      setAlertOpen(true);
    } finally {
      setIsLoading(false);
    }
  };

  // 清空搜索结果
  const clearSearchResults = () => {
    setIndustrySearchResults(null);
  };

  // 初始化过滤后的历史记录
  useEffect(() => {
    setFilteredHistoryRecords(historyRecords);
  }, [historyRecords]);

  // 引入useRef用于跟踪渲染状态
  const mermaidRendered = useRef<{[key: string]: boolean}>({});
  
  // 监听选项卡切换，重置渲染状态
  useEffect(() => {
    // 当选项卡切换时，重置mermaid渲染状态
    mermaidRendered.current = {};
    
    if (process.env.NODE_ENV === 'development') {
      console.log('选项卡切换，重置mermaid渲染状态');
    }
  }, [tabValue]);

  // 修改mermaid渲染effect
  useEffect(() => {
    const checkAndRender = () => {
      const unrenderedElements = document.querySelectorAll('.mermaid:not([data-processed="true"])');
      if (unrenderedElements.length > 0) {
        forceRender();
        renderCount.current++;
        if (process.env.NODE_ENV === 'development') {
          console.log(`检测到${unrenderedElements.length}个未渲染图表，触发渲染`);
        }
      }
    };

    const renderInterval = setInterval(checkAndRender, 1000); // 每秒检查一次
    return () => clearInterval(renderInterval);
  }, [forceRender]);

  // 增强mermaid渲染逻辑
  useEffect(() => {
    const renderMermaid = async () => {
      try {
        const elements = document.querySelectorAll('.mermaid:not([data-processed="true"])');
        if (elements.length === 0) return;

        elements.forEach(element => {
          element.innerHTML = element.getAttribute('data-content') || '';
        });
        
        await mermaid.run({
          querySelector: '.mermaid:not([data-processed="true"])',
          suppressErrors: true
        });

        // 标记已渲染的图表
        elements.forEach(element => {
          element.setAttribute('data-processed', 'true');
        });
      } catch (error) {
        console.error('Mermaid渲染失败:', error);
      }
    };

    const mermaidInterval = setInterval(renderMermaid, 1000); // 每秒检查一次
    return () => clearInterval(mermaidInterval);
  }, [generatedReports, tabValue]);

  // 修改 renderMarkdown 函数以支持 mermaid 图表的渲染
  const renderMarkdown = (content: string, reportId?: number) => {
    // 生成唯一的渲染key，根据内容的哈希值和reportId，防止不必要的重复渲染
    const contentKey = reportId ? `${reportId}-${content?.length || 0}` : (content?.length || 0).toString();
    
    return (
      <ReactMarkdown 
        key={`markdown-${contentKey}`}
        remarkPlugins={[remarkGfm]}
        skipHtml={false}
        components={{
          code({ className, children, ...props }) {
            const match = /language-(\w+)/.exec(className || '');
            const value = String(children).replace(/\n$/, '');
            
            if (match && match[1] === 'mermaid') {
              const mermaidKey = `mermaid-${contentKey}-${value.length}`;
              return (
                <div 
                  key={mermaidKey}
                  className="mermaid" 
                  data-content={value}
                  style={{ 
                    margin: '20px 0', 
                    textAlign: 'center',
                    backgroundColor: theme.palette.background.default,
                    padding: '16px',
                    borderRadius: '8px'
                  }}
                >
                  {value}
                </div>
              );
            }
            
            return !match ? (
              <code 
                className={className} 
                style={{
                  backgroundColor: theme.palette.grey[100], 
                  padding: '0.2rem 0.4rem',
                  borderRadius: '3px',
                  fontFamily: 'monospace',
                }}
                {...props}
              >
                {children}
              </code>
            ) : (
              <pre style={{
                backgroundColor: theme.palette.grey[100],
                padding: '1rem',
                borderRadius: '4px',
                overflowX: 'auto',
                marginBottom: '1rem'
              }}>
                <code {...props}>{children}</code>
              </pre>
            );
          }
        }}
      >
        {processMarkdownContent(content || '')}
      </ReactMarkdown>
    );
  };

  // 渲染步骤内容
  const renderStepContent = (step: number) => {
    switch (step) {
      case 0:
        return (
          <Box sx={{ mt: 4 }}>
            <TextField
              fullWidth
              label="请输入行业/企业名称"
              variant="outlined"
              value={industry}
              onChange={handleIndustryChange}
              placeholder="示例：智慧医疗"
            />
            
            <Box sx={{ mt: 2, display: 'flex', gap: 2 }}>
              <Button
                variant="outlined"
                color="primary"
                onClick={searchIndustryData}
                disabled={!industry || isLoading}
                startIcon={isLoading ? <CircularProgress size={20} /> : <SearchIcon />}
              >
                {isLoading ? '搜索中...' : '搜索行业数据'}
              </Button>
              {industrySearchResults && (
                <Button
                  variant="outlined"
                  color="secondary"
                  onClick={clearSearchResults}
                >
                  清除搜索结果
                </Button>
              )}
            </Box>
            
            {industrySearchResults && (
              <Paper sx={{ mt: 3, p: 2 }}>
                <Typography variant="h6" gutterBottom>
                  {industry} 行业搜索结果
                </Typography>
                
                {industrySearchResults.organic && industrySearchResults.organic.length > 0 ? (
                  <>
                    <Typography variant="subtitle1" sx={{ mt: 2 }}>
                      市场数据 ({industrySearchResults.organic.length}条)
                    </Typography>
                    <List>
                      {industrySearchResults.organic.slice(0, 5).map((item: any, index: number) => (
                        <ListItem key={index} divider={index < industrySearchResults.organic.length - 1}>
                          <ListItemText
                            primary={item.title}
                            secondary={item.snippet}
                          />
                        </ListItem>
                      ))}
                    </List>
                  </>
                ) : (
                  <Typography color="text.secondary">
                    没有找到相关市场数据
                  </Typography>
                )}
                
                {/* 添加特定行业数据网站的展示 */}
                {industrySearchResults.industrySpecificData && industrySearchResults.industrySpecificData.length > 0 && (
                  <>
                    <Typography variant="subtitle1" sx={{ mt: 3, mb: 1, fontWeight: 'bold', color: 'primary.main' }}>
                      专业数据来源
                    </Typography>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                      {industrySearchResults.industrySpecificData.map((source: any, sourceIndex: number) => (
                        <Paper key={sourceIndex} sx={{ p: 2, bgcolor: 'background.paper', borderRadius: 1, border: '1px solid', borderColor: 'divider' }}>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                            <Typography variant="subtitle1" fontWeight="medium">
                              {source.source} 
                              <Chip 
                                size="small" 
                                label={source.type === 'official' ? '官方数据' : 
                                       source.type === 'research' ? '研究报告' : 
                                       source.type === 'medical' ? '医疗专业' : 
                                       source.type === 'finance' ? '金融数据' : 
                                       source.type === 'tech' ? '科技资讯' : 
                                       source.type === 'medical-tech' ? '医疗科技' : 
                                       source.type === 'ai-agent' ? '智能体专业' :
                                       source.type === 'robotics' ? '机器人专业' :
                                       source.type === 'semiconductor' ? '半导体专业' :
                                       source.type === 'wechat' ? '微信公众号' :
                                       source.type === 'ai-search' ? 'AI智能搜索' :
                                       '行业数据'}
                                color={source.type === 'official' ? 'primary' : 'default'}
                                sx={{ ml: 1, fontSize: '0.7rem' }}
                              />
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {source.results.length}条相关结果
                            </Typography>
                          </Box>
                          
                          <List dense sx={{ bgcolor: 'background.default', borderRadius: 1 }}>
                            {source.results.map((item: any, itemIndex: number) => (
                              <ListItem key={itemIndex} divider={itemIndex < source.results.length - 1}>
                                <ListItemText
                                  primary={
                                    <Link href={item.link} target="_blank" rel="noopener noreferrer" 
                                          sx={{ color: 'text.primary', textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}>
                                      {item.title}
                                    </Link>
                                  }
                                  secondary={
                                    <>
                                      <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.85rem' }}>
                                        {item.summary?.length > 120 ? item.summary.substring(0, 120) + '...' : item.summary}
                                      </Typography>
                                      {item.date && (
                                        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
                                          {item.date}
                                        </Typography>
                                      )}
                                    </>
                                  }
                                />
                              </ListItem>
                            ))}
                          </List>
                        </Paper>
                      ))}
                    </Box>
                  </>
                )}
                
                {industrySearchResults.relatedQuestions && industrySearchResults.relatedQuestions.length > 0 && (
                  <>
                    <Typography variant="subtitle1" sx={{ mt: 2 }}>
                      热门问题
                    </Typography>
                    <List>
                      {industrySearchResults.relatedQuestions.slice(0, 3).map((item: any, index: number) => (
                        <ListItem key={index} divider={index < industrySearchResults.relatedQuestions.length - 1}>
                          <ListItemText
                            primary={item.question}
                            secondary={item.answer || ''}
                          />
                        </ListItem>
                      ))}
                    </List>
                  </>
                )}
              </Paper>
            )}
          </Box>
        );
      case 1:
        return (
          <Grid container spacing={2} sx={{ mt: 2 }}>
            {reportTypes.map((report) => (
              <Grid item xs={12} md={6} key={report.id}>
                <StyledCard
                  onClick={() => handleReportSelect(report.id)}
                  sx={{
                    cursor: 'pointer',
                    bgcolor: selectedReports.includes(report.id) ? 'action.selected' : 'background.paper',
                  }}
                >
                  <CardContent>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                      <Typography variant="h6">
                        {report.title}
                      </Typography>
                      <IconButton 
                        size="small" 
                        onClick={(e) => {
                          e.stopPropagation();
                          handlePreviewClick(report.id);
                        }}
                      >
                        <PreviewIcon />
                      </IconButton>
                    </Box>
                    {/* <Typography variant="body2" color="text.secondary">
                      {report.description}
                    </Typography> */}
                  </CardContent>
                </StyledCard>
              </Grid>
            ))}
          </Grid>
        );
      case 2:
        return (
          <Box sx={{ mt: 4 }}>
            <Tabs value={tabValue} onChange={handleTabChange} centered>
              <Tab label="生成进度" />
              <Tab label="生成结果" />
            </Tabs>
            
            {tabValue === 0 && (
              <Paper sx={{ p: 3, mt: 2 }}>
                <Typography variant="h6" gutterBottom>
                  报告生成进度
                </Typography>
                <Box sx={{ mt: 2 }}>
                  {selectedReports.map((reportId) => {
                    const report = reportTypes.find(r => r.id === reportId);
                    return (
                      <Box key={reportId} sx={{ mb: 2 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                          <Chip
                            label={report?.title}
                            color="primary"
                            sx={{ mr: 1 }}
                          />
                          {isGenerating ? (
                            <Typography variant="body2" color="text.secondary">
                              生成中...
                            </Typography>
                          ) : (
                            <Typography variant="body2" color="success.main">
                              已完成
                            </Typography>
                          )}
                        </Box>
                        <LinearProgress 
                          variant={isGenerating ? "indeterminate" : "determinate"} 
                          value={isGenerating ? undefined : 100} 
                        />
                      </Box>
                    );
                  })}
                </Box>
              </Paper>
            )}
            
            {tabValue === 1 && (
              <Paper sx={{ p: 3, mt: 2 }}>
                <Typography variant="h6" gutterBottom>
                  生成结果
                </Typography>
                {isGenerating || isLoading ? (
                  <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
                    <CircularProgress />
                    <Typography variant="body1" sx={{ ml: 2 }}>
                      {isGenerating ? '正在生成报告，请稍候...' : '正在加载历史报告，请稍候...'}
                    </Typography>
                  </Box>
                ) : (
                  <Box sx={{ mt: 2 }}>
                    {/* 添加全部重新生成按钮 */}
                    {selectedReports.length > 0 && (
                      <Box sx={{ mb: 3, display: 'flex', justifyContent: 'flex-end' }}>
                        <Button 
                          variant="contained" 
                          color="warning"
                          onClick={() => {
                            if (window.confirm('确定要重新生成所有报告吗？这将覆盖之前的内容。')) {
                              generateReports();
                            }
                          }}
                          disabled={isGenerating}
                        >
                          重新生成全部报告
                        </Button>
                      </Box>
                    )}
                    
                    {selectedReports.length > 0 ? (
                      selectedReports.map((reportId) => {
                        const report = reportTypes.find(r => r.id === reportId);
                        const reportContent = generatedReports[reportId];
                        
                        // 只在开发环境下输出日志，避免重复日志
                        if (process.env.NODE_ENV === 'development') {
                          // 添加唯一标识，避免日志混淆
                          console.log(`Rendering report ${reportId} - ${report?.title} (length: ${reportContent?.length || 0})`);
                          
                        }
                        
                        return (
                          <Accordion 
                            key={reportId} 
                            defaultExpanded
                            TransitionProps={{ 
                              timeout: 500,
                              onEntered: () => {
                                // 当Accordion完全展开后，重新触发渲染
                                if (mermaidRendered.current) {
                                  mermaidRendered.current = {};
                                }
                                
                                if (reportContent) {
                                  setTimeout(() => {
                                    try {
                                      const accordionMermaidElements = document.querySelectorAll(
                                        `#panel${reportId}-content .mermaid:not([data-rendered="true"])`
                                      );
                                      
                                      if (accordionMermaidElements.length > 0) {
                                        if (process.env.NODE_ENV === 'development') {
                                          console.log(`Accordion展开后发现${accordionMermaidElements.length}个需要渲染的mermaid图表`);
                                        }
                                        
                                        accordionMermaidElements.forEach(element => {
                                          element.setAttribute('data-rendered', 'true');
                                          element.innerHTML = element.getAttribute('data-content') || '';
                                        });
                                        
                                        mermaid.run({
                                          querySelector: `#panel${reportId}-content .mermaid[data-rendered="true"]`
                                        });
                                      }
                                    } catch (error) {
                                      console.error('Accordion展开后mermaid渲染失败:', error);
                                    }
                                  }, 100);
                                }
                              }
                            }}
                          >
                            <AccordionSummary
                              expandIcon={<ExpandMoreIcon />}
                              aria-controls={`panel${reportId}-content`}
                              id={`panel${reportId}-header`}
                            >
                              <Typography 
                                sx={{ fontWeight: 'medium' }}
                                component="div"
                              >
                                {report?.title} 
                                {!reportContent && <Chip size="small" color="error" label="无内容" sx={{ ml: 1 }} />}
                              </Typography>
                            </AccordionSummary>
                            <AccordionDetails id={`panel${reportId}-content`}>
                              <MarkdownContainer 
                                sx={{
                                  bgcolor: 'background.paper',
                                  p: 2,
                                  borderRadius: 1,
                                  overflowX: 'auto',
                                  border: '1px solid',
                                  borderColor: 'divider',
                                }}
                              >
                                {reportContent ? (
                                  renderMarkdown(reportContent, reportId)
                                ) : (
                                  <Box>
                                    <Typography color="text.secondary">
                                      该报告内容为空或加载失败。请尝试重新生成报告或联系管理员。
                                    </Typography>
                                    <Button 
                                      variant="outlined" 
                                      color="warning" 
                                      sx={{ mt: 2 }}
                                      onClick={async () => {
                                        try {
                                          setIsGenerating(true);
                                          // 只为这一个报告请求生成
                                          setAlertMessage(`正在重新生成"${report?.title}"，请稍候...`);
                                          setAlertSeverity('info');
                                          setAlertOpen(true);
                                          
                                          const response = await reportApi.generateReports({
                                            industry,
                                            reportIds: [reportId],
                                          });
                                          
                                          if (response.status === 'success' && response.contents && response.contents[reportId]) {
                                            // 更新生成的报告内容
                                            setGeneratedReports(prev => ({
                                              ...prev,
                                              [reportId]: response.contents[reportId]
                                            }));
                                            
                                            setAlertMessage('报告重新生成成功!');
                                            setAlertSeverity('success');
                                          } else {
                                            throw new Error('报告重新生成失败');
                                          }
                                        } catch (error) {
                                          console.error('重新生成报告错误:', error);
                                          setAlertMessage('报告重新生成失败，请重试');
                                          setAlertSeverity('error');
                                        } finally {
                                          setIsGenerating(false);
                                          setAlertOpen(true);
                                        }
                                      }}
                                    >
                                      重新生成此报告
                                    </Button>
                                  </Box>
                                )}
                              </MarkdownContainer>
                              
                              {reportContent && (
                                <Box sx={{ mt: 2, display: 'flex', gap: 1 }}>
                                  <Button 
                                    variant="outlined" 
                                    startIcon={<DownloadIcon />}
                                    onClick={() => {
                                      const element = document.createElement('a');
                                      const file = new Blob([reportContent || ''], {type: 'text/plain'});
                                      element.href = URL.createObjectURL(file);
                                      element.download = `${industry}-${report?.title}.md`;
                                      document.body.appendChild(element);
                                      element.click();
                                      document.body.removeChild(element);
                                    }}
                                    disabled={!reportContent}
                                  >
                                    下载报告
                                  </Button>
                                </Box>
                              )}
                            </AccordionDetails>
                          </Accordion>
                        );
                      })
                    ) : (
                      <Typography color="text.secondary" align="center">
                        没有选择要生成的报告类型。
                      </Typography>
                    )}
                  </Box>
                )}
              </Paper>
            )}
          </Box>
        );
      default:
        return null;
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <Navigation />
      
      <Box sx={{ pt: 12, pb: 6 }}>
        <Container maxWidth="lg">
          <Fade in timeout={800}>
            <Box sx={{ mb: 6, textAlign: 'center' }}>
              <Typography 
                variant="h4" 
                gutterBottom
                sx={{ fontWeight: 600, color: theme.palette.text.primary }}
              >
                行业报告生成系统
              </Typography>
              <Typography 
                variant="subtitle1"
                color="text.secondary"
                sx={{ maxWidth: 700, mx: 'auto', mt: 2, fontWeight: 300 }}
              >
                基于行业认知引擎的专业报告自动生成平台
              </Typography>
            </Box>
          </Fade>
          
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
            <Button
              variant="outlined"
              startIcon={<HistoryIcon />}
              onClick={() => setTabValue(activeStep === 2 ? 1 : 0)}
            >
              历史记录
            </Button>
          </Box>
          
          <Box sx={{ mt: 4 }}>
            <Stepper activeStep={activeStep}>
              {steps.map((label) => (
                <Step key={label}>
                  <StepLabel>{label}</StepLabel>
                </Step>
              ))}
            </Stepper>
          </Box>

          {renderStepContent(activeStep)}

          <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 4 }}>
            {activeStep > 0 && (
              <Button onClick={handleBack} sx={{ mr: 1 }}>
                上一步
              </Button>
            )}
            <Button
              variant="contained"
              onClick={handleNext}
              disabled={
                (activeStep === 0 && !industry) ||
                (activeStep === 1 && selectedReports.length === 0) ||
                (activeStep === steps.length - 1)
              }
            >
              {activeStep === steps.length - 1 ? '完成' : '下一步'}
            </Button>
          </Box>
          
          {/* 历史记录表格 */}
          {tabValue === 0 && activeStep !== 2 && (
            <Box sx={{ mt: 6 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h5">
                  历史记录
                </Typography>
                <Box sx={{ display: 'flex', gap: 2 }}>
                  <TextField
                    size="small"
                    placeholder="搜索历史记录..."
                    value={searchQuery}
                    onChange={handleSearch}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <SearchIcon fontSize="small" />
                        </InputAdornment>
                      ),
                    }}
                  />
                  <Button 
                    variant="outlined" 
                    size="small"
                    onClick={fetchHistory}
                    disabled={isLoading}
                    startIcon={isLoading ? <CircularProgress size={20} /> : <HistoryIcon />}
                  >
                    {isLoading ? '加载中...' : '刷新历史记录'}
                  </Button>
                </Box>
              </Box>
              <TableContainer component={Paper}>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>行业/企业名称</TableCell>
                      <TableCell>报告类型</TableCell>
                      <TableCell>生成日期</TableCell>
                      <TableCell>状态</TableCell>
                      <TableCell>操作</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredHistoryRecords.map((record) => (
                      <TableRow key={record.id}>
                        <TableCell>{record.industry}</TableCell>
                        <TableCell>
                          {record.reports.map(id => (
                            <Chip 
                              key={id}
                              label={reportTypes.find(r => r.id === id)?.title.split('（')[0]}
                              size="small"
                              sx={{ mr: 0.5, mb: 0.5 }}
                            />
                          ))}
                        </TableCell>
                        <TableCell>{record.date}</TableCell>
                        <TableCell>
                          <Chip
                            label={record.status === 'completed' ? '已完成' : record.status === 'processing' ? '处理中' : '失败'}
                            color={record.status === 'completed' ? 'success' : record.status === 'processing' ? 'info' : 'error'}
                            size="small"
                          />
                        </TableCell>
                        <TableCell>
                          <Button 
                            size="small" 
                            startIcon={<PreviewIcon />}
                            onClick={() => handleViewHistoryReport(record.id)}
                          >
                            查看
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>
          )}
        </Container>
      </Box>
      
      {/* 通知提示 */}
      <Snackbar open={alertOpen} autoHideDuration={6000} onClose={handleAlertClose}>
        <Alert onClose={handleAlertClose} severity={alertSeverity} sx={{ width: '100%' }}>
          {alertMessage}
        </Alert>
      </Snackbar>

      {/* 一键返回首页按钮 */}
      {activeStep > 0 && (
        <Box 
          sx={{ 
            position: 'fixed',
            bottom: 20,
            right: 20,
            zIndex: 999,
            display: 'flex',
            flexDirection: 'column',
            gap: 1
          }}
        >
          <Button
            variant="contained"
            color="primary"
            onClick={() => {
              setActiveStep(0);
              setTabValue(0);
              setSelectedReports([]);
              setGeneratedReports({});
            }}
          >
            返回首页
          </Button>
          
          {activeStep === 2 && (
            <Button
              variant="contained"
              color="secondary"
              onClick={() => {
                setActiveStep(0);
                // 保留当前行业设置，但清空其他内容
                setSelectedReports([]);
                setGeneratedReports({});
                setTabValue(0);
              }}
            >
              生成新报告
            </Button>
          )}
        </Box>
      )}

      {/* 修改预览对话框内容，使用renderMarkdown而不是直接显示 */}
      <Dialog 
        open={previewOpen} 
        onClose={handlePreviewClose}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          报告模板预览
          <IconButton
            aria-label="close"
            onClick={handlePreviewClose}
            sx={{
              position: 'absolute',
              right: 8,
              top: 8,
            }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers>
          <MarkdownContainer>
            {renderMarkdown(previewContent)}
          </MarkdownContainer>
        </DialogContent>
        <DialogActions>
          <Button onClick={handlePreviewClose}>关闭</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ReportGenerator; 