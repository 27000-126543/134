import { apiGet, apiPut } from './api';
import type {
  ApiResponse,
  PaginatedResponse,
  Warning,
  WarningReviewRequest,
  WarningFilter,
  WarningStats,
} from '../types';

const mockWarnings: Warning[] = [
  {
    id: 'warn-1',
    taskId: 'sim-1',
    level: 'critical',
    contaminantId: 'cont-1',
    contaminantName: '三氯乙烯',
    concentration: 25.5,
    threshold: 5,
    location: { x: 500, y: 500, z: -15 },
    timestamp: '2024-01-15T12:30:00Z',
    status: 'pending',
  },
  {
    id: 'warn-2',
    taskId: 'sim-1',
    level: 'warning',
    contaminantId: 'cont-2',
    contaminantName: '四氯乙烯',
    concentration: 8.2,
    threshold: 5,
    location: { x: 520, y: 480, z: -12 },
    timestamp: '2024-01-15T12:35:00Z',
    status: 'pending',
  },
  {
    id: 'warn-3',
    taskId: 'sim-2',
    level: 'attention',
    contaminantId: 'cont-3',
    contaminantName: '苯',
    concentration: 12.5,
    threshold: 10,
    location: { x: 300, y: 700, z: -8 },
    timestamp: '2024-01-12T14:20:00Z',
    status: 'reviewed',
    reviewedBy: '1',
    reviewedAt: '2024-01-12T15:00:00Z',
    reviewComment: '浓度接近阈值，需要密切关注',
  },
  {
    id: 'warn-4',
    taskId: 'sim-2',
    level: 'critical',
    contaminantId: 'cont-4',
    contaminantName: '铬(VI)',
    concentration: 0.12,
    threshold: 0.05,
    location: { x: 310, y: 720, z: -10 },
    timestamp: '2024-01-12T14:25:00Z',
    status: 'ignored',
    reviewedBy: '1',
    reviewedAt: '2024-01-12T15:10:00Z',
    reviewComment: '该区域已完成治理，数据为历史残留',
  },
  {
    id: 'warn-5',
    taskId: 'sim-1',
    level: 'warning',
    contaminantId: 'cont-1',
    contaminantName: '三氯乙烯',
    concentration: 6.8,
    threshold: 5,
    location: { x: 550, y: 550, z: -18 },
    timestamp: '2024-01-15T12:40:00Z',
    status: 'pending',
  },
];

const delay = <T>(data: T, ms: number = 500): Promise<T> => {
  return new Promise((resolve) => setTimeout(() => resolve(data), ms));
};

export const warningService = {
  getList: async (
    page: number = 1,
    pageSize: number = 10,
    filter?: WarningFilter
  ): Promise<ApiResponse<PaginatedResponse<Warning>>> => {
    try {
      return await apiGet<PaginatedResponse<Warning>>('/warnings', {
        params: { page, pageSize, ...filter },
      });
    } catch (error) {
      if (import.meta.env.VITE_USE_MOCK === 'true') {
        let filtered = [...mockWarnings];
        if (filter?.taskId) {
          filtered = filtered.filter((w) => w.taskId === filter.taskId);
        }
        if (filter?.level) {
          filtered = filtered.filter((w) => w.level === filter.level);
        }
        if (filter?.status) {
          filtered = filtered.filter((w) => w.status === filter.status);
        }
        if (filter?.contaminantId) {
          filtered = filtered.filter((w) => w.contaminantId === filter.contaminantId);
        }
        if (filter?.startDate) {
          filtered = filtered.filter((w) => w.timestamp >= filter.startDate!);
        }
        if (filter?.endDate) {
          filtered = filtered.filter((w) => w.timestamp <= filter.endDate!);
        }
        const start = (page - 1) * pageSize;
        const end = start + pageSize;
        return delay({
          code: 200,
          message: '获取预警列表成功',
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

  getStats: async (
    filter?: WarningFilter
  ): Promise<ApiResponse<WarningStats>> => {
    try {
      return await apiGet<WarningStats>('/warnings/stats', { params: filter });
    } catch (error) {
      if (import.meta.env.VITE_USE_MOCK === 'true') {
        let filtered = [...mockWarnings];
        if (filter?.taskId) {
          filtered = filtered.filter((w) => w.taskId === filter.taskId);
        }
        const stats: WarningStats = {
          total: filtered.length,
          pending: filtered.filter((w) => w.status === 'pending').length,
          reviewed: filtered.filter((w) => w.status === 'reviewed').length,
          ignored: filtered.filter((w) => w.status === 'ignored').length,
          byLevel: {
            attention: filtered.filter((w) => w.level === 'attention').length,
            warning: filtered.filter((w) => w.level === 'warning').length,
            critical: filtered.filter((w) => w.level === 'critical').length,
          },
        };
        return delay({
          code: 200,
          message: '获取预警统计成功',
          data: stats,
          timestamp: Date.now(),
        });
      }
      throw error;
    }
  },

  getDetail: async (id: string): Promise<ApiResponse<Warning>> => {
    try {
      return await apiGet<Warning>(`/warnings/${id}`);
    } catch (error) {
      if (import.meta.env.VITE_USE_MOCK === 'true') {
        const warning = mockWarnings.find((w) => w.id === id);
        if (!warning) {
          throw new Error('预警不存在');
        }
        return delay({
          code: 200,
          message: '获取预警详情成功',
          data: warning,
          timestamp: Date.now(),
        });
      }
      throw error;
    }
  },

  review: async (
    id: string,
    request: WarningReviewRequest
  ): Promise<ApiResponse<Warning>> => {
    try {
      return await apiPut<Warning>(`/warnings/${id}/review`, request);
    } catch (error) {
      if (import.meta.env.VITE_USE_MOCK === 'true') {
        const index = mockWarnings.findIndex((w) => w.id === id);
        if (index === -1) {
          throw new Error('预警不存在');
        }
        const updated: Warning = {
          ...mockWarnings[index],
          status: request.status,
          reviewedBy: '1',
          reviewedAt: new Date().toISOString(),
          reviewComment: request.comment,
        };
        mockWarnings[index] = updated;
        return delay({
          code: 200,
          message: '预警复核成功',
          data: updated,
          timestamp: Date.now(),
        });
      }
      throw error;
    }
  },

  batchReview: async (
    ids: string[],
    request: WarningReviewRequest
  ): Promise<ApiResponse<{ updatedCount: number }>> => {
    try {
      return await apiPut<{ updatedCount: number }>('/warnings/batch-review', {
        ids,
        ...request,
      });
    } catch (error) {
      if (import.meta.env.VITE_USE_MOCK === 'true') {
        ids.forEach((id) => {
          const index = mockWarnings.findIndex((w) => w.id === id);
          if (index !== -1) {
            mockWarnings[index] = {
              ...mockWarnings[index],
              status: request.status,
              reviewedBy: '1',
              reviewedAt: new Date().toISOString(),
              reviewComment: request.comment,
            };
          }
        });
        return delay({
          code: 200,
          message: '批量复核成功',
          data: { updatedCount: ids.length },
          timestamp: Date.now(),
        });
      }
      throw error;
    }
  },
};
