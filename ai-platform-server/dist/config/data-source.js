"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppDataSource = void 0;
const typeorm_1 = require("typeorm");
const Company_1 = require("../entities/Company");
const AIRecommendation_1 = require("../entities/AIRecommendation");
const dotenv = __importStar(require("dotenv"));
dotenv.config();
// 远程PostgreSQL数据库连接字符串
const REMOTE_DATABASE_URL = "postgresql://ai_platform_tpm2_user:R0BxT3i17Nsr0Y9r8U9UhJSepw75xemK@dpg-d01kcubuibrs73at87pg-a.oregon-postgres.render.com/ai_platform_tpm2";
// 判断是否使用远程数据库
const useRemoteDb = true; // 设置为true强制使用远程数据库
// 基本连接选项
let connectionOptions;
if (useRemoteDb || process.env.DATABASE_URL) {
    // 使用远程PostgreSQL
    connectionOptions = {
        type: "postgres",
        url: process.env.DATABASE_URL || REMOTE_DATABASE_URL,
        synchronize: false, // 关闭自动同步，避免表结构修改
        logging: false,
        entities: [Company_1.Company, AIRecommendation_1.AIRecommendation],
        migrations: [],
        subscribers: [],
        ssl: { rejectUnauthorized: false },
        // PostgreSQL兼容性配置
        skipViewLoading: true,
        entitySkipConstructor: true
    };
    console.log('使用远程PostgreSQL数据库');
}
else {
    // 使用本地数据库
    connectionOptions = {
        type: process.env.NODE_ENV === 'production' ? "postgres" : "mysql",
        host: process.env.DB_HOST || "localhost",
        port: parseInt(process.env.DB_PORT || (process.env.NODE_ENV === 'production' ? "5432" : "3306")),
        username: process.env.DB_USERNAME || "root",
        password: process.env.DB_PASSWORD || "",
        database: process.env.DB_DATABASE || "ai_platform",
        synchronize: false,
        logging: false,
        entities: [Company_1.Company, AIRecommendation_1.AIRecommendation],
        migrations: [],
        subscribers: [],
        ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
    };
    console.log('使用本地配置创建数据源');
}
console.log('DataSource初始化配置', {
    type: connectionOptions.type,
    entities: connectionOptions.entities
});
exports.AppDataSource = new typeorm_1.DataSource(connectionOptions);
//# sourceMappingURL=data-source.js.map