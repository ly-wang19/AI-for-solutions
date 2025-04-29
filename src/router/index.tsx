import { createBrowserRouter } from 'react-router-dom';
import Home from '../pages/home';
import DataProcessing from '../pages/data-processing';
import StaticPage from '../components/StaticPage';
import DataProcessingSolution from '../pages/static/DataProcessingSolution';
import ProcessOptimizationSolution from '../pages/static/ProcessOptimizationSolution';
import ReportGeneratorPage from '../pages/report-generator';
import HomePage from '../pages/home-page';
import Company360 from '../components/company360';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <HomePage />,
  },
  {
    path: '/data-processing',
    element: <DataProcessing />,
  },
  {
    path: '/static',
    element: <StaticPage />,
  },
  {
    path: '/static/data-processing',
    element: <DataProcessingSolution />,
  },
  {
    path: '/static/process-optimization',
    element: <ProcessOptimizationSolution />,
  },
  {
    path: '/report-generator',
    element: <ReportGeneratorPage />,
  },
  {
    path: '/static/:solutionId',
    element: <StaticPage />,
  },
  {
    path: '/company360',
    element: <Company360 />,
  },
]); 