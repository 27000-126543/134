import { useState, useEffect, useCallback, useRef } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { message } from 'antd';
import type {
  Warning,
  WarningLevel,
  WarningStatus,
  WarningReviewRequest,
  WarningFilter,
  WarningStats,
  Warning as WarningType,
} from '@/types/warning.types';
import { warningService } from '@/services';

export interface UseWarningOptions {
  taskId?: string;
  autoRefresh?: boolean;
  refreshInterval?: number;
  onNewWarning?: (warning: WarningType) => void;
  onWarningReviewed?: (warning: WarningType) => void;
}

export interface UseWarningResult {
  warnings: WarningType[];
  stats: WarningStats | null;
  isLoading: boolean;
  isError: boolean;
  error: Error | null;
  filter: WarningFilter;
  setFilter: (filter: Partial<WarningFilter>) => void;
  reviewWarning: (warningId: string, request: WarningReviewRequest) => Promise<void>;
  reviewBatch: (warningIds: string[], request: WarningReviewRequest) => Promise<void>;
  getWarningById: (id: string) => WarningType | undefined;
  refresh: () => Promise<void>;
  markAllAsReviewed: (comment: string) => Promise<void>;
  getWarningsByLevel: (level: WarningLevel) => WarningType[];
  getWarningsByStatus: (status: WarningStatus) => WarningType[];
  pendingCount: number;
  criticalCount: number;
  latestWarning: WarningType | null;
}

export default function useWarning(options: UseWarningOptions = {}): UseWarningResult {
  const {
    taskId,
    autoRefresh = true,
    refreshInterval = 5000,
    onNewWarning,
    onWarningReviewed,
  } = options;

  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<WarningFilter>({});
  const previousWarningsRef = useRef<Set<string>>(new Set());
  const pollingRef = useRef<NodeJS.Timeout | null>(null);

  const {
    data: warningsData,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['warnings', taskId, filter],
    queryFn: () => warningService.getList(1, 100, { taskId, ...filter }),
    enabled: !!taskId,
    refetchOnWindowFocus: false,
  });

  const { data: statsData } = useQuery({
    queryKey: ['warningStats', taskId],
    queryFn: () => warningService.getStats({ taskId }),
    enabled: !!taskId,
    refetchInterval: refreshInterval,
  });

  const warnings = warningsData?.data?.items || [];
  const stats = statsData?.data || null;

  useEffect(() => {
    if (!warnings.length) return;

    const currentIds = new Set(warnings.map(w => w.id));
    const newWarnings = warnings.filter(w => !previousWarningsRef.current.has(w.id));

    if (newWarnings.length > 0 && previousWarningsRef.current.size > 0) {
      newWarnings.forEach(warning => {
        onNewWarning?.(warning);
        if (warning.level === 'critical') {
          message.error({
            content: `严重预警: ${warning.contaminantName} 浓度超标`,
            duration: 5,
          });
        } else if (warning.level === 'warning') {
          message.warning({
            content: `新预警: ${warning.contaminantName} 浓度超标`,
            duration: 3,
          });
        }
      });
    }

    previousWarningsRef.current = currentIds as Set<string>;
  }, [warnings, onNewWarning]);

  const reviewMutation = useMutation({
    mutationFn: (params: { warningId: string; request: WarningReviewRequest }) =>
      warningService.review(params.warningId, params.request),
    onSuccess: (_, variables) => {
      message.success('预警复核完成');
      queryClient.invalidateQueries({ queryKey: ['warnings'] });
      queryClient.invalidateQueries({ queryKey: ['warningStats'] });

      const warning = warnings.find(w => w.id === variables.warningId);
      if (warning) {
        onWarningReviewed?.({ ...warning, status: variables.request.status });
      }
    },
    onError: (error: Error) => {
      message.error(`复核失败: ${error.message}`);
    },
  });

  const batchReviewMutation = useMutation({
    mutationFn: (params: { warningIds: string[]; request: WarningReviewRequest }) =>
      Promise.all(
        params.warningIds.map(id => warningService.review(id, params.request))
      ),
    onSuccess: () => {
      message.success('批量复核完成');
      queryClient.invalidateQueries({ queryKey: ['warnings'] });
      queryClient.invalidateQueries({ queryKey: ['warningStats'] });
    },
    onError: (error: Error) => {
      message.error(`批量复核失败: ${error.message}`);
    },
  });

  const markAllAsReviewedMutation = useMutation({
    mutationFn: (comment: string) => {
      const pendingWarnings = warnings.filter(w => w.status === 'pending');
      return Promise.all(
        pendingWarnings.map(w =>
          warningService.review(w.id, { status: 'reviewed', comment })
        )
      );
    },
    onSuccess: () => {
      message.success('所有预警已标记为已复核');
      queryClient.invalidateQueries({ queryKey: ['warnings'] });
      queryClient.invalidateQueries({ queryKey: ['warningStats'] });
    },
    onError: (error: Error) => {
      message.error(`操作失败: ${error.message}`);
    },
  });

  const reviewWarning = useCallback(
    async (warningId: string, request: WarningReviewRequest) => {
      await reviewMutation.mutateAsync({ warningId, request });
    },
    [reviewMutation]
  );

  const reviewBatch = useCallback(
    async (warningIds: string[], request: WarningReviewRequest) => {
      await batchReviewMutation.mutateAsync({ warningIds, request });
    },
    [batchReviewMutation]
  );

  const markAllAsReviewed = useCallback(
    async (comment: string) => {
      await markAllAsReviewedMutation.mutateAsync(comment);
    },
    [markAllAsReviewedMutation]
  );

  const getWarningById = useCallback(
    (id: string) => warnings.find(w => w.id === id),
    [warnings]
  );

  const getWarningsByLevel = useCallback(
    (level: WarningLevel) => warnings.filter(w => w.level === level),
    [warnings]
  );

  const getWarningsByStatus = useCallback(
    (status: WarningStatus) => warnings.filter(w => w.status === status),
    [warnings]
  );

  const handleFilterChange = useCallback((newFilter: Partial<WarningFilter>) => {
    setFilter(prev => ({ ...prev, ...newFilter }));
  }, []);

  const refresh = useCallback(async () => {
    await refetch();
  }, [refetch]);

  const pendingCount = warnings.filter(w => w.status === 'pending').length;
  const criticalCount = warnings.filter(w => w.level === 'critical').length;
  const latestWarning = warnings.length > 0 ? warnings[0] : null;

  useEffect(() => {
    if (autoRefresh && taskId) {
      pollingRef.current = setInterval(() => {
        queryClient.invalidateQueries({ queryKey: ['warnings'] });
        queryClient.invalidateQueries({ queryKey: ['warningStats'] });
      }, refreshInterval);
    }

    return () => {
      if (pollingRef.current) {
        clearInterval(pollingRef.current);
      }
    };
  }, [autoRefresh, taskId, refreshInterval, queryClient]);

  return {
    warnings,
    stats,
    isLoading,
    isError,
    error,
    filter,
    setFilter: handleFilterChange,
    reviewWarning,
    reviewBatch,
    getWarningById,
    refresh,
    markAllAsReviewed,
    getWarningsByLevel,
    getWarningsByStatus,
    pendingCount,
    criticalCount,
    latestWarning,
  };
}
