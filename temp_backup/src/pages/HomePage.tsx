import React, { useState } from 'react';
import { Box } from '@mui/material';
import { CompanySearch } from '../components/CompanySearch';
import { ResultTabs } from '../components/ResultTabs';
import { api } from '../services/api';

const HomePage = () => {
    const [searchQuery, setSearchQuery] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [currentStep, setCurrentStep] = useState(0);
    const [companyInfo, setCompanyInfo] = useState<CompanySearchResult | null>(null);
    const [aiRecommendations, setAiRecommendations] = useState<AIRecommendation[]>([]);

    const handleSearch = async (query: string, files: File[]) => {
        try {
            setIsLoading(true);
            setCurrentStep(0);
            
            // 获取公司信息
            console.log('开始获取公司信息...');
            const companyData = await api.getCompanyInfo(query);
            if (!companyData) {
                throw new Error('未获取到公司信息');
            }
            setCompanyInfo(companyData);
            setCurrentStep(1);
            
            // 获取AI推荐
            console.log('开始获取AI推荐...');
            const recommendations = await api.getAIRecommendations(query);
            if (!recommendations || recommendations.length === 0) {
                throw new Error('未获取到AI推荐');
            }
            setAiRecommendations(recommendations);
            setCurrentStep(2);
            
            // 返回搜索结果
            return {
                companyInfo: companyData,
                aiRecommendations: recommendations
            };
            
        } catch (error) {
            console.error('搜索失败:', error);
            return null;
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Box>
            <CompanySearch
                onSearch={handleSearch}
                isLoading={isLoading}
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
                currentStep={currentStep}
            />
            {companyInfo && (
                <ResultTabs
                    companyInfo={companyInfo}
                    aiRecommendations={aiRecommendations}
                    chartData={[]}
                />
            )}
        </Box>
    );
};

export default HomePage; 