import React, { useState, useEffect } from 'react';
import {
  Card,
  Form,
  Input,
  Select,
  Button,
  Typography,
  Row,
  Col,
  DatePicker,
  InputNumber,
  Checkbox,
  Divider,
  Space,
  Alert,
  Spin,
  Steps,
  Collapse,
  Tag,
  Tooltip,
  message,
} from 'antd';
import {
  ArrowLeftOutlined,
  SaveOutlined,
  PlayCircleOutlined,
  DatabaseOutlined,
  EnvironmentOutlined,
  ExperimentOutlined,
  SettingOutlined,
  InfoCircleOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import { siteService } from '../../services/site.service';
import { sourceService } from '../../services/source.service';
import { wellService } from '../../services/well.service';
import { simulationService } from '../../services/simulation.service';
import { handleApiError } from '../../services/api';
import type {
  SiteParams,
  PollutionSource,
  MonitoringWell,
  SimulationConfig,
  ApiResponse,
  PaginatedResponse,
} from '../../types';

const { Title, Text } = Typography;
const { Option } = Select;
const { TextArea } = Input;
const { RangePicker } = DatePicker;
const { Step } = Steps;
const { Panel } = Collapse;

interface FormValues {
  name: string;
  siteParamsId: string;
  pollutionSources: string[];
  monitoringWells: string[];
  description: string;
  simulationPeriod: [dayjs.Dayjs, dayjs.Dayjs];
  gridResolution: { x: number; y: number; z: number };
  timeStep: number;
  flowModel: 'richards' | 'modflow';
  transportModel: 'mt3dms' | 'mt3d';
  dispersionCoefficient: number;
  molecularDiffusion: number;
  qualityBalanceThreshold: number;
  convergenceCriteria: number;
  maxIterations: number;
}

const SimulationCreatePage: React.FC = () => {
  const navigate = useNavigate();
  const [form] = Form.useForm<FormValues>();

  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);

  const [sites, setSites] = useState<SiteParams[]>([]);
  const [selectedSite, setSelectedSite] = useState<SiteParams | null>(null);
  const [sources, setSources] = useState<PollutionSource[]>([]);
  const [filteredSources, setFilteredSources] = useState<PollutionSource[]>([]);
  const [wells, setWells] = useState<MonitoringWell[]>([]);
  const [filteredWells, setFilteredWells] = useState<MonitoringWell[]>([]);

  const loadSites = async () => {
    setLoading(true);
    try {
      const response: ApiResponse<SiteParams[]> = await siteService.getAll();
      if (response.code === 200) {
        setSites(response.data);
      }
    } catch (error) {
      const { message: errMsg } = handleApiError(error);
      message.error('加载场地列表失败：' + errMsg);
    } finally {
      setLoading(false);
    }
  };

  const loadSources = async () => {
    try {
      const response: ApiResponse<PollutionSource[]> = await sourceService.getAll();
      if (response.code === 200) {
        setSources(response.data);
      }
    } catch (error) {
      const { message: errMsg } = handleApiError(error);
      message.error('加载污染源列表失败：' + errMsg);
    }
  };

  const loadWells = async () => {
    try {
      const response: ApiResponse<MonitoringWell[]> = await wellService.getAll();
      if (response.code === 200) {
        setWells(response.data);
      }
    } catch (error) {
      const { message: errMsg } = handleApiError(error);
      message.error('加载监测井列表失败：' + errMsg);
    }
  };

  useEffect(() => {
    loadSites();
    loadSources();
    loadWells();
  }, []);

  const handleSiteChange = (siteId: string) => {
    const site = sites.find((s) => s.id === siteId) || null;
    setSelectedSite(site);

    const siteSources = sources.filter(
      (s) => s.activity || s.name.includes(site?.name || '')
    );
    const siteWells = wells.filter((w) =>
      w.name.includes(site?.name.split('场地')[0] || '')
    );

    setFilteredSources(siteSources.length > 0 ? siteSources : sources.slice(0, 2));
    setFilteredWells(siteWells.length > 0 ? siteWells : wells.slice(0, 3));

    form.setFieldsValue({
      pollutionSources: [],
      monitoringWells: [],
    });
  };

  const handleSubmit = async (values: FormValues) => {
    setSubmitting(true);
    try {
      const config: SimulationConfig = {
        gridResolution: values.gridResolution,
        simulationPeriod: {
          start: values.simulationPeriod[0].format('YYYY-MM-DD'),
          end: values.simulationPeriod[1].format('YYYY-MM-DD'),
        },
        timeStep: values.timeStep,
        flowModel: values.flowModel,
        transportModel: values.transportModel,
        dispersionCoefficient: values.dispersionCoefficient,
        molecularDiffusion: values.molecularDiffusion,
        qualityBalanceThreshold: values.qualityBalanceThreshold,
        convergenceCriteria: values.convergenceCriteria,
        maxIterations: values.maxIterations,
      };

      const response = await simulationService.create({
        name: values.name,
        siteParamsId: values.siteParamsId,
        pollutionSources: values.pollutionSources,
        monitoringWells: values.monitoringWells,
        config,
      });

      if (response.code === 200) {
        message.success('创建模拟任务成功！');
        navigate('/simulation/list');
      }
    } catch (error) {
      const { message: errMsg } = handleApiError(error);
      message.error('创建模拟任务失败：' + errMsg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateAndStart = async () => {
    try {
      const values = await form.validateFields();
      setSubmitting(true);

      const config: SimulationConfig = {
        gridResolution: values.gridResolution,
        simulationPeriod: {
          start: values.simulationPeriod[0].format('YYYY-MM-DD'),
          end: values.simulationPeriod[1].format('YYYY-MM-DD'),
        },
        timeStep: values.timeStep,
        flowModel: values.flowModel,
        transportModel: values.transportModel,
        dispersionCoefficient: values.dispersionCoefficient,
        molecularDiffusion: values.molecularDiffusion,
        qualityBalanceThreshold: values.qualityBalanceThreshold,
        convergenceCriteria: values.convergenceCriteria,
        maxIterations: values.maxIterations,
      };

      const response = await simulationService.create({
        name: values.name,
        siteParamsId: values.siteParamsId,
        pollutionSources: values.pollutionSources,
        monitoringWells: values.monitoringWells,
        config,
      });

      if (response.code === 200) {
        message.success('创建并启动模拟任务成功！');
        await simulationService.start(response.data.id);
        navigate('/simulation/list');
      }
    } catch (error) {
      if ((error as any).errorFields) {
        message.warning('请先完善表单信息');
        return;
      }
      const { message: errMsg } = handleApiError(error);
      message.error('创建并启动模拟任务失败：' + errMsg);
    } finally {
      setSubmitting(false);
    }
  };

  const steps = [
    { title: '基本信息', icon: <DatabaseOutlined /> },
    { title: '场地选择', icon: <EnvironmentOutlined /> },
    { title: '污染源与监测井', icon: <ExperimentOutlined /> },
    { title: '参数配置', icon: <SettingOutlined /> },
  ];

  return (
    <div className="p-6 min-h-screen bg-gradient-to-br from-dark-50 to-dark-100">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex items-center gap-4">
          <Button
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate('/simulation/list')}
          >
            返回列表
          </Button>
          <Title level={3} className="!mb-0 !text-dark-800">
            创建模拟任务
          </Title>
        </div>

        <Card className="glass-card">
          <Steps current={currentStep} className="mb-8">
            {steps.map((step, index) => (
              <Step key={index} title={step.title} icon={step.icon} />
            ))}
          </Steps>

          <Spin spinning={loading}>
            <Form
              form={form}
              layout="vertical"
              onFinish={handleSubmit}
              initialValues={{
                gridResolution: { x: 100, y: 100, z: 10 },
                timeStep: 30,
                flowModel: 'modflow',
                transportModel: 'mt3dms',
                dispersionCoefficient: 10,
                molecularDiffusion: 0.0001,
                qualityBalanceThreshold: 1,
                convergenceCriteria: 0.001,
                maxIterations: 1000,
              }}
            >
              {currentStep === 0 && (
                <div className="space-y-6">
                  <Alert
                    message="任务基本信息"
                    description="请填写模拟任务的基本信息，任务名称将用于标识和搜索该任务。"
                    type="info"
                    showIcon
                    className="mb-6"
                  />

                  <Form.Item
                    name="name"
                    label="任务名称"
                    rules={[{ required: true, message: '请输入任务名称' }]}
                  >
                    <Input
                      placeholder="请输入任务名称，如：化工园区A场地2024年Q1模拟"
                      size="large"
                      prefix={<DatabaseOutlined className="text-gray-400" />}
                    />
                  </Form.Item>

                  <Form.Item name="description" label="任务描述">
                    <TextArea
                      rows={4}
                      placeholder="请输入任务描述，包括模拟目的、范围、特殊要求等..."
                      size="large"
                    />
                  </Form.Item>

                  <Form.Item
                    name="simulationPeriod"
                    label="模拟时间范围"
                    rules={[{ required: true, message: '请选择模拟时间范围' }]}
                  >
                    <RangePicker
                      size="large"
                      className="w-full"
                      format="YYYY-MM-DD"
                      placeholder={['开始日期', '结束日期']}
                    />
                  </Form.Item>

                  <div className="flex justify-end">
                    <Button
                      type="primary"
                      size="large"
                      onClick={() => {
                        form.validateFields(['name', 'simulationPeriod']).then(() => {
                          setCurrentStep(1);
                        }).catch(() => {});
                      }}
                    >
                      下一步
                    </Button>
                  </div>
                </div>
              )}

              {currentStep === 1 && (
                <div className="space-y-6">
                  <Alert
                    message="场地选择"
                    description="选择要进行模拟的场地，系统将自动加载该场地的水文地质参数。"
                    type="info"
                    showIcon
                    className="mb-6"
                  />

                  <Form.Item
                    name="siteParamsId"
                    label="选择场地"
                    rules={[{ required: true, message: '请选择场地' }]}
                  >
                    <Select
                      placeholder="请选择场地"
                      size="large"
                      showSearch
                      optionFilterProp="children"
                      onChange={handleSiteChange}
                      loading={loading}
                    >
                      {sites.map((site) => (
                        <Option key={site.id} value={site.id}>
                          <Space>
                            <span className="font-medium">{site.name}</span>
                            <Tag color="blue">{site.aquiferCount}层含水层</Tag>
                            <Tag color="green">{(site.area / 10000).toFixed(1)}万m²</Tag>
                          </Space>
                        </Option>
                      ))}
                    </Select>
                  </Form.Item>

                  {selectedSite && (
                    <Collapse defaultActiveKey={['1', '2']} className="mt-4">
                      <Panel
                        header={
                          <Space>
                            <EnvironmentOutlined className="text-primary-500" />
                            <span>场地基本信息</span>
                          </Space>
                        }
                        key="1"
                      >
                        <Row gutter={[16, 16]}>
                          <Col xs={24} sm={8}>
                            <div className="p-3 bg-gray-50 rounded-lg">
                              <Text type="secondary" className="block text-xs mb-1">
                                面积
                              </Text>
                              <Text strong className="text-lg">
                                {(selectedSite.area / 10000).toFixed(2)} 万m²
                              </Text>
                            </div>
                          </Col>
                          <Col xs={24} sm={8}>
                            <div className="p-3 bg-gray-50 rounded-lg">
                              <Text type="secondary" className="block text-xs mb-1">
                                含水层数量
                              </Text>
                              <Text strong className="text-lg">
                                {selectedSite.aquiferCount} 层
                              </Text>
                            </div>
                          </Col>
                          <Col xs={24} sm={8}>
                            <div className="p-3 bg-gray-50 rounded-lg">
                              <Text type="secondary" className="block text-xs mb-1">
                                边界条件
                              </Text>
                              <Text strong className="text-lg">
                                {selectedSite.boundaryConditions.length} 个
                              </Text>
                            </div>
                          </Col>
                        </Row>
                      </Panel>

                      <Panel
                        header={
                          <Space>
                            <DatabaseOutlined className="text-primary-500" />
                            <span>含水层详情</span>
                          </Space>
                        }
                        key="2"
                      >
                        <div className="space-y-3">
                          {selectedSite.layers.map((layer, index) => (
                            <Card
                              key={layer.id}
                              size="small"
                              className="border-l-4 border-l-primary-400"
                            >
                              <Row gutter={[8, 8]}>
                                <Col xs={12} sm={6}>
                                  <Text type="secondary" className="text-xs">
                                    名称
                                  </Text>
                                  <Text strong className="block">
                                    {layer.name}
                                  </Text>
                                </Col>
                                <Col xs={12} sm={6}>
                                  <Text type="secondary" className="text-xs">
                                    厚度
                                  </Text>
                                  <Text strong className="block">
                                    {layer.thickness} m
                                  </Text>
                                </Col>
                                <Col xs={12} sm={6}>
                                  <Text type="secondary" className="text-xs">
                                    渗透系数
                                  </Text>
                                  <Text strong className="block">
                                    {layer.hydraulicConductivity} m/d
                                  </Text>
                                </Col>
                                <Col xs={12} sm={6}>
                                  <Text type="secondary" className="text-xs">
                                    岩性
                                  </Text>
                                  <Text strong className="block">
                                    {layer.lithology}
                                  </Text>
                                </Col>
                              </Row>
                            </Card>
                          ))}
                        </div>
                      </Panel>
                    </Collapse>
                  )}

                  <div className="flex justify-between">
                    <Button size="large" onClick={() => setCurrentStep(0)}>
                      上一步
                    </Button>
                    <Button
                      type="primary"
                      size="large"
                      onClick={() => {
                        form.validateFields(['siteParamsId']).then(() => {
                          setCurrentStep(2);
                        }).catch(() => {});
                      }}
                    >
                      下一步
                    </Button>
                  </div>
                </div>
              )}

              {currentStep === 2 && (
                <div className="space-y-6">
                  <Alert
                    message="污染源与监测井"
                    description="选择本模拟任务需要考虑的污染源和用于校准的监测井。"
                    type="info"
                    showIcon
                    className="mb-6"
                  />

                  <Form.Item
                    name="pollutionSources"
                    label={
                      <Space>
                        选择污染源
                        <Tooltip title="选择本次模拟需要考虑的污染源">
                          <InfoCircleOutlined className="text-gray-400" />
                        </Tooltip>
                      </Space>
                    }
                    rules={[
                      { required: true, message: '请至少选择一个污染源' },
                      { type: 'array', min: 1, message: '请至少选择一个污染源' },
                    ]}
                  >
                    <Checkbox.Group className="w-full">
                      <Row gutter={[16, 16]}>
                        {filteredSources.map((source) => (
                          <Col xs={24} sm={12} key={source.id}>
                            <Card
                              size="small"
                              className={`hover:shadow-md transition-all cursor-pointer border-2 ${
                                form.getFieldValue('pollutionSources')?.includes(source.id)
                                  ? 'border-primary-400 bg-primary-50'
                                  : 'border-transparent'
                              }`}
                            >
                              <Checkbox value={source.id} className="w-full">
                                <div className="w-full">
                                  <div className="flex justify-between items-center mb-1">
                                    <Text strong>{source.name}</Text>
                                    <Tag
                                      color={
                                        source.type === 'point'
                                          ? 'red'
                                          : source.type === 'line'
                                          ? 'orange'
                                          : 'blue'
                                      }
                                    >
                                      {source.type === 'point'
                                        ? '点源'
                                        : source.type === 'line'
                                        ? '线源'
                                        : '面源'}
                                    </Tag>
                                  </div>
                                  <div className="flex gap-4 text-xs text-gray-500">
                                    <span>污染物: {source.contaminants.map((c) => c.name).join(', ')}</span>
                                  </div>
                                  <div className="flex gap-4 text-xs text-gray-500 mt-1">
                                    <span>坐标: ({source.location.x}, {source.location.y}, {source.location.z})</span>
                                  </div>
                                </div>
                              </Checkbox>
                            </Card>
                          </Col>
                        ))}
                      </Row>
                    </Checkbox.Group>
                  </Form.Item>

                  <Divider />

                  <Form.Item
                    name="monitoringWells"
                    label={
                      <Space>
                        选择监测井
                        <Tooltip title="选择用于模型校准的监测井">
                          <InfoCircleOutlined className="text-gray-400" />
                        </Tooltip>
                      </Space>
                    }
                  >
                    <Checkbox.Group className="w-full">
                      <Row gutter={[16, 16]}>
                        {filteredWells.map((well) => (
                          <Col xs={24} sm={12} lg={8} key={well.id}>
                            <Card
                              size="small"
                              className={`hover:shadow-md transition-all cursor-pointer border-2 ${
                                form.getFieldValue('monitoringWells')?.includes(well.id)
                                  ? 'border-green-400 bg-green-50'
                                  : 'border-transparent'
                              }`}
                            >
                              <Checkbox value={well.id} className="w-full">
                                <div className="w-full">
                                  <Text strong className="block mb-1">{well.name}</Text>
                                  <div className="text-xs text-gray-500">
                                    <span>
                                      监测数据: {well.measurements?.length || 0} 条
                                    </span>
                                  </div>
                                  <div className="text-xs text-gray-500 mt-1">
                                    <span>
                                      深度: {well.screenInterval.bottom - well.screenInterval.top} m
                                    </span>
                                  </div>
                                </div>
                              </Checkbox>
                            </Card>
                          </Col>
                        ))}
                      </Row>
                    </Checkbox.Group>
                  </Form.Item>

                  <div className="flex justify-between">
                    <Button size="large" onClick={() => setCurrentStep(1)}>
                      上一步
                    </Button>
                    <Button
                      type="primary"
                      size="large"
                      onClick={() => {
                        form.validateFields(['pollutionSources']).then(() => {
                          setCurrentStep(3);
                        }).catch(() => {});
                      }}
                    >
                      下一步
                    </Button>
                  </div>
                </div>
              )}

              {currentStep === 3 && (
                <div className="space-y-6">
                  <Alert
                    message="模拟参数配置"
                    description="配置数值模拟的计算参数，默认值适用于大多数场景，建议根据实际情况调整。"
                    type="info"
                    showIcon
                    className="mb-6"
                  />

                  <Divider orientation="left">网格参数</Divider>

                  <Row gutter={[16, 16]}>
                    <Col xs={24} sm={8}>
                      <Form.Item
                        name={['gridResolution', 'x']}
                        label="X方向网格数"
                        rules={[{ required: true, message: '请输入' }]}
                      >
                        <InputNumber min={10} max={500} className="w-full" size="large" />
                      </Form.Item>
                    </Col>
                    <Col xs={24} sm={8}>
                      <Form.Item
                        name={['gridResolution', 'y']}
                        label="Y方向网格数"
                        rules={[{ required: true, message: '请输入' }]}
                      >
                        <InputNumber min={10} max={500} className="w-full" size="large" />
                      </Form.Item>
                    </Col>
                    <Col xs={24} sm={8}>
                      <Form.Item
                        name={['gridResolution', 'z']}
                        label="Z方向层数"
                        rules={[{ required: true, message: '请输入' }]}
                      >
                        <InputNumber min={2} max={50} className="w-full" size="large" />
                      </Form.Item>
                    </Col>
                  </Row>

                  <Row gutter={[16, 16]}>
                    <Col xs={24} sm={12}>
                      <Form.Item
                        name="timeStep"
                        label="时间步长 (天)"
                        rules={[{ required: true, message: '请输入' }]}
                      >
                        <InputNumber
                          min={1}
                          max={365}
                          className="w-full"
                          size="large"
                          addonAfter="天"
                        />
                      </Form.Item>
                    </Col>
                    <Col xs={24} sm={12}>
                      <Form.Item
                        name="qualityBalanceThreshold"
                        label="质量平衡阈值 (%)"
                        rules={[{ required: true, message: '请输入' }]}
                      >
                        <InputNumber
                          min={0.1}
                          max={10}
                          step={0.1}
                          className="w-full"
                          size="large"
                          addonAfter="%"
                        />
                      </Form.Item>
                    </Col>
                  </Row>

                  <Divider orientation="left">模型选择</Divider>

                  <Row gutter={[16, 16]}>
                    <Col xs={24} sm={12}>
                      <Form.Item
                        name="flowModel"
                        label="水流模型"
                        rules={[{ required: true, message: '请选择' }]}
                      >
                        <Select size="large">
                          <Option value="modflow">MODFLOW (有限差分)</Option>
                          <Option value="richards">Richards (非饱和带)</Option>
                        </Select>
                      </Form.Item>
                    </Col>
                    <Col xs={24} sm={12}>
                      <Form.Item
                        name="transportModel"
                        label="溶质运移模型"
                        rules={[{ required: true, message: '请选择' }]}
                      >
                        <Select size="large">
                          <Option value="mt3dms">MT3DMS (多组分)</Option>
                          <Option value="mt3d">MT3D (标准)</Option>
                        </Select>
                      </Form.Item>
                    </Col>
                  </Row>

                  <Divider orientation="left">运移参数</Divider>

                  <Row gutter={[16, 16]}>
                    <Col xs={24} sm={8}>
                      <Form.Item
                        name="dispersionCoefficient"
                        label="弥散系数 (m²/d)"
                        rules={[{ required: true, message: '请输入' }]}
                      >
                        <InputNumber
                          min={0.01}
                          max={1000}
                          step={0.1}
                          className="w-full"
                          size="large"
                        />
                      </Form.Item>
                    </Col>
                    <Col xs={24} sm={8}>
                      <Form.Item
                        name="molecularDiffusion"
                        label="分子扩散系数 (m²/d)"
                        rules={[{ required: true, message: '请输入' }]}
                      >
                        <InputNumber
                          min={0.00001}
                          max={0.1}
                          step={0.00001}
                          className="w-full"
                          size="large"
                        />
                      </Form.Item>
                    </Col>
                    <Col xs={24} sm={8}>
                      <Form.Item
                        name="convergenceCriteria"
                        label="收敛标准"
                        rules={[{ required: true, message: '请输入' }]}
                      >
                        <InputNumber
                          min={0.0001}
                          max={0.1}
                          step={0.0001}
                          className="w-full"
                          size="large"
                        />
                      </Form.Item>
                    </Col>
                  </Row>

                  <Form.Item
                    name="maxIterations"
                    label="最大迭代次数"
                    rules={[{ required: true, message: '请输入' }]}
                  >
                    <InputNumber
                      min={100}
                      max={10000}
                      step={100}
                      className="w-full"
                      size="large"
                    />
                  </Form.Item>

                  <div className="flex justify-between pt-4">
                    <Button size="large" onClick={() => setCurrentStep(2)}>
                      上一步
                    </Button>
                    <Space>
                      <Button
                        icon={<SaveOutlined />}
                        size="large"
                        htmlType="submit"
                        loading={submitting}
                      >
                        保存任务
                      </Button>
                      <Button
                        type="primary"
                        icon={<PlayCircleOutlined />}
                        size="large"
                        onClick={handleCreateAndStart}
                        loading={submitting}
                      >
                        保存并启动模拟
                      </Button>
                    </Space>
                  </div>
                </div>
              )}
            </Form>
          </Spin>
        </Card>
      </div>
    </div>
  );
};

export default SimulationCreatePage;
