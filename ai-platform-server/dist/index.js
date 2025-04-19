"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("reflect-metadata");
const data_source_1 = require("./config/data-source");
const app_1 = __importDefault(require("./app"));
const logger_1 = __importDefault(require("./config/logger"));
const port = 3001;
// 全局错误处理
process.on('uncaughtException', (error) => {
    logger_1.default.error('未捕获的异常:', error);
    process.exit(1);
});
process.on('unhandledRejection', (reason, promise) => {
    logger_1.default.error('未处理的Promise拒绝:', reason);
});
data_source_1.AppDataSource.initialize()
    .then(() => {
    logger_1.default.info('数据库连接成功');
    app_1.default.listen(port, () => {
        logger_1.default.info(`服务器运行在 http://localhost:${port}`);
    });
})
    .catch((error) => {
    logger_1.default.error('数据库连接失败:', error);
    process.exit(1);
});
//# sourceMappingURL=index.js.map