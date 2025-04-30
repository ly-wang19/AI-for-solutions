import { AppBar, Toolbar, Typography, Button, Container, useTheme, IconButton, Drawer, List, ListItem, ListItemText, useMediaQuery } from '@mui/material';
import { styled } from '@mui/material/styles';
import { Link as RouterLink } from 'react-router-dom';
import MenuIcon from '@mui/icons-material/Menu';
import { useState, useEffect } from 'react';

const StyledAppBar = styled(AppBar)(({ theme }) => ({
  background: `linear-gradient(135deg, ${theme.palette.primary.dark} 0%, ${theme.palette.primary.main} 100%)`,
  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
  borderBottom: `1px solid ${theme.palette.primary.dark}`,
  position: 'fixed',
  top: 0,
  left: 0,
  right: 0,
  zIndex: theme.zIndex.appBar,
  height: '64px',
  backdropFilter: 'blur(8px)',
  backgroundColor: 'rgba(25, 70, 186, 0.98)', // 更深的蓝色，降低透明度
}));

const NavButton = styled(Button)(({ theme }) => ({
  color: '#FFFFFF', // 完全不透明的白色
  margin: theme.spacing(1),
  borderRadius: theme.shape.borderRadius,
  fontSize: '0.9375rem !important', // 使用!important确保字体大小固定
  fontWeight: '600 !important', // 增加字体粗细并强制固定
  letterSpacing: '0.02em', // 增加字间距
  transition: 'all 0.2s ease',
  textShadow: '0px 1px 2px rgba(0, 0, 0, 0.2)', // 添加文字阴影
  '&:hover': {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    color: '#ffffff',
    transform: 'translateY(-1px)',
  },
}));

const StyledLink = styled(RouterLink)({
  textDecoration: 'none',
  color: 'inherit',
  fontWeight: '600 !important', // 增加字体粗细并强制固定
  textShadow: '0px 1px 2px rgba(0, 0, 0, 0.2)', // 添加文字阴影
  fontSize: 'inherit !important', // 继承父元素字体大小并强制固定
});

const DrawerLink = styled(RouterLink)({
  textDecoration: 'none',
  color: 'inherit',
  width: '100%',
  display: 'block',
  padding: '12px 16px',
  fontWeight: '600 !important', // 增加字体粗细并强制固定
  fontSize: '1rem !important', // 固定字体大小
});

const Navigation = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  // 确保组件完全挂载后再渲染，避免初始化渲染时的字体闪烁
  useEffect(() => {
    setMounted(true);
  }, []);

  const toggleDrawer = (open: boolean) => (event: React.KeyboardEvent | React.MouseEvent) => {
    if (
      event.type === 'keydown' &&
      ((event as React.KeyboardEvent).key === 'Tab' || (event as React.KeyboardEvent).key === 'Shift')
    ) {
      return;
    }
    setDrawerOpen(open);
  };

  const navigationItems = [
    { text: '首页', path: '/' },
    { text: '创始人搜索', path: '/ai-person-search' },
    // { text: '企业搜索', path: '/company-analyzer' },
    { text: '企业360°', path: '/company-360-analyzer' },
    { text: '行业报告', path: '/report-generator' },
    { text: '企业决策', path: '/business-decision' },
    { text: ' AI解决方案', path: '/solutions' },
//    { text: '产品对比', path: '/ai-search-comparator' },
    { text: '联系我们', path: '/contact' },
  ];

  const drawerContent = (
    <List sx={{ width: 250 }}>
      {navigationItems.map((item) => (
        <ListItem 
          button 
          key={item.text}
          onClick={toggleDrawer(false)}
          sx={{ 
            py: 1.5,
            '&:hover': {
              backgroundColor: 'rgba(37, 99, 235, 0.1)',
            }
          }}
        >
          <DrawerLink to={item.path}>
            <ListItemText 
              primary={item.text} 
              primaryTypographyProps={{
                fontWeight: 600,
                fontSize: '1rem',
                style: { fontSize: '1rem !important', fontWeight: '600 !important' } // 使用内联样式确保样式优先级
              }}
            />
          </DrawerLink>
        </ListItem>
      ))}
    </List>
  );

  // 如果组件尚未挂载，返回null或者返回一个占位符，避免初始渲染导致的闪烁
  if (!mounted) {
    return (
      <StyledAppBar elevation={0}>
        <Container maxWidth={false} sx={{ px: { xs: 2, sm: 4 } }}>
          <Toolbar disableGutters sx={{ minHeight: '64px !important' }} />
        </Container>
      </StyledAppBar>
    );
  }

  return (
    <StyledAppBar elevation={0}>
      <Container maxWidth={false} sx={{ px: { xs: 2, sm: 4 } }}>
        <Toolbar 
          disableGutters 
          sx={{ 
            minHeight: '64px !important',
            p: '0 !important'
          }}
        >
          <Typography
            variant="h6"
            sx={{
              flexGrow: 1,
              fontWeight: '700 !important', // 增加字体粗细并强制固定
              color: '#FFFFFF', // 纯白色
              fontSize: '1.125rem !important', // 固定字体大小
              letterSpacing: '-0.01em',
              textShadow: '0px 1px 2px rgba(0, 0, 0, 0.25)', // 添加文字阴影
              lineHeight: '1.5 !important', // 固定行高
            }}
          >
            <StyledLink to="/">
            {/* 多智引擎（MultiAgent Engine） */}
            企业AI解决方案
            </StyledLink>
          </Typography>

          {isMobile ? (
            <>
              <IconButton
                edge="end"
                color="inherit"
                aria-label="menu"
                onClick={toggleDrawer(true)}
              >
                <MenuIcon />
              </IconButton>
              <Drawer
                anchor="right"
                open={drawerOpen}
                onClose={toggleDrawer(false)}
              >
                {drawerContent}
              </Drawer>
            </>
          ) : (
            <>
              {navigationItems.map((item) => (
                <NavButton key={item.text} disableRipple>
                  <StyledLink to={item.path}>{item.text}</StyledLink>
                </NavButton>
              ))}
            </>
          )}
        </Toolbar>
      </Container>
    </StyledAppBar>
  );
};

export default Navigation;
