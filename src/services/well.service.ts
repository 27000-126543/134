import { apiGet, apiPost, apiPut, apiDelete } from './api';
import type {
  ApiResponse,
  PaginatedResponse,
  MonitoringWell,
  Measurement,
  Vector3D,
} from '../types';

export interface WellCreateRequest {
  name: string;
  location: Vector3D;
  screenInterval: { top: number; bottom: number };
  siteId: string;
}

export interface WellUpdateRequest extends Partial<WellCreateRequest> {
  measurements?: Measurement[];
}

export interface WellFilter {
  siteId?: string;
  keyword?: string;
  hasData?: boolean;
}

export interface WellImportResponse {
  successCount: number;
  errorCount: number;
  errors: { row: number; message: string }[];
  importedIds: string[];
}

const generateMockMeasurements = (): Measurement[] => {
  const measurements: Measurement[] = [];
  const now = new Date();
  for (let i = 0; i < 12; i++) {
    const date = new Date(now);
    date.setMonth(date.getMonth() - i);
    measurements.push({
      timestamp: date.toISOString(),
      waterLevel: 10 + Math.random() * 5,
      concentrations: {
        'cont-1': 20 + Math.random() * 30,
        'cont-2': 10 + Math.random() * 20,
      },
      temperature: 15 + Math.random() * 5,
      ph: 6.5 + Math.random() * 1.5,
    });
  }
  return measurements;
};

const mockWells: MonitoringWell[] = [
  {
    id: 'well-1',
    name: 'MW-01 监测井',
    location: { x: 200, y: 200, z: -20 },
    screenInterval: { top: -10, bottom: -25 },
    measurements: generateMockMeasurements(),
  },
  {
    id: 'well-2',
    name: 'MW-02 监测井',
    location: { x: 400, y: 400, z: -15 },
    screenInterval: { top: -5, bottom: -20 },
    measurements: generateMockMeasurements(),
  },
  {
    id: 'well-3',
    name: 'MW-03 监测井',
    location: { x: 600, y: 600, z: -25 },
    screenInterval: { top: -15, bottom: -35 },
    measurements: generateMockMeasurements(),
  },
  {
    id: 'well-4',
    name: 'MW-04 监测井',
    location: { x: 800, y: 200, z: -18 },
    screenInterval: { top: -8, bottom: -28 },
    measurements: generateMockMeasurements(),
  },
  {
    id: 'well-5',
    name: 'MW-05 监测井',
    location: { x: 200, y: 800, z: -22 },
    screenInterval: { top: -12, bottom: -32 },
    measurements: generateMockMeasurements(),
  },
];

const delay = <T>(data: T, ms: number = 500): Promise<T> => {
  return new Promise((resolve) => setTimeout(() => resolve(data), ms));
};

