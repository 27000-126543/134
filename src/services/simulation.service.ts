import { apiGet, apiPost, apiPut, apiDelete } from './api';
import type {
  ApiResponse,
  PaginatedResponse,
  SimulationTask,
  SimulationConfig,
  SimulationProgress,
  SimulationResult,
  LogEntry,
  SimulationStatus,
} from '../types';

export interface SimulationCreateRequest {
  name: string;
  siteParamsId: string;
  pollutionSources: string[];
  monitoringWells: string[];
  config: SimulationConfig;
}

export interface SimulationUpdateRequest {
  name?: string;
  config?: Partial<SimulationConfig>;
}

export interface SimulationFilter {
  status?: SimulationStatus;
  siteParamsId?: string;
  createdBy?: string;
  keyword?: string;
  startDate?: string;
  endDate?: string;
}

const mockConfig: SimulationConfig = {
  gridResolution: { x: 100, y: 100, z: 10 },
  simulationPeriod: { start: '2024-01-01', end: '2024-12-31' },
  timeStep: 30,
  flowModel: 'modflow',
  transportModel: 'mt3dms',
  dispersionCoefficient: 10,
  molecularDiffusion: 0.0001,
  qualityBalanceThreshold: 1,
  convergenceCriteria: 0.001,
  maxIterations: 1000,
};

const mockProgress: SimulationProgress = {
  currentStep: 45,
  totalSteps: 100,
  percentComplete: 45,
  currentPhase: 'flow_calculating',
  estimatedTimeRemaining: 1200,
  logs: [
    { timestamp: '2024-01-15T10:00:00Z', level: 'info', message: '开始预处理数据' },
    { timestamp: '2024-01-15T10:05:00Z', level: 'info', message: '数据预处理完成' },
    { timestamp: '2024-01-15T10:10:00Z', level: 'info', message: '开始网格划分' },
    { timestamp: '2024-01-15T10:30:00Z', level: 'info', message: '网格划分完成' },
    { timestamp: '2024-01-15T10:35:00Z', level: 'info', message: '开始水流计算' },
    { timestamp: '2024-01-15T10:40:00Z', level: 'warning', message: '计算收敛速度较慢，建议调整参数' },
  ],
};

const mockTasks: SimulationTask[] = [
  {
    id: 'sim-1',
    name: '化工园区A场地模拟任务001',
    status: 'flow_calculating',
    siteParamsId: 'site-1',
    pollutionSources: ['source-1', 'source-2'],
    monitoringWells: ['well-1', 'well-2', 'well-3'],
    config: mockConfig,
    progress: mockProgress,
    warnings: [],
    results: null,
    approval: null,
    createdAt: '2024-01-15T10:00:00Z',
    createdBy: '1',
    updatedAt: '2024-01-15T10:45:00Z',
  },
  {
    id: 'sim-2',
    name: '炼油厂B场地模拟任务002',
    status: 'completed',
    siteParamsId: 'site-2',
    pollutionSources: ['source-3'],
    monitoringWells: ['well-4', 'well-5'],
    config: { ...mockConfig, gridResolution: { x: 80, y: 80, z: 8 } },
    progress: { ...mockProgress, currentStep: 100, totalSteps: 100, percentComplete: 100, currentPhase: 'completed', estimatedTimeRemaining: 0 },
    warnings: [],
    results: null,
    approval: null,
    createdAt: '2024-01-10T08:00:00Z',
    createdBy: '1',
    updatedAt: '2024-01-12T16:30:00Z',
  },
  {
    id: 'sim-3',
    name: '化工园区A场地模拟任务003',
    status: 'pending',
    siteParamsId: 'site-1',
    pollutionSources: ['source-1'],
    monitoringWells: ['well-1', 'well-2'],
    config: { ...mockConfig, transportModel: 'mt3d' },
    progress: { currentStep: 0, totalSteps: 100, percentComplete: 0, currentPhase: 'pending', estimatedTimeRemaining: 3600, logs: [] },
    warnings: [],
    results: null,
    approval: null,
    createdAt: '2024-01-16T14:00:00Z',
    createdBy: '1',
    updatedAt: '2024-01-16T14:00:00Z',
  },
  {
    id: 'sim-4',
    name: '电镀厂C场地模拟任务004',
    status: 'error',
    siteParamsId: 'site-3',
    pollutionSources: ['source-4'],
    monitoringWells: ['well-3'],
    config: mockConfig,
    progress: {
      currentStep: 25,
      totalSteps: 100,
      percentComplete: 25,
      currentPhase: 'error',
      estimatedTimeRemaining: 0,
      logs: [
        { timestamp: '2024-01-14T09:00:00Z', level: 'info', message: '开始预处理数据' },
        { timestamp: '2024-01-14T09:30:00Z', level: 'error', message: '网格划分失败：边界条件冲突' },
      ],
    },
    warnings: [],
    results: null,
    approval: null,
    createdAt: '2024-01-14T09:00:00Z',
    createdBy: '1',
    updatedAt: '2024-01-14T09:30:00Z',
  },
];

