export interface PainPoint {
    title: string;
    description: string;
}

export interface AIRecommendation {
    id: string;
    scenario: string;
    solution: string;
    benefits: string[];
    implementation: string;
    predictedImpact: {
        efficiency: number;
        costReduction: number;
        roiMonths: number;
    };
    confidence: number;
    feedback?: { [key: string]: any; timestamp: number };
}

export interface CompanySearchResult {
    name: string;
    description: string;
    industry: string;
    size: '大型企业' | '中型企业' | '小型企业' | '微型企业' | '未知规模';
    employeeCount: number;
    location: string;
    founded: string;
    founder: {
        name: string;
        background: string;
        views: string[];
    };
    website?: string;
    knowledgeFragments: string;
    businessPainPoints: string[];
    aiDigitalNeeds: string[];
    parsedFiles: { [key: string]: string };
    dataQuality: {
        score: number;
        issues?: string[];
    };
    executives: {
        name: string;
        position: string;
        views: string[];
    }[];
    competitorAnalysis?: CompetitorAnalysis;
}

export interface ChartData {
    labels: string[];
    datasets: {
        label: string;
        data: number[];
        backgroundColor: string[];
        borderColor: string[];
        borderWidth: number;
    }[];
}

export interface CompetitorInfo {
    name: string;
    products: string[];
    techStack: string[];
    strengths: string[];
    weaknesses: string[];
    marketShare: string;
    customerTypes: string[];
    pricing: {
        model: string;
        range: string;
    };
}

export interface CompetitorStrategy {
    name: string;
    description: string;
    implementation: string[];
    timeline: string;
    impact: string;
}

export interface CompetitorAnalysis {
    competitors: CompetitorInfo[];
    aiProviders: CompetitorSearchResult[];
    supplyChain: CompetitorSearchResult[];
    payment: CompetitorSearchResult[];
    logistics: CompetitorSearchResult[];
    marketing: CompetitorSearchResult[];
    customerService: CompetitorSearchResult[];
    dataAnalytics: CompetitorSearchResult[];
    solutionProviders: CompetitorSearchResult[];
    strategies: {
        strategies: CompetitorStrategy[];
        breakthroughPoints: string[];
        roadmap: {
            phase1: string[];
            phase2: string[];
        };
        expectedResults: {
            efficiency: string;
            cost: string;
            competitive: string;
        };
    };
    report: string;
}

export interface CompetitorSearchResult {
    title: string;
    snippet: string;
    link: string;
    category: string;
    website: string;
}

export interface SearchResult {
    title: string;
    snippet: string;
    link: string;
    type?: 'organic' | 'question' | 'related';
}

export interface QuestionResult {
    title: string;
    snippet: string;
    type: 'question';
}

export interface RelatedResult {
    title: string;
    snippet: string;
    type: 'related';
}

export type SearchResultType = SearchResult | QuestionResult | RelatedResult;
