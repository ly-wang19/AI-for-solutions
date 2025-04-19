import 'dotenv/config';
import { DataSource } from 'typeorm';
import { Company } from '../entities/Company';
import { AIRecommendation } from '../entities/AIRecommendation';

// 验证必要的环境变量
const requiredEnvVars = ['DB_HOST', 'DB_PORT', 'DB_USERNAME', 'DB_PASSWORD', 'DB_DATABASE'];
for (const envVar of requiredEnvVars) {
  if (!process.env[envVar]) {
    throw new Error(`Missing required environment variable: ${envVar}`);
  }
}

// 确保所有必需的环境变量都存在后，可以安全地断言它们的类型
const DB_HOST = process.env.DB_HOST as string;
const DB_PORT = parseInt(process.env.DB_PORT as string);
const DB_USER = process.env.DB_USERNAME as string;
const DB_PASSWORD = process.env.DB_PASSWORD as string;
const DB_NAME = process.env.DB_DATABASE as string;

export const AppDataSource = new DataSource({
  type: 'mysql',
  host: DB_HOST,
  port: DB_PORT,
  username: DB_USER,
  password: DB_PASSWORD,
  database: DB_NAME,
  synchronize: true, // 开发环境使用，生产环境请设置为false
  logging: true,
  entities: [Company, AIRecommendation],
  subscribers: [],
  migrations: [],
});
