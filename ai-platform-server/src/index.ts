import "reflect-metadata";
import { AppDataSource } from "./config/data-source";
import app from './app';
import logger from './config/logger';
import { Company } from "./entities/Company";
import { AIRecommendation } from "./entities/AIRecommendation";

// 使用环境变量中的端口或默认值
const port = process.env.PORT ? parseInt(process.env.PORT) : 3001;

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
    console.log(`服务器运行在 http://localhost:${port}`);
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

// 初始化数据库连接
AppDataSource.initialize()
    .then(() => {
        console.log('数据库连接成功');
        logger.info('数据库连接成功');
        
        // 验证实体是否正确加载
        const metadata = AppDataSource.entityMetadatas;
        console.log('已加载实体:', metadata.map(m => ({
            name: m.name,
            tableName: m.tableName
        })));
    })
    .catch((error) => {
        console.error('数据库连接失败:', error);
        logger.error('数据库连接失败:', error);
    });
