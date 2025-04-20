import { useEffect, useState } from 'react';
import { useLocation, useParams } from 'react-router-dom';
import { 
    Box, 
    Container, 
    Typography, 
    Paper, 
    Grid, 
    Card, 
    CardContent, 
    Chip,
    Divider,
    useTheme,
    useMediaQuery,
    CircularProgress,
    List,
    ListItem,
    ListItemIcon,
    ListItemText,
    Button
} from '@mui/material';
import { Timeline, TimelineItem, TimelineSeparator, TimelineConnector, TimelineDot, TimelineContent } from '@mui/lab';
import { styled } from '@mui/material/styles';
import BusinessIcon from '@mui/icons-material/Business';
import LightbulbIcon from '@mui/icons-material/Lightbulb';
import TimelineIcon from '@mui/icons-material/Timeline';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import AssessmentIcon from '@mui/icons-material/Assessment';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import CheckCircleOutline from '@mui/icons-material/CheckCircleOutline';
import ErrorOutline from '@mui/icons-material/ErrorOutline';
import LinkIcon from '@mui/icons-material/Link';
import PersonIcon from '@mui/icons-material/Person';
import BuildIcon from '@mui/icons-material/Build';
import { CompanyAISolution } from '../services/aiSolutionService';
import { aiSolutionService } from '../services/aiSolutionService';
import { CompanySearchResult, AIRecommendation } from '../services/api';

interface PainPoint {
    title: string;
    description: string;
}

interface Solution {
    scenario: string;
    solution: string;
    benefits: string[];
    implementation: string;
    detailedImplementation?: {
        phases: { title: string; timeline: string; description: string }[];
        platformDesign: { architecture: string; components: { name: string; description: string; technologies: string[] }[] };
        mvp: { timeline: string; features: string[]; resources: { team: string[]; budget: string; tools: string[] } };
    };
}

interface Implementation {
    title: string;
    description: string;
    tasks: string[];
}

interface Benefit {
    title: string;
    value: string;
    description: string;
}

interface CompanyData {
    name: string;
    description: string;
    painPoints: PainPoint[];
    aiSolutions: Solution[];
    implementation: Implementation[];
    benefits: Benefit[];
}

interface LocationState {
    companyInfo: CompanySearchResult;
    recommendations: AIRecommendation[];
}

const HeaderBox = styled(Box)(({ theme }) => ({
    background: `linear-gradient(135deg, 
        ${theme.palette.primary.dark} 0%,
        ${theme.palette.primary.main} 50%,
        ${theme.palette.primary.light} 100%
    )`,
    color: 'white',
    padding: theme.spacing(12, 0),
    position: 'relative',
    overflow: 'hidden',
    minHeight: '40vh',
    display: 'flex',
    alignItems: 'center',
    '&::before': {
        content: '""',
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'url("/pattern.svg")',
        opacity: 0.1,
        pointerEvents: 'none'
    }
}));

const SectionBox = styled(Box)(({ theme }) => ({
    padding: theme.spacing(8, 0),
    backgroundColor: theme.palette.background.default,
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    position: 'relative',
    '&:nth-of-type(even)': {
        backgroundColor: theme.palette.background.paper
    }
}));

const SectionHeader = styled(Typography)(({ theme }) => ({
    marginBottom: theme.spacing(6),
    position: 'relative',
    '&::after': {
        content: '""',
        position: 'absolute',
        bottom: -theme.spacing(2),
        left: '50%',
        transform: 'translateX(-50%)',
        width: '60px',
        height: '4px',
        backgroundColor: theme.palette.primary.main,
        borderRadius: '2px'
    }
})) as typeof Typography;

const MetricCard = styled(Card)(({ theme }) => ({
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    padding: theme.spacing(4),
    textAlign: 'center',
    transition: 'transform 0.3s ease, box-shadow 0.3s ease',
    '&:hover': {
        transform: 'translateY(-8px)',
        boxShadow: theme.shadows[8]
    }
}));

const SolutionCard = styled(Card)(({ theme }) => ({
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    transition: 'transform 0.3s ease, box-shadow 0.3s ease',
    '&:hover': {
        transform: 'translateY(-8px)',
        boxShadow: theme.shadows[8]
    }
}));

