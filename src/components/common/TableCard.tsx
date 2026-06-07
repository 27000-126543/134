import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import LoadingSpinner from './LoadingSpinner';
import EmptyState from './EmptyState';

interface TableCardColumn<T> {
  key: keyof T | string;
  title: string;
  render?: (item: T, index: number) => React.ReactNode;
  width?: string;
  align?: 'left' | 'center' | 'right';
  sortable?: boolean;
}

interface TableCardProps<T> {
  columns: TableCardColumn<T>[];
  data: T[];
  isLoading?: boolean;
  rowKey?: keyof T | ((item: T) => string);
  title?: string;
  description?: string;
  actions?: React.ReactNode;
  onRowClick?: (item: T, index: number) => void;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: { label: string; onClick: () => void };
  selectable?: boolean;
  selectedKeys?: string[];
  onSelectionChange?: (keys: string[]) => void;
  pagination?: {
    current: number;
    pageSize: number;
    total: number;
    onChange: (page: number) => void;
  };
  className?: string;
  headerClassName?: string;
  bodyClassName?: string;
}

function TableCard<T extends Record<string, unknown>>({
  columns,
  data,
  isLoading = false,
  rowKey = 'id' as keyof T,
  title,
  description,
  actions,
  onRowClick,
  emptyTitle = '暂无数据',
  emptyDescription,
  emptyAction,
  selectable = false,
  selectedKeys = [],
  onSelectionChange,
  pagination,
  className,
  headerClassName,
  bodyClassName,
}: TableCardProps<T>) {
  const getRowKey = (item: T, index: number): string => {
    if (typeof rowKey === 'function') {
      return rowKey(item);
    }
    return String(item[rowKey] ?? index);
  };

  const handleSelectAll = () => {
    if (!onSelectionChange) return;
    if (selectedKeys.length === data.length) {
      onSelectionChange([]);
    } else {
      onSelectionChange(data.map((item, index) => getRowKey(item, index)));
    }
  };

  const handleSelectRow = (key: string) => {
    if (!onSelectionChange) return;
    if (selectedKeys.includes(key)) {
      onSelectionChange(selectedKeys.filter(k => k !== key));
    } else {
      onSelectionChange([...selectedKeys, key]);
    }
  };

  const isAllSelected = data.length > 0 && selectedKeys.length === data.length;
  const isIndeterminate = selectedKeys.length > 0 && selectedKeys.length < data.length;

  const totalPages = pagination ? Math.ceil(pagination.total / pagination.pageSize) : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className={cn(
        'bg-dark-800 border border-dark-700 rounded-xl overflow-hidden shadow-card-dark',
        className
      )}
    >
      {(title || actions) && (
        <div className={cn(
          'flex items-center justify-between px-6 py-4 border-b border-dark-700',
          headerClassName
        )}>
          <div>
            {title && (
              <h3 className="text-lg font-semibold text-white">{title}</h3>
            )}
            {description && (
              <p className="text-sm text-dark-400 mt-0.5">{description}</p>
            )}
          </div>
          {actions && <div className="flex items-center gap-2">{actions}</div>}
        </div>
      )}

      <div className={cn('relative overflow-auto', bodyClassName)}>
        {isLoading ? (
          <div className="py-16">
            <LoadingSpinner text="加载中..." />
          </div>
        ) : data.length === 0 ? (
          <div className="py-16">
            <EmptyState
              type="empty"
              title={emptyTitle}
              description={emptyDescription}
              action={emptyAction}
              size="sm"
            />
          </div>
        ) : (
          <table className="w-full">
            <thead className="bg-dark-700/50 sticky top-0">
              <tr>
                {selectable && (
                  <th className="px-4 py-3 text-left w-12">
                    <input
                      type="checkbox"
                      checked={isAllSelected}
                      ref={(el) => {
                        if (el) el.indeterminate = isIndeterminate;
                      }}
                      onChange={handleSelectAll}
                      className="w-4 h-4 rounded border-dark-600 bg-dark-800 text-primary-500 focus:ring-primary-500"
                    />
                  </th>
                )}
                {columns.map((column, index) => (
                  <th
                    key={String(column.key) + index}
                    className={cn(
                      'px-4 py-3 text-sm font-medium text-dark-300 whitespace-nowrap',
                      column.align === 'center' && 'text-center',
                      column.align === 'right' && 'text-right',
                      column.width && `w-[${column.width}]`
                    )}
                    style={{ width: column.width }}
                  >
                    {column.sortable ? (
                      <button className="flex items-center gap-1 hover:text-white transition-colors">
                        {column.title}
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </button>
                    ) : (
                      column.title
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-dark-700">
              {data.map((item, index) => {
                const key = getRowKey(item, index);
                const isSelected = selectedKeys.includes(key);

                return (
                  <motion.tr
                    key={key}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2, delay: index * 0.03 }}
                    onClick={() => onRowClick?.(item, index)}
                    className={cn(
                      'transition-colors group',
                      onRowClick && 'cursor-pointer hover:bg-dark-700/50',
                      isSelected && 'bg-primary-600/10'
                    )}
                  >
                    {selectable && (
                      <td className="px-4 py-3.5">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={(e) => {
                            e.stopPropagation();
                            handleSelectRow(key);
                          }}
                          onClick={(e) => e.stopPropagation()}
                          className="w-4 h-4 rounded border-dark-600 bg-dark-800 text-primary-500 focus:ring-primary-500"
                        />
                      </td>
                    )}
                    {columns.map((column, colIndex) => (
                      <td
                        key={String(column.key) + colIndex}
                        className={cn(
                          'px-4 py-3.5 text-sm text-dark-200',
                          column.align === 'center' && 'text-center',
                          column.align === 'right' && 'text-right'
                        )}
                      >
                        {column.render
                          ? column.render(item, index)
                          : String(item[column.key as keyof T] ?? '')}
                      </td>
                    ))}
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {pagination && pagination.total > 0 && (
        <div className="flex items-center justify-between px-6 py-4 border-t border-dark-700">
          <span className="text-sm text-dark-400">
            共 {pagination.total} 条记录，第 {pagination.current} / {totalPages} 页
          </span>
          <div className="flex items-center gap-2">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => pagination.onChange(pagination.current - 1)}
              disabled={pagination.current <= 1}
              className="px-3 py-1.5 text-sm bg-dark-700 hover:bg-dark-600 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              上一页
            </motion.button>
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              let pageNum: number;
              if (totalPages <= 5) {
                pageNum = i + 1;
              } else if (pagination.current <= 3) {
                pageNum = i + 1;
              } else if (pagination.current >= totalPages - 2) {
                pageNum = totalPages - 4 + i;
              } else {
                pageNum = pagination.current - 2 + i;
              }
              return (
                <motion.button
                  key={pageNum}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => pagination.onChange(pageNum)}
                  className={cn(
                    'w-8 h-8 text-sm rounded-lg transition-colors',
                    pagination.current === pageNum
                      ? 'bg-primary-600 text-white'
                      : 'bg-dark-700 hover:bg-dark-600 text-dark-200'
                  )}
                >
                  {pageNum}
                </motion.button>
              );
            })}
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => pagination.onChange(pagination.current + 1)}
              disabled={pagination.current >= totalPages}
              className="px-3 py-1.5 text-sm bg-dark-700 hover:bg-dark-600 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              下一页
            </motion.button>
          </div>
        </div>
      )}
    </motion.div>
  );
}

export default TableCard;
