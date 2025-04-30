"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const AISearchService_1 = require("../services/AISearchService");
const router = express_1.default.Router();
const aiSearchService = new AISearchService_1.AISearchService();
router.post('/ai-search', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    console.log('收到搜索请求:', req.body);
    try {
        const { query } = req.body;
        if (!query) {
            console.log('搜索内容为空');
            return res.status(400).json({
                error: '搜索内容不能为空',
                results: {
                    '秘塔': { content: '', links: [], status: 'error', error: '搜索内容不能为空' },
                    'DeepSeek': { content: '', links: [], status: 'error', error: '搜索内容不能为空' },
                    '夸克AI': { content: '', links: [], status: 'error', error: '搜索内容不能为空' }
                }
            });
        }
        console.log('开始搜索:', query);
        const results = yield aiSearchService.searchAll(query);
        console.log('搜索结果:', results);
        // 确保每个结果都包含status字段
        const formattedResults = {
            '秘塔': Object.assign(Object.assign({}, results['秘塔']), { status: 'success' }),
            'DeepSeek': Object.assign(Object.assign({}, results['DeepSeek']), { status: 'success' }),
            '夸克AI': Object.assign(Object.assign({}, results['夸克AI']), { status: 'success' })
        };
        console.log('返回格式化结果:', formattedResults);
        res.json(formattedResults);
    }
    catch (error) {
        console.error('搜索API错误:', error);
        res.status(500).json({
            error: '搜索失败，请稍后重试',
            results: {
                '秘塔': { content: '', links: [], status: 'error', error: '搜索失败' },
                'DeepSeek': { content: '', links: [], status: 'error', error: '搜索失败' },
                '夸克AI': { content: '', links: [], status: 'error', error: '搜索失败' }
            }
        });
    }
}));
exports.default = router;
