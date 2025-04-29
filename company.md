# 企业360°综合评估报告

## 1. 公司概况
| 字段                              | 类型            | 描述             |
| --------------------------------- | --------------- | ---------------- |
| company_name                      | string          | 公司名称         |
| established_date                  | date            | 成立时间         |
| equity_structure                  | string          | 股权结构         |
| headquarters_and_branches         | string          | 总部及分支机构   |
| development_milestones            | array[string]   | 发展历程与里程碑 |

## 2. 战略与定位
| 字段                             | 类型            | 描述                   |
| -------------------------------- | --------------- | ---------------------- |
| vision_and_mission               | string          | 愿景与使命             |
| core_values                      | array[string]   | 核心价值观             |
| swot_strengths                   | array[string]   | SWOT-优势              |
| swot_weaknesses                  | array[string]   | SWOT-劣势              |
| swot_opportunities               | array[string]   | SWOT-机会              |
| swot_threats                     | array[string]   | SWOT-威胁              |
| strategic_goals_3_5_years        | array[string]   | 未来3–5年战略目标     |

## 3. 公司治理与组织架构
| 字段                | 类型            | 描述                   |
| ------------------- | --------------- | ---------------------- |
| board_members       | array[object]   | 董事会成员与背景       |
| executive_team      | array[object]   | 高管团队成员与背景     |
| org_chart           | object          | 组织架构图             |
| decision_process    | string          | 决策流程说明           |
| internal_controls   | string          | 内部控制与激励机制     |

## 4. 财务状况
| 字段                   | 类型            | 描述             |
| ---------------------- | --------------- | ---------------- |
| revenue                | number          | 营业收入         |
| net_profit             | number          | 净利润           |
| operating_cash_flow    | number          | 经营现金流       |
| debt_ratio             | number          | 资产负债率       |
| roe                    | number          | ROE              |
| capital_operations     | array[string]   | 资本运作情况     |
| financial_risks        | array[string]   | 财务风险与应对   |

## 5. 市场与竞争
| 字段                        | 类型            | 描述               |
| --------------------------- | --------------- | ------------------ |
| industry_size_and_growth    | object          | 行业规模与增速     |
| market_share                | number          | 市场份额           |
| competitors_comparison      | array[object]   | 主要竞争对手对比   |

## 5.1 生态合作与联盟
| 字段                       | 类型            | 描述               |
| -------------------------- | --------------- | ------------------ |
| ecosystem_partners         | array[string]   | 生态伙伴           |
| supply_chain_collaboration | string          | 上下游协同情况     |

## 5.2 市场渗透与拓展
| 字段                       | 类型            | 描述               |
| -------------------------- | --------------- | ------------------ |
| new_market_pilots          | array[string]   | 新市场试点         |
| channel_sinking_strategies | array[string]   | 渠道下沉策略       |

## 6. 商业模式
| 字段           | 类型           | 描述           |
| -------------- | -------------- | -------------- |
| business_model | string         | 公司商业模式   |

## 6.1 商业模式框架
| 字段                   | 类型           | 描述                       |
|------------------------|---------------|----------------------------|
| value_propositions     | array[string] | 价值主张                   |
| customer_segments      | array[string] | 客户细分                   |
| channels               | array[string] | 渠道                       |
| customer_relationships | array[string] | 客户关系                   |
| revenue_streams        | array[string] | 收入来源                   |
| cost_structure         | array[string] | 成本结构                   |
| key_resources          | array[string] | 关键资源                   |
| key_activities         | array[string] | 关键活动                   |
| key_partnerships       | array[string] | 关键合作伙伴               |
| profitability_model    | string        | 盈利模式（一次性/持续性）   |
| innovation_points      | array[string] | 商业模式创新点             |

## 6.2 定价与盈利策略
| 字段             | 类型            | 描述                         |
|------------------|----------------|------------------------------|
| pricing_model    | string         | 定价模型                     |
| gross_margin     | number         | 毛利率                       |

## 6.3 商业模式可持续性
| 字段                   | 类型           | 描述                        |
|------------------------|---------------|-----------------------------|
| business_sustainability| array[string] | 环境/社会影响、合规风险       |

## 6.4 面临挑战
| 字段               | 类型           | 描述                       |
|--------------------|---------------|----------------------------|
| faced_challenges   | array[string] | 公司面临的主要问题         |
| challenge_severity | object        | 问题严重度（高/中/低）     |

## 6. 产品与服务
| 字段                          | 类型            | 描述                  |
| ----------------------------- | --------------- | --------------------- |
| core_products_and_services    | array[object]   | 核心产品/服务介绍    |
| product_lifecycle             | object          | 产品生命周期分类      |
| channels_and_customers        | array[object]   | 渠道与客户结构        |

