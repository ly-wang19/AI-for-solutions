import React, { useState } from 'react';
import {
    Box,
    Paper,
    TextField,
    Button,
    Grid,
    Typography,
    CircularProgress,
    Divider,
    styled,
    Alert,
    Snackbar,
    AppBar,
    Toolbar,
    Container
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import CompareArrowsIcon from '@mui/icons-material/CompareArrows';

const SearchContainer = styled(Paper)(({ theme }) => ({
    padding: theme.spacing(3),
    marginBottom: theme.spacing(3),
    borderRadius: '12px',
    boxShadow: '0 1px 6px rgba(32,33,36,.28)'
}));

const ResultContainer = styled(Paper)(({ theme }) => ({
    padding: theme.spacing(2),
    height: '600px',
    overflow: 'auto',
    borderRadius: '12px',
    boxShadow: '0 1px 6px rgba(32,33,36,.28)'
}));

const AISearchComparator: React.FC = () => {
    const [searchQuery, setSearchQuery] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [results, setResults] = useState<{
        [key: string]: {
            content: string;
            links: string[] | Array<{title: string, source: string}>;
            status: 'success' | 'error' | 'loading';
            error?: string;
        }
    }>({
        '秘塔': { content: '', links: [], status: 'loading' },
        'DeepSeek': { content: '', links: [], status: 'loading' },
        '夸克AI': { content: '', links: [], status: 'loading' }
    });

    const handleSearch = async () => {
        if (!searchQuery.trim()) {
            setError('请输入搜索内容');
            return;
        }
        
        setIsLoading(true);
        setError(null);
        setResults({
            '秘塔': { content: '', links: [], status: 'loading' },
            'DeepSeek': { content: '', links: [], status: 'loading' },
            '夸克AI': { content: '', links: [], status: 'loading' }
        });

        try {
            console.log('开始搜索:', searchQuery);
            const response = await fetch('http://localhost:3001/api/ai-search', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify({ query: searchQuery }),
                credentials: 'include'
            });
            
            console.log('收到响应:', response.status);
            const data = await response.json();
            console.log('解析后的数据:', data);
            
            if (!response.ok) {
                throw new Error(data.error || '搜索请求失败');
            }
            
            if (data.results) {
                setResults(data.results);
            } else {
                throw new Error('无效的响应格式');
            }
        } catch (error) {
            console.error('搜索失败:', error);
            setError(error instanceof Error ? error.message : '搜索失败，请稍后重试');
            setResults({
                '秘塔': { content: '', links: [], status: 'error', error: '搜索失败' },
                'DeepSeek': { content: '', links: [], status: 'error', error: '搜索失败' },
                '夸克AI': { content: '', links: [], status: 'error', error: '搜索失败' }
            });
        } finally {
            setIsLoading(false);
        }
    };

    const renderResult = (source: string) => {
        const result = results[source];
        
        if (result.status === 'loading') {
            return (
                <Box display="flex" justifyContent="center" alignItems="center" height="100%">
                    <CircularProgress />
                    <Typography variant="body2" sx={{ ml: 2 }}>
                        正在搜索中...
                    </Typography>
                </Box>
            );
        }

        if (result.status === 'error') {
            return (
                <Alert severity="error">
                    {result.error || '搜索失败'}
                </Alert>
            );
        }

        return (
            <>
                <Typography variant="body1" paragraph>
                    {result.content || '暂无搜索结果'}
                </Typography>
                {result.links && result.links.length > 0 && (
                    <>
                        <Typography variant="subtitle1" gutterBottom>
                            参考链接：
                        </Typography>
                        <ul>
                            {Array.isArray(result.links) && result.links.map((link, index) => (
                                <li key={index}>
                                    {typeof link === 'string' ? (
                                        <a href={link} target="_blank" rel="noopener noreferrer">
                                            {link}
                                        </a>
                                    ) : (
                                        <div>
                                            <Typography variant="subtitle2">{link.title}</Typography>
                                            <Typography variant="body2" color="textSecondary">{link.source}</Typography>
                                        </div>
                                    )}
                                </li>
                            ))}
                        </ul>
                    </>
                )}
            </>
        );
    };

    return (
        <>
            <AppBar position="static" color="primary" elevation={0}>
                <Toolbar>
                    <CompareArrowsIcon sx={{ mr: 2 }} />
                    <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
                        AI搜索比较器
                    </Typography>
                </Toolbar>
            </AppBar>
            
            <Container maxWidth="xl">
                <Box sx={{ p: 3 }}>
                    <SearchContainer>
                        <Grid container spacing={2} alignItems="center">
                            <Grid item xs={12} md={10}>
                                <TextField
                                    fullWidth
                                    label="输入搜索内容"
                                    variant="outlined"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                                    error={!!error}
                                    helperText={error}
                                />
                            </Grid>
                            <Grid item xs={12} md={2}>
                                <Button
                                    fullWidth
                                    variant="contained"
                                    color="primary"
                                    onClick={handleSearch}
                                    disabled={isLoading}
                                    startIcon={isLoading ? <CircularProgress size={20} /> : <SearchIcon />}
                                >
                                    搜索
                                </Button>
                            </Grid>
                        </Grid>
                    </SearchContainer>

                    <Grid container spacing={3}>
                        {['秘塔', 'DeepSeek', '夸克AI'].map((source) => (
                            <Grid item xs={12} md={4} key={source}>
                                <ResultContainer>
                                    <Typography variant="h6" gutterBottom>
                                        {source} 搜索结果
                                    </Typography>
                                    <Divider sx={{ my: 2 }} />
                                    {renderResult(source)}
                                </ResultContainer>
                            </Grid>
                        ))}
                    </Grid>
                </Box>
            </Container>
        </>
    );
};

export default AISearchComparator; 