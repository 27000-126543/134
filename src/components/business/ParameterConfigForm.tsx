import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Form,
  Input,
  InputNumber,
  Select,
  DatePicker,
  Card,
  Button,
  Space,
  Typography,
  Divider,
  Row,
  Col,
  Tooltip,
  Switch,
  Slider,
  Alert,
} from 'antd';
import {
  Settings2,
  Ruler,
  Clock,
  Droplets,
  Wind,
  AlertTriangle,
  Save,
  RotateCcw,
  Info,
  Zap,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { SimulationConfig } from '@/types/simulation.types';
import dayjs from 'dayjs';

const { Text, Title } = Typography;
const { RangePicker } = DatePicker;
const { Option } = Select;

export interface ParameterConfigFormProps {
  initialValues?: Partial<SimulationConfig>;
  onSubmit: (values: SimulationConfig) => Promise<void>;
  onReset?: () => void;
  onChange?: (values: Partial<SimulationConfig>) => void;
  disabled?: boolean;
  showAdvanced?: boolean;
  className?: string;
}

interface FormFieldConfig {
  name: string;
  label: string;
  unit?: string;
  tooltip?: string;
  required?: boolean;
  min?: number;
  max?: number;
  step?: number;
}

const gridResolutionFields: FormFieldConfig[] = [
  { name: 'gridResolution.x', label: 'X方向网格数', unit: '个', tooltip: 'X方向的网格划分数量，影响计算精度', required: true, min: 10, max: 500, step: 1 },
  { name: 'gridResolution.y', label: 'Y方向网格数', unit: '个', tooltip: 'Y方向的网格划分数量，影响计算精度', required: true, min: 10, max: 500, step: 1 },
  { name: 'gridResolution.z', label: 'Z方向网格数', unit: '层', tooltip: 'Z方向的分层数量，影响垂直方向精度', required: true, min: 1, max: 100, step: 1 },
];

const timePeriodFields: FormFieldConfig[] = [
  { name: 'timeStep', label: '时间步长', unit: '天', tooltip: '每个时间步的计算间隔', required: true, min: 0.1, max: 365, step: 0.1 },
];

const flowModelFields: FormFieldConfig[] = [
  { name: 'dispersionCoefficient', label: '弥散系数', unit: 'm²/d', tooltip: '水力弥散系数，控制污染物横向扩散', required: true, min: 0.001, max: 100, step: 0.001 },
  { name: 'molecularDiffusion', label: '分子扩散系数', unit: 'm²/d', tooltip: '分子扩散系数，控制污染物分子扩散', required: true, min: 1e-9, max: 1e-3, step: 1e-9 },
];

const qualityControlFields: FormFieldConfig[] = [
  { name: 'qualityBalanceThreshold', label: '质量平衡阈值', unit: '%', tooltip: '质量平衡误差允许范围', required: true, min: 0.1, max: 10, step: 0.1 },
  { name: 'convergenceCriteria', label: '收敛准则', unit: '-', tooltip: '迭代收敛的残差阈值', required: true, min: 1e-8, max: 1e-3, step: 1e-8 },
  { name: 'maxIterations', label: '最大迭代次数', unit: '次', tooltip: '每个时间步的最大迭代次数', required: true, min: 10, max: 10000, step: 10 },
];

const groupConfig = [
  {
    key: 'grid',
    title: '网格配置',
    icon: <Ruler size={18} />,
    color: '#3E92CC',
    fields: gridResolutionFields,
  },
  {
    key: 'time',
    title: '时间配置',
    icon: <Clock size={18} />,
    color: '#9B59B6',
    fields: timePeriodFields,
  },
  {
    key: 'flow',
    title: '水流模型',
    icon: <Droplets size={18} />,
    color: '#3498DB',
    fields: flowModelFields,
  },
  {
    key: 'quality',
    title: '质量控制',
    icon: <Zap size={18} />,
    color: '#F39C12',
    fields: qualityControlFields,
  },
];

const renderNumberInput = (field: FormFieldConfig, disabled?: boolean) => (
  <Form.Item
    name={field.name.split('.')}
    label={
      <Space>
        {field.label}
        {field.unit && <Text type="secondary" className="text-xs">({field.unit})</Text>}
        {field.tooltip && (
          <Tooltip title={field.tooltip}>
            <Info size={12} className="text-dark-400" />
          </Tooltip>
        )}
      </Space>
    }
    rules={[
      { required: field.required, message: `请输入${field.label}` },
      { type: 'number', min: field.min, max: field.max, message: `${field.label}应在${field.min} - ${field.max}之间` },
    ]}
  >
    <InputNumber
      className="w-full bg-dark-900 border-dark-700"
      min={field.min}
      max={field.max}
      step={field.step}
      disabled={disabled}
      size="middle"
    />
  </Form.Item>
);

export default function ParameterConfigForm({
  initialValues,
  onSubmit,
  onReset,
  onChange,
  disabled = false,
  showAdvanced = true,
  className,
}: ParameterConfigFormProps) {
  const [form] = Form.useForm();

  useEffect(() => {
    if (initialValues) {
      form.setFieldsValue({
        ...initialValues,
        simulationPeriod: initialValues.simulationPeriod ? {
          start: dayjs(initialValues.simulationPeriod.start),
          end: dayjs(initialValues.simulationPeriod.end),
        } : undefined,
      });
    }
  }, [initialValues, form]);

  const handleValuesChange = (_: unknown, allValues: Record<string, unknown>) => {
    if (onChange) {
      const transformedValues: Partial<SimulationConfig> = {
        ...allValues,
        simulationPeriod: allValues.simulationPeriod ? {
          start: (allValues.simulationPeriod as { start: dayjs.Dayjs; end: dayjs.Dayjs }).start.toISOString(),
          end: (allValues.simulationPeriod as { start: dayjs.Dayjs; end: dayjs.Dayjs }).end.toISOString(),
        } : undefined,
      } as Partial<SimulationConfig>;
      onChange(transformedValues);
    }
  };

  const handleSubmit = async (values: Record<string, unknown>) => {
    const transformedValues: SimulationConfig = {
      ...values,
      simulationPeriod: {
        start: (values.simulationPeriod as { start: dayjs.Dayjs; end: dayjs.Dayjs }).start.toISOString(),
        end: (values.simulationPeriod as { start: dayjs.Dayjs; end: dayjs.Dayjs }).end.toISOString(),
      },
    } as SimulationConfig;
    await onSubmit(transformedValues);
  };

  const handleReset = () => {
    form.resetFields();
    onReset?.();
  };

  const isAdvancedField = (fieldName: string): boolean => {
    return fieldName.includes('molecularDiffusion') || fieldName.includes('convergenceCriteria') || fieldName.includes('maxIterations');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className={cn('w-full', className)}
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        onValuesChange={handleValuesChange}
        initialValues={{
          gridResolution: { x: 100, y: 100, z: 10 },
          timeStep: 1,
          flowModel: 'richards',
          transportModel: 'mt3dms',
          dispersionCoefficient: 1.0,
          molecularDiffusion: 1e-9,
          qualityBalanceThreshold: 1.0,
          convergenceCriteria: 1e-6,
          maxIterations: 1000,
        }}
        disabled={disabled}
      >
        <Card
          className="bg-dark-800 border-dark-700 mb-4"
          title={
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary-500/20 flex items-center justify-center">
                <Settings2 size={16} className="text-primary-400" />
              </div>
              <Title level={5} className="!m-0 !text-white">基础配置</Title>
            </div>
          }
        >
          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item
                name={['simulationPeriod']}
                label={
                  <Space>
                    模拟周期
                    <Tooltip title="选择模拟的开始和结束日期">
                      <Info size={12} className="text-dark-400" />
                    </Tooltip>
                  </Space>
                }
                rules={[{ required: true, message: '请选择模拟周期' }]}
              >
                <RangePicker
                  className="w-full bg-dark-900 border-dark-700"
                  showTime
                  size="middle"
                />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item
                name={['flowModel']}
                label={
                  <Space>
                    水流模型
                    <Tooltip title="选择地下水流动计算模型">
                      <Info size={12} className="text-dark-400" />
                    </Tooltip>
                  </Space>
                }
                rules={[{ required: true, message: '请选择水流模型' }]}
              >
                <Select className="w-full bg-dark-900 border-dark-700">
                  <Option value="richards">Richards 方程</Option>
                  <Option value="modflow">MODFLOW</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item
                name={['transportModel']}
                label={
                  <Space>
                    溶质运移模型
                    <Tooltip title="选择污染物迁移计算模型">
                      <Info size={12} className="text-dark-400" />
                    </Tooltip>
                  </Space>
                }
                rules={[{ required: true, message: '请选择溶质运移模型' }]}
              >
                <Select className="w-full bg-dark-900 border-dark-700">
                  <Option value="mt3dms">MT3DMS</Option>
                  <Option value="mt3d">MT3D</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <div className="flex items-center gap-2 mt-6">
                <Form.Item name="autoTimeStep" valuePropName="checked" noStyle>
                  <Switch defaultChecked />
                </Form.Item>
                <Text className="text-dark-300 text-sm">自动调整时间步长</Text>
                <Tooltip title="根据收敛情况自动调整时间步长以提高计算效率">
                  <Info size={12} className="text-dark-400" />
                </Tooltip>
              </div>
            </Col>
          </Row>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {groupConfig.map((group, groupIndex) => (
            <motion.div
              key={group.key}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 * groupIndex }}
            >
              <Card
                className="bg-dark-800 border-dark-700 h-full"
                title={
                  <div className="flex items-center gap-2">
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center"
                      style={{ backgroundColor: `${group.color}20`, color: group.color }}
                    >
                      {group.icon}
                    </div>
                    <Title level={5} className="!m-0 !text-white text-sm">
                      {group.title}
                    </Title>
                  </div>
                }
                size="small"
              >
                {group.key === 'time' && (
                  <div className="mb-4">
                    <div className="flex items-center justify-between mb-2">
                      <Text className="text-dark-300 text-xs">时间步长调节范围</Text>
                      <Text className="text-dark-400 text-xs">0.1 - 30 天</Text>
                    </div>
                    <Form.Item name="timeStepRange" noStyle>
                      <Slider
                        range
                        min={0.1}
                        max={30}
                        step={0.1}
                        defaultValue={[0.1, 30]}
                        tooltip={{ formatter: (value) => `${value} 天` }}
                      />
                    </Form.Item>
                  </div>
                )}

                {group.fields.map((field) => {
                  if (!showAdvanced && isAdvancedField(field.name)) return null;
                  return (
                    <div key={field.name}>
                      {renderNumberInput(field, disabled)}
                    </div>
                  );
                })}

                {!showAdvanced && group.fields.some(f => isAdvancedField(f.name)) && (
                  <Alert
                    type="info"
                    showIcon
                    message="高级参数已隐藏"
                    description="启用显示高级参数可查看更多配置选项"
                    className="bg-dark-900 border-dark-700 mt-2"
                  />
                )}
              </Card>
            </motion.div>
          ))}
        </div>

        <div className="flex items-center justify-between mt-6 pt-4 border-t border-dark-700">
          <Space>
            <AlertTriangle size={16} className="text-yellow-400" />
            <Text type="secondary" className="text-sm">
              参数配置将直接影响模拟结果的精度和计算时间
            </Text>
          </Space>

          <Space>
            {onReset && (
              <Button
                icon={<RotateCcw size={14} />}
                onClick={handleReset}
                disabled={disabled}
              >
                重置
              </Button>
            )}
            <Button
              type="primary"
              htmlType="submit"
              icon={<Save size={14} />}
              disabled={disabled}
            >
              保存配置
            </Button>
          </Space>
        </div>
      </Form>
    </motion.div>
  );
}
