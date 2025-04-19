# AI Platform

## 项目架构

这是一个基于前后端分离架构的AI平台项目，包含以下两个主要部分：

### 前端项目 (ai-platform)

基于React + TypeScript + Vite构建的现代化Web应用。

主要技术栈：
- React 18
- TypeScript
- Material-UI (MUI)
- React Router
- Axios
- Nivo/Recharts (数据可视化)
- Framer Motion (动画效果)

目录结构：
```
src/
├── assets/        # 静态资源
├── components/    # 可复用组件
├── pages/        # 页面组件
├── services/     # API服务
├── styles/       # 样式文件
└── types/        # TypeScript类型定义
```

### 后端项目 (ai-platform-server)

基于Node.js + Express + TypeORM构建的服务端应用。

主要技术栈：
- Express
- TypeORM
- MySQL
- TypeScript
- docx/pptxgenjs (文档处理)
- Selenium WebDriver (自动化测试)

目录结构：
```
src/
├── config/       # 配置文件
├── controllers/  # 控制器
├── entities/     # 数据库实体
├── middleware/   # 中间件
├── migrations/   # 数据库迁移
├── routes/       # 路由定义
└── services/     # 业务逻辑
```

## 环境要求

- Node.js >= 18
- MySQL >= 8.0
- Chrome浏览器 (用于Selenium测试)

## 安装和运行

### 前端项目

1. 安装依赖
```bash
cd ai-platform
npm install
```

2. 开发环境运行
```bash
npm run dev
```

3. 生产环境构建
```bash
npm run build
```

### 后端项目

1. 安装依赖
```bash
cd ai-platform-server
npm install
```

2. 配置环境变量
复制.env.example为.env并填写必要的配置：
```
DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=your_username
DB_PASSWORD=your_password
DB_DATABASE=ai_platform
```

3. 运行数据库迁移
```bash
npm run migration:run
```

4. 开发环境运行
```bash
npm run dev
```

5. 生产环境构建和运行
```bash
npm run build
npm start
```

## 测试

### 前端测试
目前项目使用Vite的开发服务器进行实时测试。建议添加：
- 单元测试 (Jest)
- 组件测试 (React Testing Library)
- E2E测试 (Cypress)

### 后端测试
项目已集成Selenium WebDriver用于自动化测试。建议添加：
- 单元测试 (Jest)
- API集成测试 (Supertest)
- 负载测试 (Artillery)

## 下一步优化建议

### 前端优化
1. 性能优化
   - 实现组件懒加载
   - 优化资源加载策略
   - 添加性能监控

2. 用户体验
   - 添加骨架屏加载
   - 优化错误处理和提示
   - 实现离线功能支持

3. 代码质量
   - 添加单元测试覆盖
   - 规范化组件文档
   - 优化状态管理方案

### 后端优化
1. 架构优化
   - 实现微服务拆分
   - 添加缓存层
   - 优化数据库查询性能

2. 安全性
   - 完善认证授权机制
   - 添加请求速率限制
   - 实现数据加密传输

3. 可维护性
   - 完善日志系统
   - 添加监控告警
   - 优化错误处理机制

4. 扩展性
   - 实现消息队列
   - 添加任务调度系统
   - 优化文件存储方案

## 贡献指南

1. Fork 项目
2. 创建特性分支
3. 提交代码
4. 创建Pull Request

## 许可证

[MIT License](LICENSE)
