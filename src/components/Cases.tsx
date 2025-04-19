import { useState, useEffect, useRef } from 'react';
import { 
  Box, 
  Typography, 
  IconButton, 
  useTheme, 
  useMediaQuery,
  Card,
  CardContent,
  CardMedia,
  Chip,
  Button,
  Container,
  Fade,
  Grow
} from '@mui/material';
import { styled } from '@mui/material/styles';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import PauseIcon from '@mui/icons-material/Pause';
import Navigation from './Navigation';
// import Navigation from '../components/Navigation';
// 案例数据类型
interface CaseStudy {
  id: number;
  title: string;
  company: string;
  industry: string;
  summary: string;
  // image: string;
  tags: string[];
}

// 模拟案例数据
const caseStudies: CaseStudy[] = [
  {
    id: 1,
    title: '智能化养殖管理系统',
    company: '牧原股份',
    industry: '农业养殖',
    summary: '为牧原股份打造的全流程智能化养殖解决方案，实现生产效率提升35%',
    tags: ['AIoT', '大数据', '智能养殖'],
  },
  {
    id: 2,
    title: 'AI质检系统',
    company: '某汽车零部件制造商',
    industry: '智能制造',
    summary: '基于计算机视觉的零部件缺陷自动检测系统，准确率达99.2%',
    tags: ['计算机视觉', '质量检测'],
  },
  {
    id: 3,
    title: '智能供应链预测系统',
    company: '某大型零售企业',
    industry: '新零售',
    summary: '基于AI的需求预测与库存优化系统，库存周转率提升28%',
    tags: ['需求预测', '库存优化'],
  },
  {
    id: 4,
    title: '智能客服系统',
    company: '某金融机构',
    industry: '金融服务',
    summary: '基于NLP的智能客服与知识管理系统，客服响应速度提升80%',
    // image: '/images/case-finance.jpg',
    tags: ['自然语言处理', '智能客服'],
  },
  {
    id: 5,
    title: '设备预测性维护',
    company: '某能源企业',
    industry: '能源电力',
    summary: '工业设备健康状态监测与预测性维护系统，故障率降低60%',
    // image: '/images/case-energy.jpg',
    tags: ['预测性维护', '工业IoT'],
  },
  {
    id: 6,
    title: '个性化推荐系统',
    company: '某电商平台',
    industry: '电子商务',
    summary: '基于用户行为的个性化商品推荐引擎，转化率提升30%',
    // image: '/images/case-ecommerce.jpg',
    tags: ['推荐算法', '用户画像'],
  },
];

const CaseCard = styled(Card)(({ theme }) => ({
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
  transition: 'transform 0.3s ease',
  borderRadius: theme.shape.borderRadius * 2,
  boxShadow: theme.shadows[4],
  '&:hover': {
    transform: 'translateY(-5px)',
    boxShadow: theme.shadows[8],
  },
}));

