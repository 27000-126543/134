import { apiGet, apiPost, apiPut, apiDelete } from './api';
import type {
  ApiResponse,
  PaginatedResponse,
  SiteParams,
  AquiferLayer,
  BoundaryCondition,
} from '../types';

export interface SiteCreateRequest {
  name: string;
  location: { lat: number; lng: number };
  area: number;
  aquiferCount: number;
  layers: Omit<AquiferLayer, 'id'>[];
  boundaryConditions: Omit<BoundaryCondition, 'id'>[];
}

export interface SiteUpdateRequest extends Partial<Omit<SiteCreateRequest, 'layers' | 'boundaryConditions'>> {
  layers?: Omit<AquiferLayer, 'id'>[];
  boundaryConditions?: Omit<BoundaryCondition, 'id'>[];
}

export interface SiteFilter {
  keyword?: string;
  createdBy?: string;
  startDate?: string;
  endDate?: string;
}

const mockSites: SiteParams[] = [
  {
    id: 'site-1',
    name: '化工园区A场地',
    location: { lat: 39.9042, lng: 116.4074 },
    area: 50000,
    aquiferCount: 3,
    layers: [
      { id: 'layer-1', name: '浅层含水层', thickness: 15, hydraulicConductivity: 0.5, porosity: 0.35, specificYield: 0.2, lithology: '粉质黏土' },
      { id: 'layer-2', name: '中层含水层', thickness: 25, hydraulicConductivity: 1.2, porosity: 0.3, specificYield: 0.15, lithology: '砂层' },
      { id: 'layer-3', name: '深层含水层', thickness: 40, hydraulicConductivity: 0.8, porosity: 0.25, specificYield: 0.1, lithology: '砾石层' },
    ],
    boundaryConditions: [
      { id: 'bc-1', name: '东部边界', type: 'dirichlet', location: { x: 1000, y: 500, z: 0 }, value: 50, description: '定水头边界' },
      { id: 'bc-2', name: '西部边界', type: 'neumann', location: { x: 0, y: 500, z: 0 }, value: 0.001, description: '定流量边界' },
    ],
    createdAt: '2024-01-10T08:00:00Z',
    createdBy: '1',
  },
  {
    id: 'site-2',
    name: '炼油厂B场地',
    location: { lat: 38.9042, lng: 117.4074 },
    area: 80000,
    aquiferCount: 2,
    layers: [
      { id: 'layer-4', name: '浅层含水层', thickness: 20, hydraulicConductivity: 0.3, porosity: 0.38, specificYield: 0.25, lithology: '粉土' },
      { id: 'layer-5', name: '深层含水层', thickness: 35, hydraulicConductivity: 1.5, porosity: 0.28, specificYield: 0.12, lithology: '粗砂' },
    ],
    boundaryConditions: [
      { id: 'bc-3', name: '北部边界', type: 'cauchy', location: { x: 500, y: 1000, z: 0 }, value: 0.01, description: '混合边界' },
    ],
    createdAt: '2024-01-15T10:30:00Z',
    createdBy: '1',
  },
  {
    id: 'site-3',
    name: '电镀厂C场地',
    location: { lat: 40.9042, lng: 115.4074 },
    area: 30000,
    aquiferCount: 2,
    layers: [
      { id: 'layer-6', name: '浅层含水层', thickness: 12, hydraulicConductivity: 0.4, porosity: 0.36, specificYield: 0.22, lithology: '粉质壤土' },
      { id: 'layer-7', name: '深层含水层', thickness: 30, hydraulicConductivity: 1.0, porosity: 0.27, specificYield: 0.13, lithology: '中砂' },
    ],
    boundaryConditions: [],
    createdAt: '2024-02-01T14:20:00Z',
    createdBy: '1',
  },
];

const delay = <T>(data: T, ms: number = 500): Promise<T> => {
  return new Promise((resolve) => setTimeout(() => resolve(data), ms));
};

