import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import { AISearchService } from './services/AISearchService';

// 解析命令行参数
const args = process.argv.slice(2);
const headlessMode = !args.includes('--show-browser');

// 创建Express应用
const app = express();
const PORT = 3001;

// 中间件设置
app.use(cors({
    origin: '*',
    methods: ['GET', 'POST'],
    allowedHeaders: ['Content-Type']
}));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// 创建AI搜索服务实例，传入有头/无头模式设置
const aiSearchService = new AISearchService(headlessMode);
console.log(`AI搜索服务已初始化，浏览器模式: ${headlessMode ? '无头(不可见)' : '有头(可见)'}`);

// 健康检查端点
app.get('/', (req, res) => {
    res.status(200).json({ 
        status: 'ok', 
        message: 'AI搜索服务运行正常',
        browserMode: headlessMode ? 'headless' : 'visible',
        timestamp: new Date().toISOString()
    });
});

// 测试秘塔引擎端点
app.post('/api/test-mitata', async (req, res) => {
    try {
        const { query } = req.body;
        
        console.log(`测试秘塔搜索引擎，查询: "${query}"`);
        
        if (!query) {
            return res.status(400).json({ error: '请提供搜索查询' });
        }
        
        // 创建新的AISearchService实例，避免并发问题
        const testService = new AISearchService(headlessMode);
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

// 测试DeepSeek引擎端点
app.post('/api/test-deepseek', async (req, res) => {
    try {
        const { query } = req.body;
        
        console.log(`测试DeepSeek搜索引擎，查询: "${query}"`);
        
        if (!query) {
            return res.status(400).json({ error: '请提供搜索查询' });
        }
        
        // 创建新的AISearchService实例，避免并发问题
        const testService = new AISearchService(headlessMode);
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

// 测试百度搜索端点
app.post('/api/test-baidu', async (req, res) => {
    try {
        const { query } = req.body;
        
        console.log(`测试百度搜索引擎，查询: "${query}"`);
        
        if (!query) {
            return res.status(400).json({ error: '请提供搜索查询' });
        }
        
        // 创建新的AISearchService实例，避免并发问题
        const testService = new AISearchService(headlessMode);
        const result = await testService.searchBaidu(query);
        
        return res.status(200).json({
            engine: '百度',
            query,
            result,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        console.error(`测试百度搜索引擎失败:`, error);
        return res.status(500).json({ 
            error: '引擎测试失败',
            message: error instanceof Error ? error.message : '未知错误',
            timestamp: new Date().toISOString()
        });
    }
});

// 测试夸克AI引擎端点
app.post('/api/test-quark', async (req, res) => {
    try {
        const { query } = req.body;
        
        console.log(`测试夸克AI搜索引擎，查询: "${query}"`);
        
        if (!query) {
            return res.status(400).json({ error: '请提供搜索查询' });
        }
        
        // 创建新的AISearchService实例，避免并发问题
        const testService = new AISearchService(headlessMode);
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

// 所有引擎搜索端点
app.post('/api/ai-search', async (req, res) => {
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

// 启动服务器
app.listen(PORT, () => {
    console.log(`独立AI搜索服务器运行在 http://localhost:${PORT}`);
    console.log(`浏览器模式: ${headlessMode ? '无头(不可见)' : '有头(可见)'}`);
    console.log('可用的API端点:');
    console.log(`- GET  /                   - 健康检查`);
    console.log(`- POST /api/test-mitata     - 测试秘塔搜索`);
    console.log(`- POST /api/test-deepseek   - 测试DeepSeek搜索`);
    console.log(`- POST /api/test-baidu      - 测试百度搜索`);
    console.log(`- POST /api/test-quark      - 测试夸克AI搜索`);
    console.log(`- POST /api/ai-search       - 所有引擎搜索`);
    console.log('');
    console.log('使用方法提示:');
    console.log('- 运行时添加 --show-browser 参数可启用浏览器可见模式');
    console.log('  例如: ts-node standalone.ts --show-browser');
}); 