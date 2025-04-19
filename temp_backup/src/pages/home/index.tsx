import React from 'react';
import { Box, Container, Typography, Grid as MuiGrid, Card, CardContent } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import StorageIcon from '@mui/icons-material/Storage';
import PsychologyIcon from '@mui/icons-material/Psychology';
import AutoFixHighIcon from '@mui/icons-material/AutoFixHigh';
import SettingsSystemDaydreamIcon from '@mui/icons-material/SettingsSystemDaydream';
import IntegrationInstructionsIcon from '@mui/icons-material/IntegrationInstructions';

const modules = [
  {
    title: '数据处理中心',
    description: '自动化数据收集、清洗和标注流程',
    icon: <StorageIcon sx={{ color: '#1a73e8' }} />,
    path: '/data-processing'
  },
  {
    title: '模型训练平台',
    description: '定制化AI模型训练和优化',
    icon: <PsychologyIcon sx={{ color: '#1a73e8' }} />,
    path: '/model-training'
  },
  {
    title: '智能优化系统',
    description: '持续监控和优化系统性能，自动调整参数',
    icon: <AutoFixHighIcon sx={{ color: '#1a73e8' }} />,
    path: '/optimization'
  },
  {
    title: '业务集成平台',
    description: '无缝对接现有业务系统',
    icon: <SettingsSystemDaydreamIcon sx={{ color: '#1a73e8' }} />,
    path: '/integration'
  },
  {
    title: '场景定制中心',
    description: '行业特定场景的智能化解决方案',
    icon: <IntegrationInstructionsIcon sx={{ color: '#1a73e8' }} />,
    path: '/scenarios'
  }
];

const Home: React.FC = () => {
  const navigate = useNavigate();

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#ffffff', py: 8 }}>
      <Container>
        <Typography variant="h3" align="center" gutterBottom sx={{ fontWeight: 'bold', color: '#202124' }}>
          企业AI解决方案平台
        </Typography>
        <Typography variant="h6" align="center" color="text.secondary" paragraph sx={{ mb: 8 }}>
          一站式AI能力构建与应用平台
        </Typography>

        <MuiGrid container spacing={3}>
          {modules.map((module) => (
            <MuiGrid item xs={12} md={4} key={module.title}>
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
                onClick={() => navigate(module.path)}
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
                      {module.icon}
                    </Box>
                    <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#202124' }}>
                      {module.title}
                    </Typography>
                  </Box>
                  <Typography variant="body2" sx={{ color: '#3c4043' }}>
                    {module.description}
                  </Typography>
                </CardContent>
              </Card>
            </MuiGrid>
          ))}
        </MuiGrid>

        {/* 平台优势 */}
        <Box sx={{ mt: 8 }}>
          <Typography variant="h4" align="center" gutterBottom sx={{ color: '#202124', mb: 4 }}>
            平台优势
          </Typography>
          <MuiGrid container spacing={3}>
            <MuiGrid item xs={12} md={3}>
              <Card variant="outlined">
                <CardContent>
                  <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#202124' }}>
                    全流程覆盖
                  </Typography>
                  <Typography variant="body2" sx={{ color: '#3c4043' }}>
                    从数据处理到模型部署的完整AI开发流程
                  </Typography>
                </CardContent>
              </Card>
            </MuiGrid>
            <MuiGrid item xs={12} md={3}>
              <Card variant="outlined">
                <CardContent>
                  <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#202124' }}>
                    场景化定制
                  </Typography>
                  <Typography variant="body2" sx={{ color: '#3c4043' }}>
                    针对不同行业的特定需求提供定制化方案
                  </Typography>
                </CardContent>
              </Card>
            </MuiGrid>
            <MuiGrid item xs={12} md={3}>
              <Card variant="outlined">
                <CardContent>
                  <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#202124' }}>
                    快速集成
                  </Typography>
                  <Typography variant="body2" sx={{ color: '#3c4043' }}>
                    便捷的API接口和完善的开发文档
                  </Typography>
                </CardContent>
              </Card>
            </MuiGrid>
            <MuiGrid item xs={12} md={3}>
              <Card variant="outlined">
                <CardContent>
                  <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#202124' }}>
                    持续优化
                  </Typography>
                  <Typography variant="body2" sx={{ color: '#3c4043' }}>
                    智能化的性能监控和自动优化能力
                  </Typography>
                </CardContent>
              </Card>
            </MuiGrid>
          </MuiGrid>
        </Box>
      </Container>
    </Box>
  );
};

export default Home; 