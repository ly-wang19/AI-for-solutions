import "reflect-metadata";
import { AppDataSource } from "./config/data-source";
import app from './app';
import logger from './config/logger';

const port = 3001;

// 全局错误处理
process.on('uncaughtException', (error) => {
    logger.error('未捕获的异常:', error);
    process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
    logger.error('未处理的Promise拒绝:', reason);
});

AppDataSource.initialize()
    .then(() => {
        logger.info('数据库连接成功');
        app.listen(port, () => {
            logger.info(`服务器运行在 http://localhost:${port}`);
        });
    })
    .catch((error) => {
        logger.error('数据库连接失败:', error);
        process.exit(1);
    });
