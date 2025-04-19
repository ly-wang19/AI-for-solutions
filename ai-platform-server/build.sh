#!/bin/bash

# 用于Render平台部署的构建脚本
echo "开始构建AI平台服务器..."

# 安装依赖
echo "安装依赖..."
npm install 

# 安装TypeScript
echo "确保TypeScript可用..."
npm install typescript@5.8.3 --save
npm install --save-dev @types/express @types/cors

# 运行编译
echo "运行编译脚本..."
node compile.js

# 检查编译结果
if [ -f "./dist/index.js" ]; then
  echo "编译成功，创建了dist/index.js"
else
  echo "警告：未找到dist/index.js，可能使用了备用编译"
fi

echo "构建完成！" 