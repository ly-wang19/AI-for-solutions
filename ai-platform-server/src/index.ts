import "reflect-metadata";
import { AppDataSource } from "./config/data-source";
import app from './app';
import logger from './config/logger';
import { Company } from "./entities/Company";
import { AIRecommendation } from "./entities/AIRecommendation";
import { DataSource } from "typeorm";

// 使用环境变量中的端口或默认值
const port = process.env.PORT ? parseInt(process.env.PORT) : 10000;

console.log(`当前环境: ${process.env.NODE_ENV}`);
console.log(`正在尝试监听端口: ${port}`);
console.log(`环境变量PORT: ${process.env.PORT}`);
console.log(`加载实体: Company, AIRecommendation`);

// 全局错误处理
process.on('uncaughtException', (error) => {
    console.error('未捕获的异常:', error);
    logger.error('未捕获的异常:', error);
    // 不要退出进程，否则Render将无法重启服务
    // process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
    console.error('未处理的Promise拒绝:', reason);
    logger.error('未处理的Promise拒绝:', reason);
});

// 立即启动服务器
const server = app.listen(port, '0.0.0.0', () => {
    console.log(`服务器正在监听 http://0.0.0.0:${port}`);
    logger.info(`服务器运行在端口 ${port}`);
});

// 处理进程终止信号
process.on('SIGTERM', () => {
    console.log('收到SIGTERM信号，优雅关闭服务器');
    server.close(() => {
        console.log('服务器已关闭');
        process.exit(0);
    });
});

// 创建新的AppDataSource实例，确保实体正确加载
function createDataSource() {
    // 判断是否在Render环境中使用PostgreSQL
    const isProduction = process.env.NODE_ENV === 'production';
    
    // 处理Render平台提供的DATABASE_URL
    if (process.env.DATABASE_URL && isProduction) {
        console.log('使用DATABASE_URL创建数据源');
        return new DataSource({
            type: "postgres",
            url: process.env.DATABASE_URL,
            synchronize: true,
            logging: false,
            entities: [Company, AIRecommendation],
            migrations: [],
            subscribers: [],
            ssl: { rejectUnauthorized: false }
        });
    } else {
        console.log('使用本地配置创建数据源');
        return new DataSource({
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
            ssl: isProduction ? { rejectUnauthorized: false } : false
        });
    }
}

// 使用新创建的数据源
const dataSource = createDataSource();
console.log('注册的实体:', dataSource.options.entities);

// 初始化数据库连接
dataSource.initialize()
    .then(() => {
        console.log('数据库连接成功');
        logger.info('数据库连接成功');
        
        // 替换原始数据源
        (global as any).AppDataSource = dataSource;
    })
    .catch((error) => {
        console.error('数据库连接失败:', error);
        logger.error('数据库连接失败:', error);
        // 不要因为数据库连接失败而退出服务
    });
