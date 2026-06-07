import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertTriangle,
  CheckCircle,
  AlertCircle,
  Info,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export type ConfirmDialogType = 'danger' | 'warning' | 'success' | 'info';

interface ConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description?: string;
  type?: ConfirmDialogType;
  confirmText?: string;
  cancelText?: string;
  isLoading?: boolean;
  showCancel?: boolean;
  className?: string;
}

const iconMap: Record<ConfirmDialogType, { icon: React.ReactNode; color: string; bg: string }> = {
  danger: {
    icon: <AlertTriangle size={28} />,
    color: 'text-warning-danger',
    bg: 'bg-warning-danger/10',
  },
  warning: {
    icon: <AlertCircle size={28} />,
    color: 'text-warning-warning',
    bg: 'bg-warning-warning/10',
  },
  success: {
    icon: <CheckCircle size={28} />,
    color: 'text-green-400',
    bg: 'bg-green-500/10',
  },
  info: {
    icon: <Info size={28} />,
    color: 'text-primary-400',
    bg: 'bg-primary-500/10',
  },
};

const confirmButtonColors: Record<ConfirmDialogType, string> = {
  danger: 'bg-warning-danger hover:bg-red-600',
  warning: 'bg-warning-warning hover:bg-orange-600',
  success: 'bg-green-500 hover:bg-green-600',
  info: 'bg-primary-500 hover:bg-primary-600',
};

const backdropVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
  exit: { opacity: 0 },
};

const modalVariants = {
  hidden: { opacity: 0, scale: 0.9, y: 20 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      type: 'spring',
      damping: 25,
      stiffness: 300,
    },
  },
  exit: {
    opacity: 0,
    scale: 0.9,
    y: 20,
    transition: { duration: 0.2 },
  },
};

export default function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  type = 'warning',
  confirmText = '确认',
  cancelText = '取消',
  isLoading = false,
  showCancel = true,
  className,
}: ConfirmDialogProps) {
  const iconConfig = iconMap[type];
  const buttonColor = confirmButtonColors[type];

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  const handleConfirm = () => {
    if (!isLoading) {
      onConfirm();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          variants={backdropVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <motion.div
            className="absolute inset-0 bg-dark-950/80 backdrop-blur-sm"
            onClick={onClose}
          />

          <motion.div
            variants={modalVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className={cn(
              'relative w-full max-w-md bg-dark-800 border border-dark-600 rounded-2xl shadow-card-dark overflow-hidden',
              className
            )}
          >
            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-dark-700 transition-colors text-dark-400 hover:text-white"
            >
              <X size={18} />
            </button>

            <div className="p-6">
              <div className="flex items-start gap-4">
                <motion.div
                  initial={{ scale: 0, rotate: -10 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', delay: 0.1 }}
                  className={cn(
                    'flex-shrink-0 w-14 h-14 rounded-xl flex items-center justify-center',
                    iconConfig.bg
                  )}
                >
                  <span className={iconConfig.color}>{iconConfig.icon}</span>
                </motion.div>

                <div className="flex-1 min-w-0">
                  <motion.h3
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.15 }}
                    className="text-lg font-semibold text-white mb-2"
                  >
                    {title}
                  </motion.h3>
                  {description && (
                    <motion.p
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.2 }}
                      className="text-sm text-dark-400"
                    >
                      {description}
                    </motion.p>
                  )}
                </div>
              </div>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
              className="flex items-center justify-end gap-3 px-6 py-4 bg-dark-800/50 border-t border-dark-700"
            >
              {showCancel && (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={onClose}
                  disabled={isLoading}
                  className="px-5 py-2.5 bg-dark-700 hover:bg-dark-600 text-white rounded-lg transition-colors text-sm font-medium disabled:opacity-50"
                >
                  {cancelText}
                </motion.button>
              )}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleConfirm}
                disabled={isLoading}
                className={cn(
                  'flex items-center gap-2 px-5 py-2.5 text-white rounded-lg transition-colors text-sm font-medium disabled:opacity-50',
                  buttonColor
                )}
              >
                {isLoading && (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                    className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full"
                  />
                )}
                <span>{confirmText}</span>
              </motion.button>
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