export const wellService = {
  getList: async (
    page: number = 1,
    pageSize: number = 10,
    filter?: WellFilter
  ): Promise<ApiResponse<PaginatedResponse<MonitoringWell>>> => {
    try {
      return await apiGet<PaginatedResponse<MonitoringWell>>('/wells', {
        params: { page, pageSize, ...filter },
      });
    } catch (error) {
      if (import.meta.env.VITE_USE_MOCK === 'true') {
        let filtered = [...mockWells];
        if (filter?.keyword) {
          filtered = filtered.filter((w) => w.name.includes(filter.keyword!));
        }
        const start = (page - 1) * pageSize;
        const end = start + pageSize;
        return delay({
          code: 200,
          message: '获取监测井列表成功',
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

  getDetail: async (id: string): Promise<ApiResponse<MonitoringWell>> => {
    try {
      return await apiGet<MonitoringWell>(`/wells/${id}`);
    } catch (error) {
      if (import.meta.env.VITE_USE_MOCK === 'true') {
        const well = mockWells.find((w) => w.id === id);
        if (!well) {
          throw new Error('监测井不存在');
        }
        return delay({
          code: 200,
          message: '获取监测井详情成功',
          data: well,
          timestamp: Date.now(),
        });
      }
      throw error;
    }
  },

  create: async (
    request: WellCreateRequest
  ): Promise<ApiResponse<MonitoringWell>> => {
    try {
      return await apiPost<MonitoringWell>('/wells', request);
    } catch (error) {
      if (import.meta.env.VITE_USE_MOCK === 'true') {
        const newWell: MonitoringWell = {
          ...request,
          id: 'well-' + Date.now(),
          measurements: [],
        };
        mockWells.unshift(newWell);
        return delay({
          code: 200,
          message: '创建监测井成功',
          data: newWell,
          timestamp: Date.now(),
        });
      }
      throw error;
    }
  },

  update: async (
    id: string,
    request: WellUpdateRequest
  ): Promise<ApiResponse<MonitoringWell>> => {
    try {
      return await apiPut<MonitoringWell>(`/wells/${id}`, request);
    } catch (error) {
      if (import.meta.env.VITE_USE_MOCK === 'true') {
        const index = mockWells.findIndex((w) => w.id === id);
        if (index === -1) {
          throw new Error('监测井不存在');
        }
        const updated: MonitoringWell = {
          ...mockWells[index],
          ...request,
        };
        mockWells[index] = updated;
        return delay({
          code: 200,
          message: '更新监测井成功',
          data: updated,
          timestamp: Date.now(),
        });
      }
      throw error;
    }
  },

  delete: async (id: string): Promise<ApiResponse<void>> => {
    try {
      return await apiDelete<void>(`/wells/${id}`);
    } catch (error) {
      if (import.meta.env.VITE_USE_MOCK === 'true') {
        const index = mockWells.findIndex((w) => w.id === id);
        if (index === -1) {
          throw new Error('监测井不存在');
        }
        mockWells.splice(index, 1);
        return delay({
          code: 200,
          message: '删除监测井成功',
          data: undefined as void,
          timestamp: Date.now(),
        });
      }
      throw error;
    }
  },

  getAll: async (
    filter?: WellFilter
  ): Promise<ApiResponse<MonitoringWell[]>> => {
    try {
      return await apiGet<MonitoringWell[]>('/wells/all', { params: filter });
    } catch (error) {
      if (import.meta.env.VITE_USE_MOCK === 'true') {
        let filtered = [...mockWells];
        if (filter?.siteId) {
          filtered = filtered.slice(0, 3);
        }
        return delay({
          code: 200,
          message: '获取所有监测井成功',
          data: filtered,
          timestamp: Date.now(),
        });
      }
      throw error;
    }
  },

  getMeasurements: async (
    wellId: string,
    startDate?: string,
    endDate?: string
  ): Promise<ApiResponse<Measurement[]>> => {
    try {
      return await apiGet<Measurement[]>(`/wells/${wellId}/measurements`, {
        params: { startDate, endDate },
      });
    } catch (error) {
      if (import.meta.env.VITE_USE_MOCK === 'true') {
        const well = mockWells.find((w) => w.id === wellId);
        if (!well) {
          throw new Error('监测井不存在');
        }
        return delay({
          code: 200,
          message: '获取监测数据成功',
          data: well.measurements,
          timestamp: Date.now(),
        });
      }
      throw error;
    }
  },

  addMeasurement: async (
    wellId: string,
    measurement: Omit<Measurement, 'id'>
  ): Promise<ApiResponse<Measurement>> => {
    try {
      return await apiPost<Measurement>(
        `/wells/${wellId}/measurements`,
        measurement
      );
    } catch (error) {
      if (import.meta.env.VITE_USE_MOCK === 'true') {
        const well = mockWells.find((w) => w.id === wellId);
        if (!well) {
          throw new Error('监测井不存在');
        }
        const newMeasurement: Measurement = {
          ...measurement,
        };
        well.measurements.unshift(newMeasurement);
        return delay({
          code: 200,
          message: '添加监测数据成功',
          data: newMeasurement,
          timestamp: Date.now(),
        });
      }
      throw error;
    }
  },

  importData: async (
    file: File,
    siteId: string
  ): Promise<ApiResponse<WellImportResponse>> => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('siteId', siteId);
    try {
      return await apiPost<WellImportResponse>('/wells/import', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
    } catch (error) {
      if (import.meta.env.VITE_USE_MOCK === 'true') {
        const response: WellImportResponse = {
          successCount: 5,
          errorCount: 1,
          errors: [{ row: 3, message: '坐标格式错误' }],
          importedIds: ['well-import-1', 'well-import-2', 'well-import-3', 'well-import-4', 'well-import-5'],
        };
        return delay({
          code: 200,
          message: '导入完成',
          data: response,
          timestamp: Date.now(),
        });
      }
      throw error;
    }
  },

  getImportTemplate: async (): Promise<void> => {
    try {
      window.open('/wells/import/template', '_blank');
    } catch (error) {
      throw error;
    }
  },
};
