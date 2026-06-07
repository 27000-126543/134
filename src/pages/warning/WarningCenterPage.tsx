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
  Popconfirm,
  Divider,
} from 'antd';
import type { ColumnsType, TablePaginationConfig } from 'antd/es/table';
import {
  WarningOutlined,
  ExclamationCircleOutlined,
  BellOutlined,
  SearchOutlined,
  ReloadOutlined,
  CheckCircleOutlined,
  StopOutlined,
  EyeOutlined,
  EnvironmentOutlined,
} from '@ant-design/icons';
import { warningService } from '../../services/warning.service';
import { handleApiError } from '../../services/api';
import { useAuthStore } from '../../store/authStore';
import dayjs from 'dayjs';
import type {
  Warning,
  WarningLevel,
  WarningStatus,
  WarningStats,
  WarningFilter,
  ApiResponse,
  PaginatedResponse,
} from '../../types';

const { Title, Text } = Typography;
const { Option } = Select;
const { RangePicker } = DatePicker;
const { Search } = Input;
const { TextArea } = Input;

const levelLabels: Record<WarningLevel, string> = {
  attention: '关注',
  warning: '预警',
  critical: '紧急',
};

const levelColors: Record<WarningLevel, string> = {
  attention: 'blue',
  warning: 'orange',
  critical: 'red',
};

const statusLabels: Record<WarningStatus, string> = {
  pending: '待复核',
  reviewed: '已复核',
  ignored: '已忽略',
};

const statusColors: Record<WarningStatus, string> = {
  pending: 'processing',
  reviewed: 'success',
  ignored: 'default',
};

