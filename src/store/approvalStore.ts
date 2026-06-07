import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  ApprovalRecord,
  ApprovalStatus,
  ApprovalFilter,
  ApprovalStats,
  ApprovalActionRequest,
  PaginatedResponse,
} from '../types';

interface ApprovalStore {
  approvals: ApprovalRecord[];
  currentApproval: ApprovalRecord | null;
  selectedApprovalIds: string[];
  stats: ApprovalStats;
  isLoading: boolean;
  error: string | null;
  pagination: {
    page: number;
    pageSize: number;
    total: number;
  };
  filter: ApprovalFilter;

  fetchApprovals: (params?: { page?: number; pageSize?: number }) => Promise<void>;
  fetchApproval: (id: string) => Promise<ApprovalRecord>;
  fetchStats: () => Promise<void>;

  engineerVerify: (
    id: string,
    data: ApprovalActionRequest
  ) => Promise<ApprovalRecord>;
  supervisorApprove: (
    id: string,
    data: ApprovalActionRequest
  ) => Promise<ApprovalRecord>;
  rejectApproval: (
    id: string,
    data: ApprovalActionRequest
  ) => Promise<ApprovalRecord>;
  notifyExecution: (id: string) => Promise<void>;

  setCurrentApproval: (approval: ApprovalRecord | null) => void;
  setSelectedApprovalIds: (ids: string[]) => void;
  updateApproval: (id: string, data: Partial<ApprovalRecord>) => void;

  setFilter: (filter: Partial<ApprovalFilter>) => void;
  resetFilter: () => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearStore: () => void;
}

const initialFilter: ApprovalFilter = {};

const initialStats: ApprovalStats = {
  total: 0,
  pending: 0,
  engineerApproved: 0,
  approved: 0,
  rejected: 0,
  averageApprovalTime: 0,
};

