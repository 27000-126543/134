import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface ContentProps {
  children: React.ReactNode;
  className?: string;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  scrollable?: boolean;
}

const paddingMap = {
  none: 'p-0',
  sm: 'p-3',
  md: 'p-6',
  lg: 'p-8',
};

export default function Content({
  children,
  className,
  padding = 'md',
  scrollable = true,
}: ContentProps) {
  return (
    <motion.main
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className={cn(
        'flex-1 relative overflow-hidden bg-dark-950',
        scrollable && 'overflow-y-auto',
        paddingMap[padding],
        className
      )}
    >
      <div className="absolute inset-0 bg-gradient-glow pointer-events-none" />
      <div className="relative z-10 h-full">
        {children}
      </div>
    </motion.main>
  );
}
