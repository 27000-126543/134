import React from 'react';
import { motion } from 'framer-motion';
import {
  Database,
  Search,
  FileX,
  AlertCircle,
  PlusCircle,
  RefreshCw,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export type EmptyStateType = 'no-data' | 'no-results' | 'error' | 'empty' | 'custom';

interface EmptyStateProps {
  type?: EmptyStateType;
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
    icon?: React.ReactNode;
  };
  secondaryAction?: {
    label: string;
    onClick: () => void;
  };
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const iconMap: Record<EmptyStateType, React.ReactNode> = {
  'no-data': <Database size={48} />,
  'no-results': <Search size={48} />,
  error: <AlertCircle size={48} />,
  empty: <FileX size={48} />,
  custom: <PlusCircle size={48} />,
};

const sizeMap = {
  sm: { icon: 'w-12 h-12', title: 'text-lg', description: 'text-sm' },
  md: { icon: 'w-16 h-16', title: 'text-xl', description: 'text-sm' },
  lg: { icon: 'w-20 h-20', title: 'text-2xl', description: 'text-base' },
};

const colorMap: Record<EmptyStateType, string> = {
  'no-data': 'text-primary-400',
  'no-results': 'text-dark-400',
  error: 'text-warning-danger',
  empty: 'text-dark-400',
  custom: 'text-secondary-400',
};

export default function EmptyState({
  type = 'empty',
  icon,
  title,
  description,
  action,
  secondaryAction,
  size = 'md',
  className,
}: EmptyStateProps) {
  const sizes = sizeMap[size];
  const color = colorMap[type];
  const displayIcon = icon || iconMap[type];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className={cn(
        'flex flex-col items-center justify-center text-center py-12 px-4',
        className
      )}
    >
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className={cn(
          'mb-6 p-6 rounded-full bg-dark-800/50',
          size === 'sm' && 'p-4',
          size === 'lg' && 'p-8'
        )}
      >
        <div className={cn(sizes.icon, color)}>{displayIcon}</div>
      </motion.div>

      <motion.h3
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4, delay: 0.2 }}
        className={cn('font-semibold text-white mb-2', sizes.title)}
      >
        {title}
      </motion.h3>

      {description && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.3 }}
          className={cn('text-dark-400 max-w-md mb-6', sizes.description)}
        >
          {description}
        </motion.p>
      )}

      {(action || secondaryAction) && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.4 }}
          className="flex items-center gap-3"
        >
          {action && (
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={action.onClick}
              className="flex items-center gap-2 px-4 py-2 bg-primary-600 hover:bg-primary-500 text-white rounded-lg transition-colors"
            >
              {action.icon || <PlusCircle size={18} />}
              <span>{action.label}</span>
            </motion.button>
          )}
          {secondaryAction && (
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={secondaryAction.onClick}
              className="flex items-center gap-2 px-4 py-2 bg-dark-700 hover:bg-dark-600 text-dark-200 rounded-lg transition-colors"
            >
              <RefreshCw size={18} />
              <span>{secondaryAction.label}</span>
            </motion.button>
          )}
        </motion.div>
      )}
    </motion.div>
  );
}
