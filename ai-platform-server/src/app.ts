import express from 'express';
import cors from 'cors';
import companyRouter from './routes/company';
import { recommendationRouter } from './routes/recommendation';
import { exportRouter } from './routes/export';
import aiSearchRouter from './routes/aiSearch';
import scraperRoutes from './routes/scraperRoutes';

const app = express();

app.use(cors({
    origin: 'http://localhost:5173', // 前端开发服务器地址
    credentials: true
}));

app.use(express.json());

app.use('/api/companies', companyRouter);
app.use('/api/companies', recommendationRouter);
app.use('/api/export', exportRouter);
app.use('/api', aiSearchRouter);
app.use('/api/scraper', scraperRoutes);

export default app; 