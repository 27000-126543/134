import { apiGet, apiPost } from './api';
import type {
  ApiResponse,
  PaginatedResponse,
  RemediationScheme,
  SchemeMetrics,
} from '../types';

export interface SchemeFilter {
  taskId?: string;
  isOptimal?: boolean;
  keyword?: string;
}

export interface SchemeOptimizeRequest {
  taskId: string;
  objectives: ('cost' | 'time' | 'effectiveness')[];
  constraints?: {
    maxCost?: number;
    maxDuration?: number;
    minReduction?: number;
  };
  algorithm?: 'genetic' | 'particle_swarm' | 'gradient_descent';
}

export interface SchemeCompareRequest {
  schemeIds: string[];
  metrics: (keyof SchemeMetrics)[];
}

export interface SchemeCompareResult {
  schemes: {
    schemeId: string;
    schemeName: string;
    metrics: Partial<SchemeMetrics>;
    rank: number;
  }[];
  recommendedSchemeId: string;
  comparisonSummary: string;
}

const mockSchemes: RemediationScheme[] = [
  {
    id: 'scheme-1',
    taskId: 'sim-1',
    name: '抽提处理方案 v1.0',
    version: 1,
    extractionWells: [
      { id: 'ew-1', name: '抽提井 EW-01', location: { x: 500, y: 500, z: -20 }, pumpingRate: 100, screenInterval: { top: -10, bottom: -30 } },
      { id: 'ew-2', name: '抽提井 EW-02', location: { x: 550, y: 550, z: -15 }, pumpingRate: 80, screenInterval: { top: -5, bottom: -25 } },
    ],
    injectionWells: [
      { id: 'iw-1', name: '注入井 IW-01', location: { x: 600, y: 450, z: -25 }, injectionRate: 50, waterQuality: '清洁地下水' },
    ],
    treatmentFacilities: [
      { id: 'tf-1', name: '活性炭处理站', type: 'activated_carbon', capacity: 200, efficiency: 0.95 },
    ],
    estimatedDuration: 730,
    estimatedCost: 5000000,
    metrics: {
      contaminantReduction: { 'cont-1': 0.92, 'cont-2': 0.88 },
      massExtracted: 2500,
      plumeAreaReduction: 0.85,
      concentrationPeakReduction: 0.9,
      complianceTime: 540,
      costPerKgRemoved: 2000,
    },
    isOptimal: false,
    createdAt: '2024-01-16T09:00:00Z',
  },
  {
    id: 'scheme-2',
    taskId: 'sim-1',
    name: '强化抽提方案 v2.0',
    version: 2,
    extractionWells: [
      { id: 'ew-3', name: '抽提井 EW-01', location: { x: 500, y: 500, z: -20 }, pumpingRate: 150, screenInterval: { top: -10, bottom: -35 } },
      { id: 'ew-4', name: '抽提井 EW-02', location: { x: 550, y: 550, z: -15 }, pumpingRate: 120, screenInterval: { top: -5, bottom: -30 } },
      { id: 'ew-5', name: '抽提井 EW-03', location: { x: 450, y: 550, z: -18 }, pumpingRate: 100, screenInterval: { top: -8, bottom: -28 } },
    ],
    injectionWells: [
      { id: 'iw-2', name: '注入井 IW-01', location: { x: 600, y: 450, z: -25 }, injectionRate: 80, waterQuality: '清洁地下水' },
      { id: 'iw-3', name: '注入井 IW-02', location: { x: 400, y: 450, z: -22 }, injectionRate: 60, waterQuality: '清洁地下水' },
    ],
    treatmentFacilities: [
      { id: 'tf-2', name: '高级氧化处理站', type: 'advanced_oxidation', capacity: 350, efficiency: 0.98 },
    ],
    estimatedDuration: 540,
    estimatedCost: 7500000,
    metrics: {
      contaminantReduction: { 'cont-1': 0.97, 'cont-2': 0.95 },
      massExtracted: 3200,
      plumeAreaReduction: 0.92,
      concentrationPeakReduction: 0.96,
      complianceTime: 420,
      costPerKgRemoved: 2343.75,
    },
    isOptimal: true,
    createdAt: '2024-01-16T14:30:00Z',
  },
  {
    id: 'scheme-3',
    taskId: 'sim-2',
    name: '生物修复方案 v1.0',
    version: 1,
    extractionWells: [],
    injectionWells: [
      { id: 'iw-4', name: '生物注入井 IW-01', location: { x: 300, y: 700, z: -15 }, injectionRate: 30, waterQuality: '菌液培养基' },
      { id: 'iw-5', name: '生物注入井 IW-02', location: { x: 350, y: 750, z: -18 }, injectionRate: 30, waterQuality: '菌液培养基' },
    ],
    treatmentFacilities: [
      { id: 'tf-3', name: '生物培养站', type: 'bioremediation', capacity: 100, efficiency: 0.85 },
    ],
    estimatedDuration: 1095,
    estimatedCost: 3500000,
    metrics: {
      contaminantReduction: { 'cont-3': 0.85, 'cont-4': 0.82 },
      massExtracted: 1800,
      plumeAreaReduction: 0.78,
      concentrationPeakReduction: 0.8,
      complianceTime: 900,
      costPerKgRemoved: 1944.44,
    },
    isOptimal: true,
    createdAt: '2024-01-13T10:00:00Z',
  },
];

const delay = <T>(data: T, ms: number = 500): Promise<T> => {
  return new Promise((resolve) => setTimeout(() => resolve(data), ms));
};

