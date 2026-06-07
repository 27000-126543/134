import { apiGet, apiPost } from './api';
import type {
  ApiResponse,
  Vector3D,
  SimulationConfig,
} from '../types';

export interface WellRecommendationRequest {
  siteId: string;
  sourceIds: string[];
  existingWellIds?: string[];
  count?: number;
  budget?: number;
  constraints?: {
    minDistanceFromSource?: number;
    maxDepth?: number;
    minDepth?: number;
  };
}

export interface RecommendedWell {
  id: string;
  name: string;
  location: Vector3D;
  screenInterval: { top: number; bottom: number };
  score: number;
  reason: string;
  expectedCoverage: number;
  estimatedCost: number;
}

export interface WellRecommendationResult {
  recommendations: RecommendedWell[];
  totalScore: number;
  averageCoverage: number;
  totalEstimatedCost: number;
  explanation: string;
}

export interface ParamsRecommendationRequest {
  siteId: string;
  sourceIds: string[];
  currentConfig?: Partial<SimulationConfig>;
  optimizationTarget?: 'accuracy' | 'speed' | 'balanced';
  constraints?: {
    maxGridCells?: number;
    maxSimulationTime?: number;
    minAccuracy?: number;
  };
}

export interface RecommendedParams {
  gridResolution?: { x: number; y: number; z: number };
  timeStep?: number;
  flowModel?: 'richards' | 'modflow';
  transportModel?: 'mt3dms' | 'mt3d';
  dispersionCoefficient?: number;
  molecularDiffusion?: number;
  qualityBalanceThreshold?: number;
  convergenceCriteria?: number;
  maxIterations?: number;
  simulationPeriod?: { start: string; end: string };
}

export interface ParamsRecommendationResult {
  recommended: RecommendedParams;
  alternatives: {
    name: string;
    params: RecommendedParams;
    tradeoffs: {
      accuracy: number;
      speed: number;
      memory: number;
    };
  }[];
  explanation: string;
  confidence: number;
}

const delay = <T>(data: T, ms: number = 500): Promise<T> => {
  return new Promise((resolve) => setTimeout(() => resolve(data), ms));
};

