import React, { useState, useEffect } from 'react';
import {
  Card,
  Table,
  Typography,
  Tag,
  Button,
  Space,
  Row,
  Col,
  Statistic,
  Input,
  Select,
  DatePicker,
  Modal,
  Form,
  Empty,
  Spin,
  Alert,
  Tooltip,
  Radio,
  message,
  Timeline,
  Divider,
  Tabs,
  Badge,
  Steps,
} from 'antd';
import type { ColumnsType, TablePaginationConfig } from 'antd/es/table';
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  ClockCircleOutlined,
  SearchOutlined,
  ReloadOutlined,
  EyeOutlined,
  UserOutlined,
  HistoryOutlined,
  SendOutlined,
  FileTextOutlined,
  TeamOutlined,
} from '@ant-design/icons';
import { approvalService } from '../../services/approval.service';
import { handleApiError } from '../../services/api';
import { useAuthStore } from '../../store/authStore';
import dayjs from 'dayjs';
import type {
  ApprovalRecord,
  ApprovalStatus,
  ApprovalStepStatus,
  ApprovalStats,
  ApprovalFilter,
  ApiResponse,
  PaginatedResponse,
} from '../../types';

const { Title, Text, Paragraph } = Typography;
const { Option } = Select;
const { RangePicker } = DatePicker;
const { Search } = Input;
const { TextArea } = Input;
const { TabPane } = Tabs;
const { Step } = Steps;

const statusLabels: Record<ApprovalStatus, string> = {
  pending: '待工程师审核',
  engineer_approved: '待监理审批',
  rejected: '已拒绝',
  approved: '已通过',
};

const statusColors: Record<ApprovalStatus, string> = {
  pending: 'processing',
  engineer_approved: 'warning',
  rejected: 'error',
  approved: 'success',
};

const stepStatusLabels: Record<ApprovalStepStatus, string> = {
  pending: '待处理',
  approved: '通过',
  rejected: '拒绝',
};

const stepStatusColors: Record<ApprovalStepStatus, string> = {
  pending: 'default',
  approved: 'green',
  rejected: 'red',
};

