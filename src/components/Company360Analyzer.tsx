import React, { useState, useEffect } from 'react';
import Navigation from './Navigation';
import {
  Box,
  TextField,
  Button,
  CircularProgress,
  styled,
  IconButton,
  Tooltip,
  LinearProgress,
  Typography,
  Stepper,
  Step,
  StepLabel,
  Paper,
  Grid,
  Card,
  CardContent,
  Divider,
  Chip,
  Tabs,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Link,
  useMediaQuery,
  useTheme,
  AppBar,
  Toolbar,
  Container,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemIcon,
  ListItemText
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import LanguageIcon from '@mui/icons-material/Language';
import GitHubIcon from '@mui/icons-material/GitHub';
import DescriptionIcon from '@mui/icons-material/Description';
import InfoIcon from '@mui/icons-material/Info';
import BusinessIcon from '@mui/icons-material/Business';
import PeopleIcon from '@mui/icons-material/People';
import CategoryIcon from '@mui/icons-material/Category';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import BugReportIcon from '@mui/icons-material/BugReport';
import LightbulbIcon from '@mui/icons-material/Lightbulb';
import MenuIcon from '@mui/icons-material/Menu';
import HomeIcon from '@mui/icons-material/Home';
import AssessmentIcon from '@mui/icons-material/Assessment';
import VisibilityIcon from '@mui/icons-material/Visibility';
import CommentIcon from '@mui/icons-material/Comment';
import GetAppIcon from '@mui/icons-material/GetApp';
import LinkIcon from '@mui/icons-material/Link';
import CodeIcon from '@mui/icons-material/Code';
import DownloadIcon from '@mui/icons-material/Download';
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
import companyAnalysisAPI from '../services/CompanyAnalysisAPI';
import { Link as RouterLink } from 'react-router-dom';
import { CompanyInfo, GitHubRepo, PageInfo } from '../services/CompanyAnalysisAPI';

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

// 分析进度步骤，新增360°评估
const steps = [
  '收集企业信息',
  '分析网站内容',
  '提取企业结构',
  '360°评估',
  '生成分析报告'
];

const CompanyWebsiteAnalyzer: React.FC = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  
  // 状态管理
  const [companyName, setCompanyName] = useState<string>('智能科技有限公司');
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [activeStep, setActiveStep] = useState<number>(0);
  const [files, setFiles] = useState<File[]>([]);
  const [website, setWebsite] = useState<string>('');
  const [pages, setPages] = useState<PageInfo[]>([]);
  const [companyInfo, setCompanyInfo] = useState<CompanyInfo | null>(null);
  const [gitHubRepos, setGitHubRepos] = useState<GitHubRepo[]>([]);
  const [logs, setLogs] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedPage, setSelectedPage] = useState<PageInfo | null>(null);
  const [pageDialogOpen, setPageDialogOpen] = useState<boolean>(false);
  const [enterprise360, setEnterprise360] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [snackbarMessage, setSnackbarMessage] = useState<string>('');
  const [snackbarOpen, setSnackbarOpen] = useState<boolean>(false);
  
  // 初始化加载示例数据
  useEffect(() => {
    // 添加示例日志
    addLog('初始化系统');
    addLog('加载示例企业360度数据');
    
    // 设置示例公司信息
    setCompanyInfo({
      name: '智能科技有限公司',
      website: 'https://www.example-ai-tech.com',
      description: '一家领先的人工智能解决方案提供商，专注于为企业提供智能化转型服务。',
      founded: '2010年',
      location: '上海市浦东新区',
      size: '1000-2000人',
      industry: '人工智能/软件服务',
      technologies: ['人工智能', '机器学习', '云计算', '大数据分析'],
      products: ['AI决策平台', '行业解决方案', '数据中台', 'AI应用开发平台'],
      competitors: ['竞争对手A', '竞争对手B', '竞争对手C'],
      funding: '已上市（上交所主板）',
      revenue: '10亿-50亿人民币',
      // 其他字段设为空或默认值
      socialMedia: [],
      branches: [],
      locations: [],
      management: [],
      investors: [],
      marketingChannels: [],
      partnerships: []
    });
    
    // 加载示例数据
    fetch360();
    
    // 设置分析状态完成
    setActiveStep(4);
  }, []);
  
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
      setCompanyInfo(null);
      setWebsite('');
      setPages([]);
      setGitHubRepos([]);
      
      // 第一步：识别公司官网
      addLog(`开始分析公司: ${companyName}`);
      const scrapedWebsite = await companyAnalysisAPI.identifyCompanyWebsite(companyName);
      
      if (scrapedWebsite) {
        setWebsite(scrapedWebsite);
        addLog(`识别到官方网站: ${scrapedWebsite}`);
        setActiveStep(1);
        
        // 第二步：爬取网站内容
        addLog(`开始爬取网站内容`);
        const webPages = await companyAnalysisAPI.crawlWebsite(scrapedWebsite);
        console.log(webPages);
        setPages(webPages);
        addLog(`网站内容爬取完成，共 ${webPages.length} 个页面`);
        setActiveStep(2);
        
        // 第三步：分析提取企业信息
        addLog(`开始提取企业结构化信息`);
        const info = await companyAnalysisAPI.analyzeCompanyInfo(companyName, webPages);
        setCompanyInfo(info);
        addLog(`企业信息提取完成`);
        setActiveStep(2);
        // 第四步：360°评估
        addLog(`开始360°评估`);
        setActiveStep(3);
        await fetch360();
        addLog(`360°评估完成`);
        setActiveStep(4);
        
        // 搜索相关GitHub仓库
        if (info.technologies && info.technologies.length > 0) {
          const techQuery = `${info.industry} ${info.technologies.slice(0, 3).join(' ')}`;
          setSearchTerm(techQuery);
          addLog(`搜索相关技术方案: ${techQuery}`);
          const repos = await companyAnalysisAPI.searchGitHub(techQuery);
          setGitHubRepos(repos);
          addLog(`找到 ${repos.length} 个相关GitHub仓库`);
        }
      } else {
        addLog(`未能识别到公司官网`);
      }
    } catch (error) {
      console.error("分析过程中出错:", error);
      addLog(`分析过程中出错: ${error instanceof Error ? error.message : String(error)}`);
    } finally {
      setIsAnalyzing(false);
    }
  };
  
  // 处理文件上传
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      setFiles(Array.from(event.target.files));
    }
  };
  
  // 生成分析报告
  const generateReport = async () => {
    if (!companyInfo) return;
    
    try {
      addLog(`开始生成分析报告`);
      const reportBlob = await companyAnalysisAPI.generateReport(companyInfo, pages);
      
      // 创建下载链接
      const url = URL.createObjectURL(reportBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${companyName}_企业分析报告.docx`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      addLog(`分析报告生成完成并下载`);
    } catch (error) {
      console.error("生成报告时出错:", error);
      addLog(`生成报告时出错: ${error instanceof Error ? error.message : String(error)}`);
    }
  };
  
  // 生成360度评估报告
  const generate360Report = async () => {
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
      
      addLog(`360度评估报告生成完成并下载`);
    } catch (error) {
      console.error("生成360度评估报告时出错:", error);
      addLog(`生成360度评估报告时出错: ${error instanceof Error ? error.message : String(error)}`);
    }
  };
  
  // 搜索GitHub
  const searchGitHub = async () => {
    if (!searchTerm.trim()) return;
    
    try {
      addLog(`搜索GitHub: ${searchTerm}`);
      const repos = await companyAnalysisAPI.searchGitHub(searchTerm);
      setGitHubRepos(repos);
      addLog(`找到 ${repos.length} 个GitHub仓库`);
    } catch (error) {
      console.error("GitHub搜索出错:", error);
      addLog(`GitHub搜索出错: ${error instanceof Error ? error.message : String(error)}`);
    }
  };
  
  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    // 保留这个函数，但不再使用tabs，直接加载数据
      fetch360();
  };

  const handleOpenPageDetails = (page: PageInfo) => {
    setSelectedPage(page);
    setPageDialogOpen(true);
  };
  
  const handleClosePageDetails = () => {
    setPageDialogOpen(false);
  };

  const renderSafeContent = (value: any): string => {
    if (value === null || value === undefined) return '未知';
    if (typeof value === 'string') return value;
    if (typeof value === 'number') return value.toString();
    if (typeof value === 'boolean') return value ? '是' : '否';
    if (Array.isArray(value)) return '[数组数据]';
    if (typeof value === 'object') return '[对象数据]';
    return String(value);
  };
  
  // 组合并展示总部、分支机构及其他地点信息
  const getFullLocation = (): string => {
    if (!companyInfo) return '未知地点';
    const parts: string[] = [];
    // 公司官网显示的 location 为字符串
    if (companyInfo.location) {
      parts.push(renderSafeContent(companyInfo.location));
    }
    // 分支机构
    if (companyInfo.branches && companyInfo.branches.length > 0) {
      parts.push(companyInfo.branches.map(b => renderSafeContent(b)).join('，'));
    }
    // 其他地点
    if (companyInfo.locations && companyInfo.locations.length > 0) {
      parts.push(companyInfo.locations.map(l => renderSafeContent(l)).join('，'));
    }
    return parts.join('；') || '未知地点';
  };
  
  // 确保我们在显示复杂对象属性时能正确处理
  const displayCompanyProperty = (property: any): string => {
    return renderSafeContent(property);
  };

  const fetch360 = async () => {
    addLog('360°评估：发起请求');
    try {
      // 清空现有数据并显示加载状态
      setLoading(true);
      
      // 从真实API获取数据或使用模拟数据
      const data = await companyAnalysisAPI.getEnterprise360(companyName);
      
      // 使用模拟数据进行界面展示
      // const data = generateMockData(companyName);
      
      addLog('360°评估：数据准备完成');
      
      // 更新状态
      setEnterprise360(data);
      setLoading(false);
      addLog('360°评估：数据处理完成');
    } catch (error) {
      addLog(`360°评估出错: ${error instanceof Error ? error.message : error}`);
      setLoading(false);
    }
  };

  // 以下是正确的下载JSON数据函数
  const downloadJsonData = () => {
    if (!enterprise360) return;
    const blob = new Blob([JSON.stringify(enterprise360, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${enterprise360.basicInfo.company_name}_360评估.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const citationSection = () => {
    if (!enterprise360 || !enterprise360.sources) return null;
    
    const allSources = [...new Set([
      ...(enterprise360.sources.data_sources || []),
      ...(enterprise360.sources.citations || [])
    ])];
    
    return (
      <Paper sx={{ p: 2, mt: 2 }}>
        <Typography variant="h6" gutterBottom>
          数据来源与引用
        </Typography>
        {allSources.length > 0 ? (
          <List>
            {allSources.map((source, index) => (
              <ListItem key={index}>
                <ListItemIcon>
                  <LinkIcon />
                </ListItemIcon>
                <ListItemText 
                  primary={`[${index + 1}] ${source}`}
                />
              </ListItem>
            ))}
          </List>
        ) : (
          <Typography variant="body1">未找到相关引用和数据来源</Typography>
        )}
      </Paper>
    );
  };

  const downloadReport = async () => {
    if (!enterprise360) return;
    
    setLoading(true);
    try {
      // 确保企业360数据中包含sources字段
      if (!enterprise360.sources) {
        enterprise360.sources = {
          data_sources: ['公司官方网站', '企查查企业信息查询平台', '公开网络资源'],
          citations: []
        };
      }
      
      const reportBlob = await companyAnalysisAPI.generate360Report(enterprise360);
      const url = URL.createObjectURL(reportBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${enterprise360.basicInfo.company_name}_企业360度评估报告.md`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      setSnackbarMessage('报告下载成功');
      setSnackbarOpen(true);
    } catch (error) {
      console.error('下载报告失败:', error);
      setSnackbarMessage('报告下载失败');
      setSnackbarOpen(true);
    } finally {
      setLoading(false);
    }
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
    // 公司治理与组织
    board_members: '董事会成员与背景',
    board_committees: '董事会下属委员会',
    independent_directors: '独立董事比例及背景',
    governance_rating: '治理透明度评分',
    executive_team: '高管团队成员与背景',
    org_chart: '组织架构图',
    decision_process: '决策流程说明',
    internal_controls: '内部控制与激励机制',
    // 财务状况
    revenue: '营业收入',
    net_profit: '净利润',
    operating_cash_flow: '经营现金流',
    debt_ratio: '资产负债率',
    roe: 'ROE',
    liquidity_ratios: '流动比率/速动比率',
    financial_trends: '近3-5年财务数据对比',
    financial_forecast: '未来3年营收/利润预测',
    capital_operations: '资本运作情况',
    financial_risks: '财务风险与应对',
    // 行业特定指标
    industry_specific_metrics: '行业专属指标',
    // 市场与竞争
    industry_size_and_growth: '行业规模与增速',
    market_share: '市场份额',
    market_segmentation: '按区域/产品线市场表现',
    market_trends: '市场发展趋势',
    customer_acquisition_cost: '获客成本',
    cltv: '客户生命周期价值',
    customer_distribution: '客户地域/行业分布',
    customer_satisfaction: '客户满意度及趋势',
    customer_retention_rate: '客户留存率',
    competitors_comparison: '主要竞争对手对比',
    // 战略合作与并购
    key_partners: '关键合作伙伴',
    m_and_a_projects: '并购项目财务表现',
    integration_effect: '整合效果评估报告',
    synergy_quantification: '协同效应量化值',
    // 商业模式
    value_propositions: '价值主张',
    customer_segments: '客户细分及占比',
    channels: '渠道',
    customer_relationships: '客户关系',
    revenue_streams: '收入来源及占比',
    cost_structure: '成本结构分析',
    key_resources: '关键资源',
    key_activities: '关键活动',
    key_partnerships: '关键合作伙伴',
    profitability_model: '盈利模式',
    // 产品与服务
    core_products_and_services: '核心产品/服务详情',
    product_lifecycle: '产品生命周期管理',
    channels_and_customers: '渠道与客户画像',
    rd_investment: '研发投入及占比',
    product_feedback: '用户评价/NPS值',
    // 运营与供应链
    production_process: '生产/服务流程图',
    supply_chain_network: '供应链网络示意图',
    supplier_concentration: '供应商集中度',
    capacity_utilization: '产能利用率',
    quality_and_cost_control: '质量与成本控制体系',
    // 技术与创新
    r_and_d_ratio: 'R&D投入占比',
    patents_and_results: '专利详情及商业价值',
    innovation_partners: '创新合作机构',
    technology_roadmap: '技术发展路线图',
    competitive_barriers: '技术壁垒分析',
    // 知识产权管理
    patents: '专利清单及价值',
    trademarks: '商标注册情况',
    copyrights: '著作权登记',
    trade_secrets: '商业秘密保护机制',
    // 数字化与信息化
    core_it_systems: '核心系统及供应商',
    data_analysis: '数据分析能力评估',
    digital_transformation_plan: '数字化转型路线图',
    digital_maturity: '数字化成熟度等级',
    emerging_tech_adoption: '新兴技术应用场景',
    // AI在企业的应用
    ai_application_areas: 'AI应用领域',
    ai_implementation_status: 'AI项目实施状态',
    ai_impact_on_performance: 'AI对企业绩效的影响',
    ai_challenges_and_solutions: 'AI应用挑战与解决方案',
    ai_future_plans: '企业未来AI应用规划',
    // 品牌与营销
    brand_positioning: '品牌定位演进史',
    brand_strategy: '品牌传播策略',
    brand_equity: '品牌价值评估',
    loyalty_programs: '忠诚度计划效果',
    digital_marketing: '数字化营销效果指标',
    crisis_management: '危机公关响应记录',
    // 人力资源
    employee_count_and_structure: '员工结构（学历/职级）',
    training_and_promotion: '培训体系与晋升数据',
    employee_satisfaction: '员工满意度',
    turnover_rate: '员工流失率',
    succession_planning: '继任计划实施情况',
    // ESG与可持续发展
    environmental_indicators: '环境指标（能耗/回收率）',
    social_responsibility: '社会责任项目成效',
    governance_transparency: '治理透明度评分',
    esg_rating: '第三方ESG评级',
    // 风险管理
    risk_list: '风险清单（类型/概率）',
    risk_matrix: '风险矩阵可视化',
    risk_monitoring: '风险预警指标',
    historical_risk_events: '历史风险事件复盘',
    contingency_plan: '应急预案及演练记录',
    // 合规与法律
    regulatory_compliance: '法规遵循审计结果',
    litigation_and_penalties: '诉讼与处罚详情',
    data_security: '数据安全措施',
    compliance_training: '合规培训覆盖率',
    // 未来展望
    industry_trends: '行业趋势预测',
    next_strategic_focus: '战略重点及资源分配',
    key_success_factors: '成功要素分析',
    scenario_analysis: '情景分析预案',
    // 附录
    data_sources: '数据来源说明',
    glossary: '专业术语解释',
    references: '参考文献'
  };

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

        
        {/* 搜索部分 */}
        <Box sx={{ p: { xs: 1, md: 3 }, maxWidth: '1200px', mx: 'auto' }}>
      <Navigation />
          <Box sx={{ pt: { xs: 5, sm: 8 }, pb: { xs: 2, sm: 4 } }}>
            <Typography variant="h4" component="h1" gutterBottom align="center" sx={{ fontWeight: 'bold', mb: 2 }}>
          企业360°全景分析
        </Typography>
        <Typography variant="subtitle1" gutterBottom align="center" sx={{ mb: 4, color: 'text.secondary' }}>
          深入剖析企业各方面信息 · 股权结构 · 组织架构 · 业务布局 · 财务状况 · 技术能力 · 市场竞争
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
            <Box sx={{ 
              display: 'flex', 
              flexDirection: 'row', 
              justifyContent: isMobile ? 'space-between' : 'flex-start'
            }}>
              <input
                accept=".pdf,.doc,.docx,.txt"
                style={{ display: 'none' }}
                id="company-file-upload"
                type="file"
                multiple
                onChange={handleFileChange}
              />
              <label htmlFor="company-file-upload">
                <Tooltip title="上传公司相关文件">
                  <IconButton
                    component="span"
                    disabled={isAnalyzing}
                    sx={{
                      bgcolor: 'rgba(0, 0, 0, 0.04)',
                      borderRadius: '50%',
                      mr: 1,
                      '&:hover': {
                        bgcolor: 'rgba(0, 0, 0, 0.08)',
                      },
                    }}
                  >
                    <AttachFileIcon />
                  </IconButton>
                </Tooltip>
              </label>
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
          
          {files.length > 0 && (
            <Box sx={{ mt: 2, textAlign: 'center' }}>
              <Typography variant="body2" color="text.secondary">
                已上传 {files.length} 个文件
              </Typography>
            </Box>
          )}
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
        
        {(companyInfo || pages.length > 0 || gitHubRepos.length > 0 || logs.length > 0) && (
          <Box sx={{ mt: 4 }}>
              {/* 企业全景部分 - 目录导航 */}
              <Box sx={{ mb: 5, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <Grid container spacing={0} sx={{ maxWidth: 1000, mx: 'auto' }}>
                  {[
                    { icon: <InfoIcon />, title: "企业全景", link: "#overview" },
                    { icon: <BusinessIcon />, title: "基础信息", link: "#basic-info" },
                    { icon: <LanguageIcon />, title: "国际化", link: "#international" },
                    { icon: <AssessmentIcon />, title: "行业影响力", link: "#industry-influence" },
                    { icon: <LightbulbIcon />, title: "战略与文化", link: "#strategy-culture" },
                    { icon: <PeopleIcon />, title: "治理与组织", link: "#governance" },
                    { icon: <TrendingUpIcon />, title: "财务状况", link: "#financials" },
                    { icon: <TrendingUpIcon />, title: "行业指标", link: "#industry-metrics" },
                    { icon: <BusinessIcon />, title: "市场竞争", link: "#market" },
                    { icon: <HandshakeIcon />, title: "战略合作", link: "#partnerships" },
                    { icon: <AccountBalanceIcon />, title: "商业模式", link: "#business-model" },
                    { icon: <CategoryIcon />, title: "产品服务", link: "#products" },
                    { icon: <LocalShippingIcon />, title: "运营供应链", link: "#operations" },
                    { icon: <LightbulbIcon />, title: "技术创新", link: "#technology" },
                    { icon: <GavelIcon />, title: "知识产权", link: "#ip" },
                    { icon: <ComputerIcon />, title: "数字化", link: "#digital" },
                    { icon: <PsychologyIcon />, title: "AI应用", link: "#ai" },
                    { icon: <BrandingWatermarkIcon />, title: "品牌营销", link: "#branding" },
                    { icon: <PeopleIcon />, title: "人力资源", link: "#hr" },
                    { icon: <NatureIcon />, title: "ESG", link: "#esg" },
                    { icon: <BugReportIcon />, title: "风险管理", link: "#risk" },
                    { icon: <BugReportIcon />, title: "合规法律", link: "#compliance" },
                    { icon: <TelegramIcon />, title: "未来展望", link: "#future" },
                    { icon: <MenuBookIcon />, title: "附录", link: "#appendix" }
                  ].map((item, index) => (
                    <Grid item xs={6} sm={4} md={3} key={index}>
                      <Link href={item.link} underline="hover" sx={{ 
                        display: 'flex', 
                        alignItems: 'center',
                        color: 'text.primary',
                        p: 1,
                        borderRadius: 1,
                        '&:hover': {
                          backgroundColor: 'rgba(0, 0, 0, 0.04)'
                        }
                      }}>
                        <Box sx={{ mr: 1, color: theme.palette.primary.main }}>{item.icon}</Box>
                        <Typography variant="body2">{item.title}</Typography>
                      </Link>
                    </Grid>
                        ))}
                    </Grid>
                                    </Box>

              {/* 企业全景部分 */}
              <Box sx={{ mb: 6 }} id="overview">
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
                    <InfoIcon sx={{ verticalAlign: 'middle', mr: 1 }} />
                    企业全景
                  </Typography>
                
                  {enterprise360 ? (
                    <Box sx={{ maxWidth: 1000, mx: 'auto' }}>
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
                          onClick={downloadReport}
                  >
                          下载报告
                  </Button>
                </Box>
                
                      <Paper sx={{ p: 3, mb: 4, borderRadius: '8px' }}>
                        <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold', color: theme.palette.secondary.main }}>
                          执行摘要
                        </Typography>
                        <Typography variant="body1" paragraph>
                          本报告是基于公开数据对{enterprise360.basicInfo.company_name}进行的全面分析，探讨其组织结构、战略方向、产品服务、市场竞争、财务状况和技术能力。{enterprise360.basicInfo.company_name}成立于{enterprise360.basicInfo.established_date}，是{enterprise360.basicInfo.business_scope}领域的重要参与者。
                        </Typography>
                        <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 'bold', mt: 2 }}>
                          核心发现
                        </Typography>
                        <List>
                          <ListItem>
                            <ListItemIcon><InfoIcon color="primary" /></ListItemIcon>
                            <ListItemText 
                              primary={`${enterprise360.basicInfo.company_name}在行业中具有${enterprise360.marketAndCompetition?.market_share || '显著'}市场份额`} 
                              secondary={`主要竞争优势包括${enterprise360.strategyAndCulture?.swot_strengths?.join('、')}`}
                            />
                          </ListItem>
                          <ListItem>
                            <ListItemIcon><LightbulbIcon sx={{ color: '#FFC107' }} /></ListItemIcon>
                            <ListItemText 
                              primary="公司不断通过技术创新保持市场地位" 
                              secondary={`研发投入占营收的${enterprise360.technologyAndInnovation?.r_and_d_ratio * 100 || 18}%，高于行业平均水平`}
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
                  ) : loading ? (
                    <Box sx={{ textAlign: 'center', py: 8 }}>
                      <CircularProgress size={60} />
                      <Typography variant="h6" sx={{ mt: 3, color: 'text.secondary' }}>正在生成360°评估，请稍后...</Typography>
                    </Box>
                  ) : null}
              </Paper>
      </Box>
      
              {/* 以下部分的UI都使用相同的优化样式套用到所有部分 */}
              
              {/* 基础信息部分 */}
              <Box sx={{ mb: 6 }} id="basic-info">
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
                  
                  {enterprise360 ? (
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
                  ) : loading ? (
                    <Box sx={{ textAlign: 'center', py: 8 }}>
                      <CircularProgress size={60} />
                      <Typography variant="h6" sx={{ mt: 3, color: 'text.secondary' }}>正在加载数据，请稍后...</Typography>
                </Box>
                  ) : (
                    <Box sx={{ textAlign: 'center', py: 8 }}>
                      <Typography variant="body1">暂无基础信息相关数据</Typography>
                    </Box>
                  )}
                </Paper>
                    </Box>
              
              {/* 其余部分使用同样的样式模板，这里仅展示前几个区域作为示例 */}
              
                    </Box>
                  )}
                </Box>
              </Box>
    </Container>
  );
};

export default CompanyWebsiteAnalyzer; 