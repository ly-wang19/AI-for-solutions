import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Container,
  Typography,
  TextField,
  Button,
  Card,
  CardContent,
  Grid,
  Paper,
  Chip,
  LinearProgress,
  Avatar,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  useTheme,
  Snackbar,
  Alert,
  Fade,
  CircularProgress,
  Divider,
  ListItemIcon,
  IconButton,
  Tooltip
} from '@mui/material';
import {
  Timeline,
  TimelineItem,
  TimelineOppositeContent,
  TimelineSeparator,
  TimelineDot,
  TimelineConnector,
  TimelineContent
} from '@mui/lab';
import { styled } from '@mui/material/styles';
import Navigation from './Navigation';
import { personApi } from '../api/personApi';
import SearchIcon from '@mui/icons-material/Search';
import BusinessIcon from '@mui/icons-material/Business';
import SchoolIcon from '@mui/icons-material/School';
import PeopleIcon from '@mui/icons-material/People';
import EventIcon from '@mui/icons-material/Event';
import TimelineIcon from '@mui/icons-material/Timeline';
import ScienceIcon from '@mui/icons-material/Science';
import DescriptionIcon from '@mui/icons-material/Description';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import AutoGraphIcon from '@mui/icons-material/AutoGraph';
import EmojiObjectsIcon from '@mui/icons-material/EmojiObjects';
import VerifiedIcon from '@mui/icons-material/Verified';
import PublicIcon from '@mui/icons-material/Public';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import RefreshIcon from '@mui/icons-material/Refresh';
import * as echarts from 'echarts';
import PersonIcon from '@mui/icons-material/Person';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';

const StyledCard = styled(Card)(({ theme }) => ({
  marginBottom: theme.spacing(2),
  transition: 'transform 0.2s, box-shadow 0.2s',
  '&:hover': {
    transform: 'translateY(-4px)',
    boxShadow: theme.shadows[4],
  },
}));

const SectionTitle = styled(Typography)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(1),
  marginBottom: theme.spacing(2),
  marginTop: theme.spacing(4),
  '&:first-of-type': {
    marginTop: 0,
  },
}));

// 百科内容显示组件
const EncyclopediaContent = ({ content }: { content: string }) => {
  if (!content) return null;

  // 添加调试日志
  console.log('显示百科内容:', {
    contentLength: content.length,
    isJsonFormat: content.startsWith('{'),
    firstChars: content.substring(0, 50)
  });
  
  // 解析内容 - 支持新的JSON格式
  let summaryContent = '';
  let biographyContent = '';
  let wikiContent = '';
  
  try {
    // 尝试解析JSON格式
    if (content.startsWith('{')) {
      const parsedContent = JSON.parse(content);
      summaryContent = parsedContent.summary || '';
      biographyContent = parsedContent.biography || '';
      wikiContent = parsedContent.wikiContent || '';
      
      console.log('成功解析JSON格式百科内容:', {
        hasSummary: Boolean(summaryContent),
        summaryLength: summaryContent.length,
        hasBiography: Boolean(biographyContent),
        biographyLength: biographyContent.length,
        hasWikiContent: Boolean(wikiContent),
        wikiContentLength: wikiContent.length
      });
    } 
    // 兼容旧格式
    else {
      // 提取模型总结部分 - 使用已经处理好的内容
      if (content.includes('【模型总结】')) {
        const parts = content.split('【模型总结】');
        if (parts.length > 1) {
          // 获取模型总结内容
          const summaryPart = parts[1];
          if (summaryPart.includes('\n\n')) {
            // 取到空行为止
            summaryContent = summaryPart.split('\n\n')[0].trim();
            // 剩余内容作为个人履历
            biographyContent = parts[1].substring(summaryContent.length).trim();
          } else {
            // 如果没有明确分隔符
            summaryContent = summaryPart.trim();
          }
        }
      } else {
        // 如果没有模型总结标记，整个内容都作为个人履历
        biographyContent = content.trim();
      }
    }
  } catch (error) {
    console.error('解析百科内容失败:', error);
    // 如果解析失败，使用原始内容作为个人履历
    biographyContent = content;
  }

  // 定义部分内容的类型
  interface ContentSection {
    title: string;
    content?: string;
    jsxContent?: React.ReactNode;
    highlight?: boolean;
    isWikiStyle?: boolean;
    defaultCollapsed?: boolean;
  }

  const sections: ContentSection[] = [];
  
  // 添加人物概要部分
  if (summaryContent) {
    sections.push({ 
      title: '人物概要', 
      content: summaryContent,
      highlight: true 
    });
  }
  
  // 添加个人履历部分
  if (biographyContent) {
    sections.push({ 
      title: '个人履历', 
      content: biographyContent 
    });
  }
  
  // 添加维基百科风格内容部分
  if (wikiContent) {
    // 分段处理维基内容，以==为分隔符
    const wikiSections = wikiContent.split(/==\s+(.*?)\s+==/g).filter(Boolean);
    
    // 如果有章节标题
    if (wikiSections.length > 1) {
      // 创建带有标题的章节
      const formattedWikiContent = [];
      
      for (let i = 0; i < wikiSections.length; i += 2) {
        // 如果是标题和内容成对出现
        if (i + 1 < wikiSections.length) {
          const title = wikiSections[i].trim();
          const content = wikiSections[i + 1].trim();
          
          formattedWikiContent.push(
            <Box key={`wiki-section-${i}`} sx={{ mb: 2 }}>
              <Typography variant="subtitle2" color="primary" gutterBottom sx={{ fontWeight: 'bold' }}>
                {title}
              </Typography>
              <Typography variant="body2" sx={{ whiteSpace: 'pre-line' }}>
                {content}
              </Typography>
            </Box>
          );
        }
      }
      
      // 使用处理过的JSX而不是原始文本
      sections.push({
        title: '详细资料',
        jsxContent: formattedWikiContent,
        isWikiStyle: true,
        defaultCollapsed: true
      });
    } else {
      // 没有章节标题的情况，直接使用文本
      sections.push({
        title: '详细资料',
        content: wikiContent,
        isWikiStyle: true,
        defaultCollapsed: true
      });
    }
  }

  // 确保至少有一个部分显示
  if (sections.length === 0 && content.trim()) {
    sections.push({
      title: '个人履历',
      content: content.trim()
    });
  }

  // 状态控制展开折叠
  const [expandedSections, setExpandedSections] = useState<{[key: string]: boolean}>({});
  
  // 切换某个部分的展开/折叠状态
  const toggleSection = (index: number) => {
    setExpandedSections(prev => ({
      ...prev,
      [index]: !prev[index]
    }));
  };
  
  // 初始化时设置默认折叠状态
  useEffect(() => {
    const initialState: {[key: string]: boolean} = {};
    sections.forEach((section, index) => {
      initialState[index] = section.defaultCollapsed ? false : true;
    });
    setExpandedSections(initialState);
  }, [sections]);

  return (
    <Card sx={{ mb: 3 }}>
      <CardContent>
        <Typography 
          variant="h6" 
          gutterBottom 
          sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
        >
          <MenuBookIcon /> 人物档案
        </Typography>
        <Divider sx={{ mb: 2 }} />
        
        {sections.map((section, index) => (
          <Box key={index} sx={{ mb: index < sections.length - 1 ? 2 : 0 }}>
            <Box 
              sx={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                cursor: section.defaultCollapsed ? 'pointer' : 'default'
              }}
              onClick={section.defaultCollapsed ? () => toggleSection(index) : undefined}
            >
              <Typography 
                variant="subtitle1" 
                color={section.highlight ? "secondary" : "primary"} 
                gutterBottom
                sx={{ fontWeight: 'bold' }}
              >
                {section.title}
              </Typography>
              {section.defaultCollapsed && (
                <IconButton size="small">
                  {expandedSections[index] ? 
                    <ExpandLessIcon fontSize="small" /> : 
                    <ExpandMoreIcon fontSize="small" />
                  }
                </IconButton>
              )}
            </Box>
            
            {(!section.defaultCollapsed || expandedSections[index]) && (
              <>
                {section.jsxContent ? (
                  <Box sx={{ ml: 1 }}>{section.jsxContent}</Box>
                ) : (
                  <Typography 
                    variant="body2" 
                    sx={{ 
                      whiteSpace: 'pre-line',
                      lineHeight: 1.7,
                      backgroundColor: section.highlight ? 'rgba(0, 0, 0, 0.04)' : 'transparent',
                      padding: section.highlight ? 2 : 0,
                      borderRadius: section.highlight ? 1 : 0
                    }}
                  >
                    {section.content}
                  </Typography>
                )}
              </>
            )}
            {index < sections.length - 1 && <Divider sx={{ my: 2 }} />}
          </Box>
        ))}
      </CardContent>
    </Card>
  );
};