const initialState = {
  approvals: [],
  currentApproval: null,
  selectedApprovalIds: [],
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

export const useApprovalStore = create<ApprovalStore>()(
  persist(
    (set, get) => ({
      ...initialState,

      fetchApprovals: async (params) => {
        const { page = 1, pageSize = 10 } = params || {};
        set({ isLoading: true, error: null });
        try {
          const queryParams = new URLSearchParams({
            page: String(page),
            pageSize: String(pageSize),
            ...get().filter,
          });
          const response = await fetch(`/api/approvals?${queryParams}`);
          const data = await response.json();
          if (!response.ok) throw new Error(data.message || '获取审批列表失败');
          
          const result: PaginatedResponse<ApprovalRecord> = data.data;
          set({
            approvals: result.items,
            pagination: {
              page: result.page,
              pageSize: result.pageSize,
              total: result.total,
            },
            isLoading: false,
          });
        } catch (error) {
          const message = error instanceof Error ? error.message : '获取审批列表失败';
          set({ error: message, isLoading: false });
          throw error;
        }
      },

      fetchApproval: async (id: string) => {
        set({ isLoading: true, error: null });
        try {
          const response = await fetch(`/api/approvals/${id}`);
          const data = await response.json();
          if (!response.ok) throw new Error(data.message || '获取审批详情失败');
          
          const approval: ApprovalRecord = data.data;
          set({ currentApproval: approval, isLoading: false });
          return approval;
        } catch (error) {
          const message = error instanceof Error ? error.message : '获取审批详情失败';
          set({ error: message, isLoading: false });
          throw error;
        }
      },

      fetchStats: async () => {
        set({ isLoading: true, error: null });
        try {
          const queryParams = new URLSearchParams(get().filter as Record<string, string>);
          const response = await fetch(`/api/approvals/stats?${queryParams}`);
          const data = await response.json();
          if (!response.ok) throw new Error(data.message || '获取审批统计失败');
          
          const stats: ApprovalStats = data.data;
          set({ stats, isLoading: false });
        } catch (error) {
          const message = error instanceof Error ? error.message : '获取审批统计失败';
          set({ error: message, isLoading: false });
        }
      },

      engineerVerify: async (id: string, actionData: ApprovalActionRequest) => {
        set({ isLoading: true, error: null });
        try {
          const response = await fetch(`/api/approvals/${id}/engineer-verify`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(actionData),
          });
          const data = await response.json();
          if (!response.ok) throw new Error(data.message || '工程师验证失败');
          
          const approval: ApprovalRecord = data.data;
          set((state) => ({
            approvals: state.approvals.map((a) => (a.id === id ? approval : a)),
            currentApproval:
              state.currentApproval?.id === id ? approval : state.currentApproval,
            isLoading: false,
          }));
          return approval;
        } catch (error) {
          const message = error instanceof Error ? error.message : '工程师验证失败';
          set({ error: message, isLoading: false });
          throw error;
        }
      },

      supervisorApprove: async (id: string, actionData: ApprovalActionRequest) => {
        set({ isLoading: true, error: null });
        try {
          const response = await fetch(`/api/approvals/${id}/supervisor-approve`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(actionData),
          });
          const data = await response.json();
          if (!response.ok) throw new Error(data.message || '主管审批失败');
          
          const approval: ApprovalRecord = data.data;
          set((state) => ({
            approvals: state.approvals.map((a) => (a.id === id ? approval : a)),
            currentApproval:
              state.currentApproval?.id === id ? approval : state.currentApproval,
            isLoading: false,
          }));
          return approval;
        } catch (error) {
          const message = error instanceof Error ? error.message : '主管审批失败';
          set({ error: message, isLoading: false });
          throw error;
        }
      },

      rejectApproval: async (id: string, actionData: ApprovalActionRequest) => {
        set({ isLoading: true, error: null });
        try {
          const response = await fetch(`/api/approvals/${id}/reject`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(actionData),
          });
          const data = await response.json();
          if (!response.ok) throw new Error(data.message || '驳回审批失败');
          
          const approval: ApprovalRecord = data.data;
          set((state) => ({
            approvals: state.approvals.map((a) => (a.id === id ? approval : a)),
            currentApproval:
              state.currentApproval?.id === id ? approval : state.currentApproval,
            isLoading: false,
          }));
          return approval;
        } catch (error) {
          const message = error instanceof Error ? error.message : '驳回审批失败';
          set({ error: message, isLoading: false });
          throw error;
        }
      },

      notifyExecution: async (id: string) => {
        set({ isLoading: true, error: null });
        try {
          const response = await fetch(`/api/approvals/${id}/notify-execution`, {
            method: 'POST',
          });
          const data = await response.json();
          if (!response.ok) throw new Error(data.message || '通知执行人员失败');
          
          set((state) => ({
            approvals: state.approvals.map((a) =>
              a.id === id
                ? {
                    ...a,
                    notifiedToExecution: true,
                    executionNotifiedAt: new Date().toISOString(),
                  }
                : a
            ),
            currentApproval:
              state.currentApproval?.id === id
                ? {
                    ...state.currentApproval,
                    notifiedToExecution: true,
                    executionNotifiedAt: new Date().toISOString(),
                  }
                : state.currentApproval,
            isLoading: false,
          }));
        } catch (error) {
          const message = error instanceof Error ? error.message : '通知执行人员失败';
          set({ error: message, isLoading: false });
          throw error;
        }
      },

      setCurrentApproval: (approval: ApprovalRecord | null) => {
        set({ currentApproval: approval });
      },

      setSelectedApprovalIds: (ids: string[]) => {
        set({ selectedApprovalIds: ids });
      },

      updateApproval: (id: string, data: Partial<ApprovalRecord>) => {
        set((state) => ({
          approvals: state.approvals.map((a) =>
            a.id === id ? { ...a, ...data } : a
          ),
          currentApproval:
            state.currentApproval?.id === id
              ? { ...state.currentApproval, ...data }
              : state.currentApproval,
        }));
      },

      setFilter: (filter: Partial<ApprovalFilter>) => {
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
      name: 'approval-storage',
      partialize: (state) => ({
        currentApproval: state.currentApproval,
        selectedApprovalIds: state.selectedApprovalIds,
        filter: state.filter,
        stats: state.stats,
      }),
    }
  )
);
