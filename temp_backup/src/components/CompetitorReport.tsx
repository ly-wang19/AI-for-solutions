import React from 'react';
import { CompetitorAnalysis, CompetitorInfo } from '../types';
import Card from 'antd/lib/card';
import Table from 'antd/lib/table';
import Typography from 'antd/lib/typography';
import Row from 'antd/lib/row';
import Col from 'antd/lib/col';
import Tag from 'antd/lib/tag';
import List from 'antd/lib/list';
import Timeline from 'antd/lib/timeline';
import Progress from 'antd/lib/progress';
import type { ColumnsType } from 'antd/es/table';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import ReactMarkdown from 'react-markdown';
import styled from 'styled-components';
// import 'antd/dist/antd.css';
import remarkGfm from 'remark-gfm';

const { Title, Text, Paragraph } = Typography;

const ReportContainer = styled.div`
  padding: 24px;
`;

const MarginBottom4 = styled.div`
  margin-bottom: 24px;
`;


const MarginBottom3 = styled.div`
  margin-bottom: 16px;
`;



// Styled components for better layout
const MarginTop4 = styled.div`
  margin-top: 24px;
`;

const MarkdownContent = styled.div`
  img {
    max-width: 100%;
  }
  
  table {
    width: 100%;
    border-collapse: collapse;
    margin: 16px 0;
    
    th, td {
      border: 1px solid #ddd;
      padding: 8px;
      text-align: left;
    }
    
    th {
      background-color: #f2f2f2;
      font-weight: bold;
    }
    
    tr:nth-child(even) {
      background-color: #f9f9f9;
    }
  }
  
  pre {
    background: #f5f5f5;
    padding: 12px;
    border-radius: 4px;
    overflow-x: auto;
  }
  
  code {
    background: #f5f5f5;
    padding: 2px 4px;
    border-radius: 3px;
    font-family: monospace;
  }
  
  blockquote {
    border-left: 4px solid #1890ff;
    padding-left: 12px;
    margin: 12px 0;
    color: #666;
  }
`;

interface CompetitorReportProps {
  analysis: CompetitorAnalysis;
  loading?: boolean;
}

interface MarketShareData {
  name: string;
  市场份额: number;
}

