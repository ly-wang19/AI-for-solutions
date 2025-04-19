#!/bin/bash

# 颜色输出函数
print_green() {
  echo -e "\033[0;32m$1\033[0m"
}

print_yellow() {
  echo -e "\033[0;33m$1\033[0m"
}

print_red() {
  echo -e "\033[0;31m$1\033[0m"
}

# 默认API密钥
API_KEY=${1:-"b27fc0d9f8c15ac9af3af27e0d0968d89c775f5e"}
SEARCH_TERM=${2:-"AI技术最新发展"}

print_green "=== Serper API 搜索测试 ==="
print_yellow "使用API密钥: ${API_KEY:0:5}...${API_KEY: -5}"
print_yellow "搜索关键词: $SEARCH_TERM"

# 检查依赖
if ! command -v node &> /dev/null; then
  print_red "未检测到Node.js，请先安装Node.js"
  exit 1
fi

if ! command -v npm &> /dev/null; then
  print_red "未检测到npm，请先安装npm"
  exit 1
fi

# 检查axios是否安装
if ! npm list axios &> /dev/null; then
  print_yellow "未检测到axios，正在安装..."
  npm install axios
fi

# 运行搜索测试
print_green "开始搜索测试..."
node test_search.js "$API_KEY" "$SEARCH_TERM"

# 扩展测试：使用curl直接调用API
print_yellow "\n\n=== 使用Curl直接测试API ==="
print_yellow "发送POST请求到 https://google.serper.dev/search"

# 正确的POST请求，带有JSON请求体
curl -s -X POST \
  -H "X-API-KEY: $API_KEY" \
  -H "Content-Type: application/json" \
  -d "{\"q\":\"$SEARCH_TERM\"}" \
  "https://google.serper.dev/search" | head -n 40

print_green "\n测试完成!" 