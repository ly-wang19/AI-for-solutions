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
];

app.use(cors({
    origin: function(origin, callback) {
      // 允许没有origin的请求（如移动应用或Postman请求）
      if (!origin) return callback(null, true);
      
      if (allowedOrigins.indexOf(origin) !== -1) {
        callback(null, true);
      } else {
        callback(new Error('CORS policy violation'));
      }
    },
    credentials: true
}));

app.use(express.json());

// 添加健康检查端点
app.get('/', (req, res) => {
  res.status(200).json({ status: 'ok', message: 'API服务运行正常' });
});

app.use('/api/companies', companyRouter);
app.use('/api/companies', recommendationRouter);
app.use('/api/export', exportRouter);
app.use('/api', aiSearchRouter);
app.use('/api/scraper', scraperRoutes);

// 直接在app.ts中监听端口，而不是导出app
const PORT = process.env.PORT ? parseInt(process.env.PORT) : 10000;
console.log('正在启动应用...');
console.log(`尝试在0.0.0.0:${PORT}上监听`);

app.listen(PORT, '0.0.0.0', () => {
  console.log(`服务器运行在 http://0.0.0.0:${PORT}`);
});

// 为了兼容性，仍然导出app
export default app; 