export const recommendationService = {
  getWellRecommendations: async (
    request: WellRecommendationRequest
  ): Promise<ApiResponse<WellRecommendationResult>> => {
    try {
      return await apiPost<WellRecommendationResult>(
        '/recommendations/wells',
        request
      );
    } catch (error) {
      if (import.meta.env.VITE_USE_MOCK === 'true') {
        const count = request.count || 3;
        const recommendations: RecommendedWell[] = [];
        const baseLocations = [
          { x: 450, y: 450, z: -15 },
          { x: 550, y: 550, z: -20 },
          { x: 500, y: 600, z: -18 },
          { x: 600, y: 500, z: -12 },
          { x: 400, y: 500, z: -22 },
        ];

        for (let i = 0; i < count; i++) {
          const loc = baseLocations[i] || {
            x: 400 + Math.random() * 400,
            y: 400 + Math.random() * 400,
            z: -10 - Math.random() * 20,
          };
          recommendations.push({
            id: `rec-well-${i + 1}`,
            name: `推荐监测井 RW-${String(i + 1).padStart(2, '0')}`,
            location: loc,
            screenInterval: {
              top: loc.z + 5,
              bottom: loc.z - 10,
            },
            score: 0.75 + Math.random() * 0.2,
            reason: [
              '位于污染羽流下游方向，监测效果好',
              '地下水流速较快区域，污染物浓度变化敏感',
              '含水层厚度较大，能有效监测垂向分布',
              '距离污染源适中，能及时捕捉污染变化',
              '位于敏感点上游，可提前预警污染扩散',
            ][i % 5],
            expectedCoverage: 0.6 + Math.random() * 0.3,
            estimatedCost: 50000 + Math.random() * 30000,
          });
        }

        return delay({
          code: 200,
          message: '监测井推荐生成成功',
          data: {
            recommendations,
            totalScore: recommendations.reduce((sum, r) => sum + r.score, 0),
            averageCoverage:
              recommendations.reduce((sum, r) => sum + r.expectedCoverage, 0) /
              recommendations.length,
            totalEstimatedCost: recommendations.reduce(
              (sum, r) => sum + r.estimatedCost,
              0
            ),
            explanation:
              '基于污染源分布、地下水流场和监测目标，综合考虑监测覆盖度、成本效益和预警能力，推荐以上监测井位置。建议优先部署评分较高的点位，可根据实际预算和需求进行调整。',
          },
          timestamp: Date.now(),
        });
      }
      throw error;
    }
  },

  getParamsRecommendations: async (
    request: ParamsRecommendationRequest
  ): Promise<ApiResponse<ParamsRecommendationResult>> => {
    try {
      return await apiPost<ParamsRecommendationResult>(
        '/recommendations/params',
        request
      );
    } catch (error) {
      if (import.meta.env.VITE_USE_MOCK === 'true') {
        const target = request.optimizationTarget || 'balanced';

        const baseConfig = {
          balanced: {
            gridResolution: { x: 80, y: 80, z: 8 },
            timeStep: 30,
            dispersionCoefficient: 10,
            molecularDiffusion: 0.0001,
            qualityBalanceThreshold: 1,
            convergenceCriteria: 0.001,
            maxIterations: 1000,
          },
          accuracy: {
            gridResolution: { x: 120, y: 120, z: 12 },
            timeStep: 15,
            dispersionCoefficient: 15,
            molecularDiffusion: 0.0001,
            qualityBalanceThreshold: 0.5,
            convergenceCriteria: 0.0001,
            maxIterations: 2000,
          },
          speed: {
            gridResolution: { x: 50, y: 50, z: 5 },
            timeStep: 60,
            dispersionCoefficient: 8,
            molecularDiffusion: 0.0001,
            qualityBalanceThreshold: 2,
            convergenceCriteria: 0.01,
            maxIterations: 500,
          },
        };

        const recommended: RecommendedParams = {
          ...baseConfig[target],
          flowModel: 'modflow',
          transportModel: 'mt3dms',
          simulationPeriod: {
            start: '2024-01-01',
            end: '2024-12-31',
          },
        };

        return delay({
          code: 200,
          message: '参数推荐生成成功',
          data: {
            recommended,
            alternatives: [
              {
                name: '高精度方案',
                params: {
                  ...baseConfig.accuracy,
                  flowModel: 'richards',
                  transportModel: 'mt3dms',
                  simulationPeriod: { start: '2024-01-01', end: '2024-12-31' },
                },
                tradeoffs: { accuracy: 0.95, speed: 0.4, memory: 0.9 },
              },
              {
                name: '快速计算方案',
                params: {
                  ...baseConfig.speed,
                  flowModel: 'modflow',
                  transportModel: 'mt3d',
                  simulationPeriod: { start: '2024-01-01', end: '2024-12-31' },
                },
                tradeoffs: { accuracy: 0.7, speed: 0.95, memory: 0.4 },
              },
              {
                name: '平衡方案',
                params: {
                  ...baseConfig.balanced,
                  flowModel: 'modflow',
                  transportModel: 'mt3dms',
                  simulationPeriod: { start: '2024-01-01', end: '2024-12-31' },
                },
                tradeoffs: { accuracy: 0.85, speed: 0.75, memory: 0.65 },
              },
            ],
            explanation:
              '基于场地特性、污染源类型和计算目标，推荐以上参数配置。平衡方案在精度和效率之间取得较好平衡，适合大多数场景；高精度方案适合需要精细模拟的场景，但计算资源消耗较大；快速方案适合初步分析和参数敏感性测试。',
            confidence: 0.88,
          },
          timestamp: Date.now(),
        });
      }
      throw error;
    }
  },

  getWellRecommendationHistory: async (
    siteId?: string
  ): Promise<ApiResponse<{ id: string; createdAt: string; count: number; siteId: string }[]>> => {
    try {
      return await apiGet('/recommendations/wells/history', {
        params: { siteId },
      });
    } catch (error) {
      if (import.meta.env.VITE_USE_MOCK === 'true') {
        return delay({
          code: 200,
          message: '获取推荐历史成功',
          data: [
            { id: 'rec-1', createdAt: '2024-01-10T10:00:00Z', count: 5, siteId: 'site-1' },
            { id: 'rec-2', createdAt: '2024-01-12T14:30:00Z', count: 3, siteId: 'site-2' },
            { id: 'rec-3', createdAt: '2024-01-15T09:00:00Z', count: 4, siteId: 'site-1' },
          ],
          timestamp: Date.now(),
        });
      }
      throw error;
    }
  },

  applyWellRecommendation: async (
    recommendationId: string,
    selectedIds: string[]
  ): Promise<ApiResponse<{ createdCount: number; createdIds: string[] }>> => {
    try {
      return await apiPost('/recommendations/wells/apply', {
        recommendationId,
        selectedIds,
      });
    } catch (error) {
      if (import.meta.env.VITE_USE_MOCK === 'true') {
        return delay({
          code: 200,
          message: '应用推荐成功',
          data: {
            createdCount: selectedIds.length,
            createdIds: selectedIds.map((id) => id.replace('rec-', 'well-')),
          },
          timestamp: Date.now(),
        });
      }
      throw error;
    }
  },
};
