import { AppBar, Toolbar, Typography, Button, Container, useTheme } from '@mui/material';
import { styled } from '@mui/material/styles';
import { Link as RouterLink } from 'react-router-dom';

const StyledAppBar = styled(AppBar)(({ theme }) => ({
  background: `linear-gradient(135deg, ${theme.palette.primary.dark} 0%, ${theme.palette.primary.main} 100%)`,
  boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
  borderBottom: `1px solid ${theme.palette.primary.dark}`,
  position: 'fixed',
  top: 0,
  left: 0,
  right: 0,
  zIndex: theme.zIndex.appBar,
  height: '64px',
  backdropFilter: 'blur(8px)',
  backgroundColor: 'rgba(37, 99, 235, 0.95)', // primary.main with opacity
}));

const NavButton = styled(Button)(({ theme }) => ({
  color: 'rgba(255, 255, 255, 0.9)',
  margin: theme.spacing(1),
  borderRadius: theme.shape.borderRadius,
  fontSize: '0.9375rem',
  fontWeight: 500,
  letterSpacing: '0.01em',
  transition: 'all 0.2s ease',
  '&:hover': {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    color: '#ffffff',
    transform: 'translateY(-1px)',
  },
}));

const StyledLink = styled(RouterLink)({
  textDecoration: 'none',
  color: 'inherit',
  fontWeight: 500,
});

const Navigation = () => {
  const theme = useTheme();

  return (
    <StyledAppBar elevation={0}>
      <Container maxWidth={false} sx={{ px: { xs: 2, sm: 4 } }}>
        <Toolbar 
          disableGutters 
          sx={{ 
            minHeight: '0 !important',
            p: '0 !important'
          }}
        >
          <Typography
            variant="h6"
            sx={{
              flexGrow: 1,
              fontWeight: 600,
              color: theme.palette.primary.contrastText,
              fontSize: '1.125rem',
              letterSpacing: '-0.01em',
            }}
          >
            <StyledLink to="/">
            企业级AI解决方案
            </StyledLink>
          </Typography>
          <NavButton>
            <StyledLink to="/">首页</StyledLink>
          </NavButton>
          {/* <NavButton>
            <StyledLink to="/ai-search-comparator"> I搜索对比</StyledLink>
          </NavButton> */}
          <NavButton>
            <StyledLink to="/ai-person-search">AI搜客户</StyledLink>
          </NavButton>
          <NavButton>
            <StyledLink to="/report-generator">AI搜行业引擎</StyledLink>
          </NavButton>
          <NavButton>
            <StyledLink to="/solutions">AI解决方案</StyledLink>
          </NavButton>
          {/* <NavButton>
            <StyledLink to="/cases">成功案例</StyledLink>
          </NavButton> */}
          <NavButton>
            <StyledLink to="/contact">联系我们</StyledLink>
          </NavButton>
        </Toolbar>
      </Container>
    </StyledAppBar>
  );
};

export default Navigation;
