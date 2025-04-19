import React from 'react';
import {
    Box,
    Tab,
    Tabs,
    Paper,
    Typography,
    Grid as MuiGrid,
    Card,
    CardContent,
    List,
    ListItem,
    ListItemIcon,
    ListItemText,
    styled,
    Button,
    CircularProgress
} from '@mui/material';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import CompetitorReport from './CompetitorReport';
import { 
    CheckCircleOutline,
    Storage as StorageIcon,
    ErrorOutline as ErrorOutlineIcon,
    SmartToy as SmartToyIcon,
    Psychology as PsychologyIcon,
    AutoFixHigh as AutoFixHighIcon,
    Info as InfoIcon
} from '@mui/icons-material';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
} from 'recharts';
import { CompanySearchResult, AIRecommendation, CompetitorInfo, CompetitorStrategy } from '../services/api';
import { aiSolutionService } from '../services/aiSolutionService';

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
            id={`tabpanel-${index}`}
            {...other}
        >
            {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
        </div>
    );
};

interface Props {
    companyInfo?: CompanySearchResult;
    aiRecommendations?: AIRecommendation[];
    chartData: { name: string; value: number; }[];
}

const MarkdownContent = styled(Box)(({ theme }) => ({
    '& h1': {
        fontSize: '2rem',
        fontWeight: 'bold',
        marginBottom: theme.spacing(3),
        color: theme.palette.primary.main,
        borderBottom: `2px solid ${theme.palette.divider}`,
        paddingBottom: theme.spacing(1)
    },
    '& h2': {
        fontSize: '1.5rem',
        fontWeight: 'bold',
        marginTop: theme.spacing(4),
        marginBottom: theme.spacing(2),
        color: theme.palette.text.primary
    },
    '& h3': {
        fontSize: '1.25rem',
        fontWeight: 'bold',
        marginTop: theme.spacing(3),
        marginBottom: theme.spacing(2),
        color: theme.palette.text.primary
    },
    '& p': {
        marginBottom: theme.spacing(2),
        lineHeight: 1.6,
        color: theme.palette.text.secondary
    },
    '& ul, & ol': {
        marginBottom: theme.spacing(2),
        paddingLeft: theme.spacing(3)
    },
    '& li': {
        marginBottom: theme.spacing(1),
        color: theme.palette.text.secondary
    },
    '& table': {
        width: '100%',
        borderCollapse: 'collapse',
        marginBottom: theme.spacing(2),
        '& th, & td': {
            border: `1px solid ${theme.palette.divider}`,
            padding: theme.spacing(1),
            textAlign: 'left'
        },
        '& th': {
            backgroundColor: theme.palette.background.default,
            fontWeight: 'bold'
        }
    },
    '& blockquote': {
        borderLeft: `4px solid ${theme.palette.primary.main}`,
        margin: theme.spacing(2, 0),
        padding: theme.spacing(1, 2),
        backgroundColor: theme.palette.background.default,
        '& p': {
            margin: 0
        }
    },
    '& code': {
        backgroundColor: theme.palette.background.default,
        padding: theme.spacing(0.5, 1),
        borderRadius: 4,
        fontFamily: 'monospace'
    },
    '& pre': {
        backgroundColor: theme.palette.background.default,
        padding: theme.spacing(2),
        borderRadius: 4,
        overflowX: 'auto',
        '& code': {
            padding: 0,
            backgroundColor: 'transparent'
        }
    }
}));

