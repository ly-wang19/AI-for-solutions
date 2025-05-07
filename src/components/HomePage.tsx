import React, { useEffect, useState } from 'react';
import {
  Box,
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  Button,
  Paper,
  useTheme,
  useMediaQuery,
  Fade,
  Grow
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import Navigation from './Navigation';
import PersonSearchIcon from '@mui/icons-material/PersonSearch';
import BusinessIcon from '@mui/icons-material/Business';
import AssessmentIcon from '@mui/icons-material/Assessment';
import SupportAgentIcon from '@mui/icons-material/SupportAgent';
import CompareArrowsIcon from '@mui/icons-material/CompareArrows';
import ContactMailIcon from '@mui/icons-material/ContactMail';
import BusinessCenterIcon from '@mui/icons-material/BusinessCenter';
import SettingsSuggestIcon from '@mui/icons-material/SettingsSuggest';
import CaseStudyCard from './CaseStudyCard';

// 添加全局CSS样式，确保字体大小一致
const globalStyles = {
  '.MuiTypography-root': {
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol"',
  },
  '.MuiButton-root': {
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol"',
    textTransform: 'none',
  }
};

const HomePage = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const navigate = useNavigate();
  const [mounted, setMounted] = useState(false);

  // 确保组件完全挂载后再渲染，避免初始化渲染时的字体闪烁
  useEffect(() => {
    setMounted(true);
    
    // 添加字体样式以确保一致性
    const style = document.createElement('style');
    style.textContent = `
      * {
        -webkit-font-smoothing: antialiased;
        -moz-osx-font-smoothing: grayscale;
      }
      
      html {
        font-size: 16px !important;
      }
      
      @media (max-width: 600px) {
        html {
          font-size: 14px !important;
        }
      }
    `;
    document.head.appendChild(style);
    
    return () => {
      document.head.removeChild(style);
    };
  }, []);

  // 更新功能模块
  const modules = [
    { title: '创始人搜索', description: '快速搜索企业创始人信息', icon: <PersonSearchIcon sx={{ fontSize: 40, color: theme.palette.primary.main }} />, path: '/ai-person-search' },
    { title: '企业360°', description: '全方位企业360度评估分析', icon: <BusinessCenterIcon sx={{ fontSize: 40, color: theme.palette.primary.main }} />, path: '/company-360-analyzer' },
    { title: '行业报告', description: '生成专业行业分析报告', icon: <AssessmentIcon sx={{ fontSize: 40, color: theme.palette.primary.main }} />, path: '/report-generator' },
    { title: '企业决策', description: '智能企业决策支持系统', icon: <BusinessIcon sx={{ fontSize: 40, color: theme.palette.primary.main }} />, path: '/business-decision' },
    { title: '行动方案', description: '定制化AI解决方案生成', icon: <SettingsSuggestIcon sx={{ fontSize: 40, color: theme.palette.primary.main }} />, path: '/solutions' },
    { title: '联系我们', description: '获取更多支持和帮助', icon: <ContactMailIcon sx={{ fontSize: 40, color: theme.palette.primary.main }} />, path: '/contact' }
  ];

  // 平台特色
  const features = [
    { title: '多源权威数据分析', description: '整合多个搜索引擎和大模型，全面收集企业信息', icon: '🔍', color: theme.palette.primary.main },
    { title: '智能需求识别', description: '自动分析企业痛点，匹配最适合的AI解决方案', icon: '🎯', color: theme.palette.secondary.main },
    { title: '方案定制化', description: '根据企业规模和行业特点，生成个性化实施方案', icon: '⚡', color: theme.palette.warning.main },
    { title: '一键生成文档', description: '自动生成详细的项目文档和演示PPT', icon: '📊', color: theme.palette.success.main },
    { title: '自动生成AI平台', description: '一键部署，无缝接入业务系统', icon: '🤖', color: theme.palette.success.main }
  ];

  // 成功案例
  const caseStudies = [
    { 
      id: 1, 
      company: '云梦山海', 
      industry: '文化创意', 
      solution: 'AI驱动的本地文化故事平台', 
      results: '用户参与度提升50%，内容创作效率提升200%，本地文化传播范围扩大300%',
      link: 'https://ai-local-chronicles-new0.onrender.com/'
    },
    { 
      id: 2, 
      company: '库迪咖啡', 
      industry: '餐饮零售', 
      solution: '智能咖啡推荐与运营系统', 
      results: '客单价提升35%，复购率提升45%，运营效率提升60%，客户满意度提升55%',
      link: 'https://coffee-ai.onrender.com/'
    },
    { 
      id: 3, 
      company: '游戏分发平台', 
      industry: '游戏产业', 
      solution: '智能游戏内容分发系统', 
      results: '用户获取成本降低40%，游戏分发效率提升80%，用户留存率提升35%',
      link: 'https://game-content-platform.onrender.com'
    },
    { 
      id: 4, 
      company: '南宁百货', 
      industry: '零售百货', 
      solution: '智能零售运营平台', 
      results: '销售额提升45%，运营成本降低30%，客户转化率提升50%',
      link: 'https://nlbh-ai-platform.onrender.com'
    },
    { 
      id: 5, 
      company: '高泽信息', 
      industry: '金融服务', 
      solution: '信用卡销售智能体系统', 
      results: '销售转化率提升55%，客户获取成本降低40%，销售效率提升200%',
      link: 'https://sale-agent.onrender.com'
    },
    { 
      id: 6, 
      company: '逐光医疗科技', 
      industry: '医疗健康', 
      solution: 'AI驱动的医疗服务平台', 
      results: '医生工作效率提升70%，患者满意度提升65%，医疗资源利用率提升45%',
      links: {
        doctor: 'https://ai-driven-doctor-station.onrender.com/',
        patient: 'https://ai-patient-app.onrender.com'
      }
    }
  ];

  // 如果组件尚未挂载，返回null或者返回一个占位符
  if (!mounted) {
    return null;
  }

  return (
    <Box sx={{ ...globalStyles }}>
      <Navigation />

      {/* 横幅 */}
      <Box
        sx={{
          pt: { xs: '5rem', sm: '6rem' },
          pb: { xs: 2, sm: 3 },
          background: `linear-gradient(135deg, ${theme.palette.primary.dark} 20%, ${theme.palette.primary.main} 80%)`,
          color: theme.palette.primary.contrastText,
          position: 'relative',
          overflow: 'hidden'
        }}
      >
        <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1 }}>
          <Fade in timeout={800}>
            <Box sx={{ maxWidth: 800, mx: 'auto', textAlign: 'center' }}>
              <Typography variant={isMobile ? 'h4' : 'h3'} gutterBottom sx={{ fontWeight: 700, mb: 2, fontSize: isMobile ? '1.75rem !important' : '2.5rem !important' }}>
                企业AI多智能体解决方案
              </Typography>
            </Box>
          </Fade>
        </Container>
      </Box>

      {/* 平台特色 */}
      <Box sx={{ py: { xs: 4, sm: 6 }, backgroundColor: 'rgba(255,255,255,0.7)' }}>
        <Container maxWidth="lg">
          <Fade in timeout={1000}>
            <Box sx={{ mb: { xs: 4, sm: 6 }, textAlign: 'center' }}>
              <Typography variant="h4" gutterBottom sx={{ fontWeight: 600, fontSize: '2rem !important' }}>
                平台特色
              </Typography>
              <Typography variant="subtitle1" color="text.secondary" sx={{ maxWidth: 700, mx: 'auto', mt: 2, fontWeight: 300, fontSize: '1rem !important' }}>
                可信AI，快速、智能、专业的企业AI解决方案生成平台
              </Typography>
            </Box>
          </Fade>
          <Grid container spacing={2}>
            {features.map((feature, index) => (
              <Grid item xs={12} sm={6} md={12/5} key={index}>
                <Grow in timeout={(index+1)*300}>
                  <Paper elevation={0} sx={{ p: { xs: 2, sm: 3 }, height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
                    <Box sx={{ width: { xs: 48, sm: 64 }, height: { xs: 48, sm: 64 }, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 2, background: `linear-gradient(135deg, ${feature.color} 0%, ${theme.palette.getContrastText(feature.color)} 100%)`, color: theme.palette.getContrastText(feature.color), fontSize: { xs: '1.5rem', sm: '2rem' } }}>
                      {feature.icon}
                    </Box>
                    <Typography variant={isMobile ? 'subtitle1' : 'h6'} gutterBottom sx={{ fontWeight: 600, mb: 1, fontSize: isMobile ? '1rem !important' : '1.25rem !important' }}>
                      {feature.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.875rem !important' }}>
                      {feature.description}
                    </Typography>
                  </Paper>
                </Grow>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>
      {/* 快速功能入口 */}
      <Box sx={{ py: { xs: 4, sm: 6 }, backgroundColor: theme.palette.background.default }}>
        <Container maxWidth="lg">
          <Typography variant="h4" align="center" gutterBottom sx={{ fontWeight: 600, mb: 4, fontSize: '2rem !important' }}>
            功能模块
          </Typography>
          <Grid container spacing={4}>
            {modules.map((mod) => (
              <Grid item xs={12} sm={6} md={4} key={mod.title}>
                <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', transition: 'transform 0.2s', '&:hover': { transform: 'translateY(-4px)' } }}>
                  <CardContent sx={{ textAlign: 'center' }}>
                    {mod.icon}
                    <Typography variant="h6" gutterBottom sx={{ mt: 2, fontSize: '1.25rem !important', fontWeight: 600 }}>
                      {mod.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.875rem !important' }}>
                      {mod.description}
                    </Typography>
                  </CardContent>
                  <Box sx={{ p: 2, pt: 0 }}>
                    <Button 
                      fullWidth 
                      variant="outlined" 
                      onClick={() => navigate(mod.path)}
                      sx={{ fontSize: '0.875rem !important', fontWeight: 600 }}
                    >
                      进入
                    </Button>
                  </Box>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>
      {/* 成功案例 */}
      <Box sx={{ py: { xs: 4, sm: 6 }, background: `linear-gradient(to bottom, ${theme.palette.grey[50]}, ${theme.palette.background.default})` }}>
        <Container maxWidth="lg">
          <Fade in timeout={1000}>
            <Box sx={{ mb: { xs: 4, sm: 6 }, textAlign: 'center' }}>
              <Typography variant="h4" gutterBottom sx={{ fontWeight: 600, fontSize: '2rem !important' }}>
                成功案例
              </Typography>
              <Typography variant="subtitle1" color="text.secondary" sx={{ maxWidth: 700, mx: 'auto', mt: 2, fontWeight: 300, fontSize: '1rem !important' }}>
                已帮助众多企业实现数字化及AI转型
              </Typography>
            </Box>
          </Fade>
          <Grid container spacing={3} justifyContent="center">
            {caseStudies.map((caseStudy, idx) => (
              <Grid item xs={12} sm={6} md={4} key={caseStudy.id}>
                <Grow in timeout={(idx+1)*300}>
                  <Box>
                    <CaseStudyCard caseStudy={caseStudy} />
                  </Box>
                </Grow>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* 页脚 */}
      <Box component="footer" sx={{ py: 3, backgroundColor: theme.palette.grey[100] }}>
        <Container maxWidth="lg">
          <Typography variant="body2" align="center" color="text.secondary" sx={{ fontSize: '0.875rem !important' }}>
            © {new Date().getFullYear()} 企业级AI解决方案平台. 保留所有权利.
          </Typography>
        </Container>
      </Box>
    </Box>
  );
};

export default HomePage;