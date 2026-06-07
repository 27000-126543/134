import { apiGet, apiPost, apiDownload } from './api';
import type {
  ApiResponse,
  PaginatedResponse,
} from '../types';

export type ReportType = 'simulation' | 'warning' | 'scheme' | 'quality' | 'comprehensive';

export type ReportFormat = 'pdf' | 'excel' | 'word';

export type ReportStatus = 'generating' | 'completed' | 'failed';

export interface Report {
  id: string;
  name: string;
  type: ReportType;
  format: ReportFormat;
  taskId?: string;
  status: ReportStatus;
  progress: number;
  fileSize?: number;
  downloadUrl?: string;
  createdAt: string;
  createdBy: string;
  completedAt?: string;
  errorMessage?: string;
}

export interface ReportGenerateRequest {
  name: string;
  type: ReportType;
  format: ReportFormat;
  taskId?: string;
  templateId?: string;
  sections?: string[];
  includeCharts?: boolean;
  includeRawData?: boolean;
}

export interface ReportFilter {
  type?: ReportType;
  status?: ReportStatus;
  createdBy?: string;
  keyword?: string;
  startDate?: string;
  endDate?: string;
}

const mockReports: Report[] = [
  {
    id: 'report-1',
    name: '化工园区A场地模拟任务001报告',
    type: 'simulation',
    format: 'pdf',
    taskId: 'sim-1',
    status: 'completed',
    progress: 100,
    fileSize: 2560000,
    downloadUrl: '/api/reports/report-1/download',
    createdAt: '2024-01-16T10:00:00Z',
    createdBy: '1',
    completedAt: '2024-01-16T10:05:00Z',
  },
  {
    id: 'report-2',
    name: '2024年1月预警统计报告',
    type: 'warning',
    format: 'excel',
    status: 'completed',
    progress: 100,
    fileSize: 512000,
    downloadUrl: '/api/reports/report-2/download',
    createdAt: '2024-01-15T16:00:00Z',
    createdBy: '1',
    completedAt: '2024-01-15T16:02:00Z',
  },
  {
    id: 'report-3',
    name: '化工园区A场地治理方案对比报告',
    type: 'scheme',
    format: 'pdf',
    taskId: 'sim-1',
    status: 'generating',
    progress: 65,
    createdAt: '2024-01-16T14:30:00Z',
    createdBy: '1',
  },
  {
    id: 'report-4',
    name: '2024年第一季度质量监控报告',
    type: 'quality',
    format: 'word',
    status: 'failed',
    progress: 80,
    createdAt: '2024-01-14T09:00:00Z',
    createdBy: '1',
    completedAt: '2024-01-14T09:10:00Z',
    errorMessage: '数据导出失败：数据库连接超时',
  },
  {
    id: 'report-5',
    name: '炼油厂B场地综合分析报告',
    type: 'comprehensive',
    format: 'pdf',
    taskId: 'sim-2',
    status: 'completed',
    progress: 100,
    fileSize: 5120000,
    downloadUrl: '/api/reports/report-5/download',
    createdAt: '2024-01-13T11:00:00Z',
    createdBy: '1',
    completedAt: '2024-01-13T11:15:00Z',
  },
];

const delay = <T>(data: T, ms: number = 500): Promise<T> => {
  return new Promise((resolve) => setTimeout(() => resolve(data), ms));
};

