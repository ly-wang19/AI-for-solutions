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
    Paper
} from '@mui/material';
import {
    CheckCircleOutline as CheckIcon,
    Timeline as TimelineIcon,
    Storage as StorageIcon,
    Speed as SpeedIcon,
    Security as SecurityIcon
} from '@mui/icons-material';

const DataProcessingSolution: React.FC = () => {
    const benefits = [
        {
            title: '提升数据处理效率',
            description: '自动化数据处理流程，显著减少人工操作时间'
        },
        {
            title: '提高数据质量',
            description: '智能数据清洗和验证，确保数据准确性'
        },
        {
            title: '降低运营成本',
            description: '减少人工成本，提高资源利用效率'
        },
        {
            title: '加速业务决策',
            description: '快速获取高质量数据，支持及时决策'
        }
    ];

    const features = [
        {
            icon: <StorageIcon color="primary" />,
            title: '智能数据采集',
            description: '自动化数据收集和整合，支持多源数据接入'
        },
        {
            icon: <TimelineIcon color="primary" />,
            title: '数据清洗与转换',
            description: '智能识别异常数据，自动进行数据清洗和格式转换'
        },
        {
            icon: <SpeedIcon color="primary" />,
            title: '实时数据处理',
            description: '支持实时数据流处理，快速响应业务需求'
        },
        {
            icon: <SecurityIcon color="primary" />,
            title: '数据安全保护',
            description: '全方位数据加密和访问控制，确保数据安全'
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
                    <Typography color="text.primary">智能数据处理</Typography>
                </Breadcrumbs>

                <Typography variant="h4" gutterBottom>
                    智能数据处理解决方案
                </Typography>
                <Typography variant="subtitle1" color="text.secondary" paragraph>
                    打造智能化数据处理流程，提升企业数据资产价值
                </Typography>

                <Grid container spacing={4} sx={{ mt: 4 }}>
                    <Grid item xs={12} md={8}>
                        <Paper sx={{ p: 3, mb: 4 }}>
                            <Typography variant="h5" gutterBottom>
                                方案概述
                            </Typography>
                            <Typography variant="body1" paragraph>
                                我们的智能数据处理解决方案采用先进的AI技术，为企业提供端到端的数据处理服务。
                                从数据采集、清洗、转换到分析，全流程自动化，帮助企业高效管理和利用数据资产。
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
                                开始使用
                            </Typography>
                            <Typography variant="body2" paragraph>
                                立即体验智能数据处理解决方案，提升您的数据处理效率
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

export default DataProcessingSolution; 