import "reflect-metadata";
import express from "express";
import cors from "cors";
import { AppDataSource } from "./config/data-source";
import companyRouter from "./routes/company";
import { recommendationRouter } from "./routes/recommendation";
import { exportRouter } from "./routes/export";
import { ScraperService } from './services/ScraperService';
import app from './app';

const port = 3001;

app.use(cors());
app.use(express.json());

const scraperService = new ScraperService();

app.use("/api/companies", companyRouter);
app.use("/api/recommendations", recommendationRouter);
app.use("/api/export", exportRouter);

// 爬虫路由
app.get('/api/scrape/baike/:name', async (req, res) => {
  try {
    console.log(`开始爬取百度百科: ${req.params.name}`);
    const content = await scraperService.scrapeBaiduBaike(req.params.name);
    if (!content) {
      console.log(`未获取到百度百科内容: ${req.params.name}`);
      return res.status(404).json({ error: '未找到相关百度百科内容' });
    }
    console.log(`成功获取百度百科内容，长度: ${content.length}字符`);
    res.json({ content });
  } catch (error) {
    console.error('百度百科爬取失败:', error);
    if (error instanceof Error) {
      res.status(500).json({ 
        error: error.message,
        stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
      });
    } else {
      res.status(500).json({ error: '爬取过程中发生未知错误' });
    }
  }
});

AppDataSource.initialize()
    .then(() => {
        console.log("数据库连接成功");
        app.listen(port, () => {
            console.log(`服务器运行在 http://localhost:${port}`);
        });
    })
    .catch((error) => {
        console.error("数据库连接失败:", error);
    });
