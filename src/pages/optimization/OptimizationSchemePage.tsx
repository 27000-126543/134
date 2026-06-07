import React from 'react';
import { Card, Typography, List, Tag, Button, Space } from 'antd';
import { mockSchemes } from '../../mock/simulation';

const { Title, Paragraph } = Typography;

const OptimizationSchemePage: React.FC = () => {
  return (
    <div className="p-6">
      <Title level={3}>方案优化</Title>
      <Paragraph className="mb-6">
        基于模拟结果生成的最优治理方案，包含抽水井位置、抽水速率等参数优化。
      </Paragraph>
      <Card>
        <List
          itemLayout="vertical"
          dataSource={mockSchemes}
          renderItem={(item) => (
            <List.Item
              key={item.id}
              actions={[
                <Space key="actions">
                  <Button size="small">查看详情</Button>
                  <Button size="small" type="primary">应用方案</Button>
                </Space>,
              ]}
            >
              <List.Item.Meta
                title={
                  <Space>
                    {item.name}
                    {item.isOptimal && <Tag color="green">最优方案</Tag>}
                  </Space>
                }
                description={`总治理成本: ¥${item.estimatedCost.toLocaleString()}`}
              />
              <div className="grid grid-cols-2 gap-4 mt-4">
                <div>
                  <p className="text-sm text-gray-500">抽水井数量</p>
                  <p className="font-medium">{item.extractionWells.length} 口</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">总抽水速率</p>
                  <p className="font-medium">{item.extractionWells.reduce((sum, w) => sum + w.pumpingRate, 0)} m³/d</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">预期修复时间</p>
                  <p className="font-medium">{item.estimatedDuration} 天</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">版本</p>
                  <p className="font-medium">v{item.version}</p>
                </div>
              </div>
            </List.Item>
          )}
        />
      </Card>
    </div>
  );
};

export default OptimizationSchemePage;
