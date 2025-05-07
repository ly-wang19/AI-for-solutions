#!/bin/bash

# 检查pandoc是否已安装
if ! command -v pandoc &> /dev/null; then
    echo "pandoc未安装，正在安装..."
    brew install pandoc
fi

# 使用Pandoc转换为Word文档
echo "正在转换Markdown为Word文档..."
pandoc 商业计划书.md -o 企业AI多智能体解决方案平台商业计划书.docx \
  --toc \
  --toc-depth=3 \
  --standalone \
  --table-of-contents \
  --wrap=none \
  --reference-doc=custom-reference.docx

echo "转换完成！文件已保存为：企业AI多智能体解决方案平台商业计划书.docx"
echo "注意：您需要手动打开workflow_render.html，截图保存图表，然后粘贴到Word文档中。" 