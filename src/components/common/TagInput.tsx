import React, { useState, useRef, useEffect, KeyboardEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';

export type TagVariant = 'default' | 'primary' | 'success' | 'warning' | 'danger';

interface Tag {
  id: string;
  label: string;
  variant?: TagVariant;
}

interface TagInputProps {
  value: Tag[];
  onChange: (tags: Tag[]) => void;
  placeholder?: string;
  maxTags?: number;
  maxLength?: number;
  disabled?: boolean;
  readOnly?: boolean;
  allowDuplicates?: boolean;
  variant?: TagVariant;
  onTagAdd?: (tag: string) => void;
  onTagRemove?: (tag: Tag) => void;
  suggestions?: string[];
  className?: string;
  inputClassName?: string;
  tagClassName?: string;
}

const variantStyles: Record<TagVariant, { bg: string; text: string; border: string }> = {
  default: {
    bg: 'bg-dark-700',
    text: 'text-dark-200',
    border: 'border-dark-600',
  },
  primary: {
    bg: 'bg-primary-600/20',
    text: 'text-primary-400',
    border: 'border-primary-600/30',
  },
  success: {
    bg: 'bg-green-500/20',
    text: 'text-green-400',
    border: 'border-green-500/30',
  },
  warning: {
    bg: 'bg-yellow-500/20',
    text: 'text-yellow-400',
    border: 'border-yellow-500/30',
  },
  danger: {
    bg: 'bg-red-500/20',
    text: 'text-red-400',
    border: 'border-red-500/30',
  },
};

const tagVariants = {
  hidden: { opacity: 0, scale: 0.8, x: -10 },
  visible: { opacity: 1, scale: 1, x: 0 },
  exit: { opacity: 0, scale: 0.8, x: 10 },
};

export default function TagInput({
  value = [],
  onChange,
  placeholder = '输入标签后按回车添加...',
  maxTags,
  maxLength = 50,
  disabled = false,
  readOnly = false,
  allowDuplicates = false,
  variant = 'default',
  onTagAdd,
  onTagRemove,
  suggestions = [],
  className,
  inputClassName,
  tagClassName,
}: TagInputProps) {
  const [inputValue, setInputValue] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const filteredSuggestions = suggestions.filter(
    (s) =>
      s.toLowerCase().includes(inputValue.toLowerCase()) &&
      !value.some((v) => v.label.toLowerCase() === s.toLowerCase())
  );

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
        setHighlightedIndex(-1);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const canAdd = () => {
    if (!inputValue.trim()) return false;
    if (maxTags && value.length >= maxTags) return false;
    if (!allowDuplicates && value.some((v) => v.label.toLowerCase() === inputValue.trim().toLowerCase())) {
      return false;
    }
    return true;
  };

  const addTag = (label?: string) => {
    const tagLabel = label || inputValue.trim();
    if (!tagLabel) return;
    if (maxTags && value.length >= maxTags) return;
    if (!allowDuplicates && value.some((v) => v.label.toLowerCase() === tagLabel.toLowerCase())) {
      return;
    }

    const newTag: Tag = {
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      label: tagLabel,
      variant,
    };

    onChange([...value, newTag]);
    setInputValue('');
    setShowSuggestions(false);
    setHighlightedIndex(-1);
    onTagAdd?.(tagLabel);
  };

  const removeTag = (tagToRemove: Tag) => {
    onChange(value.filter((t) => t.id !== tagToRemove.id));
    onTagRemove?.(tagToRemove);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (showSuggestions && highlightedIndex >= 0 && filteredSuggestions[highlightedIndex]) {
        addTag(filteredSuggestions[highlightedIndex]);
      } else if (canAdd()) {
        addTag();
      }
    } else if (e.key === 'Backspace' && !inputValue && value.length > 0) {
      removeTag(value[value.length - 1]);
    } else if (e.key === 'ArrowDown' && filteredSuggestions.length > 0) {
      e.preventDefault();
      setShowSuggestions(true);
      setHighlightedIndex((prev) => (prev + 1) % filteredSuggestions.length);
    } else if (e.key === 'ArrowUp' && filteredSuggestions.length > 0) {
      e.preventDefault();
      setShowSuggestions(true);
      setHighlightedIndex((prev) => (prev - 1 + filteredSuggestions.length) % filteredSuggestions.length);
    } else if (e.key === 'Escape') {
      setShowSuggestions(false);
      setHighlightedIndex(-1);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    if (newValue.length <= maxLength) {
      setInputValue(newValue);
      setShowSuggestions(newValue.length > 0 && filteredSuggestions.length > 0);
      setHighlightedIndex(-1);
    }
  };

  const isMaxed = maxTags && value.length >= maxTags;

  return (
    <div ref={containerRef} className="relative">
      <div
        className={cn(
          'flex flex-wrap gap-2 p-3 bg-dark-800 border border-dark-600 rounded-xl min-h-[48px] transition-colors focus-within:border-primary-500 focus-within:ring-2 focus-within:ring-primary-500/20',
          disabled && 'opacity-50 cursor-not-allowed',
          className
        )}
        onClick={() => !disabled && !readOnly && inputRef.current?.focus()}
      >
        <AnimatePresence>
          {value.map((tag, index) => {
            const styles = variantStyles[tag.variant || variant];
            return (
              <motion.span
                key={tag.id}
                variants={tagVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                transition={{ duration: 0.2, delay: index * 0.03 }}
                className={cn(
                  'inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-sm border',
                  styles.bg,
                  styles.text,
                  styles.border,
                  tagClassName
                )}
              >
                <span className="max-w-[150px] truncate">{tag.label}</span>
                {!disabled && !readOnly && (
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      removeTag(tag);
                    }}
                    className="p-0.5 rounded hover:bg-white/10 transition-colors"
                  >
                    <X size={14} />
                  </motion.button>
                )}
              </motion.span>
            );
          })}
        </AnimatePresence>

        {!disabled && !readOnly && !isMaxed && (
          <input
            ref={inputRef}
            type="text"
            value={inputValue}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            onFocus={() => inputValue && filteredSuggestions.length > 0 && setShowSuggestions(true)}
            placeholder={value.length === 0 ? placeholder : ''}
            className={cn(
              'flex-1 min-w-[120px] bg-transparent outline-none text-sm text-white placeholder-dark-500',
              inputClassName
            )}
          />
        )}

        {isMaxed && (
          <span className="text-xs text-dark-500 py-1">
            已达到最大标签数 ({maxTags})
          </span>
        )}
      </div>

      <AnimatePresence>
        {showSuggestions && filteredSuggestions.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="absolute z-50 w-full mt-2 bg-dark-800 border border-dark-600 rounded-xl shadow-card-dark overflow-hidden"
          >
            <div className="py-1 max-h-48 overflow-y-auto">
              {filteredSuggestions.map((suggestion, index) => (
                <motion.button
                  key={suggestion}
                  whileHover={{ backgroundColor: 'rgba(62, 146, 204, 0.1)' }}
                  onClick={() => addTag(suggestion)}
                  className={cn(
                    'w-full flex items-center gap-2 px-4 py-2 text-sm text-left transition-colors',
                    highlightedIndex === index
                      ? 'bg-primary-600/20 text-primary-400'
                      : 'text-dark-200 hover:text-white'
                  )}
                >
                  <Plus size={14} className="text-dark-400" />
                  <span>{suggestion}</span>
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function Tag({
  label,
  variant = 'default',
  onRemove,
  className,
}: {
  label: string;
  variant?: TagVariant;
  onRemove?: () => void;
  className?: string;
}) {
  const styles = variantStyles[variant];

  return (
    <motion.span
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className={cn(
        'inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs border',
        styles.bg,
        styles.text,
        styles.border,
        className
      )}
    >
      <span>{label}</span>
      {onRemove && (
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={onRemove}
          className="p-0.5 rounded hover:bg-white/10 transition-colors"
        >
          <X size={12} />
        </motion.button>
      )}
    </motion.span>
  );
}
