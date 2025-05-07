import React from 'react';
import { 
  Card, 
  CardContent, 
  Typography, 
  Box,
  Chip,
  Stack,
  Button,
  ButtonGroup
} from '@mui/material';
import { styled } from '@mui/material/styles';
import LaunchIcon from '@mui/icons-material/Launch';

interface CaseStudy {
  id: number;
  company: string;
  industry: string;
  solution: string;
  results: string;
  link?: string;
  links?: {
    doctor?: string;
    patient?: string;
  };
}

interface Props {
  caseStudy: CaseStudy;
}

const StyledCard = styled(Card)(({ theme }) => ({
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
  transition: 'all 0.3s ease',
  borderRadius: theme.shape.borderRadius * 2,
  '&:hover': {
    transform: 'translateY(-4px)',
    boxShadow: theme.shadows[8],
  },
}));

// 全局样式
const globalTextStyle = {
  fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
  WebkitFontSmoothing: 'antialiased',
  MozOsxFontSmoothing: 'grayscale',
};

const CaseStudyCard: React.FC<Props> = ({ caseStudy }) => {
  return (
    <StyledCard>
      <CardContent sx={{ flex: 1, p: 3 }}>
        <Stack spacing={2}>
          <Typography 
            variant="h5" 
            component="h3"
            gutterBottom 
            sx={{ 
              ...globalTextStyle,
              fontWeight: 600,
              color: 'text.primary',
              fontSize: '1.25rem !important' // 固定字体大小
            }}
          >
            {caseStudy.company}
          </Typography>
          
          <Box>
            <Chip 
              label={caseStudy.industry}
              color="primary"
              size="small"
              sx={{ 
                mr: 1,
                '& .MuiChip-label': {
                  fontSize: '0.75rem !important',
                  fontWeight: 500
                }
              }}
            />
            <Chip 
              label={caseStudy.solution}
              color="secondary"
              size="small"
              sx={{ 
                '& .MuiChip-label': {
                  fontSize: '0.75rem !important',
                  fontWeight: 500
                }
              }}
            />
          </Box>

          <Typography 
            variant="body1" 
            color="text.secondary"
            sx={{ 
              ...globalTextStyle,
              mt: 2,
              fontWeight: 500,
              fontSize: '0.875rem !important' // 固定字体大小
            }}
          >
            成效：
          </Typography>
          <Typography 
            variant="body1" 
            color="success.main"
            sx={{ 
              ...globalTextStyle,
              fontWeight: 500,
              fontSize: '0.875rem !important' // 固定字体大小
            }}
          >
            {caseStudy.results}
          </Typography>

          {caseStudy.link && (
            <Button
              variant="outlined"
              color="primary"
              endIcon={<LaunchIcon />}
              onClick={() => window.open(caseStudy.link, '_blank')}
              sx={{ mt: 2 }}
            >
              访问案例
            </Button>
          )}

          {caseStudy.links && (
            <ButtonGroup variant="outlined" color="primary" sx={{ mt: 2 }}>
              {caseStudy.links.doctor && (
                <Button
                  endIcon={<LaunchIcon />}
                  onClick={() => window.open(caseStudy.links?.doctor, '_blank')}
                >
                  医生端
                </Button>
              )}
              {caseStudy.links.patient && (
                <Button
                  endIcon={<LaunchIcon />}
                  onClick={() => window.open(caseStudy.links?.patient, '_blank')}
                >
                  病人端
                </Button>
              )}
            </ButtonGroup>
          )}
        </Stack>
      </CardContent>
    </StyledCard>
  );
};

export default CaseStudyCard;