export const reportService = {
  getList: async (
    page: number = 1,
    pageSize: number = 10,
    filter?: ReportFilter
  ): Promise<ApiResponse<PaginatedResponse<Report>>> => {
    try {
      return await apiGet<PaginatedResponse<Report>>('/reports', {
        params: { page, pageSize, ...filter },
      });
    } catch (error) {
      if (import.meta.env.VITE_USE_MOCK === 'true') {
        let filtered = [...mockReports];
        if (filter?.type) {
          filtered = filtered.filter((r) => r.type === filter.type);
        }
        if (filter?.status) {
          filtered = filtered.filter((r) => r.status === filter.status);
        }
        if (filter?.keyword) {
          filtered = filtered.filter((r) => r.name.includes(filter.keyword!));
        }
        const start = (page - 1) * pageSize;
        const end = start + pageSize;
        return delay({
          code: 200,
          message: '获取报告列表成功',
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

  getDetail: async (id: string): Promise<ApiResponse<Report>> => {
    try {
      return await apiGet<Report>(`/reports/${id}`);
    } catch (error) {
      if (import.meta.env.VITE_USE_MOCK === 'true') {
        const report = mockReports.find((r) => r.id === id);
        if (!report) {
          throw new Error('报告不存在');
        }
        return delay({
          code: 200,
          message: '获取报告详情成功',
          data: report,
          timestamp: Date.now(),
        });
      }
      throw error;
    }
  },

  generate: async (
    request: ReportGenerateRequest
  ): Promise<ApiResponse<Report>> => {
    try {
      return await apiPost<Report>('/reports/generate', request);
    } catch (error) {
      if (import.meta.env.VITE_USE_MOCK === 'true') {
        const newReport: Report = {
          id: 'report-' + Date.now(),
          name: request.name,
          type: request.type,
          format: request.format,
          taskId: request.taskId,
          status: 'generating',
          progress: 0,
          createdAt: new Date().toISOString(),
          createdBy: '1',
        };
        mockReports.unshift(newReport);
        return delay({
          code: 200,
          message: '报告生成任务已创建',
          data: newReport,
          timestamp: Date.now(),
        });
      }
      throw error;
    }
  },

  getProgress: async (id: string): Promise<ApiResponse<{ status: ReportStatus; progress: number; errorMessage?: string }>> => {
    try {
      return await apiGet<{ status: ReportStatus; progress: number; errorMessage?: string }>(`/reports/${id}/progress`);
    } catch (error) {
      if (import.meta.env.VITE_USE_MOCK === 'true') {
        const report = mockReports.find((r) => r.id === id);
        if (!report) {
          throw new Error('报告不存在');
        }
        if (report.status === 'generating') {
          report.progress = Math.min(100, report.progress + 20);
          if (report.progress >= 100) {
            report.status = 'completed';
            report.completedAt = new Date().toISOString();
            report.fileSize = 2048000;
            report.downloadUrl = `/api/reports/${id}/download`;
          }
        }
        return delay({
          code: 200,
          message: '获取进度成功',
          data: {
            status: report.status,
            progress: report.progress,
            errorMessage: report.errorMessage,
          },
          timestamp: Date.now(),
        });
      }
      throw error;
    }
  },

  download: async (id: string, filename?: string): Promise<void> => {
    try {
      await apiDownload(`/reports/${id}/download`, filename);
    } catch (error) {
      if (import.meta.env.VITE_USE_MOCK === 'true') {
        const report = mockReports.find((r) => r.id === id);
        if (!report) {
          throw new Error('报告不存在');
        }
        if (report.status !== 'completed') {
          throw new Error('报告未生成完成，无法下载');
        }
        const content = `报告内容：${report.name}`;
        const blob = new Blob([content], { type: 'application/pdf' });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename || `${report.name}.${report.format}`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
        return;
      }
      throw error;
    }
  },

  getTemplates: async (): Promise<ApiResponse<{ id: string; name: string; type: ReportType }[]>> => {
    try {
      return await apiGet<{ id: string; name: string; type: ReportType }[]>('/reports/templates');
    } catch (error) {
      if (import.meta.env.VITE_USE_MOCK === 'true') {
        return delay({
          code: 200,
          message: '获取模板列表成功',
          data: [
            { id: 'tpl-1', name: '标准模拟报告模板', type: 'simulation' },
            { id: 'tpl-2', name: '详细模拟报告模板', type: 'simulation' },
            { id: 'tpl-3', name: '预警统计报告模板', type: 'warning' },
            { id: 'tpl-4', name: '方案对比报告模板', type: 'scheme' },
            { id: 'tpl-5', name: '综合分析报告模板', type: 'comprehensive' },
          ],
          timestamp: Date.now(),
        });
      }
      throw error;
    }
  },

  retry: async (id: string): Promise<ApiResponse<Report>> => {
    try {
      return await apiPost<Report>(`/reports/${id}/retry`);
    } catch (error) {
      if (import.meta.env.VITE_USE_MOCK === 'true') {
        const index = mockReports.findIndex((r) => r.id === id);
        if (index === -1) {
          throw new Error('报告不存在');
        }
        mockReports[index] = {
          ...mockReports[index],
          status: 'generating',
          progress: 0,
          errorMessage: undefined,
          completedAt: undefined,
        };
        return delay({
          code: 200,
          message: '报告重新生成中',
          data: mockReports[index],
          timestamp: Date.now(),
        });
      }
      throw error;
    }
  },
};
