import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
    Box,
    Container,
    Typography,
    Grid,
    Card,
    CardContent,
    Button,
    Breadcrumbs
} from '@mui/material';
import {
    Analytics as AnalyticsIcon,
    AutoGraph as AutoGraphIcon,
    Psychology as PsychologyIcon,
    Speed as SpeedIcon
} from '@mui/icons-material';

interface SolutionCardProps {
    title: string;
    description: string;
    icon: React.ReactNode;
    link: string;
}

const SolutionCard: React.FC<SolutionCardProps> = ({ title, description, icon, link }) => (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        <CardContent sx={{ flexGrow: 1 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                {icon}
                <Typography variant="h6" sx={{ ml: 1 }}>
                    {title}
                </Typography>
            </Box>
            <Typography variant="body2" color="text.secondary" paragraph>
                {description}
            </Typography>
            <Button component={Link} to={link} variant="outlined" color="primary">
                了解更多
            </Button>
        </CardContent>
    </Card>
);

const AISolutionHome: React.FC = () => {
    const location = useLocation();
    const state = location.state as any;
    const companyName = state?.name || '您的企业';

    const solutions = [
        {
            title: '智能数据处理',
            description: '自动化数据收集、清洗和标注，提升数据处理效率',
            icon: <AnalyticsIcon color="primary" />,
            link: '/static/data-processing'
        },
        {
            title: '业务流程优化',
            description: '利用AI技术优化业务流程，提高运营效率',
            icon: <AutoGraphIcon color="primary" />,
            link: '/static/process-optimization'
        },
        {
            title: '智能决策支持',
            description: '基于AI的决策支持系统，辅助企业决策',
            icon: <PsychologyIcon color="primary" />,
            link: '/static/decision-support'
        },
        {
            title: '性能监控分析',
            description: '实时监控系统性能，自动优化运行参数',
            icon: <SpeedIcon color="primary" />,
            link: '/static/performance-monitoring'
        }
    ];

    return (
        <Box sx={{ py: 6 }}>
            <Container maxWidth="lg">
                <Breadcrumbs sx={{ mb: 4 }}>
                    <Link to="/" style={{ color: 'inherit', textDecoration: 'none' }}>
                        首页
                    </Link>
                    <Typography color="text.primary">AI解决方案</Typography>
                </Breadcrumbs>

                <Typography variant="h4" gutterBottom>
                    {companyName} 的 AI 解决方案
                </Typography>
                <Typography variant="subtitle1" color="text.secondary" paragraph>
                    为您的企业打造全方位的 AI 智能化升级方案，助力数字化转型
                </Typography>

                <Grid container spacing={4} sx={{ mt: 4 }}>
                    {solutions.map((solution, index) => (
                        <Grid item xs={12} sm={6} md={3} key={index}>
                            <SolutionCard {...solution} />
                        </Grid>
                    ))}
                </Grid>
            </Container>
        </Box>
    );
};

export default AISolutionHome; 