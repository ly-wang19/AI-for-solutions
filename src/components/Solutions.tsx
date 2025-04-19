import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import CompanySearch from './CompanySearch';
import ResultTabs from './ResultTabs';
import Navigation from './Navigation';
import { CompanySearchResult, AIRecommendation } from '../services/api';
import api from '../services/api';
import CloudDownloadIcon from '@mui/icons-material/CloudDownload';
import ShareIcon from '@mui/icons-material/Share';
import SaveIcon from '@mui/icons-material/Save';
import SupportAgentIcon from '@mui/icons-material/SupportAgent';
import { 
    Box, 
    Container, 
    Typography, 
    Grid, 
    Paper, 
    Button, 
    Stack,
    useTheme,
    useMediaQuery,
    Divider,
    Fade,
    Grow,
    Card,
    CardContent,
    Snackbar,
    Alert
} from '@mui/material';

const Solutions = () => {
    const [isWordLoading, setIsWordLoading] = useState(false);
    const [isPPTLoading, setIsPPTLoading] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [companyInfo, setCompanyInfo] = useState<CompanySearchResult | null>(null);
    const [aiRecommendations, setAiRecommendations] = useState<AIRecommendation[]>([]);
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' as 'success' | 'error' });
    const [currentStep, setCurrentStep] = useState(0);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const navigate = useNavigate();
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('md'));
    // Mock chart data for visualization
    const chartData = [
        { name: '效率提升', value: 85 },
        { name: '成本节约', value: 75 },
        { name: '质量改进', value: 90 },
        { name: '创新能力', value: 80 }
    ];

    const handleSearch = async (query: string, files: File[]) => {
        setIsAnalyzing(true);
        setCurrentStep(0);
        try {
            // 获取公司信息
            setCurrentStep(0);
            const companyData = await api.companyData.searchCompany(query, files);
            setCompanyInfo(companyData);
            
            // 分析业务需求
            setCurrentStep(1);
            await new Promise(resolve => setTimeout(resolve, 1000)); // 添加延迟以展示进度
            
            // 生成竞品分析
            setCurrentStep(2);
            await new Promise(resolve => setTimeout(resolve, 1000)); // 添加延迟以展示进度
            
            // 获取 AI 推荐
            setCurrentStep(3);
            const recommendations = await api.recommendations.getAIRecommendations(companyData);
            setAiRecommendations(recommendations);
            
        } catch (error) {
            console.error('Error during search:', error);
            setSnackbar({
                open: true,
                message: '分析过程中发生错误，请重试',
                severity: 'error'
            });
        } finally {
            setIsAnalyzing(false);
            setCurrentStep(0);
        }
    };

    const handleShare = () => {
        if (companyInfo && aiRecommendations) {
            const shareData = {
                name: companyInfo.name,
                description: companyInfo.description,
                businessPainPoints: companyInfo.businessPainPoints,
                aiDigitalNeeds: companyInfo.aiDigitalNeeds,
                aiSolutions: aiRecommendations,
                implementation: [
                    {
                        title: '需求分析与规划',
                        description: '深入分析企业现状和AI需求',
                        tasks: ['业务流程梳理', 'AI应用场景识别', '技术方案设计']
                    },
                    {
                        title: '系统开发与集成',
                        description: '开发和部署AI解决方案',
                        tasks: ['AI模型开发', '系统集成', '用户界面开发']
                    },
                    {
                        title: '部署与优化',
                        description: '系统上线和持续优化',
                        tasks: ['系统部署', '人员培训', '效果评估与优化']
                    }
                ],
                benefits: [
                    {
                        title: '效率提升',
                        value: '50%+',
                        description: '业务流程自动化带来的效率提升'
                    },
                    {
                        title: '成本节省',
                        value: '30%+',
                        description: '人力成本和运营成本的降低'
                    },
                    {
                        title: '收入增长',
                        value: '20%+',
                        description: 'AI赋能带来的业务增长'
                    }
                ]
            };
            
            const encodedData = encodeURIComponent(JSON.stringify(shareData));
            window.open(`/static?data=${encodedData}`, '_blank');
        }
    };

    const handleExportWord = async () => {
        if (!companyInfo || !aiRecommendations) return;
        
        try {
            setIsWordLoading(true);
            const response = await api.export.exportToWord(companyInfo, aiRecommendations);
            
            // 检查响应类型
            if (response.data instanceof Blob) {
                const url = window.URL.createObjectURL(response.data);
                const link = document.createElement('a');
                link.href = url;
                link.setAttribute('download', `${companyInfo.name}_AI解决方案.docx`);
                document.body.appendChild(link);
                link.click();
                link.remove();
                window.URL.revokeObjectURL(url);
                setSnackbar({ open: true, message: 'Word文档导出成功', severity: 'success' });
            } else {
                throw new Error('导出格式错误');
            }
        } catch (error) {
            console.error('导出Word失败:', error);
            setSnackbar({ open: true, message: '导出Word失败，请重试', severity: 'error' });
        } finally {
            setIsWordLoading(false);
        }
    };

    const handleExportPPT = async () => {
        if (!companyInfo || !aiRecommendations) return;
        
        try {
            setIsPPTLoading(true);
            const response = await api.export.exportToPPT(companyInfo, aiRecommendations);
            
            // 检查响应类型
            if (response.data instanceof Blob) {
                const url = window.URL.createObjectURL(response.data);
                const link = document.createElement('a');
                link.href = url;
                link.setAttribute('download', `${companyInfo.name}_AI解决方案.pptx`);
                document.body.appendChild(link);
                link.click();
                link.remove();
                window.URL.revokeObjectURL(url);
                setSnackbar({ open: true, message: 'PPT导出成功', severity: 'success' });
            } else {
                throw new Error('导出格式错误');
            }
        } catch (error) {
            console.error('导出PPT失败:', error);
            setSnackbar({ 
                open: true, 
                message: '导出PPT失败，请重试', 
                severity: 'error' 
            });
        } finally {
            setIsPPTLoading(false);
        }
    };

    return (
        <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
            <Navigation />
            <Box sx={{ pt: { xs: 10, sm: 12 }, pb: { xs: 4, sm: 6 } }}>
                <Container maxWidth="lg">
                    <Fade in timeout={800}>
                        <Box sx={{ mb: { xs: 4, sm: 6 }, textAlign: 'center' }}>
                            <Typography 
                                variant={isMobile ? 'h5' : 'h4'} 
                                gutterBottom
                                sx={{ fontWeight: 600, color: theme.palette.text.primary }}
                            >
                                Enterprise AI Navigator
                            </Typography>
                            <Typography 
                                variant="subtitle1" 
                                color="text.secondary"
                                sx={{ maxWidth: 700, mx: 'auto', mt: 2, fontWeight: 300, px: { xs: 2, sm: 0 } }}
                            >
                                企业级AI解决方案智能导航系统
                            </Typography>
                        </Box>
                    </Fade>

                    <Grid container spacing={isMobile ? 2 : 4}>
                        <Grid item xs={12}>
                            <Grow in timeout={1000}>
                                <Box 
                                    sx={{ 
                                        p: { xs: 2, sm: 4 },
                                        borderRadius: 2,
                                        background: `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${theme.palette.grey[50]} 100%)`,
                                        boxShadow: theme.shadows[2]
                                    }}
                                >
                                    <CompanySearch 
                                        onSearch={handleSearch}
                                        isLoading={isAnalyzing}
                                        searchQuery={searchQuery}
                                        setSearchQuery={setSearchQuery}
                                        currentStep={currentStep}
                                    />
                                </Box>
                            </Grow>
                        </Grid>

                        {companyInfo && (
                            <Grid item xs={12}>
                                <Grow in timeout={1200}>
                                    <Box 
                                        sx={{ 
                                            p: { xs: 2, sm: 4 },
                                            borderRadius: 2,
                                            background: `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${theme.palette.grey[50]} 100%)`,
                                            boxShadow: theme.shadows[2]
                                        }}
                                    >
                                        <ResultTabs 
                                            companyInfo={companyInfo} 
                                            aiRecommendations={aiRecommendations}
                                        />
                                    </Box>
                                </Grow>
                            </Grid>
                        )}

                        {aiRecommendations.length > 0 && (
                            <Grid item xs={12}>
                                <Grow in timeout={1400}>
                                    <Box 
                                        sx={{ 
                                            p: { xs: 2, sm: 4 },
                                            borderRadius: 2,
                                            background: `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${theme.palette.grey[50]} 100%)`,
                                            boxShadow: theme.shadows[2]
                                        }}
                                    >
                                        <Typography variant={isMobile ? 'h6' : 'h5'} sx={{ mb: 2, fontWeight: 600 }}>
                                            解决方案导出
                                        </Typography>
                                        <Divider sx={{ mb: 3 }} />
                                        
                                        <Stack 
                                            direction={isMobile ? 'column' : 'row'} 
                                            spacing={isMobile ? 2 : 3} 
                                            sx={{ 
                                                mb: 4, 
                                                justifyContent: 'center', 
                                                alignItems: 'center',
                                                flexWrap: isMobile ? 'nowrap' : 'wrap'
                                            }}
                                        >
                                            <Button
                                                variant="contained"
                                                color="primary"
                                                startIcon={<CloudDownloadIcon />}
                                                onClick={handleExportWord}
                                                disabled={isWordLoading}
                                                fullWidth={isMobile}
                                                sx={{
                                                    py: 1.5,
                                                    fontWeight: 600,
                                                    width: isMobile ? '100%' : 'auto',
                                                }}
                                            >
                                                {isWordLoading ? '正在导出...' : '导出Word文档'}
                                            </Button>
                                            
                                            <Button
                                                variant="contained"
                                                color="secondary"
                                                startIcon={<CloudDownloadIcon />}
                                                onClick={handleExportPPT}
                                                disabled={isPPTLoading}
                                                fullWidth={isMobile}
                                                sx={{
                                                    py: 1.5,
                                                    fontWeight: 600,
                                                    width: isMobile ? '100%' : 'auto',
                                                }}
                                            >
                                                {isPPTLoading ? '正在导出...' : '导出PPT演示'}
                                            </Button>
                                            
                                            <Button
                                                variant="outlined"
                                                color="primary"
                                                startIcon={<ShareIcon />}
                                                onClick={handleShare}
                                                fullWidth={isMobile}
                                                sx={{
                                                    py: 1.5,
                                                    fontWeight: 600,
                                                    width: isMobile ? '100%' : 'auto',
                                                }}
                                            >
                                                分享解决方案
                                            </Button>
                                            
                                            <Button
                                                variant="outlined"
                                                color="secondary"
                                                startIcon={<SupportAgentIcon />}
                                                onClick={() => navigate('/contact')}
                                                fullWidth={isMobile}
                                                sx={{
                                                    py: 1.5,
                                                    fontWeight: 600,
                                                    width: isMobile ? '100%' : 'auto',
                                                }}
                                            >
                                                咨询专家
                                            </Button>
                                        </Stack>
                                    </Box>
                                </Grow>
                            </Grid>
                        )}
                    </Grid>
                </Container>
            </Box>

            <Snackbar 
                open={snackbar.open} 
                autoHideDuration={6000} 
                onClose={() => setSnackbar(prev => ({ ...prev, open: false }))}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
            >
                <Alert 
                    onClose={() => setSnackbar(prev => ({ ...prev, open: false }))} 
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

export default Solutions;    