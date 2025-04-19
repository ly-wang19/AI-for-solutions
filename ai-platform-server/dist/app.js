"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// @ts-ignore
const express_1 = __importDefault(require("express"));
// @ts-ignore
const cors_1 = __importDefault(require("cors"));
const company_1 = __importDefault(require("./routes/company"));
const recommendation_1 = require("./routes/recommendation");
const export_1 = require("./routes/export");
const aiSearch_1 = __importDefault(require("./routes/aiSearch"));
const scraperRoutes_1 = __importDefault(require("./routes/scraperRoutes"));
const app = (0, express_1.default)();
// 设置允许的前端源
const allowedOrigins = [
    'http://localhost:5173', // 本地开发环境
    'https://enterprise-ai-solution-generator.onrender.com', // Render上的前端应用
    'https://ai-for-solutions.onrender.com',
    'https://ai-platform-api.onrender.com',
    'https://ai-platform-api-wwfq.onrender.com'
];
// CORS配置
console.log('设置CORS，允许的源:', allowedOrigins.join(', '));
app.use((0, cors_1.default)({
    origin: function (origin, callback) {
        // 允许没有origin的请求（如移动应用或Postman请求）
        if (!origin)
            return callback(null, true);
        if (allowedOrigins.indexOf(origin) !== -1 || process.env.NODE_ENV === 'development') {
            callback(null, true);
        }
        else {
            console.log('CORS被拒绝的域名:', origin);
            callback(null, true); // 临时允许所有请求通过CORS
        }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express_1.default.json());
// 添加健康检查端点
app.get('/', (req, res) => {
    console.log('健康检查请求');
    res.status(200).json({ status: 'ok', message: 'API服务运行正常' });
});
app.get('/health', (req, res) => {
    console.log('健康检查请求');
    res.status(200).json({ status: 'ok', message: 'API服务运行正常' });
});
app.use('/api/companies', company_1.default);
app.use('/api/companies', recommendation_1.recommendationRouter);
app.use('/api/export', export_1.exportRouter);
app.use('/api', aiSearch_1.default);
app.use('/api/scraper', scraperRoutes_1.default);
console.log('所有路由已配置完成');
// 确保在app.ts中也监听端口，这样即使Render执行app.js也能正常工作
const port = process.env.PORT ? parseInt(process.env.PORT) : 10000;
console.log(`正在app.ts中监听端口: ${port}`);
if (!module.parent) {
    // 只有直接运行时才监听端口
    const server = app.listen(port, '0.0.0.0', () => {
        console.log(`服务器(app.ts)运行在 http://0.0.0.0:${port}`);
    });
    // 处理进程终止信号
    process.on('SIGTERM', () => {
        console.log('收到SIGTERM信号，优雅关闭服务器');
        server.close(() => {
            console.log('服务器已关闭');
            process.exit(0);
        });
    });
}
// 为了兼容性，导出app
exports.default = app;
//# sourceMappingURL=app.js.map