import React, { useEffect, useState, useRef } from 'react';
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
    const solutionGeneratedRef = useRef(false);
    const [generatingSolution, setGeneratingSolution] = useState(false);
    const [waitForSearch, setWaitForSearch] = useState(false);
    
    console.log('ResultTabs render:', {
        companyInfo,
        aiRecommendations,
        value,
        locationState: location.state
    });

    // 如果通过路由传递了数据，优先使用路由数据
    const effectiveCompanyInfo = location.state?.companyInfo || companyInfo;
    const effectiveAiRecommendations = location.state?.recommendations || aiRecommendations;

    // 生成解决方案的防抖函数
    const generateSolutionDebounced = useRef(
        (async (companyInfo: CompanySearchResult, recommendations: AIRecommendation[]) => {
            // 防止重复生成
            if (solutionGeneratedRef.current || generatingSolution) {
                console.log('已经生成过解决方案或正在生成中，不再重复生成');
                return;
            }

            try {
                console.log('开始生成解决方案');
                setGeneratingSolution(true);
                
                // 创建新的解决方案ID
                const companyName = companyInfo.name;
                const currentTimestamp = Date.now();
                const solutionId = `${companyName}_${currentTimestamp}`;
                console.log('为公司生成的新解决方案ID:', solutionId);
                
                // 清理旧的解决方案，避免使用错误的公司数据
                cleanupOldSolutions(companyName);
                
                // 保存基础数据
                const solutionData = {
                    companyInfo: companyInfo,
                    recommendations: recommendations,
                    generatedAt: new Date().toISOString()
                };
                
                localStorage.setItem(`solution_${solutionId}`, JSON.stringify(solutionData));
                
                // 生成解决方案
                console.log('开始调用AI生成解决方案...');
                const generatedSolution = await aiSolutionService.generateAISolution(
                    companyInfo,
                    recommendations
                );
                
                if (!generatedSolution) {
                    throw new Error('生成解决方案失败：未获取到生成的解决方案');
                }
                
                console.log('解决方案生成成功:', generatedSolution);
                
                // 保存生成的解决方案
                localStorage.setItem(`generated_solution_${solutionId}`, JSON.stringify(generatedSolution));
                console.log('保存到localStorage的generatedSolution:', generatedSolution);
                
                // 设置标记表示解决方案已生成
                solutionGeneratedRef.current = true;
                
                // 设置等待搜索完成的标记
                setWaitForSearch(true);
                
                // 确保localStorage写入完成
                await new Promise(resolve => setTimeout(resolve, 500));
                
                // 在新标签页打开静态页面
                const staticPageUrl = `/static/${encodeURIComponent(solutionId)}`;
                console.log('打开静态页面的URL:', staticPageUrl);
                
                // 使用window.location而不是window.open，确保数据正确传递
                // 或者直接在当前页面打开，而不是新标签页
                window.open(staticPageUrl, '_blank');
                
                // 模拟等待搜索报告生成完成
                setTimeout(() => {
                    console.log('搜索报告生成完成');
                    setWaitForSearch(false);
                }, 5000);
            } catch (error) {
                console.error('生成解决方案失败:', error);
                // 如果生成失败，重置标记以便于下次重试
                solutionGeneratedRef.current = false;
            } finally {
                setGeneratingSolution(false);
            }
        })
    ).current;

    // 自动生成平台的逻辑
    useEffect(() => {
        // 确保有有效数据
        if (!effectiveCompanyInfo || !effectiveAiRecommendations || effectiveAiRecommendations.length === 0) {
            console.log('没有足够的数据来自动生成解决方案');
            return;
        }
        
        // 检查是否已经有解决方案
        // 查找当前公司的最近生成的解决方案ID
        const companyName = effectiveCompanyInfo.name;
        const companyPrefix = `generated_solution_${companyName}_`;
        const solutionKeys = Object.keys(localStorage)
            .filter(key => key.startsWith(companyPrefix))
            .sort()
            .reverse(); // 按时间倒序
        
        // 已有解决方案，不再生成
        if (solutionKeys.length > 0) {
            console.log(`发现公司 ${companyName} 已有解决方案，跳过自动生成`);
            // 标记为已生成，避免重复生成
            solutionGeneratedRef.current = true;
            return;
        }
        
        // 防抖调用生成函数
        const timer = setTimeout(() => {
            if (!solutionGeneratedRef.current && !generatingSolution) {
                generateSolutionDebounced(effectiveCompanyInfo, effectiveAiRecommendations);
            }
        }, 500);
        
        return () => clearTimeout(timer);
    }, [effectiveCompanyInfo, effectiveAiRecommendations, generateSolutionDebounced, generatingSolution]);

    // 清理旧的解决方案，确保只保留当前公司的最新解决方案
    const cleanupOldSolutions = (companyName: string) => {
        try {
            // 防止清理其他公司的解决方案
            if (!companyName) return;
            
            console.log(`清理公司 ${companyName} 的旧解决方案...`);
            
            // 查找所有解决方案
            const allKeys = Object.keys(localStorage);
            
            // 筛选出当前公司的解决方案
            const companyPrefix = `generated_solution_${companyName}_`;
            const companyBasicPrefix = `solution_${companyName}_`;
            
            // 保留最新的5个解决方案，删除更早的
            const companyGeneratedSolutions = allKeys.filter(key => 
                key.startsWith(companyPrefix)
            ).sort().reverse();
            
            const companyBasicSolutions = allKeys.filter(key => 
                key.startsWith(companyBasicPrefix)
            ).sort().reverse();
            
            if (companyGeneratedSolutions.length > 5) {
                const toDelete = companyGeneratedSolutions.slice(5);
                console.log(`删除${toDelete.length}个旧的生成解决方案`, toDelete);
                toDelete.forEach(key => localStorage.removeItem(key));
            }
            
            if (companyBasicSolutions.length > 5) {
                const toDelete = companyBasicSolutions.slice(5);
                console.log(`删除${toDelete.length}个旧的基础解决方案`, toDelete);
                toDelete.forEach(key => localStorage.removeItem(key));
            }
        } catch (error) {
            console.error('清理旧解决方案出错:', error);
        }
    };

    if (!effectiveCompanyInfo) {
        console.log('No companyInfo, returning null');
        return null;
    }

    const handleOpenSolution = async () => {
        // 防止重复点击导致多次生成
        if (generatingSolution || waitForSearch) {
            console.log('正在生成解决方案或等待搜索报告完成，请稍候...');
            return;
        }
        
        // 如果没有有效的公司信息，不继续处理
        if (!effectiveCompanyInfo || !effectiveCompanyInfo.name) {
            console.error('缺少公司信息，无法打开解决方案');
            return;
        }
        
        const companyName = effectiveCompanyInfo.name;
        
        // 查找当前公司的最近生成的解决方案ID
        const companyPrefix = `generated_solution_${companyName}_`;
        const solutionKeys = Object.keys(localStorage)
            .filter(key => key.startsWith(companyPrefix))
            .sort()
            .reverse(); // 按时间倒序
            
        console.log(`找到公司 ${companyName} 的解决方案键:`, solutionKeys);
        
        if (solutionKeys.length > 0) {
            // 获取最新的解决方案ID
            const latestSolutionKey = solutionKeys[0]; // 取最新的一个
            const existingSolutionId = latestSolutionKey.replace('generated_solution_', '');
            console.log(`使用公司 ${companyName} 的现有解决方案ID:`, existingSolutionId);
            
            // 验证解决方案数据是否存在
            const solutionData = localStorage.getItem(latestSolutionKey);
            if (solutionData) {
                // 确保localStorage数据已写入
                await new Promise(resolve => setTimeout(resolve, 300));
                
                const staticPageUrl = `/static/${encodeURIComponent(existingSolutionId)}`;
                console.log('打开静态页面的URL:', staticPageUrl);
                window.open(staticPageUrl, '_blank');
                return;
            }
        }
        
        // 如果没有找到有效的解决方案，生成新的
        if (!effectiveCompanyInfo || !effectiveAiRecommendations || effectiveAiRecommendations.length === 0) {
            console.error('没有足够的数据来生成解决方案');
            return;
        }
        
        // 使用防抖函数生成解决方案
        generateSolutionDebounced(effectiveCompanyInfo, effectiveAiRecommendations);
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
                                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                                    <Typography
                                        variant="h4"
                                        component="h1"
                                        sx={{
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
                                    <Button 
                                        variant="contained" 
                                        onClick={handleOpenSolution}
                                        disabled={generatingSolution || waitForSearch}
                                        startIcon={(generatingSolution || waitForSearch) ? <CircularProgress size={20} /> : null}
                                    >
                                        {generatingSolution ? '生成中...' : waitForSearch ? '搜索报告生成中...' : '查看解决方案'}
                                    </Button>
                                </Box>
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