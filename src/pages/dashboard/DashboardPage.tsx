import React from 'react';
import { Card, Row, Col, Statistic, Typography } from 'antd';
import {
  ExperimentOutlined,
  WarningOutlined,
  CheckCircleOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { mockSimulationTasks } from '../../mock/simulation';
import { mockWarningStats } from '../../mock/warning';
import { mockApprovalStats } from '../../mock/approval';
import { mockUsers } from '../../mock/user';

const { Title } = Typography;

const DashboardPage: React.FC = () => {
  const simulationStats = {
    total: mockSimulationTasks.length,
    running: mockSimulationTasks.filter(t => t.status !== 'completed' && t.status !== 'error').length,
    completed: mockSimulationTasks.filter(t => t.status === 'completed').length,
  };

  return (
    <div className="p-6">
      <Title level={3} className="!mb-6">仪表盘</Title>
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
            title="模拟任务总数"
            value={simulationStats.total}
            prefix={<ExperimentOutlined />}
          />
        </Card>
      </Col>
      <Col xs={24} sm={12} lg={6}>
        <Card>
          <Statistic
            title="进行中任务"
            value={simulationStats.running}
            valueStyle={{ color: '#1890ff' }}
            prefix={<ExperimentOutlined />}
          />
        </Card>
      </Col>
      <Col xs={24} sm={12} lg={6}>
        <Card>
          <Statistic
            title="预警信息"
            value={mockWarningStats.total}
            valueStyle={{ color: '#faad14' }}
            prefix={<WarningOutlined />}
          />
        </Card>
      </Col>
      <Col xs={24} sm={12} lg={6}>
        <Card>
          <Statistic
            title="待审批"
            value={mockApprovalStats.pending}
            valueStyle={{ color: '#52c41a' }}
            prefix={<CheckCircleOutlined />}
          />
        </Card>
      </Col>
      </Row>
      <Row gutter={[16, 16]} className="mt-4">
        <Col xs={24} lg={12}>
          <Card title="最近模拟任务" className="h-full">
            {mockSimulationTasks.slice(0, 5).map(task => (
              <div key={task.id} className="py-2 border-b last:border-b-0">
                <div className="font-medium">{task.name}</div>
                <div className="text-sm text-gray-500">
                  {task.status} · {task.createdAt}
                </div>
              </div>
            ))}
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="系统用户">
            {mockUsers.slice(0, 5).map(user => (
              <div key={user.id} className="py-2 border-b last:border-b-0 flex items-center gap-3">
                <UserOutlined className="text-xl" />
                <div>
                  <div className="font-medium">{user.fullName}</div>
                  <div className="text-sm text-gray-500">{user.role}</div>
                </div>
              </div>
            ))}
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default DashboardPage;