## 7. 运营与供应链
| 字段                   | 类型            | 描述               |
| ---------------------- | --------------- | ------------------ |
| production_process     | object          | 生产/服务流程图    |
| supply_chain_network   | object          | 供应链网络示意      |
| quality_and_cost_control | object        | 质量管理与成本控制 |

## 8. 技术与创新
| 字段                   | 类型            | 描述               |
| ---------------------- | --------------- | ------------------ |
| r_and_d_ratio          | number          | R&D 投入占比       |
| patents_and_results    | array[string]   | 主要专利与成果     |
| innovation_partners    | array[string]   | 创新合作机构       |

## 9. 客户与品牌
| 字段                   | 类型            | 描述                   |
| ---------------------- | --------------- | ---------------------- |
| customer_distribution  | object          | 客户分布               |
| customer_satisfaction  | object          | 客户满意度指标         |
| brand_strategy         | string          | 品牌传播渠道与策略     |

## 10. 人力资源与企业文化
| 字段                          | 类型            | 描述                   |
| ----------------------------- | --------------- | ---------------------- |
| employee_count_and_structure  | object          | 员工人数及结构         |
| training_and_promotion        | object          | 培训与晋升机制         |
| employee_satisfaction         | number          | 员工满意度调查结果     |

## 11. ESG 与可持续发展
| 字段                      | 类型            | 描述           |
| ------------------------- | --------------- | -------------- |
| environmental_indicators  | object          | 环境指标       |
| social_responsibility     | array[string]   | 社会责任项目   |
| governance_transparency   | string          | 治理透明度     |

## 12. 风险管理
| 字段            | 类型            | 描述           |
| --------------- | --------------- | -------------- |
| risk_list       | array[string]   | 风险识别清单   |
| risk_matrix     | object          | 风险评级矩阵   |
| contingency_plan | array[string]  | 应急预案       |

## 13. 合规与法律
| 字段                       | 类型            | 描述                     |
| -------------------------- | --------------- | ------------------------ |
| regulatory_compliance      | array[string]   | 主要法规遵循情况         |
| litigation_and_penalties   | array[string]   | 诉讼与处罚               |
| data_security              | object          | 数据安全与隐私保护措施   |

## 14. 数字化与信息化
| 字段                        | 类型            | 描述                     |
| --------------------------- | --------------- | ------------------------ |
| core_it_systems             | array[string]   | 核心 IT 系统             |
| data_analysis               | object          | 数据分析与决策支持       |
| digital_transformation_plan | string          | 数字化建设计划           |

## 15. 战略合作与并购
| 字段                | 类型            | 描述               |
| ------------------- | --------------- | ------------------ |
| key_partners        | array[string]   | 主要合作伙伴       |
| m_and_a_projects    | array[object]   | 并购项目概况       |
| integration_effect  | string          | 整合效果评估       |

## 16. 未来展望
| 字段                     | 类型            | 描述                   |
| ------------------------ | --------------- | ---------------------- |
| industry_trends          | array[string]   | 行业趋势判断           |
| next_strategic_focus     | string          | 公司下一步战略重点     |
| key_success_factors      | array[string]   | 持续竞争力关键因素     |

## 17. 商业模式与挑战
| 字段               | 类型           | 描述           |
| ------------------ | -------------- | -------------- |
| business_model     | string         | 公司商业模式   |
| faced_challenges   | array[string]  | 公司面临的问题 |

## 18. 品牌与营销策略
| 字段                   | 类型            | 描述                           |
|------------------------|-----------------|--------------------------------|
| brand_positioning      | array[string]   | 品牌定位（口号迭代史、视觉VI一致性） |
| digital_marketing      | object          | 数字化营销（社交媒体矩阵、SEO/SEM效果） |
| crisis_management      | array[object]   | 危机公关案例与响应时效性       |

## 19. 国际化程度
| 字段                      | 类型            | 描述                                |
|---------------------------|-----------------|-------------------------------------|
| overseas_presence         | array[string]   | 海外分支机构分布                     |
| localization_strategies   | array[string]   | 本地化策略                           |
| international_compliance  | array[string]   | 国际认证（FDA/GDPR等）              |
| cross_cultural_management | object          | 跨文化管理案例与外籍高管占比        |

## 20. 行业影响力
| 字段                             | 类型            | 描述                                           |
|----------------------------------|-----------------|----------------------------------------------|
| standards_participation          | array[string]   | 行业标准制定参与（白皮书、标准委员会席位）    |
| awards_and_rankings              | array[string]   | 权威奖项与榜单排名（红点设计、财富500强等）   |
| thought_leadership_publications  | array[string]   | 权威背书（行业白皮书、公开演讲、专业文章等）   |