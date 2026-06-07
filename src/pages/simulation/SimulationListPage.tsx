import React, { useState, useEffect } from 'react';
import {
  Card,
  Table,
  Typography,
  Tag,
  Button,
  Space,
  Input,
  Select,
  Row,
  Col,
  Statistic,
  Empty,
  Spin,
  Tooltip,
  Alert,
  Modal,
} from 'antd';
import type { ColumnsType, TablePaginationConfig } from 'antd/es/table';
import {
  SearchOutlined,
  PlusOutlined,
  EyeOutlined,
  SettingOutlined,
  PlayCircleOutlined,
  ReloadOutlined,
  DeleteOutlined,
  ExclamationCircleOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { message } from 'antd';
import { simulationService } from '../../services/simulation.service';
import { useAuthStore } from '../../store/authStore';
import { handleApiError } from '../../services/api';
import type { SimulationTask, SimulationStatus, ApiResponse, PaginatedResponse } from '../../types';

const { Title } = Typography;
const { Option } = Select;
const { Search } = Input;
const { confirm } = Modal;

const SimulationListPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();

  const [loading, setLoading] = useState(false);
  const [tasks, setTasks] = useState<SimulationTask[]>([]);
  const [pagination, setPagination] = useState<TablePaginationConfig>({
    current: 1,
    pageSize: 10,
    total: 0,
    showSizeChanger: true,
    showQuickJumper: true,
    showTotal: (total) => `共 ${total} 条记录`,
  });
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState<SimulationStatus | undefined>();
  const [stats, setStats] = useState({
    total: 0,
    running: 0,
    pending: 0,
    completed: 0,
    error: 0,
  });

  const statusLabels: Record<SimulationStatus, string> = {
    pending: '待校验',
    preprocessing: '数据预处理',
    meshing: '网格生成',
    flow_calculating: '流场计算',
    transport_calculating: '迁移计算',
    risk_assessing: '风险评估',
    warning_review: '预警复核',
    scheme_optimizing: '方案优化',
    re_calculating: '重新计算',
    engineer_verifying: '工程师验证',
    supervisor_approving: '监理审批',
    completed: '已完成',
    error: '异常',
    rollback: '异常回退',
    paused: '已暂停',
  };

  const getStatusColor = (status: SimulationStatus): string => {
    const colorMap: Record<SimulationStatus, string> = {
      pending: 'default',
      preprocessing: 'processing',
      meshing: 'processing',
      flow_calculating: 'processing',
      transport_calculating: 'processing',
      risk_assessing: 'processing',
      warning_review: 'warning',
      scheme_optimizing: 'warning',
      re_calculating: 'processing',
      engineer_verifying: 'warning',
      supervisor_approving: 'warning',
      completed: 'success',
      error: 'error',
      rollback: 'orange',
      paused: 'default',
    };
    return colorMap[status] || 'default';
  };

  const loadTasks = async (page: number = 1, pageSize: number = 10) => {
    setLoading(true);
    try {
      const response: ApiResponse<PaginatedResponse<SimulationTask>> = await simulationService.getList(
        page,
        pageSize,
        {
          keyword: searchText || undefined,
          status: statusFilter,
        }
      );

      if (response.code === 200) {
        setTasks(response.data.items);
        setPagination((prev) => ({
          ...prev,
          current: page,
          pageSize,
          total: response.data.total,
        }));

        const allTasks = response.data.items;
        setStats({
          total: response.data.total,
          running: allTasks.filter(
            (t) =>
              t.status === 'preprocessing' ||
              t.status === 'meshing' ||
              t.status === 'flow_calculating' ||
              t.status === 'transport_calculating' ||
              t.status === 'risk_assessing' ||
              t.status === 're_calculating'
          ).length,
          pending: allTasks.filter((t) => t.status === 'pending' || t.status === 'paused').length,
          completed: allTasks.filter((t) => t.status === 'completed').length,
          error: allTasks.filter((t) => t.status === 'error' || t.status === 'rollback').length,
        });
      }
    } catch (error) {
      const { message: errMsg } = handleApiError(error);
      message.error('加载模拟任务失败：' + errMsg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTasks(pagination.current, pagination.pageSize);
  }, [searchText, statusFilter]);

  const handleTableChange = (newPagination: TablePaginationConfig) => {
    loadTasks(newPagination.current || 1, newPagination.pageSize || 10);
  };

  const handleSearch = (value: string) => {
    setSearchText(value);
  };

  const handleStatusChange = (value: SimulationStatus | undefined) => {
    setStatusFilter(value);
  };

  const handleStartSimulation = async (id: string) => {
    try {
      await simulationService.start(id);
      message.success('模拟任务已启动');
      loadTasks(pagination.current, pagination.pageSize);
    } catch (error) {
      const { message: errMsg } = handleApiError(error);
      message.error('启动模拟失败：' + errMsg);
    }
  };

  const handleDeleteSimulation = (id: string) => {
    confirm({
      title: '确认删除',
      icon: <ExclamationCircleOutlined />,
      content: '确定要删除该模拟任务吗？此操作不可恢复。',
      okText: '确认删除',
      okType: 'danger',
      cancelText: '取消',
      onOk: async () => {
        try {
          await simulationService.delete(id);
          message.success('删除成功');
          loadTasks(pagination.current, pagination.pageSize);
        } catch (error) {
          const { message: errMsg } = handleApiError(error);
          message.error('删除失败：' + errMsg);
        }
      },
    });
  };

  const canDelete = (task: SimulationTask) => {
    return (
      user?.role === 'admin' &&
      (task.status === 'pending' ||
        task.status === 'completed' ||
        task.status === 'error')
    );
  };

  const columns: ColumnsType<SimulationTask> = [
    {
      title: '任务名称',
      dataIndex: 'name',
      key: 'name',
      width: 200,
      ellipsis: true,
      render: (text: string) => (
        <Tooltip title={text}>
          <span className="font-medium">{text}</span>
        </Tooltip>
      ),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 120,
      render: (status: SimulationStatus) => (
        <Tag color={getStatusColor(status)}>{statusLabels[status]}</Tag>
      ),
    },
    {
      title: '进度',
      key: 'progress',
      width: 150,
      render: (_, record) => {
        const progress = record.progress?.percentComplete || 0;
        const isRunning =
          record.status === 'preprocessing' ||
          record.status === 'meshing' ||
          record.status === 'flow_calculating' ||
          record.status === 'transport_calculating' ||
          record.status === 'risk_assessing';
        return (
          <div className="flex items-center gap-2">
            <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-primary-500 to-primary-600 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
            <span className="text-xs text-gray-500 w-12">{progress}%</span>
            {isRunning && <Spin size="small" />}
          </div>
        );
      },
    },
    {
      title: '预警数',
      key: 'warnings',
      width: 80,
      align: 'center',
      render: (_, record) => (
        <span
          className={`px-2 py-1 rounded-full text-xs ${
            record.warnings?.length > 0
              ? 'bg-red-100 text-red-600'
              : 'bg-gray-100 text-gray-500'
          }`}
        >
          {record.warnings?.length || 0}
        </span>
      ),
    },
    {
      title: '创建人',
      key: 'creator',
      width: 100,
      render: () => '当前用户',
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 160,
      render: (date: string) => new Date(date).toLocaleString('zh-CN'),
    },
    {
      title: '操作',
      key: 'action',
      width: 240,
      fixed: 'right',
      render: (_, record) => (
        <Space size="small">
          <Tooltip title="查看详情">
            <Button
              type="link"
              size="small"
              icon={<EyeOutlined />}
              onClick={() => navigate(`/simulation/${record.id}/visualization`)}
            >
              查看
            </Button>
          </Tooltip>
          {record.status === 'pending' && (
            <Tooltip title="配置参数">
              <Button
                type="link"
                size="small"
                icon={<SettingOutlined />}
                onClick={() => navigate(`/simulation/${record.id}/config`)}
              >
                配置
              </Button>
            </Tooltip>
          )}
          {record.status === 'pending' && (
            <Tooltip title="启动模拟">
              <Button
                type="link"
                size="small"
                icon={<PlayCircleOutlined />}
                onClick={() => handleStartSimulation(record.id)}
              >
                启动
              </Button>
            </Tooltip>
          )}
          {canDelete(record) && (
            <Tooltip title="删除">
              <Button
                type="link"
                size="small"
                danger
                icon={<DeleteOutlined />}
                onClick={() => handleDeleteSimulation(record.id)}
              >
                删除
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
            模拟任务列表
          </Title>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => navigate('/simulation/create')}
          >
            创建任务
          </Button>
        </div>

        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12} lg={6}>
            <Card className="glass-card !border-primary-200 hover:shadow-lg transition-shadow">
              <Statistic
                title="总任务数"
                value={stats.total}
                valueStyle={{ color: '#1e3a5f' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card className="glass-card !border-blue-200 hover:shadow-lg transition-shadow">
              <Statistic
                title="运行中"
                value={stats.running}
                valueStyle={{ color: '#1890ff' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card className="glass-card !border-green-200 hover:shadow-lg transition-shadow">
              <Statistic
                title="已完成"
                value={stats.completed}
                valueStyle={{ color: '#52c41a' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card className="glass-card !border-red-200 hover:shadow-lg transition-shadow">
              <Statistic
                title="异常"
                value={stats.error}
                valueStyle={{ color: '#ff4d4f' }}
              />
            </Card>
          </Col>
        </Row>

        <Card className="glass-card">
          <Row gutter={[16, 16]} className="mb-4">
            <Col xs={24} sm={12} md={8}>
              <Search
                placeholder="搜索任务名称..."
                allowClear
                enterButton={<SearchOutlined />}
                size="large"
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
                onChange={handleStatusChange}
              >
                {(Object.keys(statusLabels) as SimulationStatus[]).map((status) => (
                  <Option key={status} value={status}>
                    {statusLabels[status]}
                  </Option>
                ))}
              </Select>
            </Col>
            <Col xs={24} sm={24} md={10}>
              <Space>
                <Button
                  icon={<ReloadOutlined />}
                  size="large"
                  onClick={() => loadTasks(pagination.current, pagination.pageSize)}
                  loading={loading}
                >
                  刷新
                </Button>
              </Space>
            </Col>
          </Row>

          {searchText && (
            <Alert
              message={`搜索关键词："${searchText}"`}
              type="info"
              showIcon
              closable
              onClose={() => setSearchText('')}
              className="mb-4"
            />
          )}

          {statusFilter && (
            <Alert
              message={`状态筛选：${statusLabels[statusFilter]}`}
              type="info"
              showIcon
              closable
              onClose={() => setStatusFilter(undefined)}
              className="mb-4"
            />
          )}

          <Table
            columns={columns}
            dataSource={tasks}
            rowKey="id"
            loading={loading}
            pagination={pagination}
            onChange={handleTableChange}
            scroll={{ x: 1200 }}
            locale={{
              emptyText: (
                <Empty
                  description="暂无模拟任务"
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                >
                  <Button type="primary" onClick={() => navigate('/simulation/create')}>
                    创建第一个任务
                  </Button>
                </Empty>
              ),
            }}
            className="simulation-table"
          />
        </Card>
      </div>
    </div>
  );
};

export default SimulationListPage;