const CompetitorReport: React.FC<CompetitorReportProps> = ({ analysis, loading = false }) => {
  // 转换数据为图表格式
  const marketShareData: MarketShareData[] = analysis.competitors.map(comp => ({
    name: comp.name,
    市场份额: parseFloat(comp.marketShare.replace('%', '')) || 0
  }));

  const columns: ColumnsType<CompetitorInfo> = [
    {
      title: '企业名称',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '市场份额',
      dataIndex: 'marketShare',
      key: 'marketShare',
      sorter: (a: CompetitorInfo, b: CompetitorInfo) => 
        parseFloat(a.marketShare) - parseFloat(b.marketShare),
    },
    {
      title: '主要产品',
      dataIndex: 'products',
      key: 'products',
      render: (products: string[]) => (
        <>
          {products.map(product => (
            <Tag key={product} color="blue">{product}</Tag>
          ))}
        </>
      ),
    },
    {
      title: '技术栈',
      dataIndex: 'techStack',
      key: 'techStack',
      render: (techStack: string[]) => (
        <>
          {techStack.map(tech => (
            <Tag key={tech} color="green">{tech}</Tag>
          ))}
        </>
      ),
    },
  ];

  return (
    <ReportContainer>
      <Title level={2}>竞争对手分析报告</Title>
      
      {/* 主要竞争对手概览 */}
      <MarginBottom4>
        <Card title="主要竞争对手" loading={loading}>
          <Table
            dataSource={analysis.competitors}
            columns={columns}
            rowKey="name"
            pagination={false}
          />
        </Card>
      </MarginBottom4>

      {/* 市场份额图表 */}
      <MarginBottom4>
        <Card title="市场份额分布" loading={loading}>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={marketShareData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="市场份额" fill="#1890ff" />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </MarginBottom4>

      {/* 竞争对手详细分析 */}
      <Row gutter={[16, 16]}>
        {analysis.competitors.map(competitor => (
          <Col xs={24} sm={12} key={competitor.name}>
            <Card title={competitor.name} loading={loading}>
              <MarginBottom3>
                <Title level={5}>优势</Title>
                <List
                  size="small"
                  dataSource={competitor.strengths}
                  renderItem={(item: string) => <List.Item>{item}</List.Item>}
                />
              </MarginBottom3>
              <MarginBottom3>
                <Title level={5}>劣势</Title>
                <List
                  size="small"
                  dataSource={competitor.weaknesses}
                  renderItem={(item: string) => <List.Item>{item}</List.Item>}
                />
              </MarginBottom3>
              <div>
                <Title level={5}>定价策略</Title>
                <Text>模式：{competitor.pricing.model}</Text>
                <br />
                <Text>范围：{competitor.pricing.range}</Text>
              </div>
            </Card>
          </Col>
        ))}
      </Row>

      {/* 差异化策略 */}
      <MarginTop4>
        <Card title="差异化策略" loading={loading}>
          <Timeline>
            {analysis.strategies.strategies.map((strategy, index) => (
              <Timeline.Item key={index}>
                <Title level={5}>{strategy.name}</Title>
                <Paragraph>{strategy.description}</Paragraph>
                <List
                  size="small"
                  header={<Text strong>实施步骤</Text>}
                  dataSource={strategy.implementation}
                  renderItem={(item: string) => <List.Item>{item}</List.Item>}
                />
                <Text type="secondary">预期效果：{strategy.impact}</Text>
              </Timeline.Item>
            ))}
          </Timeline>
        </Card>
      </MarginTop4>

      {/* 突破点分析 */}
      <MarginTop4>
        <Card title="突破点分析" loading={loading}>
          <List
            dataSource={analysis.strategies.breakthroughPoints}
            renderItem={(item: string) => (
              <List.Item>
                <Text>{item}</Text>
              </List.Item>
            )}
          />
        </Card>
      </MarginTop4>

      {/* 实施路线图 */}
      <MarginTop4>
        <Card title="实施路线图" loading={loading}>
          <Row gutter={16}>
            <Col span={12}>
              <Title level={5}>第一阶段</Title>
              <List
                size="small"
                dataSource={analysis.strategies.roadmap.phase1}
                renderItem={(item: string) => <List.Item>{item}</List.Item>}
              />
            </Col>
            <Col span={12}>
              <Title level={5}>第二阶段</Title>
              <List
                size="small"
                dataSource={analysis.strategies.roadmap.phase2}
                renderItem={(item: string) => <List.Item>{item}</List.Item>}
              />
            </Col>
          </Row>
        </Card>
      </MarginTop4>

      {/* 预期效果 */}
      <MarginTop4>
        <Card title="预期效果" loading={loading}>
          <Row gutter={16}>
            <Col span={8}>
              <Title level={5}>效率提升</Title>
              <Progress 
                percent={parseFloat(analysis.strategies.expectedResults.efficiency)} 
                status="active"
              />
            </Col>
            <Col span={8}>
              <Title level={5}>成本节约</Title>
              <Progress 
                percent={parseFloat(analysis.strategies.expectedResults.cost)} 
                status="active"
                strokeColor="#52c41a"
              />
            </Col>
            <Col span={8}>
              <Title level={5}>竞争力提升</Title>
              <Progress 
                percent={parseFloat(analysis.strategies.expectedResults.competitive)} 
                status="active"
                strokeColor="#722ed1"
              />
            </Col>
          </Row>
        </Card>
      </MarginTop4>

      {/* 完整报告 */}
      <MarginTop4>
        <Card title="完整分析报告" loading={loading}>
        <MarkdownContent>
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {analysis.report || ''}
          </ReactMarkdown>
        </MarkdownContent>
        </Card>
      </MarginTop4>
    </ReportContainer>
  );
};

export default CompetitorReport;