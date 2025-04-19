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
];
app.use((0, cors_1.default)({
    origin: function (origin, callback) {
        // 允许没有origin的请求（如移动应用或Postman请求）
        if (!origin)
            return callback(null, true);
        if (allowedOrigins.indexOf(origin) !== -1) {
            callback(null, true);
        }
        else {
            callback(new Error('CORS policy violation'));
        }
    },
    credentials: true
}));
app.use(express_1.default.json());
// 添加健康检查端点
app.get('/', (req, res) => {
    res.status(200).json({ status: 'ok', message: 'API服务运行正常' });
});
app.use('/api/companies', company_1.default);
app.use('/api/companies', recommendation_1.recommendationRouter);
app.use('/api/export', export_1.exportRouter);
app.use('/api', aiSearch_1.default);
app.use('/api/scraper', scraperRoutes_1.default);
exports.default = app;
//# sourceMappingURL=app.js.map