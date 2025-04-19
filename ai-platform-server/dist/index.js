"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("reflect-metadata");
const data_source_1 = require("./config/data-source");
const app_1 = __importDefault(require("./app"));
const logger_1 = __importDefault(require("./config/logger"));
// 使用环境变量中的端口或默认值
const port = process.env.PORT ? parseInt(process.env.PORT) : 3001;
console.log(`当前环境: ${process.env.NODE_ENV}`);
console.log(`正在尝试监听端口: ${port}`);
console.log(`环境变量PORT: ${process.env.PORT}`);
// 全局错误处理
process.on('uncaughtException', (error) => {
    console.error('未捕获的异常:', error);
    logger_1.default.error('未捕获的异常:', error);
    process.exit(1);
});
process.on('unhandledRejection', (reason, promise) => {
    console.error('未处理的Promise拒绝:', reason);
    logger_1.default.error('未处理的Promise拒绝:', reason);
});
// 立即启动服务器
app_1.default.listen(port, '0.0.0.0', () => {
    console.log(`服务器正在监听 http://0.0.0.0:${port}`);
    logger_1.default.info(`服务器运行在端口 ${port}`);
});
// 然后尝试连接数据库
if (process.env.NODE_ENV === 'production' && process.env.DATABASE_URL) {
    console.log('尝试使用DATABASE_URL连接数据库');
    logger_1.default.info('尝试使用DATABASE_URL连接数据库');
    data_source_1.AppDataSource.initialize()
        .then(() => {
        console.log('数据库连接成功');
        logger_1.default.info('数据库连接成功');
    })
        .catch((error) => {
        console.error('数据库连接失败:', error);
        logger_1.default.error('数据库连接失败:', error);
    });
}
else {
    console.log('尝试连接数据库');
    data_source_1.AppDataSource.initialize()
        .then(() => {
        console.log('数据库连接成功');
        logger_1.default.info('数据库连接成功');
    })
        .catch((error) => {
        console.error('数据库连接失败:', error);
        logger_1.default.error('数据库连接失败:', error);
    });
}
//# sourceMappingURL=index.js.map