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
    onSearch: (query: string, files: File[]) => Promise<{
        companyInfo: CompanySearchResult;
        aiRecommendations: AIRecommendation[];
    } | null>;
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
    

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const apiBaseUrl = import.meta.env.VITE_API_URL
            ? `${import.meta.env.VITE_API_URL}/api`
            : 'http://localhost:3001/api';
        if (searchQuery.trim()) {
            try {
                setIsGenerating(true);
                setCurrentProgressStep(0); // 重置进度
                
                // 调用搜索函数
                console.log('开始搜索公司:', searchQuery.trim());
                setCurrentProgressStep(1); // 收集企业信息
                let searchResult = await onSearch(searchQuery.trim(), files);
                console.log('搜索结果:', searchResult);
                
                if (!searchResult) {
                    console.log('搜索失败，尝试从后端API获取数据...');
                    try {
                        const encodedCompanyName = encodeURIComponent(searchQuery.trim());
                        console.log('encodedCompanyName:', encodedCompanyName); 
                        // 从后端API获取公司信息
                        const companyResponse = await axios.get(`${apiBaseUrl}/companies/${encodedCompanyName}`, {
                            headers: {
                                'Accept': 'application/json',
                                'Content-Type': 'application/json'
                            }
                        });

                        // 检查响应是否为JSON
                        if (typeof companyResponse.data === 'string' && companyResponse.data.includes('<!doctype html>')) {
                            throw new Error('后端API返回了HTML而不是JSON数据，请检查后端服务是否正常运行');
                        }

                        if (companyResponse.data) {
                            console.log('从后端获取到公司信息:', companyResponse.data);
                            
                            // 获取公司的推荐方案
                            setCurrentProgressStep(2); // 分析业务需求
                            const recommendationsResponse = await axios.get(`${apiBaseUrl}/companies/${encodedCompanyName}/recommendations`, {
                                headers: {
                                    'Accept': 'application/json',
                                    'Content-Type': 'application/json'
                                }
                            });

                            // 检查响应是否为JSON
                            if (typeof recommendationsResponse.data === 'string' && recommendationsResponse.data.includes('<!doctype html>')) {
                                throw new Error('后端API返回了HTML而不是JSON数据，请检查后端服务是否正常运行');
                            }
                            
                            searchResult = {
                                companyInfo: companyResponse.data,
                                aiRecommendations: recommendationsResponse.data || []
                            };
                        } else {
                            console.error('后端API中也没有找到相关数据');
                            return;
                        }
                    } catch (apiError) {
                        console.error('从后端API获取数据失败:', apiError);
                        if (axios.isAxiosError(apiError)) {
                            if (apiError.response) {
                                console.error('API响应状态:', apiError.response.status);
                                console.error('API响应数据:', apiError.response.data);
                            } else if (apiError.request) {
                                console.error('没有收到API响应:', apiError.request);
                            } else {
                                console.error('API请求配置错误:', apiError.message);
                            }
                        }
                        return;
                    }
                }

                if (!searchResult.companyInfo) {
                    console.error('搜索失败：未获取到公司信息');
                    return;
                }

                if (!searchResult.aiRecommendations || searchResult.aiRecommendations.length === 0) {
                    console.error('搜索失败：未获取到AI推荐');
                    return;
                }
                
                console.log('搜索完成，开始生成解决方案');
                console.log('公司信息:', searchResult.companyInfo);
                console.log('AI推荐:', searchResult.aiRecommendations);
                
                setCurrentProgressStep(3); // AI场景推荐
                
                // 生成唯一的解决方案ID
                const solutionId = `${searchResult.companyInfo.name}_${Date.now()}`;
                console.log('生成的solutionId:', solutionId);
                
                // 将解决方案数据保存到localStorage
                const solutionData = {
                    companyInfo: searchResult.companyInfo,
                    recommendations: searchResult.aiRecommendations,
                    generatedAt: new Date().toISOString()
                };
                
                localStorage.setItem(`solution_${solutionId}`, JSON.stringify(solutionData));
                console.log('保存到localStorage的solutionData:', solutionData);

                try {
                    // 生成解决方案
                    console.log('开始调用AI生成解决方案...');
                    setCurrentProgressStep(3); // 保持在AI场景推荐步骤
                    const generatedSolution = await aiSolutionService.generateAISolution(
                        searchResult.companyInfo,
                        searchResult.aiRecommendations
                    );
                    
                    if (!generatedSolution) {
                        throw new Error('生成解决方案失败：未获取到生成的解决方案');
                    }
                    
                    console.log('解决方案生成成功:', generatedSolution);
                    setIsSolutionGenerated(true); // 标记方案已生成
                    setCurrentProgressStep(4); // 只有在方案生成成功后，才进入制定AI方案步骤
                    
                    // 保存生成的解决方案
                    localStorage.setItem(`generated_solution_${solutionId}`, JSON.stringify(generatedSolution));
                    console.log('保存到localStorage的generatedSolution:', generatedSolution);
                    
                    // 在新标签页打开静态页面
                    const staticPageUrl = `/static/${encodeURIComponent(solutionId)}`;
                    console.log('打开静态页面的URL:', staticPageUrl);
                    window.open(staticPageUrl, '_blank');
                    
                } catch (error) {
                    console.error('生成解决方案失败:', error);
                    throw error; // 重新抛出错误以便上层捕获
                }
                
            } catch (error) {
                console.error('处理解决方案失败:', error);
                // 这里可以添加错误提示UI
            } finally {
                setIsGenerating(false);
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
                    gap: 2,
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
                />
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
                                color: 'primary.main',
                                '&:hover': {
                                    color: 'primary.dark',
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
                    size="large"
                    disabled={isLoading || isGenerating}
                    startIcon={isLoading || isGenerating ? (
                        <CircularProgress size={18} />
                    ) : (
                        <SearchIcon fontSize="small" />
                    )}
                    sx={{
                        minWidth: '200px',
                        borderRadius: '24px',
                        background: `linear-gradient(135deg, #4a6cf7 0%, #6a8dff 100%)`,
                        '&:hover': {
                            background: `linear-gradient(135deg, #6a8dff 0%, #4a6cf7 100%)`,
                        },
                    }}
                >
                    {isLoading ? '分析中...' : isGenerating ? '生成方案中...' : '生成解决方案'}
                </Button>
            </Box>
            
            {(isLoading || isGenerating) && (
                <Box sx={{ width: '100%', mt: 3 }}>
                    <Stepper activeStep={currentProgressStep} alternativeLabel>
                        {steps.map((label, index) => (
                            <Step key={label} completed={index < currentProgressStep || (index === 3 && isSolutionGenerated)}>
                                <StepLabel>{label}</StepLabel>
                            </Step>
                        ))}
                    </Stepper>
                    <Box sx={{ width: '100%', mt: 2 }}>
                        <LinearProgress 
                            variant="determinate" 
                            value={isSolutionGenerated ? 100 : (currentProgressStep + 1) * 25} 
                            sx={{ height: 8, borderRadius: 4 }}
                        />
                        <Typography 
                            variant="body2" 
                            color="text.secondary" 
                            align="center" 
                            sx={{ mt: 1 }}
                        >
                            {isSolutionGenerated ? '方案生成完成' : `${steps[currentProgressStep]}中...`}
                        </Typography>
                    </Box>
                </Box>
            )}
        </Box>
    );
});

export default CompanySearch;