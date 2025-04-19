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