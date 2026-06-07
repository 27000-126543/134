import React from 'react';
import { motion } from 'framer-motion';
import { Card, Space, Typography, Progress, Tag, Tooltip, Button, Alert } from 'antd';
import {
  Scale,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Info,
  RefreshCw,
  ArrowRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { WARNING_COLORS } from '@/config/colors';
import type { MassBalanceReport } from '@/types/simulation.types';

const { Text, Title } = Typography;

export interface QualityBalanceIndicatorProps {
  report: MassBalanceReport;
  threshold?: number;
  onRefresh?: () => Promise<void>;
  onViewDetails?: () => void;
  showTrend?: boolean;
  compact?: boolean;
  className?: string;
}

export interface BalanceItem {
  name: string;
  inflow: number;
  outflow: number;
  storage: number;
  unit: string;
  error: number;
  errorPercent: number;
}

const formatValue = (value: number, decimals = 4): string => {
  if (Math.abs(value) >= 1e6 || (Math.abs(value) < 1e-3 && value !== 0)) {
    return value.toExponential(decimals);
  }
  return value.toFixed(decimals);
};

export default function QualityBalanceIndicator({
  report,
  threshold = 1.0,
  onRefresh,
  onViewDetails,
  showTrend = true,
  compact = false,
  className,
}: QualityBalanceIndicatorProps) {
  const totalInflow = report.massIn;
  const totalOutflow = report.massOut;
  const storageChange = report.massStored;
  const massError = report.massIn - report.massOut - report.massStored;
  const relativeError = report.errorPercentage;

  const isWithinThreshold = Math.abs(relativeError) <= threshold;
  const errorLevel: 'excellent' | 'good' | 'warning' | 'danger' =
    Math.abs(relativeError) <= 0.5 ? 'excellent' :
    Math.abs(relativeError) <= 1.0 ? 'good' :
    Math.abs(relativeError) <= 5.0 ? 'warning' : 'danger';

  const levelConfig = {
    excellent: {
      color: '#27AE60',
      bgClass: 'bg-green-500/20',
      textClass: 'text-green-400',
      label: '优秀',
      icon: <CheckCircle2 size={18} />,
    },
    good: {
      color: '#3498DB',
      bgClass: 'bg-blue-500/20',
      textClass: 'text-blue-400',
      label: '良好',
      icon: <CheckCircle2 size={18} />,
    },
    warning: {
      color: '#F39C12',
      bgClass: 'bg-yellow-500/20',
      textClass: 'text-yellow-400',
      label: '警告',
      icon: <AlertTriangle size={18} />,
    },
    danger: {
      color: '#E74C3C',
      bgClass: 'bg-red-500/20',
      textClass: 'text-red-400',
      label: '危险',
      icon: <XCircle size={18} />,
    },
  };

  const currentLevel = levelConfig[errorLevel];

  const balanceItems: BalanceItem[] = [
    {
      name: '总质量',
      inflow: totalInflow,
      outflow: totalOutflow,
      storage: storageChange,
      unit: 'kg',
      error: massError,
      errorPercent: relativeError,
    },
  ];

  if (compact) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
        className={cn(
          'p-4 rounded-xl border bg-dark-800',
          isWithinThreshold ? 'border-dark-700' : 'border-red-500/30',
          className
        )}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className={cn('w-10 h-10 rounded-xl flex items-center justify-center', currentLevel.bgClass)}
              style={{ color: currentLevel.color }}
            >
              <Scale size={18} />
            </div>
            <div>
              <Text className="text-dark-300 text-xs block">质量平衡误差</Text>
              <div className="flex items-center gap-1">
                <Text className={cn('text-xl font-bold', currentLevel.textClass)}>
                  {relativeError >= 0 ? '+' : ''}{formatValue(relativeError, 2)}%
                </Text>
                <Tag color={errorLevel === 'excellent' ? 'success' : errorLevel === 'good' ? 'blue' : errorLevel === 'warning' ? 'warning' : 'error'} className="m-0">
                  {currentLevel.label}
                </Tag>
              </div>
            </div>
          </div>
          {onRefresh && (
            <Tooltip title="刷新">
              <Button
                type="text"
                icon={<RefreshCw size={16} />}
                onClick={onRefresh}
                className="text-dark-300 p-0 h-auto"
              />
            </Tooltip>
          )}
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className={cn('w-full', className)}
    >
      <Card
        className={cn(
          'bg-dark-800 border-dark-700',
          !isWithinThreshold && 'border-l-4 border-l-red-500'
        )}
        title={
          <div className="flex items-center justify-between">
            <Space>
              <div
                className={cn('w-10 h-10 rounded-xl flex items-center justify-center', currentLevel.bgClass)}
                style={{ color: currentLevel.color }}
              >
                <Scale size={20} />
              </div>
              <div>
                <Title level={5} className="!m-0 !text-white">
                  质量平衡监测
                </Title>
                <Text type="secondary" className="text-xs">
                  阈值: ±{threshold}%
                </Text>
              </div>
            </Space>
            <Space>
              <Tag color={errorLevel === 'excellent' ? 'success' : errorLevel === 'good' ? 'blue' : errorLevel === 'warning' ? 'warning' : 'error'} className="m-0">
                {currentLevel.label}
              </Tag>
              {onRefresh && (
                <Tooltip title="刷新">
                  <Button
                    type="text"
                    icon={<RefreshCw size={16} />}
                    onClick={onRefresh}
                    className="text-dark-300 p-0 h-auto"
                  />
                </Tooltip>
              )}
            </Space>
          </div>
        }
        extra={
          <Text type="secondary" className="text-xs">
            质量平衡监测
          </Text>
        }
      >
        <div className="mb-6">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span
                className={cn(
                  'flex items-center justify-center w-6 h-6 rounded-full',
                  currentLevel.bgClass
                )}
                style={{ color: currentLevel.color }}
              >
                {currentLevel.icon}
              </span>
              <Text className="text-dark-200 font-medium">相对误差</Text>
              <Tooltip title="相对误差 = |(流入 - 流出 - 储存变化) / 流入| × 100%">
                <Info size={12} className="text-dark-400" />
              </Tooltip>
            </div>
            <div className="flex items-center gap-2">
              <Text className={cn('text-2xl font-bold', currentLevel.textClass)}>
                {relativeError >= 0 ? '+' : ''}{formatValue(relativeError, 2)}%
              </Text>
            </div>
          </div>

          <div className="relative">
            <Progress
              percent={Math.min(100, Math.abs(relativeError) / threshold * 50)}
              showInfo={false}
              size="small"
              strokeColor={currentLevel.color}
              trailColor="#1f2937"
            />
            <div
              className="absolute top-0 bottom-0 w-0.5 bg-red-500"
              style={{ left: `${threshold * 10}%` }}
            />
            <div className="flex justify-between mt-1">
              <Text type="secondary" className="text-xs">0%</Text>
              <Text type="secondary" className="text-xs">阈值 {threshold}%</Text>
              <Text type="secondary" className="text-xs">{threshold * 2}%</Text>
            </div>
          </div>
        </div>

        {!isWithinThreshold && (
          <Alert
            type="error"
            showIcon
            message="质量平衡误差超出阈值"
            description="当前计算结果可能存在精度问题，建议检查网格分辨率、时间步长或边界条件设置"
            className="mb-4 bg-dark-900 border border-red-500/30"
          />
        )}

        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="bg-dark-900 rounded-xl p-4 text-center">
            <div className="flex items-center justify-center gap-1 mb-2">
              <TrendingDown size={14} className="text-green-400" />
              <Text type="secondary" className="text-xs">总流入</Text>
            </div>
            <Text className="text-lg font-bold text-green-400 block">
              {formatValue(totalInflow)}
            </Text>
            <Text type="secondary" className="text-xs">kg</Text>
          </div>

          <div className="bg-dark-900 rounded-xl p-4 text-center">
            <div className="flex items-center justify-center gap-1 mb-2">
              <Scale size={14} className="text-yellow-400" />
              <Text type="secondary" className="text-xs">储存变化</Text>
            </div>
            <Text className={cn('text-lg font-bold block', storageChange >= 0 ? 'text-yellow-400' : 'text-red-400')}>
              {storageChange >= 0 ? '+' : ''}{formatValue(storageChange)}
            </Text>
            <Text type="secondary" className="text-xs">kg</Text>
          </div>

          <div className="bg-dark-900 rounded-xl p-4 text-center">
            <div className="flex items-center justify-center gap-1 mb-2">
              <TrendingUp size={14} className="text-red-400" />
              <Text type="secondary" className="text-xs">总流出</Text>
            </div>
            <Text className="text-lg font-bold text-red-400 block">
              {formatValue(totalOutflow)}
            </Text>
            <Text type="secondary" className="text-xs">kg</Text>
          </div>
        </div>

        <div className="flex items-center justify-center gap-2 mb-6">
          <Text type="secondary" className="text-xs">流入 - 流出 - 储存变化</Text>
          <ArrowRight size={12} className="text-dark-400" />
          <Text type="secondary" className="text-xs">误差</Text>
          <ArrowRight size={12} className="text-dark-400" />
          <Text className={cn('text-sm font-medium', currentLevel.textClass)}>
            {massError >= 0 ? '+' : ''}{formatValue(massError)} kg
          </Text>
        </div>

        {onViewDetails && (
          <div className="flex items-center justify-end pt-4 border-t border-dark-700">
            <Button
              type="link"
              onClick={onViewDetails}
              className="text-primary-400 p-0 h-auto"
            >
              查看详细报告
            </Button>
          </div>
        )}
      </Card>
    </motion.div>
  );
}
