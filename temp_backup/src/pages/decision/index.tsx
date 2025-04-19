import React from 'react';
import { Box, Container, Typography, Grid, Card, CardContent, Divider } from '@mui/material';
import AnalyticsIcon from '@mui/icons-material/Analytics';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import WarningIcon from '@mui/icons-material/Warning';

const features = [
  {
    title: '多维数据分析',
    icon: <AnalyticsIcon sx={{ fontSize: 40 }} />,
    description: '基于量子计算的多维度数据分析系统',
    capabilities: [
      '实时数据处理与分析',
      '多维度交叉分析',
      '智能数据可视化',
      '预测性分析模型'
    ],
    color: '#1976d2'
  },
  {
    title: '智能决策推荐',
    icon: <TrendingUpIcon sx={{ fontSize: 40 }} />,
    description: '基于机器学习的智能决策支持系统',
    capabilities: [
      '决策场景识别',
      '多方案对比分析',
      '风险收益评估',
      '智能方案推荐'
    ],
    color: '#2e7d32'
  },
  {
    title: '风险预警系统',
    icon: <WarningIcon sx={{ fontSize: 40 }} />,
    description: '全方位风险监控与预警平台',
    capabilities: [
      '实时风险监控',
      '预警阈值自适应',
      '多维风险评估',
      '应急预案推荐'
    ],
    color: '#d32f2f'
  }
];

const Decision: React.FC = () => {
  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#f5f5f5', py: 8 }}>
      <Container>
        <Typography variant="h3" component="h1" align="center" gutterBottom sx={{ fontWeight: 'bold', color: '#1a237e' }}>
          智能决策中心
        </Typography>
        <Typography variant="h6" align="center" color="text.secondary" paragraph sx={{ mb: 8 }}>
          基于量子计算的多维度分析与决策支持系统
        </Typography>

        <Grid container spacing={4}>
          {features.map((feature) => (
            <Grid item xs={12} md={4} key={feature.title}>
              <Card 
                sx={{ 
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  transition: 'transform 0.2s',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: 6
                  }
                }}
              >
                <CardContent>
                  <Box 
                    sx={{ 
                      display: 'flex',
                      alignItems: 'center',
                      mb: 3,
                      color: feature.color
                    }}
                  >
                    {feature.icon}
                    <Typography variant="h5" component="h2" sx={{ ml: 2, fontWeight: 'bold' }}>
                      {feature.title}
                    </Typography>
                  </Box>
                  <Typography variant="body1" paragraph>
                    {feature.description}
                  </Typography>
                  <Divider sx={{ my: 2 }} />
                  <Box>
                    {feature.capabilities.map((capability, index) => (
                      <Typography 
                        key={index}
                        variant="body2"
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          mb: 1,
                          '&:before': {
                            content: '"•"',
                            marginRight: 1,
                            color: feature.color
                          }
                        }}
                      >
                        {capability}
                      </Typography>
                    ))}
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        {/* 数据展示区域 */}
        <Box sx={{ mt: 8 }}>
          <Typography variant="h4" align="center" gutterBottom sx={{ color: '#1a237e' }}>
            实时数据概览
          </Typography>
          <Grid container spacing={4} sx={{ mt: 2 }}>
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    决策分析趋势
                  </Typography>
                  {/* 这里可以添加图表组件 */}
                  <Box sx={{ height: 300, bgcolor: '#f5f5f5', borderRadius: 1 }}>
                    {/* 图表占位符 */}
                  </Box>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    风险监控面板
                  </Typography>
                  {/* 这里可以添加图表组件 */}
                  <Box sx={{ height: 300, bgcolor: '#f5f5f5', borderRadius: 1 }}>
                    {/* 图表占位符 */}
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Box>
      </Container>
    </Box>
  );
};

export default Decision; 