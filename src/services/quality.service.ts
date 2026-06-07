import { apiGet, apiPost } from './api';
import type {
  ApiResponse,
  PaginatedResponse,
  QualityStatus,
  QualityErrorLog,
} from '../types';

export interface QualityFilter {
  taskId?: string;
  isConsecutive?: boolean;
  startDate?: string;
  endDate?: string;
}

export interface QualityResumeRequest {
  taskId: string;
  adjustThreshold?: number;
  forceResume?: boolean;
}

const mockQualityStatuses: QualityStatus[] = [
  {
    taskId: 'sim-1',
    isPaused: false,
    consecutiveErrorCount: 0,
    maxConsecutiveErrors: 3,
    lastErrorPercentage: 0.35,
    isWithinThreshold: true,
  },
  {
    taskId: 'sim-4',
    isPaused: true,
    consecutiveErrorCount: 3,
    maxConsecutiveErrors: 3,
    lastErrorPercentage: 2.45,
    isWithinThreshold: false,
    pauseReason: '质量平衡误差连续超过阈值，已自动暂停计算',
    pausedAt: '2024-01-14T09:30:00Z',
  },
  {
    taskId: 'sim-2',
    isPaused: false,
    consecutiveErrorCount: 0,
    maxConsecutiveErrors: 3,
    lastErrorPercentage: 0.12,
    isWithinThreshold: true,
  },
];

const mockQualityErrors: QualityErrorLog[] = [
  {
    id: 'qe-1',
    taskId: 'sim-4',
    errorPercentage: 1.85,
    threshold: 1.0,
    massIn: 500,
    massOut: 490.75,
    massStored: 5,
    calculationStep: 15,
    isConsecutive: false,
    consecutiveCount: 1,
    createdAt: '2024-01-14T09:10:00Z',
  },
  {
    id: 'qe-2',
    taskId: 'sim-4',
    errorPercentage: 2.1,
    threshold: 1.0,
    massIn: 500,
    massOut: 489.5,
    massStored: 6,
    calculationStep: 20,
    isConsecutive: true,
    consecutiveCount: 2,
    createdAt: '2024-01-14T09:20:00Z',
  },
  {
    id: 'qe-3',
    taskId: 'sim-4',
    errorPercentage: 2.45,
    threshold: 1.0,
    massIn: 500,
    massOut: 487.75,
    massStored: 5,
    calculationStep: 25,
    isConsecutive: true,
    consecutiveCount: 3,
    createdAt: '2024-01-14T09:30:00Z',
  },
  {
    id: 'qe-4',
    taskId: 'sim-1',
    errorPercentage: 0.85,
    threshold: 1.0,
    massIn: 1000,
    massOut: 991,
    massStored: 0.5,
    calculationStep: 30,
    isConsecutive: false,
    consecutiveCount: 1,
    createdAt: '2024-01-15T14:00:00Z',
  },
];

const delay = <T>(data: T, ms: number = 500): Promise<T> => {
  return new Promise((resolve) => setTimeout(() => resolve(data), ms));
};

