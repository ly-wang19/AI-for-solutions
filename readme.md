# AI 企业解决方案生成器

这是一个企业AI解决方案生成器平台，旨在帮助企业理解和采用人工智能技术。平台包括前端和后端两个主要部分。

## 项目链接

- 前端访问地址: [https://enterprise-ai-solution-generator.onrender.com](https://enterprise-ai-solution-generator.onrender.com)
- 后端API地址: [https://ai-platform-api.onrender.com](https://ai-platform-api.onrender.com)
- GitHub仓库: [https://github.com/ly-wang19/AI-for-solutions](https://github.com/ly-wang19/AI-for-solutions)

## 项目结构

```
.
├── ai-platform/          # 前端React应用
├── ai-platform-server/   # 后端Node.js服务
└── README.md             # 项目说明
```

## 功能特点

- 企业AI需求分析和解决方案生成
- 定制化AI解决方案推荐
- 导出解决方案为PPT和Word文档
- 企业信息爬取和分析
- 基于大模型的AI助手功能

## 技术栈

### 前端
- React + TypeScript
- Vite
- Antd设计组件库
- 响应式布局

### 后端
- Node.js + Express
- TypeScript
- TypeORM
- MySQL (开发) / PostgreSQL (生产)
- AI模型集成

## 部署指南

### 后端部署到Render

1. 在Render.com创建账户
2. 点击"New Web Service"按钮
3. 连接到GitHub仓库
4. 选择"ai-platform-server"目录
5. 设置以下配置:
   - Name: ai-platform-api
   - Environment: Node
   - Build Command: `npm install && npm run build`
   - Start Command: `npm start`
6. 添加环境变量:
   - NODE_ENV: production
   - PORT: 3001
   - DB_HOST: (数据库主机)
   - DB_PORT: (数据库端口)
   - DB_USERNAME: (数据库用户名)
   - DB_PASSWORD: (数据库密码)
   - DB_DATABASE: (数据库名称)
   - DEEPSEEK_API_KEY: (AI API密钥)
7. 点击"Create Web Service"

### 前端部署到Render

1. 在Render.com点击"New Static Site"
2. 连接到GitHub仓库
3. 选择"ai-platform"目录
4. 设置以下配置:
   - Name: enterprise-ai-solution-generator
   - Build Command: `npm install && npm run build`
   - Publish Directory: `dist`
5. 添加环境变量:
   - VITE_API_URL: https://ai-platform-api.onrender.com
6. 点击"Create Static Site"

## 本地开发

### 后端

```bash
cd ai-platform-server
npm install
npm run dev
```

### 前端

```bash
cd ai-platform
npm install
npm run dev
```

## 许可证

MIT

## 联系方式

如有任何问题，请联系项目维护者。
