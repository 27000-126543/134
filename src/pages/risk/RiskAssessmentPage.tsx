import React from 'react';
import { Card, Typography, Row, Col, Progress, Table } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { mockSimulationTasks } from '../../mock/simulation';

const { Title } = Typography;

interface RiskData {
  key: string;
  contaminant: string;
  carcinogenicRisk: number;
  nonCarcinogenicRisk: number;
  exposureRoute: string;
  riskLevel: string;
}

const RiskAssessmentPage: React.FC = () => {
  const completedTasks = mockSimulationTasks.filter(t => t.status === 'completed' && t.results);
  const riskResults = completedTasks.flatMap(task => 
    task.results?.riskAssessment?.healthRisk?.exposurePathways?.map((pathway, index) => ({
      key: `${task.id}-${index}`,
      contaminant: pathway.name,
      carcinogenicRisk: pathway.risk,
      nonCarcinogenicRisk: pathway.risk * 0.1,
      exposureRoute: pathway.type,
      riskLevel: pathway.risk > 1e-6 ? '高风险' : pathway.risk > 1e-7 ? '中风险' : '低风险',
    })) || []
  );

  const columns: ColumnsType<RiskData> = [
    {
      title: '污染物',
      dataIndex: 'contaminant',
      key: 'contaminant',
    },
    {
      title: '暴露途径',
      dataIndex: 'exposureRoute',
      key: 'exposureRoute',
    },
    {
      title: '致癌风险',
      dataIndex: 'carcinogenicRisk',
      key: 'carcinogenicRisk',
      render: (val: number) => val.toExponential(2),
    },
    {
      title: '非致癌风险 (HI)',
      dataIndex: 'nonCarcinogenicRisk',
      key: 'nonCarcinogenicRisk',
      render: (val: number) => val.toFixed(4),
    },
    {
      title: '风险等级',
      dataIndex: 'riskLevel',
      key: 'riskLevel',
      render: (level: string) => {
        const colorMap: Record<string, string> = {
          '高风险': 'red',
          '中风险': 'orange',
          '低风险': 'green',
        };
        return <span style={{ color: colorMap[level] }}>{level}</span>;
      },
    },
  ];

  return (
    <div className="p-6">
      <Title level={3} className="!mb-6">风险评估</Title>
      <Row gutter={[16, 16]} className="mb-6">
        <Col xs={24} lg={8}>
          <Card title="总风险指数">
            <div className="text-center">
              <Progress
                type="dashboard"
                percent={65}
                format={() => '中风险'}
              />
              <p className="text-gray-500 mt-4">基于多污染物综合评估</p>
            </div>
          </Card>
        </Col>
        <Col xs={24} lg={16}>
          <Card title="风险分布">
            <div className="space-y-4">
              <div>
                <div className="flex justify-between mb-1">
                  <span>三氯乙烯</span>
                  <span>75%</span>
                </div>
                <Progress percent={75} strokeColor="#ff4d4f" />
              </div>
              <div>
                <div className="flex justify-between mb-1">
                  <span>四氯乙烯</span>
                  <span>60%</span>
                </div>
                <Progress percent={60} strokeColor="#faad14" />
              </div>
              <div>
                <div className="flex justify-between mb-1">
                  <span>苯</span>
                  <span>45%</span>
                </div>
                <Progress percent={45} strokeColor="#52c41a" />
              </div>
            </div>
          </Card>
        </Col>
      </Row>
      <Card title="详细风险评估结果">
        <Table columns={columns} dataSource={riskResults} />
      </Card>
    </div>
  );
};

export default RiskAssessmentPage;