export const qualityService = {
  getStatus: async (taskId: string): Promise<ApiResponse<QualityStatus>> => {
    try {
      return await apiGet<QualityStatus>(`/quality/status/${taskId}`);
    } catch (error) {
      if (import.meta.env.VITE_USE_MOCK === 'true') {
        const status = mockQualityStatuses.find((q) => q.taskId === taskId);
        if (!status) {
          throw new Error('质量监控状态不存在');
        }
        return delay({
          code: 200,
          message: '获取质量状态成功',
          data: status,
          timestamp: Date.now(),
        });
      }
      throw error;
    }
  },

  getAllStatus: async (): Promise<ApiResponse<QualityStatus[]>> => {
    try {
      return await apiGet<QualityStatus[]>('/quality/status');
    } catch (error) {
      if (import.meta.env.VITE_USE_MOCK === 'true') {
        return delay({
          code: 200,
          message: '获取所有质量状态成功',
          data: mockQualityStatuses,
          timestamp: Date.now(),
        });
      }
      throw error;
    }
  },

  getErrorList: async (
    page: number = 1,
    pageSize: number = 10,
    filter?: QualityFilter
  ): Promise<ApiResponse<PaginatedResponse<QualityErrorLog>>> => {
    try {
      return await apiGet<PaginatedResponse<QualityErrorLog>>('/quality/errors', {
        params: { page, pageSize, ...filter },
      });
    } catch (error) {
      if (import.meta.env.VITE_USE_MOCK === 'true') {
        let filtered = [...mockQualityErrors];
        if (filter?.taskId) {
          filtered = filtered.filter((e) => e.taskId === filter.taskId);
        }
        if (filter?.isConsecutive !== undefined) {
          filtered = filtered.filter((e) => e.isConsecutive === filter.isConsecutive);
        }
        const start = (page - 1) * pageSize;
        const end = start + pageSize;
        return delay({
          code: 200,
          message: '获取错误列表成功',
          data: {
            items: filtered.slice(start, end),
            total: filtered.length,
            page,
            pageSize,
          },
          timestamp: Date.now(),
        });
      }
      throw error;
    }
  },

  getErrorDetail: async (id: string): Promise<ApiResponse<QualityErrorLog>> => {
    try {
      return await apiGet<QualityErrorLog>(`/quality/errors/${id}`);
    } catch (error) {
      if (import.meta.env.VITE_USE_MOCK === 'true') {
        const errorLog = mockQualityErrors.find((e) => e.id === id);
        if (!errorLog) {
          throw new Error('错误日志不存在');
        }
        return delay({
          code: 200,
          message: '获取错误详情成功',
          data: errorLog,
          timestamp: Date.now(),
        });
      }
      throw error;
    }
  },

  resume: async (
    request: QualityResumeRequest
  ): Promise<ApiResponse<QualityStatus>> => {
    try {
      return await apiPost<QualityStatus>('/quality/resume', request);
    } catch (error) {
      if (import.meta.env.VITE_USE_MOCK === 'true') {
        const index = mockQualityStatuses.findIndex(
          (q) => q.taskId === request.taskId
        );
        if (index === -1) {
          throw new Error('任务不存在');
        }
        const newThreshold = request.adjustThreshold || mockQualityStatuses[index].maxConsecutiveErrors;
        mockQualityStatuses[index] = {
          ...mockQualityStatuses[index],
          isPaused: false,
          consecutiveErrorCount: 0,
          maxConsecutiveErrors: newThreshold,
          pauseReason: undefined,
          pausedAt: undefined,
        };
        return delay({
          code: 200,
          message: '已恢复计算',
          data: mockQualityStatuses[index],
          timestamp: Date.now(),
        });
      }
      throw error;
    }
  },

  getSummary: async (
    taskId?: string
  ): Promise<ApiResponse<{
    totalChecks: number;
    errorCount: number;
    consecutivePauses: number;
    averageErrorPercentage: number;
    maxErrorPercentage: number;
    isCurrentlyPaused: boolean;
  }>> => {
    try {
      return await apiGet('/quality/summary', { params: { taskId } });
    } catch (error) {
      if (import.meta.env.VITE_USE_MOCK === 'true') {
        let errors = [...mockQualityErrors];
        if (taskId) {
          errors = errors.filter((e) => e.taskId === taskId);
        }
        const status = taskId
          ? mockQualityStatuses.find((q) => q.taskId === taskId)
          : null;
        return delay({
          code: 200,
          message: '获取质量汇总成功',
          data: {
            totalChecks: 100,
            errorCount: errors.length,
            consecutivePauses: errors.filter((e) => e.consecutiveCount >= 3).length,
            averageErrorPercentage:
              errors.reduce((sum, e) => sum + e.errorPercentage, 0) /
              (errors.length || 1),
            maxErrorPercentage: Math.max(
              ...errors.map((e) => e.errorPercentage),
              0
            ),
            isCurrentlyPaused: status?.isPaused || false,
          },
          timestamp: Date.now(),
        });
      }
      throw error;
    }
  },
};