const WarningCenterPage: React.FC = () => {
  const { user } = useAuthStore();

  const [loading, setLoading] = useState(false);
  const [warnings, setWarnings] = useState<Warning[]>([]);
  const [stats, setStats] = useState<WarningStats | null>(null);
  const [pagination, setPagination] = useState<TablePaginationConfig>({
    current: 1,
    pageSize: 10,
    total: 0,
    showSizeChanger: true,
    showQuickJumper: true,
    showTotal: (total) => `共 ${total} 条记录`,
  });

  const [levelFilter, setLevelFilter] = useState<WarningLevel | undefined>();
  const [statusFilter, setStatusFilter] = useState<WarningStatus | undefined>();
  const [contaminantFilter, setContaminantFilter] = useState<string | undefined>();
  const [dateRange, setDateRange] = useState<
    [dayjs.Dayjs | null, dayjs.Dayjs | null] | null
  >(null);
  const [searchText, setSearchText] = useState('');

  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [reviewModalVisible, setReviewModalVisible] = useState(false);
  const [selectedWarning, setSelectedWarning] = useState<Warning | null>(null);
  const [reviewForm] = Form.useForm();
  const [submitting, setSubmitting] = useState(false);

  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);

  const handleSearch = (value: string) => {
    setSearchText(value);
  };

  const canReview = (warning: Warning) => {
    return (
      warning.status === 'pending' &&
      (user?.role === 'expert' || user?.role === 'scientist' || user?.role === 'admin')
    );
  };

  const loadWarnings = async (page: number = 1, pageSize: number = 10) => {
    setLoading(true);
    try {
      const filter: WarningFilter = {
        level: levelFilter,
        status: statusFilter,
        contaminantId: contaminantFilter,
        startDate: dateRange?.[0]?.format('YYYY-MM-DD'),
        endDate: dateRange?.[1]?.format('YYYY-MM-DD'),
      };

      const [listResponse, statsResponse] = await Promise.all([
        warningService.getList(page, pageSize, filter),
        warningService.getStats(filter),
      ]);

      if (listResponse.code === 200) {
        let filtered = listResponse.data.items;
        if (searchText) {
          filtered = filtered.filter(
            (w) =>
              w.contaminantName.includes(searchText) ||
              w.id.includes(searchText) ||
              w.taskId.includes(searchText)
          );
        }
        setWarnings(filtered);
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
      message.error('加载预警列表失败：' + errMsg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWarnings(pagination.current, pagination.pageSize);
  }, [levelFilter, statusFilter, contaminantFilter, dateRange, searchText]);

  const handleTableChange = (newPagination: TablePaginationConfig) => {
    loadWarnings(newPagination.current || 1, newPagination.pageSize || 10);
  };

  const handleViewDetail = (warning: Warning) => {
    setSelectedWarning(warning);
    setDetailModalVisible(true);
  };

  const handleOpenReview = (warning: Warning) => {
    setSelectedWarning(warning);
    reviewForm.resetFields();
    setReviewModalVisible(true);
  };

  const handleReview = async (values: { status: WarningStatus; comment: string }) => {
    if (!selectedWarning) return;

    setSubmitting(true);
    try {
      const response = await warningService.review(selectedWarning.id, {
        status: values.status as 'reviewed' | 'ignored',
        comment: values.comment,
      });

      if (response.code === 200) {
        message.success(
          values.status === 'reviewed' ? '预警复核完成' : '预警已忽略'
        );
        setReviewModalVisible(false);
        loadWarnings(pagination.current, pagination.pageSize);
      }
    } catch (error) {
      const { message: errMsg } = handleApiError(error);
      message.error('复核操作失败：' + errMsg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleBatchReview = async (status: 'reviewed' | 'ignored') => {
    if (selectedRowKeys.length === 0) {
      message.warning('请先选择要处理的预警');
      return;
    }

    Modal.confirm({
      title: '批量处理确认',
      content: `确定要${status === 'reviewed' ? '复核通过' : '忽略'}选中的 ${selectedRowKeys.length} 条预警吗？`,
      onOk: async () => {
        try {
          const promises = selectedRowKeys.map((key) =>
            warningService.review(key as string, {
              status,
              comment: `批量${status === 'reviewed' ? '复核' : '忽略'}`,
            })
          );
          await Promise.all(promises);
          message.success(`批量${status === 'reviewed' ? '复核' : '忽略'}成功`);
          setSelectedRowKeys([]);
          loadWarnings(pagination.current, pagination.pageSize);
        } catch (error) {
          const { message: errMsg } = handleApiError(error);
          message.error('批量处理失败：' + errMsg);
        }
      },
    });
  };

  const handleResetFilters = () => {
    setLevelFilter(undefined);
    setStatusFilter(undefined);
    setContaminantFilter(undefined);
    setDateRange(null);
    setSearchText('');
  };

  const getConcentrationStatus = (warning: Warning) => {
    const ratio = warning.concentration / warning.threshold;
    if (ratio >= 5) return { text: '严重超标', color: 'red' };
    if (ratio >= 2) return { text: '中度超标', color: 'orange' };
    return { text: '轻度超标', color: 'blue' };
  };

  const columns: ColumnsType<Warning> = [
    {
      title: '预警ID',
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
      title: '污染物',
      dataIndex: 'contaminantName',
      key: 'contaminantName',
      width: 120,
      render: (text: string, record) => (
        <Space>
          <Text strong>{text}</Text>
          <Tag color={levelColors[record.level]}>{levelLabels[record.level]}</Tag>
        </Space>
      ),
    },
    {
      title: '浓度',
      key: 'concentration',
      width: 150,
      render: (_, record) => {
        const status = getConcentrationStatus(record);
        return (
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold text-dark-800">
                {record.concentration.toFixed(2)}
              </span>
              <span className="text-xs text-gray-500">mg/L</span>
            </div>
            <div className="text-xs">
              阈值: {record.threshold} mg/L
              <Tag color={status.color} className="ml-2">
                {status.text}
              </Tag>
            </div>
            <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full ${
                  record.concentration / record.threshold >= 5
                    ? 'bg-red-500'
                    : record.concentration / record.threshold >= 2
                    ? 'bg-orange-500'
                    : 'bg-blue-500'
                }`}
                style={{
                  width: `${Math.min(
                    (record.concentration / record.threshold) * 100,
                    300
                  )}%`,
                }}
              />
            </div>
          </div>
        );
      },
    },
    {
      title: '位置',
      key: 'location',
      width: 150,
      render: (_, record) => (
        <div className="text-sm">
          <div className="flex items-center gap-1">
            <EnvironmentOutlined className="text-gray-400" />
            <span>
              X: {record.location.x}, Y: {record.location.y}
            </span>
          </div>
          <div className="text-gray-500 text-xs mt-0.5">
            深度: {Math.abs(record.location.z)} m
          </div>
        </div>
      ),
    },
    {
      title: '关联任务',
      dataIndex: 'taskId',
      key: 'taskId',
      width: 120,
      render: (text: string) => (
        <Tooltip title={text}>
          <Tag className="cursor-pointer hover:bg-blue-50">{text.slice(-6)}</Tag>
        </Tooltip>
      ),
    },
    {
      title: '触发时间',
      dataIndex: 'timestamp',
      key: 'timestamp',
      width: 160,
      render: (date: string) => new Date(date).toLocaleString('zh-CN'),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: WarningStatus) => (
        <Tag color={statusColors[status]}>{statusLabels[status]}</Tag>
      ),
    },
    {
      title: '复核人',
      key: 'reviewer',
      width: 100,
      render: (_, record) => {
        if (record.reviewedBy) {
          return (
            <div>
              <Text type="secondary" className="text-xs block">
                {record.reviewedAt
                  ? new Date(record.reviewedAt).toLocaleDateString('zh-CN')
                  : ''}
              </Text>
            </div>
          );
        }
        return <Text type="secondary" className="text-xs">-</Text>;
      },
    },
    {
      title: '操作',
      key: 'action',
      width: 180,
      fixed: 'right',
      render: (_, record) => (
        <Space size="small">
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
          {canReview(record) && (
            <Tooltip title="复核预警">
              <Button
                type="link"
                size="small"
                icon={<CheckCircleOutlined />}
                onClick={() => handleOpenReview(record)}
              >
                复核
              </Button>
            </Tooltip>
          )}
          {canReview(record) && (
            <Popconfirm
              title="确认忽略此预警？"
              description="忽略后此预警将不再显示在待处理列表中"
              onConfirm={async () => {
                try {
                  await warningService.review(record.id, {
                    status: 'ignored',
                    comment: '手动忽略',
                  });
                  message.success('预警已忽略');
                  loadWarnings(pagination.current, pagination.pageSize);
                } catch (error) {
                  const { message: errMsg } = handleApiError(error);
                  message.error('操作失败：' + errMsg);
                }
              }}
              okText="确认"
              cancelText="取消"
            >
              <Button type="link" size="small" danger icon={<StopOutlined />}>
                忽略
              </Button>
            </Popconfirm>
          )}
        </Space>
      ),
    },
  ];

  const rowSelection = {
    selectedRowKeys,
    onChange: (newSelectedRowKeys: React.Key[]) => {
      setSelectedRowKeys(newSelectedRowKeys);
    },
    getCheckboxProps: (record: Warning) => ({
      disabled: record.status !== 'pending',
    }),
  };

  return (
    <div className="p-6 min-h-screen bg-gradient-to-br from-dark-50 to-dark-100">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex justify-between items-center">
          <Title level={3} className="!mb-0 !text-dark-800">
            <Space>
              <BellOutlined className="text-primary-500" />
              预警中心
            </Space>
          </Title>
          {selectedRowKeys.length > 0 && (
            <Space>
              <Button
                type="primary"
                icon={<CheckCircleOutlined />}
                onClick={() => handleBatchReview('reviewed')}
              >
                批量复核 ({selectedRowKeys.length})
              </Button>
              <Button
                danger
                icon={<StopOutlined />}
                onClick={() => handleBatchReview('ignored')}
              >
                批量忽略
              </Button>
            </Space>
          )}
        </div>

        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12} lg={4}>
            <Card className="glass-card !border-gray-200 hover:shadow-lg transition-shadow">
              <Statistic
                title={
                  <Space>
                    <BellOutlined className="text-gray-500" />
                    预警总数
                  </Space>
                }
                value={stats?.total || 0}
                valueStyle={{ color: '#1e3a5f' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={5}>
            <Card className="glass-card !border-orange-200 hover:shadow-lg transition-shadow">
              <Statistic
                title={
                  <Space>
                    <WarningOutlined className="text-orange-500" />
                    待复核
                  </Space>
                }
                value={stats?.pending || 0}
                valueStyle={{ color: '#faad14' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={5}>
            <Card className="glass-card !border-green-200 hover:shadow-lg transition-shadow">
              <Statistic
                title={
                  <Space>
                    <CheckCircleOutlined className="text-green-500" />
                    已复核
                  </Space>
                }
                value={stats?.reviewed || 0}
                valueStyle={{ color: '#52c41a' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={5}>
            <Card className="glass-card !border-gray-200 hover:shadow-lg transition-shadow">
              <Statistic
                title={
                  <Space>
                    <StopOutlined className="text-gray-500" />
                    已忽略
                  </Space>
                }
                value={stats?.ignored || 0}
                valueStyle={{ color: '#8c8c8c' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={24} lg={5}>
            <Card className="glass-card !border-red-200 hover:shadow-lg transition-shadow">
              <Statistic
                title={
                  <Space>
                    <ExclamationCircleOutlined className="text-red-500" />
                    紧急预警
                  </Space>
                }
                value={stats?.byLevel?.critical || 0}
                valueStyle={{ color: '#ff4d4f' }}
              />
            </Card>
          </Col>
        </Row>

        {stats && stats.pending > 0 && (
          <Alert
            message={`当前有 ${stats.pending} 条预警待复核，请及时处理`}
            type="warning"
            showIcon
            icon={<ExclamationCircleOutlined />}
            action={
              <Button
                size="small"
                type="primary"
                onClick={() => setStatusFilter('pending')}
              >
                立即查看
              </Button>
            }
            closable
          />
        )}

        <Card className="glass-card">
          <Row gutter={[16, 16]} className="mb-4">
            <Col xs={24} sm={12} md={6}>
              <Search
                placeholder="搜索污染物/任务ID..."
                allowClear
                enterButton={<SearchOutlined />}
                size="large"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                onSearch={handleSearch}
                loading={loading}
              />
            </Col>
            <Col xs={24} sm={12} md={4}>
              <Select
                placeholder="预警级别"
                allowClear
                size="large"
                className="w-full"
                value={levelFilter}
                onChange={setLevelFilter}
              >
                {(Object.keys(levelLabels) as WarningLevel[]).map((level) => (
                  <Option key={level} value={level}>
                    <Tag color={levelColors[level]}>{levelLabels[level]}</Tag>
                  </Option>
                ))}
              </Select>
            </Col>
            <Col xs={24} sm={12} md={4}>
              <Select
                placeholder="处理状态"
                allowClear
                size="large"
                className="w-full"
                value={statusFilter}
                onChange={setStatusFilter}
              >
                {(Object.keys(statusLabels) as WarningStatus[]).map((status) => (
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
            <Col xs={24} sm={24} md={4}>
              <Space>
                <Button
                  icon={<ReloadOutlined />}
                  size="large"
                  onClick={() => loadWarnings(pagination.current, pagination.pageSize)}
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
            dataSource={warnings}
            rowKey="id"
            loading={loading}
            pagination={pagination}
            onChange={handleTableChange}
            rowSelection={rowSelection}
            scroll={{ x: 1300 }}
            locale={{
              emptyText: (
                <Empty
                  description="暂无预警数据"
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                />
              ),
            }}
            className="warning-table"
          />
        </Card>
      </div>

      <Modal
        title={
          <Space>
            <EyeOutlined className="text-primary-500" />
            预警详情
          </Space>
        }
        open={detailModalVisible}
        onCancel={() => setDetailModalVisible(false)}
        width={600}
        footer={[
          <Button key="close" onClick={() => setDetailModalVisible(false)}>
            关闭
          </Button>,
          selectedWarning && canReview(selectedWarning) && (
            <Button
              key="review"
              type="primary"
              icon={<CheckCircleOutlined />}
              onClick={() => {
                setDetailModalVisible(false);
                handleOpenReview(selectedWarning);
              }}
            >
              复核预警
            </Button>
          ),
        ]}
      >
        {selectedWarning && (
          <div className="space-y-6">
            <Row gutter={[16, 16]}>
              <Col xs={24} sm={12}>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <Text type="secondary" className="block text-xs mb-1">
                    污染物
                  </Text>
                  <Space>
                    <Text strong className="text-lg">
                      {selectedWarning.contaminantName}
                    </Text>
                    <Tag color={levelColors[selectedWarning.level]}>
                      {levelLabels[selectedWarning.level]}
                    </Tag>
                  </Space>
                </div>
              </Col>
              <Col xs={24} sm={12}>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <Text type="secondary" className="block text-xs mb-1">
                    当前浓度
                  </Text>
                  <Text strong className="text-lg">
                    {selectedWarning.concentration.toFixed(4)} mg/L
                  </Text>
                </div>
              </Col>
              <Col xs={24} sm={12}>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <Text type="secondary" className="block text-xs mb-1">
                    标准阈值
                  </Text>
                  <Text strong className="text-lg">
                    {selectedWarning.threshold.toFixed(4)} mg/L
                  </Text>
                </div>
              </Col>
              <Col xs={24} sm={12}>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <Text type="secondary" className="block text-xs mb-1">
                    超标倍数
                  </Text>
                  <Text
                    strong
                    className={`text-lg ${
                      selectedWarning.concentration / selectedWarning.threshold >= 5
                        ? 'text-red-500'
                        : selectedWarning.concentration / selectedWarning.threshold >= 2
                        ? 'text-orange-500'
                        : 'text-blue-500'
                    }`}
                  >
                    {(selectedWarning.concentration / selectedWarning.threshold).toFixed(
                      2
                    )}{' '}
                    倍
                  </Text>
                </div>
              </Col>
            </Row>

            <Divider />

            <div>
              <Text type="secondary" className="block mb-2">
                <EnvironmentOutlined className="mr-1" /> 位置信息
              </Text>
              <Card size="small">
                <Row gutter={[16, 16]}>
                  <Col xs={8}>
                    <Text type="secondary" className="block text-xs">
                      X坐标
                    </Text>
                    <Text strong>{selectedWarning.location.x}</Text>
                  </Col>
                  <Col xs={8}>
                    <Text type="secondary" className="block text-xs">
                      Y坐标
                    </Text>
                    <Text strong>{selectedWarning.location.y}</Text>
                  </Col>
                  <Col xs={8}>
                    <Text type="secondary" className="block text-xs">
                      深度
                    </Text>
                    <Text strong>{Math.abs(selectedWarning.location.z)} m</Text>
                  </Col>
                </Row>
              </Card>
            </div>

            <div>
              <Text type="secondary" className="block mb-2">
                <BellOutlined className="mr-1" /> 预警信息
              </Text>
              <Card size="small">
                <Row gutter={[16, 16]}>
                  <Col xs={12}>
                    <Text type="secondary" className="block text-xs">
                      预警ID
                    </Text>
                    <Text strong>{selectedWarning.id}</Text>
                  </Col>
                  <Col xs={12}>
                    <Text type="secondary" className="block text-xs">
                      关联任务
                    </Text>
                    <Text strong>{selectedWarning.taskId}</Text>
                  </Col>
                  <Col xs={12}>
                    <Text type="secondary" className="block text-xs">
                      触发时间
                    </Text>
                    <Text strong>
                      {new Date(selectedWarning.timestamp).toLocaleString('zh-CN')}
                    </Text>
                  </Col>
                  <Col xs={12}>
                    <Text type="secondary" className="block text-xs">
                      状态
                    </Text>
                    <Tag color={statusColors[selectedWarning.status]}>
                      {statusLabels[selectedWarning.status]}
                    </Tag>
                  </Col>
                </Row>
              </Card>
            </div>

            {selectedWarning.reviewComment && (
              <div>
                <Text type="secondary" className="block mb-2">
                  <CheckCircleOutlined className="mr-1" /> 复核意见
                </Text>
                <Card size="small">
                  <div className="flex justify-between items-start">
                    <div>
                      <Text strong>复核人:</Text> {selectedWarning.reviewedBy}
                    </div>
                    <Text type="secondary" className="text-xs">
                      {selectedWarning.reviewedAt
                        ? new Date(selectedWarning.reviewedAt).toLocaleString('zh-CN')
                        : ''}
                    </Text>
                  </div>
                  <div className="mt-2 p-3 bg-blue-50 rounded-lg">
                    {selectedWarning.reviewComment}
                  </div>
                </Card>
              </div>
            )}
          </div>
        )}
      </Modal>

      <Modal
        title={
          <Space>
            <CheckCircleOutlined className="text-green-500" />
            复核预警
          </Space>
        }
        open={reviewModalVisible}
        onCancel={() => setReviewModalVisible(false)}
        footer={null}
        width={500}
      >
        {selectedWarning && (
          <Form
            form={reviewForm}
            layout="vertical"
            onFinish={handleReview}
            initialValues={{ status: 'reviewed' }}
          >
            <Alert
              message={`污染物：${selectedWarning.contaminantName}，浓度：${selectedWarning.concentration.toFixed(4)} mg/L，阈值：${selectedWarning.threshold.toFixed(4)} mg/L`}
              type="warning"
              showIcon
              className="mb-4"
            />

            <Form.Item
              name="status"
              label="处理方式"
              rules={[{ required: true, message: '请选择处理方式' }]}
            >
              <Radio.Group size="large" className="w-full">
                <Radio.Button value="reviewed" className="flex-1 text-center">
                  <Space>
                    <CheckCircleOutlined className="text-green-500" />
                    复核通过
                  </Space>
                </Radio.Button>
                <Radio.Button value="ignored" className="flex-1 text-center">
                  <Space>
                    <StopOutlined className="text-gray-500" />
                    忽略预警
                  </Space>
                </Radio.Button>
              </Radio.Group>
            </Form.Item>

            <Form.Item
              name="comment"
              label="复核意见"
              rules={[
                { required: true, message: '请输入复核意见' },
                { min: 5, message: '意见至少5个字符' },
              ]}
            >
              <TextArea
                rows={4}
                placeholder="请输入复核意见，说明处理原因和后续建议..."
                showCount
                maxLength={500}
              />
            </Form.Item>

            <Form.Item className="mb-0">
              <Space className="w-full justify-end">
                <Button size="large" onClick={() => setReviewModalVisible(false)}>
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
    </div>
  );
};

export default WarningCenterPage;