// 合并的专业洞见与价值衍生组件 - 结合人物的专业成果与价值洞察
const CombinedInsightsSection = ({ 
  works,
  keyInsights,
  businessModel,
  logicSystem,
  conflictSources,
  valueDerivation
}: { 
  works?: { 
    title: string,
    description: string,
    year: string,
    source: string
  }[],
  keyInsights?: string[], 
  businessModel?: string,
  logicSystem?: string,
  conflictSources?: Array<{field: string; sources: string[]}>,
  valueDerivation?: {
    learningPoints?: string[];
    inspirations?: string[];
    industryPredictions?: string[];
    riskAlerts?: string[];
  }
}) => {
  // 检查是否有任何内容可显示
  const hasWorks = works && works.length > 0;
  const hasKeyInsights = keyInsights && keyInsights.length > 0;
  const hasBusinessModel = !!businessModel;
  const hasLogicSystem = !!logicSystem;
  const hasConflictSources = conflictSources && conflictSources.length > 0;
  
  if (!hasWorks && !hasKeyInsights && !hasBusinessModel && !hasLogicSystem && !hasConflictSources) return null;
  
  // 处理价值衍生层数据
  let sortedSources: Array<{field: string; sources: string[]}> = [];
  let hasDerivationLogic = false;
  let hasLearningPoints = false;
  let hasMethodology = false;
  let hasIndustryPrediction = false;
  let hasRiskWarning = false;
  
  // 首先从valueDerivation中提取数据
  if (valueDerivation) {
    // 准备基于valueDerivation的数据
    const sources: Array<{field: string; sources: string[]}> = [];
    
    // 添加各类型数据
    if (valueDerivation.learningPoints && valueDerivation.learningPoints.length > 0) {
      sources.push({
        field: '可借鉴要点',
        sources: valueDerivation.learningPoints
      });
      hasLearningPoints = true;
    }
    
    if (valueDerivation.inspirations && valueDerivation.inspirations.length > 0) {
      sources.push({
        field: '方法论启发',
        sources: valueDerivation.inspirations
      });
      hasMethodology = true;
    }
    
    if (valueDerivation.industryPredictions && valueDerivation.industryPredictions.length > 0) {
      sources.push({
        field: '行业预测',
        sources: valueDerivation.industryPredictions
      });
      hasIndustryPrediction = true;
    }
    
    if (valueDerivation.riskAlerts && valueDerivation.riskAlerts.length > 0) {
      sources.push({
        field: '风险提示',
        sources: valueDerivation.riskAlerts
      });
      hasRiskWarning = true;
    }
    
    // 如果有底层思维逻辑数据，也加入
    if (hasConflictSources) {
      const logicSource = conflictSources?.find(source => source.field === '底层思维逻辑');
      if (logicSource) {
        sources.push(logicSource);
        hasDerivationLogic = true;
      }
    }
    
    // 按重要性排序
    const fieldOrder = {
      '底层思维逻辑': 0,
      '可借鉴要点': 1,
      '方法论启发': 2,
      '行业预测': 3,
      '风险提示': 4
    };
    
    sortedSources = [...sources].sort((a, b) => {
      const orderA = fieldOrder[a.field as keyof typeof fieldOrder] ?? 999;
      const orderB = fieldOrder[b.field as keyof typeof fieldOrder] ?? 999;
      return orderA - orderB;
    });
    
    console.log('使用valueDerivation数据:', { 
      hasLearningPoints, 
      hasMethodology, 
      hasIndustryPrediction, 
      hasRiskWarning,
      dataCount: sortedSources.length
    });
  } 
  // 如果没有valueDerivation数据，则使用conflictSources
  else if (hasConflictSources) {
    // 重要字段排序
    const fieldOrder = {
      '底层思维逻辑': 0,
      '可借鉴要点': 1,
      '方法论启发': 2,
      '行业预测': 3,
      '风险提示': 4
    };
    
    // 按重要性排序
    sortedSources = [...conflictSources].sort((a, b) => {
      const orderA = fieldOrder[a.field as keyof typeof fieldOrder] ?? 999;
      const orderB = fieldOrder[b.field as keyof typeof fieldOrder] ?? 999;
      return orderA - orderB;
    });
    
    // 检查各类型数据是否存在
    hasDerivationLogic = sortedSources.some(source => source.field === '底层思维逻辑');
    hasLearningPoints = sortedSources.some(source => source.field === '可借鉴要点');
    hasMethodology = sortedSources.some(source => source.field === '方法论启发');
    hasIndustryPrediction = sortedSources.some(source => source.field === '行业预测');
    hasRiskWarning = sortedSources.some(source => source.field === '风险提示');
    
    console.log('使用conflictSources数据:', { 
      hasDerivationLogic, 
      hasLearningPoints, 
      hasMethodology, 
      hasIndustryPrediction, 
      hasRiskWarning 
    });
  }
  
  // 找出底层思维来源（从衍生层或专业洞见）
  const getLogicSystemContent = () => {
    if (hasLogicSystem) return logicSystem;
    if (hasDerivationLogic) {
      const logicSource = sortedSources.find(source => source.field === '底层思维逻辑');
      if (logicSource && logicSource.sources.length === 1 && logicSource.sources[0].length > 100) {
        return logicSource.sources[0];
      } else if (logicSource && logicSource.sources.length > 0) {
        return logicSource.sources.join('\n\n');
      }
    }
    return null;
  };
  
  // 获取最终显示的底层思维内容
  const displayLogicSystem = getLogicSystemContent();
  
  return (
    <>
      <SectionTitle variant="h6">
        <EmojiObjectsIcon /> 专业洞见与价值分析
      </SectionTitle>
      
      <Grid container spacing={3}>
        {/* 第一行：底层思维模式和商业模式 */}
        {(displayLogicSystem || hasBusinessModel) && (
          <>
            {/* 底层思维逻辑部分 */}
            {displayLogicSystem && (
              <Grid item xs={12} md={hasBusinessModel ? 6 : 12}>
                <StyledCard sx={{ 
                  borderLeft: '4px solid #1976d2',
                  backgroundColor: 'rgba(25, 118, 210, 0.04)'
                }}>
                  <CardContent>
                    <Typography variant="subtitle1" gutterBottom sx={{ 
                      color: '#1976d2',
                      fontWeight: 'bold',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1
                    }}>
                      <AutoGraphIcon />
                      底层思维模式
                    </Typography>
                    <Typography variant="body2" sx={{ whiteSpace: 'pre-line', lineHeight: 1.8 }}>
                      {displayLogicSystem}
                    </Typography>
                  </CardContent>
                </StyledCard>
              </Grid>
            )}
            
            {/* 商业模式部分 */}
            {hasBusinessModel && (
              <Grid item xs={12} md={displayLogicSystem ? 6 : 12}>
                <StyledCard>
                  <CardContent>
                    <Typography variant="subtitle1" gutterBottom sx={{ 
                      display: 'flex', 
                      alignItems: 'center',
                      gap: 1,
                      fontWeight: 'bold',
                      color: 'primary',
                    }}>
                      <BusinessIcon sx={{ color: 'primary' }} />
                      商业模式
                    </Typography>
                    <Typography variant="body2" sx={{ whiteSpace: 'pre-line', lineHeight: 1.8 }}>
                      {businessModel}
                    </Typography>
                  </CardContent>
                </StyledCard>
              </Grid>
            )}
          </>
        )}
        
        {/* 第二行：代表作品 */}
        {hasWorks && (
          <Grid item xs={12}>
            <StyledCard>
              <CardContent>
                <Typography variant="subtitle1" gutterBottom sx={{ 
                  display: 'flex', 
                  alignItems: 'center',
                  gap: 1
                }}>
                  <DescriptionIcon />
                  代表作品
                </Typography>
                <Grid container spacing={2}>
                  {works.map((work, index) => (
                    <Grid item xs={12} md={6} key={index}>
                      <StyledCard sx={{ 
                        borderLeft: '4px solid #ff9800',
                        backgroundColor: 'rgba(255, 152, 0, 0.04)',
                        transition: 'transform 0.2s, box-shadow 0.2s',
                        '&:hover': {
                          transform: 'translateY(-4px)',
                          boxShadow: 4,
                        },
                      }}>
                        <CardContent>
                          <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>
                            {work.title}
                          </Typography>
                          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                            {work.description}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {work.year && `${work.year} | `}{work.source || ''}
                          </Typography>
                        </CardContent>
                      </StyledCard>
                    </Grid>
                  ))}
                </Grid>
              </CardContent>
            </StyledCard>
          </Grid>
        )}
        
        {/* 第三行：关键观点和可借鉴要点 */}
        {(hasKeyInsights || hasLearningPoints) && (
          <>
            {/* 关键观点部分 */}
            {hasKeyInsights && (
              <Grid item xs={12} md={hasLearningPoints ? 6 : 12}>
                <StyledCard sx={{ 
                  borderLeft: '4px solid #4caf50',
                  backgroundColor: 'rgba(76, 175, 80, 0.04)'
                }}>
                  <CardContent>
                    <Typography variant="subtitle1" gutterBottom sx={{ 
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1,
                      fontWeight: 'bold',
                      color: '#4caf50'
                    }}>
                      <DescriptionIcon sx={{ color: '#4caf50' }} />
                      关键观点
                    </Typography>
                    <Grid container spacing={2}>
                      {keyInsights.map((insight, index) => (
                        <Grid item xs={12} md={6} key={index}>
                          <Box sx={{ 
                            p: 1, 
                            borderRadius: 1,
                            border: '1px solid rgba(76, 175, 80, 0.2)',
                            height: '100%',
                            display: 'flex',
                            alignItems: 'center'
                          }}>
                            <Box sx={{ 
                              width: 24,
                              height: 24,
                              borderRadius: '50%',
                              backgroundColor: '#4caf50',
                              color: 'white',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontWeight: 'bold',
                              mr: 1
                            }}>
                              {index + 1}
                            </Box>
                            <Typography variant="body2">{insight}</Typography>
                          </Box>
                        </Grid>
                      ))}
                    </Grid>
                  </CardContent>
                </StyledCard>
              </Grid>
            )}
            
            {/* 可借鉴要点部分 */}
            {hasLearningPoints && (
              <Grid item xs={12} md={hasKeyInsights ? 6 : 12}>
                {(() => {
                  const learningSource = sortedSources.find(source => source.field === '可借鉴要点');
                  if (!learningSource) return null;
                  
                  return (
                    <StyledCard sx={{ 
                      borderLeft: '4px solid #2e7d32',
                      backgroundColor: 'rgba(46, 125, 50, 0.04)'
                    }}>
                      <CardContent>
                        <Typography variant="subtitle1" gutterBottom sx={{ 
                          color: '#2e7d32',
                          fontWeight: 'bold',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 1
                        }}>
                          <EmojiObjectsIcon />
                          {learningSource.field}
                        </Typography>
                        <Grid container spacing={1}>
                          {learningSource.sources.map((item, itemIndex) => (
                            <Grid item xs={12} md={6} key={itemIndex}>
                              <Box sx={{ 
                                p: 1, 
                                borderRadius: 1,
                                border: '1px solid rgba(46, 125, 50, 0.2)',
                                height: '100%',
                                display: 'flex',
                                alignItems: 'center'
                              }}>
                                <Typography variant="body2">{itemIndex + 1}. {item}</Typography>
                              </Box>
                            </Grid>
                          ))}
                        </Grid>
                      </CardContent>
                    </StyledCard>
                  );
                })()}
              </Grid>
            )}
          </>
        )}
        
        {/* 第四行：其他价值衍生内容（方法论启发、行业预测、风险提示） */}
        {(hasMethodology || hasIndustryPrediction || hasRiskWarning) && (
          <Grid item xs={12}>
            <Grid container spacing={3}>
              {sortedSources.map((source, index) => {
                // 跳过已经处理过的字段
                if (source.field === '底层思维逻辑' || source.field === '可借鉴要点') {
                  return null;
                }
                
                // 设置不同领域的样式
                let cardStyle = {};
                let iconComponent = <DescriptionIcon />;
                let cardWidth = 6; // 默认半宽
                
                if (source.field === '方法论启发') {
                  cardStyle = { borderLeft: '4px solid #ed6c02' };
                  iconComponent = <EmojiObjectsIcon />;
                } else if (source.field === '行业预测') {
                  cardStyle = { borderLeft: '4px solid #9c27b0' };
                  iconComponent = <TimelineIcon />;
                } else if (source.field === '风险提示') {
                  cardStyle = { borderLeft: '4px solid #d32f2f' };
                  iconComponent = <VerifiedIcon />;
                }
                
                // 如果只有一个，则全宽显示
                const remainingSources = sortedSources.filter(s => 
                  s.field !== '底层思维逻辑' && 
                  s.field !== '可借鉴要点'
                );
                if (remainingSources.length === 1) {
                  cardWidth = 12;
                }
                
                return (
                  <Grid item xs={12} md={cardWidth} key={index}>
                    <StyledCard sx={cardStyle}>
                      <CardContent>
                        <Typography variant="subtitle1" gutterBottom sx={{ 
                          display: 'flex',
                          alignItems: 'center',
                          gap: 1
                        }}>
                          {iconComponent}
                          {source.field}
                        </Typography>
                        <List dense>
                          {source.sources.map((item, itemIndex) => (
                            <ListItem key={itemIndex}>
                              <ListItemText
                                primary={item}
                              />
                            </ListItem>
                          ))}
                        </List>
                      </CardContent>
                    </StyledCard>
                  </Grid>
                );
              })}
            </Grid>
          </Grid>
        )}
      </Grid>
    </>
  );
};

