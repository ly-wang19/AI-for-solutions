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

# 删除可能损坏的node_modules
if [ -d "node_modules/dist" ]; then
  print_yellow "检测到可能损坏的依赖结构，正在清理..."
  rm -rf node_modules
fi

# 检查node_modules目录是否存在
if [ ! -d "node_modules" ]; then
  print_yellow "正在安装依赖..."
  npm install --legacy-peer-deps
  
  # 确保vite命令可用
  if [ ! -f "node_modules/.bin/vite" ]; then
    print_yellow "安装Vite开发服务器..."
    npm install vite@latest @vitejs/plugin-react --save-dev
  fi
else
  # 仍然检查vite是否可用
  if [ ! -f "node_modules/.bin/vite" ]; then
    print_yellow "Vite未安装，正在安装..."
    npm install vite@latest @vitejs/plugin-react --save-dev
  else
    print_yellow "依赖已安装，跳过安装步骤"
  fi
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

# 更新Serper API密钥
if ! grep -q "VITE_SERPER_API_KEY=b27fc0d9f8c15ac9af3af27e0d0968d89c775f5e" .env; then
  print_yellow "更新.env文件，设置最新的Serper API密钥..."
  sed -i '' 's|.*VITE_SERPER_API_KEY=.*|VITE_SERPER_API_KEY=b27fc0d9f8c15ac9af3af27e0d0968d89c775f5e|g' .env
  print_yellow "已更新Serper API密钥"
fi

# 启动开发服务器
print_green "正在启动开发服务器..."
npm exec -- vite

# 如果服务器意外退出，显示错误
if [ $? -ne 0 ]; then
  print_red "服务器异常退出，请检查错误信息"
  print_yellow "尝试使用npx启动..."
  npx vite
  if [ $? -ne 0 ]; then
    print_red "使用npx启动也失败，请手动运行: npm run dev"
    exit 1
  fi
fi 