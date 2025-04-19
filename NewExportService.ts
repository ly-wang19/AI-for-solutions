import { Company } from '../entities/Company';
import { AIRecommendation } from '../entities/AIRecommendation';
import { Response } from 'express';
import axios from 'axios';
import FormData from 'form-data';
import WebSocket from 'ws';

export class NewExportService {
    private readonly PPT_AGENT_URL = 'http://localhost:9297';

    async exportToPPT(company: Company, recommendations: AIRecommendation[], res: Response): Promise<void> {
        try {
            // 1. 准备数据
            const content = this.preparePPTContent(company, recommendations);
            
            // 2. 调用PPTAgent API创建任务
            const formData = new FormData();
            formData.append('topic', content);
            formData.append('numberOfPages', '10');  // 可以根据内容长度动态调整
            formData.append('selectedModel', 'deepseek');

            const response = await axios.post(`${this.PPT_AGENT_URL}/api/upload`, formData, {
                headers: {
                    ...formData.getHeaders(),
                }
            });

            const taskId = response.data.task_id;

            // 3. 通过WebSocket监听生成进度
            const ws = new WebSocket(`ws://localhost:9297/wsapi/${taskId}`);
            
            ws.on('message', async (data) => {
                const message = JSON.parse(data.toString());
                console.log(`Progress: ${message.progress}%, Status: ${message.status}`);

                // 当进度为100%时，下载生成的PPT
                if (message.progress === 100 && message.status.includes('Success')) {
                    const pptResponse = await axios.get(`${this.PPT_AGENT_URL}/api/download?task_id=${taskId}`, {
                        responseType: 'arraybuffer'
                    });

                    // 设置响应头
                    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.presentationml.presentation');
                    res.setHeader('Content-Disposition', `attachment; filename=${company.name}_recommendations.pptx`);
                    
                    // 发送PPT文件
                    res.send(Buffer.from(pptResponse.data));
                    
                    // 关闭WebSocket连接
                    ws.close();
                }
            });

            ws.on('error', (error) => {
                console.error('WebSocket error:', error);
                res.status(500).json({ error: 'Failed to generate PPT' });
                ws.close();
            });

        } catch (error) {
            console.error('Error generating PPT:', error);
            res.status(500).json({ error: 'Failed to generate PPT' });
        }
    }

    private preparePPTContent(company: Company, recommendations: AIRecommendation[]): string {
        // 将公司信息和建议转换为Markdown格式
        let content = `# ${company.name} - AI解决方案建议\n\n`;
        
        // 添加公司信息
        content += `## 公司概况\n`;
        content += `- 公司名称：${company.name}\n`;
        content += `- 所属行业：${company.industry}\n`;
        content += `- 主要业务：${company.mainBusiness}\n\n`;

        // 添加问题和建议
        content += `## AI解决方案建议\n\n`;
        recommendations.forEach((rec, index) => {
            content += `### 建议 ${index + 1}\n`;
            content += `#### 问题描述\n${rec.problem}\n\n`;
            content += `#### 解决方案\n${rec.solution}\n\n`;
            content += `#### 预期效果\n${rec.expectedResults}\n\n`;
            if (rec.implementationSteps) {
                content += `#### 实施步骤\n${rec.implementationSteps}\n\n`;
            }
            if (rec.investmentEstimate) {
                content += `#### 投资估算\n${rec.investmentEstimate}\n\n`;
            }
        });

        return content;
    }
} 