const CaseCarousel = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [activeIndex, setActiveIndex] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const intervalRef = useRef<NodeJS.Timeout>();
  const carouselRef = useRef<HTMLDivElement>(null);

  // 每页显示的案例数量
  const itemsPerPage = isMobile ? 1 : 3;
  const totalPages = Math.ceil(caseStudies.length / itemsPerPage);

  // 自动滚动效果
  useEffect(() => {
    if (autoPlay) {
      intervalRef.current = setInterval(() => {
        setActiveIndex(prev => (prev + 1) % totalPages);
      }, 5000);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [autoPlay, totalPages]);

  // 手动切换案例
  const goToPrev = () => {
    setActiveIndex(prev => (prev - 1 + totalPages) % totalPages);
    if (autoPlay) setAutoPlay(false);
  };

  const goToNext = () => {
    setActiveIndex(prev => (prev + 1) % totalPages);
    if (autoPlay) setAutoPlay(false);
  };

  // 计算当前显示的案例
  const getVisibleCases = () => {
    const startIndex = activeIndex * itemsPerPage;
    return caseStudies.slice(startIndex, startIndex + itemsPerPage);
  };

  // CaseCarousel
  const goToCase = (index: number) => {
    setActiveIndex(index);
    if (autoPlay) setAutoPlay(false);
  };

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <Navigation />
      <Box sx={{ pt: 12, pb: 6 }}>
        <Container maxWidth="lg">
          <Fade in timeout={800}>
            <Box sx={{ mb: 6, textAlign: 'center' }}>
              <Typography 
                variant="h4" 
                gutterBottom
                sx={{ fontWeight: 600, color: theme.palette.text.primary }}
              >
                成功案例
              </Typography>
              <Typography 
                variant="subtitle1" 
                color="text.secondary"
                sx={{ maxWidth: 700, mx: 'auto', mt: 2, fontWeight: 300 }}
              >
                探索我们如何帮助客户实现数字化转型
              </Typography>
            </Box>
          </Fade>

          {/* 标题和控制按钮 */}
          <Box sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            mb: 4,
            px: isMobile ? 0 : 2,
          }}>
            <Typography variant="h5" component="h2" sx={{ fontWeight: 600 }}>
              精选案例展示
            </Typography>

            <Box>
              <IconButton
                onClick={() => setAutoPlay(!autoPlay)}
                sx={{ mr: 1 }}
              >
                {autoPlay ? <PauseIcon /> : <PlayArrowIcon />}
              </IconButton>
              <IconButton onClick={goToPrev} sx={{ mr: 1 }}>
                <ChevronLeftIcon />
              </IconButton>
              <IconButton onClick={goToNext}>
                <ChevronRightIcon />
              </IconButton>
            </Box>
          </Box>

          {/* 案例展示区域 */}
          <Box
            ref={carouselRef}
            sx={{
              display: 'flex',
              gap: 4,
              overflowX: 'auto',
              scrollSnapType: 'x mandatory',
              scrollBehavior: 'smooth',
              px: isMobile ? 2 : 0,
              py: 2,
              '&::-webkit-scrollbar': {
                display: 'none',
              },
              msOverflowStyle: 'none',
              scrollbarWidth: 'none',
            }}
          >
            {getVisibleCases().map((caseStudy) => (
              <Grow in timeout={800} key={caseStudy.id}>
                <Box
                  sx={{
                    flex: `0 0 ${isMobile ? '100%' : 'calc(33.333% - 32px)'}`,
                    scrollSnapAlign: 'start',
                  }}
                >
                  <CaseCard>
                    <CardMedia
                      component="img"
                      height="200"
                      alt={caseStudy.title}
                      sx={{
                        objectFit: 'cover',
                        borderTopLeftRadius: theme.shape.borderRadius * 2,
                        borderTopRightRadius: theme.shape.borderRadius * 2,
                      }} />
                    <CardContent sx={{ flexGrow: 1 }}>
                      <Typography
                        variant="h6"
                        component="h3"
                        gutterBottom
                        sx={{ fontWeight: 600 }}
                      >
                        {caseStudy.title}
                      </Typography>
                      <Typography
                        variant="subtitle1"
                        color="text.secondary"
                        gutterBottom
                      >
                        {caseStudy.company} · {caseStudy.industry}
                      </Typography>
                      <Typography
                        variant="body1"
                        paragraph
                        sx={{ mb: 2 }}
                      >
                        {caseStudy.summary}
                      </Typography>
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                        {caseStudy.tags.map((tag, index) => (
                          <Chip
                            key={index}
                            label={tag}
                            size="small"
                            sx={{
                              backgroundColor: theme.palette.action.selected,
                            }} />
                        ))}
                      </Box>
                    </CardContent>
                    <Box sx={{ p: 2 }}>
                      <Button
                        fullWidth
                        variant="contained"
                        sx={{
                          py: 1.5,
                          borderRadius: theme.shape.borderRadius,
                          background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
                          '&:hover': {
                            background: `linear-gradient(135deg, ${theme.palette.primary.dark} 0%, ${theme.palette.primary.main} 100%)`,
                          },
                        }}
                      >
                        查看详情
                      </Button>
                    </Box>
                  </CaseCard>
                </Box>
              </Grow>
            ))}
          </Box>

          {/* 指示器 */}
          <Box sx={{
            display: 'flex',
            justifyContent: 'center',
            mt: 4,
            gap: 1,
          }}>
            {Array.from({ length: totalPages }).map((_, index) => (
              <Box
                key={index}
                onClick={() => goToCase(index)}
                sx={{
                  width: 10,
                  height: 10,
                  borderRadius: '50%',
                  backgroundColor: index === activeIndex
                    ? theme.palette.primary.main
                    : theme.palette.action.disabled,
                  cursor: 'pointer',
                  transition: 'background-color 0.3s ease',
                  '&:hover': {
                    backgroundColor: theme.palette.primary.main,
                  },
                }} />
            ))}
          </Box>
        </Container>
      </Box>
    </Box>
  );    
};

export default CaseCarousel;