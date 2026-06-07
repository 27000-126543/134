import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  SimulationTask,
  SimulationStatus,
  SimulationConfig,
  SimulationProgress,
  LogEntry,
  PaginatedResponse,
} from '../types';

interface SimulationFilter {
  status?: SimulationStatus;
  createdBy?: string;
  startDate?: string;
  endDate?: string;
  search?: string;
}

interface SimulationStore {
  tasks: SimulationTask[];
  currentTask: SimulationTask | null;
  selectedTaskIds: string[];
  isLoading: boolean;
  error: string | null;
  pagination: {
    page: number;
    pageSize: number;
    total: number;
  };
  filter: SimulationFilter;

  fetchTasks: (params?: { page?: number; pageSize?: number }) => Promise<void>;
  fetchTask: (id: string) => Promise<SimulationTask>;
  createTask: (data: Partial<SimulationTask>) => Promise<SimulationTask>;
  updateTask: (id: string, data: Partial<SimulationTask>) => Promise<SimulationTask>;
  deleteTask: (id: string) => Promise<void>;
  setCurrentTask: (task: SimulationTask | null) => void;
  setSelectedTaskIds: (ids: string[]) => void;

  startSimulation: (id: string) => Promise<void>;
  pauseSimulation: (id: string) => Promise<void>;
  rollbackSimulation: (id: string, targetStatus: SimulationStatus) => Promise<void>;
  verifySimulation: (id: string) => Promise<void>;
  approveSimulation: (id: string) => Promise<void>;

  updateProgress: (id: string, progress: Partial<SimulationProgress>) => void;
  addLog: (id: string, log: LogEntry) => void;
  updateStatus: (id: string, status: SimulationStatus) => void;

  setFilter: (filter: Partial<SimulationFilter>) => void;
  resetFilter: () => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearStore: () => void;
}

const initialFilter: SimulationFilter = {};

const initialState = {
  tasks: [],
  currentTask: null,
  selectedTaskIds: [],
  isLoading: false,
  error: null,
  pagination: {
    page: 1,
    pageSize: 10,
    total: 0,
  },
  filter: initialFilter,
};

