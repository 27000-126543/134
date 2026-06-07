import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import {
  SIMULATION_STATUS_COLORS,
  WARNING_COLORS,
  RISK_LEVEL_COLORS,
} from '@/config/colors';

export type StatusType = 'simulation' | 'warning' | 'approval' | 'risk' | 'custom';

export type WarningLevel = 'normal' | 'attention' | 'warning' | 'danger';
export type ApprovalStatus = 'pending' | 'approved' | 'rejected' | 'reviewing';
export type RiskLevel = 'negligible' | 'low' | 'medium' | 'high' | 'very_high';
export type SimulationStatus = keyof typeof SIMULATION_STATUS_COLORS;

interface StatusBadgeProps {
  type: StatusType;
  status: string;
  label?: string;
  size?: 'sm' | 'md' | 'lg';
  pulse?: boolean;
  className?: string;
  dot?: boolean;
}

const sizeClasses = {
  sm: 'px-2 py-0.5 text-xs',
  md: 'px-2.5 py-1 text-xs',
  lg: 'px-3 py-1.5 text-sm',
};

const dotSizeClasses = {
  sm: 'w-1.5 h-1.5',
  md: 'w-2 h-2',
  lg: 'w-2.5 h-2.5',
};

const approvalColors: Record<ApprovalStatus, { bg: string; text: string; border: string }> = {
  pending: {
    bg: 'bg-yellow-500/10',
    text: 'text-yellow-400',
    border: 'border-yellow-500/30',
  },
  approved: {
    bg: 'bg-green-500/10',
    text: 'text-green-400',
    border: 'border-green-500/30',
  },
  rejected: {
    bg: 'bg-red-500/10',
    text: 'text-red-400',
    border: 'border-red-500/30',
  },
  reviewing: {
    bg: 'bg-blue-500/10',
    text: 'text-blue-400',
    border: 'border-blue-500/30',
  },
};

const approvalLabels: Record<ApprovalStatus, string> = {
  pending: '待审批',
  approved: '已通过',
  rejected: '已拒绝',
  reviewing: '审核中',
};

const warningLabels: Record<WarningLevel, string> = {
  normal: '正常',
  attention: '关注',
  warning: '警告',
  danger: '危险',
};

const riskLabels: Record<RiskLevel, string> = {
  negligible: '可忽略',
  low: '低风险',
  medium: '中风险',
  high: '高风险',
  very_high: '极高风险',
};

const simulationLabels: Record<string, string> = {
  data_upload: '数据上传',
  pending_validation: '等待验证',
  data_preprocessing: '数据预处理',
  mesh_generation: '网格生成',
  flow_computation: '水流计算',
  transport_computation: '溶质运移',
  risk_assessment: '风险评估',
  pending_engineer_verification: '工程师验证',
  pending_supervisor_approval: '主管审批',
  pushed_to_team: '已推送',
  completed: '已完成',
  error_rollback: '错误回滚',
  paused: '已暂停',
  cancelled: '已取消',
};

export default function StatusBadge({
  type,
  status,
  label,
  size = 'md',
  pulse = false,
  className,
  dot = false,
}: StatusBadgeProps) {
  const getColorStyles = () => {
    switch (type) {
      case 'simulation': {
        const color = SIMULATION_STATUS_COLORS[status] || '#6B7280';
        return {
          bg: { backgroundColor: `${color}15` },
          text: { color },
          border: { borderColor: `${color}4D` },
          dotColor: color,
        };
      }
      case 'warning': {
        const level = status as WarningLevel;
        const color = WARNING_COLORS[level] || WARNING_COLORS.normal;
        return {
          bg: { backgroundColor: `${color}15` },
          text: { color },
          border: { borderColor: `${color}4D` },
          dotColor: color,
        };
      }
      case 'approval': {
        const approvalStatus = status as ApprovalStatus;
        const colors = approvalColors[approvalStatus] || approvalColors.pending;
        return {
          bg: null,
          text: null,
          border: null,
          dotColor: '',
          classes: colors,
        };
      }
      case 'risk': {
        const level = status as RiskLevel;
        const color = RISK_LEVEL_COLORS[level] || '#6B7280';
        return {
          bg: { backgroundColor: `${color}15` },
          text: { color },
          border: { borderColor: `${color}4D` },
          dotColor: color,
        };
      }
      case 'custom':
      default:
        return {
          bg: { backgroundColor: 'rgba(107, 114, 128, 0.1)' },
          text: { color: '#9CA3AF' },
          border: { borderColor: 'rgba(107, 114, 128, 0.3)' },
          dotColor: '#6B7280',
        };
    }
  };

  const getLabel = () => {
    if (label) return label;
    switch (type) {
      case 'simulation':
        return simulationLabels[status] || status;
      case 'warning':
        return warningLabels[status as WarningLevel] || status;
      case 'approval':
        return approvalLabels[status as ApprovalStatus] || status;
      case 'risk':
        return riskLabels[status as RiskLevel] || status;
      default:
        return status;
    }
  };

  const styles = getColorStyles();
  const displayLabel = getLabel();

  if (dot) {
    return (
      <div className={cn('flex items-center gap-1.5', className)}>
        <motion.span
          animate={pulse ? { scale: [1, 1.2, 1] } : {}}
          transition={pulse ? { repeat: Infinity, duration: 1.5 } : {}}
          className={cn(
            'rounded-full flex-shrink-0',
            dotSizeClasses[size]
          )}
          style={{ backgroundColor: styles.dotColor }}
        />
        <span className="text-sm text-dark-300">{displayLabel}</span>
      </div>
    );
  }

  return (
    <motion.span
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.2 }}
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border font-medium',
        sizeClasses[size],
        styles.classes?.bg,
        styles.classes?.text,
        styles.classes?.border,
        className
      )}
      style={{
        ...styles.bg,
        ...styles.text,
        ...styles.border,
      }}
    >
      {pulse && (
        <motion.span
          animate={{ scale: [1, 1.5, 1], opacity: [1, 0.3, 1] }}
          transition={{ repeat: Infinity, duration: 1.5 }}
          className={cn('rounded-full', dotSizeClasses[size])}
          style={{ backgroundColor: styles.dotColor }}
        />
      )}
      <span className="leading-none">{displayLabel}</span>
    </motion.span>
  );
}
