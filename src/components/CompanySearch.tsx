import React, { useState } from 'react';
import {
    Box,
    TextField,
    Button,
    CircularProgress,
    styled,
    IconButton,
    Tooltip,
    LinearProgress,
    Typography,
    Stepper,
    Step,
    StepLabel,
    useMediaQuery,
    useTheme,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import { aiSolutionService } from '../services/aiSolutionService';
import { CompanySearchResult, AIRecommendation } from '../services/api';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const StyledTextField = styled(TextField)({
    '& .MuiOutlinedInput-root': {
        borderRadius: '24px',
        '& fieldset': {
            borderColor: '#dfe1e5',
        },
        '&:hover fieldset': {
            borderColor: '#dfe1e5',
        },
        '&.Mui-focused fieldset': {
            borderColor: '#4285f4',
        },
    },
});

interface Props {
    onSearch: (query: string, files: File[]) => Promise<void>;
    isLoading: boolean;
    searchQuery: string;
    setSearchQuery: (query: string) => void;
    currentStep?: number;
}

const steps = [
    '收集企业信息',
    '分析业务需求',
    'AI场景推荐',
    '制定AI方案'
];

const CompanySearch = React.memo<Props>(({ onSearch, isLoading, searchQuery, setSearchQuery, currentStep = 0 }) => {
    const [files, setFiles] = useState<File[]>([]);
    const [isGenerating, setIsGenerating] = useState(false);
    const [currentProgressStep, setCurrentProgressStep] = useState(0);
    const [isSolutionGenerated, setIsSolutionGenerated] = useState(false);
    const navigate = useNavigate();
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            try {
                // 调用父组件提供的搜索函数
                await onSearch(searchQuery.trim(), files);
            } catch (error) {
                console.error('搜索处理失败:', error);
            }
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            setFiles(Array.from(e.target.files));
        }
    };

    return (
        <Box>
            <Box
                component="form"
                onSubmit={handleSubmit}
                sx={{
                    display: 'flex',
                    flexDirection: isMobile ? 'column' : 'row',
                    gap: isMobile ? 1 : 2,
                    width: '100%',
                    maxWidth: '800px',
                    mx: 'auto',
                    mb: 3
                }}
            >
                <StyledTextField
                    fullWidth
                    variant="outlined"
                    placeholder="输入公司名称..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    disabled={isLoading || isGenerating}
                    sx={{ mb: isMobile ? 1 : 0 }}
                />
                <Box sx={{ 
                    display: 'flex', 
                    flexDirection: 'row', 
                    justifyContent: isMobile ? 'space-between' : 'flex-start'
                }}>
                    <input
                        accept=".pdf,.doc,.docx,.txt"
                        style={{ display: 'none' }}
                        id="file-upload"
                        type="file"
                        multiple
                        onChange={handleFileChange}
                    />
                    <label htmlFor="file-upload">
                        <Tooltip title="上传文件">
                            <IconButton
                                component="span"
                                disabled={isLoading || isGenerating}
                                sx={{
                                    bgcolor: 'rgba(0, 0, 0, 0.04)',
                                    borderRadius: '50%',
                                    mr: 1,
                                    '&:hover': {
                                        bgcolor: 'rgba(0, 0, 0, 0.08)',
                                    },
                                }}
                            >
                                <AttachFileIcon />
                            </IconButton>
                        </Tooltip>
                    </label>
                    <Button
                        type="submit"
                        variant="contained"
                        disabled={!searchQuery.trim() || isLoading || isGenerating}
                        startIcon={isLoading ? <CircularProgress size={20} color="inherit" /> : <SearchIcon />}
                        sx={{
                            borderRadius: '24px',
                            px: 3,
                            minWidth: isMobile ? '120px' : '140px',
                        }}
                    >
                        {isLoading ? '正在分析...' : '查询'}
                    </Button>
                </Box>
            </Box>

            {files.length > 0 && (
                <Box sx={{ mb: 2, px: 2 }}>
                    <Typography variant="body2" color="text.secondary">
                        已上传 {files.length} 个文件:
                    </Typography>
                    <Box component="ul" sx={{ m: 0, pl: 2 }}>
                        {files.map((file, index) => (
                            <Typography 
                                component="li" 
                                variant="body2" 
                                color="text.secondary" 
                                key={index}
                                sx={{ 
                                    whiteSpace: 'nowrap',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    maxWidth: '100%'
                                }}
                            >
                                {file.name}
                            </Typography>
                        ))}
                    </Box>
                </Box>
            )}

            {isLoading && (
                <Box sx={{ width: '100%', mt: 2 }}>
                    <Stepper activeStep={currentStep} alternativeLabel={!isMobile}>
                        {steps.map((label, index) => (
                            <Step key={label}>
                                <StepLabel sx={{ 
                                    '& .MuiStepLabel-label': {
                                        fontSize: isMobile ? '0.75rem' : '0.875rem'
                                    }
                                }}>
                                    {isMobile ? (index === currentStep ? label : '') : label}
                                </StepLabel>
                            </Step>
                        ))}
                    </Stepper>
                    <LinearProgress sx={{ mt: 2 }} />
                </Box>
            )}
        </Box>
    );
});

export default CompanySearch;