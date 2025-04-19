// @ts-ignore
import express from 'express';
// @ts-ignore
import cors from 'cors';
import companyRouter from './routes/company';
import { recommendationRouter } from './routes/recommendation';
import { exportRouter } from './routes/export';
import aiSearchRouter from './routes/aiSearch';
import scraperRoutes from './routes/scraperRoutes';

const app = express();

// 设置允许的前端源
const allowedOrigins = [
  'http://localhost:5173', // 本地开发环境
  'https://enterprise-ai-solution-generator.onrender.com', // Render上的前端应用
  'https://ai-for-solutions.onrender.com', 
  'https://ai-platform-api.onrender.com',
  'https://ai-platform-api-wwfq.onrender.com'
];

// CORS配置
console.log('设置CORS，允许的源:', allowedOrigins.join(', '));
app.use(cors({
    origin: function(origin, callback) {
      // 允许没有origin的请求（如移动应用或Postman请求）
      if (!origin) return callback(null, true);
      
      if (allowedOrigins.indexOf(origin) !== -1 || process.env.NODE_ENV === 'development') {
        callback(null, true);
      } else {
        console.log('CORS被拒绝的域名:', origin);
        callback(null, true); // 临时允许所有请求通过CORS
      }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());

// 添加健康检查端点
app.get('/', (req, res) => {
  console.log('健康检查请求');
  res.status(200).json({ status: 'ok', message: 'API服务运行正常' });
});

app.get('/health', (req, res) => {
  console.log('健康检查请求');
  res.status(200).json({ status: 'ok', message: 'API服务运行正常' });
});

app.use('/api/companies', companyRouter);
app.use('/api/companies', recommendationRouter);
app.use('/api/export', exportRouter);
app.use('/api', aiSearchRouter);
app.use('/api/scraper', scraperRoutes);

console.log('所有路由已配置完成');

// index.ts中会处理端口监听，无需在app.ts中重复处理
// 在index.ts中通过 app.listen() 启动服务器

// 为了兼容性，导出app
export default app; 