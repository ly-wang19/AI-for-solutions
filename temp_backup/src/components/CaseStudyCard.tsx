import { 
  Card, 
  CardContent, 
  Typography, 
  Box,
  Chip,
  Stack
} from '@mui/material';
import { styled } from '@mui/material/styles';

interface CaseStudy {
  id: number;
  company: string;
  industry: string;
  solution: string;
  results: string;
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
              fontWeight: 600,
              color: 'text.primary'
            }}
          >
            {caseStudy.company}
          </Typography>
          
          <Box>
            <Chip 
              label={caseStudy.industry}
              color="primary"
              size="small"
              sx={{ mr: 1 }}
            />
            <Chip 
              label={caseStudy.solution}
              color="secondary"
              size="small"
            />
          </Box>

          <Typography 
            variant="body1" 
            color="text.secondary"
            sx={{ 
              mt: 2,
              fontWeight: 500
            }}
          >
            成效：
          </Typography>
          <Typography 
            variant="body1" 
            color="success.main"
            sx={{ fontWeight: 500 }}
          >
            {caseStudy.results}
          </Typography>
        </Stack>
      </CardContent>
    </StyledCard>
  );
};

export default CaseStudyCard;