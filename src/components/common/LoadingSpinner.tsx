import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Droplets } from 'lucide-react';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'default' | 'primary' | 'secondary' | 'white';
  text?: string;
  fullScreen?: boolean;
  className?: string;
}

const sizeMap = {
  sm: { container: 'gap-2', spinner: 'w-5 h-5', text: 'text-sm' },
  md: { container: 'gap-3', spinner: 'w-8 h-8', text: 'text-base' },
  lg: { container: 'gap-4', spinner: 'w-12 h-12', text: 'text-lg' },
  xl: { container: 'gap-6', spinner: 'w-16 h-16', text: 'text-xl' },
};

const colorMap = {
  default: 'border-dark-600 border-t-primary-500',
  primary: 'border-primary-900 border-t-primary-400',
  secondary: 'border-secondary-900 border-t-secondary-400',
  white: 'border-white/20 border-t-white',
};

const spinnerVariants = {
  animate: {
    rotate: 360,
    transition: {
      repeat: Infinity,
      duration: 1,
      ease: 'linear',
    },
  },
};

const pulseVariants = {
  animate: {
    scale: [1, 1.1, 1],
    opacity: [0.7, 1, 0.7],
    transition: {
      repeat: Infinity,
      duration: 1.5,
      ease: 'easeInOut',
    },
  },
};

export default function LoadingSpinner({
  size = 'md',
  variant = 'default',
  text,
  fullScreen = false,
  className,
}: LoadingSpinnerProps) {
  const sizes = sizeMap[size];
  const colors = colorMap[variant];

  if (fullScreen) {
    return (
      <div className="fixed inset-0 bg-dark-950/90 backdrop-blur-sm flex items-center justify-center z-50">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center gap-6"
        >
          <motion.div variants={pulseVariants} animate="animate">
            <div className="w-20 h-20 rounded-full bg-gradient-primary flex items-center justify-center">
              <Droplets size={40} className="text-white" />
            </div>
          </motion.div>
          <div className="flex items-center gap-3">
            <motion.div
              variants={spinnerVariants}
              animate="animate"
              className="w-8 h-8 border-4 rounded-full border-dark-700 border-t-primary-400"
            />
            <span className="text-lg text-dark-300">{text || '加载中...'}</span>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center',
        sizes.container,
        className
      )}
    >
      <motion.div
        variants={spinnerVariants}
        animate="animate"
        className={cn(
          'border-4 rounded-full',
          sizes.spinner,
          colors
        )}
      />
      {text && (
        <motion.span
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className={cn('text-dark-400', sizes.text)}
        >
          {text}
        </motion.span>
      )}
    </div>
  );
}
