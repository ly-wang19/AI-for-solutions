import { 
  Box, 
  Container, 
  Typography, 
  Grid, 
  Paper, 
  Button, 
  useTheme,
  useMediaQuery,
  Fade,
  Grow
} from '@mui/material';
import Navigation from './Navigation';
import CaseStudyCard from './CaseStudyCard';
import { useNavigate } from 'react-router-dom';

const HomePage = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const isSmallMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const navigate = useNavigate();
  const features = [
    {
      title: '多源数据分析',
      description: '整合多个搜索引擎和大模型，全面收集企业信息',
      icon: '🔍',
      color: theme.palette.primary.main,
    },
    {
      title: '智能需求识别',
      description: '自动分析企业痛点，匹配最适合的AI解决方案',
      icon: '🎯',
      color: theme.palette.secondary.main,
    },
    {
      title: '方案定制化',
      description: '根据企业规模和行业特点，生成个性化实施方案',
      icon: '⚡',
      color: theme.palette.warning.main,
    },
    {
      title: '一键生成文档',
      description: '自动生成详细的项目文档和演示PPT',
      icon: '📊',
      color: theme.palette.success.main,
    },
    {
      title: '自动生成AI平台',
      description: '一键部署，无缝接入业务系统',
      icon: '🤖',
      color: theme.palette.success.main,
    },
  ];

  const caseStudies = [
    {
      id: 1,
      company: '农牧股份',
      industry: '农业养殖',
      solution: '智能化养殖管理系统',
      results: '生产效率提升35%，人力成本降低40%',
    },
    {
      id: 2,
      company: '某制造企业',
      industry: '智能制造',
      solution: 'AI质检系统',
      results: '缺陷检测准确率达99.2%，质检效率提升5倍',
    },
    {
      id: 3,
      company: '某零售企业',
      industry: '新零售',
      solution: '智能供应链预测系统',
      results: '库存周转率提升28%，缺货率降低60%',
    }
  ];

  return (
    <>
      <Box>
        <Navigation />
        <Box>
          <Box 
            sx={{ 
              padding: { xs: '5rem 0 1.5rem', sm: '6rem 0 2rem' },
              background: `linear-gradient(135deg, ${theme.palette.primary.dark} 20%, ${theme.palette.primary.main} 80%)`,
              color: theme.palette.primary.contrastText,
              position: 'relative',
              overflow: 'hidden'
            }}
          >
            <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1 }}>
              <Fade in timeout={800}>
                <Box sx={{ maxWidth: 800, mx: 'auto', textAlign: 'center' }}>
                  <Typography 
                    variant={isMobile ? 'h4' : 'h3'} 
                    component="h1" 
                    gutterBottom
                    sx={{ 
                      fontWeight: 700, 
                      mb: 2, 
                      lineHeight: 1.2,
                      color: '#ffffff',
                      textShadow: '0 2px 4px rgba(0,0,0,0.1)'
                    }}
                  >
                    企业AI解决方案生成器
                  </Typography>
                  <Typography 
                    variant={isMobile ? 'subtitle1' : 'h6'} 
                    component="p" 
                    sx={{ 
                      mb: 3, 
                      opacity: 0.95, 
                      fontWeight: 300,
                      color: 'rgba(255,255,255,0.9)',
                      px: { xs: 2, sm: 0 }
                    }}
                  >
                    输入公司名称，获取定制化AI提升方案
                  </Typography>
                  <Button
                    variant="contained"
                    size="large"
                    sx={{
                      minWidth: { xs: 150, sm: 200 },
                      py: { xs: 1, sm: 1.5 },
                      fontSize: { xs: '1rem', sm: '1.1rem' },
                      fontWeight: 600,
                      borderRadius: 2,
                      background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
                      boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
                      '&:hover': {
                        transform: 'translateY(-2px)',
                        boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
                        background: `linear-gradient(135deg, ${theme.palette.primary.dark} 0%, ${theme.palette.primary.main} 100%)`,
                      },
                      transition: 'all 0.3s ease',
                    }}
                    onClick={() => navigate('/solutions')}
                  >
                    获取方案
                  </Button>
                </Box>
              </Fade>
            </Container>
          </Box>

          <Box sx={{ py: { xs: 4, sm: 6 }, backgroundColor: 'rgba(255, 255, 255, 0.7)' }}>
            <Container maxWidth="lg">
              <Fade in timeout={1000}>
                <Box sx={{ mb: { xs: 4, sm: 6 }, textAlign: 'center' }}>
                  <Typography 
                    variant={isMobile ? 'h5' : 'h4'} 
                    gutterBottom
                    sx={{ fontWeight: 600, color: theme.palette.text.primary }}
                  >
                    平台特色
                  </Typography>
                  <Typography 
                    variant="subtitle1" 
                    color="text.secondary"
                    sx={{ maxWidth: 700, mx: 'auto', mt: 2, fontWeight: 300, px: { xs: 2, sm: 0 } }}
                  >
                    快速、智能、专业的企业AI解决方案生成平台
                  </Typography>
                </Box>
              </Fade>

              <Grid container spacing={2}>
                {features.map((feature, index) => (
                  <Grid item xs={12} sm={6} md={12 / 5} key={index}>
                    <Grow in timeout={(index + 1) * 300}>
                      <Paper elevation={0} sx={{ padding: { xs: 2, sm: 3 }, height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
                        <Box sx={{
                          width: { xs: 48, sm: 64 },
                          height: { xs: 48, sm: 64 },
                          borderRadius: '50%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          mb: 2,
                          background: `linear-gradient(135deg, ${feature.color} 0%, ${theme.palette.getContrastText(feature.color)} 100%)`,
                          color: theme.palette.getContrastText(feature.color),
                          fontSize: { xs: '1.5rem', sm: '2rem' },
                          boxShadow: theme.shadows[1]
                        }}>
                          {feature.icon}
                        </Box>
                        <Typography 
                          variant={isMobile ? 'subtitle1' : 'h6'} 
                          gutterBottom
                          sx={{ fontWeight: 600, mb: 1 }}
                        >
                          {feature.title}
                        </Typography>
                        <Typography 
                          variant="body2" 
                          color="text.secondary"
                          sx={{ mb: 1 }}
                        >
                          {feature.description}
                        </Typography>
                      </Paper>
                    </Grow>
                  </Grid>
                ))}
              </Grid>
            </Container>
          </Box>

          <Box sx={{ 
            py: { xs: 4, sm: 6 }, 
            background: `linear-gradient(to bottom, ${theme.palette.grey[50]}, ${theme.palette.background.default})`,
            position: 'relative'
          }}>
            <Container maxWidth="lg">
              <Fade in timeout={1000}>
                <Box sx={{ mb: { xs: 4, sm: 6 }, textAlign: 'center' }}>
                  <Typography 
                    variant={isMobile ? 'h5' : 'h4'} 
                    gutterBottom
                    sx={{ fontWeight: 600, color: theme.palette.text.primary }}
                  >
                    成功案例
                  </Typography>
                  <Typography 
                    variant="subtitle1" 
                    color="text.secondary"
                    sx={{ maxWidth: 700, mx: 'auto', mt: 2, fontWeight: 300, px: { xs: 2, sm: 0 } }}
                  >
                    已帮助众多企业实现数字化及AI转型
                  </Typography>
                </Box>
              </Fade>

              <Grid container spacing={3} justifyContent="center">
                {caseStudies.map((caseStudy, index) => (
                  <Grid item xs={12} sm={6} md={4} key={caseStudy.id}>
                    <Grow in timeout={(index + 1) * 300}>
                      <Box>
                        <CaseStudyCard caseStudy={caseStudy} />
                      </Box>
                    </Grow>
                  </Grid>
                ))}
              </Grid>
            </Container>
          </Box>
        </Box>

        <Box component="footer" sx={{ py: 6, backgroundColor: theme.palette.background.paper, borderTop: `1px solid ${theme.palette.divider}`, position: 'relative' }}>
          <Container maxWidth="lg">
            <Typography 
              variant="body2" 
              color="text.secondary" 
              align="center"
              sx={{ fontWeight: 300 }}
            >
              {new Date().getFullYear()} 企业AI解决方案平台. 保留所有权利.
            </Typography>
          </Container>
        </Box>
      </Box>
    </>
  );
};

export default HomePage;