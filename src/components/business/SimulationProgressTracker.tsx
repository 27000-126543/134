import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Steps, Tooltip, Progress, Badge, Space, Typography, Button, Card } from 'antd';
import {
  Play,
  Pause,
  RotateCcw,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ChevronRight,
  Activity,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { SIMULATION_STATUS_COLORS } from '@/config/colors';
import type { SimulationStatus, SimulationProgress, LogEntry } from '@/types/simulation.types';

const { Text, Paragraph } = Typography;

export interface SimulationStep {
  key: string;
  title: string;
  description: string;
  status: 'wait' | 'process' | 'finish' | 'error';
  icon?: React.ReactNode;
}

export interface SimulationProgressTrackerProps {
  taskId: string;
  taskName: string;
  status: SimulationStatus;
  progress: SimulationProgress;
  logs?: LogEntry[];
  onPause?: () => Promise<void>;
  onResume?: () => Promise<void>;
  onRollback?: () => Promise<void>;
  onViewDetails?: () => void;
  autoRefresh?: boolean;
  refreshInterval?: number;
  className?: string;
}

const simulationSteps: SimulationStep[] = [
  { key: 'data_preprocessing', title: '数据预处理', description: '数据清洗与格式转换', status: 'wait' },
  { key: 'mesh_generation', title: '网格生成', description: '三维地质网格剖分', status: 'wait' },
  { key: 'flow_computation', title: '水流计算', description: '地下水流动模拟', status: 'wait' },
  { key: 'transport_calculating', title: '溶质运移', description: '污染物迁移扩散计算', status: 'wait' },
  { key: 'risk_assessment', title: '风险评估', description: '健康与生态风险分析', status: 'wait' },
  { key: 'engineer_verifying', title: '工程师验证', description: '结果审核与确认', status: 'wait' },
  { key: 'supervisor_approving', title: '主管审批', description: '最终审批与发布', status: 'wait' },
];

const statusToStepMap: Partial<Record<SimulationStatus, string>> = {
  preprocessing: 'data_preprocessing',
  meshing: 'mesh_generation',
  flow_calculating: 'flow_computation',
  transport_calculating: 'transport_calculating',
  risk_assessing: 'risk_assessment',
  engineer_verifying: 'engineer_verifying',
  supervisor_approving: 'supervisor_approving',
};

export default function SimulationProgressTracker({
  taskId,
  taskName,
  status,
  progress,
  logs = [],
  onPause,
  onResume,
  onRollback,
  onViewDetails,
  autoRefresh = false,
  refreshInterval = 5000,
  className,
}: SimulationProgressTrackerProps) {
  const [isPaused, setIsPaused] = useState(false);
  const [showLogs, setShowLogs] = useState(false);
  const [, setLastUpdate] = useState<number>(Date.now());

  useEffect(() => {
    if (!autoRefresh) return;
    const interval = setInterval(() => {
      setLastUpdate(Date.now());
    }, refreshInterval);
    return () => clearInterval(interval);
  }, [autoRefresh, refreshInterval]);

  const getCurrentStepIndex = (): number => {
    const currentStepKey = statusToStepMap[status];
    if (!currentStepKey) return -1;
    return simulationSteps.findIndex(s => s.key === currentStepKey);
  };

  const getStepStatus = (step: SimulationStep, currentIndex: number): SimulationStep['status'] => {
    const stepIndex = simulationSteps.findIndex(s => s.key === step.key);
    if (status === 'error' || status === 'rollback') {
      return stepIndex <= currentIndex ? 'error' : 'wait';
    }
    if (status === 'completed') return 'finish';
    if (stepIndex < currentIndex) return 'finish';
    if (stepIndex === currentIndex) return 'process';
    return 'wait';
  };

  const formatTimeRemaining = (seconds: number): string => {
    if (seconds <= 0) return '计算中...';
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    if (hours > 0) return `约 ${hours} 小时 ${minutes} 分钟`;
    if (minutes > 0) return `约 ${minutes} 分钟 ${secs} 秒`;
    return `约 ${secs} 秒`;
  };

  const handlePause = async () => {
    if (onPause) {
      await onPause();
      setIsPaused(true);
    }
  };

  const handleResume = async () => {
    if (onResume) {
      await onResume();
      setIsPaused(false);
    }
  };

  const currentIndex = getCurrentStepIndex();
  const statusColor = SIMULATION_STATUS_COLORS[status] || '#6B7280';
  const isRunning = status !== 'completed' && status !== 'error' && status !== 'rollback' && !isPaused;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className={cn('w-full', className)}
    >
      <Card
        className="bg-dark-800 border-dark-700"
        title={
          <div className="flex items-center justify-between">
            <Space>
              <Activity size={20} className="text-primary-400" />
              <span className="text-white font-medium">{taskName}</span>
              <Badge
                status={status === 'error' ? 'error' : status === 'completed' ? 'success' : 'processing'}
                text={<span className="text-dark-300 text-sm">任务ID: {taskId}</span>}
              />
            </Space>
            <Space>
              {isRunning && onPause && (
                <Tooltip title="暂停">
                  <Button
                    type="text"
                    icon={<Pause size={16} />}
                    onClick={handlePause}
                    className="text-dark-300 hover:text-white"
                  />
                </Tooltip>
              )}
              {isPaused && onResume && (
                <Tooltip title="继续">
                  <Button
                    type="text"
                    icon={<Play size={16} />}
                    onClick={handleResume}
                    className="text-green-400 hover:text-green-300"
                  />
                </Tooltip>
              )}
              {(status === 'error' || status === 'rollback') && onRollback && (
                <Tooltip title="回滚">
                  <Button
                    type="text"
                    icon={<RotateCcw size={16} />}
                    onClick={onRollback}
                    className="text-yellow-400 hover:text-yellow-300"
                  />
                </Tooltip>
              )}
              {onViewDetails && (
                <Button
                  type="link"
                  onClick={onViewDetails}
                  className="text-primary-400"
                >
                  查看详情
                </Button>
              )}
            </Space>
          </div>
        }
        extra={
          <Text type="secondary" className="text-xs">
            <Clock size={12} className="inline mr-1" />
            预计剩余: {formatTimeRemaining(progress.estimatedTimeRemaining)}
          </Text>
        }
      >
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <Text className="text-dark-300 text-sm">
              当前阶段: <span style={{ color: statusColor }}>{progress.currentPhase}</span>
            </Text>
            <Text className="text-dark-300 text-sm">
              {progress.currentStep} / {progress.totalSteps} 步骤
            </Text>
          </div>
          <Progress
            percent={Math.round(progress.percentComplete)}
            strokeColor={{
              '0%': '#3E92CC',
              '100%': statusColor,
            }}
            showInfo
            format={(percent) => `${percent}%`}
            size="small"
          />
        </div>

        <div className="mb-4">
          <Steps
            current={currentIndex >= 0 ? currentIndex : 0}
            direction="vertical"
            size="small"
            items={simulationSteps.map((step) => {
              const stepStatus = getStepStatus(step, currentIndex);
              return {
                title: (
                  <div className="flex items-center gap-2">
                    <span className="text-dark-200">{step.title}</span>
                    {stepStatus === 'process' && isRunning && (
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ repeat: Infinity, duration: 2, ease: 'linear' }}
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: statusColor }}
                      />
                    )}
                    {stepStatus === 'error' && (
                      <AlertTriangle size={14} className="text-red-400" />
                    )}
                    {stepStatus === 'finish' && (
                      <CheckCircle2 size={14} className="text-green-400" />
                    )}
                  </div>
                ),
                description: (
                  <Text type="secondary" className="text-xs">
                    {step.description}
                  </Text>
                ),
                status: stepStatus,
              };
            })}
          />
        </div>

        {logs.length > 0 && (
          <div>
            <Button
              type="link"
              size="small"
              onClick={() => setShowLogs(!showLogs)}
              className="text-dark-400 p-0 h-auto"
            >
              <Space>
                {showLogs ? '收起日志' : '展开日志'}
                <ChevronRight
                  size={14}
                  className={cn('transition-transform', showLogs && 'rotate-90')}
                />
              </Space>
            </Button>

            <AnimatePresence>
              {showLogs && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="overflow-hidden"
                >
                  <div className="mt-3 p-3 bg-dark-900 rounded-lg max-h-40 overflow-y-auto">
                    {logs.slice(-10).map((log, index) => (
                      <div key={index} className="flex items-start gap-2 py-1">
                        <span
                          className={cn(
                            'text-xs font-mono px-1.5 py-0.5 rounded',
                            log.level === 'error' && 'bg-red-500/20 text-red-400',
                            log.level === 'warning' && 'bg-yellow-500/20 text-yellow-400',
                            log.level === 'info' && 'bg-blue-500/20 text-blue-400'
                          )}
                        >
                          {log.level.toUpperCase()}
                        </span>
                        <Paragraph
                          className="text-xs text-dark-300 m-0 flex-1"
                          ellipsis={{ rows: 2 }}
                        >
                          {log.message}
                        </Paragraph>
                        <Text type="secondary" className="text-xs font-mono flex-shrink-0">
                          {new Date(log.timestamp).toLocaleTimeString('zh-CN')}
                        </Text>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </Card>
    </motion.div>
  );
}
