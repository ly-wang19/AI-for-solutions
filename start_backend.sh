#!/bin/bash

# 激活虚拟环境
source "/Users/wly/Documents/AI for solutions/PPTAgent/ppt_agent_env/bin/activate"

# 安装依赖
pip install beautifulsoup4 einops func_argparse jinja2 json_repair jsonlines lxml mistune numpy oaib openai pandas pdf2image peft pillow PyPDF2 python-Levenshtein python-multipart rich sentencepiece socksio tenacity timm transformers fastapi uvicorn python-multipart

# 设置环境变量
export LANGUAGE_MODEL="deepseek-ai/deepseek-coder-33b-instruct"
export LANGUAGE_MODEL_API_BASE="https://api.deepseek.com/v1"
export VISION_MODEL="deepseek-ai/deepseek-vl-7b-chat"
export VISION_MODEL_API_BASE="https://api.deepseek.com/v1"
export TEXT_MODEL="deepseek-ai/deepseek-coder-33b-instruct"
export TEXT_MODEL_API_BASE="https://api.deepseek.com/v1"

# 设置API密钥
export OPENAI_API_KEY="sk-e5e01e96a116406f8107e402a3da13ff"

# 进入PPTAgent目录并安装
cd "/Users/wly/Documents/AI for solutions/PPTAgent"
pip install -e .

# 进入UI目录
cd pptagent_ui

# 启动后端服务
python backend.py 

