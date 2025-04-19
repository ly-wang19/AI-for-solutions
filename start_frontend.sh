#!/bin/bash

# 打印彩色文本
print_green() {
  echo -e "\033[0;32m$1\033[0m"
}

print_yellow() {
  echo -e "\033[0;33m$1\033[0m"
}

print_green "=== 启动AI平台前端开发服务器 ==="
print_yellow "确保已安装依赖项..."

# 检查node_modules目录是否存在
if [ ! -d "node_modules" ]; then
  print_yellow "正在安装依赖..."
  npm install --legacy-peer-deps
else
  print_yellow "依赖已安装，跳过安装步骤"
fi

# 启动开发服务器
print_green "正在启动开发服务器..."
npm run dev

# 如果开发服务器意外退出，显示错误
if [ $? -ne 0 ]; then
  print_yellow "服务器异常退出，请检查错误信息"
  exit 1
fi 