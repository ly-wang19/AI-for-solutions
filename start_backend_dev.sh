#!/bin/bash

# 打印彩色文本
print_green() {
  echo -e "\033[0;32m$1\033[0m"
}

print_yellow() {
  echo -e "\033[0;33m$1\033[0m"
}

print_red() {
  echo -e "\033[0;31m$1\033[0m"
}

print_green "=== 启动AI平台后端API服务器 ==="

# 设置环境变量
export NODE_ENV=development
export PORT=3001

# 进入后端目录
cd "ai-platform-server"
print_yellow "已进入后端目录: $(pwd)"

# 检查node_modules目录是否存在
if [ ! -d "node_modules" ]; then
  print_yellow "正在安装依赖..."
  npm install
  npm install --save-dev @types/express @types/cors typescript
else
  print_yellow "依赖已安装，跳过安装步骤"
fi

# 编译TypeScript
print_yellow "正在编译TypeScript..."
print_yellow "确保TypeScript正确安装..."
if [ ! -f "./node_modules/.bin/tsc" ]; then
  print_red "未找到TypeScript编译器，正在安装..."
  npm install --save-dev typescript
fi

print_yellow "使用本地安装的TypeScript编译代码..."
npm run build

# 启动开发服务器
print_green "正在启动后端API服务器..."
node dist/index.js

# 如果服务器意外退出，显示错误
if [ $? -ne 0 ]; then
  print_red "服务器异常退出，请检查错误信息"
  exit 1
fi 