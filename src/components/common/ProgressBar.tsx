import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { WARNING_COLORS } from '@/config/colors';

export type ProgressBarVariant = 'default' | 'primary' | 'success' | 'warning' | 'danger' | 'gradient';
export type ProgressBarSize = 'sm' | 'md' | 'lg' | 'xl';

interface ProgressBarProps {
  value: number;
  max?: number;
  label?: string;
  showPercentage?: boolean;
  showValue?: boolean;
  variant?: ProgressBarVariant;
  size?: ProgressBarSize;
  animated?: boolean;
  striped?: boolean;
  indeterminate?: boolean;
  unit?: string;
  className?: string;
  barClassName?: string;
}

const sizeMap: Record<ProgressBarSize, { height: string; fontSize: string }> = {
  sm: { height: 'h-1', fontSize: 'text-xs' },
  md: { height: 'h-2', fontSize: 'text-sm' },
  lg: { height: 'h-3', fontSize: 'text-sm' },
  xl: { height: 'h-4', fontSize: 'text-base' },
};

const variantColors: Record<Exclude<ProgressBarVariant, 'gradient'>, string> = {
  default: 'bg-dark-400',
  primary: 'bg-primary-500',
  success: 'bg-green-500',
  warning: 'bg-yellow-500',
  danger: 'bg-red-500',
};

const gradientColors = {
  primary: 'bg-gradient-primary',
  warning: 'bg-gradient-to-r from-yellow-400 to-orange-500',
  danger: 'bg-gradient-to-r from-red-400 to-red-600',
};

export default function ProgressBar({
  value,
  max = 100,
  label,
  showPercentage = false,
  showValue = false,
  variant = 'primary',
  size = 'md',
  animated = true,
  striped = false,
  indeterminate = false,
  unit = '%',
  className,
  barClassName,
}: ProgressBarProps) {
  const sizes = sizeMap[size];
  const percentage = Math.min(100, Math.max(0, (value / max) * 100));
  const displayPercentage = percentage.toFixed(0);

  const getColorBasedOnPercentage = () => {
    if (percentage >= 90) return 'danger';
    if (percentage >= 70) return 'warning';
    if (percentage >= 50) return 'warning';
    return 'primary';
  };

  const getBarColor = () => {
    if (variant === 'gradient') {
      const colorVariant = getColorBasedOnPercentage();
      return gradientColors[colorVariant as keyof typeof gradientColors] || gradientColors.primary;
    }
    if (variant === 'default') {
      const colorVariant = getColorBasedOnPercentage();
      return variantColors[colorVariant as keyof typeof variantColors] || variantColors.primary;
    }
    return variantColors[variant];
  };

  const getBarAnimation = () => {
    if (indeterminate) {
      return {
        left: ['0%', '100%'],
        x: ['-100%', '0%'],
        transition: {
          repeat: Infinity,
          duration: 1.5,
          ease: 'easeInOut',
        },
      };
    }

    if (animated) {
      return {
        width: `${percentage}%`,
        transition: { duration: 0.8, ease: 'easeOut' },
      };
    }

    return { width: `${percentage}%` };
  };

  return (
    <div className={cn('w-full', className)}>
      {(label || showPercentage || showValue) && (
        <div className="flex items-center justify-between mb-1.5">
          {label && (
            <span className={cn('text-dark-300', sizes.fontSize)}>{label}</span>
          )}
          <div className="flex items-center gap-2">
            {showValue && (
              <span className={cn('text-white font-medium', sizes.fontSize)}>
                {value}
                {unit !== '%' && <span className="text-dark-400 ml-0.5">{unit}</span>}
              </span>
            )}
            {showPercentage && (
              <span className={cn('text-dark-400', sizes.fontSize)}>
                {displayPercentage}%
              </span>
            )}
          </div>
        </div>
      )}

      <div className={cn(
        'relative w-full rounded-full overflow-hidden bg-dark-700',
        sizes.height
      )}>
        {indeterminate ? (
          <motion.div
            className={cn(
              'absolute inset-y-0 w-1/3 rounded-full',
              getBarColor(),
              striped && 'bg-stripes',
              barClassName
            )}
            animate={getBarAnimation()}
          />
        ) : (
          <motion.div
            className={cn(
              'h-full rounded-full relative overflow-hidden',
              getBarColor(),
              striped && 'bg-stripes',
              barClassName
            )}
            initial={{ width: '0%' }}
            animate={getBarAnimation()}
          >
            {striped && (
              <div
                className="absolute inset-0 opacity-30"
                style={{
                  backgroundImage:
                    'linear-gradient(45deg, rgba(255,255,255,0.15) 25%, transparent 25%, transparent 50%, rgba(255,255,255,0.15) 50%, rgba(255,255,255,0.15) 75%, transparent 75%, transparent)',
                  backgroundSize: '1rem 1rem',
                  animation: animated ? 'shimmer 1s linear infinite' : 'none',
                }}
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
          </motion.div>
        )}
      </div>
    </div>
  );
}

export function WarningLevelProgress({
  level,
  value,
  threshold,
  showLabel = true,
  className,
}: {
  level: 'normal' | 'attention' | 'warning' | 'danger';
  value: number;
  threshold: number;
  showLabel?: boolean;
  className?: string;
}) {
  const color = WARNING_COLORS[level];
  const percentage = Math.min(100, (value / threshold) * 100);

  const levelLabels = {
    normal: '正常',
    attention: '关注',
    warning: '警告',
    danger: '危险',
  };

  return (
    <div className={className}>
      {showLabel && (
        <div className="flex items-center justify-between mb-1">
          <span className="text-xs text-dark-400">浓度占比</span>
          <span className="text-xs font-medium" style={{ color }}>
            {levelLabels[level]} · {percentage.toFixed(1)}%
          </span>
        </div>
      )}
      <div className="relative h-2 bg-dark-700 rounded-full overflow-hidden">
        <div className="absolute inset-y-0 left-0 flex">
          <div className="w-[70%] bg-warning-normal/30" />
          <div className="w-[10%] bg-warning-attention/30" />
          <div className="w-[10%] bg-warning-warning/30" />
          <div className="w-[10%] bg-warning-danger/30" />
        </div>
        <motion.div
          className="absolute inset-y-0 left-0 rounded-full"
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          style={{ backgroundColor: color }}
        />
        <div
          className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full border-2 border-white shadow-lg"
          style={{
            left: `${Math.min(percentage, 100)}%`,
            backgroundColor: color,
            transform: `translate(-50%, -50%)`,
          }}
        />
      </div>
    </div>
  );
}
