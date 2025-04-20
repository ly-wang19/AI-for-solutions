import { DataSource } from "typeorm";
import { Company } from "../entities/Company";
import { AIRecommendation } from "../entities/AIRecommendation";
import * as dotenv from "dotenv";

dotenv.config();

// 远程PostgreSQL数据库连接字符串
const REMOTE_DATABASE_URL = "postgresql://ai_platform_tpm2_user:R0BxT3i17Nsr0Y9r8U9UhJSepw75xemK@dpg-d01kcubuibrs73at87pg-a.oregon-postgres.render.com/ai_platform_tpm2";

// 判断是否使用远程数据库
const useRemoteDb = true; // 设置为true强制使用远程数据库

// 基本连接选项
let connectionOptions: any;

if (useRemoteDb || process.env.DATABASE_URL) {
    // 使用远程PostgreSQL
    connectionOptions = {
        type: "postgres",
        url: process.env.DATABASE_URL || REMOTE_DATABASE_URL,
        synchronize: false, // 关闭自动同步，避免表结构修改
        logging: false,
        entities: [Company, AIRecommendation],
        migrations: [],
        subscribers: [],
        ssl: { rejectUnauthorized: false },
        
        // PostgreSQL兼容性配置
        skipViewLoading: true,
        entitySkipConstructor: true
    };
    
    console.log('使用远程PostgreSQL数据库');
} else {
    // 使用本地数据库
    connectionOptions = {
        type: process.env.NODE_ENV === 'production' ? "postgres" : "mysql",
        host: process.env.DB_HOST || "localhost",
        port: parseInt(process.env.DB_PORT || (process.env.NODE_ENV === 'production' ? "5432" : "3306")),
        username: process.env.DB_USERNAME || "root",
        password: process.env.DB_PASSWORD || "",
        database: process.env.DB_DATABASE || "ai_platform",
        synchronize: false,
        logging: false,
        entities: [Company, AIRecommendation],
        migrations: [],
        subscribers: [],
        ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
    };
    
    console.log('使用本地配置创建数据源');
}

console.log('DataSource初始化配置', {
    type: connectionOptions.type,
    entities: connectionOptions.entities
});

export const AppDataSource = new DataSource(connectionOptions); 