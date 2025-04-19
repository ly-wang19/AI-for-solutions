import React from 'react';
import { Link } from 'react-router-dom';
import {
    Box,
    Container,
    Typography,
    Grid,
    Card,
    CardContent,
    Button,
    List,
    ListItem,
    ListItemIcon,
    ListItemText,
    Breadcrumbs,
    Paper,
    Divider
} from '@mui/material';
import {
    CheckCircleOutline as CheckIcon,
    AutoGraph as AutoGraphIcon,
    SettingsSystemDaydream as SystemIcon,
    TrendingUp as TrendingUpIcon,
    Assessment as AssessmentIcon
} from '@mui/icons-material';

const ProcessOptimizationSolution: React.FC = () => {
    const benefits = [
        {
            title: '提升运营效率',
            description: '通过AI自动化减少人工操作，提高工作效率'
        },
        {
            title: '降低错误率',
            description: '智能化流程控制，减少人为错误'
        },
        {
            title: '优化资源配置',
            description: '智能调度系统，实现资源最优配置'
        },
        {
            title: '提升客户满意度',
            description: '快速响应客户需求，提供优质服务'
        }
    ];

    const features = [
        {
            icon: <AutoGraphIcon color="primary" />,
            title: '智能流程分析',
            description: '利用AI技术分析现有业务流程，识别优化机会'
        },
        {
            icon: <SystemIcon color="primary" />,
            title: '自动化流程执行',
            description: '将重复性工作自动化，提高执行效率'
        },
        {
            icon: <TrendingUpIcon color="primary" />,
            title: '实时性能监控',
            description: '监控流程执行情况，及时发现并解决问题'
        },
        {
            icon: <AssessmentIcon color="primary" />,
            title: '数据驱动优化',
            description: '基于数据分析持续优化业务流程'
        }
    ];

    const optimizationSteps = [
        {
            title: '流程诊断',
            description: '全面分析现有业务流程，识别瓶颈和优化机会'
        },
        {
            title: '方案设计',
            description: '根据诊断结果，设计个性化的优化方案'
        },
        {
            title: '系统实施',
            description: '部署AI系统，实现流程自动化和智能化'
        },
        {
            title: '持续优化',
            description: '通过数据分析持续改进，实现效益最大化'
        }
    ];

    return (
        <Box sx={{ py: 6 }}>
            <Container maxWidth="lg">
                <Breadcrumbs sx={{ mb: 4 }}>
                    <Link to="/" style={{ color: 'inherit', textDecoration: 'none' }}>
                        首页
                    </Link>
                    <Link to="/static" style={{ color: 'inherit', textDecoration: 'none' }}>
                        AI解决方案
                    </Link>
                    <Typography color="text.primary">业务流程优化</Typography>
                </Breadcrumbs>

                <Typography variant="h4" gutterBottom>
                    AI业务流程优化解决方案
                </Typography>
                <Typography variant="subtitle1" color="text.secondary" paragraph>
                    利用AI技术重塑业务流程，提升企业运营效率
                </Typography>

                <Grid container spacing={4} sx={{ mt: 4 }}>
                    <Grid item xs={12} md={8}>
                        <Paper sx={{ p: 3, mb: 4 }}>
                            <Typography variant="h5" gutterBottom>
                                方案概述
                            </Typography>
                            <Typography variant="body1" paragraph>
                                我们的AI业务流程优化解决方案将先进的人工智能技术与企业业务流程深度融合，
                                通过智能分析、自动化执行和持续优化，帮助企业建立更高效、更智能的业务流程体系。
                            </Typography>
                        </Paper>

                        <Typography variant="h5" gutterBottom sx={{ mt: 4 }}>
                            核心功能
                        </Typography>
                        <Grid container spacing={3}>
                            {features.map((feature, index) => (
                                <Grid item xs={12} sm={6} key={index}>
                                    <Card>
                                        <CardContent>
                                            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                                                {feature.icon}
                                                <Typography variant="h6" sx={{ ml: 1 }}>
                                                    {feature.title}
                                                </Typography>
                                            </Box>
                                            <Typography variant="body2" color="text.secondary">
                                                {feature.description}
                                            </Typography>
                                        </CardContent>
                                    </Card>
                                </Grid>
                            ))}
                        </Grid>

                        <Paper sx={{ p: 3, mt: 4 }}>
                            <Typography variant="h5" gutterBottom>
                                优化流程
                            </Typography>
                            <Grid container spacing={2}>
                                {optimizationSteps.map((step, index) => (
                                    <Grid item xs={12} sm={6} md={3} key={index}>
                                        <Box sx={{ textAlign: 'center', p: 2 }}>
                                            <Typography
                                                variant="h2"
                                                sx={{
                                                    color: 'primary.main',
                                                    mb: 2,
                                                    fontSize: '2.5rem'
                                                }}
                                            >
                                                {index + 1}
                                            </Typography>
                                            <Typography variant="h6" gutterBottom>
                                                {step.title}
                                            </Typography>
                                            <Typography variant="body2" color="text.secondary">
                                                {step.description}
                                            </Typography>
                                        </Box>
                                    </Grid>
                                ))}
                            </Grid>
                        </Paper>
                    </Grid>

                    <Grid item xs={12} md={4}>
                        <Paper sx={{ p: 3, mb: 4 }}>
                            <Typography variant="h6" gutterBottom>
                                方案优势
                            </Typography>
                            <List>
                                {benefits.map((benefit, index) => (
                                    <ListItem key={index}>
                                        <ListItemIcon>
                                            <CheckIcon color="success" />
                                        </ListItemIcon>
                                        <ListItemText
                                            primary={benefit.title}
                                            secondary={benefit.description}
                                        />
                                    </ListItem>
                                ))}
                            </List>
                        </Paper>

                        <Paper sx={{ p: 3 }}>
                            <Typography variant="h6" gutterBottom>
                                开始优化
                            </Typography>
                            <Typography variant="body2" paragraph>
                                立即开始优化您的业务流程，提升企业运营效率
                            </Typography>
                            <Button
                                variant="contained"
                                color="primary"
                                fullWidth
                                component={Link}
                                to="/contact"
                            >
                                联系我们
                            </Button>
                        </Paper>
                    </Grid>
                </Grid>
            </Container>
        </Box>
    );
};

export default ProcessOptimizationSolution; 