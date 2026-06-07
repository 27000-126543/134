import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  Warning,
  WarningLevel,
  WarningStatus,
  WarningFilter,
  WarningStats,
  WarningReviewRequest,
  PaginatedResponse,
} from '../types';

interface WarningStore {
  warnings: Warning[];
  selectedWarning: Warning | null;
  selectedWarningIds: string[];
  stats: WarningStats;
  isLoading: boolean;
  error: string | null;
  pagination: {
    page: number;
    pageSize: number;
    total: number;
  };
  filter: WarningFilter;

  fetchWarnings: (params?: { page?: number; pageSize?: number }) => Promise<void>;
  fetchWarning: (id: string) => Promise<Warning>;
  fetchStats: () => Promise<void>;
  reviewWarning: (id: string, data: WarningReviewRequest) => Promise<Warning>;
  batchReview: (ids: string[], data: WarningReviewRequest) => Promise<void>;
  deleteWarning: (id: string) => Promise<void>;
  batchDelete: (ids: string[]) => Promise<void>;
  setSelectedWarning: (warning: Warning | null) => void;
  setSelectedWarningIds: (ids: string[]) => void;
  addWarning: (warning: Warning) => void;
  updateWarning: (id: string, data: Partial<Warning>) => void;

  setFilter: (filter: Partial<WarningFilter>) => void;
  resetFilter: () => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearStore: () => void;
}

const initialFilter: WarningFilter = {};

const initialStats: WarningStats = {
  total: 0,
  pending: 0,
  reviewed: 0,
  ignored: 0,
  byLevel: {
    attention: 0,
    warning: 0,
    critical: 0,
  },
};

const initialState = {
  warnings: [],
  selectedWarning: null,
  selectedWarningIds: [],
  stats: initialStats,
  isLoading: false,
  error: null,
  pagination: {
    page: 1,
    pageSize: 10,
    total: 0,
  },
  filter: initialFilter,
};

