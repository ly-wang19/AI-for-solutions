import express from 'express';
import { AISearchService } from '../services/AISearchService';

const router = express.Router();
const aiSearchService = new AISearchService();

router.post('/ai-search', async (req, res) => {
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
        const results = await aiSearchService.searchAll(query);
        console.log('搜索结果:', results);
        
        // 确保每个结果都包含status字段
        const formattedResults = {
            '秘塔': { ...results['秘塔'], status: 'success' },
            'DeepSeek': { ...results['DeepSeek'], status: 'success' },
            '夸克AI': { ...results['夸克AI'], status: 'success' }
        };

        console.log('返回格式化结果:', formattedResults);
        res.json(formattedResults);
    } catch (error) {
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
});

export default router; 