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
        // 确保实体类名与数据库表名对应
        const entities = [
            { 
                target: Company, 
                tableName: 'companies' 
            },
            { 
                target: AIRecommendation, 
                tableName: 'ai_recommendations' 
            }
        ];
        
        return new DataSource({
            type: "postgres",
            url: process.env.DATABASE_URL,
            synchronize: false, // 避免自动同步覆盖现有表结构
            logging: true, // 启用日志记录以便调试
            entities: [Company, AIRecommendation],
            migrations: [],
            subscribers: [],
            ssl: { rejectUnauthorized: false },
            entitySkipConstructor: true // 跳过构造函数以避免一些初始化问题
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
            synchronize: false, // 避免自动同步覆盖现有表结构
            logging: true, // 启用日志记录以便调试
            entities: [Company, AIRecommendation],
            migrations: [],
            subscribers: [],
            ssl: isProduction ? { rejectUnauthorized: false } : false,
            entitySkipConstructor: true // 跳过构造函数以避免一些初始化问题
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
        
        // 验证实体是否正确加载
        const metadata = dataSource.entityMetadatas;
        console.log('实体元数据:', metadata.map(m => ({
            name: m.name,
            tableName: m.tableName,
            columns: m.columns.map(c => c.propertyName)
        })));
        
        // 替换原始数据源
        (global as any).AppDataSource = dataSource;
    })
    .catch((error) => {
        console.error('数据库连接失败:', error);
        logger.error('数据库连接失败:', error);
        // 尝试修复常见的连接问题
        if (error.message.includes('No metadata for') || error.message.includes('not found')) {
            console.log('尝试使用安全模式重新连接...');
            // 尝试以安全模式重新连接，不加载任何实体
            const safeDataSource = new DataSource({
                type: "postgres",
                url: process.env.DATABASE_URL,
                synchronize: false,
                logging: true,
                entities: [],
                ssl: { rejectUnauthorized: false }
            });
            
            safeDataSource.initialize()
                .then(() => {
                    console.log('安全模式连接成功');
                    // 替换为安全模式的数据源
                    (global as any).AppDataSource = safeDataSource;
                })
                .catch(safeError => {
                    console.error('安全模式连接失败:', safeError);
                });
        }
    });
