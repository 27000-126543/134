import React from 'react';
import { Card, Table, Typography, Tag, Button, Space, Row, Col, Statistic, Modal } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { mockApprovals, mockApprovalStats, mockApprovalStatusLabels, mockStepStatusLabels } from '../../mock/approval';
import type { ApprovalRecord } from '../../types';

const { Title } = Typography;

const ApprovalCenterPage: React.FC = () => {
  const [modalVisible, setModalVisible] = React.useState(false);
  const [selectedApproval, setSelectedApproval] = React.useState<ApprovalRecord | null>(null);

  const getStatusColor = (status: string) => {
    const colorMap: Record<string, string> = {
      pending: 'processing',
      engineer_approved: 'warning',
      approved: 'success',
      rejected: 'error',
    };
    return colorMap[status] || 'default';
  };

  const handleViewDetail = (record: ApprovalRecord) => {
    setSelectedApproval(record);
    setModalVisible(true);
  };

  const columns: ColumnsType<ApprovalRecord> = [
    {
      title: '任务ID',
      dataIndex: 'taskId',
      key: 'taskId',
    },
    {
      title: '工程师审核',
      dataIndex: ['engineerVerification', 'status'],
      key: 'engineerStatus',
      render: (status: string) => (
        <Tag color={status === 'approved' ? 'green' : status === 'rejected' ? 'red' : 'processing'}>
          {mockStepStatusLabels[status as keyof typeof mockStepStatusLabels]}
        </Tag>
      ),
    },
    {
      title: '监理审批',
      dataIndex: ['supervisorApproval', 'status'],
      key: 'supervisorStatus',
      render: (status: string) => (
        <Tag color={status === 'approved' ? 'green' : status === 'rejected' ? 'red' : 'processing'}>
          {mockStepStatusLabels[status as keyof typeof mockStepStatusLabels]}
        </Tag>
      ),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={getStatusColor(status)}>
          {mockApprovalStatusLabels[status as keyof typeof mockApprovalStatusLabels]}
        </Tag>
      ),
    },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Space>
          <Button size="small" onClick={() => handleViewDetail(record)}>
            查看详情
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <div className="p-6">
      <Title level={3} className="!mb-6">审批中心</Title>
      <Row gutter={[16, 16]} className="mb-6">
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic title="审批总数" value={mockApprovalStats.total} />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic title="待审批" value={mockApprovalStats.pending} valueStyle={{ color: '#faad14' }} />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic title="工程师审核通过" value={mockApprovalStats.engineerApproved} valueStyle={{ color: '#1890ff' }} />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic title="已通过" value={mockApprovalStats.approved} valueStyle={{ color: '#52c41a' }} />
          </Card>
        </Col>
      </Row>
      <Card>
        <Table columns={columns} dataSource={mockApprovals} />
      </Card>
      <Modal
        title="审批详情"
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={[
          <Button key="close" onClick={() => setModalVisible(false)}>
            关闭
          </Button>,
        ]}
      >
        {selectedApproval && (
          <div className="space-y-4">
            <div>
              <p className="font-medium">任务ID</p>
              <p>{selectedApproval.taskId}</p>
            </div>
            <div>
              <p className="font-medium">工程师审核</p>
              <p>审核人: {selectedApproval.engineerVerification.userName}</p>
              <p>意见: {selectedApproval.engineerVerification.comments}</p>
              <p className="text-sm text-gray-500">
                {mockStepStatusLabels[selectedApproval.engineerVerification.status]} · {selectedApproval.engineerVerification.timestamp}
              </p>
            </div>
            <div>
              <p className="font-medium">监理审批</p>
              <p>审批人: {selectedApproval.supervisorApproval.userName}</p>
              <p>意见: {selectedApproval.supervisorApproval.comments}</p>
              <p className="text-sm text-gray-500">
                {mockStepStatusLabels[selectedApproval.supervisorApproval.status]} · {selectedApproval.supervisorApproval.timestamp}
              </p>
            </div>
            <div>
              <p className="font-medium">是否已通知执行</p>
              <p>{selectedApproval.notifiedToExecution ? '已通知' : '未通知'}</p>
              {selectedApproval.executionNotifiedAt && (
                <p className="text-sm text-gray-500">通知时间: {selectedApproval.executionNotifiedAt}</p>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ApprovalCenterPage;