// 核心身份组件 - 展示人物核心身份和行业地位
const CoreIdentitySection = ({ coreIdentity, industryStatus }: { coreIdentity?: string, industryStatus?: number }) => {
  if (!coreIdentity && !industryStatus) return null;
  
  return (
    <StyledCard>
      <CardContent>
        <Typography 
          variant="subtitle1" 
          gutterBottom 
          sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
        >
          <AutoGraphIcon /> 核心定位
        </Typography>
        
        {coreIdentity && (
          <Box sx={{ mb: 2 }}>
            <Typography variant="body2" color="text.secondary">
              核心身份
            </Typography>
            <Typography variant="h6" color="primary" sx={{ my: 1 }}>
              {coreIdentity}
            </Typography>
          </Box>
        )}
        
        {industryStatus !== undefined && (
          <Box>
            <Typography variant="body2" color="text.secondary">
              行业影响力
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
              <LinearProgress 
                variant="determinate" 
                value={industryStatus * 10} 
                sx={{ 
                  flexGrow: 1, 
                  height: 8, 
                  borderRadius: 4,
                  bgcolor: 'rgba(0,0,0,0.05)' 
                }} 
              />
              <Typography variant="body1" sx={{ ml: 2, fontWeight: 'bold' }}>
                {industryStatus}/10
              </Typography>
            </Box>
          </Box>
        )}
      </CardContent>
    </StyledCard>
  );
};

// 媒体矩阵组件 - 展示人物的媒体存在和公众形象
const MediaPresenceSection = ({ 
  mediaPresence, 
  publicSentiment,
  hotEvents
}: { 
  mediaPresence?: string[], 
  publicSentiment?: string,
  hotEvents?: Array<{
    title: string;
    description: string;
    time: string;
    impact: string;
  }>
}) => {
  if ((!mediaPresence || mediaPresence.length === 0) && !publicSentiment && (!hotEvents || hotEvents.length === 0)) return null;
  
  return (
    <>
      <SectionTitle variant="h6">
        <PublicIcon /> 媒体矩阵
      </SectionTitle>
      <Grid container spacing={3}>
        {mediaPresence && mediaPresence.length > 0 && (
          <Grid item xs={12} md={publicSentiment ? 6 : 12}>
            <StyledCard>
              <CardContent>
                <Typography variant="subtitle1" gutterBottom>
                  媒体平台
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 1 }}>
                  {mediaPresence.map((platform, index) => (
                    <Chip
                      key={index}
                      label={platform}
                      color="primary"
                      variant="outlined"
                      size="medium"
                    />
                  ))}
                </Box>
              </CardContent>
            </StyledCard>
          </Grid>
        )}
        
        {publicSentiment && (
          <Grid item xs={12} md={mediaPresence && mediaPresence.length > 0 ? 6 : 12}>
            <StyledCard>
              <CardContent>
                <Typography variant="subtitle1" gutterBottom>
                  舆论热度
                </Typography>
                <Typography variant="body2" sx={{ lineHeight: 1.8 }}>
                  {publicSentiment}
                </Typography>
              </CardContent>
            </StyledCard>
          </Grid>
        )}
        
        {/* 网络热点事件 */}
        {hotEvents && hotEvents.length > 0 && (
          <Grid item xs={12} sx={{ mt: 2 }}>
            <StyledCard>
              <CardContent>
                <Typography variant="subtitle1" gutterBottom sx={{ 
                  display: 'flex', 
                  alignItems: 'center',
                  gap: 1
                }}>
                  <TimelineIcon /> 网络热点事件
                </Typography>
                <Timeline position="alternate">
                  {hotEvents.map((event, index) => (
                    <TimelineItem key={index}>
                      <TimelineOppositeContent color="text.secondary">
                        {event.time}
                      </TimelineOppositeContent>
                      <TimelineSeparator>
                        <TimelineDot color={index % 2 === 0 ? "primary" : "secondary"} />
                        {index < hotEvents.length - 1 && <TimelineConnector />}
                      </TimelineSeparator>
                      <TimelineContent>
                        <Typography variant="body1" sx={{ fontWeight: 'bold' }}>
                          {event.title}
                        </Typography>
                        <Typography variant="body2">
                          {event.description}
                        </Typography>
                        {event.impact && (
                          <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 0.5 }}>
                            影响: {event.impact}
                          </Typography>
                        )}
                      </TimelineContent>
                    </TimelineItem>
                  ))}
                </Timeline>
              </CardContent>
            </StyledCard>
          </Grid>
        )}
      </Grid>
    </>
  );
};

