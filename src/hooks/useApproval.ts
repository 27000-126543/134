import { useState, useEffect, useCallback, useRef } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { message } from 'antd';
import type {
  ApprovalRecord,
  ApprovalStatus,
  ApprovalActionRequest,
  ApprovalFilter,
  ApprovalStats,
} from '@/types/approval.types';
import { approvalService } from '@/services';

export interface UseApprovalOptions {
  taskId?: string;
  approvalId?: string;
  autoRefresh?: boolean;
  refreshInterval?: number;
  onStatusChange?: (status: ApprovalStatus, oldStatus: ApprovalStatus) => void;
  onApproved?: (approval: ApprovalRecord) => void;
  onRejected?: (approval: ApprovalRecord) => void;
}

export interface UseApprovalResult {
  approval: ApprovalRecord | null;
  approvals: ApprovalRecord[];
  stats: ApprovalStats | null;
  isLoading: boolean;
  isError: boolean;
  error: Error | null;
  filter: ApprovalFilter;
  setFilter: (filter: Partial<ApprovalFilter>) => void;
  engineerVerify: (approvalId: string, request: ApprovalActionRequest) => Promise<void>;
  supervisorApprove: (approvalId: string, request: ApprovalActionRequest) => Promise<void>;
  notifyExecution: (approvalId: string) => Promise<void>;
  canVerify: boolean;
  canApprove: boolean;
  canNotify: boolean;
  refresh: () => Promise<void>;
  getApprovalById: (id: string) => ApprovalRecord | undefined;
  getApprovalsByStatus: (status: ApprovalStatus) => ApprovalRecord[];
  pendingCount: number;
  pendingEngineerCount: number;
  pendingSupervisorCount: number;
}

