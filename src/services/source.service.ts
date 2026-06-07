import { apiGet, apiPost, apiPut, apiDelete } from './api';
import type {
  ApiResponse,
  PaginatedResponse,
  PollutionSource,
  Contaminant,
  Vector3D,
} from '../types';

export interface SourceCreateRequest {
  name: string;
  type: 'point' | 'non-point' | 'line';
  location: Vector3D;
  contaminants: Omit<Contaminant, 'id'>[];
  startDate: string;
  endDate: string;
  activity: boolean;
  siteId: string;
}

export interface SourceUpdateRequest extends Partial<Omit<SourceCreateRequest, 'contaminants'>> {
  contaminants?: Omit<Contaminant, 'id'>[];
}

export interface SourceFilter {
  siteId?: string;
  type?: 'point' | 'non-point' | 'line';
  activity?: boolean;
  keyword?: string;
  startDate?: string;
  endDate?: string;
}

const mockContaminants: Contaminant[] = [
  { id: 'cont-1', name: '三氯乙烯', casNumber: '79-01-6', initialConcentration: 150, solubility: 1100, density: 1.46, decayRate: 0.001, threshold: 5 },
  { id: 'cont-2', name: '四氯乙烯', casNumber: '127-18-4', initialConcentration: 80, solubility: 150, density: 1.62, decayRate: 0.0005, threshold: 5 },
  { id: 'cont-3', name: '苯', casNumber: '71-43-2', initialConcentration: 200, solubility: 1780, density: 0.88, decayRate: 0.002, threshold: 10 },
  { id: 'cont-4', name: '铬(VI)', casNumber: '18540-29-9', initialConcentration: 45, solubility: 100000, density: 2.7, decayRate: 0.0001, threshold: 0.05 },
];

const mockSources: PollutionSource[] = [
  {
    id: 'source-1',
    name: '储罐区泄漏点',
    type: 'point',
    location: { x: 500, y: 500, z: -10 },
    contaminants: [mockContaminants[0], mockContaminants[1]],
    startDate: '2023-06-01',
    endDate: '2023-12-31',
    activity: true,
  },
  {
    id: 'source-2',
    name: '生产区渗滤液',
    type: 'non-point',
    location: { x: 300, y: 700, z: -5 },
    contaminants: [mockContaminants[2], mockContaminants[3]],
    startDate: '2023-01-01',
    endDate: '2024-06-01',
    activity: true,
  },
  {
    id: 'source-3',
    name: '管线破裂带',
    type: 'line',
    location: { x: 800, y: 300, z: -15 },
    contaminants: [mockContaminants[0]],
    startDate: '2023-09-01',
    endDate: '2024-01-01',
    activity: false,
  },
  {
    id: 'source-4',
    name: '历史填埋场',
    type: 'non-point',
    location: { x: 200, y: 200, z: -20 },
    contaminants: [mockContaminants[2], mockContaminants[1]],
    startDate: '2020-01-01',
    endDate: '2023-06-01',
    activity: false,
  },
];

const delay = <T>(data: T, ms: number = 500): Promise<T> => {
  return new Promise((resolve) => setTimeout(() => resolve(data), ms));
};

