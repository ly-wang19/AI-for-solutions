import React from 'react';
import { Typography, List, ListItem, ListItemIcon, ListItemText, Paper, Box } from '@mui/material';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import { styled } from '@mui/material/styles';

const StyledPaper = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(3),
  height: '100%',
  transition: 'all 0.3s ease-in-out',
  '&:hover': {
    boxShadow: theme.shadows[4],
  },
}));

interface RelatedQuestionsProps {
  questions: string[];
}

const RelatedQuestionsSection: React.FC<RelatedQuestionsProps> = ({ questions }) => {
  return (
    <StyledPaper>
      <Box sx={{ mb: 2 }}>
        <Typography variant="h6" gutterBottom sx={{ 
          display: 'flex', 
          alignItems: 'center',
          gap: 1
        }}>
          <HelpOutlineIcon />
          相关问题
        </Typography>
        <Typography variant="body2" color="text.secondary">
          以下是与该人物相关的热门问题，可能对您的研究有所帮助
        </Typography>
      </Box>
      
      <List>
        {questions.map((question, index) => (
          <ListItem key={index} alignItems="flex-start">
            <ListItemIcon sx={{ minWidth: 36 }}>
              <HelpOutlineIcon color="primary" fontSize="small" />
            </ListItemIcon>
            <ListItemText primary={question} />
          </ListItem>
        ))}
      </List>
    </StyledPaper>
  );
};

export default RelatedQuestionsSection; 