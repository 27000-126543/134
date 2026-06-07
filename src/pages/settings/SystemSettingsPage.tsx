import React from 'react';
import { Card, Form, Input, Select, Button, Typography, Switch, Divider } from 'antd';

const { Title } = Typography;
const { Option } = Select;

const SystemSettingsPage: React.FC = () => {
  const [form] = Form.useForm();

  const onFinish = (values: any) => {
    console.log('保存设置:', values);
  };

  return (
    <div className="p-6">
      <Title level={3}>系统设置</Title>
      <Card title="基本设置" className="mb-6">
        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
          initialValues={{
            theme: 'light',
            language: 'zh-CN',
            notification: true,
            autoSave: true,
            emailNotification: false,
          }}
        >
          <Form.Item
            name="systemName"
            label="系统名称"
          >
            <Input placeholder="请输入系统名称" defaultValue="地下水污染模拟决策平台" />
          </Form.Item>
          <Form.Item
            name="theme"
            label="主题"
          >
            <Select>
              <Option value="light">浅色主题</Option>
              <Option value="dark">深色主题</Option>
            </Select>
          </Form.Item>
          <Form.Item
            name="language"
            label="语言"
          >
            <Select>
              <Option value="zh-CN">简体中文</Option>
              <Option value="en-US">English</Option>
            </Select>
          </Form.Item>
          <Divider />
          <Form.Item
            name="notification"
            label="消息通知"
            valuePropName="checked"
          >
            <Switch />
          </Form.Item>
          <Form.Item
            name="emailNotification"
            label="邮件通知"
            valuePropName="checked"
          >
            <Switch />
          </Form.Item>
          <Form.Item
            name="autoSave"
            label="自动保存"
            valuePropName="checked"
          >
            <Switch />
          </Form.Item>
          <Divider />
          <Form.Item
            name="qualityThreshold"
            label="质量平衡误差阈值 (%)"
          >
            <Input type="number" step="0.01" defaultValue="1" />
          </Form.Item>
          <Form.Item
            name="maxConsecutiveErrors"
            label="最大连续误差次数"
          >
            <Input type="number" defaultValue="5" />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit">
              保存设置
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
};

export default SystemSettingsPage;
