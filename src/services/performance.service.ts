import { apiGet } from './api';
import type {
  ApiResponse,
  PerformanceMetrics,
} from '../types';

export interface PerformanceFilter {
  startDate?: string;
  endDate?: string;
  period?: 'day' | 'week' | 'month' | 'quarter' | 'year';
}

export interface PerformanceTrendData {
  date: string;
  metrics: Partial<PerformanceMetrics>;
}

export interface PerformanceOverview {
  totalSimulations: number;
  completedSimulations: number;
  successRate: number;
  averageSimulationTime: number;
  totalWarnings: number;
  pendingWarnings: number;
  averageWarningResponseTime: number;
  totalSchemes: number;
  averageOptimizationIterations: number;
  qualityErrorRate: number;
}

const generateMockMetrics = (date: string): PerformanceMetrics => ({
  date,
  simulationCompletionRate: 0.75 + Math.random() * 0.2,
  averageWarningResponseTime: 30 + Math.random() * 60,
  schemeConvergenceCount: Math.floor(2 + Math.random() * 5),
  qualityErrorRate: Math.random() * 0.05,
  totalSimulations: Math.floor(5 + Math.random() * 10),
  completedSimulations: Math.floor(3 + Math.random() * 8),
  warningsCount: Math.floor(10 + Math.random() * 20),
  averageOptimizationIterations: Math.floor(20 + Math.random() * 30),
});

const generateMockTrendData = (days: number): PerformanceTrendData[] => {
  const data: PerformanceTrendData[] = [];
  const now = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    const metrics = generateMockMetrics(date.toISOString().split('T')[0]);
    data.push({
      date: date.toISOString().split('T')[0],
      metrics: {
        simulationCompletionRate: metrics.simulationCompletionRate,
        averageWarningResponseTime: metrics.averageWarningResponseTime,
        qualityErrorRate: metrics.qualityErrorRate,
        totalSimulations: metrics.totalSimulations,
        completedSimulations: metrics.completedSimulations,
        warningsCount: metrics.warningsCount,
      },
    });
  }
  return data;
};

const delay = <T>(data: T, ms: number = 500): Promise<T> => {
  return new Promise((resolve) => setTimeout(() => resolve(data), ms));
};

export const performanceService = {
  getMetrics: async (
    filter?: PerformanceFilter
  ): Promise<ApiResponse<PerformanceMetrics>> => {
    try {
      return await apiGet<PerformanceMetrics>('/performance/metrics', {
        params: filter,
      });
    } catch (error) {
      if (import.meta.env.VITE_USE_MOCK === 'true') {
        const today = new Date().toISOString().split('T')[0];
        return delay({
          code: 200,
          message: '获取性能指标成功',
          data: generateMockMetrics(today),
          timestamp: Date.now(),
        });
      }
      throw error;
    }
  },

  getTrends: async (
    filter?: PerformanceFilter
  ): Promise<ApiResponse<PerformanceTrendData[]>> => {
    try {
      return await apiGet<PerformanceTrendData[]>('/performance/trends', {
        params: filter,
      });
    } catch (error) {
      if (import.meta.env.VITE_USE_MOCK === 'true') {
        const days = filter?.period === 'week' ? 7 : filter?.period === 'month' ? 30 : 14;
        return delay({
          code: 200,
          message: '获取趋势数据成功',
          data: generateMockTrendData(days),
          timestamp: Date.now(),
        });
      }
      throw error;
    }
  },

  getOverview: async (): Promise<ApiResponse<PerformanceOverview>> => {
    try {
      return await apiGet<PerformanceOverview>('/performance/overview');
    } catch (error) {
      if (import.meta.env.VITE_USE_MOCK === 'true') {
        return delay({
          code: 200,
          message: '获取概览数据成功',
          data: {
            totalSimulations: 156,
            completedSimulations: 128,
            successRate: 0.82,
            averageSimulationTime: 125,
            totalWarnings: 892,
            pendingWarnings: 45,
            averageWarningResponseTime: 45,
            totalSchemes: 234,
            averageOptimizationIterations: 35,
            qualityErrorRate: 0.023,
          },
          timestamp: Date.now(),
        });
      }
      throw error;
    }
  },

  getSimulationMetrics: async (
    taskId: string
  ): Promise<ApiResponse<{
    totalTime: number;
    preprocessingTime: number;
    meshingTime: number;
    flowCalculationTime: number;
    transportCalculationTime: number;
    riskAssessmentTime: number;
    totalIterations: number;
    convergenceRate: number;
    memoryUsage: number;
    cpuUsage: number;
  }>> => {
    try {
      return await apiGet(`/performance/simulation/${taskId}`);
    } catch (error) {
      if (import.meta.env.VITE_USE_MOCK === 'true') {
        return delay({
          code: 200,
          message: '获取模拟性能指标成功',
          data: {
            totalTime: 7200,
            preprocessingTime: 300,
            meshingTime: 600,
            flowCalculationTime: 2400,
            transportCalculationTime: 3000,
            riskAssessmentTime: 900,
            totalIterations: 856,
            convergenceRate: 0.95,
            memoryUsage: 2048,
            cpuUsage: 75,
          },
          timestamp: Date.now(),
        });
      }
      throw error;
    }
  },

  exportReport: async (
    filter?: PerformanceFilter
  ): Promise<void> => {
    try {
      window.open('/performance/export' + (filter ? '?' + new URLSearchParams(filter as Record<string, string>).toString() : ''), '_blank');
    } catch (error) {
      throw error;
    }
  },
};