export const useWarningStore = create<WarningStore>()(
  persist(
    (set, get) => ({
      ...initialState,

      fetchWarnings: async (params) => {
        const { page = 1, pageSize = 10 } = params || {};
        set({ isLoading: true, error: null });
        try {
          const queryParams = new URLSearchParams({
            page: String(page),
            pageSize: String(pageSize),
            ...get().filter,
          });
          const response = await fetch(`/api/warnings?${queryParams}`);
          const data = await response.json();
          if (!response.ok) throw new Error(data.message || '获取预警列表失败');
          
          const result: PaginatedResponse<Warning> = data.data;
          set({
            warnings: result.items,
            pagination: {
              page: result.page,
              pageSize: result.pageSize,
              total: result.total,
            },
            isLoading: false,
          });
        } catch (error) {
          const message = error instanceof Error ? error.message : '获取预警列表失败';
          set({ error: message, isLoading: false });
          throw error;
        }
      },

      fetchWarning: async (id: string) => {
        set({ isLoading: true, error: null });
        try {
          const response = await fetch(`/api/warnings/${id}`);
          const data = await response.json();
          if (!response.ok) throw new Error(data.message || '获取预警详情失败');
          
          const warning: Warning = data.data;
          set({ selectedWarning: warning, isLoading: false });
          return warning;
        } catch (error) {
          const message = error instanceof Error ? error.message : '获取预警详情失败';
          set({ error: message, isLoading: false });
          throw error;
        }
      },

      fetchStats: async () => {
        set({ isLoading: true, error: null });
        try {
          const queryParams = new URLSearchParams(get().filter as Record<string, string>);
          const response = await fetch(`/api/warnings/stats?${queryParams}`);
          const data = await response.json();
          if (!response.ok) throw new Error(data.message || '获取预警统计失败');
          
          const stats: WarningStats = data.data;
          set({ stats, isLoading: false });
        } catch (error) {
          const message = error instanceof Error ? error.message : '获取预警统计失败';
          set({ error: message, isLoading: false });
        }
      },

      reviewWarning: async (id: string, reviewData: WarningReviewRequest) => {
        set({ isLoading: true, error: null });
        try {
          const response = await fetch(`/api/warnings/${id}/review`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(reviewData),
          });
          const data = await response.json();
          if (!response.ok) throw new Error(data.message || '复核预警失败');
          
          const warning: Warning = data.data;
          set((state) => ({
            warnings: state.warnings.map((w) => (w.id === id ? warning : w)),
            selectedWarning:
              state.selectedWarning?.id === id ? warning : state.selectedWarning,
            isLoading: false,
          }));
          return warning;
        } catch (error) {
          const message = error instanceof Error ? error.message : '复核预警失败';
          set({ error: message, isLoading: false });
          throw error;
        }
      },

      batchReview: async (ids: string[], reviewData: WarningReviewRequest) => {
        set({ isLoading: true, error: null });
        try {
          const response = await fetch('/api/warnings/batch-review', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ids, ...reviewData }),
          });
          const data = await response.json();
          if (!response.ok) throw new Error(data.message || '批量复核失败');
          
          const reviewedIds = new Set(ids);
          const reviewUpdates: Partial<Warning> = {
            status: reviewData.status,
            reviewComment: reviewData.comment,
            reviewedAt: new Date().toISOString(),
          };
          
          set((state) => ({
            warnings: state.warnings.map((w) =>
              reviewedIds.has(w.id) ? { ...w, ...reviewUpdates } : w
            ),
            selectedWarningIds: [],
            isLoading: false,
          }));
        } catch (error) {
          const message = error instanceof Error ? error.message : '批量复核失败';
          set({ error: message, isLoading: false });
          throw error;
        }
      },

      deleteWarning: async (id: string) => {
        set({ isLoading: true, error: null });
        try {
          const response = await fetch(`/api/warnings/${id}`, {
            method: 'DELETE',
          });
          const data = await response.json();
          if (!response.ok) throw new Error(data.message || '删除预警失败');
          
          set((state) => ({
            warnings: state.warnings.filter((w) => w.id !== id),
            selectedWarning:
              state.selectedWarning?.id === id ? null : state.selectedWarning,
            selectedWarningIds: state.selectedWarningIds.filter((wid) => wid !== id),
            isLoading: false,
          }));
        } catch (error) {
          const message = error instanceof Error ? error.message : '删除预警失败';
          set({ error: message, isLoading: false });
          throw error;
        }
      },

      batchDelete: async (ids: string[]) => {
        set({ isLoading: true, error: null });
        try {
          const response = await fetch('/api/warnings/batch-delete', {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ids }),
          });
          const data = await response.json();
          if (!response.ok) throw new Error(data.message || '批量删除失败');
          
          const deletedIds = new Set(ids);
          set((state) => ({
            warnings: state.warnings.filter((w) => !deletedIds.has(w.id)),
            selectedWarning:
              state.selectedWarning && deletedIds.has(state.selectedWarning.id)
                ? null
                : state.selectedWarning,
            selectedWarningIds: [],
            isLoading: false,
          }));
        } catch (error) {
          const message = error instanceof Error ? error.message : '批量删除失败';
          set({ error: message, isLoading: false });
          throw error;
        }
      },

      setSelectedWarning: (warning: Warning | null) => {
        set({ selectedWarning: warning });
      },

      setSelectedWarningIds: (ids: string[]) => {
        set({ selectedWarningIds: ids });
      },

      addWarning: (warning: Warning) => {
        set((state) => ({
          warnings: [warning, ...state.warnings],
        }));
      },

      updateWarning: (id: string, data: Partial<Warning>) => {
        set((state) => ({
          warnings: state.warnings.map((w) =>
            w.id === id ? { ...w, ...data } : w
          ),
          selectedWarning:
            state.selectedWarning?.id === id
              ? { ...state.selectedWarning, ...data }
              : state.selectedWarning,
        }));
      },

      setFilter: (filter: Partial<WarningFilter>) => {
        set((state) => ({ filter: { ...state.filter, ...filter } }));
      },

      resetFilter: () => {
        set({ filter: initialFilter });
      },

      setLoading: (loading: boolean) => {
        set({ isLoading: loading });
      },

      setError: (error: string | null) => {
        set({ error });
      },

      clearStore: () => {
        set(initialState);
      },
    }),
    {
      name: 'warning-storage',
      partialize: (state) => ({
        selectedWarning: state.selectedWarning,
        selectedWarningIds: state.selectedWarningIds,
        filter: state.filter,
        stats: state.stats,
      }),
    }
  )
);
