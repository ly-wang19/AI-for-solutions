import React, { useState, useEffect } from 'react';
import {
  Box,
  TextField,
  Button,
  CircularProgress,
  styled,
  Typography,
  Paper,
  Grid,
  Card,
  CardContent,
  Chip,
  Tabs,
  Tab,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Container,
  Stepper,
  Step,
  StepLabel,
  LinearProgress,
  IconButton,
  Tooltip,
  useMediaQuery,
  useTheme,
  Divider,
  Link,
  Accordion,
  AccordionSummary,
  AccordionDetails
} from '@mui/material';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

import SearchIcon from '@mui/icons-material/Search';
import InfoIcon from '@mui/icons-material/Info';
import BusinessIcon from '@mui/icons-material/Business';
import PeopleIcon from '@mui/icons-material/People';
import CategoryIcon from '@mui/icons-material/Category';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import BugReportIcon from '@mui/icons-material/BugReport';
import LightbulbIcon from '@mui/icons-material/Lightbulb';
import AssessmentIcon from '@mui/icons-material/Assessment';
import GetAppIcon from '@mui/icons-material/GetApp';
import DescriptionIcon from '@mui/icons-material/Description';
import LinkIcon from '@mui/icons-material/Link';
import HandshakeIcon from '@mui/icons-material/Handshake';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import GavelIcon from '@mui/icons-material/Gavel';
import ComputerIcon from '@mui/icons-material/Computer';
import PsychologyIcon from '@mui/icons-material/Psychology';
import BrandingWatermarkIcon from '@mui/icons-material/BrandingWatermark';
import NatureIcon from '@mui/icons-material/Nature';
import TelegramIcon from '@mui/icons-material/Telegram';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import LanguageIcon from '@mui/icons-material/Language';
import DownloadIcon from '@mui/icons-material/Download';
import CodeIcon from '@mui/icons-material/Code';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';

import Navigation from './Navigation';
import companyAnalysisAPI from '../services/CompanyAnalysisAPI';

const StyledTextField = styled(TextField)(({ theme }) => ({
  '& .MuiOutlinedInput-root': {
    borderRadius: '24px',
    '& fieldset': {
      borderColor: '#dfe1e5',
    },
    '&:hover fieldset': {
      borderColor: '#dfe1e5',
    },
    '&.Mui-focused fieldset': {
      borderColor: theme.palette.primary.main,
    },
  },
}));

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

