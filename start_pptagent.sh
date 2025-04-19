#!/bin/bash

# 激活虚拟环境
source "/Users/wly/Documents/AI for solutions/PPTAgent/ppt_agent_env/bin/activate"

# 设置API密钥
export OPENAI_API_KEY="sk-e5e01e96a116406f8107e402a3da13ff"

# 设置模型配置
export LANGUAGE_MODEL="deepseek-ai/deepseek-coder-33b-instruct"
export LANGUAGE_MODEL_API_BASE="https://api.deepseek.com/v1"
export VISION_MODEL="deepseek-ai/deepseek-vl-7b-chat"
export VISION_MODEL_API_BASE="https://api.deepseek.com/v1"
export TEXT_MODEL="deepseek-ai/deepseek-coder-33b-instruct"
export TEXT_MODEL_API_BASE="https://api.deepseek.com/v1"

# 进入PPTAgent目录
cd "/Users/wly/Documents/AI for solutions/PPTAgent/pptagent_ui"

# 启动服务
uvicorn backend:app --host 0.0.0.0 --port 9297 