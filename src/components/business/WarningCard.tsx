import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Card, Button, Space, Typography, Tag, Modal, Form, Input, Tooltip, Progress } from 'antd';
import {
  AlertTriangle,
  AlertCircle,
  Info,
  MapPin,
  Droplets,
  Clock,
  User,
  CheckCircle2,
  XCircle,
  Eye,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { WARNING_COLORS } from '@/config/colors';
import StatusBadge from '@/components/common/StatusBadge';
import type { Warning, WarningLevel, WarningStatus, WarningReviewRequest } from '@/types/warning.types';

const { Text, Paragraph, Title } = Typography;
const { TextArea } = Input;

export interface WarningCardProps {
  warning: Warning;
  onReview?: (warningId: string, request: WarningReviewRequest) => Promise<void>;
  onViewDetails?: (warning: Warning) => void;
  onLocate?: (warning: Warning) => void;
  showActions?: boolean;
  compact?: boolean;
  className?: string;
}

const levelConfig: Record<WarningLevel, { icon: React.ReactNode; label: string; color: string; bgClass: string }> = {
  attention: {
    icon: <Info size={16} />,
    label: '关注',
    color: WARNING_COLORS.attention,
    bgClass: 'bg-yellow-500/10',
  },
  warning: {
    icon: <AlertTriangle size={16} />,
    label: '警告',
    color: WARNING_COLORS.warning,
    bgClass: 'bg-orange-500/10',
  },
  critical: {
    icon: <AlertCircle size={16} />,
    label: '严重',
    color: WARNING_COLORS.danger,
    bgClass: 'bg-red-500/10',
  },
};

const statusConfig: Record<WarningStatus, { label: string; color: string }> = {
  pending: { label: '待复核', color: 'warning' },
  reviewed: { label: '已复核', color: 'success' },
  ignored: { label: '已忽略', color: 'default' },
};

export default function WarningCard({
  warning,
  onReview,
  onViewDetails,
  onLocate,
  showActions = true,
  compact = false,
  className,
}: WarningCardProps) {
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [reviewAction, setReviewAction] = useState<'reviewed' | 'ignored'>('reviewed');
  const [form] = Form.useForm();
  const [expanded, setExpanded] = useState(false);
  const [loading, setLoading] = useState(false);

  const config = levelConfig[warning.level];
  const exceedRatio = ((warning.concentration - warning.threshold) / warning.threshold) * 100;
  const isExceeded = warning.concentration > warning.threshold;

  const handleReviewSubmit = async (values: { comment: string }) => {
    if (!onReview) return;
    setLoading(true);
    try {
      await onReview(warning.id, {
        status: reviewAction,
        comment: values.comment,
      });
      setIsReviewModalOpen(false);
      form.resetFields();
    } finally {
      setLoading(false);
    }
  };

  const openReviewModal = (action: 'reviewed' | 'ignored') => {
    setReviewAction(action);
    setIsReviewModalOpen(true);
  };

  const formatConcentration = (value: number): string => {
    return value.toExponential(2);
  };

  if (compact) {
    return (
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3 }}
        whileHover={{ scale: 1.01 }}
        className={cn(
          'p-3 rounded-lg border border-dark-700 bg-dark-800 cursor-pointer',
          warning.status === 'pending' && 'border-yellow-500/30',
          className
        )}
        onClick={() => onViewDetails?.(warning)}
      >
        <div className="flex items-center gap-3">
          <div
            className={cn('w-8 h-8 rounded-lg flex items-center justify-center', config.bgClass)}
            style={{ color: config.color }}
          >
            {config.icon}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <Text className="text-white font-medium text-sm truncate">
                {warning.contaminantName}
              </Text>
              <Tag color={statusConfig[warning.status].color} className="m-0">
                {statusConfig[warning.status].label}
              </Tag>
            </div>
            <Text type="secondary" className="text-xs">
              {formatConcentration(warning.concentration)} mg/L
            </Text>
          </div>
          {warning.status === 'pending' && (
            <motion.div
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ repeat: Infinity, duration: 1.5 }}
              className="w-2 h-2 rounded-full bg-yellow-400"
            />
          )}
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      whileHover={{ y: -2 }}
      className={cn('w-full', className)}
    >
      <Card
        className={cn(
          'bg-dark-800 border-dark-700 overflow-hidden',
          warning.status === 'pending' && 'border-l-4',
          warning.level === 'critical' && warning.status === 'pending' && 'border-l-red-500',
          warning.level === 'warning' && warning.status === 'pending' && 'border-l-orange-500',
          warning.level === 'attention' && warning.status === 'pending' && 'border-l-yellow-500'
        )}
        title={
          <div className="flex items-center justify-between">
            <Space>
              <div
                className={cn('w-10 h-10 rounded-xl flex items-center justify-center', config.bgClass)}
                style={{ color: config.color }}
              >
                {config.icon}
              </div>
              <div>
                <Title level={5} className="!m-0 !text-white">
                  {warning.contaminantName} 浓度超标
                </Title>
                <Text type="secondary" className="text-xs">
                  预警ID: {warning.id}
                </Text>
              </div>
            </Space>
            <Space>
              <StatusBadge
                type="warning"
                status={warning.level === 'critical' ? 'danger' : warning.level}
                size="md"
                pulse={warning.status === 'pending'}
              />
              <Tag color={statusConfig[warning.status].color}>
                {statusConfig[warning.status].label}
              </Tag>
            </Space>
          </div>
        }
        extra={
          <Text type="secondary" className="text-xs">
            <Clock size={12} className="inline mr-1" />
            {new Date(warning.timestamp).toLocaleString('zh-CN')}
          </Text>
        }
      >
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="bg-dark-900 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <Droplets size={14} className="text-primary-400" />
              <Text type="secondary" className="text-xs">
                浓度
              </Text>
            </div>
            <div className="flex items-baseline gap-1">
              <Text className="text-xl font-bold text-white">
                {formatConcentration(warning.concentration)}
              </Text>
              <Text type="secondary" className="text-xs">
                mg/L
              </Text>
            </div>
            {isExceeded && (
              <Text className="text-xs text-red-400 mt-1">
                超出阈值 {exceedRatio.toFixed(1)}%
              </Text>
            )}
          </div>

          <div className="bg-dark-900 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle size={14} className="text-yellow-400" />
              <Text type="secondary" className="text-xs">
                阈值
              </Text>
            </div>
            <div className="flex items-baseline gap-1">
              <Text className="text-xl font-bold text-dark-300">
                {formatConcentration(warning.threshold)}
              </Text>
              <Text type="secondary" className="text-xs">
                mg/L
              </Text>
            </div>
          </div>
        </div>

        <div className="mb-4">
          <Progress
            percent={Math.min(100, (warning.concentration / warning.threshold) * 100)}
            strokeColor={config.color}
            trailColor="#1f2937"
            showInfo={false}
            size="small"
          />
          <div className="flex justify-between mt-1">
            <Text type="secondary" className="text-xs">0</Text>
            <Text type="secondary" className="text-xs">阈值: {formatConcentration(warning.threshold)}</Text>
            <Text type="secondary" className="text-xs">
              {formatConcentration(warning.concentration * 2)}
            </Text>
          </div>
        </div>

        <div className="flex items-center gap-4 mb-4 text-sm">
          <div className="flex items-center gap-1.5 text-dark-300">
            <MapPin size={14} />
            <span>
              ({warning.location.x.toFixed(2)}, {warning.location.y.toFixed(2)}, {warning.location.z.toFixed(2)})
            </span>
          </div>
          {warning.reviewedBy && (
            <div className="flex items-center gap-1.5 text-dark-300">
              <User size={14} />
              <span>{warning.reviewedBy}</span>
            </div>
          )}
        </div>

        {warning.reviewComment && (
          <div className="mb-4 p-3 bg-dark-900 rounded-lg">
            <Text type="secondary" className="text-xs block mb-1">
              复核意见:
            </Text>
            <Text className="text-dark-300 text-sm">{warning.reviewComment}</Text>
          </div>
        )}

        <Button
          type="text"
          size="small"
          onClick={() => setExpanded(!expanded)}
          className="text-dark-400 p-0 h-auto mb-2"
        >
          <Space>
            {expanded ? '收起详情' : '展开详情'}
            {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </Space>
        </Button>

        {expanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="mb-4 p-3 bg-dark-900/50 rounded-lg"
          >
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <Text type="secondary" className="text-xs">污染物ID</Text>
                <Text className="text-dark-200 block">{warning.contaminantId}</Text>
              </div>
              <div>
                <Text type="secondary" className="text-xs">关联任务ID</Text>
                <Text className="text-dark-200 block">{warning.taskId}</Text>
              </div>
              {warning.reviewedAt && (
                <div className="col-span-2">
                  <Text type="secondary" className="text-xs">复核时间</Text>
                  <Text className="text-dark-200 block">
                    {new Date(warning.reviewedAt).toLocaleString('zh-CN')}
                  </Text>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {showActions && (
          <div className="flex items-center justify-end gap-2 pt-4 border-t border-dark-700">
            {onLocate && (
              <Tooltip title="定位">
                <Button
                  type="text"
                  icon={<MapPin size={16} />}
                  onClick={() => onLocate(warning)}
                  className="text-primary-400"
                />
              </Tooltip>
            )}
            {onViewDetails && (
              <Tooltip title="查看详情">
                <Button
                  type="text"
                  icon={<Eye size={16} />}
                  onClick={() => onViewDetails(warning)}
                  className="text-dark-300"
                />
              </Tooltip>
            )}
            {warning.status === 'pending' && onReview && (
              <>
                <Button
                  type="default"
                  icon={<XCircle size={16} />}
                  onClick={() => openReviewModal('ignored')}
                  className="text-dark-300"
                >
                  忽略
                </Button>
                <Button
                  type="primary"
                  icon={<CheckCircle2 size={16} />}
                  onClick={() => openReviewModal('reviewed')}
                >
                  复核
                </Button>
              </>
            )}
          </div>
        )}
      </Card>

      <Modal
        title={
          <div className="flex items-center gap-2">
            {reviewAction === 'reviewed' ? (
              <CheckCircle2 size={20} className="text-green-400" />
            ) : (
              <XCircle size={20} className="text-dark-400" />
            )}
            <span>{reviewAction === 'reviewed' ? '复核预警' : '忽略预警'}</span>
          </div>
        }
        open={isReviewModalOpen}
        onCancel={() => setIsReviewModalOpen(false)}
        footer={null}
        width={500}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleReviewSubmit}
          initialValues={{ comment: '' }}
        >
          <div className="mb-4 p-4 bg-dark-900 rounded-lg">
            <Text type="secondary" className="text-xs">预警信息</Text>
            <Paragraph className="text-dark-200 mt-1">
              {warning.contaminantName} 浓度 {formatConcentration(warning.concentration)} mg/L，
              阈值 {formatConcentration(warning.threshold)} mg/L
            </Paragraph>
          </div>

          <Form.Item
            name="comment"
            label={
              <Text className="text-dark-200 text-sm">
                {reviewAction === 'reviewed' ? '复核意见' : '忽略原因'}
              </Text>
            }
            rules={[{ required: true, message: '请输入意见' }]}
          >
            <TextArea
              rows={4}
              placeholder={reviewAction === 'reviewed' ? '请输入复核意见...' : '请输入忽略原因...'}
              className="bg-dark-900 border-dark-700"
            />
          </Form.Item>

          <div className="flex justify-end gap-2">
            <Button onClick={() => setIsReviewModalOpen(false)}>取消</Button>
            <Button type="primary" htmlType="submit" loading={loading}>
              确认
            </Button>
          </div>
        </Form>
      </Modal>
    </motion.div>
  );
}
