import React from 'react';
import { Card, Typography, List, Tag, Button, Space, Row, Col } from 'antd';
import { mockWells } from '../../mock/site';

const { Title, Paragraph } = Typography;

const RecommendationMonitoringPage: React.FC = () => {
  const recommendations = [
    {
      id: 'rec-001',
      type: '新增监测井',
      location: '化工园区东南部',
      reason: '该区域三氯乙烯浓度呈上升趋势，建议新增监测井进行密切监测',
      priority: '高',
      estimatedCost: 15000,
    },
    {
      id: 'rec-002',
      type: '调整监测频率',
      location: 'MW-003, MW-005',
      reason: '污染物浓度波动较大，建议将监测频率从每月1次调整为每两周1次',
      priority: '中',
      estimatedCost: 0,
    },
    {
      id: 'rec-003',
      type: '新增监测指标',
      location: '所有监测井',
      reason: '建议增加1,2-二氯乙烷和1,1,1-三氯乙烷的监测',
      priority: '中',
      estimatedCost: 5000,
    },
  ];

  const getPriorityColor = (priority: string) => {
    const colorMap: Record<string, string> = {
      '高': 'red',
      '中': 'orange',
      '低': 'green',
    };
    return colorMap[priority] || 'default';
  };

  return (
    <div className="p-6">
      <Title level={3}>监测推荐</Title>
      <Paragraph className="mb-6">
        基于模拟结果和历史监测数据，系统自动生成监测方案优化建议。
      </Paragraph>
      <Row gutter={[16, 16]}>
        <Col xs={24} lg={12}>
          <Card title="推荐方案">
            <List
              dataSource={recommendations}
              renderItem={(item) => (
                <List.Item
                  key={item.id}
                  actions={[
                    <Space key="actions">
                      <Button size="small">查看详情</Button>
                      <Button size="small" type="primary">采纳建议</Button>
                    </Space>,
                  ]}
                >
                  <List.Item.Meta
                    title={
                      <Space>
                        {item.type}
                        <Tag color={getPriorityColor(item.priority)}>
                          {item.priority}优先级
                        </Tag>
                      </Space>
                    }
                    description={item.location}
                  />
                  <p>{item.reason}</p>
                  {item.estimatedCost > 0 && (
                    <p className="text-sm text-gray-500">
                      预估成本: ¥{item.estimatedCost.toLocaleString()}
                    </p>
                  )}
                </List.Item>
              )}
            />
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="现有监测井">
            <List
              dataSource={mockWells.slice(0, 5)}
              renderItem={(item) => (
                <List.Item key={item.id}>
                  <List.Item.Meta
                    title={item.name}
                    description={`位置: (${item.location.x}, ${item.location.y}, ${item.location.z}) · 测量数据: ${item.measurements.length}条`}
                  />
                  <Tag color="blue">监测中</Tag>
                </List.Item>
              )}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default RecommendationMonitoringPage;