export const siteService = {
  getList: async (
    page: number = 1,
    pageSize: number = 10,
    filter?: SiteFilter
  ): Promise<ApiResponse<PaginatedResponse<SiteParams>>> => {
    try {
      return await apiGet<PaginatedResponse<SiteParams>>('/sites', {
        params: { page, pageSize, ...filter },
      });
    } catch (error) {
      if (import.meta.env.VITE_USE_MOCK === 'true') {
        let filtered = [...mockSites];
        if (filter?.keyword) {
          filtered = filtered.filter(
            (s) => s.name.includes(filter.keyword!)
          );
        }
        const start = (page - 1) * pageSize;
        const end = start + pageSize;
        return delay({
          code: 200,
          message: '获取场地列表成功',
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

  getDetail: async (id: string): Promise<ApiResponse<SiteParams>> => {
    try {
      return await apiGet<SiteParams>(`/sites/${id}`);
    } catch (error) {
      if (import.meta.env.VITE_USE_MOCK === 'true') {
        const site = mockSites.find((s) => s.id === id);
        if (!site) {
          throw new Error('场地不存在');
        }
        return delay({
          code: 200,
          message: '获取场地详情成功',
          data: site,
          timestamp: Date.now(),
        });
      }
      throw error;
    }
  },

  create: async (
    request: SiteCreateRequest
  ): Promise<ApiResponse<SiteParams>> => {
    try {
      return await apiPost<SiteParams>('/sites', request);
    } catch (error) {
      if (import.meta.env.VITE_USE_MOCK === 'true') {
        const newSite: SiteParams = {
          ...request,
          id: 'site-' + Date.now(),
          layers: request.layers.map((l, i) => ({ ...l, id: `layer-new-${i}` })),
          boundaryConditions: request.boundaryConditions.map((b, i) => ({ ...b, id: `bc-new-${i}` })),
          createdAt: new Date().toISOString(),
          createdBy: '1',
        };
        mockSites.unshift(newSite);
        return delay({
          code: 200,
          message: '创建场地成功',
          data: newSite,
          timestamp: Date.now(),
        });
      }
      throw error;
    }
  },

  update: async (
    id: string,
    request: SiteUpdateRequest
  ): Promise<ApiResponse<SiteParams>> => {
    try {
      return await apiPut<SiteParams>(`/sites/${id}`, request);
    } catch (error) {
      if (import.meta.env.VITE_USE_MOCK === 'true') {
        const index = mockSites.findIndex((s) => s.id === id);
        if (index === -1) {
          throw new Error('场地不存在');
        }
        const updated: SiteParams = {
          ...mockSites[index],
          ...request,
          layers: request.layers
            ? request.layers.map((l, i) => ({ ...l, id: `layer-upd-${i}` }))
            : mockSites[index].layers,
          boundaryConditions: request.boundaryConditions
            ? request.boundaryConditions.map((b, i) => ({ ...b, id: `bc-upd-${i}` }))
            : mockSites[index].boundaryConditions,
        };
        mockSites[index] = updated;
        return delay({
          code: 200,
          message: '更新场地成功',
          data: updated,
          timestamp: Date.now(),
        });
      }
      throw error;
    }
  },

  delete: async (id: string): Promise<ApiResponse<void>> => {
    try {
      return await apiDelete<void>(`/sites/${id}`);
    } catch (error) {
      if (import.meta.env.VITE_USE_MOCK === 'true') {
        const index = mockSites.findIndex((s) => s.id === id);
        if (index === -1) {
          throw new Error('场地不存在');
        }
        mockSites.splice(index, 1);
        return delay({
          code: 200,
          message: '删除场地成功',
          data: undefined as void,
          timestamp: Date.now(),
        });
      }
      throw error;
    }
  },

  getAll: async (): Promise<ApiResponse<SiteParams[]>> => {
    try {
      return await apiGet<SiteParams[]>('/sites/all');
    } catch (error) {
      if (import.meta.env.VITE_USE_MOCK === 'true') {
        return delay({
          code: 200,
          message: '获取所有场地成功',
          data: mockSites,
          timestamp: Date.now(),
        });
      }
      throw error;
    }
  },
};