export const useSimulationStore = create<SimulationStore>()(
  persist(
    (set, get) => ({
      ...initialState,

      fetchTasks: async (params) => {
        const { page = 1, pageSize = 10 } = params || {};
        set({ isLoading: true, error: null });
        try {
          const queryParams = new URLSearchParams({
            page: String(page),
            pageSize: String(pageSize),
            ...get().filter,
          });
          const response = await fetch(`/api/simulations?${queryParams}`);
          const data = await response.json();
          if (!response.ok) throw new Error(data.message || '获取任务列表失败');
          
          const result: PaginatedResponse<SimulationTask> = data.data;
          set({
            tasks: result.items,
            pagination: {
              page: result.page,
              pageSize: result.pageSize,
              total: result.total,
            },
            isLoading: false,
          });
        } catch (error) {
          const message = error instanceof Error ? error.message : '获取任务列表失败';
          set({ error: message, isLoading: false });
          throw error;
        }
      },

      fetchTask: async (id: string) => {
        set({ isLoading: true, error: null });
        try {
          const response = await fetch(`/api/simulations/${id}`);
          const data = await response.json();
          if (!response.ok) throw new Error(data.message || '获取任务详情失败');
          
          const task: SimulationTask = data.data;
          set({ currentTask: task, isLoading: false });
          return task;
        } catch (error) {
          const message = error instanceof Error ? error.message : '获取任务详情失败';
          set({ error: message, isLoading: false });
          throw error;
        }
      },

      createTask: async (taskData: Partial<SimulationTask>) => {
        set({ isLoading: true, error: null });
        try {
          const response = await fetch('/api/simulations', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(taskData),
          });
          const data = await response.json();
          if (!response.ok) throw new Error(data.message || '创建任务失败');
          
          const task: SimulationTask = data.data;
          set((state) => ({
            tasks: [task, ...state.tasks],
            isLoading: false,
          }));
          return task;
        } catch (error) {
          const message = error instanceof Error ? error.message : '创建任务失败';
          set({ error: message, isLoading: false });
          throw error;
        }
      },

      updateTask: async (id: string, taskData: Partial<SimulationTask>) => {
        set({ isLoading: true, error: null });
        try {
          const response = await fetch(`/api/simulations/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(taskData),
          });
          const data = await response.json();
          if (!response.ok) throw new Error(data.message || '更新任务失败');
          
          const task: SimulationTask = data.data;
          set((state) => ({
            tasks: state.tasks.map((t) => (t.id === id ? task : t)),
            currentTask: state.currentTask?.id === id ? task : state.currentTask,
            isLoading: false,
          }));
          return task;
        } catch (error) {
          const message = error instanceof Error ? error.message : '更新任务失败';
          set({ error: message, isLoading: false });
          throw error;
        }
      },

      deleteTask: async (id: string) => {
        set({ isLoading: true, error: null });
        try {
          const response = await fetch(`/api/simulations/${id}`, {
            method: 'DELETE',
          });
          const data = await response.json();
          if (!response.ok) throw new Error(data.message || '删除任务失败');
          
          set((state) => ({
            tasks: state.tasks.filter((t) => t.id !== id),
            currentTask: state.currentTask?.id === id ? null : state.currentTask,
            selectedTaskIds: state.selectedTaskIds.filter((tid) => tid !== id),
            isLoading: false,
          }));
        } catch (error) {
          const message = error instanceof Error ? error.message : '删除任务失败';
          set({ error: message, isLoading: false });
          throw error;
        }
      },

      setCurrentTask: (task: SimulationTask | null) => {
        set({ currentTask: task });
      },

      setSelectedTaskIds: (ids: string[]) => {
        set({ selectedTaskIds: ids });
      },

      startSimulation: async (id: string) => {
        set({ isLoading: true, error: null });
        try {
          const response = await fetch(`/api/simulations/${id}/start`, {
            method: 'POST',
          });
          const data = await response.json();
          if (!response.ok) throw new Error(data.message || '启动模拟失败');
          
          get().updateStatus(id, 'preprocessing');
          set({ isLoading: false });
        } catch (error) {
          const message = error instanceof Error ? error.message : '启动模拟失败';
          set({ error: message, isLoading: false });
          throw error;
        }
      },

      pauseSimulation: async (id: string) => {
        set({ isLoading: true, error: null });
        try {
          const response = await fetch(`/api/simulations/${id}/pause`, {
            method: 'POST',
          });
          const data = await response.json();
          if (!response.ok) throw new Error(data.message || '暂停模拟失败');
          
          set({ isLoading: false });
        } catch (error) {
          const message = error instanceof Error ? error.message : '暂停模拟失败';
          set({ error: message, isLoading: false });
          throw error;
        }
      },

      rollbackSimulation: async (id: string, targetStatus: SimulationStatus) => {
        set({ isLoading: true, error: null });
        try {
          const response = await fetch(`/api/simulations/${id}/rollback`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ targetStatus }),
          });
          const data = await response.json();
          if (!response.ok) throw new Error(data.message || '回滚模拟失败');
          
          get().updateStatus(id, targetStatus);
          set({ isLoading: false });
        } catch (error) {
          const message = error instanceof Error ? error.message : '回滚模拟失败';
          set({ error: message, isLoading: false });
          throw error;
        }
      },

      verifySimulation: async (id: string) => {
        set({ isLoading: true, error: null });
        try {
          const response = await fetch(`/api/simulations/${id}/verify`, {
            method: 'POST',
          });
          const data = await response.json();
          if (!response.ok) throw new Error(data.message || '验证模拟失败');
          
          get().updateStatus(id, 'engineer_verifying');
          set({ isLoading: false });
        } catch (error) {
          const message = error instanceof Error ? error.message : '验证模拟失败';
          set({ error: message, isLoading: false });
          throw error;
        }
      },

      approveSimulation: async (id: string) => {
        set({ isLoading: true, error: null });
        try {
          const response = await fetch(`/api/simulations/${id}/approve`, {
            method: 'POST',
          });
          const data = await response.json();
          if (!response.ok) throw new Error(data.message || '审批模拟失败');
          
          get().updateStatus(id, 'supervisor_approving');
          set({ isLoading: false });
        } catch (error) {
          const message = error instanceof Error ? error.message : '审批模拟失败';
          set({ error: message, isLoading: false });
          throw error;
        }
      },

      updateProgress: (id: string, progress: Partial<SimulationProgress>) => {
        set((state) => ({
          tasks: state.tasks.map((t) =>
            t.id === id
              ? { ...t, progress: { ...t.progress, ...progress } }
              : t
          ),
          currentTask:
            state.currentTask?.id === id
              ? { ...state.currentTask, progress: { ...state.currentTask.progress, ...progress } }
              : state.currentTask,
        }));
      },

      addLog: (id: string, log: LogEntry) => {
        set((state) => ({
          tasks: state.tasks.map((t) =>
            t.id === id
              ? {
                  ...t,
                  progress: {
                    ...t.progress,
                    logs: [...t.progress.logs, log],
                  },
                }
              : t
          ),
          currentTask:
            state.currentTask?.id === id
              ? {
                  ...state.currentTask,
                  progress: {
                    ...state.currentTask.progress,
                    logs: [...state.currentTask.progress.logs, log],
                  },
                }
              : state.currentTask,
        }));
      },

      updateStatus: (id: string, status: SimulationStatus) => {
        set((state) => ({
          tasks: state.tasks.map((t) =>
            t.id === id ? { ...t, status, updatedAt: new Date().toISOString() } : t
          ),
          currentTask:
            state.currentTask?.id === id
              ? { ...state.currentTask, status, updatedAt: new Date().toISOString() }
              : state.currentTask,
        }));
      },

      setFilter: (filter: Partial<SimulationFilter>) => {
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
      name: 'simulation-storage',
      partialize: (state) => ({
        currentTask: state.currentTask,
        selectedTaskIds: state.selectedTaskIds,
        filter: state.filter,
      }),
    }
  )
);
