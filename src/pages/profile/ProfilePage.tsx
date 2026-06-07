import React from 'react';
import { Card, Typography, Avatar, Descriptions, Button, Row, Col, Tag, Divider } from 'antd';
import { UserOutlined, EditOutlined, LogoutOutlined } from '@ant-design/icons';
import { useAuthStore } from '../../store/authStore';
import { useNavigate } from 'react-router-dom';
import { mockNotifications } from '../../mock/user';
import { ROLE_PERMISSIONS } from '../../types';

const { Title } = Typography;

const ProfilePage: React.FC = () => {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getRoleLabel = (role: string) => {
    const roleLabels: Record<string, string> = {
      engineer: '工程师',
      expert: '专家',
      supervisor: '监理',
      execution: '执行人员',
      scientist: '科学家',
      admin: '管理员',
    };
    return roleLabels[role] || role;
  };

  const getRoleColor = (role: string) => {
    const colorMap: Record<string, string> = {
      engineer: 'blue',
      expert: 'purple',
      supervisor: 'orange',
      execution: 'cyan',
      scientist: 'green',
      admin: 'red',
    };
    return colorMap[role] || 'default';
  };

  if (!user) {
    return <div className="p-6">请先登录</div>;
  }

  const permissions = ROLE_PERMISSIONS[user.role as keyof typeof ROLE_PERMISSIONS] || [];

  return (
    <div className="p-6">
      <Title level={3} className="!mb-6">个人中心</Title>
      <Row gutter={[16, 16]}>
        <Col xs={24} lg={8}>
          <Card className="text-center">
            <Avatar size={100} icon={<UserOutlined />} className="mb-4" />
            <Title level={4} className="!mb-2">{user.fullName}</Title>
            <Tag color={getRoleColor(user.role)} className="mb-4">
              {getRoleLabel(user.role)}
            </Tag>
            <div className="space-y-2 text-left">
              <Descriptions column={1} size="small">
                <Descriptions.Item label="用户名">{user.username}</Descriptions.Item>
                <Descriptions.Item label="邮箱">{user.email}</Descriptions.Item>
                <Descriptions.Item label="电话">{user.phone}</Descriptions.Item>
                <Descriptions.Item label="部门">{user.department}</Descriptions.Item>
              </Descriptions>
            </div>
            <Divider />
            <div className="flex gap-2 justify-center">
              <Button icon={<EditOutlined />}>编辑资料</Button>
              <Button icon={<LogoutOutlined />} onClick={handleLogout} danger>
                退出登录
              </Button>
            </div>
          </Card>
        </Col>
        <Col xs={24} lg={16}>
          <Card title="我的权限" className="mb-6">
            <div className="flex flex-wrap gap-2">
              {permissions.map((perm, index) => (
                <Tag key={index} color="blue">{perm}</Tag>
              ))}
            </div>
          </Card>
          <Card title="最近通知">
            {mockNotifications.slice(0, 5).map((notification) => (
              <div key={notification.id} className="py-3 border-b last:border-b-0">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-medium">{notification.title}</p>
                    <p className="text-sm text-gray-500">{notification.content}</p>
                  </div>
                  <Tag color={
                    notification.type === 'warning' ? 'orange' : 
                    notification.type === 'approval' ? 'green' : 
                    notification.type === 'simulation' ? 'blue' : 
                    notification.type === 'report' ? 'purple' : 'cyan'
                  }>
                    {
                      notification.type === 'warning' ? '预警' : 
                      notification.type === 'approval' ? '审批' : 
                      notification.type === 'simulation' ? '模拟' : 
                      notification.type === 'report' ? '报告' : '系统'
                    }
                  </Tag>
                </div>
                <p className="text-xs text-gray-400 mt-1">{notification.createdAt}</p>
              </div>
            ))}
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default ProfilePage;