export const schemeService = {
  getList: async (
    page: number = 1,
    pageSize: number = 10,
    filter?: SchemeFilter
  ): Promise<ApiResponse<PaginatedResponse<RemediationScheme>>> => {
    try {
      return await apiGet<PaginatedResponse<RemediationScheme>>('/schemes', {
        params: { page, pageSize, ...filter },
      });
    } catch (error) {
      if (import.meta.env.VITE_USE_MOCK === 'true') {
        let filtered = [...mockSchemes];
        if (filter?.taskId) {
          filtered = filtered.filter((s) => s.taskId === filter.taskId);
        }
        if (filter?.isOptimal !== undefined) {
          filtered = filtered.filter((s) => s.isOptimal === filter.isOptimal);
        }
        if (filter?.keyword) {
          filtered = filtered.filter((s) => s.name.includes(filter.keyword!));
        }
        const start = (page - 1) * pageSize;
        const end = start + pageSize;
        return delay({
          code: 200,
          message: '获取方案列表成功',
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

  getDetail: async (id: string): Promise<ApiResponse<RemediationScheme>> => {
    try {
      return await apiGet<RemediationScheme>(`/schemes/${id}`);
    } catch (error) {
      if (import.meta.env.VITE_USE_MOCK === 'true') {
        const scheme = mockSchemes.find((s) => s.id === id);
        if (!scheme) {
          throw new Error('方案不存在');
        }
        return delay({
          code: 200,
          message: '获取方案详情成功',
          data: scheme,
          timestamp: Date.now(),
        });
      }
      throw error;
    }
  },

  getByTaskId: async (
    taskId: string
  ): Promise<ApiResponse<RemediationScheme[]>> => {
    try {
      return await apiGet<RemediationScheme[]>(`/schemes/task/${taskId}`);
    } catch (error) {
      if (import.meta.env.VITE_USE_MOCK === 'true') {
        const schemes = mockSchemes.filter((s) => s.taskId === taskId);
        return delay({
          code: 200,
          message: '获取任务方案成功',
          data: schemes,
          timestamp: Date.now(),
        });
      }
      throw error;
    }
  },

  optimize: async (
    request: SchemeOptimizeRequest
  ): Promise<ApiResponse<RemediationScheme>> => {
    try {
      return await apiPost<RemediationScheme>('/schemes/optimize', request);
    } catch (error) {
      if (import.meta.env.VITE_USE_MOCK === 'true') {
        const newScheme: RemediationScheme = {
          id: 'scheme-' + Date.now(),
          taskId: request.taskId,
          name: '优化方案 v' + (mockSchemes.length + 1) + '.0',
          version: mockSchemes.length + 1,
          extractionWells: [
            { id: 'ew-opt-1', name: '抽提井 EW-OPT-01', location: { x: 500, y: 500, z: -20 }, pumpingRate: 120, screenInterval: { top: -10, bottom: -30 } },
          ],
          injectionWells: [
            { id: 'iw-opt-1', name: '注入井 IW-OPT-01', location: { x: 600, y: 450, z: -25 }, injectionRate: 60, waterQuality: '清洁地下水' },
          ],
          treatmentFacilities: [
            { id: 'tf-opt-1', name: '优化处理站', type: 'combined', capacity: 250, efficiency: 0.96 },
          ],
          estimatedDuration: 600,
          estimatedCost: 6000000,
          metrics: {
            contaminantReduction: { 'cont-1': 0.95, 'cont-2': 0.92 },
            massExtracted: 2800,
            plumeAreaReduction: 0.88,
            concentrationPeakReduction: 0.93,
            complianceTime: 480,
            costPerKgRemoved: 2142.86,
          },
          isOptimal: true,
          createdAt: new Date().toISOString(),
        };
        mockSchemes.unshift(newScheme);
        return delay({
          code: 200,
          message: '方案优化完成',
          data: newScheme,
          timestamp: Date.now(),
        });
      }
      throw error;
    }
  },

  compare: async (
    request: SchemeCompareRequest
  ): Promise<ApiResponse<SchemeCompareResult>> => {
    try {
      return await apiPost<SchemeCompareResult>('/schemes/compare', request);
    } catch (error) {
      if (import.meta.env.VITE_USE_MOCK === 'true') {
        const schemes = request.schemeIds
          .map((id) => mockSchemes.find((s) => s.id === id))
          .filter(Boolean) as RemediationScheme[];

        const comparison = schemes.map((scheme, index) => {
          const metrics: Partial<SchemeMetrics> = {};
          request.metrics.forEach((m) => {
            (metrics[m] as unknown) = scheme.metrics[m];
          });
          return {
            schemeId: scheme.id,
            schemeName: scheme.name,
            metrics,
            rank: index + 1,
          };
        });

        return delay({
          code: 200,
          message: '方案对比完成',
          data: {
            schemes: comparison,
            recommendedSchemeId: comparison[0]?.schemeId || '',
            comparisonSummary: '综合考虑成本、时间和治理效果，推荐方案' + comparison[0]?.schemeName + '作为最优方案。',
          },
          timestamp: Date.now(),
        });
      }
      throw error;
    }
  },

  getOptimal: async (
    taskId: string
  ): Promise<ApiResponse<RemediationScheme | null>> => {
    try {
      return await apiGet<RemediationScheme | null>(`/schemes/optimal/${taskId}`);
    } catch (error) {
      if (import.meta.env.VITE_USE_MOCK === 'true') {
        const optimal = mockSchemes.find((s) => s.taskId === taskId && s.isOptimal) || null;
        return delay({
          code: 200,
          message: '获取最优方案成功',
          data: optimal,
          timestamp: Date.now(),
        });
      }
      throw error;
    }
  },
};
