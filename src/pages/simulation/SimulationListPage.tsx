import React from 'react';
import { Card, Table, Typography, Tag, Button, Space } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { mockSimulationTasks, mockSimulationStatusLabels } from '../../mock/simulation';
import { useNavigate } from 'react-router-dom';
import type { SimulationTask } from '../../types';

const { Title } = Typography;

const SimulationListPage: React.FC = () => {
  const navigate = useNavigate();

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

  const columns: ColumnsType<SimulationTask> = [
    {
      title: '任务名称',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '场地',
      dataIndex: ['site', 'name'],
      key: 'site',
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={getStatusColor(status)}>
          {mockSimulationStatusLabels[status as keyof typeof mockSimulationStatusLabels]}
        </Tag>
      ),
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
    },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Space>
          <Button
          size="small"
          onClick={() => navigate(`/simulation/${record.id}/visualization`)}
        >
          查看
        </Button>
        {record.status === 'pending' && (
          <Button
            size="small"
            type="primary"
            onClick={() => navigate(`/simulation/${record.id}/config`)}
          >
            配置
          </Button>
        )}
        </Space>
      ),
    },
  ];

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <Title level={3} className="!mb-0">模拟任务列表</Title>
        <Button type="primary" onClick={() => navigate('/simulation/create')}>
          创建任务
        </Button>
      </div>
      <Card>
        <Table columns={columns} dataSource={mockSimulationTasks} />
      </Card>
    </div>
  );
};

export default SimulationListPage;
