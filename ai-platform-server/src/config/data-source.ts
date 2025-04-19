import { DataSource } from "typeorm";
import { Company } from "../entities/Company";
import { AIRecommendation } from "../entities/AIRecommendation";
import * as dotenv from "dotenv";

dotenv.config();

// 判断是否在Render环境中使用PostgreSQL
const isProduction = process.env.NODE_ENV === 'production';

// 处理Render平台提供的DATABASE_URL
let connectionOptions: any = {
    type: isProduction ? "postgres" : "mysql",
    host: process.env.DB_HOST || "localhost",
    port: parseInt(process.env.DB_PORT || (isProduction ? "5432" : "3306")),
    username: process.env.DB_USERNAME || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_DATABASE || "ai_platform",
    synchronize: true,
    logging: false,
    entities: [Company, AIRecommendation],
    migrations: [],
    subscribers: [],
    ssl: isProduction ? { rejectUnauthorized: false } : false,
};

// 如果提供了DATABASE_URL，则使用它
if (process.env.DATABASE_URL && isProduction) {
    connectionOptions = {
        type: "postgres",
        url: process.env.DATABASE_URL,
        synchronize: true,
        logging: false,
        entities: [Company, AIRecommendation],
        migrations: [],
        subscribers: [],
        ssl: { rejectUnauthorized: false }
    };
}

console.log('DataSource初始化配置', {
    type: connectionOptions.type,
    entities: connectionOptions.entities
});

export const AppDataSource = new DataSource(connectionOptions); 