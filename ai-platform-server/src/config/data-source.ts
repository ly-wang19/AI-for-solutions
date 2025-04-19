import { DataSource } from "typeorm";
import { Company } from "../entities/Company";
import { AIRecommendation } from "../entities/AIRecommendation";
import * as dotenv from "dotenv";

dotenv.config();

// 判断是否在Render环境中使用PostgreSQL
const isProduction = process.env.NODE_ENV === 'production';

export const AppDataSource = new DataSource({
    type: isProduction ? "postgres" : "mysql",
    host: process.env.DB_HOST || "localhost",
    port: parseInt(process.env.DB_PORT || isProduction ? "5432" : "3306"),
    username: process.env.DB_USERNAME || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_DATABASE || "ai_platform",
    synchronize: true,
    // dropSchema: true,
    logging: true,
    entities: [Company, AIRecommendation],
    migrations: ["src/migrations/*.ts"],
    subscribers: [],
    ssl: isProduction ? { rejectUnauthorized: false } : false,
}); 