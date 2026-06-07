import React from 'react';
import { Card, Typography, Row, Col, Statistic, Table, Progress } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { mockKPIs, mockTrendData, mockUserPerformance } from '../../mock/performance';

const { Title } = Typography;

interface UserPerformanceData {
  key: string;
  userName: string;
  role: string;
  tasksCompleted: number;
  avgResponseTime: number;
  onTimeRate: number;
  score: number;
}

const PerformanceDashboardPage: React.FC = () => {
  const columns: ColumnsType<UserPerformanceData> = [
    {
      title: '用户',
      dataIndex: 'userName',
      key: 'userName',
    },
    {
      title: '角色',
      dataIndex: 'role',
      key: 'role',
    },
    {
      title: '完成任务数',
      dataIndex: 'tasksCompleted',
      key: 'tasksCompleted',
    },
    {
      title: '平均响应时间',
      dataIndex: 'avgResponseTime',
      key: 'avgResponseTime',
      render: (val: number) => `${val} 分钟`,
    },
    {
      title: '按时完成率',
      dataIndex: 'onTimeRate',
      key: 'onTimeRate',
      render: (val: number) => (
        <Progress percent={val} size="small" />
      ),
    },
    {
      title: '绩效评分',
      dataIndex: 'score',
      key: 'score',
      render: (val: number) => (
        <span className={val >= 90 ? 'text-green-500' : val >= 80 ? 'text-blue-500' : 'text-orange-500'}>
          {val}
        </span>
      ),
    },
  ];

  const userData: UserPerformanceData[] = mockUserPerformance.map(up => ({
    key: up.userId,
    userName: up.userName,
    role: up.role,
    tasksCompleted: up.completedTasks,
    avgResponseTime: up.averageResponseTime,
    onTimeRate: Math.round((up.completedTasks / (up.createdTasks || 1)) * 100),
    score: up.performanceScore,
  }));

  const getKPIColor = (value: number, target: number) => {
    return value >= target ? '#52c41a' : '#faad14';
  };

  return (
    <div className="p-6">
      <Title level={3} className="!mb-6">性能看板</Title>
      <Row gutter={[16, 16]} className="mb-6">
        {mockKPIs.map((kpi, index) => (
          <Col xs={24} sm={12} lg={6} key={index}>
            <Card>
              <Statistic
                title={kpi.label}
                value={kpi.value}
                suffix={kpi.unit}
                valueStyle={{ color: getKPIColor(kpi.value, kpi.target) }}
              />
              <p className="text-sm text-gray-500 mt-2">
                目标: {kpi.target}{kpi.unit}
              </p>
              <Progress
                percent={Math.min((kpi.value / kpi.target) * 100, 100)}
                size="small"
                strokeColor={getKPIColor(kpi.value, kpi.target)}
              />
            </Card>
          </Col>
        ))}
      </Row>
      <Row gutter={[16, 16]} className="mb-6">
        <Col xs={24} lg={12}>
          <Card title="30天趋势">
            <div className="h-64 flex items-end justify-between px-4">
              {mockTrendData.slice(-7).map((item, index) => (
                <div key={index} className="flex flex-col items-center">
                  <div
                    className="w-8 bg-blue-500 rounded-t"
                    style={{ height: `${(item.completedSimulations / 10) * 100}px` }}
                  />
                  <p className="text-xs text-gray-500 mt-1">{item.date.slice(5)}</p>
                </div>
              ))}
            </div>
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="用户绩效">
            <Table columns={columns} dataSource={userData} pagination={false} size="small" />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default PerformanceDashboardPage;
