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
console.log(`加载实体: Company, AIRecommendation`);
// 全局错误处理
process.on('uncaughtException', (error) => {
    console.error('未捕获的异常:', error);
    logger_1.default.error('未捕获的异常:', error);
    // 不要退出进程，否则Render将无法重启服务
    // process.exit(1);
});
process.on('unhandledRejection', (reason, promise) => {
    console.error('未处理的Promise拒绝:', reason);
    logger_1.default.error('未处理的Promise拒绝:', reason);
});
// 立即启动服务器
const server = app_1.default.listen(port, '0.0.0.0', () => {
    console.log(`服务器运行在 http://localhost:${port}`);
    logger_1.default.info(`服务器运行在端口 ${port}`);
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
data_source_1.AppDataSource.initialize()
    .then(() => {
    console.log('数据库连接成功');
    logger_1.default.info('数据库连接成功');
    // 验证实体是否正确加载
    const metadata = data_source_1.AppDataSource.entityMetadatas;
    console.log('已加载实体:', metadata.map(m => ({
        name: m.name,
        tableName: m.tableName
    })));
})
    .catch((error) => {
    console.error('数据库连接失败:', error);
    logger_1.default.error('数据库连接失败:', error);
});
//# sourceMappingURL=index.js.map