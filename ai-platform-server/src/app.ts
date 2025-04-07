import express from 'express';
import cors from 'cors';
import companyRouter from './routes/company';
import {recommendationRouter} from './routes/recommendation';
import { exportRouter } from './routes/export';

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/companies', companyRouter);
app.use('/api/companies', recommendationRouter);
app.use('/api/export', exportRouter);

export default app; 