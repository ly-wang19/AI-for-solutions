import { Router } from 'express';
import { ScraperService } from '../services/ScraperService';
import axios from 'axios';
import * as cheerio from 'cheerio';

const router = Router();

// 设置Serper API密钥（从环境变量或配置中获取）
const SERPER_API_KEY = process.env.SERPER_API_KEY || 'b27fc0d9f8c15ac9af3af27e0d0968d89c775f5e';
const SERPER_API_URL = 'https://google.serper.dev/search';

// 百度百科爬虫路由
router.get('/baidu/:name', async (req, res) => {
  try {
    const { name } = req.params;
    const url = `https://baike.baidu.com/item/${encodeURIComponent(name)}`;
    console.log(`抓取百度百科: ${url}`);
    
    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/96.0.4664.110 Safari/537.36',
      }
    });
    
    const $ = cheerio.load(response.data);
    
    // 获取正文内容
    const content = $('.main-content .lemma-summary').text().trim();
    
    // 基础信息表格
    const infoBox: Record<string, string> = {};
    $('.basic-info dt, .basic-info dd').each((i, el) => {
      if (i % 2 === 0) {
        const key = $(el).text().trim();
        const value = $(el).next().text().trim();
        infoBox[key] = value;
      }
    });
    
    res.json({
      content,
      infoBox,
      source: url
    });
  } catch (error) {
    console.error('百度百科抓取失败:', error);
    res.status(500).json({ error: '抓取失败', message: error.message });
  }
});

// 维基百科爬虫路由
router.get('/wiki/:name', async (req, res) => {
  try {
    const { name } = req.params;
    const url = `https://zh.wikipedia.org/wiki/${encodeURIComponent(name)}`;
    console.log(`抓取维基百科: ${url}`);
    
    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/96.0.4664.110 Safari/537.36',
      }
    });
    
    const $ = cheerio.load(response.data);
    
    // 获取简介
    const summary = $('#mw-content-text p').first().text().trim();
    
    // 获取信息框
    const infoBox: Record<string, string> = {};
    $('.infobox tr').each((i, el) => {
      const th = $(el).find('th').text().trim();
      const td = $(el).find('td').text().trim();
      if (th && td) {
        infoBox[th] = td;
      }
    });
    
    res.json({
      summary,
      infoBox,
      source: url
    });
  } catch (error) {
    console.error('维基百科抓取失败:', error);
    res.status(500).json({ error: '抓取失败', message: error.message });
  }
});

// 新增搜索API作为备选方案
router.get('/search', async (req, res) => {
  try {
    const query = req.query.q as string;
    
    if (!query) {
      return res.status(400).json({ error: '缺少搜索查询参数' });
    }
    
    console.log(`使用百度进行搜索: ${query}`);
    
    // 使用百度搜索
    const searchUrl = `https://www.baidu.com/s?wd=${encodeURIComponent(query)}`;
    const response = await axios.get(searchUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/96.0.4664.110 Safari/537.36',
      }
    });
    
    const $ = cheerio.load(response.data);
    const results = [];
    
    // 解析搜索结果
    $('.result').each((i, el) => {
      if (i >= 10) return; // 只返回前10条结果
      
      const title = $(el).find('.t a').text().trim();
      const link = $(el).find('.t a').attr('href');
      const snippet = $(el).find('.c-abstract').text().trim();
      
      if (title && link) {
        results.push({
          title,
          link,
          snippet: snippet || '无描述',
          type: 'organic'
        });
      }
    });
    
    res.json({
      results,
      source: 'baidu',
      query
    });
  } catch (error) {
    console.error('搜索失败:', error);
    
    // 尝试DuckDuckGo作为备选
    try {
      const query = req.query.q as string;
      const searchUrl = `https://duckduckgo.com/html/?q=${encodeURIComponent(query)}`;
      
      const response = await axios.get(searchUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/96.0.4664.110 Safari/537.36',
        }
      });
      
      const $ = cheerio.load(response.data);
      const results = [];
      
      // 解析DuckDuckGo结果
      $('.result').each((i, el) => {
        if (i >= 10) return;
        
        const title = $(el).find('.result__title').text().trim();
        const link = $(el).find('.result__url').attr('href');
        const snippet = $(el).find('.result__snippet').text().trim();
        
        if (title && link) {
          results.push({
            title,
            link,
            snippet: snippet || '无描述',
            type: 'organic'
          });
        }
      });
      
      return res.json({
        results,
        source: 'duckduckgo',
        query
      });
    } catch (duckError) {
      console.error('备选搜索也失败:', duckError);
      res.status(500).json({ 
        error: '搜索失败', 
        message: error.message,
        results: [
          {
            title: `关于 "${req.query.q}" 的搜索结果`,
            link: '#',
            snippet: '搜索服务暂时不可用，请稍后再试。',
            type: 'organic'
          }
        ]
      });
    }
  }
});

// 添加Serper API代理接口
router.post('/serper', async (req, res) => {
  try {
    // 从请求体中获取搜索参数
    const { q, gl, hl, num } = req.body;
    
    if (!q) {
      return res.status(400).json({ error: '缺少搜索查询参数' });
    }
    
    console.log(`通过后端代理搜索Serper API: ${q}`);
    
    // 调用Serper API
    const response = await axios.post(SERPER_API_URL, 
      {
        q,
        gl: gl || 'cn', 
        hl: hl || 'zh-cn',
        num: num || 5
      },
      {
        headers: {
          'X-API-KEY': SERPER_API_KEY,
          'Content-Type': 'application/json'
        },
        timeout: 10000 // 10秒超时
      }
    );
    
    // 返回搜索结果
    res.json(response.data);
  } catch (error) {
    console.error('Serper API搜索失败:', error);
    
    // 如果Serper API失败，尝试使用备选搜索
    try {
      const q = req.body.q as string;
      
      // 使用我们已实现的备选搜索API
      const searchUrl = `${req.protocol}://${req.get('host')}/api/scraper/search?q=${encodeURIComponent(q)}`;
      const fallbackResponse = await axios.get(searchUrl);
      
      return res.json({
        organic: fallbackResponse.data.results || [],
        source: fallbackResponse.data.source,
        fallback: true
      });
    } catch (fallbackError) {
      console.error('备选搜索也失败:', fallbackError);
      
      // 返回通用错误和空结果，避免前端出错
      res.status(500).json({
        error: 'Serper API搜索失败，备选搜索也失败',
        organic: [],
        relatedSearches: [],
        message: error.message
      });
    }
  }
});

export default router; 