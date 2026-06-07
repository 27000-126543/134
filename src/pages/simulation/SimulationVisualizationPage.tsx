import React from 'react';
import { Card, Typography, Row, Col, Descriptions, Progress, Tag } from 'antd';
import { useParams } from 'react-router-dom';
import { mockSimulationTasks, mockSimulationStatusLabels } from '../../mock/simulation';

const { Title } = Typography;

const SimulationVisualizationPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const task = mockSimulationTasks.find(t => t.id === id);

  if (!task) {
    return <div className="p-6">任务不存在</div>;
  }

  const getStatusColor = (status: string) => {
    const colorMap: Record<string, string> = {
      pending: 'default',
      preprocessing: 'processing',
      meshing: 'processing',
      flow_calculating: 'processing',
      transport_calculating: 'processing',
      warning_review: 'warning',
      engineer_verifying: 'warning',
      completed: 'success',
      error: 'error',
    };
    return colorMap[status] || 'default';
  };

  return (
    <div className="p-6">
      <Title level={3} className="!mb-6">模拟可视化 - {task.name}</Title>
      <Row gutter={[16, 16]}>
        <Col xs={24} lg={8}>
          <Card title="任务信息">
            <Descriptions column={1} size="small">
              <Descriptions.Item label="任务ID">{task.id}</Descriptions.Item>
              <Descriptions.Item label="场地ID">{task.siteParamsId}</Descriptions.Item>
              <Descriptions.Item label="状态">
                <Tag color={getStatusColor(task.status)}>
                  {mockSimulationStatusLabels[task.status as keyof typeof mockSimulationStatusLabels]}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="创建时间">{task.createdAt}</Descriptions.Item>
              <Descriptions.Item label="进度">
                <Progress percent={task.progress.percentComplete} size="small" />
              </Descriptions.Item>
            </Descriptions>
          </Card>
        </Col>
        <Col xs={24} lg={16}>
          <Card title="三维可视化" className="h-full">
            <div className="h-96 flex items-center justify-center bg-gray-100 rounded-lg">
              <div className="text-center text-gray-500">
                <p className="text-lg">3D 可视化区域</p>
                <p className="text-sm">将展示地下水污染羽流的三维分布</p>
              </div>
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default SimulationVisualizationPage;
