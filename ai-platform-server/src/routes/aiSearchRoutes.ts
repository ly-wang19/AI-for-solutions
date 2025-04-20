import express from 'express';
import { AISearchService } from '../services/AISearchService';

const router = express.Router();
const aiSearchService = new AISearchService();

// 测试秘塔引擎专用端点
router.post('/test-mitata', async (req, res) => {
    try {
        const { query } = req.body;
        
        console.log(`测试秘塔搜索引擎，查询: "${query}"`);
        
        if (!query) {
            return res.status(400).json({ error: '请提供搜索查询' });
        }
        
        // 创建新的AISearchService实例，避免并发问题
        const testService = new AISearchService();
        const result = await testService.searchMitata(query);
        
        return res.status(200).json({
            engine: '秘塔',
            query,
            result,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        console.error(`测试秘塔引擎失败:`, error);
        return res.status(500).json({ 
            error: '引擎测试失败',
            message: error instanceof Error ? error.message : '未知错误',
            timestamp: new Date().toISOString()
        });
    }
});

// 测试DeepSeek引擎专用端点
router.post('/test-deepseek', async (req, res) => {
    try {
        const { query } = req.body;
        
        console.log(`测试DeepSeek搜索引擎，查询: "${query}"`);
        
        if (!query) {
            return res.status(400).json({ error: '请提供搜索查询' });
        }
        
        // 创建新的AISearchService实例，避免并发问题
        const testService = new AISearchService();
        const result = await testService.searchDeepSeek(query);
        
        return res.status(200).json({
            engine: 'DeepSeek',
            query,
            result,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        console.error(`测试DeepSeek引擎失败:`, error);
        return res.status(500).json({ 
            error: '引擎测试失败',
            message: error instanceof Error ? error.message : '未知错误',
            timestamp: new Date().toISOString()
        });
    }
});

// 测试夸克AI引擎专用端点
router.post('/test-quark', async (req, res) => {
    try {
        const { query } = req.body;
        
        console.log(`测试夸克AI搜索引擎，查询: "${query}"`);
        
        if (!query) {
            return res.status(400).json({ error: '请提供搜索查询' });
        }
        
        // 创建新的AISearchService实例，避免并发问题
        const testService = new AISearchService();
        const result = await testService.searchQuarkAI(query);
        
        return res.status(200).json({
            engine: '夸克AI',
            query,
            result,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        console.error(`测试夸克AI引擎失败:`, error);
        return res.status(500).json({ 
            error: '引擎测试失败',
            message: error instanceof Error ? error.message : '未知错误',
            timestamp: new Date().toISOString()
        });
    }
});

// 添加API端点
router.post('/ai-search', async (req, res) => {
    try {
        const { query, engine } = req.body;
        console.log(`收到搜索请求，查询: "${query}"${engine ? `，引擎: ${engine}` : ''}`);
        
        if (!query) {
            return res.status(400).json({ error: '请提供搜索查询' });
        }
        
        // 根据是否指定了特定引擎来决定搜索方式
        let results;
        if (engine) {
            console.log(`执行单引擎搜索: ${engine}`);
            const result = await aiSearchService.searchSingle(engine, query);
            results = { [engine]: result };
        } else {
            console.log('执行所有引擎搜索');
            results = await aiSearchService.searchAll(query);
        }
        
        console.log('搜索完成，返回结果');
        return res.status(200).json({ 
            query,
            results,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        console.error('处理搜索请求时出错:', error);
        return res.status(500).json({ 
            error: '搜索处理失败',
            message: error instanceof Error ? error.message : '未知错误',
            timestamp: new Date().toISOString()
        });
    }
});

// 添加单个引擎测试端点
router.post('/ai-search/test/:engine', async (req, res) => {
    try {
        const { engine } = req.params;
        const { query } = req.body;
        
        console.log(`测试引擎 ${engine}，查询: "${query}"`);
        
        if (!query) {
            return res.status(400).json({ error: '请提供搜索查询' });
        }
        
        if (!['秘塔', 'DeepSeek', '夸克AI'].includes(engine)) {
            return res.status(400).json({ error: '不支持的搜索引擎' });
        }
        
        const result = await aiSearchService.searchSingle(engine, query);
        
        return res.status(200).json({
            engine,
            query,
            result,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        console.error(`测试引擎 ${req.params.engine} 失败:`, error);
        return res.status(500).json({ 
            error: '引擎测试失败',
            message: error instanceof Error ? error.message : '未知错误',
            timestamp: new Date().toISOString()
        });
    }
});

export default router; 