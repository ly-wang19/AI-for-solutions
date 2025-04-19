# 图片搜索测试

这个目录包含用于测试图片搜索功能的脚本和配置文件。

## 文件结构

- `imageSearchTest.ts` - 包含图片搜索测试逻辑
- `package.json` - 项目依赖配置
- `tsconfig.json` - TypeScript配置
- `.env` - 环境变量配置

## 如何运行测试

1. 首先安装依赖：

```bash
cd tests
npm install
```

2. 运行测试：

```bash
npm test
```

## 测试内容

测试脚本目前包含以下测试用例：

1. 搜索人物照片（马云）
2. 搜索产品图片（iPhone 16）
3. 搜索风景图片（杭州西湖）

每个测试都会输出搜索结果中找到的图片URL。

## 配置

测试使用 Serper.dev API 进行图片搜索。API密钥存储在`.env`文件中。 