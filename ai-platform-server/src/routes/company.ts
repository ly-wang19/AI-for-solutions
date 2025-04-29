import { Router } from "express";
import { CompanyService } from "../services/CompanyService";
import axios from 'axios';

const router = Router();
const companyService = new CompanyService();

// Serper API配置
const SERPER_API_KEY = process.env.SERPER_API_KEY || 'b27fc0d9f8c15ac9af3af27e0d0968d89c775f5e';
const SERPER_API_URL = 'https://google.serper.dev/search';

// 创建或更新公司
router.post("/", async (req, res) => {
    try {
        console.log("接收到的公司数据:", JSON.stringify(req.body, null, 2));
        const company = await companyService.findOrCreateCompany(req.body);
        console.log("保存的公司数据:", JSON.stringify(company, null, 2));
        res.json(company);
    } catch (error) {
        console.error("保存公司数据失败:", error);
        if (error instanceof Error) {
            res.status(500).json({ error: error.message });
        } else {
            res.status(500).json({ error: "发生未知错误" });
        }
    }
});

// 获取公司信息
router.get("/:name", async (req, res) => {
    try {
        const company = await companyService.getCompanyByName(req.params.name);
        if (!company) {
            return res.status(404).json({ error: "未找到公司" });
        }
        res.json(company);
    } catch (error) {
        if (error instanceof Error) {
            res.status(500).json({ error: error.message });
        } else {
            res.status(500).json({ error: "发生未知错误" });
        }
    }
});


// 公司网站识别路由
router.post('/company/website', async (req, res) => {
  try {
    const { companyName } = req.body;
    
    if (!companyName) {
      return res.status(400).json({ 
        success: false,
        error: '缺少公司名称参数' 
      });
    }
    
    console.log(`开始查找公司官网: ${companyName}`);
    
    // 调用Serper API搜索公司官网
    const response = await axios.post(
      SERPER_API_URL,
      {
        q: `${companyName} 官网`,
        gl: 'cn',
        hl: 'zh-cn',
        num: 5
      },
      {
        headers: {
          'X-API-KEY': SERPER_API_KEY,
          'Content-Type': 'application/json'
        },
        timeout: 15000 // 15秒超时
      }
    );
    
    // 提取第一个有效结果的链接作为官网
    let websiteUrl = '';
    
    if (response.data?.organic?.length > 0) {
      // 过滤掉百科、知乎等非官网链接
      const filteredResults = response.data.organic.filter((result: any) => {
        const link = result.link?.toLowerCase() || '';
        return !link.includes('baike.baidu.com') && 
               !link.includes('wikipedia.org') &&
               !link.includes('zhihu.com') &&
               !link.includes('bilibili.com') &&
               !link.includes('douyin.com') &&
               !link.includes('weibo.com');
      });
      
      if (filteredResults.length > 0) {
        websiteUrl = filteredResults[0].link;
      }
    }
    
    if (!websiteUrl) {
      return res.status(404).json({
        success: false,
        error: '未找到公司官网',
        message: `无法找到 ${companyName} 的官方网站`
      });
    }
    
    console.log(`找到公司官网: ${websiteUrl}`);
    res.json({
      success: true,
      website: websiteUrl
    });
    
  } catch (error: any) {
    console.error('查找公司官网失败:', error);
    res.status(500).json({
      success: false,
      error: '查找公司官网失败',
      message: error.message
    });
  }
});


export default router; 