export default function StaticPage() {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    const { solutionId: encodedSolutionId } = useParams();
    const location = useLocation();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [solution, setSolution] = useState<CompanyAISolution | null>(null);

    useEffect(() => {
        const loadSolution = async () => {
            try {
                setLoading(true);
                
                if (!encodedSolutionId) {
                    throw new Error('缺少解决方案ID');
                }

                // 解码solutionId
                const solutionId = decodeURIComponent(encodedSolutionId);
                console.log('加载解决方案，ID:', solutionId);
                
                // 从ID中提取公司名称（格式应为：公司名_时间戳）
                const companyName = solutionId.split('_')[0];
                console.log('解析的公司名称:', companyName);
                
                // 检查ID格式是否正确
                if (!companyName || !solutionId.includes('_')) {
                    console.warn('解决方案ID格式可能不正确:', solutionId);
                }

                // 首先检查是否有通过路由传递的数据
                if (location.state?.generatedSolution) {
                    console.log('使用路由传递的解决方案数据');
                    setSolution(location.state.generatedSolution);
                    return;
                }

                // 如果没有路由传递的数据，则从localStorage获取
                const storageKey = `generated_solution_${solutionId}`;
                console.log('尝试从localStorage加载，键:', storageKey);
                
                let existingSolution = localStorage.getItem(storageKey);
                if (!existingSolution) {
                    console.log(`未找到已生成的解决方案 (ID: ${solutionId})，尝试获取基础数据重新生成`);
                    
                    // 尝试获取基础解决方案数据
                    const baseSolutionKey = `solution_${solutionId}`;
                    const baseSolutionData = localStorage.getItem(baseSolutionKey);
                    
                    if (baseSolutionData) {
                        const baseSolution = JSON.parse(baseSolutionData);
                        console.log('找到基础解决方案数据，尝试重新生成:', baseSolution);
                        
                        if (baseSolution.companyInfo && baseSolution.recommendations) {
                            // 重新生成解决方案
                            try {
                                // 显示重新生成提示
                                setLoading(true);
                                setError('正在重新生成解决方案，请稍候...');
                                
                                const regeneratedSolution = await aiSolutionService.generateAISolution(
                                    baseSolution.companyInfo,
                                    baseSolution.recommendations
                                );
                                
                                if (regeneratedSolution) {
                                    console.log('重新生成解决方案成功:', regeneratedSolution);
                                    // 保存到localStorage
                                    localStorage.setItem(storageKey, JSON.stringify(regeneratedSolution));
                                    setSolution(regeneratedSolution);
                                    setError(null);
                                    return;
                                }
                            } catch (regenerateError) {
                                console.error('重新生成解决方案失败:', regenerateError);
                                // 继续执行，返回错误信息
                            }
                        }
                    } else {
                        // 尝试查找该公司的其他解决方案
                        if (companyName) {
                            console.log(`尝试查找公司 ${companyName} 的其他解决方案...`);
                            
                            const allKeys = Object.keys(localStorage);
                            const generatedSolutionKeys = allKeys.filter(key => 
                                key.startsWith(`generated_solution_${companyName}_`) && key !== storageKey
                            ).sort().reverse();
                            
                            if (generatedSolutionKeys.length > 0) {
                                console.log(`找到公司 ${companyName} 的其他解决方案:`, generatedSolutionKeys);
                                const latestSolution = localStorage.getItem(generatedSolutionKeys[0]);
                                
                                if (latestSolution) {
                                    console.log('使用该公司的最新解决方案数据');
                                    const parsedSolution = JSON.parse(latestSolution);
                                    
                                    // 复制到当前解决方案ID
                                    localStorage.setItem(storageKey, latestSolution);
                                    
                                    setSolution(parsedSolution);
                                    setError(null);
                                    return;
                                }
                            }
                        }
                    }
                    
                    throw new Error(`未找到已生成的解决方案 (ID: ${solutionId})，且无法重新生成`);
                }

                console.log('使用localStorage中的解决方案');
                const parsedSolution = JSON.parse(existingSolution);
                console.log('解析后的解决方案:', parsedSolution);
                setSolution(parsedSolution);
                setError(null);
                
            } catch (error) {
                console.error('加载解决方案失败:', error);
                setError(error instanceof Error ? error.message : '加载解决方案失败');
            } finally {
                setLoading(false);
            }
        };

        loadSolution();
    }, [encodedSolutionId, location.state]);

    if (loading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
                <CircularProgress />
            </Box>
        );
    }

    if (error) {
        // 尝试重新生成解决方案的处理函数
        const handleRegenerateSolution = async () => {
            try {
                setLoading(true);
                setError(null);
                
                if (!encodedSolutionId) {
                    throw new Error('缺少解决方案ID');
                }
                
                const solutionId = decodeURIComponent(encodedSolutionId);
                console.log('尝试重新生成解决方案，ID:', solutionId);
                
                // 获取基础数据
                const baseSolutionKey = `solution_${solutionId}`;
                const baseSolutionData = localStorage.getItem(baseSolutionKey);
                
                if (!baseSolutionData) {
                    throw new Error('未找到基础解决方案数据，无法重新生成');
                }
                
                const baseSolution = JSON.parse(baseSolutionData);
                console.log('找到基础解决方案数据，重新生成:', baseSolution);
                
                if (!baseSolution.companyInfo || !baseSolution.recommendations) {
                    throw new Error('基础解决方案数据不完整，无法重新生成');
                }
                
                // 重新生成解决方案
                const regeneratedSolution = await aiSolutionService.generateAISolution(
                    baseSolution.companyInfo,
                    baseSolution.recommendations
                );
                
                if (!regeneratedSolution) {
                    throw new Error('重新生成解决方案失败：未获取到生成的解决方案');
                }
                
                console.log('重新生成解决方案成功:', regeneratedSolution);
                
                // 保存到localStorage
                const storageKey = `generated_solution_${solutionId}`;
                localStorage.setItem(storageKey, JSON.stringify(regeneratedSolution));
                
                // 更新页面状态
                setSolution(regeneratedSolution);
                setError(null);
                
            } catch (error) {
                console.error('重新生成解决方案失败:', error);
                setError(error instanceof Error ? error.message : '重新生成解决方案失败');
            } finally {
                setLoading(false);
            }
        };
        
        return (
            <Container sx={{ py: 8, minHeight: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
                <Paper sx={{ p: 4, maxWidth: 600, width: '100%', textAlign: 'center', borderRadius: 2 }}>
                    <Typography variant="h4" color="error" gutterBottom>
                        加载解决方案失败
                    </Typography>
                    <Typography variant="body1" sx={{ mb: 4 }}>
                        {error}
                    </Typography>
                    <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2 }}>
                        <Button 
                            variant="contained" 
                            color="primary"
                            onClick={handleRegenerateSolution}
                        >
                            重新生成解决方案
                        </Button>
                        <Button 
                            variant="outlined"
                            onClick={() => window.history.back()}
                        >
                            返回上一页
                        </Button>
                    </Box>
                </Paper>
            </Container>
        );
    }

    if (!solution) {
        return null;
    }

    return (
        <Box sx={{
            minHeight: '100vh',
            display: 'flex',
            flexDirection: 'column',
            width: '100vw',
            overflow: 'hidden',
            backgroundColor: '#f5f7fa'
        }}>
            <HeaderBox>
                <Container maxWidth="xl" sx={{ position: 'relative', zIndex: 1 }}>
                    <Typography variant="h2" component="h1" gutterBottom sx={{ 
                        fontWeight: 'bold',
                        textShadow: '2px 2px 4px rgba(0,0,0,0.2)',
                        mb: 2,
                        fontSize: { xs: '2rem', md: '3rem' },
                        maxWidth: '1000px',
                        margin: '0 auto',
                        textAlign: 'center'
                    }}>
                        {solution.name} AI数字化转型方案
                    </Typography>
                    <Typography variant="h5" sx={{ 
                        opacity: 0.9, 
                        maxWidth: '800px', 
                        margin: '0 auto',
                        lineHeight: 1.4,
                        fontSize: { xs: '1rem', md: '1.25rem' }
                    }}>
                        {solution.description}
                    </Typography>
                </Container>
            </HeaderBox>

            <Container maxWidth="xl" sx={{ flex: 1, py: 3 }}>
                <Grid container spacing={3}>
                    {/* 业务痛点分析 */}
                    <Grid item xs={12}>
                        <Paper elevation={3} sx={{ 
                            p: 4, 
                            borderRadius: 4,
                            width: '100%',
                            minHeight: 'auto',
                            display: 'flex',
                            flexDirection: 'column',
                            position: 'relative',
                            overflow: 'hidden'
                        }}>
                            <Typography variant="h3" gutterBottom sx={{ 
                                color: 'primary.main',
                                display: 'flex',
                                alignItems: 'center',
                                mb: 2,
                                fontSize: { xs: '1.5rem', md: '2rem' }
                            }}>
                                <BusinessIcon sx={{ mr: 1, fontSize: { xs: '1.5rem', md: '2rem' } }} />
                                业务痛点分析
                            </Typography>
                            <Grid container spacing={4}>
                                {solution.painPoints.map((point, index) => (
                                    <Grid item xs={12} md={6} key={index}>
                                        <Card sx={{ 
                                            height: '100%',
                                            transition: 'transform 0.3s',
                                            '&:hover': {
                                                transform: 'translateY(-5px)',
                                                boxShadow: 6
                                            }
                                        }}>
                                            <CardContent sx={{ p: 4 }}>
                                                <Typography variant="h5" color="primary" gutterBottom>
                                                    {point.title}
                                                </Typography>
                                            </CardContent>
                                        </Card>
                                    </Grid>
                                ))}
                            </Grid>
                        </Paper>
                    </Grid>

                    {/* 数字化AI需求 */}
                    <Grid item xs={12}>
                        <Paper elevation={3} sx={{ 
                            p: 4, 
                            borderRadius: 4,
                            width: '100%',
                            minHeight: 'auto',
                            display: 'flex',
                            flexDirection: 'column',
                            position: 'relative',
                            overflow: 'hidden'
                        }}>
                            <Typography variant="h3" gutterBottom sx={{ 
                                color: 'primary.main',
                                display: 'flex',
                                alignItems: 'center',
                                mb: 2,
                                fontSize: { xs: '1.5rem', md: '2rem' }
                            }}>
                                <SmartToyIcon sx={{ mr: 1, fontSize: { xs: '1.5rem', md: '2rem' } }} />
                                数字化AI需求
                            </Typography>
                            <Grid container spacing={4}>
                                {solution.aiDigitalNeeds?.map((need, index) => (
                                    <Grid item xs={12} md={4} key={index}>
                                        <Card sx={{ 
                                            height: '100%',
                                            transition: 'transform 0.3s',
                                            '&:hover': {
                                                transform: 'translateY(-5px)',
                                                boxShadow: 6
                                            }
                                        }}>
                                            <CardContent sx={{ p: 4 }}>
                                                <Typography variant="h5" color="primary" gutterBottom>
                                                    {need.title}
                                                </Typography>
                                            </CardContent>
                                        </Card>
                                    </Grid>
                                ))}
                            </Grid>
                        </Paper>
                    </Grid>

                    {/* AI解决方案 */}
                    <Grid item xs={12}>
                        <Paper elevation={3} sx={{ 
                            p: 4, 
                            borderRadius: 4,
                            width: '100%',
                            minHeight: 'auto',
                            display: 'flex',
                            flexDirection: 'column',
                            position: 'relative',
                            overflow: 'hidden'
                        }}>
                            <Typography variant="h3" gutterBottom sx={{ 
                                color: 'primary.main',
                                display: 'flex',
                                alignItems: 'center',
                                mb: 2,
                                fontSize: { xs: '1.5rem', md: '2rem' }
                            }}>
                                <LightbulbIcon sx={{ mr: 1, fontSize: { xs: '1.5rem', md: '2rem' } }} />
                                AI解决方案
                            </Typography>
                            {solution.aiSolutions.map((sol, index) => (
                                <Box key={index} sx={{ mb: 8 }}>
                                    <Card sx={{ 
                                        mb: 4,
                                        '&:hover': {
                                            boxShadow: 6
                                        }
                                    }}>
                                        <CardContent sx={{ p: 4 }}>
                                            <Typography variant="h4" color="primary" gutterBottom>
                                                {sol.scenario}
                                            </Typography>
                                            <Typography variant="body1" paragraph sx={{ fontSize: '1.1rem' }}>
                                                {sol.solution}
                                            </Typography>
                                            
                                            {/* 分阶段实施计划 */}
                                            <Box sx={{ mt: 4 }}>
                                                <Typography variant="h5" gutterBottom>
                                                    分阶段实施计划
                                                </Typography>
                                                <Box sx={{ 
                                                    display: 'flex', 
                                                    flexDirection: 'row', 
                                                    gap: 3,
                                                    width: '100%'
                                                }}>
                                                    {sol.detailedImplementation?.phases.map((phase, phaseIndex) => (
                                                        <Paper 
                                                            key={phaseIndex}
                                                            elevation={2} 
                                                            sx={{ 
                                                                padding: 3,
                                                                flex: 1,
                                                                position: 'relative',
                                                                wordBreak: 'break-word',
                                                                whiteSpace: 'normal',
                                                                '&:hover': {
                                                                    boxShadow: 4
                                                                }
                                                            }}
                                                        >
                                                            <Typography variant="h6" gutterBottom color="primary">
                                                                {phase.title}
                                                            </Typography>
                                                            <Typography variant="body2" color="text.secondary" paragraph>
                                                                时间线: {phase.timeline}
                                                            </Typography>
                                                            <Typography variant="body2" paragraph sx={{ fontSize: '1rem' }}>
                                                                {phase.description}
                                                            </Typography>
                                                            <Box sx={{ mt: 3 }}>
                                                                <Typography variant="subtitle1" gutterBottom>
                                                                    交付物:
                                                                </Typography>
                                                                <List dense>
                                                                    {phase.deliverables.map((item, i) => (
                                                                        <ListItem key={i} sx={{ py: 0.5 }}>
                                                                            <ListItemIcon sx={{ minWidth: '32px' }}>
                                                                                <CheckCircleOutline sx={{ color: 'success.main', fontSize: '1rem' }} />
                                                                            </ListItemIcon>
                                                                            <ListItemText 
                                                                                primary={item} 
                                                                                primaryTypographyProps={{ variant: 'body2' }}
                                                                            />
                                                                        </ListItem>
                                                                    ))}
                                                                </List>
                                                            </Box>
                                                        </Paper>
                                                    ))}
                                                </Box>
                                            </Box>

                                            {/* 平台架构设计 */}
                                            <Box sx={{ mt: 4 }}>
                                                <Typography variant="h5" gutterBottom>
                                                    平台架构设计
                                                </Typography>
                                                <Box sx={{ 
                                                    display: 'flex', 
                                                    flexDirection: 'row', 
                                                    gap: 3,
                                                    width: '100%'
                                                }}>
                                                    {sol.detailedImplementation?.platformDesign.components.map((comp, compIndex) => (
                                                        <Paper 
                                                            key={compIndex}
                                                            elevation={2} 
                                                            sx={{ 
                                                                padding: 3,
                                                                flex: 1,
                                                                position: 'relative',
                                                                wordBreak: 'break-word',
                                                                whiteSpace: 'normal',
                                                                '&:hover': {
                                                                    boxShadow: 4
                                                                }
                                                            }}
                                                        >
                                                            <Typography variant="h6" gutterBottom color="primary">
                                                                {comp.name}
                                                            </Typography>
                                                            <Typography variant="body1" paragraph sx={{ fontSize: '1rem' }}>
                                                                {comp.description}
                                                            </Typography>
                                                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                                                                {comp.technologies.map((tech, i) => (
                                                                    <Chip
                                                                        key={i}
                                                                        label={tech}
                                                                        size="medium"
                                                                        color="primary"
                                                                        variant="outlined"
                                                                    />
                                                                ))}
                                                            </Box>
                                                        </Paper>
                                                    ))}
                                                </Box>
                                            </Box>

                                            {/* MVP版本规划 */}
                                            <Box sx={{ mt: 4 }}>
                                                <Typography variant="h5" gutterBottom>
                                                    MVP版本规划
                                                </Typography>
                                                <Box sx={{ 
                                                    display: 'flex', 
                                                    flexDirection: 'row', 
                                                    gap: 3,
                                                    width: '100%'
                                                }}>
                                                    {/* 核心功能卡片 */}
                                                    <Paper 
                                                        elevation={2} 
                                                        sx={{ 
                                                            padding: 3,
                                                            flex: 1,
                                                            position: 'relative',
                                                            wordBreak: 'break-word',
                                                            whiteSpace: 'normal',
                                                            '&:hover': {
                                                                boxShadow: 4
                                                            }
                                                        }}
                                                    >
                                                        <Typography variant="h6" gutterBottom color="primary">
                                                            核心功能
                                                        </Typography>
                                                        <List dense>
                                                            {sol.detailedImplementation?.mvp.features.map((feature, i) => (
                                                                <ListItem key={i} sx={{ py: 0.5 }}>
                                                                    <ListItemIcon sx={{ minWidth: '32px' }}>
                                                                        <CheckCircleOutline sx={{ color: 'success.main', fontSize: '1rem' }} />
                                                                    </ListItemIcon>
                                                                    <ListItemText 
                                                                        primary={feature} 
                                                                        primaryTypographyProps={{ variant: 'body2' }}
                                                                    />
                                                                </ListItem>
                                                            ))}
                                                        </List>
                                                    </Paper>

                                                    {/* 时间线卡片 */}
                                                    <Paper 
                                                        elevation={2} 
                                                        sx={{ 
                                                            padding: 3,
                                                            flex: 1,
                                                            position: 'relative',
                                                            wordBreak: 'break-word',
                                                            whiteSpace: 'normal',
                                                            '&:hover': {
                                                                boxShadow: 4
                                                            }
                                                        }}
                                                    >
                                                        <Typography variant="h6" gutterBottom color="primary">
                                                            里程碑
                                                        </Typography>
                                                        <List dense>
                                                            {sol.detailedImplementation?.mvp.timeline.split(',').map((feature, i) => (
                                                                <ListItem key={i} sx={{ py: 0.5 }}>
                                                                    <ListItemIcon sx={{ minWidth: '32px' }}>
                                                                        <CheckCircleOutline sx={{ color: 'success.main', fontSize: '1rem' }} />
                                                                    </ListItemIcon>
                                                                    <ListItemText 
                                                                        primary={feature} 
                                                                        primaryTypographyProps={{ variant: 'body2' }}
                                                                    />
                                                                </ListItem>
                                                            ))}
                                                        </List>
                                                    </Paper>

                                                    {/* 团队卡片 */}
                                                    <Paper 
                                                        elevation={2} 
                                                        sx={{ 
                                                            padding: 3,
                                                            flex: 1,
                                                            position: 'relative',
                                                            wordBreak: 'break-word',
                                                            whiteSpace: 'normal',
                                                            '&:hover': {
                                                                boxShadow: 4
                                                            }
                                                        }}
                                                    >
                                                        <Typography variant="h6" gutterBottom color="primary">
                                                            团队
                                                        </Typography>
                                                        <List dense>
                                                            {sol.detailedImplementation?.mvp.resources.team.map((feature, i) => (
                                                                <ListItem key={i} sx={{ py: 0.5 }}>
                                                                    <ListItemIcon sx={{ minWidth: '32px' }}>
                                                                        <CheckCircleOutline sx={{ color: 'success.main', fontSize: '1rem' }} />
                                                                    </ListItemIcon>
                                                                    <ListItemText 
                                                                        primary={feature} 
                                                                        primaryTypographyProps={{ variant: 'body2' }}
                                                                    />
                                                                </ListItem>
                                                            ))}
                                                        </List>
                                                    </Paper>

                                                    {/* 软硬件卡片 */}
                                                    <Paper 
                                                        elevation={2} 
                                                        sx={{ 
                                                            padding: 3,
                                                            flex: 1,
                                                            position: 'relative',
                                                            wordBreak: 'break-word',
                                                            whiteSpace: 'normal',
                                                            '&:hover': {
                                                                boxShadow: 4
                                                            }
                                                        }}
                                                    >
                                                        <Typography variant="h6" gutterBottom color="primary">
                                                            软硬件
                                                        </Typography>
                                                        <List dense>
                                                            {sol.detailedImplementation?.mvp.resources.tools.map((feature, i) => (
                                                                <ListItem key={i} sx={{ py: 0.5 }}>
                                                                    <ListItemIcon sx={{ minWidth: '32px' }}>
                                                                        <CheckCircleOutline sx={{ color: 'success.main', fontSize: '1rem' }} />
                                                                    </ListItemIcon>
                                                                    <ListItemText 
                                                                        primary={feature} 
                                                                        primaryTypographyProps={{ variant: 'body2' }}
                                                                    />
                                                                </ListItem>
                                                            ))}
                                                        </List>
                                                    </Paper>

                                                    {/* 预算卡片 */}
                                                    <Paper 
                                                        elevation={2} 
                                                        sx={{ 
                                                            padding: 3,
                                                            flex: 1,
                                                            position: 'relative',
                                                            wordBreak: 'break-word',
                                                            whiteSpace: 'normal',
                                                            '&:hover': {
                                                                boxShadow: 4
                                                            }
                                                        }}
                                                    >
                                                        <Typography variant="h6" gutterBottom color="primary">
                                                            预算
                                                        </Typography>
                                                        <Typography variant="body1" sx={{ fontSize: '1rem' }}>
                                                            {sol.detailedImplementation?.mvp.resources.budget}
                                                        </Typography>
                                                    </Paper>

                                                    {/* 成功指标卡片 */}
                                                    <Paper 
                                                        elevation={2} 
                                                        sx={{ 
                                                            padding: 3,
                                                            flex: 1,
                                                            position: 'relative',
                                                            wordBreak: 'break-word',
                                                            whiteSpace: 'normal',
                                                            '&:hover': {
                                                                boxShadow: 4
                                                            }
                                                        }}
                                                    >
                                                        <Typography variant="h6" gutterBottom color="primary">
                                                            评估指标
                                                        </Typography>
                                                        <List dense>
                                                            {sol.detailedImplementation?.mvp.successMetrics.map((feature, i) => (
                                                                <ListItem key={i} sx={{ py: 0.5 }}>
                                                                    <ListItemIcon sx={{ minWidth: '32px' }}>
                                                                        <CheckCircleOutline sx={{ color: 'success.main', fontSize: '1rem' }} />
                                                                    </ListItemIcon>
                                                                    <ListItemText 
                                                                        primary={feature} 
                                                                        primaryTypographyProps={{ variant: 'body2' }}
                                                                    />
                                                                </ListItem>
                                                            ))}
                                                        </List>
                                                    </Paper>
                                                </Box>
                                            </Box>
                                        </CardContent>
                                    </Card>
                                </Box>
                            ))}
                        </Paper>
                    </Grid>

                    {/* 预期收益 */}
                    <Grid item xs={12}>
                        <Paper elevation={3} sx={{ 
                            p: 6, 
                            borderRadius: 4,
                            width: '100%',
                            minHeight: 'auto',
                            display: 'flex',
                            flexDirection: 'column',
                            position: 'relative',
                            overflow: 'hidden'
                        }}>
                            <Typography variant="h3" gutterBottom sx={{ 
                                color: 'primary.main',
                                display: 'flex',
                                alignItems: 'center',
                                mb: 6,
                                fontSize: { xs: '1.75rem', md: '2.5rem' }
                            }}>
                                <TrendingUpIcon sx={{ mr: 2, fontSize: { xs: '2rem', md: '2.5rem' } }} />
                                预期收益
                            </Typography>
                            <Grid container spacing={6}>
                                {solution.benefits.map((benefit, index) => (
                                    <Grid item xs={12} sm={6} md={4} key={index}>
                                        <Card sx={{ 
                                            height: '100%',
                                            transition: 'transform 0.3s',
                                            '&:hover': {
                                                transform: 'translateY(-5px)',
                                                boxShadow: 6
                                            }
                                        }}>
                                            <CardContent sx={{ p: 4, textAlign: 'center' }}>
                                                <Typography variant="h2" color="primary" gutterBottom>
                                                    {benefit.value}
                                                </Typography>
                                                <Typography variant="h5" gutterBottom>
                                                    {benefit.title}
                                                </Typography>
                                                <Typography variant="body1" color="text.secondary" sx={{ fontSize: '1.1rem' }}>
                                                    {benefit.description}
                                                </Typography>
                                            </CardContent>
                                        </Card>
                                    </Grid>
                                ))}
                            </Grid>
                        </Paper>
                    </Grid>
                </Grid>
            </Container>
        </Box>
    );
}