const ResultTabs: React.FC<Props> = ({ companyInfo, aiRecommendations, chartData }) => {
    const [value, setValue] = React.useState(0);
    const navigate = useNavigate();
    const location = useLocation();
    
    console.log('ResultTabs render:', {
        companyInfo,
        aiRecommendations,
        value,
        locationState: location.state
    });

    // 如果通过路由传递了数据，优先使用路由数据
    const effectiveCompanyInfo = location.state?.companyInfo || companyInfo;
    const effectiveAiRecommendations = location.state?.recommendations || aiRecommendations;

    if (!effectiveCompanyInfo) {
        console.log('No companyInfo, returning null');
        return null;
    }

    const handleOpenSolution = async () => {
        // 查找最近生成的解决方案ID
        const solutionKeys = Object.keys(localStorage).filter(key => key.startsWith('generated_solution_'));
        console.log('找到的解决方案键:', solutionKeys);
        
        if (solutionKeys.length === 0) {
            console.log('没有找到已生成的解决方案，将为当前公司生成新的解决方案');
            
            if (!effectiveCompanyInfo || !effectiveAiRecommendations || effectiveAiRecommendations.length === 0) {
                console.error('没有足够的数据来生成解决方案');
                return;
            }
            
            try {
                // 生成唯一的解决方案ID
                const solutionId = `${effectiveCompanyInfo.name}_${Date.now()}`;
                console.log('生成的solutionId:', solutionId);
                
                // 将解决方案数据保存到localStorage
                const solutionData = {
                    companyInfo: effectiveCompanyInfo,
                    recommendations: effectiveAiRecommendations,
                    generatedAt: new Date().toISOString()
                };
                
                localStorage.setItem(`solution_${solutionId}`, JSON.stringify(solutionData));
                
                // 生成解决方案
                console.log('开始调用AI生成解决方案...');
                const generatedSolution = await aiSolutionService.generateAISolution(
                    effectiveCompanyInfo,
                    effectiveAiRecommendations
                );
                
                if (!generatedSolution) {
                    throw new Error('生成解决方案失败：未获取到生成的解决方案');
                }
                
                console.log('解决方案生成成功:', generatedSolution);
                
                // 保存生成的解决方案
                localStorage.setItem(`generated_solution_${solutionId}`, JSON.stringify(generatedSolution));
                console.log('保存到localStorage的generatedSolution:', generatedSolution);
                
                // 在新标签页打开静态页面
                const staticPageUrl = `/static/${encodeURIComponent(solutionId)}`;
                console.log('打开静态页面的URL:', staticPageUrl);
                window.open(staticPageUrl, '_blank');
                return;
            } catch (error) {
                console.error('生成解决方案失败:', error);
                return;
            }
        }
        
        // 获取最新的解决方案ID
        const latestSolutionKey = solutionKeys.sort().pop();
        if (!latestSolutionKey) {
            console.error('无法获取解决方案ID');
            return;
        }
        
        const solutionId = latestSolutionKey.replace('generated_solution_', '');
        console.log('使用的解决方案ID:', solutionId);
        
        // 验证解决方案数据是否存在
        const solutionData = localStorage.getItem(latestSolutionKey);
        if (!solutionData) {
            console.error('解决方案数据不存在');
            return;
        }
        
        const staticPageUrl = `/static/${encodeURIComponent(solutionId)}`;
        console.log('打开静态页面的URL:', staticPageUrl);
        window.open(staticPageUrl, '_blank');
    };

    // 从 effectiveCompanyInfo 中获取竞品分析数据
    const competitorAnalysis = effectiveCompanyInfo.competitorAnalysis;

    return (
        <Paper 
            sx={{ 
                width: '100%',
                borderRadius: '12px',
                overflow: 'hidden',
                boxShadow: '0 1px 6px rgba(32,33,36,.28)'
            }}
        >
            <Tabs
                value={value}
                onChange={(_, newValue) => setValue(newValue)}
                centered
            >
                <Tab label="企业画像" />
                <Tab label="AI业务需求" />
                <Tab label="AI场景建议" />
                <Tab label="AI平台" />
            </Tabs>

            <TabPanel value={value} index={0}>
                <MuiGrid container spacing={3}>
                    <MuiGrid item xs={12} md={6}>
                        <Card sx={{ bgcolor: '#fff', height: '100%' }}>
                            <CardContent>
                                <Typography variant="h5" gutterBottom sx={{ fontWeight: 'bold', color: '#1a73e8', mb: 2 }}>
                                    {effectiveCompanyInfo.name}
                                </Typography>
                                <Typography variant="body1" paragraph sx={{ color: '#202124', mb: 3 }}>
                                    {effectiveCompanyInfo.description}
                                </Typography>
                                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
                                    <Box>
                                        <Typography variant="subtitle2" color="textSecondary" gutterBottom>
                                            所属行业
                                        </Typography>
                                        <Typography variant="body2" sx={{ color: '#3c4043', fontWeight: 500 }}>
                                            {effectiveCompanyInfo.industry || '暂无数据'}
                                        </Typography>
                                    </Box>
                                    <Box>
                                        <Typography variant="subtitle2" color="textSecondary" gutterBottom>
                                            企业规模
                                        </Typography>
                                        <Typography variant="body2" sx={{ color: '#3c4043', fontWeight: 500 }}>
                                            {effectiveCompanyInfo.size} ({effectiveCompanyInfo.employeeCount} 人)
                                        </Typography>
                                    </Box>
                                    <Box>
                                        <Typography variant="subtitle2" color="textSecondary" gutterBottom>
                                            创立时间
                                        </Typography>
                                        <Typography variant="body2" sx={{ color: '#3c4043', fontWeight: 500 }}>
                                            {effectiveCompanyInfo.founded}
                                        </Typography>
                                    </Box>
                                    <Box>
                                        <Typography variant="subtitle2" color="textSecondary" gutterBottom>
                                            创始人/董事长
                                        </Typography>
                                        <Typography variant="body2" sx={{ color: '#3c4043', fontWeight: 500 }}>
                                            {effectiveCompanyInfo.founder?.name || '暂无数据'}
                                        </Typography>
                                        {effectiveCompanyInfo.founder?.background && (
                                            <Typography variant="body2" sx={{ color: '#3c4043', mt: 1 }}>
                                                {effectiveCompanyInfo.founder.background}
                                            </Typography>
                                        )}
                                        {effectiveCompanyInfo.founder?.views && effectiveCompanyInfo.founder.views.length > 0 && (
                                            <Box sx={{ mt: 1 }}>
                                                <Typography variant="subtitle2" color="textSecondary" gutterBottom>
                                                    观点
                                                </Typography>
                                                {effectiveCompanyInfo.founder.views.map((view: string, index: number) => (
                                                    <Typography key={index} variant="body2" sx={{ color: '#3c4043', mb: 1 }}>
                                                        • {view}
                                                    </Typography>
                                                ))}
                                            </Box>
                                        )}
                                    </Box>
                                    <Box>
                                        <Typography variant="subtitle2" color="textSecondary" gutterBottom>
                                            官方网站
                                        </Typography>
                                        <Typography variant="body2" sx={{ mb: 3 }}>
                                                <a 
                                                 href={effectiveCompanyInfo.website} 
                                                    target="_blank" 
                                                    rel="noopener noreferrer"
                                                >
                                                    {effectiveCompanyInfo.website}
                                                </a>
                                         </Typography>
                                    </Box>
                                </Box>
                            </CardContent>
                        </Card>
                    </MuiGrid>
                    <MuiGrid item xs={12} md={6}>
                        <Card>
                            <CardContent>
                                <Typography variant="h6" gutterBottom>
                                    数字化潜力评估
                                </Typography>
                                <Box sx={{ height: 300 }}>
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={chartData}>
                                            <CartesianGrid strokeDasharray="3 3" />
                                            <XAxis dataKey="name" />
                                            <YAxis />
                                            <Tooltip />
                                            <Bar dataKey="value" fill="#8884d8" />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </Box>
                            </CardContent>
                        </Card>
                    </MuiGrid>
                </MuiGrid>
            </TabPanel>
            <TabPanel value={value} index={1}>
                <MuiGrid container spacing={3}>
                    <MuiGrid item xs={12} md={6}>
                        <Card sx={{ height: '100%' }}>
                            <CardContent>
                                <Typography variant="h6" gutterBottom color="primary" sx={{ fontWeight: 'bold', mb: 3 }}>
                                    业务核心痛点
                                </Typography>
                                <List>
                                    {Array.isArray(effectiveCompanyInfo?.businessPainPoints) 
                                        ? effectiveCompanyInfo.businessPainPoints.map((need: string, index: number) => (
                                            <ListItem key={index}>
                                                <ListItemIcon>
                                                    <ErrorOutlineIcon color="error" />
                                                </ListItemIcon>
                                                <ListItemText 
                                                    primary={need}
                                                    sx={{
                                                        '& .MuiListItemText-primary': {
                                                            color: 'text.primary'
                                                        }
                                                    }}
                                                />
                                            </ListItem>
                                        ))
                                        : (
                                            <ListItem>
                                                <ListItemIcon>
                                                    <InfoIcon color="disabled" />
                                                </ListItemIcon>
                                                <ListItemText 
                                                    primary="暂无业务核心痛点"
                                                    sx={{
                                                        '& .MuiListItemText-primary': {
                                                            color: 'text.secondary'
                                                        }
                                                    }}
                                                />
                                            </ListItem>
                                        )
                                    }
                                </List>
                            </CardContent>
                        </Card>
                    </MuiGrid>
                    <MuiGrid item xs={12} md={6}>
                        <Card sx={{ height: '100%' }}>
                            <CardContent>
                                <Typography variant="h6" gutterBottom color="primary" sx={{ fontWeight: 'bold', mb: 3 }}>
                                    AI 数字化需求
                                </Typography>
                                <List>
                                    {Array.isArray(effectiveCompanyInfo?.aiDigitalNeeds) 
                                        ? effectiveCompanyInfo.aiDigitalNeeds.map((need: string, index: number) => (
                                            <ListItem key={index}>
                                                <ListItemIcon>
                                                    <SmartToyIcon color="primary" />
                                                </ListItemIcon>
                                                <ListItemText 
                                                    primary={need}
                                                    sx={{
                                                        '& .MuiListItemText-primary': {
                                                            color: 'text.primary'
                                                        }
                                                    }}
                                                />
                                            </ListItem>
                                        ))
                                        : (
                                            <ListItem>
                                                <ListItemIcon>
                                                    <InfoIcon color="disabled" />
                                                </ListItemIcon>
                                                <ListItemText 
                                                    primary="暂无 AI 数字化需求"
                                                    sx={{
                                                        '& .MuiListItemText-primary': {
                                                            color: 'text.secondary'
                                                        }
                                                    }}
                                                />
                                            </ListItem>
                                        )
                                    }
                                </List>
                            </CardContent>
                        </Card>
                    </MuiGrid>
                </MuiGrid>
            </TabPanel> 
            <TabPanel value={value} index={2}>
                <MuiGrid container spacing={3}>
                    {effectiveAiRecommendations?.map((rec: AIRecommendation, index: number) => (
                        <MuiGrid item xs={12} md={4} key={index}>
                            <Card 
                                sx={{
                                    height: '100%',
                                    bgcolor: '#fff',
                                    transition: 'transform 0.2s ease-in-out, box-shadow 0.2s ease-in-out',
                                    '&:hover': {
                                        transform: 'translateY(-4px)',
                                        boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
                                    }
                                }}
                            >
                                <CardContent>
                                    <Box sx={{ mb: 3 }}>
                                        <Typography variant="h6" gutterBottom sx={{ color: '#1a73e8', fontWeight: 'bold' }}>
                                            {rec.scenario}
                                        </Typography>
                                        <Typography variant="body1" sx={{ color: '#3c4043' }}>
                                            {rec.solution}
                                        </Typography>
                                    </Box>

                                    <Box sx={{ mb: 3 }}>
                                        <Typography variant="subtitle2" gutterBottom sx={{ color: '#202124', fontWeight: 'bold' }}>
                                            预期收益
                                        </Typography>
                                        <List sx={{ py: 0 }}>
                                            {rec.benefits.map((benefit: string, i: number) => (
                                                <ListItem key={i} sx={{ py: 0.5 }}>
                                                    <ListItemIcon sx={{ minWidth: 36 }}>
                                                        <CheckCircleOutline sx={{ color: '#34a853' }} />
                                                    </ListItemIcon>
                                                    <ListItemText 
                                                        primary={benefit}
                                                        primaryTypographyProps={{
                                                            variant: 'body2',
                                                            sx: { color: '#3c4043' }
                                                        }}
                                                    />
                                                </ListItem>
                                            ))}
                                        </List>
                                    </Box>

                                    <Box>
                                        <Typography variant="subtitle2" gutterBottom sx={{ color: '#202124', fontWeight: 'bold' }}>
                                            实施建议
                                        </Typography>
                                        <Typography variant="body2" sx={{ color: '#3c4043' }}>
                                            {rec.implementation}
                                        </Typography>
                                    </Box>

                                </CardContent>
                            </Card>
                        </MuiGrid>
                    ))}
                </MuiGrid>
            </TabPanel>

            <TabPanel value={value} index={3}>
                <MuiGrid container spacing={3}>
                    <MuiGrid item xs={12}>
                        <Card sx={{ bgcolor: '#fff' }}>
                            <CardContent>
                                <Typography
                                    variant="h4"
                                    component="h1"
                                    sx={{
                                        mb: 4,
                                        color: 'primary.main',
                                        cursor: 'pointer',
                                        '&:hover': {
                                            textDecoration: 'underline',
                                            color: 'primary.dark'
                                        }
                                    }}
                                    onClick={handleOpenSolution}
                                >
                                    {effectiveCompanyInfo.name} AI提质增效平台
                                </Typography>
                                <MuiGrid container spacing={3}>
                                    <MuiGrid item xs={12} md={4}>
                                        <Card 
                                            variant="outlined" 
                                            sx={{ 
                                                height: '100%',
                                                transition: 'all 0.2s ease-in-out',
                                                '&:hover': {
                                                    borderColor: '#1a73e8',
                                                    bgcolor: '#f8f9fa'
                                                }
                                            }}
                                        >
                                            <CardContent>
                                                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                                                    <Box
                                                        sx={{
                                                            width: 40,
                                                            height: 40,
                                                            borderRadius: '8px',
                                                            bgcolor: '#e8f0fe',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'center',
                                                            mr: 2
                                                        }}
                                                    >
                                                        <StorageIcon sx={{ color: '#1a73e8' }} />
                                                    </Box>
                                                    <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#202124' }}>
                                                        数据处理
                                                    </Typography>
                                                </Box>
                                                <Typography variant="body2" sx={{ color: '#3c4043' }}>
                                                    自动化数据收集、清洗和标注流程
                                                </Typography>
                                            </CardContent>
                                        </Card>
                                    </MuiGrid>
                                    <MuiGrid item xs={12} md={4}>
                                        <Card 
                                            variant="outlined"
                                            sx={{ 
                                                height: '100%',
                                                transition: 'all 0.2s ease-in-out',
                                                '&:hover': {
                                                    borderColor: '#1a73e8',
                                                    bgcolor: '#f8f9fa'
                                                }
                                            }}
                                        >
                                            <CardContent>
                                                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                                                    <Box
                                                        sx={{
                                                            width: 40,
                                                            height: 40,
                                                            borderRadius: '8px',
                                                            bgcolor: '#e8f0fe',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'center',
                                                            mr: 2
                                                        }}
                                                    >
                                                        <PsychologyIcon sx={{ color: '#1a73e8' }} />
                                                    </Box>
                                                    <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#202124' }}>
                                                        模型训练
                                                    </Typography>
                                                </Box>
                                                <Typography variant="body2" sx={{ color: '#3c4043' }}>
                                                    定制化AI模型训练和优化
                                                </Typography>
                                            </CardContent>
                                        </Card>
                                    </MuiGrid>
                                    <MuiGrid item xs={12} md={4}>
                                        <Card 
                                            variant="outlined"
                                            sx={{ 
                                                height: '100%',
                                                transition: 'all 0.2s ease-in-out',
                                                '&:hover': {
                                                    borderColor: '#1a73e8',
                                                    bgcolor: '#f8f9fa'
                                                }
                                            }}
                                        >
                                            <CardContent>
                                                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                                                    <Box
                                                        sx={{
                                                            width: 40,
                                                            height: 40,
                                                            borderRadius: '8px',
                                                            bgcolor: '#e8f0fe',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'center',
                                                            mr: 2
                                                        }}
                                                    >
                                                        <AutoFixHighIcon sx={{ color: '#1a73e8' }} />
                                                    </Box>
                                                    <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#202124' }}>
                                                        智能优化
                                                    </Typography>
                                                </Box>
                                                <Typography variant="body2" sx={{ color: '#3c4043' }}>
                                                    持续监控和优化系统性能，自动调整参数
                                                </Typography>
                                            </CardContent>
                                        </Card>
                                    </MuiGrid>
                                    <MuiGrid item xs={12} md={4}>
                                        <Card variant="outlined">
                                            <CardContent>
                                                <Typography variant="h6">业务集成</Typography>
                                                <Typography variant="body2">
                                                    无缝对接现有业务系统
                                                </Typography>
                                            </CardContent>
                                        </Card>
                                    </MuiGrid>
                                </MuiGrid>
                            </CardContent>
                        </Card>
                    </MuiGrid>
                </MuiGrid>
            </TabPanel>
        </Paper>
    );
};

export default ResultTabs;    