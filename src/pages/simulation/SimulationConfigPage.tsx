import React from 'react';
import { Card, Form, Input, Select, Button, Typography, Row, Col, InputNumber } from 'antd';
import { useParams, useNavigate } from 'react-router-dom';

const { Title } = Typography;
const { Option } = Select;

const SimulationConfigPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [form] = Form.useForm();
  const navigate = useNavigate();

  const onFinish = (values: any) => {
    console.log('配置参数:', values);
    navigate('/simulation/list');
  };

  return (
    <div className="p-6">
      <Title level={3}>模拟配置 - 任务 {id}</Title>
      <Card title="数值模型参数">
        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
          initialValues={{
            gridSize: 100,
            timeStep: 86400,
            convergenceCriteria: 0.000001,
            maxIterations: 1000,
          }}
        >
          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item
                name="gridSize"
                label="网格大小 (m)"
                rules={[{ required: true, message: '请输入网格大小' }]}
              >
                <InputNumber className="w-full" min={1} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                name="timeStep"
                label="时间步长 (s)"
                rules={[{ required: true, message: '请输入时间步长' }]}
              >
                <InputNumber className="w-full" min={1} />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item
                name="convergenceCriteria"
                label="收敛标准"
                rules={[{ required: true, message: '请输入收敛标准' }]}
              >
                <InputNumber className="w-full" step={0.000001} min={0} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                name="maxIterations"
                label="最大迭代次数"
                rules={[{ required: true, message: '请输入最大迭代次数' }]}
              >
                <InputNumber className="w-full" min={1} />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item
            name="solverType"
            label="求解器类型"
            rules={[{ required: true, message: '请选择求解器类型' }]}
          >
            <Select placeholder="请选择求解器类型">
              <Option value="finite_difference">有限差分法</Option>
              <Option value="finite_element">有限元法</Option>
              <Option value="analytic_element">解析元法</Option>
            </Select>
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit">
              保存并开始模拟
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

export default SimulationConfigPage;
