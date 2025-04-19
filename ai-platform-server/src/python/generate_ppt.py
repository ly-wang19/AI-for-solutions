import json
import sys
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.enum.text import PP_ALIGN
from pptx.dml.color import RGBColor

def generate_ppt(template_path, json_path, output_path):
    try:
        # 读取模板和数据
        with open(template_path, 'r', encoding='utf-8') as f:
            template = json.load(f)
        
        with open(json_path, 'r', encoding='utf-8') as f:
            data = json.load(f)
        
        # 创建演示文稿
        prs = Presentation()
        
        # 设置幻灯片大小
        prs.slide_width = Inches(16)
        prs.slide_height = Inches(9)
        
        # 为每个幻灯片模板创建页面
        for slide_template in template['slides']:
            # 创建新幻灯片
            slide_layout = prs.slide_layouts[1]  # 使用标题和内容布局
            slide = prs.slides.add_slide(slide_layout)
            
            # 设置标题
            title = slide.shapes.title
            title.text = slide_template['title']
            title.text_frame.paragraphs[0].font.size = Pt(32)
            title.text_frame.paragraphs[0].font.bold = True
            
            # 设置内容
            content = slide.placeholders[1]
            tf = content.text_frame
            tf.word_wrap = True
            
            # 处理内容
            for line in slide_template['content']:
                # 替换变量
                if '{{' in line and '}}' in line:
                    # 处理公司信息
                    if 'company.' in line:
                        key = line.split('company.')[1].split('}}')[0]
                        if key in data['company']:
                            line = line.replace(f'{{{{company.{key}}}}}', str(data['company'][key]))
                    # 处理内容
                    elif 'content.' in line:
                        key = line.split('content.')[1].split('}}')[0]
                        if key in data['content']:
                            line = line.replace(f'{{{{content.{key}}}}}', str(data['content'][key]))
                    # 处理日期
                    elif 'currentDate' in line:
                        line = line.replace('{{currentDate}}', data['currentDate'])
                    # 处理推荐方案
                    elif 'recommendations' in line:
                        for rec in data['recommendations']:
                            if 'scenario' in line:
                                line = line.replace('{{scenario}}', rec['scenario'])
                            elif 'solution' in line:
                                line = line.replace('{{solution}}', rec['solution'])
                            elif 'implementation' in line:
                                line = line.replace('{{implementation}}', rec['implementation'])
                            elif 'predictedImpact' in line:
                                line = line.replace('{{predictedImpact}}', rec['predictedImpact'])
                
                # 添加段落
                p = tf.add_paragraph()
                p.text = line
                p.font.size = Pt(18)
                p.alignment = PP_ALIGN.LEFT
        
        # 保存PPT
        prs.save(output_path)
        print(f'PPT已保存到: {output_path}')
        
    except Exception as e:
        print(f'生成PPT时出错: {str(e)}', file=sys.stderr)
        sys.exit(1)

if __name__ == '__main__':
    if len(sys.argv) != 4:
        print('Usage: python generate_ppt.py <template_path> <json_path> <output_path>', file=sys.stderr)
        sys.exit(1)
    
    template_path = sys.argv[1]
    json_path = sys.argv[2]
    output_path = sys.argv[3]
    
    generate_ppt(template_path, json_path, output_path) 