const delay = <T>(data: T, ms: number = 500): Promise<T> => {
  return new Promise((resolve) => setTimeout(() => resolve(data), ms));
};

export const simulationService = {
  getList: async (
    page: number = 1,
    pageSize: number = 10,
    filter?: SimulationFilter
  ): Promise<ApiResponse<PaginatedResponse<SimulationTask>>> => {
    try {
      return await apiGet<PaginatedResponse<SimulationTask>>('/simulations', {
        params: { page, pageSize, ...filter },
      });
    } catch (error) {
      if (import.meta.env.VITE_USE_MOCK === 'true') {
        let filtered = [...mockTasks];
        if (filter?.status) {
          filtered = filtered.filter((s) => s.status === filter.status);
        }
        if (filter?.keyword) {
          filtered = filtered.filter((s) => s.name.includes(filter.keyword!));
        }
        const start = (page - 1) * pageSize;
        const end = start + pageSize;
        return delay({
          code: 200,
          message: '获取模拟任务列表成功',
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

  getDetail: async (id: string): Promise<ApiResponse<SimulationTask>> => {
    try {
      return await apiGet<SimulationTask>(`/simulations/${id}`);
    } catch (error) {
      if (import.meta.env.VITE_USE_MOCK === 'true') {
        const task = mockTasks.find((s) => s.id === id);
        if (!task) {
          throw new Error('模拟任务不存在');
        }
        return delay({
          code: 200,
          message: '获取模拟任务详情成功',
          data: task,
          timestamp: Date.now(),
        });
      }
      throw error;
    }
  },

  create: async (
    request: SimulationCreateRequest
  ): Promise<ApiResponse<SimulationTask>> => {
    try {
      return await apiPost<SimulationTask>('/simulations', request);
    } catch (error) {
      if (import.meta.env.VITE_USE_MOCK === 'true') {
        const newTask: SimulationTask = {
          ...request,
          id: 'sim-' + Date.now(),
          status: 'pending',
          progress: { currentStep: 0, totalSteps: 100, percentComplete: 0, currentPhase: 'pending', estimatedTimeRemaining: 3600, logs: [] },
          warnings: [],
          results: null,
          approval: null,
          createdAt: new Date().toISOString(),
          createdBy: '1',
          updatedAt: new Date().toISOString(),
        };
        mockTasks.unshift(newTask);
        return delay({
          code: 200,
          message: '创建模拟任务成功',
          data: newTask,
          timestamp: Date.now(),
        });
      }
      throw error;
    }
  },

  updateConfig: async (
    id: string,
    request: SimulationUpdateRequest
  ): Promise<ApiResponse<SimulationTask>> => {
    try {
      return await apiPut<SimulationTask>(`/simulations/${id}/config`, request);
    } catch (error) {
      if (import.meta.env.VITE_USE_MOCK === 'true') {
        const index = mockTasks.findIndex((s) => s.id === id);
        if (index === -1) {
          throw new Error('模拟任务不存在');
        }
        const updated: SimulationTask = {
          ...mockTasks[index],
          ...request,
          config: { ...mockTasks[index].config, ...request.config },
          updatedAt: new Date().toISOString(),
        };
        mockTasks[index] = updated;
        return delay({
          code: 200,
          message: '更新模拟配置成功',
          data: updated,
          timestamp: Date.now(),
        });
      }
      throw error;
    }
  },

  start: async (id: string): Promise<ApiResponse<SimulationTask>> => {
    try {
      return await apiPost<SimulationTask>(`/simulations/${id}/start`);
    } catch (error) {
      if (import.meta.env.VITE_USE_MOCK === 'true') {
        const index = mockTasks.findIndex((s) => s.id === id);
        if (index === -1) {
          throw new Error('模拟任务不存在');
        }
        mockTasks[index] = {
          ...mockTasks[index],
          status: 'preprocessing',
          progress: { ...mockTasks[index].progress, currentPhase: 'preprocessing' },
          updatedAt: new Date().toISOString(),
        };
        return delay({
          code: 200,
          message: '模拟任务已启动',
          data: mockTasks[index],
          timestamp: Date.now(),
        });
      }
      throw error;
    }
  },

  pause: async (id: string): Promise<ApiResponse<SimulationTask>> => {
    try {
      return await apiPost<SimulationTask>(`/simulations/${id}/pause`);
    } catch (error) {
      if (import.meta.env.VITE_USE_MOCK === 'true') {
        const index = mockTasks.findIndex((s) => s.id === id);
        if (index === -1) {
          throw new Error('模拟任务不存在');
        }
        mockTasks[index] = {
          ...mockTasks[index],
          status: 'pending',
          updatedAt: new Date().toISOString(),
        };
        return delay({
          code: 200,
          message: '模拟任务已暂停',
          data: mockTasks[index],
          timestamp: Date.now(),
        });
      }
      throw error;
    }
  },

  resume: async (id: string): Promise<ApiResponse<SimulationTask>> => {
    try {
      return await apiPost<SimulationTask>(`/simulations/${id}/resume`);
    } catch (error) {
      if (import.meta.env.VITE_USE_MOCK === 'true') {
        const index = mockTasks.findIndex((s) => s.id === id);
        if (index === -1) {
          throw new Error('模拟任务不存在');
        }
        mockTasks[index] = {
          ...mockTasks[index],
          status: 'preprocessing',
          progress: { ...mockTasks[index].progress, currentPhase: 'preprocessing' },
          updatedAt: new Date().toISOString(),
        };
        return delay({
          code: 200,
          message: '模拟任务已继续',
          data: mockTasks[index],
          timestamp: Date.now(),
        });
      }
      throw error;
    }
  },

  rollback: async (
    id: string,
    rollbackTo?: string
  ): Promise<ApiResponse<SimulationTask>> => {
    try {
      return await apiPost<SimulationTask>(`/simulations/${id}/rollback`, { rollbackTo });
    } catch (error) {
      if (import.meta.env.VITE_USE_MOCK === 'true') {
        const index = mockTasks.findIndex((s) => s.id === id);
        if (index === -1) {
          throw new Error('模拟任务不存在');
        }
        mockTasks[index] = {
          ...mockTasks[index],
          status: 'rollback',
          progress: {
            ...mockTasks[index].progress,
            currentPhase: 'rollback',
            currentStep: Math.max(0, mockTasks[index].progress.currentStep - 10),
            percentComplete: Math.max(0, mockTasks[index].progress.percentComplete - 10),
          },
          updatedAt: new Date().toISOString(),
        };
        return delay({
          code: 200,
          message: '模拟任务已回滚',
          data: mockTasks[index],
          timestamp: Date.now(),
        });
      }
      throw error;
    }
  },

  verify: async (
    id: string,
    comments: string
  ): Promise<ApiResponse<SimulationTask>> => {
    try {
      return await apiPost<SimulationTask>(`/simulations/${id}/verify`, { comments });
    } catch (error) {
      if (import.meta.env.VITE_USE_MOCK === 'true') {
        const index = mockTasks.findIndex((s) => s.id === id);
        if (index === -1) {
          throw new Error('模拟任务不存在');
        }
        mockTasks[index] = {
          ...mockTasks[index],
          status: 'engineer_verifying',
          updatedAt: new Date().toISOString(),
        };
        return delay({
          code: 200,
          message: '已提交工程师复核',
          data: mockTasks[index],
          timestamp: Date.now(),
        });
      }
      throw error;
    }
  },

  approve: async (
    id: string,
    comments: string
  ): Promise<ApiResponse<SimulationTask>> => {
    try {
      return await apiPost<SimulationTask>(`/simulations/${id}/approve`, { comments });
    } catch (error) {
      if (import.meta.env.VITE_USE_MOCK === 'true') {
        const index = mockTasks.findIndex((s) => s.id === id);
        if (index === -1) {
          throw new Error('模拟任务不存在');
        }
        mockTasks[index] = {
          ...mockTasks[index],
          status: 'supervisor_approving',
          updatedAt: new Date().toISOString(),
        };
        return delay({
          code: 200,
          message: '已提交主管审批',
          data: mockTasks[index],
          timestamp: Date.now(),
        });
      }
      throw error;
    }
  },

  getProgress: async (
    id: string
  ): Promise<ApiResponse<SimulationProgress>> => {
    try {
      return await apiGet<SimulationProgress>(`/simulations/${id}/progress`);
    } catch (error) {
      if (import.meta.env.VITE_USE_MOCK === 'true') {
        const task = mockTasks.find((s) => s.id === id);
        if (!task) {
          throw new Error('模拟任务不存在');
        }
        return delay({
          code: 200,
          message: '获取进度成功',
          data: task.progress,
          timestamp: Date.now(),
        });
      }
      throw error;
    }
  },

  getResults: async (
    id: string
  ): Promise<ApiResponse<SimulationResult>> => {
    try {
      return await apiGet<SimulationResult>(`/simulations/${id}/results`);
    } catch (error) {
      if (import.meta.env.VITE_USE_MOCK === 'true') {
        const task = mockTasks.find((s) => s.id === id);
        if (!task) {
          throw new Error('模拟任务不存在');
        }
        if (task.status !== 'completed') {
          throw new Error('模拟任务未完成，无法获取结果');
        }
        const mockResult: SimulationResult = {
          id: 'result-' + id,
          taskId: id,
          flowField: {
            grid: { dimensions: { x: 100, y: 100, z: 10 }, origin: { x: 0, y: 0, z: -50 }, spacing: { dx: 10, dy: 10, dz: 5 } },
            headData: [],
            velocityData: [],
            streamlines: [],
          },
          concentrationData: {
            grid: { dimensions: { x: 100, y: 100, z: 10 }, origin: { x: 0, y: 0, z: -50 }, spacing: { dx: 10, dy: 10, dz: 5 } },
            contaminantData: {},
            timeSteps: [],
            isoSurfaces: [],
          },
          massBalance: {
            totalInflow: 1000,
            totalOutflow: 950,
            massIn: 500,
            massOut: 475,
            massStored: 25,
            errorPercentage: 0.5,
            isWithinThreshold: true,
          },
          riskAssessment: {
            overallRisk: 'medium',
            healthRisk: { carcinogenicRisk: 0.000001, nonCarcinogenicRisk: 0.5, exposurePathways: [] },
            ecologicalRisk: { riskQuotient: 0.8, affectedSpecies: ['鱼类', '底栖生物'], habitatImpact: '中等' },
            sensitivePoints: [],
            riskHeatmap: [],
            probabilityMap: [],
          },
          timeSeriesData: [],
          createdAt: new Date().toISOString(),
        };
        return delay({
          code: 200,
          message: '获取模拟结果成功',
          data: mockResult,
          timestamp: Date.now(),
        });
      }
      throw error;
    }
  },

  getLogs: async (
    id: string,
    level?: 'info' | 'warning' | 'error'
  ): Promise<ApiResponse<LogEntry[]>> => {
    try {
      return await apiGet<LogEntry[]>(`/simulations/${id}/logs`, { params: { level } });
    } catch (error) {
      if (import.meta.env.VITE_USE_MOCK === 'true') {
        const task = mockTasks.find((s) => s.id === id);
        if (!task) {
          throw new Error('模拟任务不存在');
        }
        let logs = task.progress.logs;
        if (level) {
          logs = logs.filter((l) => l.level === level);
        }
        return delay({
          code: 200,
          message: '获取日志成功',
          data: logs,
          timestamp: Date.now(),
        });
      }
      throw error;
    }
  },

  delete: async (id: string): Promise<ApiResponse<void>> => {
    try {
      return await apiDelete<void>(`/simulations/${id}`);
    } catch (error) {
      if (import.meta.env.VITE_USE_MOCK === 'true') {
        const index = mockTasks.findIndex((s) => s.id === id);
        if (index === -1) {
          throw new Error('模拟任务不存在');
        }
        mockTasks.splice(index, 1);
        return delay({
          code: 200,
          message: '删除模拟任务成功',
          data: undefined as void,
          timestamp: Date.now(),
        });
      }
      throw error;
    }
  },
};
