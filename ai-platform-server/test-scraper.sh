#!/bin/bash

# 颜色和样式设置
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
YELLOW='\033[0;33m'
NC='\033[0m' # 无颜色

echo -e "${BLUE}===== 百度百科和维基百科爬虫测试脚本 =====${NC}"

# 检查是否有传入测试对象
if [ $# -gt 0 ]; then
  TEST_TARGETS="$@"
  echo -e "${GREEN}测试对象: ${TEST_TARGETS}${NC}"
else
  TEST_TARGETS="马云 马斯克 李彦宏 微软 苹果公司"
  echo -e "${YELLOW}未指定测试对象，使用默认值: ${TEST_TARGETS}${NC}"
fi

# 编译TypeScript
echo -e "${BLUE}正在编译TypeScript...${NC}"
npx tsc

# 检查编译是否成功
if [ $? -ne 0 ]; then
  echo -e "${RED}编译失败!${NC}"
  exit 1
fi

echo -e "${GREEN}编译成功!${NC}"

# 运行测试
echo -e "${BLUE}开始运行测试...${NC}"
# 使用node运行编译后的文件
node dist/test-scraper.js $TEST_TARGETS

# 检查测试是否成功
if [ $? -ne 0 ]; then
  echo -e "${RED}测试执行失败!${NC}"
  exit 1
fi

echo -e "${GREEN}测试完成!${NC}" 