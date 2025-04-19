import { useState } from 'react';
import { 
  Box,
  Container,
  Typography,
  TextField,
  Button,
  Grid,
  Paper,
  useTheme,
  Alert,
  AlertTitle,
  Divider,
  Fade,
  Grow
} from '@mui/material';
import { styled } from '@mui/material/styles';
import EmailIcon from '@mui/icons-material/Email';
import PhoneIcon from '@mui/icons-material/Phone';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import SendIcon from '@mui/icons-material/Send';
import Navigation from '../components/Navigation';

const ContactForm = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(4),
  borderRadius: theme.shape.borderRadius * 2,
  boxShadow: theme.shadows[4],
  background: `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${theme.palette.grey[50]} 100%)`,
}));

const ContactCard = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  padding: theme.spacing(3),
  backgroundColor: theme.palette.background.paper,
  borderRadius: theme.shape.borderRadius * 2,
  boxShadow: theme.shadows[2],
  height: '100%',
  transition: 'transform 0.3s ease',
  '&:hover': {
    transform: 'translateY(-5px)',
    boxShadow: theme.shadows[4],
  },
}));

const ContactPage = () => {
  const theme = useTheme();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    message: ''
  });
  const [errors, setErrors] = useState({
    name: false,
    email: false,
    phone: false,
    message: false
  });
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const validateEmail = (email: string) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  };

  const validatePhone = (phone: string) => {
    const re = /^[+]?[(]?[0-9]{1,4}[)]?[-\s./0-9]*$/;
    return re.test(phone);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    if (errors[name as keyof typeof errors]) {
      setErrors(prev => ({ ...prev, [name]: false }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const newErrors = {
      name: !formData.name.trim(),
      email: !validateEmail(formData.email),
      phone: formData.phone ? !validatePhone(formData.phone) : false,
      message: !formData.message.trim()
    };
    
    setErrors(newErrors);
    
    if (Object.values(newErrors).some(error => error)) {
      return;
    }
    
    setSubmitStatus('idle');
    setTimeout(() => {
      console.log('Form submitted:', formData);
      setSubmitStatus('success');
      setFormData({
        name: '',
        email: '',
        phone: '',
        company: '',
        message: ''
      });
    }, 1500);
  };

  return (
    <Box sx={{ 
      display: 'flex', 
      flexDirection: 'column', 
      minHeight: '100vh',
      backgroundColor: theme.palette.background.default,
    }}>
      <Navigation />
      
      <Box component="main" sx={{ flex: 1, pt: 12, pb: 6 }}>
        <Container maxWidth="lg">
          <Fade in timeout={800}>
            <Box sx={{ mb: 6, textAlign: 'center' }}>
              <Typography 
                variant="h4" 
                component="h1" 
                gutterBottom
                sx={{ 
                  fontWeight: 600,
                  color: theme.palette.text.primary
                }}
              >
                联系我们
              </Typography>
              
              <Typography 
                variant="subtitle1" 
                color="text.secondary"
                sx={{ 
                  maxWidth: 700,
                  mx: 'auto',
                  mt: 2,
                  fontWeight: 300
                }}
              >
                无论您有任何问题或需求，我们的专业团队都随时准备为您提供帮助
              </Typography>
            </Box>
          </Fade>

          <Grid container spacing={6}>
            <Grid item xs={12} md={6}>
              <Grow in timeout={1000}>
                <ContactForm elevation={3}>
                  <Typography 
                    variant="h5" 
                    component="h2" 
                    gutterBottom
                    sx={{ 
                      fontWeight: 600,
                      mb: 4,
                      color: theme.palette.text.primary
                    }}
                  >
                    发送消息
                  </Typography>
                  
                  {submitStatus === 'success' && (
                    <Alert severity="success" sx={{ mb: 4 }}>
                      <AlertTitle>发送成功</AlertTitle>
                      您的消息已成功发送，我们将尽快与您联系！
                    </Alert>
                  )}
                  
                  {submitStatus === 'error' && (
                    <Alert severity="error" sx={{ mb: 4 }}>
                      <AlertTitle>发送失败</AlertTitle>
                      提交过程中出现问题，请稍后再试
                    </Alert>
                  )}
                  
                  <form onSubmit={handleSubmit}>
                    <Grid container spacing={3}>
                      <Grid item xs={12} sm={6}>
                        <TextField
                          fullWidth
                          label="您的姓名"
                          name="name"
                          value={formData.name}
                          onChange={handleChange}
                          error={errors.name}
                          helperText={errors.name ? "请输入您的姓名" : ""}
                          required
                        />
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <TextField
                          fullWidth
                          label="电子邮箱"
                          name="email"
                          type="email"
                          value={formData.email}
                          onChange={handleChange}
                          error={errors.email}
                          helperText={errors.email ? "请输入有效的邮箱地址" : ""}
                          required
                        />
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <TextField
                          fullWidth
                          label="联系电话"
                          name="phone"
                          value={formData.phone}
                          onChange={handleChange}
                          error={errors.phone}
                          helperText={errors.phone ? "请输入有效的电话号码" : ""}
                        />
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <TextField
                          fullWidth
                          label="公司名称"
                          name="company"
                          value={formData.company}
                          onChange={handleChange}
                        />
                      </Grid>
                      <Grid item xs={12}>
                        <TextField
                          fullWidth
                          label="您的消息"
                          name="message"
                          value={formData.message}
                          onChange={handleChange}
                          multiline
                          rows={5}
                          error={errors.message}
                          helperText={errors.message ? "请输入您的消息内容" : ""}
                          required
                        />
                      </Grid>
                      <Grid item xs={12}>
                        <Button
                          type="submit"
                          variant="contained"
                          size="large"
                          startIcon={<SendIcon />}
                          fullWidth
                          sx={{ 
                            py: 2,
                            fontSize: '1rem',
                            fontWeight: 600,
                            background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
                            '&:hover': {
                              background: `linear-gradient(135deg, ${theme.palette.primary.dark} 0%, ${theme.palette.primary.main} 100%)`,
                            },
                          }}
                        >
                          发送消息
                        </Button>
                      </Grid>
                    </Grid>
                  </form>
                </ContactForm>
              </Grow>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <Grow in timeout={1200}>
                <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                  <Typography 
                    variant="h5" 
                    component="h2" 
                    gutterBottom
                    sx={{ 
                      fontWeight: 600,
                      mb: 4,
                      color: theme.palette.text.primary
                    }}
                  >
                    联系信息
                  </Typography>
                  
                  <Grid container spacing={3} sx={{ flex: 1 }}>
                    <Grid item xs={12}>
                      <ContactCard>
                        <EmailIcon 
                          sx={{ 
                            fontSize: 40,
                            color: theme.palette.primary.main,
                            mr: 3
                          }} 
                        />
                        <Box>
                          <Typography variant="h6" component="h3" gutterBottom>
                            电子邮件
                          </Typography>
                          <Typography variant="body1" color="text.secondary">
                            wly999666@gmails.com
                          </Typography>
                        </Box>
                      </ContactCard>
                    </Grid>
                    
                    <Grid item xs={12}>
                      <ContactCard>
                        <PhoneIcon 
                          sx={{ 
                            fontSize: 40,
                            color: theme.palette.primary.main,
                            mr: 3
                          }} 
                        />
                        <Box>
                          <Typography variant="h6" component="h3" gutterBottom>
                            客服电话
                          </Typography>
                          <Typography variant="body1" color="text.secondary">
                            
                          </Typography>
                          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                            工作日: 9:00 - 18:00
                          </Typography>
                        </Box>
                      </ContactCard>
                    </Grid>
                    
                    <Grid item xs={12}>
                      <ContactCard>
                        <LocationOnIcon 
                          sx={{ 
                            fontSize: 40,
                            color: theme.palette.primary.main,
                            mr: 3
                          }} 
                        />
                        <Box>
                          <Typography variant="h6" component="h3" gutterBottom>
                            公司地址
                          </Typography>
                          <Typography variant="body1" color="text.secondary">
                            深圳
                          </Typography>
                        </Box>
                      </ContactCard>
                    </Grid>
                  </Grid>
                  
                  <Divider sx={{ my: 4 }} />
                  
                  <Typography variant="h6" component="h3" gutterBottom sx={{ fontWeight: 600 }}>
                    关注我们
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 2 }}>
                    <Button 
                      variant="outlined" 
                      size="small"
                      sx={{
                        borderColor: theme.palette.primary.main,
                        color: theme.palette.primary.main,
                        '&:hover': {
                          borderColor: theme.palette.primary.dark,
                          backgroundColor: theme.palette.primary.light,
                        },
                      }}
                    >
                      微信
                    </Button>
                    <Button 
                      variant="outlined" 
                      size="small"
                      sx={{
                        borderColor: theme.palette.primary.main,
                        color: theme.palette.primary.main,
                        '&:hover': {
                          borderColor: theme.palette.primary.dark,
                          backgroundColor: theme.palette.primary.light,
                        },
                      }}
                    >
                      微博
                    </Button>
                    <Button 
                      variant="outlined" 
                      size="small"
                      sx={{
                        borderColor: theme.palette.primary.main,
                        color: theme.palette.primary.main,
                        '&:hover': {
                          borderColor: theme.palette.primary.dark,
                          backgroundColor: theme.palette.primary.light,
                        },
                      }}
                    >
                      LinkedIn
                    </Button>
                  </Box>
                </Box>
              </Grow>
            </Grid>
          </Grid>
        </Container>
      </Box>
    </Box>
  );
};

export default ContactPage;