// 可信度评分组件 - 可视化展示可信度评分
const CredibilitySection = ({ credibility }: { credibility?: any }) => {
  if (!credibility || (!credibility.academicScore && !credibility.patentScore && (!credibility.verifiedSources || credibility.verifiedSources.length === 0))) {
    return null;
  }
  
  return (
    <>
      <SectionTitle variant="h6">
        <VerifiedIcon /> 可信度评估
      </SectionTitle>
      <StyledCard>
        <CardContent>
          <Grid container spacing={3}>
            {(credibility.academicScore > 0 || credibility.patentScore > 0) && (
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle1" gutterBottom>
                  数据可信度
                </Typography>
                {credibility.academicScore > 0 && (
                  <Box sx={{ mb: 2 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                      <Typography variant="body2" color="text.secondary">学术可信度</Typography>
                      <Typography variant="body2" color="primary">{credibility.academicScore}%</Typography>
                    </Box>
                    <LinearProgress 
                      variant="determinate" 
                      value={credibility.academicScore} 
                      sx={{ height: 6, borderRadius: 3 }}
                    />
                  </Box>
                )}
                
                {credibility.patentScore > 0 && (
                  <Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                      <Typography variant="body2" color="text.secondary">专利可信度</Typography>
                      <Typography variant="body2" color="primary">{credibility.patentScore}%</Typography>
                    </Box>
                    <LinearProgress 
                      variant="determinate" 
                      value={credibility.patentScore} 
                      sx={{ height: 6, borderRadius: 3 }}
                    />
                  </Box>
                )}
              </Grid>
            )}
            
            {credibility.verifiedSources && credibility.verifiedSources.length > 0 && (
              <Grid item xs={12} md={(credibility.academicScore > 0 || credibility.patentScore > 0) ? 6 : 12}>
                <Typography variant="subtitle1" gutterBottom>
                  已验证信息源
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                  {credibility.verifiedSources.map((source: string, index: number) => (
                    <Chip
                      key={index}
                      label={source}
                      color="success"
                      size="small"
                      icon={<VerifiedIcon />}
                    />
                  ))}
                </Box>
              </Grid>
            )}
          </Grid>
        </CardContent>
      </StyledCard>
    </>
  );
};

// 职业路径组件 - 展示如何成为下一个该领域的成功人士
const CareerPathSection = ({ careerPath }: { careerPath?: any }) => {
  const theme = useTheme();
  
  // 检查careerPath是否存在且是否有有效内容
  if (!careerPath) return null;
  
  // 判断careerPath是否有实质内容
  const hasSteps = careerPath.steps && careerPath.steps.length > 0;
  const hasQualities = careerPath.keyQualities && careerPath.keyQualities.length > 0;
  const hasChallenges = careerPath.challenges && careerPath.challenges.length > 0;
  const hasAdvices = careerPath.advices && careerPath.advices.length > 0;
  
  // 如果所有关键数据都不存在，但仍有标题，则显示备用内容
  const hasNoSubstantiveContent = !hasSteps && !hasQualities && !hasChallenges && !hasAdvices;
  
  return (
    <>
      <SectionTitle variant="h6">
        <AutoGraphIcon /> 职业发展路径
      </SectionTitle>
      <StyledCard>
        <CardContent>
          <Typography variant="subtitle1" gutterBottom sx={{ 
            fontWeight: 'bold',
            color: theme.palette.primary.main,
            mb: 2
          }}>
            {careerPath.title || `如何成为下一个该领域的成功人士`}
          </Typography>
          
          {/* 当API超时或无数据时显示的替代内容 */}
          {hasNoSubstantiveContent && (
            <Box sx={{ p: 2, bgcolor: 'background.paper', borderRadius: 1, mb: 3 }}>
              <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic', mb: 2 }}>
                数据加载超时或暂无详细发展路径数据，以下是通用建议:
              </Typography>
              
              <Timeline position="alternate">
                <TimelineItem>
                  <TimelineOppositeContent color="text.secondary">
                    基础阶段
                  </TimelineOppositeContent>
                  <TimelineSeparator>
                    <TimelineDot color="primary" />
                    <TimelineConnector />
                  </TimelineSeparator>
                  <TimelineContent>
                    <Typography variant="subtitle2" component="span" sx={{ fontWeight: 'bold' }}>
                      知识积累
                    </Typography>
                    <Typography variant="body2">
                      系统学习该领域基础知识，广泛阅读相关书籍和文章
                    </Typography>
                  </TimelineContent>
                </TimelineItem>
                
                <TimelineItem>
                  <TimelineOppositeContent color="text.secondary">
                    实践阶段
                  </TimelineOppositeContent>
                  <TimelineSeparator>
                    <TimelineDot color="secondary" />
                    <TimelineConnector />
                  </TimelineSeparator>
                  <TimelineContent>
                    <Typography variant="subtitle2" component="span" sx={{ fontWeight: 'bold' }}>
                      实战经验
                    </Typography>
                    <Typography variant="body2">
                      寻找实习或入门职位，参与实际项目，积累实战经验
                    </Typography>
                  </TimelineContent>
                </TimelineItem>
                
                <TimelineItem>
                  <TimelineOppositeContent color="text.secondary">
                    专业阶段
                  </TimelineOppositeContent>
                  <TimelineSeparator>
                    <TimelineDot color="secondary" />
                    <TimelineConnector />
                  </TimelineSeparator>
                  <TimelineContent>
                    <Typography variant="subtitle2" component="span" sx={{ fontWeight: 'bold' }}>
                      深度专业化
                    </Typography>
                    <Typography variant="body2">
                      在某个细分领域深耕，建立专业壁垒和核心竞争力
                    </Typography>
                  </TimelineContent>
                </TimelineItem>
                
                <TimelineItem>
                  <TimelineOppositeContent color="text.secondary">
                    领导阶段
                  </TimelineOppositeContent>
                  <TimelineSeparator>
                    <TimelineDot color="success" />
                  </TimelineSeparator>
                  <TimelineContent>
                    <Typography variant="subtitle2" component="span" sx={{ fontWeight: 'bold' }}>
                      领导与创新
                    </Typography>
                    <Typography variant="body2">
                      带领团队，寻求创新突破，扩大影响力和话语权
                    </Typography>
                  </TimelineContent>
                </TimelineItem>
              </Timeline>
              
              <Box sx={{ mt: 3 }}>
                <Typography variant="subtitle2" gutterBottom>
                  通用成功要点:
                </Typography>
                <List dense>
                  <ListItem>
                    <ListItemIcon>
                      <EmojiObjectsIcon color="warning" />
                    </ListItemIcon>
                    <ListItemText primary="持续学习，保持对行业动态的敏感度" />
                  </ListItem>
                  <ListItem>
                    <ListItemIcon>
                      <EmojiObjectsIcon color="warning" />
                    </ListItemIcon>
                    <ListItemText primary="建立广泛的人脉网络，积极寻找导师和合作伙伴" />
                  </ListItem>
                  <ListItem>
                    <ListItemIcon>
                      <EmojiObjectsIcon color="warning" />
                    </ListItemIcon>
                    <ListItemText primary="勇于尝试，从失败中吸取教训并快速调整方向" />
                  </ListItem>
                </List>
              </Box>
            </Box>
          )}
          
          {/* 如果API返回了有效的步骤数据，显示步骤时间线 */}
          {hasSteps && (
            <Timeline position="alternate">
              {careerPath.steps.map((step: any, index: number) => (
                <TimelineItem key={index}>
                  <TimelineOppositeContent color="text.secondary">
                    {step.phase || `第${index + 1}阶段`}
                    {step.duration && <Box sx={{ mt: 0.5, fontSize: '0.85rem' }}>{step.duration}</Box>}
                  </TimelineOppositeContent>
                  <TimelineSeparator>
                    <TimelineDot color={
                      index === 0 ? "primary" : 
                      index === careerPath.steps.length - 1 ? "success" : 
                      "secondary"
                    } />
                    {index < careerPath.steps.length - 1 && <TimelineConnector />}
                  </TimelineSeparator>
                  <TimelineContent>
                    <Typography variant="subtitle2" component="span" sx={{ fontWeight: 'bold' }}>
                      {step.title || `步骤 ${index + 1}`}
                    </Typography>
                    <Typography variant="body2">
                      {step.description}
                    </Typography>
                    
                    {step.actions && step.actions.length > 0 && (
                      <Box sx={{ mt: 1, pl: 2, borderLeft: '2px solid rgba(0,0,0,0.1)' }}>
                        <Typography variant="caption" sx={{ fontWeight: 'bold', color: 'text.secondary' }}>
                          关键行动:
                        </Typography>
                        <List dense disablePadding>
                          {step.actions.map((action: string, actionIndex: number) => (
                            <ListItem key={actionIndex} sx={{ py: 0.25 }}>
                              <Typography variant="caption">• {action}</Typography>
                            </ListItem>
                          ))}
                        </List>
                      </Box>
                    )}
                    
                    {step.resources && step.resources.length > 0 && (
                      <Box sx={{ mt: 1, fontSize: '0.75rem', color: 'text.secondary' }}>
                        <Typography variant="caption" sx={{ fontWeight: 'bold' }}>
                          推荐资源: 
                        </Typography>
                        {step.resources.join('、')}
                      </Box>
                    )}
                  </TimelineContent>
                </TimelineItem>
              ))}
            </Timeline>
          )}
          
          {/* 显示关键品质、挑战和建议 */}
          <Grid container spacing={2} sx={{ mt: 2 }}>
            {hasQualities && (
              <Grid item xs={12} md={4}>
                <Box sx={{ 
                  p: 2, 
                  borderRadius: 1, 
                  bgcolor: 'rgba(25, 118, 210, 0.04)',
                  height: '100%'
                }}>
                  <Typography variant="subtitle2" gutterBottom sx={{ color: theme.palette.primary.main }}>
                    成功关键品质
                  </Typography>
                  <List dense disablePadding>
                    {careerPath.keyQualities.map((quality: string, index: number) => (
                      <ListItem key={index} sx={{ py: 0.5 }}>
                        <ListItemIcon sx={{ minWidth: 32 }}>
                          <Box sx={{ 
                            width: 24, 
                            height: 24, 
                            borderRadius: '50%',
                            bgcolor: theme.palette.primary.main,
                            color: 'white',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '0.75rem'
                          }}>
                            {index + 1}
                          </Box>
                        </ListItemIcon>
                        <ListItemText primary={quality} primaryTypographyProps={{ variant: 'body2' }} />
                      </ListItem>
                    ))}
                  </List>
                </Box>
              </Grid>
            )}
            
            {hasChallenges && (
              <Grid item xs={12} md={hasQualities && hasAdvices ? 4 : (hasQualities || hasAdvices ? 8 : 12)}>
                <Box sx={{ 
                  p: 2, 
                  borderRadius: 1, 
                  bgcolor: 'rgba(211, 47, 47, 0.04)',
                  height: '100%'
                }}>
                  <Typography variant="subtitle2" gutterBottom sx={{ color: theme.palette.error.main }}>
                    可能面临的挑战
                  </Typography>
                  <List dense disablePadding>
                    {careerPath.challenges.map((challenge: string, index: number) => (
                      <ListItem key={index} sx={{ py: 0.5 }}>
                        <ListItemIcon sx={{ minWidth: 32 }}>
                          <Box sx={{ 
                            width: 24, 
                            height: 24, 
                            borderRadius: '50%',
                            bgcolor: theme.palette.error.main,
                            color: 'white',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '0.75rem'
                          }}>
                            !
                          </Box>
                        </ListItemIcon>
                        <ListItemText primary={challenge} primaryTypographyProps={{ variant: 'body2' }} />
                      </ListItem>
                    ))}
                  </List>
                </Box>
              </Grid>
            )}
            
            {hasAdvices && (
              <Grid item xs={12} md={hasQualities && hasChallenges ? 4 : (hasQualities || hasChallenges ? 8 : 12)}>
                <Box sx={{ 
                  p: 2, 
                  borderRadius: 1, 
                  bgcolor: 'rgba(46, 125, 50, 0.04)',
                  height: '100%'
                }}>
                  <Typography variant="subtitle2" gutterBottom sx={{ color: theme.palette.success.main }}>
                    实用建议
                  </Typography>
                  <List dense disablePadding>
                    {careerPath.advices.map((advice: string, index: number) => (
                      <ListItem key={index} sx={{ py: 0.5 }}>
                        <ListItemIcon sx={{ minWidth: 36 }}>
                          <EmojiObjectsIcon sx={{ color: theme.palette.success.main }} />
                        </ListItemIcon>
                        <ListItemText primary={advice} primaryTypographyProps={{ variant: 'body2' }} />
                      </ListItem>
                    ))}
                  </List>
                </Box>
              </Grid>
            )}
          </Grid>
        </CardContent>
      </StyledCard>
    </>
  );
};

// 相关问题组件 - 展示与该人物相关的高频问题
const RelatedQuestionsSection = ({ questions }: { questions?: any[] }) => {
  if (!questions || questions.length === 0) return null;
  
  return (
    <>
      <SectionTitle variant="h6">
        <HelpOutlineIcon /> 常见问题
      </SectionTitle>
      <StyledCard>
        <CardContent>
          <List>
            {questions.slice(0, 5).map((question, index) => (
              <ListItem key={index} sx={{ px: 1 }}>
                <ListItemText
                  primary={
                    <Typography variant="body1" sx={{ fontWeight: 500 }}>
                      {question.question || question.title}
                    </Typography>
                  }
                  secondary={question.answer || question.snippet}
                />
              </ListItem>
            ))}
          </List>
        </CardContent>
      </StyledCard>
    </>
  );
};

// 维度对照组件 - 用于多维度比较分析
const DimensionComparisonSection = ({ 
  personInfo 
}: { 
  personInfo: any 
}) => {
  // 检查是否有足够的维度数据进行比较
  // 增加基本资料检查逻辑
  const hasDimensions = 
    personInfo.basicInfo?.industryStatus || 
    personInfo.credibility?.academicScore || 
    personInfo.credibility?.patentScore || 
    (personInfo.expertise.keyInsights && personInfo.expertise.keyInsights.length > 0) ||
    (personInfo.achievements && personInfo.achievements.length > 0) ||
    (personInfo.relationships && personInfo.relationships.length > 0) ||
    (personInfo.visualization?.relationNodes && personInfo.visualization.relationNodes.length > 1) ||
    (personInfo.academic?.publications && personInfo.academic.publications.length > 0) ||
    (personInfo.academic?.patents && personInfo.academic.patents.length > 0);
    
  if (!hasDimensions) return null;
  
  // 判断人物类型
  const personType = determinePersonType(personInfo);
  console.log(`人物类型判断: ${personType}`);
  
  // 准备维度数据 - 增加更多可选维度
  const dimensions = [
    { 
      name: '行业影响力', 
      value: personInfo.basicInfo?.industryStatus ? personInfo.basicInfo.industryStatus * 10 : 0,
      color: '#1976d2',
      priority: personType === 'business' ? 'high' : 'medium'
    },
    { 
      name: '学术影响', 
      value: personInfo.credibility?.academicScore || 
             (personInfo.academic?.publications ? Math.min(personInfo.academic.publications.length * 15, 100) : 0),
      color: '#2e7d32',
      priority: personType === 'academic' ? 'high' : 'medium'
    },
    { 
      name: '专利成果', 
      value: personInfo.credibility?.patentScore || 
             (personInfo.academic?.patents ? Math.min(personInfo.academic.patents.length * 20, 100) : 0),
      color: '#ed6c02',
      priority: personType === 'academic' || personType === 'technical' ? 'high' : 'low'
    },
    { 
      name: '理论体系', 
      value: personInfo.expertise?.keyInsights ? 
        Math.min(personInfo.expertise.keyInsights.length * 15, 100) : 0,
      color: '#9c27b0',
      priority: personType === 'academic' || personType === 'political' ? 'high' : 'medium'
    },
    { 
      name: '商业成就', 
      value: personType === 'business' && personInfo.achievements ? 
        Math.min(personInfo.achievements.length * 20, 120) : // 商业人物加权
        (personInfo.achievements ? Math.min(personInfo.achievements.length * 15, 90) : 0),
      color: '#d32f2f',
      priority: personType === 'business' ? 'high' : 'medium'
    },
    { 
      name: '关系网络', 
      value: personInfo.visualization?.relationNodes ? 
        Math.min((personInfo.visualization.relationNodes.length - 1) * (personType === 'business' ? 12 : 8), 100) : // 商业人物关系网络加权
        (personInfo.relationships ? Math.min(personInfo.relationships.length * 15, 100) : 0),
      color: '#0288d1',
      priority: personType === 'business' || personType === 'political' ? 'high' : 'medium'
    },
    { 
      name: '公众认知', 
      value: personInfo.basicInfo && personInfo.encyclopediaSummary ? 
             (personType === 'public_figure' ? 90 : 70) : 
             (personInfo.basicInfo ? (personType === 'public_figure' ? 70 : 50) : 0),
      color: '#607d8b',
      priority: personType === 'public_figure' ? 'high' : 'low'
    },
    { 
      name: '媒体曝光', 
      value: personInfo.mediaPresence ? 
        Math.min(personInfo.mediaPresence.length * (personType === 'public_figure' ? 25 : 15), 100) : 0,
      color: '#ff9800',
      priority: personType === 'public_figure' ? 'high' : 'medium'
    },
    { 
      name: '政策影响', 
      value: personType === 'political' ? 
        (personInfo.expertise?.keyInsights ? Math.min(personInfo.expertise.keyInsights.length * 25, 100) : 60) : 0,
      color: '#004d40',
      priority: personType === 'political' ? 'high' : 'low'
    },
    { 
      name: '创新能力', 
      value: personType === 'technical' || personType === 'business' ? 
        (personInfo.expertise?.logicSystem ? 80 : 
         (personInfo.academic?.patents ? Math.min(personInfo.academic.patents.length * 25, 90) : 40)) : 0,
      color: '#6200ea',
      priority: personType === 'technical' ? 'high' : 'medium'
    }
  ];
  
  // 根据人物类型过滤和排序维度
  const filteredDimensions = dimensions
    .filter(dim => {
      // 过滤掉数值为0的维度
      if (dim.value <= 0) return false;
      
      // 根据人物类型过滤低优先级的维度
      if (personType === 'business' && dim.priority === 'low') return false;
      if (personType === 'academic' && dim.priority === 'low') return false;
      
      return true;
    })
    .sort((a, b) => {
      // 高优先级的排在前面
      if (a.priority === 'high' && b.priority !== 'high') return -1;
      if (a.priority !== 'high' && b.priority === 'high') return 1;
      
      // 按数值大小排序
      return b.value - a.value;
    });
  
  // 降低显示阈值：只需要2个以上维度即可显示
  if (filteredDimensions.length < 2) return null;
  
  // 获取适合当前人物类型的标题
  const getSectionTitle = () => {
    switch (personType) {
      case 'business':
        return '商业影响力评估';
      case 'academic':
        return '学术影响力评估';
      case 'technical':
        return '技术影响力评估';
      case 'political':
        return '政治影响力评估';
      case 'public_figure':
        return '公众影响力评估';
      default:
        return '多维度能力评估';
    }
  };
  
  return (
    <>
      <SectionTitle variant="h6">
        <AutoGraphIcon /> 维度对照
      </SectionTitle>
      <StyledCard>
        <CardContent>
          <Typography variant="subtitle1" gutterBottom>
            {getSectionTitle()}
          </Typography>
          
          {/* 添加人物类型标签 */}
          <Box sx={{ mb: 3 }}>
            <Chip 
              label={getPersonTypeLabel(personType)} 
              color={getPersonTypeColor(personType)} 
              size="small"
              sx={{ fontWeight: 'medium' }}
            />
          </Box>
          
          <Box sx={{ mt: 2 }}>
            {filteredDimensions.map((dimension, index) => (
              <Box key={index} sx={{ mb: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                  <Typography variant="body2" color="text.secondary" sx={{
                    fontWeight: dimension.priority === 'high' ? 'bold' : 'normal'
                  }}>
                    {dimension.name}
                    {dimension.priority === 'high' && 
                      <Box component="span" sx={{ ml: 1, color: dimension.color, fontWeight: 'bold' }}>★</Box>
                    }
                  </Typography>
                  <Typography variant="body2" sx={{ color: dimension.color, fontWeight: dimension.priority === 'high' ? 'bold' : 'normal' }}>
                    {dimension.value}%
                  </Typography>
                </Box>
                <LinearProgress 
                  variant="determinate" 
                  value={dimension.value} 
                  sx={{ 
                    height: dimension.priority === 'high' ? 10 : 8, 
                    borderRadius: 4,
                    backgroundColor: 'rgba(0,0,0,0.05)',
                    '& .MuiLinearProgress-bar': {
                      backgroundColor: dimension.color
                    }
                  }} 
                />
              </Box>
            ))}
          </Box>
          
          <Typography variant="body2" color="text.secondary" sx={{ mt: 2, fontStyle: 'italic', fontSize: '0.75rem' }}>
            注: 此评估基于公开数据分析，★ 标记表示该维度为该人物核心能力指标
          </Typography>
        </CardContent>
      </StyledCard>
    </>
  );
};

// 判断人物类型的辅助函数
const determinePersonType = (personInfo: any): 'business' | 'academic' | 'technical' | 'political' | 'public_figure' | 'other' => {
  const occupations = personInfo.basicInfo?.occupation || [];
  const occupationText = occupations.join(' ').toLowerCase();
  const encyclopediaContent = personInfo.encyclopediaContent || '';
  const keyInsights = personInfo.expertise?.keyInsights || [];
  const keyInsightsText = keyInsights.join(' ').toLowerCase();
  
  // 检测是否是商业人物
  if (
    occupationText.includes('企业家') ||
    occupationText.includes('ceo') ||
    occupationText.includes('总裁') ||
    occupationText.includes('董事') ||
    occupationText.includes('创始人') ||
    occupationText.includes('创业者') ||
    encyclopediaContent.includes('创立了') ||
    encyclopediaContent.includes('创办了') ||
    encyclopediaContent.includes('公司') ||
    encyclopediaContent.includes('企业') ||
    (personInfo.business?.companies && personInfo.business.companies.length > 0)
  ) {
    return 'business';
  }
  
  // 检测是否是学术人物
  if (
    occupationText.includes('教授') ||
    occupationText.includes('研究员') ||
    occupationText.includes('学者') ||
    occupationText.includes('科学家') ||
    encyclopediaContent.includes('研究') ||
    encyclopediaContent.includes('论文') ||
    encyclopediaContent.includes('学术') ||
    (personInfo.academic?.publications && personInfo.academic.publications.length > 0)
  ) {
    return 'academic';
  }
  
  // 检测是否是技术人物
  if (
    occupationText.includes('工程师') ||
    occupationText.includes('技术') ||
    occupationText.includes('开发者') ||
    occupationText.includes('架构师') ||
    keyInsightsText.includes('技术') ||
    keyInsightsText.includes('创新') ||
    encyclopediaContent.includes('发明') ||
    (personInfo.academic?.patents && personInfo.academic.patents.length > 0)
  ) {
    return 'technical';
  }
  
  // 检测是否是政治人物
  if (
    occupationText.includes('政治') ||
    occupationText.includes('官员') ||
    occupationText.includes('部长') ||
    occupationText.includes('主席') ||
    occupationText.includes('总理') ||
    occupationText.includes('总统') ||
    encyclopediaContent.includes('政府') ||
    encyclopediaContent.includes('政策') ||
    keyInsightsText.includes('政策') ||
    keyInsightsText.includes('治理')
  ) {
    return 'political';
  }
  
  // 检测是否是公众人物
  if (
    occupationText.includes('艺人') ||
    occupationText.includes('明星') ||
    occupationText.includes('演员') ||
    occupationText.includes('歌手') ||
    occupationText.includes('主持人') ||
    encyclopediaContent.includes('演艺') ||
    encyclopediaContent.includes('表演') ||
    (personInfo.mediaPresence && personInfo.mediaPresence.length > 3)
  ) {
    return 'public_figure';
  }
  
  // 默认返回其他类型
  return 'other';
};

// 获取人物类型标签
const getPersonTypeLabel = (type: string): string => {
  switch (type) {
    case 'business':
      return '商业人物';
    case 'academic':
      return '学术人物';
    case 'technical':
      return '技术人物';
    case 'political':
      return '政治人物';
    case 'public_figure':
      return '公众人物';
    default:
      return '综合人物';
  }
};

// 获取人物类型对应的颜色
const getPersonTypeColor = (type: string): 'primary' | 'secondary' | 'success' | 'error' | 'info' | 'warning' => {
  switch (type) {
    case 'business':
      return 'primary';
    case 'academic':
      return 'success';
    case 'technical':
      return 'secondary';
    case 'political':
      return 'error';
    case 'public_figure':
      return 'warning';
    default:
      return 'info';
  }
};

// 最新新闻组件 - 展示与人物相关的最新新闻动态及链接
const RecentNewsSection = ({ searchResults }: { searchResults?: any[] }) => {
  console.log('RecentNewsSection接收的数据:', {
    hasData: Boolean(searchResults),
    dataLength: searchResults?.length || 0,
    sampleData: Array.isArray(searchResults) ? searchResults.slice(0, 2) : []
  });
  
  if (!searchResults || searchResults.length === 0) return null;
  
  // 过滤出最近的新闻，通常包含日期信息
  let recentNews = Array.isArray(searchResults) ? searchResults
    .filter(item => {
      // 检查是否有基本所需字段
      const hasBasicFields = Boolean(item.title) && Boolean(item.link);
      
      // 考虑snippet可能是null或undefined的情况
      if (!hasBasicFields) return false;
      
      // 检查是否有新闻特征标志 - 增强检测逻辑
      const hasNewsFeatures = 
        item.source || 
        item.date || 
        item.displayLink ||
        (item.title && (
          item.title.toLowerCase().includes('最新') || 
          item.title.toLowerCase().includes('消息') || 
          item.title.toLowerCase().includes('报道') ||
          item.title.toLowerCase().includes('新闻') || 
          item.title.toLowerCase().includes('动态') ||
          item.title.toLowerCase().includes('宣布') ||
          item.title.toLowerCase().includes('发布') ||
          item.title.toLowerCase().includes('近期') ||
          item.title.toLowerCase().includes('近日') ||
          item.title.toLowerCase().includes('今日') ||
          item.title.toLowerCase().includes('发表')
        )) ||
        (item.snippet && (
          item.snippet.toLowerCase().includes('最新') ||
          item.snippet.toLowerCase().includes('近期') ||
          item.snippet.toLowerCase().includes('近日') ||
          item.snippet.toLowerCase().includes('今日') ||
          item.snippet.toLowerCase().includes('报道')
        ));
      
      return hasBasicFields && hasNewsFeatures;
    })
    .map(news => ({
      ...news,
      snippet: news.snippet || news.description || '查看详情',
      // 尝试从日期字符串提取时间信息用于排序
      dateTime: news.date ? new Date(news.date).getTime() : 0
    })) : [];
  
  // 如果有日期信息，按日期降序排列（最新的在前）
  if (recentNews.length > 0) {
    recentNews = recentNews.sort((a: any, b: any) => {
      // 首先按日期排序（如果有）
      if (a.dateTime && b.dateTime) {
        return b.dateTime - a.dateTime;
      }
      // 然后按标题中是否包含"最新"/"今日"等关键词排序
      const aHasRecent = 
        (a.title && (
          a.title.includes('最新') || a.title.includes('今日') || 
          a.title.includes('近期') || a.title.includes('近日')
        ));
      const bHasRecent = 
        (b.title && (
          b.title.includes('最新') || b.title.includes('今日') || 
          b.title.includes('近期') || b.title.includes('近日')
        ));
      
      if (aHasRecent && !bHasRecent) return -1;
      if (!aHasRecent && bHasRecent) return 1;
      
      return 0;
    }).slice(0, 5); // 取前5条
  }
  
  console.log('筛选后的新闻数量:', recentNews.length, '筛选后的第一条新闻:', recentNews[0]);
  
  // 如果没有足够的新闻，尝试补充更一般的搜索结果
  if (recentNews.length < 5 && Array.isArray(searchResults) && searchResults.length > recentNews.length) {
    console.log('新闻条数不足5条，尝试补充一般搜索结果');
    
    // 找出已选择的新闻的URL，避免重复
    const selectedUrls = new Set(recentNews.map((news: any) => news.link));
    
    // 从一般搜索结果中选择未被选中的结果补充
    const additionalNews = searchResults
      .filter(item => 
        item.title && 
        item.link && 
        !selectedUrls.has(item.link) &&
        // 排除明显不相关的内容
        !item.title.toLowerCase().includes('登录') &&
        !item.title.toLowerCase().includes('注册') &&
        !item.title.toLowerCase().includes('下载') &&
        !item.title.toLowerCase().includes('app')
      )
      .map((item: any) => ({
        ...item,
        snippet: item.snippet || item.description || '查看详情',
        source: item.source || item.displayLink || '网络来源'
      }))
      .slice(0, 5 - recentNews.length);
    
    if (additionalNews.length > 0) {
      console.log('补充了', additionalNews.length, '条一般搜索结果');
      recentNews = [...recentNews, ...additionalNews];
    }
  }
  
  // 如果仍然没有内容，返回null
  if (recentNews.length === 0) return null;
  
  return renderNewsSection(recentNews);
};

// 渲染新闻部分，提取为单独函数以避免代码重复
const renderNewsSection = (newsList: any[]) => {
  return (
    <>
      <SectionTitle variant="h6">
        <TimelineIcon /> 最新动态
      </SectionTitle>
      <StyledCard>
        <CardContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2, fontStyle: 'italic' }}>
            显示前 {newsList.length} 条最新相关内容
          </Typography>
          <List>
            {newsList.map((news, index) => (
              <ListItem 
                key={index} 
                component="a" 
                href={news.link}
                target="_blank"
                rel="noopener noreferrer"
                sx={{ 
                  textDecoration: 'none', 
                  color: 'inherit',
                  '&:hover': {
                    backgroundColor: 'rgba(0, 0, 0, 0.04)'
                  },
                  borderLeft: index === 0 ? '4px solid #1976d2' : 'none',
                  pl: index === 0 ? 2 : 1,
                  mb: 1
                }}
              >
                <ListItemText
                  primary={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography 
                        variant="body1" 
                        color={index === 0 ? "primary" : "inherit"}
                        sx={{ fontWeight: index === 0 ? 700 : 500 }}
                      >
                        {news.title}
                      </Typography>
                      {news.date && (
                        <Typography variant="caption" color="text.secondary" sx={{ ml: 1 }}>
                          {news.date}
                        </Typography>
                      )}
                    </Box>
                  }
                  secondary={
                    <>
                      {news.snippet}
                      <br />
                      <span style={{ fontSize: '0.75rem', color: 'rgba(0, 0, 0, 0.6)' }}>
                        来源: {news.source || news.displayLink || '网络'}
                      </span>
                    </>
                  }
                />
              </ListItem>
            ))}
          </List>
        </CardContent>
      </StyledCard>
    </>
  );
};

const AIPersonSearch: React.FC = () => {
  const theme = useTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [personInfo, setPersonInfo] = useState<any>(null);
  const [alertOpen, setAlertOpen] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');
  const [alertSeverity, setAlertSeverity] = useState<'success' | 'error' | 'warning' | 'info'>('success');
  const [searchStatus, setSearchStatus] = useState('idle'); // idle, loading, success, error
  const graphRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (graphRef.current && personInfo?.visualization?.relationNodes?.length > 0) {
      // 确保有节点数据
      try {
        const chart = echarts.init(graphRef.current);
        
        // 准备分类好的数据以增强关系图表现力
        const categorizedNodes = processRelationshipNodes(personInfo.visualization.relationNodes);
        const enhancedLinks = enhanceRelationshipLinks(personInfo.visualization.relationLinks);
        
        // 修改关系网络图设置，确保正确展示节点和关系
        const option = {
          tooltip: {
            trigger: 'item' as const,
            formatter: function(params: any) {
              if (params.dataType === 'node') {
                return `<strong>${params.data.id}</strong><br/>${params.data.typeLabel || ''}`;
              } else if (params.dataType === 'edge') {
                return `<strong>${params.data.source}</strong> ${params.data.label} <strong>${params.data.target}</strong>`;
              }
              return '';
            }
          },
          legend: {
            data: ['核心人物', '人物关系', '组织机构', '合作伙伴'],
            selected: {
              '核心人物': true,
              '人物关系': true,
              '组织机构': true,
              '合作伙伴': true
            },
            textStyle: {
              color: '#666'
            }
          },
          series: [{
            type: 'graph',
            layout: 'force',
            draggable: true,
            roam: true,
            label: {
              show: true,
              position: 'right',
              formatter: '{b}',
              fontSize: 12
            },
            // 使用处理后的节点数据
            data: categorizedNodes,
            // 使用增强后的链接数据
            links: enhancedLinks,
            categories: [
              { name: '核心人物' },
              { name: '人物关系' },
              { name: '组织机构' },
              { name: '合作伙伴' }
            ],
            // 力导向图配置
            force: {
              repulsion: 300,
              edgeLength: [50, 200],
              gravity: 0.1,
              layoutAnimation: true
            },
            // 边线样式
            lineStyle: {
              color: 'source',
              curveness: 0.3,
              width: 1.5
            },
            // 高亮效果
            emphasis: {
              focus: 'adjacency',
              lineStyle: {
                width: 5
              },
              label: {
                fontSize: 14,
                fontWeight: 'bold'
              }
            },
            // 图形样式
            itemStyle: {
              borderWidth: 1.5,
              borderColor: '#fff'
            }
          }]
        };

        chart.setOption(option as any);
        
        // 自适应窗口大小
        const handleResize = () => chart.resize();
        window.addEventListener('resize', handleResize);

        return () => {
          window.removeEventListener('resize', handleResize);
          chart.dispose();
        };
      } catch (error) {
        console.error('图表初始化失败:', error);
      }
    }
  }, [personInfo]);

  // 处理关系节点，为不同类型节点增加特定属性
  const processRelationshipNodes = (nodes: any[]) => {
    if (!nodes || !Array.isArray(nodes)) return [];
    
    // 确定核心人物(查询的人物)
    const corePerson = personInfo?.name || '';
    
    return nodes.map(node => {
      // 基础结构
      const processedNode: any = {
        ...node,
        name: node.id,
      };
      
      // 根据节点类型和与核心人物的关系进行分类
      if (node.type === 'person') {
        if (node.id === corePerson) {
          // 核心人物 - 类别0
          processedNode.category = 0;
          processedNode.symbolSize = 50;
          processedNode.itemStyle = { color: '#e64980' }; // 醒目的深粉色
          processedNode.typeLabel = '核心人物';
        } else {
          // 人物关系 - 类别1
          processedNode.category = 1;
          processedNode.symbolSize = 35;
          processedNode.itemStyle = { color: '#91caff' }; // 蓝色
          processedNode.typeLabel = '相关人物';
        }
      } else if (node.type === 'company') {
        // 查找是否是合作伙伴关系
        const isPartner = personInfo?.visualization?.relationLinks?.some(
          (link: any) => 
            (link.source === corePerson && link.target === node.id && 
             (link.label?.includes('合作') || link.label?.includes('伙伴'))) ||
            (link.target === corePerson && link.source === node.id && 
             (link.label?.includes('合作') || link.label?.includes('伙伴')))
        );
        
        if (isPartner) {
          // 合作伙伴 - 类别3
          processedNode.category = 3;
          processedNode.symbolSize = 40;
          processedNode.itemStyle = { color: '#ffd666' }; // 金色
          processedNode.typeLabel = '合作伙伴';
        } else {
          // 普通组织 - 类别2
          processedNode.category = 2;
          processedNode.symbolSize = 30;
          processedNode.itemStyle = { color: '#95de64' }; // 绿色
          processedNode.typeLabel = '组织机构';
        }
      }
      
      // 设置标签样式
      processedNode.label = {
        show: true,
        position: 'right',
        formatter: '{b}',
        fontSize: processedNode.category === 0 ? 14 : 12,
        fontWeight: processedNode.category === 0 ? 'bold' : 'normal'
      };
      
      return processedNode;
    });
  };

  // 增强关系链接，为不同类型的关系增加特定样式
  const enhanceRelationshipLinks = (links: any[]) => {
    if (!links || !Array.isArray(links)) return [];
    
    return links.map(link => {
      // 基础结构
      const enhancedLink: any = {
        ...link,
        value: 1
      };
      
      // 根据关系类型设置不同的样式
      if (link.label?.includes('导师') || link.label?.includes('老师')) {
        // 导师关系
        enhancedLink.lineStyle = {
          width: 3,
          type: 'solid',
          color: '#9254de' // 紫色
        };
        enhancedLink.value = 3;
      } else if (link.label?.includes('合作') || link.label?.includes('伙伴')) {
        // 合作关系
        enhancedLink.lineStyle = {
          width: 3,
          type: 'solid',
          color: '#ffc53d' // 黄色
        };
        enhancedLink.value = 3;
      } else if (link.label?.includes('竞争') || link.label?.includes('对手')) {
        // 竞争关系
        enhancedLink.lineStyle = {
          width: 2,
          type: 'dashed',
          color: '#f5222d' // 红色
        };
        enhancedLink.value = 2;
      } else if (link.label?.includes('创建') || link.label?.includes('创始') || link.label?.includes('创办')) {
        // 创建关系
        enhancedLink.lineStyle = {
          width: 3,
          type: 'solid',
          color: '#52c41a' // 绿色
        };
        enhancedLink.value = 3;
      } else {
        // 其他关系
        enhancedLink.lineStyle = {
          width: 1.5,
          curveness: 0.2,
          color: '#40a9ff' // 蓝色
        };
      }
      
      // 设置关系标签
      enhancedLink.label = {
        show: true,
        formatter: '{c}',
        fontSize: 10,
        color: enhancedLink.lineStyle.color
      };
      
      return enhancedLink;
    });
  };

  const handleSearch = async (forceRefresh: boolean = false) => {
    if (!searchQuery.trim()) {
      setAlertMessage('请输入要搜索的人物姓名');
      setAlertSeverity('error');
      setAlertOpen(true);
      return;
    }

    setLoading(true);
    setSearchStatus('loading');
    setAlertMessage(forceRefresh 
      ? `正在强制刷新 "${searchQuery}" 的相关信息...` 
      : `正在搜索 "${searchQuery}" 的相关信息...`);
    setAlertSeverity('info');
    setAlertOpen(true);
    
    try {
      const response = await personApi.searchPerson({ 
        name: searchQuery,
        forceRefresh 
      });

      if (response.status === 'success' && response.data) {
        console.log('搜索成功，收到数据:', {
          name: response.data.name,
          basicInfoFields: Object.keys(response.data.basicInfo || {}),
          achievementsCount: response.data.achievements?.length,
          encyclopediaContentLength: response.data.encyclopediaContent?.length,
          encyclopediaContentStartsWith: response.data.encyclopediaContent?.substring(0, 100),
          hasConflictSources: Boolean(response.data.conflict_sources?.length),
          relationshipsCount: response.data.relationships?.length,
          fromCache: response.fromCache
        });
        
        setPersonInfo(response.data);
        
        // 显示从缓存加载的提示
        if (response.fromCache) {
          setAlertMessage(`从缓存加载了 "${searchQuery}" 的信息`);
          setAlertSeverity('info');
        } else {
          setAlertMessage(forceRefresh ? '数据已刷新' : '搜索成功');
          setAlertSeverity('success');
          
          // 检查是否有百科内容
          if (!response.data.encyclopediaContent || response.data.encyclopediaContent.length < 100) {
            setAlertMessage(forceRefresh 
              ? '数据已刷新，但未找到完整的百科数据' 
              : '搜索成功，但未找到完整的百科数据');
            setAlertSeverity('warning');
          }
        }
      } else {
        throw new Error(response.message || '搜索失败');
      }
    } catch (error) {
      console.error('搜索错误:', error);
      setSearchStatus('error');
      
      if (error instanceof Error) {
        setAlertMessage(`搜索失败: ${error.message}`);
      } else {
        setAlertMessage('搜索失败，请稍后重试');
      }
      setAlertSeverity('error');
    } finally {
      setLoading(false);
      setAlertOpen(true);
    }
  };

  const handleRefresh = () => {
    if (personInfo) {
      handleSearch(true);
    }
  };

  const handleAlertClose = () => {
    setAlertOpen(false);
  };

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <Navigation />
      
      <Box sx={{ pt: 12, pb: 6 }}>
        <Container maxWidth="lg">
          <Fade in timeout={800}>
            <Box sx={{ mb: 6, textAlign: 'center' }}>
              <Typography 
                variant="h4" 
                gutterBottom
                sx={{ fontWeight: 600, color: theme.palette.text.primary }}
              >
                AI人物搜索
              </Typography>
              <Typography 
                variant="subtitle1"
                color="text.secondary"
                sx={{ maxWidth: 700, mx: 'auto', mt: 2, fontWeight: 300 }}
              >
                基于AI的人物信息智能搜索与分析平台
              </Typography>
            </Box>
          </Fade>

          <Paper sx={{ p: 3, mb: 4 }}>
            <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
              <TextField
                fullWidth
                label="请输入人物姓名"
                variant="outlined"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                disabled={loading}
              />
              <Button
                variant="contained"
                startIcon={<SearchIcon />}
                onClick={() => handleSearch()}
                disabled={loading}
                sx={{ minWidth: 120 }}
              >
                {loading ? '搜索中...' : '搜索'}
              </Button>
              {personInfo && (
                <Tooltip title="刷新数据">
                  <IconButton 
                    color="primary" 
                    onClick={() => handleRefresh()}
                    disabled={loading}
                  >
                    <RefreshIcon />
                  </IconButton>
                </Tooltip>
              )}
            </Box>
          </Paper>

          {loading && (
            <Box sx={{ width: '100%', textAlign: 'center', my: 4 }}>
              <CircularProgress size={60} thickness={4} />
              <Typography sx={{ mt: 2 }}>
                正在搜索并分析人物信息...
              </Typography>
            </Box>
          )}

          {personInfo && (
            <Paper sx={{ p: 3 }}>
              {/* ======== 核心层：身份定位与概览 ======== */}
              <Box sx={{ mb: 4 }}>
                {/* 1. 头像和基本信息 */}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, mb: 4 }}>
                  {personInfo.photo ? (
                    <Box
                      component="img"
                      src={personInfo.photo}
                      alt={personInfo.name}
                      sx={{
                        width: 100,
                        height: 100,
                        borderRadius: '50%',
                        objectFit: 'cover',
                        boxShadow: '0 4px 8px rgba(0, 0, 0, 0.1)'
                      }}
                    />
                  ) : (
                    <Avatar
                      sx={{ width: 100, height: 100 }}
                    >
                      {personInfo.name?.charAt(0) || '?'}
                    </Avatar>
                  )}
                  <Box>
                    <Typography variant="h5" gutterBottom>
                      {personInfo.name || '未知'}
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                      {personInfo.basicInfo?.occupation?.map((occ: string, index: number) => (
                        <Chip key={index} label={occ} color="primary" size="small" />
                      ))}
                    </Box>
                  </Box>
                </Box>

                {/* 2. 多维度能力对照 - 置于顶部突出显示 */}
                <Grid container spacing={3} sx={{ mb: 4 }}>
                  <Grid item xs={12} md={6}>
                    <DimensionComparisonSection personInfo={personInfo} />
                  </Grid>
                  
                  <Grid item xs={12} md={6}>
                    <CoreIdentitySection 
                      coreIdentity={personInfo.basicInfo?.coreIdentity} 
                      industryStatus={personInfo.basicInfo?.industryStatus} 
                    />
                  </Grid>
                </Grid>

                {/* 3. 人物档案 */}
                {personInfo.encyclopediaContent && (
                  <EncyclopediaContent content={personInfo.encyclopediaContent}/>
                )}
              </Box>

              {/* ======== 专业层：专业成就与洞见 ======== */}
              <Box sx={{ mb: 4 }}>
                {/* 1. 专业洞见与价值分析 */}
                <CombinedInsightsSection 
                  works={personInfo.expertise?.works}
                  keyInsights={personInfo.expertise?.keyInsights} 
                  businessModel={personInfo.expertise?.businessModel}
                  logicSystem={personInfo.expertise?.logicSystem}
                  conflictSources={personInfo.conflict_sources}
                  valueDerivation={personInfo.valueDerivation}
                />

                {/* 2. 职业发展路径与时间线 */}
                <Grid container spacing={3} sx={{ mb: 4, mt: 1 }}>
                  {/* 2.1. 职业时间轴 */}
                  {personInfo.recentActivities?.length > 0 && (
                    <Grid item xs={12}>
                      <StyledCard>
                        <CardContent>
                          <Typography variant="subtitle1" gutterBottom sx={{ 
                            display: 'flex', 
                            alignItems: 'center',
                            gap: 1
                          }}>
                            <TimelineIcon />
                            职业时间轴
                          </Typography>
                          <Timeline position="alternate">
                            {personInfo.recentActivities.map((activity: any, index: number) => (
                              <TimelineItem key={index}>
                                <TimelineOppositeContent color="text.secondary">
                                  {activity.date || ''}
                                </TimelineOppositeContent>
                                <TimelineSeparator>
                                  <TimelineDot color={
                                    index === 0 ? "primary" : 
                                    index === personInfo.recentActivities.length - 1 ? "success" : 
                                    "secondary"
                                  } />
                                  {index < personInfo.recentActivities.length - 1 && <TimelineConnector />}
                                </TimelineSeparator>
                                <TimelineContent>
                                  <Typography variant="body2">
                                    {activity.event}
                                  </Typography>
                                </TimelineContent>
                              </TimelineItem>
                            ))}
                          </Timeline>
                        </CardContent>
                      </StyledCard>
                    </Grid>
                  )}
                  
                  {/* 2.2. 商业运营 */}
                  <Grid item xs={12} md={6}>
                    {personInfo.business?.companies?.length > 0 && (
                      <StyledCard>
                        <CardContent>
                          <Typography variant="subtitle1" gutterBottom sx={{ 
                            display: 'flex', 
                            alignItems: 'center',
                            gap: 1
                          }}>
                            <BusinessIcon />
                            公司任职
                          </Typography>
                          <List>
                            {personInfo.business.companies.map((company: any, index: number) => (
                              <ListItem key={index}>
                                <ListItemAvatar>
                                  <Avatar>
                                    <BusinessIcon />
                                  </Avatar>
                                </ListItemAvatar>
                                <ListItemText
                                  primary={company.name}
                                  secondary={
                                    <>
                                      <Typography variant="body2" component="span">
                                        {company.role} {company.stake && `| 持股: ${company.stake}`}
                                      </Typography>
                                      <Typography variant="caption" color="text.secondary" component="div">
                                        {company.verification?.lastConfirmed && `最后确认: ${company.verification.lastConfirmed}`}
                                      </Typography>
                                    </>
                                  }
                                />
                              </ListItem>
                            ))}
                          </List>
                        </CardContent>
                      </StyledCard>
                    )}
                  </Grid>
                  
                  {/* 2.3. 投资布局 */}
                  <Grid item xs={12} md={6}>
                    {personInfo.business?.investments?.length > 0 && (
                      <StyledCard>
                        <CardContent>
                          <Typography variant="subtitle1" gutterBottom sx={{ 
                            display: 'flex', 
                            alignItems: 'center',
                            gap: 1
                          }}>
                            <AutoGraphIcon />
                            投资布局
                          </Typography>
                          <List>
                            {personInfo.business.investments.map((investment: any, index: number) => (
                              <ListItem key={index}>
                                <ListItemText
                                  primary={investment.sector}
                                  secondary={`${investment.amount || '金额未公开'} (${investment.year || '年份未知'})`}
                                />
                              </ListItem>
                            ))}
                          </List>
                        </CardContent>
                      </StyledCard>
                    )}
                  </Grid>
                </Grid>
                
                {/* 3. 学术与专利成果 */}
                {(personInfo.academic?.publications?.length > 0 || personInfo.academic?.patents?.length > 0) && (
                  <>
                    <SectionTitle variant="h6">
                      <ScienceIcon /> 学术与专利成果
                    </SectionTitle>
                    <Grid container spacing={3}>
                      {personInfo.academic?.publications?.length > 0 && (
                        <Grid item xs={12} md={6}>
                          <StyledCard>
                            <CardContent>
                              <Typography variant="subtitle1" gutterBottom>
                                学术成果
                              </Typography>
                              <List>
                                {personInfo.academic.publications.map((publication: any, index: number) => (
                                  <ListItem key={index}>
                                    <ListItemAvatar>
                                      <Avatar>
                                        <DescriptionIcon />
                                      </Avatar>
                                    </ListItemAvatar>
                                    <ListItemText
                                      primary={publication.title}
                                      secondary={
                                        <>
                                          <Typography variant="body2" component="span">
                                            {publication.authors?.join(', ')}
                                          </Typography>
                                          <Typography variant="caption" color="text.secondary" component="div">
                                            {publication.source} | {publication.year} | 被引: {publication.citationCount || 0}
                                          </Typography>
                                        </>
                                      }
                                    />
                                  </ListItem>
                                ))}
                              </List>
                            </CardContent>
                          </StyledCard>
                        </Grid>
                      )}
                      {personInfo.academic?.patents?.length > 0 && (
                        <Grid item xs={12} md={6}>
                          <StyledCard>
                            <CardContent>
                              <Typography variant="subtitle1" gutterBottom>
                                专利信息
                              </Typography>
                              <List>
                                {personInfo.academic.patents.map((patent: any, index: number) => (
                                  <ListItem key={index}>
                                    <ListItemText
                                      primary={patent.title}
                                      secondary={
                                        <>
                                          <Typography variant="body2" component="span">
                                            专利号: {patent.patentNumber}
                                          </Typography>
                                          <Typography variant="caption" color="text.secondary" component="div">
                                            申请人: {patent.applicant} | {patent.publicationDate}
                                          </Typography>
                                        </>
                                      }
                                    />
                                  </ListItem>
                                ))}
                              </List>
                            </CardContent>
                          </StyledCard>
                        </Grid>
                      )}
                    </Grid>
                  </>
                )}
                
                {/* 4. 可信度评估 */}
                <CredibilitySection credibility={personInfo.credibility} />
              </Box>

              {/* ======== 扩展层：关系网络与延伸信息 ======== */}
              <Box>
                {/* 1. 最新动态 */}
                {(personInfo.recentNews || personInfo.searchResults) && (
                  <RecentNewsSection 
                    searchResults={Array.isArray(personInfo.recentNews) ? personInfo.recentNews : 
                      (Array.isArray(personInfo.searchResults) ? personInfo.searchResults : [])} 
                  />
                )}

                {/* 2. 关系网络可视化 */}
                {personInfo.visualization?.relationNodes?.length > 1 && (
                  <>
                    <SectionTitle variant="h6">
                      <PeopleIcon /> 人脉关系网络
                    </SectionTitle>
                    <Box sx={{ mb: 2 }}>
                      <Typography variant="body2" color="text.secondary">
                        下图展示了{personInfo.name}的关系网络，包括重要人物关系和组织关系。您可以拖动、缩放图表或悬停在元素上查看详情。
                      </Typography>
                    </Box>
                    <StyledCard>
                      <CardContent sx={{ p: 1 }}>
                        <Box sx={{ display: 'flex', gap: 2, mb: 1, flexWrap: 'wrap', justifyContent: 'space-between' }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Box sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: '#e64980' }}></Box>
                            <Typography variant="caption">核心人物</Typography>
                          </Box>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Box sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: '#91caff' }}></Box>
                            <Typography variant="caption">相关人物</Typography>
                          </Box>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Box sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: '#95de64' }}></Box>
                            <Typography variant="caption">组织机构</Typography>
                          </Box>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Box sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: '#ffd666' }}></Box>
                            <Typography variant="caption">合作伙伴</Typography>
                          </Box>
                        </Box>
                        <Divider sx={{ mb: 1 }} />
                        <Box sx={{ height: 450 }} ref={graphRef} />
                      </CardContent>
                    </StyledCard>
                  </>
                )}

                {/* 3. 媒体矩阵与公众形象 */}
                <MediaPresenceSection 
                  mediaPresence={personInfo.mediaPresence} 
                  publicSentiment={personInfo.publicSentiment} 
                  hotEvents={personInfo.hotEvents}
                />

                {/* 4. 职业发展路径参考 */}
                {personInfo.careerPath && (
                  <CareerPathSection careerPath={personInfo.careerPath} />
                )}
                
                {/* 5. 相关问题 */}
                {personInfo.relatedQuestions && personInfo.relatedQuestions.length > 0 && (
                  <RelatedQuestionsSection questions={personInfo.relatedQuestions} />
                )}
              </Box>
            </Paper>
          )}
        </Container>
      </Box>

      <Snackbar
        open={alertOpen}
        autoHideDuration={6000}
        onClose={handleAlertClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert onClose={handleAlertClose} severity={alertSeverity} sx={{ width: '100%' }}>
          {alertMessage}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default AIPersonSearch; 