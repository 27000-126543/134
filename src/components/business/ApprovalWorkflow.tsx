import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Card, Button, Space, Typography, Tag, Modal, Form, Input, Timeline, Tooltip, Upload, message } from 'antd';
import {
  UserCheck,
  UserX,
  Clock,
  CheckCircle2,
  XCircle,
  Send,
  FileText,
  Paperclip,
  ChevronRight,
  User,
  Calendar,
  MessageSquare,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import StatusBadge from '@/components/common/StatusBadge';
import type {
  ApprovalRecord,
  ApprovalStatus,
  ApprovalStepStatus,
  ApprovalActionRequest,
} from '@/types/approval.types';

const { Text, Paragraph, Title } = Typography;
const { TextArea } = Input;

export interface ApprovalWorkflowProps {
  approval: ApprovalRecord;
  taskName?: string;
  currentUserId?: string;
  canVerify?: boolean;
  canApprove?: boolean;
  onEngineerVerify?: (approvalId: string, request: ApprovalActionRequest) => Promise<void>;
  onSupervisorApprove?: (approvalId: string, request: ApprovalActionRequest) => Promise<void>;
  onNotifyExecution?: (approvalId: string) => Promise<void>;
  onViewTask?: () => void;
  className?: string;
}

const stepLabels: Record<keyof ApprovalRecord, string> = {
  id: '',
  taskId: '',
  engineerVerification: '工程师验证',
  supervisorApproval: '主管审批',
  status: '',
  notifiedToExecution: '',
  executionNotifiedAt: '',
};

const statusConfig: Record<ApprovalStatus, { label: string; color: string; icon: React.ReactNode }> = {
  pending: { label: '待审批', color: 'default', icon: <Clock size={16} /> },
  engineer_approved: { label: '工程师已通过', color: 'processing', icon: <UserCheck size={16} /> },
  rejected: { label: '已拒绝', color: 'error', icon: <UserX size={16} /> },
  approved: { label: '已审批', color: 'success', icon: <CheckCircle2 size={16} /> },
};

export default function ApprovalWorkflow({
  approval,
  taskName,
  currentUserId,
  canVerify = false,
  canApprove = false,
  onEngineerVerify,
  onSupervisorApprove,
  onNotifyExecution,
  onViewTask,
  className,
}: ApprovalWorkflowProps) {
  const [actionModal, setActionModal] = useState<'verify' | 'approve' | null>(null);
  const [actionType, setActionType] = useState<'approved' | 'rejected'>('approved');
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [fileList, setFileList] = useState<any[]>([]);

  const statusInfo = statusConfig[approval.status];

  const getStepStatus = (stepStatus: ApprovalStepStatus | undefined): 'wait' | 'process' | 'finish' | 'error' => {
    if (!stepStatus) return 'wait';
    switch (stepStatus) {
      case 'approved':
        return 'finish';
      case 'rejected':
        return 'error';
      case 'pending':
        return 'process';
      default:
        return 'wait';
    }
  };

  const handleActionSubmit = async (values: { comments: string }) => {
    setLoading(true);
    try {
      const request: ApprovalActionRequest = {
        status: actionType,
        comments: values.comments,
        attachments: fileList.map(f => f.name),
      };

      if (actionModal === 'verify' && onEngineerVerify) {
        await onEngineerVerify(approval.id, request);
        message.success('验证操作已提交');
      } else if (actionModal === 'approve' && onSupervisorApprove) {
        await onSupervisorApprove(approval.id, request);
        message.success('审批操作已提交');
      }

      setActionModal(null);
      form.resetFields();
      setFileList([]);
    } catch (error) {
      message.error('操作失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  const openActionModal = (action: 'verify' | 'approve', type: 'approved' | 'rejected') => {
    setActionModal(action);
    setActionType(type);
  };

  const canPerformVerify = canVerify && approval.engineerVerification.status === 'pending';
  const canPerformApprove = canApprove && approval.supervisorApproval.status === 'pending' && approval.engineerVerification.status === 'approved';
  const canNotify = approval.status === 'approved' && !approval.notifiedToExecution && onNotifyExecution;

  const renderStepContent = (step: 'engineerVerification' | 'supervisorApproval') => {
    const stepData = approval[step];
    const isEngineer = step === 'engineerVerification';
    const stepColor = isEngineer ? '#3E92CC' : '#9B59B6';

    return (
      <div className="pl-4 pb-4">
        <div className="flex items-start gap-3">
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
            style={{ backgroundColor: `${stepColor}20`, color: stepColor }}
          >
            {isEngineer ? <UserCheck size={18} /> : <UserCheck size={18} />}
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <Text className="text-white font-medium">{stepLabels[step]}</Text>
              {stepData.status !== 'pending' && (
                <StatusBadge
                  type="approval"
                  status={stepData.status}
                  size="sm"
                />
              )}
            </div>

            {stepData.status === 'pending' ? (
              <Text type="secondary" className="text-sm">
                等待{isEngineer ? '工程师' : '主管'}处理...
              </Text>
            ) : (
              <>
                <div className="flex items-center gap-4 text-sm text-dark-300 mb-2">
                  <div className="flex items-center gap-1">
                    <User size={12} />
                    <span>{stepData.userName}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Calendar size={12} />
                    <span>{new Date(stepData.timestamp).toLocaleString('zh-CN')}</span>
                  </div>
                </div>
                <div className="bg-dark-900 rounded-lg p-3">
                  <div className="flex items-start gap-2">
                    <MessageSquare size={14} className="text-dark-400 mt-0.5 flex-shrink-0" />
                    <Paragraph className="text-dark-300 text-sm m-0">
                      {stepData.comments || '无意见'}
                    </Paragraph>
                  </div>
                </div>
                {stepData.attachments && stepData.attachments.length > 0 && (
                  <div className="mt-2">
                    <Text type="secondary" className="text-xs block mb-1">附件</Text>
                    <Space wrap>
                      {stepData.attachments.map((file, idx) => (
                        <Tag key={idx} icon={<Paperclip size={12} />} className="m-0">
                          {file}
                        </Tag>
                      ))}
                    </Space>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className={cn('w-full', className)}
    >
      <Card
        className="bg-dark-800 border-dark-700"
        title={
          <div className="flex items-center justify-between">
            <Space>
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: `${statusInfo.color === 'success' ? '#27AE60' : statusInfo.color === 'error' ? '#E74C3C' : '#3498DB'}20` }}
              >
                {statusInfo.icon}
              </div>
              <div>
                <Title level={5} className="!m-0 !text-white">
                  审批流程
                </Title>
                {taskName && (
                  <Text type="secondary" className="text-xs">
                    任务: {taskName}
                  </Text>
                )}
              </div>
            </Space>
            <Tag color={statusInfo.color} className="m-0">
              {statusInfo.label}
            </Tag>
          </div>
        }
        extra={
          <Text type="secondary" className="text-xs">
            审批ID: {approval.id}
          </Text>
        }
      >
        <div className="mb-4">
          <Timeline
            mode="left"
            items={[
              {
                color: getStepStatus(approval.engineerVerification.status) === 'error' ? 'red' : getStepStatus(approval.engineerVerification.status) === 'finish' ? 'green' : 'blue',
                dot: getStepStatus(approval.engineerVerification.status) === 'process' ? (
                  <motion.div
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ repeat: Infinity, duration: 1.5 }}
                    className="w-3 h-3 rounded-full bg-blue-500"
                  />
                ) : undefined,
                children: renderStepContent('engineerVerification'),
              },
              {
                color: getStepStatus(approval.supervisorApproval.status) === 'error' ? 'red' : getStepStatus(approval.supervisorApproval.status) === 'finish' ? 'green' : 'gray',
                dot: getStepStatus(approval.supervisorApproval.status) === 'process' ? (
                  <motion.div
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ repeat: Infinity, duration: 1.5 }}
                    className="w-3 h-3 rounded-full bg-purple-500"
                  />
                ) : undefined,
                children: renderStepContent('supervisorApproval'),
              },
              {
                color: approval.notifiedToExecution ? 'green' : 'gray',
                children: (
                  <div className="pl-4 pb-2">
                    <div className="flex items-start gap-3">
                      <div
                        className={cn(
                          'w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0',
                          approval.notifiedToExecution ? 'bg-green-500/20 text-green-400' : 'bg-dark-700 text-dark-400'
                        )}
                      >
                        <Send size={18} />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <Text className="text-white font-medium">推送执行团队</Text>
                          {approval.notifiedToExecution && (
                            <Tag color="success" className="m-0">已推送</Tag>
                          )}
                        </div>
                        {approval.notifiedToExecution && approval.executionNotifiedAt ? (
                          <Text type="secondary" className="text-sm">
                            推送时间: {new Date(approval.executionNotifiedAt).toLocaleString('zh-CN')}
                          </Text>
                        ) : (
                          <Text type="secondary" className="text-sm">
                            等待审批完成后推送
                          </Text>
                        )}
                      </div>
                    </div>
                  </div>
                ),
              },
            ]}
          />
        </div>

        {onViewTask && (
          <Button
            type="link"
            icon={<FileText size={16} />}
            onClick={onViewTask}
            className="text-primary-400 p-0 h-auto mb-4"
          >
            <Space>
              查看关联任务
              <ChevronRight size={14} />
            </Space>
          </Button>
        )}

        <div className="flex items-center justify-end gap-2 pt-4 border-t border-dark-700">
          {canNotify && (
            <Button
              type="primary"
              icon={<Send size={16} />}
              onClick={async () => {
                if (onNotifyExecution) {
                  setLoading(true);
                  try {
                    await onNotifyExecution(approval.id);
                    message.success('已推送至执行团队');
                  } finally {
                    setLoading(false);
                  }
                }
              }}
              loading={loading}
            >
              推送执行
            </Button>
          )}
          {canPerformApprove && (
            <>
              <Button
                type="default"
                icon={<XCircle size={16} />}
                onClick={() => openActionModal('approve', 'rejected')}
                className="text-dark-300"
              >
                拒绝
              </Button>
              <Button
                type="primary"
                icon={<CheckCircle2 size={16} />}
                onClick={() => openActionModal('approve', 'approved')}
              >
                通过
              </Button>
            </>
          )}
          {canPerformVerify && (
            <>
              <Button
                type="default"
                icon={<XCircle size={16} />}
                onClick={() => openActionModal('verify', 'rejected')}
                className="text-dark-300"
              >
                驳回
              </Button>
              <Button
                type="primary"
                icon={<CheckCircle2 size={16} />}
                onClick={() => openActionModal('verify', 'approved')}
              >
                验证通过
              </Button>
            </>
          )}
        </div>
      </Card>

      <Modal
        title={
          <div className="flex items-center gap-2">
            {actionType === 'approved' ? (
              <CheckCircle2 size={20} className="text-green-400" />
            ) : (
              <XCircle size={20} className="text-red-400" />
            )}
            <span>
              {actionModal === 'verify' ? '工程师验证' : '主管审批'} - {actionType === 'approved' ? '通过' : '拒绝'}
            </span>
          </div>
        }
        open={actionModal !== null}
        onCancel={() => {
          setActionModal(null);
          form.resetFields();
          setFileList([]);
        }}
        footer={null}
        width={550}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleActionSubmit}
          initialValues={{ comments: '' }}
        >
          <Form.Item
            name="comments"
            label={<Text className="text-dark-200 text-sm">{actionType === 'approved' ? '意见' : '原因'}</Text>}
            rules={[{ required: true, message: '请输入意见' }]}
          >
            <TextArea
              rows={4}
              placeholder={actionType === 'approved' ? '请输入审批意见...' : '请输入拒绝原因...'}
              className="bg-dark-900 border-dark-700"
            />
          </Form.Item>

          <Form.Item label={<Text className="text-dark-200 text-sm">附件（可选）</Text>}>
            <Upload
              fileList={fileList}
              beforeUpload={() => false}
              onChange={({ fileList: newFileList }) => setFileList(newFileList)}
              multiple
            >
              <Button icon={<Paperclip size={14} />}>上传附件</Button>
            </Upload>
          </Form.Item>

          {currentUserId && (
            <div className="mb-4 p-3 bg-dark-900 rounded-lg">
              <Text type="secondary" className="text-xs">当前操作用户</Text>
              <Text className="text-dark-200 block">{currentUserId}</Text>
            </div>
          )}

          <div className="flex justify-end gap-2">
            <Button
              onClick={() => {
                setActionModal(null);
                form.resetFields();
                setFileList([]);
              }}
            >
              取消
            </Button>
            <Button type="primary" htmlType="submit" loading={loading}>
              确认
            </Button>
          </div>
        </Form>
      </Modal>
    </motion.div>
  );
}
