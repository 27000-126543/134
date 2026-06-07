import { useState, useEffect, useCallback, useRef } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { message } from 'antd';
import type {
  SimulationTask,
  SimulationStatus,
  SimulationProgress,
  SimulationConfig,
  LogEntry,
  ApiResponse,
} from '@/types/simulation.types';
import { simulationService } from '@/services';

export interface UseSimulationOptions {
  taskId?: string;
  autoRefresh?: boolean;
  refreshInterval?: number;
  onStatusChange?: (status: SimulationStatus, oldStatus: SimulationStatus) => void;
  onProgress?: (progress: SimulationProgress) => void;
  onComplete?: (task: SimulationTask) => void;
  onError?: (error: Error) => void;
}

export interface UseSimulationResult {
  task: SimulationTask | null;
  status: SimulationStatus | null;
  progress: SimulationProgress | null;
  logs: LogEntry[];
  isLoading: boolean;
  isRunning: boolean;
  isPaused: boolean;
  isError: boolean;
  error: Error | null;
  start: () => Promise<void>;
  pause: () => Promise<void>;
  resume: () => Promise<void>;
  rollback: () => Promise<void>;
  create: (config: Partial<SimulationConfig>, name: string) => Promise<SimulationTask>;
  updateConfig: (config: Partial<SimulationConfig>) => Promise<void>;
  refresh: () => Promise<void>;
  addLog: (log: Omit<LogEntry, 'timestamp'>) => void;
}

