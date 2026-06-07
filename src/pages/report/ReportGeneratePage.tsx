import React from 'react';
import { Card, Form, Select, Button, Typography, DatePicker, Checkbox, Row, Col } from 'antd';

const { Title, Paragraph } = Typography;
const { Option } = Select;
const { RangePicker } = DatePicker;

const ReportGeneratePage: React.FC = () => {
  const [form] = Form.useForm();

  const onFinish = (values: any) => {
    console.log('生成报告:', values);
  };

  return (
    <div className="p-6">
      <Title level={3}>报告生成</Title>
      <Paragraph className="mb-6">
        生成模拟结果报告，支持自定义报告内容和格式。
      </Paragraph>
      <Card>
        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
        >
          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item
                name="reportType"
                label="报告类型"
                rules={[{ required: true, message: '请选择报告类型' }]}
              >
                <Select placeholder="请选择报告类型">
                  <Option value="simulation">模拟结果报告</Option>
                  <Option value="risk">风险评估报告</Option>
                  <Option value="optimization">方案优化报告</Option>
                  <Option value="comprehensive">综合报告</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                name="format"
                label="输出格式"
                rules={[{ required: true, message: '请选择输出格式' }]}
              >
                <Select placeholder="请选择输出格式">
                  <Option value="pdf">PDF</Option>
                  <Option value="word">Word</Option>
                  <Option value="excel">Excel</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>
          <Form.Item
            name="dateRange"
            label="时间范围"
            rules={[{ required: true, message: '请选择时间范围' }]}
          >
            <RangePicker className="w-full" />
          </Form.Item>
          <Form.Item
            name="tasks"
            label="选择模拟任务"
            rules={[{ required: true, message: '请选择模拟任务' }]}
          >
            <Select mode="multiple" placeholder="请选择模拟任务">
              <Option value="sim-001">化工园区地下水污染模拟</Option>
              <Option value="sim-002">居住区地下水污染调查</Option>
              <Option value="sim-003">工业遗址污染风险评估</Option>
            </Select>
          </Form.Item>
          <Form.Item
            name="sections"
            label="报告章节"
          >
            <Checkbox.Group>
              <Row>
                <Col span={8}>
                  <Checkbox value="overview">项目概述</Checkbox>
                </Col>
                <Col span={8}>
                  <Checkbox value="data">数据分析</Checkbox>
                </Col>
                <Col span={8}>
                  <Checkbox value="methodology">方法学</Checkbox>
                </Col>
                <Col span={8}>
                  <Checkbox value="results">模拟结果</Checkbox>
                </Col>
                <Col span={8}>
                  <Checkbox value="risk">风险评估</Checkbox>
                </Col>
                <Col span={8}>
                  <Checkbox value="recommendations">治理建议</Checkbox>
                </Col>
              </Row>
            </Checkbox.Group>
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit">
              生成报告
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
};

export default ReportGeneratePage;