const ApprovalCenterPage: React.FC = () => {
  const { user } = useAuthStore();

  const [loading, setLoading] = useState(false);
  const [approvals, setApprovals] = useState<ApprovalRecord[]>([]);
  const [stats, setStats] = useState<ApprovalStats | null>(null);
  const [pagination, setPagination] = useState<TablePaginationConfig>({
    current: 1,
    pageSize: 10,
    total: 0,
    showSizeChanger: true,
    showQuickJumper: true,
    showTotal: (total) => `共 ${total} 条记录`,
  });

  const [activeTab, setActiveTab] = useState<'all' | 'pending' | 'my'>('all');
  const [statusFilter, setStatusFilter] = useState<ApprovalStatus | undefined>();
  const [dateRange, setDateRange] = useState<
    [dayjs.Dayjs | null, dayjs.Dayjs | null] | null
  >(null);
  const [searchText, setSearchText] = useState('');

  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [actionModalVisible, setActionModalVisible] = useState(false);
  const [selectedApproval, setSelectedApproval] = useState<ApprovalRecord | null>(null);
  const [actionType, setActionType] = useState<'engineer' | 'supervisor' | 'notify'>('engineer');
  const [actionForm] = Form.useForm();
  const [submitting, setSubmitting] = useState(false);
  const [historyModalVisible, setHistoryModalVisible] = useState(false);

  const handleSearch = (value: string) => {
    setSearchText(value);
  };

  const canEngineerAction = (approval: ApprovalRecord) => {
    return (
      (approval.status === 'pending' || approval.status === 'rejected') &&
      (user?.role === 'expert' || user?.role === 'scientist')
    );
  };

  const canSupervisorAction = (approval: ApprovalRecord) => {
    return approval.status === 'engineer_approved' && user?.role === 'supervisor';
  };

  const canNotifyExecution = (approval: ApprovalRecord) => {
    return approval.status === 'approved' && !approval.notifiedToExecution && user?.role === 'supervisor';
  };

  const loadApprovals = async (page: number = 1, pageSize: number = 10) => {
    setLoading(true);
    try {
      let filter: ApprovalFilter = {
        status: statusFilter,
        startDate: dateRange?.[0]?.format('YYYY-MM-DD'),
        endDate: dateRange?.[1]?.format('YYYY-MM-DD'),
      };

      if (activeTab === 'pending') {
        filter.status = undefined;
      }

      if (activeTab === 'my') {
        if (user?.role === 'expert' || user?.role === 'scientist') {
          filter.engineerId = user.id;
        } else if (user?.role === 'supervisor') {
          filter.supervisorId = user.id;
        }
      }

      const [listResponse, statsResponse] = await Promise.all([
        approvalService.getList(page, pageSize, filter),
        approvalService.getStats(filter),
      ]);

      if (listResponse.code === 200) {
        let filtered = listResponse.data.items;
        if (searchText) {
          filtered = filtered.filter(
            (a) =>
              a.taskId.includes(searchText) ||
              a.id.includes(searchText)
          );
        }
        setApprovals(filtered);
        setPagination((prev) => ({
          ...prev,
          current: page,
          pageSize,
          total: listResponse.data.total,
        }));
      }

      if (statsResponse.code === 200) {
        setStats(statsResponse.data);
      }
    } catch (error) {
      const { message: errMsg } = handleApiError(error);
      message.error('加载审批列表失败：' + errMsg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadApprovals(pagination.current, pagination.pageSize);
  }, [statusFilter, dateRange, searchText, activeTab]);

  const handleTableChange = (newPagination: TablePaginationConfig) => {
    loadApprovals(newPagination.current || 1, newPagination.pageSize || 10);
  };

  const handleViewDetail = (approval: ApprovalRecord) => {
    setSelectedApproval(approval);
    setDetailModalVisible(true);
  };

  const handleViewHistory = (approval: ApprovalRecord) => {
    setSelectedApproval(approval);
    setHistoryModalVisible(true);
  };

  const handleOpenAction = (approval: ApprovalRecord, type: 'engineer' | 'supervisor' | 'notify') => {
    setSelectedApproval(approval);
    setActionType(type);
    actionForm.resetFields();
    setActionModalVisible(true);
  };

  const handleAction = async (values: { status: ApprovalStepStatus; comments: string }) => {
    if (!selectedApproval) return;

    setSubmitting(true);
    try {
      let response;

      if (actionType === 'engineer') {
        response = await approvalService.engineerVerify(selectedApproval.id, {
          status: values.status,
          comments: values.comments,
        });
      } else if (actionType === 'supervisor') {
        response = await approvalService.supervisorApprove(selectedApproval.id, {
          status: values.status,
          comments: values.comments,
        });
      } else if (actionType === 'notify') {
        response = await approvalService.notifyExecution(selectedApproval.id);
      }

      if (response?.code === 200) {
        message.success(
          actionType === 'engineer'
            ? values.status === 'approved'
              ? '工程师审核通过'
              : '已拒绝'
            : actionType === 'supervisor'
            ? values.status === 'approved'
              ? '监理审批通过'
              : '已拒绝'
            : '已通知执行团队'
        );
        setActionModalVisible(false);
        loadApprovals(pagination.current, pagination.pageSize);
      }
    } catch (error) {
      const { message: errMsg } = handleApiError(error);
      message.error('操作失败：' + errMsg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetFilters = () => {
    setStatusFilter(undefined);
    setDateRange(null);
    setSearchText('');
  };

  const getApprovalSteps = (approval: ApprovalRecord) => {
    return [
      {
        title: '工程师审核',
        status: approval.engineerVerification.status === 'approved' ? 'finish' : 
                approval.engineerVerification.status === 'rejected' ? 'error' :
                approval.status === 'pending' ? 'process' : 'wait',
        description: approval.engineerVerification.comments || '待处理',
        user: approval.engineerVerification.userName,
        time: approval.engineerVerification.timestamp,
      },
      {
        title: '监理审批',
        status: approval.supervisorApproval.status === 'approved' ? 'finish' : 
                approval.supervisorApproval.status === 'rejected' ? 'error' :
                approval.status === 'engineer_approved' ? 'process' : 'wait',
        description: approval.supervisorApproval.comments || '待处理',
        user: approval.supervisorApproval.userName,
        time: approval.supervisorApproval.timestamp,
      },
      {
        title: '执行通知',
        status: approval.notifiedToExecution ? 'finish' : 'wait',
        description: approval.notifiedToExecution ? '已通知执行团队' : '等待审批通过',
        time: approval.executionNotifiedAt,
      },
    ];
  };

  const columns: ColumnsType<ApprovalRecord> = [
    {
      title: '审批ID',
      dataIndex: 'id',
      key: 'id',
      width: 120,
      ellipsis: true,
      render: (text: string) => (
        <Tooltip title={text}>
          <span className="font-mono text-xs">{text.slice(-8)}</span>
        </Tooltip>
      ),
    },
    {
      title: '关联任务',
      dataIndex: 'taskId',
      key: 'taskId',
      width: 120,
      ellipsis: true,
      render: (text: string) => (
        <Tooltip title={text}>
          <Tag color="blue" className="cursor-pointer hover:bg-blue-50">
            <FileTextOutlined className="mr-1" />
            {text.slice(-6)}
          </Tag>
        </Tooltip>
      ),
    },
    {
      title: '审批状态',
      dataIndex: 'status',
      key: 'status',
      width: 130,
      render: (status: ApprovalStatus) => {
        const pendingCount =
          status === 'pending'
            ? 1
            : status === 'engineer_approved'
            ? 1
            : 0;
        return (
          <Badge count={pendingCount} offset={[5, 0]}>
            <Tag color={statusColors[status]}>{statusLabels[status]}</Tag>
          </Badge>
        );
      },
    },
    {
      title: '工程师审核',
      key: 'engineer',
      width: 180,
      render: (_, record) => (
        <div>
          <Tag
            color={stepStatusColors[record.engineerVerification.status]}
            className="mb-1"
          >
            {stepStatusLabels[record.engineerVerification.status]}
          </Tag>
          {record.engineerVerification.userName && (
            <div className="text-xs text-gray-500">
              <UserOutlined className="mr-1" />
              {record.engineerVerification.userName}
            </div>
          )}
          {record.engineerVerification.timestamp && (
            <div className="text-xs text-gray-400">
              {new Date(record.engineerVerification.timestamp).toLocaleDateString(
                'zh-CN'
              )}
            </div>
          )}
        </div>
      ),
    },
    {
      title: '监理审批',
      key: 'supervisor',
      width: 180,
      render: (_, record) => (
        <div>
          <Tag
            color={stepStatusColors[record.supervisorApproval.status]}
            className="mb-1"
          >
            {stepStatusLabels[record.supervisorApproval.status]}
          </Tag>
          {record.supervisorApproval.userName && (
            <div className="text-xs text-gray-500">
              <UserOutlined className="mr-1" />
              {record.supervisorApproval.userName}
            </div>
          )}
          {record.supervisorApproval.timestamp && (
            <div className="text-xs text-gray-400">
              {new Date(record.supervisorApproval.timestamp).toLocaleDateString(
                'zh-CN'
              )}
            </div>
          )}
        </div>
      ),
    },
    {
      title: '执行通知',
      key: 'execution',
      width: 120,
      render: (_, record) => (
        <div>
          {record.notifiedToExecution ? (
            <div>
              <Tag color="green">已通知</Tag>
              {record.executionNotifiedAt && (
                <div className="text-xs text-gray-400">
                  {new Date(record.executionNotifiedAt).toLocaleDateString('zh-CN')}
                </div>
              )}
            </div>
          ) : (
            <Tag color="default">待通知</Tag>
          )}
        </div>
      ),
    },
    {
      title: '操作',
      key: 'action',
      width: 260,
      fixed: 'right',
      render: (_, record) => (
        <Space size="small" wrap>
          <Tooltip title="查看详情">
            <Button
              type="link"
              size="small"
              icon={<EyeOutlined />}
              onClick={() => handleViewDetail(record)}
            >
              详情
            </Button>
          </Tooltip>
          <Tooltip title="审批历史">
            <Button
              type="link"
              size="small"
              icon={<HistoryOutlined />}
              onClick={() => handleViewHistory(record)}
            >
              历史
            </Button>
          </Tooltip>
          {canEngineerAction(record) && (
            <Tooltip title="工程师审核">
              <Button
                type="primary"
                size="small"
                icon={<CheckCircleOutlined />}
                onClick={() => handleOpenAction(record, 'engineer')}
              >
                审核
              </Button>
            </Tooltip>
          )}
          {canSupervisorAction(record) && (
            <Tooltip title="监理审批">
              <Button
                type="primary"
                size="small"
                icon={<CheckCircleOutlined />}
                onClick={() => handleOpenAction(record, 'supervisor')}
              >
                审批
              </Button>
            </Tooltip>
          )}
          {canNotifyExecution(record) && (
            <Tooltip title="通知执行">
              <Button
                type="primary"
                size="small"
                icon={<SendOutlined />}
                onClick={() => handleOpenAction(record, 'notify')}
              >
                通知
              </Button>
            </Tooltip>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div className="p-6 min-h-screen bg-gradient-to-br from-dark-50 to-dark-100">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex justify-between items-center">
          <Title level={3} className="!mb-0 !text-dark-800">
            <Space>
              <TeamOutlined className="text-primary-500" />
              审批中心
            </Space>
          </Title>
        </div>

        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12} lg={4}>
            <Card className="glass-card !border-gray-200 hover:shadow-lg transition-shadow">
              <Statistic
                title={
                  <Space>
                    <FileTextOutlined className="text-gray-500" />
                    审批总数
                  </Space>
                }
                value={stats?.total || 0}
                valueStyle={{ color: '#1e3a5f' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={5}>
            <Card className="glass-card !border-yellow-200 hover:shadow-lg transition-shadow">
              <Statistic
                title={
                  <Space>
                    <ClockCircleOutlined className="text-yellow-500" />
                    待工程师审核
                  </Space>
                }
                value={stats?.pending || 0}
                valueStyle={{ color: '#faad14' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={5}>
            <Card className="glass-card !border-blue-200 hover:shadow-lg transition-shadow">
              <Statistic
                title={
                  <Space>
                    <ClockCircleOutlined className="text-blue-500" />
                    待监理审批
                  </Space>
                }
                value={stats?.engineerApproved || 0}
                valueStyle={{ color: '#1890ff' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={5}>
            <Card className="glass-card !border-green-200 hover:shadow-lg transition-shadow">
              <Statistic
                title={
                  <Space>
                    <CheckCircleOutlined className="text-green-500" />
                    已通过
                  </Space>
                }
                value={stats?.approved || 0}
                valueStyle={{ color: '#52c41a' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={24} lg={5}>
            <Card className="glass-card !border-red-200 hover:shadow-lg transition-shadow">
              <Statistic
                title={
                  <Space>
                    <CloseCircleOutlined className="text-red-500" />
                    已拒绝
                  </Space>
                }
                value={stats?.rejected || 0}
                valueStyle={{ color: '#ff4d4f' }}
              />
            </Card>
          </Col>
        </Row>

        {stats && stats.pending > 0 && (user?.role === 'expert' || user?.role === 'scientist') && (
          <Alert
            message={`当前有 ${stats.pending} 条审批待工程师审核，请及时处理`}
            type="warning"
            showIcon
            icon={<ClockCircleOutlined />}
            action={
              <Button
                size="small"
                type="primary"
                onClick={() => setActiveTab('pending')}
              >
                立即处理
              </Button>
            }
            closable
          />
        )}

        {stats && stats.engineerApproved > 0 && user?.role === 'supervisor' && (
          <Alert
            message={`当前有 ${stats.engineerApproved} 条审批待监理审批，请及时处理`}
            type="warning"
            showIcon
            icon={<ClockCircleOutlined />}
            action={
              <Button
                size="small"
                type="primary"
                onClick={() => setStatusFilter('engineer_approved')}
              >
                立即处理
              </Button>
            }
            closable
          />
        )}

        <Card className="glass-card">
          <Tabs
            activeKey={activeTab}
            onChange={(key) => setActiveTab(key as any)}
            className="mb-4"
            items={[
              { key: 'all', label: '全部审批' },
              { key: 'pending', label: '待我处理' },
              { key: 'my', label: '我的审批' },
            ]}
          />

          <Row gutter={[16, 16]} className="mb-4">
            <Col xs={24} sm={12} md={6}>
              <Search
                placeholder="搜索任务ID/审批ID..."
                allowClear
                enterButton={<SearchOutlined />}
                size="large"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                onSearch={handleSearch}
                loading={loading}
              />
            </Col>
            <Col xs={24} sm={12} md={6}>
              <Select
                placeholder="筛选状态"
                allowClear
                size="large"
                className="w-full"
                value={statusFilter}
                onChange={setStatusFilter}
              >
                {(Object.keys(statusLabels) as ApprovalStatus[]).map((status) => (
                  <Option key={status} value={status}>
                    {statusLabels[status]}
                  </Option>
                ))}
              </Select>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <RangePicker
                size="large"
                className="w-full"
                placeholder={['开始日期', '结束日期']}
                value={dateRange}
                onChange={setDateRange}
              />
            </Col>
            <Col xs={24} sm={12} md={6}>
              <Space>
                <Button
                  icon={<ReloadOutlined />}
                  size="large"
                  onClick={() => loadApprovals(pagination.current, pagination.pageSize)}
                  loading={loading}
                >
                  刷新
                </Button>
                <Button size="large" onClick={handleResetFilters}>
                  重置
                </Button>
              </Space>
            </Col>
          </Row>

          <Table
            columns={columns}
            dataSource={approvals}
            rowKey="id"
            loading={loading}
            pagination={pagination}
            onChange={handleTableChange}
            scroll={{ x: 1200 }}
            locale={{
              emptyText: (
                <Empty
                  description="暂无审批数据"
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                />
              ),
            }}
            className="approval-table"
          />
        </Card>
      </div>

      <Modal
        title={
          <Space>
            <EyeOutlined className="text-primary-500" />
            审批详情
          </Space>
        }
        open={detailModalVisible}
        onCancel={() => setDetailModalVisible(false)}
        width={700}
        footer={[
          <Button key="close" onClick={() => setDetailModalVisible(false)}>
            关闭
          </Button>,
          selectedApproval && canEngineerAction(selectedApproval) && (
            <Button
              key="engineer"
              type="primary"
              icon={<CheckCircleOutlined />}
              onClick={() => {
                setDetailModalVisible(false);
                handleOpenAction(selectedApproval, 'engineer');
              }}
            >
              工程师审核
            </Button>
          ),
          selectedApproval && canSupervisorAction(selectedApproval) && (
            <Button
              key="supervisor"
              type="primary"
              icon={<CheckCircleOutlined />}
              onClick={() => {
                setDetailModalVisible(false);
                handleOpenAction(selectedApproval, 'supervisor');
              }}
            >
              监理审批
            </Button>
          ),
          selectedApproval && canNotifyExecution(selectedApproval) && (
            <Button
              key="notify"
              type="primary"
              icon={<SendOutlined />}
              onClick={() => {
                setDetailModalVisible(false);
                handleOpenAction(selectedApproval, 'notify');
              }}
            >
              通知执行
            </Button>
          ),
        ]}
      >
        {selectedApproval && (
          <div className="space-y-6">
            <div className="p-4 bg-primary-50 rounded-lg">
              <Row gutter={[16, 16]}>
                <Col xs={12}>
                  <Text type="secondary" className="block text-xs mb-1">
                    审批ID
                  </Text>
                  <Text strong className="font-mono">
                    {selectedApproval.id}
                  </Text>
                </Col>
                <Col xs={12}>
                  <Text type="secondary" className="block text-xs mb-1">
                    关联任务
                  </Text>
                  <Tag color="blue">{selectedApproval.taskId}</Tag>
                </Col>
                <Col xs={12}>
                  <Text type="secondary" className="block text-xs mb-1">
                    当前状态
                  </Text>
                  <Tag color={statusColors[selectedApproval.status]}>
                    {statusLabels[selectedApproval.status]}
                  </Tag>
                </Col>
                <Col xs={12}>
                  <Text type="secondary" className="block text-xs mb-1">
                    执行通知
                  </Text>
                  <Tag color={selectedApproval.notifiedToExecution ? 'green' : 'default'}>
                    {selectedApproval.notifiedToExecution ? '已通知' : '待通知'}
                  </Tag>
                </Col>
              </Row>
            </div>

            <Divider />

            <div>
              <Text type="secondary" className="block mb-3">
                <StepsOutlined className="mr-1" /> 审批流程
              </Text>
              <Steps
                direction="vertical"
                size="small"
                current={getApprovalSteps(selectedApproval).findIndex(
                  (s) => s.status === 'process'
                ) + 1}
              >
                {getApprovalSteps(selectedApproval).map((step, index) => (
                  <Step
                    key={index}
                    title={step.title}
                    status={step.status as any}
                    description={
                      <div>
                        <Paragraph className="!mb-1">{step.description}</Paragraph>
                        {step.user && (
                          <Text type="secondary" className="text-xs block">
                            <UserOutlined className="mr-1" />
                            {step.user}
                            {step.time && (
                              <span className="ml-2">
                                {new Date(step.time).toLocaleString('zh-CN')}
                              </span>
                            )}
                          </Text>
                        )}
                      </div>
                    }
                  />
                ))}
              </Steps>
            </div>

            <Divider />

            {selectedApproval.engineerVerification.comments && (
              <div>
                <Text type="secondary" className="block mb-2">
                  <UserOutlined className="mr-1" /> 工程师审核意见
                </Text>
                <Card size="small" className="bg-gray-50">
                  <div className="flex justify-between items-start mb-2">
                    <Text strong>{selectedApproval.engineerVerification.userName}</Text>
                    <Text type="secondary" className="text-xs">
                      {new Date(
                        selectedApproval.engineerVerification.timestamp
                      ).toLocaleString('zh-CN')}
                    </Text>
                  </div>
                  <Tag
                    color={
                      stepStatusColors[selectedApproval.engineerVerification.status]
                    }
                    className="mb-2"
                  >
                    {stepStatusLabels[selectedApproval.engineerVerification.status]}
                  </Tag>
                  <Paragraph className="!mb-0">
                    {selectedApproval.engineerVerification.comments}
                  </Paragraph>
                </Card>
              </div>
            )}

            {selectedApproval.supervisorApproval.comments && (
              <div>
                <Text type="secondary" className="block mb-2">
                  <UserOutlined className="mr-1" /> 监理审批意见
                </Text>
                <Card size="small" className="bg-gray-50">
                  <div className="flex justify-between items-start mb-2">
                    <Text strong>{selectedApproval.supervisorApproval.userName}</Text>
                    <Text type="secondary" className="text-xs">
                      {new Date(
                        selectedApproval.supervisorApproval.timestamp
                      ).toLocaleString('zh-CN')}
                    </Text>
                  </div>
                  <Tag
                    color={
                      stepStatusColors[selectedApproval.supervisorApproval.status]
                    }
                    className="mb-2"
                  >
                    {stepStatusLabels[selectedApproval.supervisorApproval.status]}
                  </Tag>
                  <Paragraph className="!mb-0">
                    {selectedApproval.supervisorApproval.comments}
                  </Paragraph>
                </Card>
              </div>
            )}
          </div>
        )}
      </Modal>

      <Modal
        title={
          <Space>
            {actionType === 'engineer' ? (
              <>
                <CheckCircleOutlined className="text-green-500" />
                工程师审核
              </>
            ) : actionType === 'supervisor' ? (
              <>
                <CheckCircleOutlined className="text-blue-500" />
                监理审批
              </>
            ) : (
              <>
                <SendOutlined className="text-primary-500" />
                通知执行团队
              </>
            )}
          </Space>
        }
        open={actionModalVisible}
        onCancel={() => setActionModalVisible(false)}
        footer={null}
        width={500}
      >
        {selectedApproval && (
          <Form
            form={actionForm}
            layout="vertical"
            onFinish={handleAction}
            initialValues={{ status: 'approved' }}
          >
            <Alert
              message={
                actionType === 'engineer'
                  ? `正在审核任务：${selectedApproval.taskId}`
                  : actionType === 'supervisor'
                  ? `正在审批任务：${selectedApproval.taskId}`
                  : `确认通知执行团队执行任务：${selectedApproval.taskId}`
              }
              type="info"
              showIcon
              className="mb-4"
            />

            {actionType !== 'notify' && (
              <>
                <Form.Item
                  name="status"
                  label="处理结果"
                  rules={[{ required: true, message: '请选择处理结果' }]}
                >
                  <Radio.Group size="large" className="w-full">
                    <Radio.Button value="approved" className="flex-1 text-center">
                      <Space>
                        <CheckCircleOutlined className="text-green-500" />
                        通过
                      </Space>
                    </Radio.Button>
                    <Radio.Button value="rejected" className="flex-1 text-center">
                      <Space>
                        <CloseCircleOutlined className="text-red-500" />
                        拒绝
                      </Space>
                    </Radio.Button>
                  </Radio.Group>
                </Form.Item>

                <Form.Item
                  name="comments"
                  label={actionType === 'engineer' ? '审核意见' : '审批意见'}
                  rules={[
                    { required: true, message: '请输入意见' },
                    { min: 5, message: '意见至少5个字符' },
                  ]}
                >
                  <TextArea
                    rows={4}
                    placeholder={`请输入${
                      actionType === 'engineer' ? '审核' : '审批'
                    }意见，说明处理原因和后续建议...`}
                    showCount
                    maxLength={500}
                  />
                </Form.Item>
              </>
            )}

            {actionType === 'notify' && (
              <Alert
                message="确认通知"
                description="确认后，系统将自动通知修复工程执行组开始治理工作。此操作不可撤销。"
                type="warning"
                showIcon
                className="mb-4"
              />
            )}

            <Form.Item className="mb-0">
              <Space className="w-full justify-end">
                <Button size="large" onClick={() => setActionModalVisible(false)}>
                  取消
                </Button>
                <Button
                  type="primary"
                  size="large"
                  htmlType="submit"
                  loading={submitting}
                >
                  确认提交
                </Button>
              </Space>
            </Form.Item>
          </Form>
        )}
      </Modal>

      <Modal
        title={
          <Space>
            <HistoryOutlined className="text-primary-500" />
            审批历史
          </Space>
        }
        open={historyModalVisible}
        onCancel={() => setHistoryModalVisible(false)}
        width={500}
        footer={[
          <Button key="close" onClick={() => setHistoryModalVisible(false)}>
            关闭
          </Button>,
        ]}
      >
        {selectedApproval && (
          <div className="space-y-4">
            <Timeline
              items={[
                {
                  color: 'blue',
                  children: (
                    <div>
                      <div className="font-medium">审批发起</div>
                      <div className="text-sm text-gray-500 mt-1">
                        任务 {selectedApproval.taskId} 进入审批流程
                      </div>
                    </div>
                  ),
                },
                selectedApproval.engineerVerification.timestamp && {
                  color:
                    selectedApproval.engineerVerification.status === 'approved'
                      ? 'green'
                      : 'red',
                  children: (
                    <div>
                      <div className="font-medium">
                        工程师{' '}
                        {selectedApproval.engineerVerification.status === 'approved'
                          ? '审核通过'
                          : '审核拒绝'}
                      </div>
                      <div className="text-sm text-gray-600 mt-1">
                        {selectedApproval.engineerVerification.comments}
                      </div>
                      <div className="text-xs text-gray-400 mt-1">
                        {selectedApproval.engineerVerification.userName} ·{' '}
                        {new Date(
                          selectedApproval.engineerVerification.timestamp
                        ).toLocaleString('zh-CN')}
                      </div>
                    </div>
                  ),
                },
                selectedApproval.supervisorApproval.timestamp && {
                  color:
                    selectedApproval.supervisorApproval.status === 'approved'
                      ? 'green'
                      : 'red',
                  children: (
                    <div>
                      <div className="font-medium">
                        监理{' '}
                        {selectedApproval.supervisorApproval.status === 'approved'
                          ? '审批通过'
                          : '审批拒绝'}
                      </div>
                      <div className="text-sm text-gray-600 mt-1">
                        {selectedApproval.supervisorApproval.comments}
                      </div>
                      <div className="text-xs text-gray-400 mt-1">
                        {selectedApproval.supervisorApproval.userName} ·{' '}
                        {new Date(
                          selectedApproval.supervisorApproval.timestamp
                        ).toLocaleString('zh-CN')}
                      </div>
                    </div>
                  ),
                },
                selectedApproval.executionNotifiedAt && {
                  color: 'green',
                  children: (
                    <div>
                      <div className="font-medium">已通知执行团队</div>
                      <div className="text-xs text-gray-400 mt-1">
                        {new Date(
                          selectedApproval.executionNotifiedAt
                        ).toLocaleString('zh-CN')}
                      </div>
                    </div>
                  ),
                },
              ].filter(Boolean)}
            />
          </div>
        )}
      </Modal>
    </div>
  );
};

function StepsOutlined(props: any) {
  return <HistoryOutlined {...props} />;
}

export default ApprovalCenterPage;