export default function useSimulation(options: UseSimulationOptions = {}): UseSimulationResult {
  const {
    taskId,
    autoRefresh = true,
    refreshInterval = 3000,
    onStatusChange,
    onProgress,
    onComplete,
    onError,
  } = options;

  const queryClient = useQueryClient();
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [localProgress, setLocalProgress] = useState<SimulationProgress | null>(null);
  const previousStatusRef = useRef<SimulationStatus | null>(null);
  const pollingRef = useRef<NodeJS.Timeout | null>(null);

  const {
    data: task,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery<ApiResponse<SimulationTask>, Error>({
    queryKey: ['simulation', taskId],
    queryFn: () => simulationService.getDetail(taskId!),
    enabled: !!taskId,
    refetchOnWindowFocus: false,
  });

  const status = task?.data?.status || null;
  const progress = localProgress || task?.data?.progress || null;

  const isRunning =
    status !== null &&
    status !== 'completed' &&
    status !== 'error' &&
    status !== 'pending' &&
    status !== 'rollback' &&
    status !== 'paused';

  const { data: progressData } = useQuery<ApiResponse<SimulationProgress>, Error>({
    queryKey: ['simulationProgress', taskId],
    queryFn: () => simulationService.getProgress(taskId!),
    enabled: !!taskId && isRunning,
    refetchInterval: refreshInterval,
  });

  const { data: logsData } = useQuery<ApiResponse<LogEntry[]>, Error>({
    queryKey: ['simulationLogs', taskId],
    queryFn: () => simulationService.getLogs(taskId!),
    enabled: !!taskId,
    refetchInterval: refreshInterval,
  });

  useEffect(() => {
    if (logsData?.data) {
      setLogs(logsData.data);
    }
  }, [logsData]);

  useEffect(() => {
    if (progressData?.data) {
      setLocalProgress(progressData.data);
      onProgress?.(progressData.data);
    }
  }, [progressData, onProgress]);

  useEffect(() => {
    if (!task?.data) return;

    const currentStatus = task.data.status;
    const previousStatus = previousStatusRef.current;

    if (previousStatus && previousStatus !== currentStatus) {
      onStatusChange?.(currentStatus, previousStatus);

      if (currentStatus === 'completed') {
        onComplete?.(task.data);
        message.success('模拟任务完成');
      }

      if (currentStatus === 'error') {
        const error = new Error('模拟任务执行出错');
        onError?.(error);
        message.error('模拟任务执行出错');
      }
    }

    previousStatusRef.current = currentStatus;
  }, [task?.data, onStatusChange, onComplete, onError]);

  const startMutation = useMutation({
    mutationFn: () => simulationService.start(taskId!),
    onSuccess: () => {
      message.success('模拟任务已启动');
      queryClient.invalidateQueries({ queryKey: ['simulation', taskId] });
    },
    onError: (error: Error) => {
      message.error(`启动失败: ${error.message}`);
    },
  });

  const pauseMutation = useMutation({
    mutationFn: () => simulationService.pause(taskId!),
    onSuccess: () => {
      message.success('模拟任务已暂停');
      queryClient.invalidateQueries({ queryKey: ['simulation', taskId] });
    },
    onError: (error: Error) => {
      message.error(`暂停失败: ${error.message}`);
    },
  });

  const resumeMutation = useMutation({
    mutationFn: () => simulationService.resume(taskId!),
    onSuccess: () => {
      message.success('模拟任务已继续');
      queryClient.invalidateQueries({ queryKey: ['simulation', taskId] });
    },
    onError: (error: Error) => {
      message.error(`继续失败: ${error.message}`);
    },
  });

  const rollbackMutation = useMutation({
    mutationFn: () => simulationService.rollback(taskId!),
    onSuccess: () => {
      message.success('模拟任务已回滚');
      queryClient.invalidateQueries({ queryKey: ['simulation', taskId] });
    },
    onError: (error: Error) => {
      message.error(`回滚失败: ${error.message}`);
    },
  });

  const createMutation = useMutation({
    mutationFn: (params: { config: Partial<SimulationConfig>; name: string }) =>
      simulationService.create({
        name: params.name,
        siteParamsId: '',
        pollutionSources: [],
        monitoringWells: [],
        config: params.config as SimulationConfig,
      }),
    onSuccess: (response) => {
      message.success('模拟任务创建成功');
      return response.data as SimulationTask;
    },
    onError: (error: Error) => {
      message.error(`创建失败: ${error.message}`);
    },
  });

  const updateConfigMutation = useMutation({
    mutationFn: (config: Partial<SimulationConfig>) =>
      simulationService.updateConfig(taskId!, { config }),
    onSuccess: () => {
      message.success('配置已更新');
      queryClient.invalidateQueries({ queryKey: ['simulation', taskId] });
    },
    onError: (error: Error) => {
      message.error(`更新失败: ${error.message}`);
    },
  });

  const isPaused = status === 'paused';

  const start = useCallback(async () => {
    await startMutation.mutateAsync();
  }, [startMutation]);

  const pause = useCallback(async () => {
    await pauseMutation.mutateAsync();
  }, [pauseMutation]);

  const resume = useCallback(async () => {
    await resumeMutation.mutateAsync();
  }, [resumeMutation]);

  const rollback = useCallback(async () => {
    await rollbackMutation.mutateAsync();
  }, [rollbackMutation]);

  const create = useCallback(
    async (config: Partial<SimulationConfig>, name: string): Promise<SimulationTask> => {
      const result = await createMutation.mutateAsync({ config, name });
      return result.data;
    },
    [createMutation]
  );

  const updateConfig = useCallback(
    async (config: Partial<SimulationConfig>) => {
      await updateConfigMutation.mutateAsync(config);
    },
    [updateConfigMutation]
  );

  const refresh = useCallback(async () => {
    await refetch();
  }, [refetch]);

  const addLog = useCallback((log: Omit<LogEntry, 'timestamp'>) => {
    const newLog: LogEntry = {
      ...log,
      timestamp: new Date().toISOString(),
    };
    setLogs((prev) => [...prev, newLog]);
  }, []);

  useEffect(() => {
    if (autoRefresh && taskId && isRunning) {
      pollingRef.current = setInterval(() => {
        queryClient.invalidateQueries({ queryKey: ['simulationProgress', taskId] });
      }, refreshInterval);
    }

    return () => {
      if (pollingRef.current) {
        clearInterval(pollingRef.current);
      }
    };
  }, [autoRefresh, taskId, isRunning, refreshInterval, queryClient]);

  return {
    task: task?.data || null,
    status,
    progress,
    logs,
    isLoading,
    isRunning,
    isPaused,
    isError,
    error,
    start,
    pause,
    resume,
    rollback,
    create,
    updateConfig,
    refresh,
    addLog,
  };
}
