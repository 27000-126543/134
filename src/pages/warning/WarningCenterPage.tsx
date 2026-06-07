import React from 'react';
import { Card, Table, Typography, Tag, Row, Col, Statistic } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { mockWarnings, mockWarningStats, mockWarningStatusLabels, mockLevelLabels } from '../../mock/warning';
import type { Warning } from '../../types';

const { Title } = Typography;

const WarningCenterPage: React.FC = () => {
  const getLevelColor = (level: string) => {
    const colorMap: Record<string, string> = {
      attention: 'blue',
      warning: 'orange',
      critical: 'red',
    };
    return colorMap[level] || 'default';
  };

  const getStatusColor = (status: string) => {
    const colorMap: Record<string, string> = {
      pending: 'processing',
      reviewed: 'success',
      ignored: 'default',
    };
    return colorMap[status] || 'default';
  };

  const columns: ColumnsType<Warning> = [
    {
      title: '预警标题',
      dataIndex: 'title',
      key: 'title',
    },
    {
      title: '污染物',
      dataIndex: 'contaminantName',
      key: 'contaminantName',
    },
    {
      title: '级别',
      dataIndex: 'level',
      key: 'level',
      render: (level: string) => (
        <Tag color={getLevelColor(level)}>
          {mockLevelLabels[level as keyof typeof mockLevelLabels]}
        </Tag>
      ),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={getStatusColor(status)}>
          {mockWarningStatusLabels[status as keyof typeof mockWarningStatusLabels]}
        </Tag>
      ),
    },
    {
      title: '触发时间',
      dataIndex: 'triggeredAt',
      key: 'triggeredAt',
    },
  ];

  return (
    <div className="p-6">
      <Title level={3} className="!mb-6">预警中心</Title>
      <Row gutter={[16, 16]} className="mb-6">
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic title="预警总数" value={mockWarningStats.total} />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic title="待复核" value={mockWarningStats.pending} valueStyle={{ color: '#faad14' }} />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic title="已复核" value={mockWarningStats.reviewed} valueStyle={{ color: '#52c41a' }} />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic title="已忽略" value={mockWarningStats.ignored} valueStyle={{ color: '#8c8c8c' }} />
          </Card>
        </Col>
      </Row>
      <Card>
        <Table columns={columns} dataSource={mockWarnings} />
      </Card>
    </div>
  );
};

export default WarningCenterPage;
