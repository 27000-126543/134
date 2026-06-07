import React from 'react';
import { Card, Form, Input, Select, Button, Typography, Row, Col, DatePicker } from 'antd';
import { useNavigate } from 'react-router-dom';

const { Title } = Typography;
const { Option } = Select;
const { TextArea } = Input;

const SimulationCreatePage: React.FC = () => {
  const [form] = Form.useForm();
  const navigate = useNavigate();

  const onFinish = (values: any) => {
    console.log('创建任务:', values);
    navigate('/simulation/list');
  };

  return (
    <div className="p-6">
      <Title level={3}>创建模拟任务</Title>
      <Card>
        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
        >
          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item
                name="name"
                label="任务名称"
                rules={[{ required: true, message: '请输入任务名称' }]}
              >
                <Input placeholder="请输入任务名称" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                name="siteId"
                label="选择场地"
                rules={[{ required: true, message: '请选择场地' }]}
              >
                <Select placeholder="请选择场地">
                  <Option value="site-001">化工园区场地</Option>
                  <Option value="site-002">居住区场地</Option>
                  <Option value="site-003">工业遗址场地</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item
                name="startDate"
                label="模拟开始日期"
                rules={[{ required: true, message: '请选择开始日期' }]}
              >
                <DatePicker className="w-full" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                name="endDate"
                label="模拟结束日期"
                rules={[{ required: true, message: '请选择结束日期' }]}
              >
                <DatePicker className="w-full" />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item
            name="description"
            label="任务描述"
          >
            <TextArea rows={4} placeholder="请输入任务描述" />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit">
              创建任务
            </Button>
            <Button className="ml-4" onClick={() => navigate('/simulation/list')}>
              取消
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
};

export default SimulationCreatePage;
