import { AppBar, Toolbar, Typography, Button, Container, useTheme, IconButton, Drawer, List, ListItem, ListItemText, useMediaQuery } from '@mui/material';
import { styled } from '@mui/material/styles';
import { Link as RouterLink } from 'react-router-dom';
import MenuIcon from '@mui/icons-material/Menu';
import { useState } from 'react';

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

const DrawerLink = styled(RouterLink)({
  textDecoration: 'none',
  color: 'inherit',
  width: '100%',
  display: 'block',
  padding: '12px 16px',
});

const Navigation = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [drawerOpen, setDrawerOpen] = useState(false);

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
    { text: 'AI搜客户', path: '/ai-person-search' },
    { text: 'AI搜行业引擎', path: '/report-generator' },
    { text: 'AI搜引擎对比', path: '/ai-search-comparator' },
    { text: 'AI解决方案', path: '/solutions' },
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
            <ListItemText primary={item.text} />
          </DrawerLink>
        </ListItem>
      ))}
    </List>
  );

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
                <NavButton key={item.text}>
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
