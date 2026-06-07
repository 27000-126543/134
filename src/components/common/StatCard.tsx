import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { cn } from '@/lib/utils';

export type StatCardVariant = 'default' | 'primary' | 'success' | 'warning' | 'danger';
export type StatTrend = 'up' | 'down' | 'neutral';

interface StatCardProps {
  title: string;
  value: string | number;
  icon?: React.ReactNode;
  unit?: string;
  trend?: StatTrend;
  trendValue?: string;
  description?: string;
  variant?: StatCardVariant;
  onClick?: () => void;
  delay?: number;
  className?: string;
}

const variantStyles: Record<StatCardVariant, { bg: string; border: string; iconBg: string; glow?: string }> = {
  default: {
    bg: 'bg-dark-800',
    border: 'border-dark-700',
    iconBg: 'bg-dark-700',
  },
  primary: {
    bg: 'bg-dark-800',
    border: 'border-primary-600/30',
    iconBg: 'bg-primary-600/20',
    glow: 'shadow-glow-primary',
  },
  success: {
    bg: 'bg-dark-800',
    border: 'border-green-500/30',
    iconBg: 'bg-green-500/20',
  },
  warning: {
    bg: 'bg-dark-800',
    border: 'border-yellow-500/30',
    iconBg: 'bg-yellow-500/20',
  },
  danger: {
    bg: 'bg-dark-800',
    border: 'border-red-500/30',
    iconBg: 'bg-red-500/20',
  },
};

const iconColors: Record<StatCardVariant, string> = {
  default: 'text-dark-300',
  primary: 'text-primary-400',
  success: 'text-green-400',
  warning: 'text-yellow-400',
  danger: 'text-red-400',
};

const trendConfig: Record<StatTrend, { icon: React.ReactNode; color: string }> = {
  up: {
    icon: <TrendingUp size={14} />,
    color: 'text-green-400',
  },
  down: {
    icon: <TrendingDown size={14} />,
    color: 'text-red-400',
  },
  neutral: {
    icon: <Minus size={14} />,
    color: 'text-dark-400',
  },
};

export default function StatCard({
  title,
  value,
  icon,
  unit,
  trend,
  trendValue,
  description,
  variant = 'default',
  onClick,
  delay = 0,
  className,
}: StatCardProps) {
  const styles = variantStyles[variant];
  const iconColor = iconColors[variant];

  const formatValue = (val: string | number): string => {
    if (typeof val === 'number') {
      return val.toLocaleString('zh-CN');
    }
    return val;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      whileHover={onClick ? { scale: 1.02, y: -2 } : {}}
      whileTap={onClick ? { scale: 0.98 } : {}}
      onClick={onClick}
      className={cn(
        'relative p-5 rounded-xl border transition-all duration-300',
        styles.bg,
        styles.border,
        styles.glow,
        onClick && 'cursor-pointer hover:shadow-card-hover',
        className
      )}
    >
      <div className="absolute inset-0 rounded-xl bg-gradient-glow opacity-50 pointer-events-none" />

      <div className="relative z-10">
        <div className="flex items-start justify-between mb-4">
          <div className={cn(
            'w-12 h-12 rounded-xl flex items-center justify-center',
            styles.iconBg
          )}>
            {icon && <span className={iconColor}>{icon}</span>}
          </div>

          {trend && trendValue && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: delay + 0.2 }}
              className={cn(
                'flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium',
                trendConfig[trend].color,
                trend !== 'neutral' && 'bg-dark-700/50'
              )}
            >
              {trendConfig[trend].icon}
              <span>{trendValue}</span>
            </motion.div>
          )}
        </div>

        <motion.div
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: delay + 0.1 }}
        >
          <p className="text-sm text-dark-400 mb-1">{title}</p>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-bold text-white">
              {formatValue(value)}
            </span>
            {unit && <span className="text-sm text-dark-400">{unit}</span>}
          </div>
          {description && (
            <p className="text-xs text-dark-500 mt-2">{description}</p>
          )}
        </motion.div>
      </div>
    </motion.div>
  );
}