export default function useApproval(options: UseApprovalOptions = {}): UseApprovalResult {
  const {
    taskId,
    approvalId,
    autoRefresh = true,
    refreshInterval = 5000,
    onStatusChange,
    onApproved,
    onRejected,
  } = options;

  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<ApprovalFilter>({});
  const previousStatusRef = useRef<ApprovalStatus | null>(null);
  const pollingRef = useRef<NodeJS.Timeout | null>(null);

  const {
    data: approvalData,
    isLoading: approvalLoading,
    isError: approvalError,
    error: approvalErrorData,
    refetch: refetchApproval,
  } = useQuery({
    queryKey: ['approval', approvalId],
    queryFn: () => approvalService.getDetail(approvalId!),
    enabled: !!approvalId,
    refetchOnWindowFocus: false,
  });

  const {
    data: approvalsData,
    isLoading: approvalsLoading,
    isError: approvalsError,
    error: approvalsErrorData,
  } = useQuery({
    queryKey: ['approvals', taskId, filter],
    queryFn: () => approvalService.getList(1, 100, { taskId, ...filter }),
    enabled: !!taskId,
    refetchOnWindowFocus: false,
  });

  const { data: statsData } = useQuery({
    queryKey: ['approvalStats'],
    queryFn: () => approvalService.getStats(),
    refetchInterval: refreshInterval,
  });

  const approval = approvalData?.data || null;
  const approvals = approvalsData?.data?.items || [];
  const stats = statsData?.data || null;

  const isLoading = approvalLoading || approvalsLoading;
  const isError = approvalError || approvalsError;
  const error = approvalErrorData || approvalsErrorData || null;

  useEffect(() => {
    if (!approval) return;

    const currentStatus = approval.status;
    const previousStatus = previousStatusRef.current;

    if (previousStatus && previousStatus !== currentStatus) {
      onStatusChange?.(currentStatus, previousStatus);

      if (currentStatus === 'approved') {
        onApproved?.(approval);
        message.success('审批已通过');
      }

      if (currentStatus === 'rejected') {
        onRejected?.(approval);
        message.warning('审批已被拒绝');
      }
    }

    previousStatusRef.current = currentStatus;
  }, [approval, onStatusChange, onApproved, onRejected]);

  const engineerVerifyMutation = useMutation({
    mutationFn: (params: { approvalId: string; request: ApprovalActionRequest }) =>
      approvalService.engineerVerify(params.approvalId, params.request),
    onSuccess: () => {
      message.success('工程师验证完成');
      queryClient.invalidateQueries({ queryKey: ['approval'] });
      queryClient.invalidateQueries({ queryKey: ['approvals'] });
      queryClient.invalidateQueries({ queryKey: ['approvalStats'] });
    },
    onError: (error: Error) => {
      message.error(`验证失败: ${error.message}`);
    },
  });

  const supervisorApproveMutation = useMutation({
    mutationFn: (params: { approvalId: string; request: ApprovalActionRequest }) =>
      approvalService.supervisorApprove(params.approvalId, params.request),
    onSuccess: () => {
      message.success('主管审批完成');
      queryClient.invalidateQueries({ queryKey: ['approval'] });
      queryClient.invalidateQueries({ queryKey: ['approvals'] });
      queryClient.invalidateQueries({ queryKey: ['approvalStats'] });
    },
    onError: (error: Error) => {
      message.error(`审批失败: ${error.message}`);
    },
  });

  const notifyExecutionMutation = useMutation({
    mutationFn: (approvalId: string) =>
      approvalService.notifyExecution(approvalId),
    onSuccess: () => {
      message.success('已推送至执行团队');
      queryClient.invalidateQueries({ queryKey: ['approval'] });
      queryClient.invalidateQueries({ queryKey: ['approvals'] });
    },
    onError: (error: Error) => {
      message.error(`推送失败: ${error.message}`);
    },
  });

  const engineerVerify = useCallback(
    async (approvalId: string, request: ApprovalActionRequest) => {
      await engineerVerifyMutation.mutateAsync({ approvalId, request });
    },
    [engineerVerifyMutation]
  );

  const supervisorApprove = useCallback(
    async (approvalId: string, request: ApprovalActionRequest) => {
      await supervisorApproveMutation.mutateAsync({ approvalId, request });
    },
    [supervisorApproveMutation]
  );

  const notifyExecution = useCallback(
    async (approvalId: string) => {
      await notifyExecutionMutation.mutateAsync(approvalId);
    },
    [notifyExecutionMutation]
  );

  const handleFilterChange = useCallback((newFilter: Partial<ApprovalFilter>) => {
    setFilter(prev => ({ ...prev, ...newFilter }));
  }, []);

  const refresh = useCallback(async () => {
    await refetchApproval();
    queryClient.invalidateQueries({ queryKey: ['approvals'] });
    queryClient.invalidateQueries({ queryKey: ['approvalStats'] });
  }, [refetchApproval, queryClient]);

  const getApprovalById = useCallback(
    (id: string) => approvals.find(a => a.id === id) || (approval?.id === id ? approval : undefined),
    [approvals, approval]
  );

  const getApprovalsByStatus = useCallback(
    (status: ApprovalStatus) => approvals.filter(a => a.status === status),
    [approvals]
  );

  const canVerify = approval?.engineerVerification?.status === 'pending' || false;
  const canApprove =
    approval?.supervisorApproval?.status === 'pending' &&
    approval?.engineerVerification?.status === 'approved' || false;
  const canNotify =
    approval?.status === 'approved' &&
    !approval?.notifiedToExecution || false;

  const pendingCount = approvals.filter(a => a.status === 'pending' || a.status === 'engineer_approved').length;
  const pendingEngineerCount = approvals.filter(a => a.engineerVerification.status === 'pending').length;
  const pendingSupervisorCount = approvals.filter(a => a.supervisorApproval.status === 'pending' && a.engineerVerification.status === 'approved').length;

  useEffect(() => {
    if (autoRefresh && (taskId || approvalId)) {
      pollingRef.current = setInterval(() => {
        if (approvalId) {
          queryClient.invalidateQueries({ queryKey: ['approval', approvalId] });
        }
        if (taskId) {
          queryClient.invalidateQueries({ queryKey: ['approvals'] });
        }
        queryClient.invalidateQueries({ queryKey: ['approvalStats'] });
      }, refreshInterval);
    }

    return () => {
      if (pollingRef.current) {
        clearInterval(pollingRef.current);
      }
    };
  }, [autoRefresh, taskId, approvalId, refreshInterval, queryClient]);

  return {
    approval,
    approvals,
    stats,
    isLoading,
    isError,
    error,
    filter,
    setFilter: handleFilterChange,
    engineerVerify,
    supervisorApprove,
    notifyExecution,
    canVerify,
    canApprove,
    canNotify,
    refresh,
    getApprovalById,
    getApprovalsByStatus,
    pendingCount,
    pendingEngineerCount,
    pendingSupervisorCount,
  };
}
