以下是专为windsurf大模型设计的**前端Demo需求文档**（YAML格式），包含最小可行产品实现要素：

```yaml
# windsurf前端演示系统需求规范
project: 
  name: "AI增效平台生成器Demo"
  version: "0.1.0"
  core_objective: "根据公司名称生成可视化AI平台原型"

requirements:
  input_spec:
    - name: "company_name"
      type: "string"
      example: "XX科技有限公司"
      validation: "非空校验"
    
  api_config:
    search_engine:
      provider: "SerperDev"
      endpoint: "https://google.serper.dev/search"
      params:
        q: "{company_name}+数字化+AI应用"
        num: 20
    
    llm_providers:
      - name: "DeepSeek"
        endpoint: "https://api.deepseek.com/v1/chat/completions"
        prompt_template: |
          基于以下公司信息：{search_results}
           请分析：
           1. 主要业务领域
           2. 现有数字化水平（1-5级）
           3. 潜在AI应用场景（按优先级排序）  

  ui_spec:
    layout_type: "dashboard"
    components:
      - type: "company_profile"
        data_binding: "llm_response.section1"
        style: "card"
      
      - type: "ai_scenarios"
        data_binding: "llm_response.section3"
        visualization: "vertical_timeline"
      
      - type: "platform_preview"
        template: "admin-dashboard-pro"
        mock_data:
          charts:
            - type: "bar"
              data: "demo_data/usage_stats.json" 
            - type: "pie"
              data: "demo_data/ai_distribution.json"

  mock_data_spec:
    generation_rules:
      - dataset: "usage_stats"
        generator: "mockaroo"
        schema:
          - name: "department"
            type: "text"
            formula: "['销售','研发','生产']"
          - name: "ai_usage_rate"
            type: "number"
            min: 0.3
            max: 0.9
    
      - dataset: "ai_distribution"
        generator: "manual"
        data:
          - category: "智能客服"
            value: 45
          - category: "预测分析" 
            value: 30
          - category: "流程自动化"
            value: 25

  workflow:
    steps:
      1. 用户输入公司名称 -> 触发搜索API
      2. 清洗搜索结果 -> 生成LLM提示词
      3. 调用DeepSeek API -> 结构化输出
      4. 加载UI模板 + 注入模拟数据
      5. 渲染可视化仪表盘

demo_config:
  tech_stack:
    frontend: 
      framework: "Next.js"
      visualization: "ECharts"
      css: "Tailwind CSS"
    
  dev_quickstart: |
    1. npm install
    2. 配置API_KEY到.env.local
    3. npm run dev
```

**配套实现建议**：

1. **虚拟数据生成方案**（无需后端）
```javascript
// 示例：动态生成柱状图数据
export const genBarData = (company) => ({
  xAxis: {
    data: ['销售效率', '故障预测', '客户留存']
  },
  series: [{
    data: Array(3).fill().map(() => 
      Math.floor(Math.random() * 40 + 60) // 60-100%随机值
    ),
    itemStyle: {
      color: ['#5470C6', '#91CC75', '#FAC858']
    }
  }]
})
```

2. **核心组件伪代码**
```jsx
// 公司信息展示组件
const CompanyProfile = ({ llmData }) => (
  <div className="p-4 bg-white rounded-lg shadow">
    <h2 className="text-xl font-bold">{llmData.company_name}</h2>
    <div className="mt-2 space-y-1">
      <p>📌 行业分类: {llmData.industry}</p>
      <p>🔢 数字化等级: 
        <span className="text-blue-600">{llmData.digital_level}/5</span>
      </p>
    </div>
  </div>
)
```

3. **windsurf指令示例**
```
根据需求文档生成：
1. 公司搜索界面（输入框+搜索按钮）
2. 结果显示区域包含3个Tab：
   - 企业画像
   - AI场景建议 
   - 平台预览
3. 集成DeepSeek API调用
4. 使用官方Admin Dashboard模板
5. 注入模拟图表数据
```

**效果验证步骤**：
1. 在`/demo_data`目录放置预生成的JSON数据文件
2. 使用`json-server`创建mock API端点
3. 前端直接消费本地mock数据
4. 实现基础界面交互（无需后端通信）

该方案可在2-3天内完成可演示原型，需要优先实现的关键路径：
1. 公司名称输入 → API调用链路
2. LLM响应数据解析
3. 仪表盘数据可视化绑定

是否需要我提供某个具体组件（如API调用封装、ECharts集成）的详细代码实现？