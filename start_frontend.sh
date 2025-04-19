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

print_green "=== 启动AI平台前端开发服务器 ==="
print_yellow "确保已安装依赖项..."

# 检查package.json是否存在
if [ ! -f "package.json" ]; then
  print_red "当前目录未找到package.json，请确保在项目根目录运行此脚本"
  exit 1
fi

# 检查node_modules目录是否存在
if [ ! -d "node_modules" ]; then
  print_yellow "正在安装依赖..."
  npm install --legacy-peer-deps
else
  print_yellow "依赖已安装，跳过安装步骤"
fi

# 确保.env文件配置正确
if ! grep -q "VITE_API_URL=http://localhost:3001" .env; then
  print_yellow "更新.env文件，确保使用本地API地址..."
  
  # 创建备份
  cp .env .env.bak
  
  # 调整API URL设置
  sed -i '' 's|.*VITE_API_URL=.*|VITE_API_URL=http://localhost:3001|g' .env
  
  print_yellow "已更新.env配置"
fi

# 启动开发服务器
print_green "正在启动开发服务器..."
npm run dev

# 如果开发服务器意外退出，显示错误
if [ $? -ne 0 ]; then
  print_red "服务器异常退出，请检查错误信息"
  exit 1
fi 