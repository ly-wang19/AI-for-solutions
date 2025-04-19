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

print_green "=============================="
print_green "   启动AI平台本地开发环境    "
print_green "=============================="

# 检查是否安装了tmux
if ! command -v tmux &> /dev/null; then
  print_red "请先安装tmux: brew install tmux"
  exit 1
fi

# 当前目录
PROJECT_DIR=$(pwd)

# 创建新的tmux会话
SESSION_NAME="ai-platform-dev"

# 如果会话已存在，先关闭它
tmux has-session -t $SESSION_NAME 2>/dev/null
if [ $? -eq 0 ]; then
  print_yellow "关闭已存在的tmux会话: $SESSION_NAME"
  tmux kill-session -t $SESSION_NAME
fi

# 创建新的tmux会话
print_yellow "创建新的tmux会话: $SESSION_NAME"
tmux new-session -d -s $SESSION_NAME

# 设置第一个窗口为后端
tmux rename-window -t $SESSION_NAME:0 "后端API"
tmux send-keys -t $SESSION_NAME:0 "cd '$PROJECT_DIR' && ./start_backend_dev.sh" C-m

# 创建第二个窗口并启动前端
tmux new-window -t $SESSION_NAME:1 -n "前端开发"
tmux send-keys -t $SESSION_NAME:1 "cd '$PROJECT_DIR' && ./start_frontend.sh" C-m

# 显示提示信息
print_green "开发环境已启动!"
print_yellow "- 后端API在窗口0: http://localhost:3001"
print_yellow "- 前端在窗口1: http://localhost:5173"
print_yellow ""
print_yellow "窗口切换: Ctrl+b n (下一个窗口) 或 Ctrl+b p (上一个窗口)"
print_yellow "退出tmux: Ctrl+b d (分离会话)"
print_yellow "重新连接: tmux attach -t $SESSION_NAME"
print_yellow ""

# 连接到tmux会话
tmux attach -t $SESSION_NAME 