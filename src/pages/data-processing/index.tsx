import React from 'react';
import { Box, Container, Typography, Grid as MuiGrid, Card, CardContent } from '@mui/material';
import StorageIcon from '@mui/icons-material/Storage';
import FilterAltIcon from '@mui/icons-material/FilterAlt';
import DataObjectIcon from '@mui/icons-material/DataObject';
import SecurityIcon from '@mui/icons-material/Security';

const features = [
  {
    title: '数据采集',
    description: '多源数据自动化采集与整合',
    icon: <StorageIcon sx={{ color: '#1a73e8' }} />,
    capabilities: [
      '结构化数据采集',
      '非结构化数据处理',
      '实时数据流接入',
      '数据源管理'
    ]
  },
  {
    title: '数据清洗',
    description: '智能化数据清洗与标准化',
    icon: <FilterAltIcon sx={{ color: '#1a73e8' }} />,
    capabilities: [
      '异常值检测',
      '数据补全',
      '格式标准化',
      '质量评估'
    ]
  },
  {
    title: '数据标注',
    description: '高效的数据标注与验证流程',
    icon: <DataObjectIcon sx={{ color: '#1a73e8' }} />,
    capabilities: [
      '智能预标注',
      '人工标注工具',
      '标注质量控制',
      '多人协作'
    ]
  },
  {
    title: '数据安全',
    description: '全方位的数据安全保护机制',
    icon: <SecurityIcon sx={{ color: '#1a73e8' }} />,
    capabilities: [
      '数据脱敏',
      '访问控制',
      '安全审计',
      '合规管理'
    ]
  }
];

const DataProcessing: React.FC = () => {
  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#ffffff', py: 8 }}>
      <Container>
        <Typography variant="h3" align="center" gutterBottom sx={{ fontWeight: 'bold', color: '#202124' }}>
          数据处理中心
        </Typography>
        <Typography variant="h6" align="center" color="text.secondary" paragraph sx={{ mb: 8 }}>
          智能化数据处理全流程解决方案
        </Typography>

        <MuiGrid container spacing={3}>
          {features.map((feature) => (
            <MuiGrid item xs={12} md={6} key={feature.title}>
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
                      {feature.icon}
                    </Box>
                    <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#202124' }}>
                      {feature.title}
                    </Typography>
                  </Box>
                  <Typography variant="body2" sx={{ color: '#3c4043', mb: 2 }}>
                    {feature.description}
                  </Typography>
                  <Box>
                    {feature.capabilities.map((capability, index) => (
                      <Typography 
                        key={index}
                        variant="body2"
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          mb: 1,
                          color: '#3c4043',
                          '&:before': {
                            content: '"•"',
                            marginRight: 1,
                            color: '#1a73e8'
                          }
                        }}
                      >
                        {capability}
                      </Typography>
                    ))}
                  </Box>
                </CardContent>
              </Card>
            </MuiGrid>
          ))}
        </MuiGrid>

        {/* 数据处理流程 */}
        <Box sx={{ mt: 8 }}>
          <Typography variant="h4" align="center" gutterBottom sx={{ color: '#202124', mb: 4 }}>
            数据处理流程
          </Typography>
          <MuiGrid container spacing={3}>
            <MuiGrid item xs={12}>
              <Card variant="outlined">
                <CardContent>
                  <Box sx={{ height: 300, bgcolor: '#f8f9fa', borderRadius: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Typography variant="body1" sx={{ color: '#3c4043' }}>
                      这里可以放置数据处理流程图
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            </MuiGrid>
          </MuiGrid>
        </Box>

        {/* 实时监控 */}
        <Box sx={{ mt: 8 }}>
          <Typography variant="h4" align="center" gutterBottom sx={{ color: '#202124', mb: 4 }}>
            实时监控
          </Typography>
          <MuiGrid container spacing={3}>
            <MuiGrid item xs={12} md={6}>
              <Card variant="outlined">
                <CardContent>
                  <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#202124', mb: 2 }}>
                    数据处理进度
                  </Typography>
                  <Box sx={{ height: 200, bgcolor: '#f8f9fa', borderRadius: 1 }}>
                    {/* 这里可以放置进度图表 */}
                  </Box>
                </CardContent>
              </Card>
            </MuiGrid>
            <MuiGrid item xs={12} md={6}>
              <Card variant="outlined">
                <CardContent>
                  <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#202124', mb: 2 }}>
                    质量监控
                  </Typography>
                  <Box sx={{ height: 200, bgcolor: '#f8f9fa', borderRadius: 1 }}>
                    {/* 这里可以放置质量监控图表 */}
                  </Box>
                </CardContent>
              </Card>
            </MuiGrid>
          </MuiGrid>
        </Box>
      </Container>
    </Box>
  );
};

export default DataProcessing; 