const TabPanel = (props: TabPanelProps) => {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`company-tabpanel-${index}`}
      aria-labelledby={`company-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ p: 3 }}>
          {children}
        </Box>
      )}
    </div>
  );
};

// 分析进度步骤
const steps = [
  '搜索公司信息',
  '获取基础数据',
  '生成360°分析',
  '制定解决方案'
];

interface Enterprise360 {
  basicInfo: {
    company_name: string;
    legal_entity_type?: string;
    listed_status?: any;
    established_date?: string;
    major_shareholders?: string[];
    equity_structure?: string;
    headquarters_and_branches?: string;
    business_scope?: any;
    development_milestones?: any[];
    concept_stocks?: string[];
    company_concepts?: string[];
  };
  rawContent?: string; // 原始内容，用于存储非结构化的API响应
  internationalization?: {
    overseas_presence?: any[];
    localization_strategies?: any[];
    international_compliance?: any[];
    cross_cultural_management?: any;
    fx_risk_management?: string;
    overseas_revenue_share?: number;
  };
  industryInfluence?: {
    standards_participation?: any[];
    awards_and_rankings?: any[];
    thought_leadership_publications?: any[];
    industry_association_role?: string;
    policy_advocacy?: any[];
  };
  strategyAndCulture?: {
    vision_and_mission?: string;
    core_values?: string[];
    corporate_culture_elements?: string[];
    strategic_roadmap?: any;
    historical_strategy_changes?: any[];
    swot_strengths?: string[];
    swot_weaknesses?: string[];
    swot_opportunities?: string[];
    swot_threats?: string[];
    strategic_goals_3_5_years?: any[];
  };
  governance?: {
    board_members?: any[];
    board_committees?: string[];
    independent_directors?: any;
    governance_rating?: string;
    executive_team?: any[];
    org_chart?: any;
    decision_process?: string;
    internal_controls?: string;
  };
  financials?: {
    revenue?: number;
    net_profit?: number;
    operating_cash_flow?: number;
    debt_ratio?: number;
    roe?: number;
    liquidity_ratios?: any;
    financial_trends?: any[];
    financial_forecast?: any;
    capital_operations?: string[];
    financial_risks?: string[];
  };
  marketAndCompetition?: {
    industry_size_and_growth?: any;
    market_share?: number;
    market_segmentation?: any;
    market_trends?: string[];
    customer_acquisition_cost?: number;
    cltv?: number;
    customer_distribution?: any;
    customer_satisfaction?: any;
    customer_retention_rate?: number;
    competitors_comparison?: any[];
  };
  strategicCooperation?: {
    key_partners?: any[];
    m_and_a_projects?: any[];
    integration_effect?: any;
    synergy_quantification?: number;
  };
  businessModel?: {
    value_propositions?: string[];
    customer_segments?: any[];
    channels?: string[];
    customer_relationships?: string[];
    revenue_streams?: any[];
    cost_structure?: any[];
    key_resources?: string[];
    key_activities?: string[];
    key_partnerships?: any[];
    profitability_model?: string;
  };
  productsServices?: {
    core_products_and_services?: any[];
    product_lifecycle?: any;
    channels_and_customers?: any[];
    rd_investment?: any;
    product_feedback?: any;
  };
  operationsAndSupplyChain?: {
    production_process?: any;
    supply_chain_network?: any;
    supplier_concentration?: number;
    capacity_utilization?: number;
    quality_and_cost_control?: any;
  };
  businessOperations?: {
    operation_model?: string;
    business_processes?: string[];
    operational_efficiency?: any;
    key_performance_indicators?: string[];
    business_automation_level?: string;
  };
  managementChallenges?: {
    key_challenges?: string[];
    mitigation_strategies?: any[];
    management_focus_areas?: string[];
    implementation_difficulties?: string[];
    resource_constraints?: any;
  };
  technologyAndInnovation?: {
    r_and_d_ratio?: number;
    patents_and_results?: any[];
    innovation_partners?: any[];
    technology_roadmap?: any;
    competitive_barriers?: string[];
  };
  ip?: {
    patents?: any[];
    trademarks?: any[];
    copyrights?: any[];
    trade_secrets?: any;
  };
  digitalization?: {
    core_it_systems?: any[];
    data_analysis?: any;
    digital_transformation_plan?: any;
    digital_maturity?: string;
    emerging_tech_adoption?: string[];
  };
  aiApplications?: {
    ai_application_areas?: string[];
    ai_implementation_status?: any[];
    ai_impact_on_performance?: any;
    ai_challenges_and_solutions?: any[];
    ai_future_plans?: string[];
  };
  brandAndMarketing?: {
    brand_positioning?: any[];
    brand_strategy?: any;
    brand_equity?: any;
    loyalty_programs?: any[];
    digital_marketing?: any;
    crisis_management?: any[];
  };
  humanResources?: {
    employee_count_and_structure?: any;
    training_and_promotion?: any;
    employee_satisfaction?: number;
    turnover_rate?: number;
    succession_planning?: any[];
  };
  esgAndSustainability?: {
    environmental_indicators?: any;
    social_responsibility?: any[];
    governance_transparency?: any;
    esg_rating?: string;
  };
  riskManagement?: {
    risk_list?: any[];
    risk_matrix?: any;
    risk_monitoring?: string[];
    historical_risk_events?: any[];
    contingency_plan?: any[];
  };
  complianceAndLegal?: {
    regulatory_compliance?: any[];
    litigation_and_penalties?: any[];
    data_security?: any;
    compliance_training?: number;
  };
  futureOutlook?: {
    industry_trends?: any[];
    next_strategic_focus?: any;
    key_success_factors?: string[];
    scenario_analysis?: any[];
  };
  solutions?: string[];
  sources?: {
    data_sources: string[];
    citations: string[];
  };
}

// 添加API示例组件
const ApiExampleCard = ({ companyName }: { companyName: string }) => {
  const theme = useTheme();
  
  const curlExample = `curl --request POST \\
  --url https://api.perplexity.ai/chat/completions \\
  --header 'Authorization: Bearer pplx-xxxxxxxxxxxxxxxx' \\
  --header 'Content-Type: application/json' \\
  --data '{
  "model": "sonar-pro",
  "messages": [
    {"role": "user", "content": "提供${companyName || '公司名称'}的以下信息: 法律实体类型、上市状态、成立时间、主要股东及持股比例"}
  ],
  "max_tokens": 2000
}'`;

  const jsExample = `import axios from 'axios';

const API_KEY = 'pplx-xxxxxxxxxxxxxxxx'; // 替换为您的API密钥

async function callPerplexityAPI() {
  try {
    const response = await axios.post(
      'https://api.perplexity.ai/chat/completions',
      {
        model: 'sonar-pro',
        messages: [
          {
            role: 'user',
            content: '提供${companyName || '公司名称'}的以下信息: 法律实体类型、上市状态、成立时间、主要股东及持股比例'
          }
        ],
        max_tokens: 2000
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': \`Bearer \${API_KEY}\`
        }
      }
    );
    
    console.log(response.data);
    return response.data;
  } catch (error) {
    console.error('API调用失败:', error);
    throw error;
  }
}`;

  return (
    <Card sx={{ 
      mt: 3, 
      boxShadow: '0 2px 10px rgba(0,0,0,0.08)',
      borderLeft: `4px solid ${theme.palette.primary.main}`
    }}>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <CodeIcon sx={{ color: theme.palette.primary.main, mr: 1 }} />
          <Typography variant="h6">API调用示例</Typography>
        </Box>
        
        <Typography variant="body2" paragraph sx={{ color: 'text.secondary' }}>
          以下是正确调用Perplexity API的示例代码，确保将API密钥替换为您的实际密钥。
        </Typography>
        
        <Accordion>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Typography>cURL示例</Typography>
          </AccordionSummary>
          <AccordionDetails>
            <Paper 
              sx={{ 
                p: 2, 
                bgcolor: 'rgba(0,0,0,0.04)', 
                borderRadius: 1,
                overflow: 'auto',
                maxHeight: '300px'
              }}
            >
              <pre style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{curlExample}</pre>
            </Paper>
          </AccordionDetails>
        </Accordion>
        
        <Accordion sx={{ mt: 2 }}>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Typography>JavaScript示例</Typography>
          </AccordionSummary>
          <AccordionDetails>
            <Paper 
              sx={{ 
                p: 2, 
                bgcolor: 'rgba(0,0,0,0.04)', 
                borderRadius: 1,
                overflow: 'auto',
                maxHeight: '300px'
              }}
            >
              <pre style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{jsExample}</pre>
            </Paper>
          </AccordionDetails>
        </Accordion>
        
        <Box sx={{ mt: 2 }}>
          <Typography variant="subtitle2" color="primary" gutterBottom>
            重要提示：
          </Typography>
          <Typography variant="body2">
            • API密钥应以 "pplx-" 开头<br />
            • 确保您的账户有足够的额度<br />
            • API密钥应妥善保存，不要提交到公共代码库<br />
            • 在<Link href="https://www.perplexity.ai/settings/api" target="_blank" rel="noopener">Perplexity AI官网</Link>可以创建和管理API密钥
          </Typography>
        </Box>
      </CardContent>
    </Card>
  );
};

