import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import theme from './styles/theme';
import HomePage from './components/HomePage';
import Solutions from './components/Solutions';
import ContactPage from './components/contact';
import CaseCarousel from './components/Cases';
import StaticPage from './components/StaticPage';
import ReportGenerator from './components/ReportGenerator';
import AISearchComparator from './components/AISearchComparator';
import AIPersonSearch from './components/AIPersonSearch';
import CompanyAnalyzer from './components/CompanyWebsiteAnalyzer';
import Company360Analyzer from './components/Company360Analyzer';
import Company360 from './components/company360';
import BusinessDecisionPanel from './components/BusinessDecisionPanel';

const App = () => {
  console.log('App组件开始渲染');
  
  try {
    console.log('正在设置主题');
    return (
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <Router>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/ai-search-comparator" element={<AISearchComparator />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/solutions" element={<Solutions />} />
            <Route path="/cases" element={<CaseCarousel />} />
            <Route path="/static/:solutionId" element={<StaticPage />} />
            <Route path="/report-generator" element={<ReportGenerator />} />
            <Route path="/ai-person-search" element={<AIPersonSearch />} />
            <Route path="/company-analyzer" element={<CompanyAnalyzer />} />
            <Route path="/company-360-analyzer" element={<Company360Analyzer />} />
            <Route path="/company360" element={<Company360 />} />
            <Route path="/business-decision" element={<BusinessDecisionPanel />} />
          </Routes>
        </Router>
      </ThemeProvider>
    );
  } catch (error) {
    console.error('App渲染出错:', error);
    return <div>应用加载出错，请刷新页面重试</div>;
  }
};

export default App;