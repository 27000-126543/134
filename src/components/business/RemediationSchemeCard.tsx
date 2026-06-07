import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Card, Button, Space, Typography, Tag, Table, Tooltip, Progress, Badge, Divider } from 'antd';
import {
  Droplets,
  ArrowUpRight,
  ArrowDownRight,
  Minus,
  MapPin,
  Clock,
  DollarSign,
  TrendingDown,
  BarChart3,
  ChevronDown,
  ChevronUp,
  Zap,
  Award,
  Eye,
  Download,
  Settings2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { RemediationScheme, ExtractionWell, InjectionWell, TreatmentFacility, SchemeMetrics } from '@/types/simulation.types';

const { Text, Title } = Typography;

export interface RemediationSchemeCardProps {
  scheme: RemediationScheme;
  onViewDetails?: (scheme: RemediationScheme) => void;
  onExport?: (scheme: RemediationScheme) => void;
  onOptimize?: (scheme: RemediationScheme) => void;
  onApply?: (scheme: RemediationScheme) => void;
  showComparison?: boolean;
  baselineMetrics?: SchemeMetrics;
  compact?: boolean;
  className?: string;
}

const formatNumber = (num: number, decimals = 2): string => {
  return num.toLocaleString('zh-CN', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
};

const formatCost = (cost: number): string => {
  if (cost >= 10000) {
    return `${(cost / 10000).toFixed(2)} 万元`;
  }
  return `${cost.toFixed(2)} 元`;
};

const formatDuration = (days: number): string => {
  if (days >= 365) {
    return `${(days / 365).toFixed(1)} 年`;
  }
  if (days >= 30) {
    return `${(days / 30).toFixed(1)} 月`;
  }
  return `${days} 天`;
};

export default function RemediationSchemeCard({
  scheme,
  onViewDetails,
  onExport,
  onOptimize,
  onApply,
  showComparison = false,
  baselineMetrics,
  compact = false,
  className,
}: RemediationSchemeCardProps) {
  const [expanded, setExpanded] = useState(false);

  const getMetricChange = (current: number, baseline?: number): { value: number; improved: boolean; icon: React.ReactNode } => {
    if (!baseline || baseline === 0) {
      return { value: 0, improved: true, icon: <Minus size={14} /> };
    }
    const change = ((current - baseline) / baseline) * 100;
    const improved = change < 0;
    return {
      value: Math.abs(change),
      improved,
      icon: improved ? <ArrowDownRight size={14} /> : <ArrowUpRight size={14} />,
    };
  };

  const renderMetricItem = (
    label: string,
    value: string,
    unit: string,
    current: number,
    baseline?: number,
    colorClass = 'text-primary-400'
  ) => {
    const change = getMetricChange(current, baseline);

    return (
      <div className="bg-dark-900 rounded-xl p-3">
        <div className="flex items-center gap-1 mb-1">
          <Text type="secondary" className="text-xs">
            {label}
          </Text>
          {showComparison && baseline !== undefined && (
            <span
              className={cn(
                'text-xs flex items-center gap-0.5',
                change.improved ? 'text-green-400' : 'text-red-400'
              )}
            >
              {change.icon}
              {formatNumber(change.value)}%
            </span>
          )}
        </div>
        <div className="flex items-baseline gap-1">
          <Text className={cn('text-lg font-bold', colorClass)}>{value}</Text>
          <Text type="secondary" className="text-xs">
            {unit}
          </Text>
        </div>
      </div>
    );
  };

  const wellColumns = [
    {
      title: '名称',
      dataIndex: 'name',
      key: 'name',
      render: (text: string) => <Text className="text-dark-200 text-sm">{text}</Text>,
    },
    {
      title: '位置',
      key: 'location',
      render: (_, record: ExtractionWell | InjectionWell) => (
        <Text className="text-dark-300 text-xs font-mono">
          ({record.location.x.toFixed(1)}, {record.location.y.toFixed(1)}, {record.location.z.toFixed(1)})
        </Text>
      ),
    },
    {
      title: '流量',
      key: 'rate',
      render: (_, record: ExtractionWell | InjectionWell) => {
        const rate = 'pumpingRate' in record ? record.pumpingRate : record.injectionRate;
        return (
          <Text className="text-dark-200 text-sm">
            {formatNumber(rate)} m³/d
          </Text>
        );
      },
    },
  ];

  const facilityColumns = [
    {
      title: '名称',
      dataIndex: 'name',
      key: 'name',
      render: (text: string) => <Text className="text-dark-200 text-sm">{text}</Text>,
    },
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      render: (text: string) => <Tag className="m-0">{text}</Tag>,
    },
    {
      title: '处理能力',
      key: 'capacity',
      render: (_, record: TreatmentFacility) => (
        <Text className="text-dark-200 text-sm">{formatNumber(record.capacity)} m³/d</Text>
      ),
    },
    {
      title: '效率',
      key: 'efficiency',
      render: (_, record: TreatmentFacility) => (
        <Progress
          percent={record.efficiency * 100}
          size="small"
          showInfo={false}
          strokeColor="#27AE60"
          trailColor="#1f2937"
        />
      ),
    },
  ];

  if (compact) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        whileHover={{ scale: 1.01 }}
        className={cn(
          'p-4 rounded-xl border border-dark-700 bg-dark-800 cursor-pointer',
          scheme.isOptimal && 'border-primary-500/50',
          className
        )}
        onClick={() => onViewDetails?.(scheme)}
      >
        <div className="flex items-center justify-between mb-3">
          <Space>
            <div className="w-10 h-10 rounded-xl bg-primary-500/20 flex items-center justify-center">
              <Zap size={18} className="text-primary-400" />
            </div>
            <div>
              <Text className="text-white font-medium block">{scheme.name}</Text>
              <Text type="secondary" className="text-xs">v{scheme.version}</Text>
            </div>
          </Space>
          {scheme.isOptimal && (
            <Tag color="gold" icon={<Award size={12} />} className="m-0">
              最优方案
            </Tag>
          )}
        </div>

        <div className="grid grid-cols-3 gap-2 text-center">
          <div>
            <Text type="secondary" className="text-xs block">修复时间</Text>
            <Text className="text-dark-200 text-sm font-medium">{formatDuration(scheme.estimatedDuration)}</Text>
          </div>
          <div>
            <Text type="secondary" className="text-xs block">预计成本</Text>
            <Text className="text-dark-200 text-sm font-medium">{formatCost(scheme.estimatedCost)}</Text>
          </div>
          <div>
            <Text type="secondary" className="text-xs block">去除率</Text>
            <Text className="text-green-400 text-sm font-medium">
              {formatNumber(Object.values(scheme.metrics.contaminantReduction)[0] * 100)}%
            </Text>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      whileHover={{ y: -2 }}
      className={cn('w-full', className)}
    >
      <Card
        className={cn(
          'bg-dark-800 border-dark-700',
          scheme.isOptimal && 'border-l-4 border-l-yellow-500'
        )}
        title={
          <div className="flex items-center justify-between">
            <Space>
              <div className="w-10 h-10 rounded-xl bg-primary-500/20 flex items-center justify-center">
                <Zap size={20} className="text-primary-400" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <Title level={5} className="!m-0 !text-white">
                    {scheme.name}
                  </Title>
                  <Tag className="m-0">v{scheme.version}</Tag>
                  {scheme.isOptimal && (
                    <Tag color="gold" icon={<Award size={12} />} className="m-0">
                      最优方案
                    </Tag>
                  )}
                </div>
                <Text type="secondary" className="text-xs">
                  方案ID: {scheme.id}
                </Text>
              </div>
            </Space>
            <Space>
              <Badge count={`${scheme.extractionWells.length} 抽`} size="small" />
              <Badge count={`${scheme.injectionWells.length} 注`} size="small" />
              <Badge count={`${scheme.treatmentFacilities.length} 处`} size="small" />
            </Space>
          </div>
        }
        extra={
          <Text type="secondary" className="text-xs">
            <Clock size={12} className="inline mr-1" />
            创建于 {new Date(scheme.createdAt).toLocaleDateString('zh-CN')}
          </Text>
        }
      >
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
          {renderMetricItem(
            '预计修复时间',
            formatDuration(scheme.estimatedDuration),
            '',
            scheme.estimatedDuration,
            baselineMetrics?.complianceTime,
            'text-primary-400'
          )}
          {renderMetricItem(
            '预计成本',
            formatCost(scheme.estimatedCost),
            '',
            scheme.estimatedCost,
            undefined,
            'text-yellow-400'
          )}
          {renderMetricItem(
            '去除质量',
            formatNumber(scheme.metrics.massExtracted),
            'kg',
            scheme.metrics.massExtracted,
            baselineMetrics?.massExtracted,
            'text-green-400'
          )}
          {renderMetricItem(
            '单位去除成本',
            formatNumber(scheme.metrics.costPerKgRemoved),
            '元/kg',
            scheme.metrics.costPerKgRemoved,
            baselineMetrics?.costPerKgRemoved,
            'text-red-400'
          )}
        </div>

        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="bg-dark-900 rounded-xl p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <TrendingDown size={16} className="text-green-400" />
                <Text className="text-dark-200 text-sm font-medium">污染物去除率</Text>
              </div>
            </div>
            <Space direction="vertical" className="w-full" size="small">
              {Object.entries(scheme.metrics.contaminantReduction).map(([name, value]) => {
                const baseline = baselineMetrics?.contaminantReduction[name];
                const change = baseline ? ((value - baseline) / baseline) * 100 : 0;
                return (
                  <div key={name}>
                    <div className="flex items-center justify-between mb-1">
                      <Text className="text-dark-300 text-xs">{name}</Text>
                      <div className="flex items-center gap-2">
                        {showComparison && baseline !== undefined && (
                          <span className={cn(
                            'text-xs',
                            change > 0 ? 'text-green-400' : 'text-red-400'
                          )}>
                            {change > 0 ? '+' : ''}{formatNumber(change)}%
                          </span>
                        )}
                        <Text className="text-dark-200 text-sm font-medium">
                          {formatNumber(value * 100)}%
                        </Text>
                      </div>
                    </div>
                    <Progress
                      percent={value * 100}
                      size="small"
                      showInfo={false}
                      strokeColor="#27AE60"
                      trailColor="#1f2937"
                    />
                  </div>
                );
              })}
            </Space>
          </div>

          <div className="bg-dark-900 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-3">
              <BarChart3 size={16} className="text-primary-400" />
              <Text className="text-dark-200 text-sm font-medium">关键指标</Text>
            </div>
            <Space direction="vertical" className="w-full" size="middle">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <Text className="text-dark-300 text-xs">羽流面积缩减</Text>
                  <Text className="text-dark-200 text-sm font-medium">
                    {formatNumber(scheme.metrics.plumeAreaReduction * 100)}%
                  </Text>
                </div>
                <Progress
                  percent={scheme.metrics.plumeAreaReduction * 100}
                  size="small"
                  showInfo={false}
                  strokeColor="#3E92CC"
                  trailColor="#1f2937"
                />
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <Text className="text-dark-300 text-xs">浓度峰值降低</Text>
                  <Text className="text-dark-200 text-sm font-medium">
                    {formatNumber(scheme.metrics.concentrationPeakReduction * 100)}%
                  </Text>
                </div>
                <Progress
                  percent={scheme.metrics.concentrationPeakReduction * 100}
                  size="small"
                  showInfo={false}
                  strokeColor="#9B59B6"
                  trailColor="#1f2937"
                />
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <Text className="text-dark-300 text-xs">达标时间</Text>
                  <Text className="text-dark-200 text-sm font-medium">
                    {formatDuration(scheme.metrics.complianceTime)}
                  </Text>
                </div>
                <Progress
                  percent={Math.min(100, (scheme.metrics.complianceTime / 3650) * 100)}
                  size="small"
                  showInfo={false}
                  strokeColor="#F39C12"
                  trailColor="#1f2937"
                />
              </div>
            </Space>
          </div>
        </div>

        <Button
          type="text"
          size="small"
          onClick={() => setExpanded(!expanded)}
          className="text-dark-400 p-0 h-auto mb-3"
        >
          <Space>
            {expanded ? '收起详情' : '展开井位与设施信息'}
            {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </Space>
        </Button>

        {expanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="space-y-4"
          >
            {scheme.extractionWells.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Droplets size={14} className="text-red-400" />
                  <Text className="text-dark-200 text-sm font-medium">抽水井</Text>
                  <Badge count={scheme.extractionWells.length} size="small" />
                </div>
                <Table
                  size="small"
                  dataSource={scheme.extractionWells}
                  columns={wellColumns}
                  pagination={false}
                  rowKey="id"
                  className="bg-dark-900 rounded-lg overflow-hidden"
                />
              </div>
            )}

            {scheme.injectionWells.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Droplets size={14} className="text-cyan-400" />
                  <Text className="text-dark-200 text-sm font-medium">注水井</Text>
                  <Badge count={scheme.injectionWells.length} size="small" />
                </div>
                <Table
                  size="small"
                  dataSource={scheme.injectionWells}
                  columns={wellColumns}
                  pagination={false}
                  rowKey="id"
                  className="bg-dark-900 rounded-lg overflow-hidden"
                />
              </div>
            )}

            {scheme.treatmentFacilities.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Settings2 size={14} className="text-purple-400" />
                  <Text className="text-dark-200 text-sm font-medium">处理设施</Text>
                  <Badge count={scheme.treatmentFacilities.length} size="small" />
                </div>
                <Table
                  size="small"
                  dataSource={scheme.treatmentFacilities}
                  columns={facilityColumns}
                  pagination={false}
                  rowKey="id"
                  className="bg-dark-900 rounded-lg overflow-hidden"
                />
              </div>
            )}
          </motion.div>
        )}

        <Divider className="my-4 border-dark-700" />

        <div className="flex items-center justify-between">
          <Text type="secondary" className="text-xs">
            关联任务ID: {scheme.taskId}
          </Text>
          <div className="flex items-center gap-2">
            {onViewDetails && (
              <Tooltip title="查看详情">
                <Button
                  type="text"
                  icon={<Eye size={16} />}
                  onClick={() => onViewDetails(scheme)}
                  className="text-dark-300"
                />
              </Tooltip>
            )}
            {onExport && (
              <Tooltip title="导出方案">
                <Button
                  type="text"
                  icon={<Download size={16} />}
                  onClick={() => onExport(scheme)}
                  className="text-dark-300"
                />
              </Tooltip>
            )}
            {onOptimize && (
              <Button
                type="default"
                icon={<Zap size={16} />}
                onClick={() => onOptimize(scheme)}
                className="text-dark-300"
              >
                优化
              </Button>
            )}
            {onApply && (
              <Button
                type="primary"
                onClick={() => onApply(scheme)}
              >
                应用方案
              </Button>
            )}
          </div>
        </div>
      </Card>
    </motion.div>
  );
}
