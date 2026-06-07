import React from 'react';
import { Card, Typography, Table, Tag, Progress, Alert, Row, Col } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { mockQualityStatus, mockSimulationTasks } from '../../mock/simulation';

const { Title, Paragraph } = Typography;

interface QualityData {
  key: string;
  taskName: string;
  errorPercentage: number;
  isPaused: boolean;
  consecutiveErrorCount: number;
  maxConsecutiveErrors: number;
  lastCheck: string;
}

const QualityControlPage: React.FC = () => {
  const qualityData: QualityData[] = mockSimulationTasks
    .filter(t => t.status === 'flow_calculating' || t.status === 'transport_calculating')
    .map(task => ({
      key: task.id,
      taskName: task.name,
      errorPercentage: Math.random() * 0.02,
      isPaused: task.id === 'sim-006',
      consecutiveErrorCount: task.id === 'sim-006' ? 5 : Math.floor(Math.random() * 3),
      maxConsecutiveErrors: 5,
      lastCheck: '2024-06-13 14:30:00',
    }));

  const columns: ColumnsType<QualityData> = [
    {
      title: '任务名称',
      dataIndex: 'taskName',
      key: 'taskName',
    },
    {
      title: '质量平衡误差',
      dataIndex: 'errorPercentage',
      key: 'errorPercentage',
      render: (val: number) => (
        <div>
          <Progress
            percent={Math.min(val * 10000, 100)}
            size="small"
            strokeColor={val > 0.01 ? '#ff4d4f' : '#52c41a'}
            format={() => `${(val * 100).toFixed(4)}%`}
          />
        </div>
      ),
    },
    {
      title: '连续误差次数',
      dataIndex: 'consecutiveErrorCount',
      key: 'consecutiveErrorCount',
      render: (val: number, record) => (
        <span className={val >= record.maxConsecutiveErrors ? 'text-red-500' : ''}>
          {val} / {record.maxConsecutiveErrors}
        </span>
      ),
    },
    {
      title: '状态',
      dataIndex: 'isPaused',
      key: 'isPaused',
      render: (val: boolean) => (
        <Tag color={val ? 'red' : 'green'}>
          {val ? '已暂停' : '运行中'}
        </Tag>
      ),
    },
    {
      title: '最后检查',
      dataIndex: 'lastCheck',
      key: 'lastCheck',
    },
  ];

  return (
    <div className="p-6">
      <Title level={3}>质量监控</Title>
      <Paragraph className="mb-6">
        实时监控模拟过程中的质量平衡误差，确保模拟结果的准确性。
      </Paragraph>
      {mockQualityStatus.isPaused && (
        <Alert
          message="模拟任务已暂停"
          description={mockQualityStatus.pauseReason}
          type="warning"
          showIcon
          className="mb-6"
        />
      )}
      <Row gutter={[16, 16]} className="mb-6">
        <Col xs={24} sm={12} lg={8}>
          <Card>
            <p className="text-gray-500 mb-2">当前运行任务</p>
            <p className="text-2xl font-bold">{qualityData.length}</p>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={8}>
          <Card>
            <p className="text-gray-500 mb-2">已暂停任务</p>
            <p className="text-2xl font-bold text-red-500">
              {qualityData.filter(d => d.isPaused).length}
            </p>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={8}>
          <Card>
            <p className="text-gray-500 mb-2">误差阈值</p>
            <p className="text-2xl font-bold">1%</p>
          </Card>
        </Col>
      </Row>
      <Card title="模拟任务质量监控">
        <Table columns={columns} dataSource={qualityData} />
      </Card>
    </div>
  );
};

export default QualityControlPage;