const Company360: React.FC = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  
  // 状态管理
  const [companyName, setCompanyName] = useState<string>('');
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [activeStep, setActiveStep] = useState<number>(0);
  const [enterprise360, setEnterprise360] = useState<Enterprise360 | null>(null);
  const [solution, setSolution] = useState<string>('');
  const [logs, setLogs] = useState<string[]>([]);
  const [tabValue, setTabValue] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(false);
  const [reportContent, setReportContent] = useState<string>('');
  const [showReport, setShowReport] = useState<boolean>(false);

  // 处理日志添加
  const addLog = (message: string) => {
    setLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${message}`]);
  };

  // 分析公司信息
  const analyzeCompany = async () => {
    if (!companyName.trim()) {
      return;
    }
    
    try {
      setIsAnalyzing(true);
      setActiveStep(0);
      setEnterprise360(null);
      setSolution('');
      
      // 第一步：开始搜索
      addLog(`开始分析公司: ${companyName}`);
      setActiveStep(1);
      
      // 第二步：获取基础数据
      addLog(`获取公司基础数据`);
      setActiveStep(2);
      
      // 第三步：生成360°分析
      addLog(`开始360°分析评估`);
      
      // 构建查询
      const query = `提供${companyName}的以下信息: 法律实体类型、上市状态、成立时间、主要股东及持股比例、股权结构、总部及分支机构、核心业务范围及营收占比、发展历程与里程碑、概念股、公司所属概念`;
      addLog(`发送查询: ${query}`);
      
      // 直接调用Perplexity API
      try {
        const response = await companyAnalysisAPI.callPerplexityAPI(query);
        
        if (response && response.choices && response.choices.length > 0) {
          addLog(`成功接收API响应`);
          
          // 提取API响应内容
          const apiContent = response.choices[0].message.content;
          
          // 构建企业360数据
          const enterprise360Data: Enterprise360 = {
            basicInfo: {
              company_name: companyName,
            },
            sources: {
              data_sources: [],
              citations: []
            },
            rawContent: apiContent // 存储原始内容
          };
          
          // 尝试从内容中提取结构化信息
          try {
            // 基本信息
            const legalEntityMatch = apiContent.match(/法律实体类型[：:]\s*([^,，。\n]+)/i);
            if (legalEntityMatch) {
              enterprise360Data.basicInfo.legal_entity_type = legalEntityMatch[1].trim();
            }
            
            const listedStatusMatch = apiContent.match(/上市状态[：:]\s*([^,，。\n]+)/i);
            if (listedStatusMatch) {
              enterprise360Data.basicInfo.listed_status = listedStatusMatch[1].trim();
            }
            
            const establishedDateMatch = apiContent.match(/成立时间[：:]\s*([^,，。\n]+)/i);
            if (establishedDateMatch) {
              enterprise360Data.basicInfo.established_date = establishedDateMatch[1].trim();
            }
            
            const shareholdersMatch = apiContent.match(/主要股东[^:：]*[：:]\s*([^。\n]+)/i);
            if (shareholdersMatch) {
              enterprise360Data.basicInfo.major_shareholders = shareholdersMatch[1].trim().split(/[,，、]/);
            }
            
            const headquartersMatch = apiContent.match(/总部[^:：]*[：:]\s*([^。\n]+)/i);
            if (headquartersMatch) {
              enterprise360Data.basicInfo.headquarters_and_branches = headquartersMatch[1].trim();
            }
            
            // 存储引用来源
            if (response.citations && response.citations.length > 0) {
              if (!enterprise360Data.sources) {
                enterprise360Data.sources = {
                  data_sources: [],
                  citations: []
                };
              }
              enterprise360Data.sources.citations = response.citations;
              enterprise360Data.sources.data_sources = response.citations;
            }
          } catch (parseError) {
            console.error("解析API响应内容时出错:", parseError);
            addLog(`无法解析API响应内容: ${parseError instanceof Error ? parseError.message : String(parseError)}`);
          }
          
          setEnterprise360(enterprise360Data);
          addLog(`360°分析评估完成`);
        } else {
          throw new Error("API返回的响应格式不正确");
        }
      } catch (apiError: any) {
        console.error("API调用出错:", apiError);
        
        // 检查是否为网络错误
        let errorMessage = "";
        if (apiError.name === "AxiosError" && apiError.code === "ERR_NETWORK") {
          errorMessage = "网络连接错误：无法连接到Perplexity API服务器。请检查您的网络连接，确保您能够正常访问互联网。";
          addLog(`API调用网络错误: 无法连接到服务器`);
        } else if (apiError.message && apiError.message.includes("timeout")) {
          errorMessage = "API请求超时：服务器响应时间过长。请稍后再试，或检查网络连接是否稳定。";
          addLog(`API调用超时错误`);
        } else if (apiError.response && apiError.response.status === 401) {
          errorMessage = "API授权错误 (401 Unauthorized)：您的API密钥无效或已过期。\n\n请检查以下问题：\n1. API密钥格式是否正确（应以'pplx-'开头）\n2. API密钥是否已过期或被撤销\n3. 您的账户是否有足够的余额\n\n您可以在Perplexity AI官网 (https://www.perplexity.ai/settings/api) 获取新的API密钥。";
          addLog(`API授权错误 (401 Unauthorized): API密钥无效或已过期`);
        } else if (apiError.response && apiError.response.status === 429) {
          errorMessage = "API请求频率限制：已超过API调用限制。请稍后再试。";
          addLog(`API请求频率限制: ${apiError.response.status}`);
        } else if (apiError.response && apiError.response.status) {
          errorMessage = `API服务器响应错误 (${apiError.response.status}): ${apiError.response.data?.error?.message || '未知错误'}\n\n请稍后重试或联系技术支持。`;
          addLog(`API服务器响应错误: ${apiError.response.status}`);
        } else {
          errorMessage = `API调用失败: ${apiError instanceof Error ? apiError.message : String(apiError)}\n\n请检查API密钥配置和网络连接后重试。`;
          addLog(`API调用出错: ${apiError instanceof Error ? apiError.message : String(apiError)}`);
        }
        
        // 不使用模拟数据，向用户展示错误信息
        setSolution(errorMessage);
        throw apiError; // 重新抛出错误，终止后续处理
      }
      
      setActiveStep(3);
      
      // 第四步：生成解决方案
      addLog(`正在生成企业解决方案`);
      
      setLoading(true);
      try {
        // 构建解决方案查询
        const solutionQuery = `基于对${companyName}的分析，为公司提供战略发展建议和解决方案。请考虑公司的行业地位、竞争优势、面临的挑战，并给出具体的解决方案。`;
        addLog(`发送解决方案查询: ${solutionQuery}`);
        
        // 直接调用Perplexity API获取解决方案
        const solutionResponse = await companyAnalysisAPI.callPerplexityAPI(solutionQuery);
        
        if (solutionResponse && solutionResponse.choices && solutionResponse.choices.length > 0) {
          const solutionContent = solutionResponse.choices[0].message.content;
          setSolution(solutionContent);
          addLog(`解决方案生成完成`);
        } else {
          throw new Error("生成解决方案时获取的响应格式不正确");
        }
        
        setLoading(false);
      } catch (error: any) {
        console.error("生成解决方案时出错:", error);
        setLoading(false);
        addLog(`生成解决方案时出错: ${error instanceof Error ? error.message : String(error)}`);
        
        // 显示错误信息
        setSolution(`生成解决方案失败: ${error instanceof Error ? error.message : String(error)}\n\n请检查API密钥配置和网络连接后重试。`);
      }
      
      setActiveStep(4);
    } catch (error: any) {
      console.error("分析过程中出错:", error);
      addLog(`分析过程中出错: ${error instanceof Error ? error.message : String(error)}`);
      
      // 显示错误信息，不使用模拟数据
      setEnterprise360(null);
      
      // 检查是否为网络错误，提供更具体的错误信息
      let errorMessage = "";
      if (error.name === "AxiosError" && error.code === "ERR_NETWORK") {
        errorMessage = `网络连接错误：无法连接到API服务器。\n\n请检查以下内容：\n1. 您的网络连接是否正常\n2. 是否可以访问外部网站\n3. 如果您使用的是公司或学校网络，可能存在防火墙限制`;
      } else {
        errorMessage = `分析失败: ${error instanceof Error ? error.message : String(error)}\n\n请检查API密钥配置和网络连接后重试。`;
      }
      
      setSolution(errorMessage);
      setActiveStep(0); // 重置到初始步骤
    } finally {
      setIsAnalyzing(false);
    }
  };

  // 生成360度分析报告并展示
  const generate360Report = async () => {
    if (!enterprise360) return;
    
    try {
      addLog(`开始生成360度评估报告`);
      const reportBlob = await companyAnalysisAPI.generate360Report(enterprise360);
      
      // 读取Blob内容
      const text = await reportBlob.text();
      setReportContent(text);
      setShowReport(true);
      
      addLog(`360度评估报告生成完成`);
    } catch (error) {
      console.error("生成360度评估报告时出错:", error);
      addLog(`生成360度评估报告时出错: ${error instanceof Error ? error.message : String(error)}`);
    }
  };

  // 生成解决方案报告并展示
  const generateSolutionReport = () => {
    if (!solution) return;
    
    try {
      addLog(`开始生成解决方案报告`);
      
      // 设置报告内容
      const content = `# ${companyName}解决方案\n\n${solution}`;
      setReportContent(content);
      setShowReport(true);
      
      addLog(`解决方案报告生成完成`);
    } catch (error) {
      console.error("生成解决方案报告时出错:", error);
      addLog(`生成解决方案报告时出错: ${error instanceof Error ? error.message : String(error)}`);
    }
  };

  // 下载360度分析报告
  const download360Report = async () => {
    if (!enterprise360) return;
    
    try {
      addLog(`开始生成360度评估报告`);
      const reportBlob = await companyAnalysisAPI.generate360Report(enterprise360);
      
      // 创建下载链接
      const url = URL.createObjectURL(reportBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${companyName}_360度评估报告.md`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      addLog(`360度评估报告下载完成`);
    } catch (error) {
      console.error("生成360度评估报告时出错:", error);
      addLog(`生成360度评估报告时出错: ${error instanceof Error ? error.message : String(error)}`);
    }
  };

  // 下载解决方案报告
  const downloadSolutionReport = () => {
    if (!solution) return;
    
    try {
      addLog(`开始生成解决方案报告`);
      
      // 创建Blob并下载
      const blob = new Blob([`# ${companyName}解决方案\n\n${solution}`], { type: 'text/markdown' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${companyName}_解决方案.md`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      addLog(`解决方案报告下载完成`);
    } catch (error) {
      console.error("生成解决方案报告时出错:", error);
      addLog(`生成解决方案报告时出错: ${error instanceof Error ? error.message : String(error)}`);
    }
  };

  // 下载JSON数据
  const downloadJsonData = () => {
    if (!enterprise360) return;
    
    try {
      const blob = new Blob([JSON.stringify(enterprise360, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${enterprise360.basicInfo.company_name}_360分析数据.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      addLog(`JSON数据下载完成`);
    } catch (error) {
      console.error("下载JSON数据时出错:", error);
      addLog(`下载JSON数据时出错: ${error instanceof Error ? error.message : String(error)}`);
    }
  };

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  // 360°评估字段名称中文映射
  const enterprise360FieldLabels: Record<string, string> = {
    // 公司基础信息
    company_name: '公司名称',
    legal_entity_type: '法律实体类型',
    listed_status: '上市状态',
    established_date: '成立时间',
    major_shareholders: '主要股东及持股比例',
    equity_structure: '股权结构',
    headquarters_and_branches: '总部及分支机构',
    business_scope: '核心业务范围及营收占比',
    development_milestones: '发展历程与里程碑',
    concept_stocks: '概念股',
    company_concepts: '公司所属概念',
    // 国际化程度
    overseas_presence: '海外分支机构运营数据',
    localization_strategies: '本地化策略成效',
    international_compliance: '国际认证详情',
    cross_cultural_management: '跨文化管理评估',
    fx_risk_management: '外汇风险管理策略',
    overseas_revenue_share: '海外营收占比',
    // 行业影响力
    standards_participation: '标准制定参与度',
    awards_and_rankings: '奖项与排名详情',
    thought_leadership_publications: '行业影响力内容产出',
    industry_association_role: '行业协会职务',
    policy_advocacy: '政策倡导案例',
    // 战略与企业文化
    vision_and_mission: '愿景与使命',
    core_values: '核心价值观',
    corporate_culture_elements: '企业文化具体元素',
    strategic_roadmap: '战略实施阶段与时间表',
    historical_strategy_changes: '历史战略调整及原因',
    swot_strengths: 'SWOT-优势',
    swot_weaknesses: 'SWOT-劣势',
    swot_opportunities: 'SWOT-机会',
    swot_threats: 'SWOT-威胁',
    strategic_goals_3_5_years: '未来3-5年战略目标',
    // 更多字段省略...
  };

  // 更新引用与数据来源部分
  const citationSection = () => {
    if (!enterprise360 || !enterprise360.sources) return null;
    
    // 确保我们有有效的数组
    const dataSources = enterprise360.sources.data_sources || [];
    const citations = enterprise360.sources.citations || [];
    
    const allSources = [...new Set([
      ...dataSources,
      ...citations
    ])];
    
    return (
      <Paper sx={{ p: 2, mt: 2 }}>
        <Typography variant="h6" gutterBottom>
          数据来源与引用
        </Typography>
        {allSources.length > 0 ? (
          <>
            <Typography variant="body2" paragraph>
              以下是本分析引用的数据来源。Perplexity Sonar Pro 模型提供的引用比普通模型多2倍，增强了分析的可信度。
            </Typography>
            <List dense>
              {allSources.map((source, index) => (
                <ListItem key={index}>
                  <ListItemIcon>
                    <LinkIcon fontSize="small" />
                  </ListItemIcon>
                  <ListItemText 
                    primary={
                      <Link 
                        href={source.startsWith('http') ? source : `https://www.google.com/search?q=${encodeURIComponent(source)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        underline="hover"
                      >
                        {`[${index + 1}] ${source}`}
                      </Link>
                    }
                  />
                </ListItem>
              ))}
            </List>
          </>
        ) : (
          <Typography variant="body1">未找到相关引用和数据来源</Typography>
        )}
      </Paper>
    );
  };

  // 添加一个简单的Markdown样式组件
  const MarkdownContainer = styled(Box)(({ theme }) => ({
    padding: theme.spacing(3),
    '& h1': {
      fontSize: '1.8rem',
      borderBottom: '1px solid #eaecef',
      paddingBottom: theme.spacing(1),
      marginBottom: theme.spacing(2),
      color: theme.palette.primary.main
    },
    '& h2': {
      fontSize: '1.5rem',
      borderBottom: '1px solid #eaecef',
      paddingBottom: theme.spacing(0.5),
      marginTop: theme.spacing(3),
      marginBottom: theme.spacing(2),
      color: theme.palette.primary.dark
    },
    '& h3': {
      fontSize: '1.3rem',
      marginTop: theme.spacing(2),
      marginBottom: theme.spacing(1),
      color: theme.palette.secondary.main
    },
    '& p': {
      marginBottom: theme.spacing(2),
      lineHeight: 1.6
    },
    '& ul, & ol': {
      paddingLeft: theme.spacing(3),
      marginBottom: theme.spacing(2)
    },
    '& li': {
      marginBottom: theme.spacing(0.5),
    },
    '& code': {
      backgroundColor: 'rgba(0, 0, 0, 0.05)',
      padding: '2px 4px',
      borderRadius: '3px',
      fontSize: '0.9em'
    },
    '& blockquote': {
      borderLeft: `4px solid ${theme.palette.grey[300]}`,
      paddingLeft: theme.spacing(2),
      color: theme.palette.text.secondary,
      margin: `${theme.spacing(2)}px 0`
    },
    '& a': {
      color: theme.palette.primary.main,
      textDecoration: 'none',
      '&:hover': {
        textDecoration: 'underline'
      }
    }
  }));

  return (
    <Container maxWidth="xl" sx={{ backgroundColor: '#f8f9fa' }}>
      <Box sx={{ 
        p: 3, 
        mx: 'auto', 
        backgroundColor: 'white', 
        boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
        borderRadius: '12px',
        mt: 2, 
        mb: 4 
      }}>
        {/* API模型信息
        <Box sx={{ 
          position: 'relative',
          mx: 'auto',
          p: 2,
          bgcolor: 'rgba(25, 118, 210, 0.05)',
          borderRadius: '8px',
          mb: 2,
          fontSize: '0.85rem'
        }}>
          <Typography variant="caption" sx={{ display: 'block', mb: 1 }}>
            本组件使用 Perplexity <strong>Sonar Pro</strong> 模型 - 专为复杂查询设计，提供深度内容理解与增强引用准确性
          </Typography>
          <Box component="ul" sx={{ m: 0, pl: 2 }}>
            <Box component="li">上下文长度: 200k tokens</Box>
            <Box component="li">适用场景: 需要深度内容理解的多步骤Q&A任务</Box>
            <Box component="li">提供深入分析，比标准模型拥有2倍更多引用</Box>
          </Box>
          <Typography variant="caption" sx={{ display: 'block', mt: 1, fontStyle: 'italic' }}>
            所需<Link href="https://docs.perplexity.ai/models/models/sonar-pro" target="_blank" rel="noopener">Perplexity API密钥</Link>
          </Typography>
        </Box> */}
        
        {/* 搜索部分 */}
        <Box sx={{ p: { xs: 1, md: 3 }, maxWidth: '1200px', mx: 'auto' }}>
          <Navigation />
          <Box sx={{ pt: { xs: 5, sm: 8 }, pb: { xs: 2, sm: 4 } }}>
            <Typography variant="h4" component="h1" gutterBottom align="center" sx={{ fontWeight: 'bold', mb: 2 }}>
              企业360°全景分析与解决方案
            </Typography>
            <Typography variant="subtitle1" gutterBottom align="center" sx={{ mb: 4, color: 'text.secondary' }}>
              基于Perplexity AI · 深入剖析企业各维度信息 · 提供定制化解决方案
            </Typography>
            <Box component="form" onSubmit={(e) => { e.preventDefault(); analyzeCompany(); }} sx={{ mb: 4 }}>
              <Box sx={{ 
                display: 'flex', 
                flexDirection: isMobile ? 'column' : 'row',
                gap: isMobile ? 1 : 2,
                width: '100%',
                maxWidth: '800px',
                mx: 'auto',
                boxShadow: '0 2px 10px rgba(0,0,0,0.08)',
                borderRadius: '8px',
                overflow: 'hidden',
                p: 1,
                backgroundColor: '#fff'
              }}>
                <StyledTextField
                  fullWidth
                  variant="outlined"
                  placeholder="输入公司名称..."
                  value={companyName}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCompanyName(e.target.value)}
                  disabled={isAnalyzing}
                  sx={{ mb: isMobile ? 1 : 0 }}
                />
                <Button
                  type="submit"
                  variant="contained"
                  disabled={!companyName.trim() || isAnalyzing}
                  startIcon={isAnalyzing ? <CircularProgress size={20} color="inherit" /> : <SearchIcon />}
                  sx={{
                    borderRadius: '24px',
                    px: 3,
                    minWidth: isMobile ? '120px' : '140px',
                  }}
                >
                  {isAnalyzing ? '分析中...' : '分析'}
                </Button>
              </Box>
            </Box>
          </Box>

          {isAnalyzing && (
            <Box sx={{ width: '100%', mt: 2, mb: 4 }}>
              <Stepper activeStep={activeStep} alternativeLabel={!isMobile}>
                {steps.map((label, index) => (
                  <Step key={label}>
                    <StepLabel sx={{ 
                      '& .MuiStepLabel-label': {
                        fontSize: isMobile ? '0.75rem' : '0.875rem'
                      }
                    }}>
                      {isMobile ? (index === activeStep ? label : '') : label}
                    </StepLabel>
                  </Step>
                ))}
              </Stepper>
              <LinearProgress sx={{ mt: 2 }} />
            </Box>
          )}

          {/* 分析结果部分 */}
          {enterprise360 && (
            <>
              {/* 选项卡 */}
              <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 2 }}>
                <Tabs value={tabValue} onChange={handleTabChange} variant="scrollable" scrollButtons="auto">
                  <Tab label="全景概览" id="tab-0" />
                  <Tab label="详细分析" id="tab-1" />
                  <Tab label="解决方案" id="tab-2" />
                  <Tab label="操作日志" id="tab-3" />
                </Tabs>
              </Box>

              {/* 企业全景概览 */}
              <TabPanel value={tabValue} index={0}>
                <Box sx={{ mb: 4 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', mb: 3 }}>
                    <Button 
                      variant="outlined"
                      startIcon={<GetAppIcon />} 
                      onClick={downloadJsonData} 
                      sx={{ mr: 1 }}
                    >
                      下载JSON
                    </Button>
                    <Button
                      variant="contained"
                      color="primary" 
                      startIcon={<DescriptionIcon />} 
                      onClick={generate360Report}
                      sx={{ mr: 1 }}
                    >
                      查看报告
                    </Button>
                    <Button
                      variant="outlined"
                      color="primary" 
                      startIcon={<DownloadIcon />} 
                      onClick={download360Report}
                    >
                      下载报告
                    </Button>
                  </Box>

                  <Paper sx={{ p: 3, mb: 4, borderRadius: '8px' }}>
                    <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold', color: theme.palette.secondary.main }}>
                      执行摘要
                    </Typography>
                    <Typography variant="body1" paragraph>
                      本报告是基于{enterprise360.sources?.citations?.length || 0}个公开来源对{enterprise360.basicInfo.company_name}进行的全面分析，探讨其组织结构、战略方向、产品服务、市场竞争、财务状况和技术能力。{enterprise360.basicInfo.company_name}成立于{enterprise360.basicInfo.established_date || '未知'}，是{enterprise360.basicInfo.business_scope || '相关'}领域的重要参与者。
                    </Typography>
                    <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 'bold', mt: 2 }}>
                      核心发现
                    </Typography>
                    <List>
                      <ListItem>
                        <ListItemIcon><InfoIcon color="primary" /></ListItemIcon>
                        <ListItemText 
                          primary={`${enterprise360.basicInfo.company_name}在行业中具有显著市场份额`} 
                          secondary={`主要竞争优势包括技术优势、品牌影响力`}
                        />
                      </ListItem>
                      <ListItem>
                        <ListItemIcon><LightbulbIcon sx={{ color: '#FFC107' }} /></ListItemIcon>
                        <ListItemText 
                          primary="公司不断通过技术创新保持市场地位" 
                          secondary={`研发投入与技术壁垒是公司的核心优势`}
                        />
                      </ListItem>
                      <ListItem>
                        <ListItemIcon><TrendingUpIcon sx={{ color: '#4CAF50' }} /></ListItemIcon>
                        <ListItemText 
                          primary="多元化业务布局降低了单一业务风险" 
                          secondary={`业务分布：${enterprise360.basicInfo?.business_scope || '多元化业务结构'}`}
                        />
                      </ListItem>
                    </List>
                  </Paper>
                  
                  {/* 企业画像概览 */}
                  <Grid container spacing={3} sx={{ mb: 3 }}>
                    <Grid item xs={12} md={4}>
                      <Card sx={{ 
                        height: '100%', 
                        boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                        transition: 'transform 0.3s ease',
                        '&:hover': {
                          transform: 'translateY(-5px)',
                          boxShadow: '0 8px 20px rgba(0,0,0,0.12)'
                        }
                      }}>
                        <CardContent>
                          <Typography variant="subtitle1" color="text.secondary" gutterBottom>行业地位</Typography>
                          <Typography variant="h5" sx={{ fontWeight: 'bold', color: theme.palette.primary.main }}>
                            {enterprise360.basicInfo.company_name}
                          </Typography>
                          <Typography variant="body2">
                            {enterprise360.basicInfo.business_scope ? 
                              (typeof enterprise360.basicInfo.business_scope === 'string' ? 
                                enterprise360.basicInfo.business_scope : 
                                JSON.stringify(enterprise360.basicInfo.business_scope)) : 
                              '暂无数据'}
                          </Typography>
                        </CardContent>
                      </Card>
                    </Grid>
                    <Grid item xs={12} md={4}>
                      <Card sx={{ 
                        height: '100%', 
                        boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                        transition: 'transform 0.3s ease',
                        '&:hover': {
                          transform: 'translateY(-5px)',
                          boxShadow: '0 8px 20px rgba(0,0,0,0.12)'
                        }
                      }}>
                        <CardContent>
                          <Typography variant="subtitle1" color="text.secondary" gutterBottom>成立时间</Typography>
                          <Typography variant="h5" sx={{ fontWeight: 'bold', color: theme.palette.primary.main }}>
                            {enterprise360.basicInfo.established_date || '暂无数据'}
                          </Typography>
                          <Typography variant="body2">
                            {enterprise360.basicInfo.headquarters_and_branches || '暂无总部信息'}
                          </Typography>
                        </CardContent>
                      </Card>
                    </Grid>
                    <Grid item xs={12} md={4}>
                      <Card sx={{ 
                        height: '100%', 
                        boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                        transition: 'transform 0.3s ease',
                        '&:hover': {
                          transform: 'translateY(-5px)',
                          boxShadow: '0 8px 20px rgba(0,0,0,0.12)'
                        }
                      }}>
                        <CardContent>
                          <Typography variant="subtitle1" color="text.secondary" gutterBottom>法律实体</Typography>
                          <Typography variant="h5" sx={{ fontWeight: 'bold', color: theme.palette.primary.main }}>
                            {enterprise360.basicInfo.legal_entity_type || '暂无数据'}
                          </Typography>
                          <Typography variant="body2">
                            {enterprise360.basicInfo.listed_status ? 
                              (typeof enterprise360.basicInfo.listed_status === 'string' ? 
                                enterprise360.basicInfo.listed_status : 
                                JSON.stringify(enterprise360.basicInfo.listed_status)) : 
                              '暂无上市信息'}
                          </Typography>
                        </CardContent>
                      </Card>
                    </Grid>
                  </Grid>
                  
                  {/* 数据来源与引用 */}
                  {citationSection()}
                </Box>
              </TabPanel>
              
              {/* 详细分析 */}
              <TabPanel value={tabValue} index={1}>
                <Grid container spacing={3}>
                  {/* 如果有原始内容而没有成功解析成JSON结构，显示原始内容 */}
                  {enterprise360.rawContent && (
                    <Grid item xs={12}>
                      <Paper sx={{ 
                        p: 3, 
                        borderRadius: '12px',
                        boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                        background: `linear-gradient(to right, ${theme.palette.primary.light}22, ${theme.palette.background.paper})`,
                        borderLeft: `4px solid ${theme.palette.primary.main}`
                      }}>
                        <Typography variant="h5" gutterBottom sx={{ 
                          pb: 2, 
                          borderBottom: '1px solid #e0e0e0',
                          color: theme.palette.primary.main,
                          fontWeight: 'bold',
                          display: 'flex',
                          alignItems: 'center'
                        }}>
                          <AssessmentIcon sx={{ verticalAlign: 'middle', mr: 1 }} />
                          完整分析报告
                        </Typography>
                        
                        <Box sx={{ p: 2, whiteSpace: 'pre-line' }}>
                          <Typography variant="body1">
                            {enterprise360.rawContent}
                          </Typography>
                        </Box>
                      </Paper>
                    </Grid>
                  )}

                  {/* 基础信息 */}
                  <Grid item xs={12}>
                    <Paper sx={{ 
                      p: 3, 
                      borderRadius: '12px',
                      boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                      background: `linear-gradient(to right, ${theme.palette.primary.light}22, ${theme.palette.background.paper})`,
                      borderLeft: `4px solid ${theme.palette.primary.main}`
                    }}>
                      <Typography variant="h5" gutterBottom sx={{ 
                        pb: 2, 
                        borderBottom: '1px solid #e0e0e0',
                        color: theme.palette.primary.main,
                        fontWeight: 'bold',
                        display: 'flex',
                        alignItems: 'center'
                      }}>
                        <BusinessIcon sx={{ verticalAlign: 'middle', mr: 1 }} />
                        基础信息
                      </Typography>
                      
                      <Card sx={{ maxWidth: 1000, mx: 'auto', boxShadow: 'none' }}>
                        <CardContent>
                          <Typography variant="h6" gutterBottom sx={{ color: theme.palette.secondary.main }}>1. 公司基础信息</Typography>
                          <Grid container spacing={3}>
                            {enterprise360.basicInfo && (Object.entries(enterprise360.basicInfo) as [string, any][]).map(([field, val], index) => (
                              <Grid item xs={12} sm={6} md={4} key={index}>
                                <Paper sx={{ 
                                  p: 2, 
                                  height: '100%', 
                                  borderRadius: '8px',
                                  boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
                                  transition: 'box-shadow 0.3s ease',
                                  '&:hover': {
                                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                                  }
                                }}>
                                  <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1, fontWeight: 'bold' }}>
                                    {enterprise360FieldLabels[field] || field}
                                  </Typography>
                                  <Typography variant="body2">
                                    {Array.isArray(val)
                                      ? val.join('，')
                                      : (
                                          val && typeof val === 'object'
                                            ? JSON.stringify(val, null, 2)
                                            : val
                                        )
                                    }
                                  </Typography>
                                </Paper>
                              </Grid>
                            ))}
                          </Grid>
                        </CardContent>
                      </Card>
                    </Paper>
                  </Grid>
                  
                  {/* 业务运营与管理挑战 */}
                  {(enterprise360.businessOperations || enterprise360.managementChallenges) && (
                    <Grid item xs={12}>
                      <Paper sx={{ 
                        p: 3, 
                        borderRadius: '12px',
                        boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                        background: `linear-gradient(to right, ${theme.palette.secondary.light}22, ${theme.palette.background.paper})`,
                        borderLeft: `4px solid ${theme.palette.secondary.main}`
                      }}>
                        <Typography variant="h5" gutterBottom sx={{ 
                          pb: 2, 
                          borderBottom: '1px solid #e0e0e0',
                          color: theme.palette.secondary.main,
                          fontWeight: 'bold',
                          display: 'flex',
                          alignItems: 'center'
                        }}>
                          <AssessmentIcon sx={{ verticalAlign: 'middle', mr: 1 }} />
                          业务运营与管理
                        </Typography>
                        
                        <Grid container spacing={3}>
                          {/* 业务运营 */}
                          {enterprise360.businessOperations && (
                            <Grid item xs={12}>
                              <Card sx={{ mb: 3 }}>
                                <CardContent>
                                  <Typography variant="h6" gutterBottom color="primary">
                                    业务介绍与流程
                                  </Typography>
                                  <Typography variant="body1" paragraph sx={{ whiteSpace: 'pre-line' }}>
                                    {typeof enterprise360.businessOperations === 'string' 
                                      ? enterprise360.businessOperations 
                                      : JSON.stringify(enterprise360.businessOperations, null, 2)}
                                  </Typography>
                                </CardContent>
                              </Card>
                            </Grid>
                          )}
                          
                          {/* 管理挑战 */}
                          {enterprise360.managementChallenges && (
                            <Grid item xs={12}>
                              <Card sx={{ mb: 3 }}>
                                <CardContent>
                                  <Typography variant="h6" gutterBottom color="error">
                                    经营管理面临的挑战
                                  </Typography>
                                  <Typography variant="body1" paragraph sx={{ whiteSpace: 'pre-line' }}>
                                    {typeof enterprise360.managementChallenges === 'string' 
                                      ? enterprise360.managementChallenges 
                                      : JSON.stringify(enterprise360.managementChallenges, null, 2)}
                                  </Typography>
                                </CardContent>
                              </Card>
                            </Grid>
                          )}
                          
                          {/* 运营与供应链 */}
                          {enterprise360.operationsAndSupplyChain && (
                            <Grid item xs={12}>
                              <Card sx={{ mb: 3 }}>
                                <CardContent>
                                  <Typography variant="h6" gutterBottom sx={{ color: theme.palette.info.main }}>
                                    运营与供应链管理
                                  </Typography>
                                  <Box sx={{ overflowX: 'auto' }}>
                                    {typeof enterprise360.operationsAndSupplyChain === 'object' ? (
                                      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                        <tbody>
                                          {Object.entries(enterprise360.operationsAndSupplyChain).map(([key, value]) => (
                                            <tr key={key} style={{ borderBottom: '1px solid #eee' }}>
                                              <td style={{ padding: '8px', fontWeight: 'bold', width: '30%' }}>{key}</td>
                                              <td style={{ padding: '8px' }}>
                                                {typeof value === 'object' 
                                                  ? JSON.stringify(value) 
                                                  : String(value)}
                                              </td>
                                            </tr>
                                          ))}
                                        </tbody>
                                      </table>
                                    ) : (
                                      <Typography variant="body1">{String(enterprise360.operationsAndSupplyChain)}</Typography>
                                    )}
                                  </Box>
                                </CardContent>
                              </Card>
                            </Grid>
                          )}
                        </Grid>
                      </Paper>
                    </Grid>
                  )}
                  
                  {/* 国际化 */}
                  <Grid item xs={12}>
                    <Paper sx={{ 
                      p: 3, 
                      borderRadius: '12px',
                      boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                      background: `linear-gradient(to right, ${theme.palette.primary.light}22, ${theme.palette.background.paper})`,
                      borderLeft: `4px solid ${theme.palette.primary.main}`
                    }}>
                      <Typography variant="h5" gutterBottom sx={{ 
                        pb: 2, 
                        borderBottom: '1px solid #e0e0e0',
                        color: theme.palette.primary.main,
                        fontWeight: 'bold',
                        display: 'flex',
                        alignItems: 'center'
                      }}>
                        <LanguageIcon sx={{ verticalAlign: 'middle', mr: 1 }} />
                        国际化程度
                      </Typography>
                      
                      <Box sx={{ textAlign: 'center', py: 4 }}>
                        <Typography variant="body1">暂无国际化相关数据</Typography>
                      </Box>
                    </Paper>
                  </Grid>
                  
                  {/* 这里可以添加更多部分... */}
                </Grid>
              </TabPanel>
              
              {/* 解决方案 */}
              <TabPanel value={tabValue} index={2}>
                <Box sx={{ mb: 3, display: 'flex', justifyContent: 'flex-end' }}>
                  <Button
                    variant="contained"
                    color="primary"
                    startIcon={<DescriptionIcon />}
                    onClick={generateSolutionReport}
                    disabled={!solution}
                    sx={{ mr: 1 }}
                  >
                    查看解决方案
                  </Button>
                  <Button
                    variant="outlined"
                    color="primary"
                    startIcon={<DownloadIcon />}
                    onClick={downloadSolutionReport}
                    disabled={!solution}
                  >
                    下载解决方案
                  </Button>
                </Box>
                
                <Paper sx={{ 
                  p: 3, 
                  borderRadius: '12px',
                  boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                  background: `linear-gradient(to right, ${theme.palette.secondary.light}22, ${theme.palette.background.paper})`,
                  borderLeft: `4px solid ${theme.palette.secondary.main}`
                }}>
                  <Typography variant="h5" gutterBottom sx={{ 
                    pb: 2, 
                    borderBottom: '1px solid #e0e0e0',
                    color: theme.palette.secondary.main,
                    fontWeight: 'bold',
                    display: 'flex',
                    alignItems: 'center'
                  }}>
                    <LightbulbIcon sx={{ verticalAlign: 'middle', mr: 1 }} />
                    企业解决方案
                  </Typography>
                  
                  {loading ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
                      <CircularProgress />
                    </Box>
                  ) : solution ? (
                    <>
                      <Box sx={{ p: 2, whiteSpace: 'pre-line' }}>
                        <Typography variant="body1" paragraph>
                          {solution}
                        </Typography>
                      </Box>
                      
                      {/* 如果含有API错误信息，显示API调用示例 */}
                      {(solution.includes("API调用失败") || 
                        solution.includes("API授权错误") || 
                        solution.includes("API密钥") || 
                        solution.includes("401 Unauthorized")) && (
                        <ApiExampleCard companyName={companyName} />
                      )}
                    </>
                  ) : (
                    <Box sx={{ textAlign: 'center', py: 4 }}>
                      <Typography variant="body1">正在生成解决方案，请稍后...</Typography>
                    </Box>
                  )}
                </Paper>
              </TabPanel>
              
              {/* 操作日志 */}
              <TabPanel value={tabValue} index={3}>
                <Paper sx={{ p: 2 }}>
                  <Typography variant="h6" gutterBottom>系统操作日志</Typography>
                  <List>
                    {logs.map((log, index) => (
                      <ListItem key={index} divider={index < logs.length - 1}>
                        <ListItemText primary={log} />
                      </ListItem>
                    ))}
                  </List>
                </Paper>
              </TabPanel>
            </>
          )}
          
          {/* 无数据时显示提示 */}
          {!enterprise360 && !isAnalyzing && companyName && (
            <Paper sx={{ p: 4, textAlign: 'center' }}>
              <Typography variant="h6" color="text.secondary">
                请输入公司名称开始分析
              </Typography>
            </Paper>
          )}
        </Box>
      </Box>

      {/* Markdown报告查看对话框 */}
      {showReport && (
        <Box
          sx={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            backgroundColor: 'rgba(0,0,0,0.5)',
            zIndex: 1300,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            p: 2
          }}
          onClick={() => setShowReport(false)}
        >
          <Paper
            sx={{
              width: '90%',
              maxWidth: '1000px',
              maxHeight: '90vh',
              overflow: 'auto',
              p: 0,
              position: 'relative'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <Box sx={{ 
              position: 'sticky', 
              top: 0, 
              zIndex: 10, 
              display: 'flex', 
              justifyContent: 'flex-end',
              p: 1, 
              backgroundColor: '#fff',
              borderBottom: '1px solid #eee' 
            }}>
              <Button 
                variant="outlined" 
                color="primary" 
                onClick={() => {
                  const blob = new Blob([reportContent], { type: 'text/markdown' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `${companyName}_报告.md`;
                  document.body.appendChild(a);
                  a.click();
                  document.body.removeChild(a);
                  URL.revokeObjectURL(url);
                }}
                sx={{ mr: 1 }}
              >
                下载
              </Button>
              <Button 
                variant="contained" 
                color="primary" 
                onClick={() => setShowReport(false)}
              >
                关闭
              </Button>
            </Box>
            <MarkdownContainer>
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {reportContent}
              </ReactMarkdown>
            </MarkdownContainer>
          </Paper>
        </Box>
      )}
    </Container>
  );
};

export default Company360;
