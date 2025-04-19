import "reflect-metadata";
import { AppDataSource } from "./config/data-source";
import app from './app';
import logger from './config/logger';

const port = process.env.PORT ? parseInt(process.env.PORT) : 3001;

// 全局错误处理
process.on('uncaughtException', (error) => {
    logger.error('未捕获的异常:', error);
    process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
    logger.error('未处理的Promise拒绝:', reason);
});

// 如果数据库连接失败，仍然启动应用但记录错误
const startServer = () => {
    app.listen(port, () => {
        logger.info(`服务器运行在端口 ${port}`);
    });
};

if (process.env.NODE_ENV === 'production' && process.env.DATABASE_URL) {
    logger.info('尝试使用DATABASE_URL连接数据库');
    
    // 尝试连接数据库，但即使失败也启动服务器
    AppDataSource.initialize()
        .then(() => {
            logger.info('数据库连接成功');
            startServer();
        })
        .catch((error) => {
            logger.error('数据库连接失败:', error);
            // 仍然启动服务器
            startServer();
        });
} else {
    // 开发环境，尝试连接数据库
    AppDataSource.initialize()
        .then(() => {
            logger.info('数据库连接成功');
            startServer();
        })
        .catch((error) => {
            logger.error('数据库连接失败:', error);
            // 仍然启动服务器
            startServer();
        });
}