export const sourceService = {
  getList: async (
    page: number = 1,
    pageSize: number = 10,
    filter?: SourceFilter
  ): Promise<ApiResponse<PaginatedResponse<PollutionSource>>> => {
    try {
      return await apiGet<PaginatedResponse<PollutionSource>>('/sources', {
        params: { page, pageSize, ...filter },
      });
    } catch (error) {
      if (import.meta.env.VITE_USE_MOCK === 'true') {
        let filtered = [...mockSources];
        if (filter?.keyword) {
          filtered = filtered.filter((s) => s.name.includes(filter.keyword!));
        }
        if (filter?.type) {
          filtered = filtered.filter((s) => s.type === filter.type);
        }
        if (filter?.activity !== undefined) {
          filtered = filtered.filter((s) => s.activity === filter.activity);
        }
        const start = (page - 1) * pageSize;
        const end = start + pageSize;
        return delay({
          code: 200,
          message: '获取污染源列表成功',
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

  getDetail: async (id: string): Promise<ApiResponse<PollutionSource>> => {
    try {
      return await apiGet<PollutionSource>(`/sources/${id}`);
    } catch (error) {
      if (import.meta.env.VITE_USE_MOCK === 'true') {
        const source = mockSources.find((s) => s.id === id);
        if (!source) {
          throw new Error('污染源不存在');
        }
        return delay({
          code: 200,
          message: '获取污染源详情成功',
          data: source,
          timestamp: Date.now(),
        });
      }
      throw error;
    }
  },

  create: async (
    request: SourceCreateRequest
  ): Promise<ApiResponse<PollutionSource>> => {
    try {
      return await apiPost<PollutionSource>('/sources', request);
    } catch (error) {
      if (import.meta.env.VITE_USE_MOCK === 'true') {
        const newSource: PollutionSource = {
          ...request,
          id: 'source-' + Date.now(),
          contaminants: request.contaminants.map((c, i) => ({ ...c, id: `cont-new-${i}` })),
        };
        mockSources.unshift(newSource);
        return delay({
          code: 200,
          message: '创建污染源成功',
          data: newSource,
          timestamp: Date.now(),
        });
      }
      throw error;
    }
  },

  update: async (
    id: string,
    request: SourceUpdateRequest
  ): Promise<ApiResponse<PollutionSource>> => {
    try {
      return await apiPut<PollutionSource>(`/sources/${id}`, request);
    } catch (error) {
      if (import.meta.env.VITE_USE_MOCK === 'true') {
        const index = mockSources.findIndex((s) => s.id === id);
        if (index === -1) {
          throw new Error('污染源不存在');
        }
        const updated: PollutionSource = {
          ...mockSources[index],
          ...request,
          contaminants: request.contaminants
            ? request.contaminants.map((c, i) => ({ ...c, id: `cont-upd-${i}` }))
            : mockSources[index].contaminants,
        };
        mockSources[index] = updated;
        return delay({
          code: 200,
          message: '更新污染源成功',
          data: updated,
          timestamp: Date.now(),
        });
      }
      throw error;
    }
  },

  delete: async (id: string): Promise<ApiResponse<void>> => {
    try {
      return await apiDelete<void>(`/sources/${id}`);
    } catch (error) {
      if (import.meta.env.VITE_USE_MOCK === 'true') {
        const index = mockSources.findIndex((s) => s.id === id);
        if (index === -1) {
          throw new Error('污染源不存在');
        }
        mockSources.splice(index, 1);
        return delay({
          code: 200,
          message: '删除污染源成功',
          data: undefined as void,
          timestamp: Date.now(),
        });
      }
      throw error;
    }
  },

  getAll: async (
    filter?: SourceFilter
  ): Promise<ApiResponse<PollutionSource[]>> => {
    try {
      return await apiGet<PollutionSource[]>('/sources/all', { params: filter });
    } catch (error) {
      if (import.meta.env.VITE_USE_MOCK === 'true') {
        let filtered = [...mockSources];
        if (filter?.siteId) {
          filtered = filtered.slice(0, 2);
        }
        return delay({
          code: 200,
          message: '获取所有污染源成功',
          data: filtered,
          timestamp: Date.now(),
        });
      }
      throw error;
    }
  },

  getContaminants: async (): Promise<ApiResponse<Contaminant[]>> => {
    try {
      return await apiGet<Contaminant[]>('/sources/contaminants');
    } catch (error) {
      if (import.meta.env.VITE_USE_MOCK === 'true') {
        return delay({
          code: 200,
          message: '获取污染物列表成功',
          data: mockContaminants,
          timestamp: Date.now(),
        });
      }
      throw error;
    }
  },
};
