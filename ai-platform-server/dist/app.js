"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const company_1 = __importDefault(require("./routes/company"));
const recommendation_1 = require("./routes/recommendation");
const export_1 = require("./routes/export");
const aiSearch_1 = __importDefault(require("./routes/aiSearch"));
const scraperRoutes_1 = __importDefault(require("./routes/scraperRoutes"));
const app = (0, express_1.default)();
app.use((0, cors_1.default)({
    origin: 'http://localhost:5173', // 前端开发服务器地址
    credentials: true
}));
app.use(express_1.default.json());
app.use('/api/companies', company_1.default);
app.use('/api/companies', recommendation_1.recommendationRouter);
app.use('/api/export', export_1.exportRouter);
app.use('/api', aiSearch_1.default);
app.use('/api/scraper', scraperRoutes_1.default);
exports.default = app;
//# sourceMappingURL=app.js.map