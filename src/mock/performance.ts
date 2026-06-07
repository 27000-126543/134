import type { PerformanceMetrics } from '../types';

export interface KPIData {
  label: string;
  value: number;
  unit: string;
  trend: 'up' | 'down' | 'stable';
  change: number;
  target: number;
}

export interface TrendData {
  date: string;
  simulationCompletionRate: number;
  averageWarningResponseTime: number;
  schemeConvergenceCount: number;
  qualityErrorRate: number;
  totalSimulations: number;
  completedSimulations: number;
  warningsCount: number;
  averageOptimizationIterations: number;
}

export const mockKPIs: KPIData[] = [
  {
    label: '模拟任务完成率',
    value: 89.5,
    unit: '%',
    trend: 'up',
    change: 3.2,
    target: 90,
  },
  {
    label: '平均预警响应时间',
    value: 42,
    unit: '分钟',
    trend: 'down',
    change: -8,
    target: 60,
  },
  {
    label: '方案收敛次数',
    value: 156,
    unit: '次',
    trend: 'up',
    change: 12.5,
    target: 120,
  },
  {
    label: '质量平衡误差率',
    value: 0.008,
    unit: '%',
    trend: 'stable',
    change: 0.1,
    target: 0.01,
  },
  {
    label: '总模拟任务数',
    value: 128,
    unit: '个',
    trend: 'up',
    change: 18.5,
    target: 100,
  },
  {
    label: '预警总数',
    value: 45,
    unit: '条',
    trend: 'down',
    change: -12.3,
    target: 50,
  },
  {
    label: '平均优化迭代次数',
    value: 128,
    unit: '次',
    trend: 'down',
    change: -5.2,
    target: 150,
  },
  {
    label: '审批通过率',
    value: 92.5,
    unit: '%',
    trend: 'up',
    change: 2.1,
    target: 90,
  },
];

export const mockTrendData: TrendData[] = Array.from({ length: 30 }, (_, i) => {
  const date = new Date('2024-05-15');
  date.setDate(date.getDate() + i);
  const baseCompletion = 85 + Math.sin(i * 0.3) * 5;
  const baseWarningResponse = 50 + Math.cos(i * 0.25) * 10;
  const baseQualityError = 0.01 + Math.sin(i * 0.2) * 0.003;
  
  return {
    date: date.toISOString().split('T')[0],
    simulationCompletionRate: Math.min(100, Math.max(70, baseCompletion + (Math.random() - 0.5) * 3)),
    averageWarningResponseTime: Math.max(20, baseWarningResponse + (Math.random() - 0.5) * 5),
    schemeConvergenceCount: Math.floor(4 + Math.sin(i * 0.35) * 2 + (Math.random() - 0.5) * 1.5),
    qualityErrorRate: Math.max(0.001, baseQualityError + (Math.random() - 0.5) * 0.002),
    totalSimulations: Math.floor(3 + (Math.random() - 0.3) * 2),
    completedSimulations: Math.floor(2.5 + (Math.random() - 0.3) * 2),
    warningsCount: Math.floor(1.5 + Math.sin(i * 0.4) * 1 + (Math.random() - 0.5)),
    averageOptimizationIterations: Math.floor(130 + Math.cos(i * 0.3) * 20 + (Math.random() - 0.5) * 10),
  };
});

export const mockPerformanceMetrics: PerformanceMetrics[] = mockTrendData.map(t => ({
  date: t.date,
  simulationCompletionRate: t.simulationCompletionRate,
  averageWarningResponseTime: t.averageWarningResponseTime,
  schemeConvergenceCount: t.schemeConvergenceCount,
  qualityErrorRate: t.qualityErrorRate,
  totalSimulations: t.totalSimulations,
  completedSimulations: t.completedSimulations,
  warningsCount: t.warningsCount,
  averageOptimizationIterations: t.averageOptimizationIterations,
}));

export interface MonthlySummary {
  month: string;
  totalSimulations: number;
  completedSimulations: number;
  completionRate: number;
  totalWarnings: number;
  criticalWarnings: number;
  averageResponseTime: number;
  totalSchemes: number;
  optimalSchemes: number;
}

export const mockMonthlySummaries: MonthlySummary[] = [
  {
    month: '2024-01',
    totalSimulations: 28,
    completedSimulations: 24,
    completionRate: 85.7,
    totalWarnings: 58,
    criticalWarnings: 12,
    averageResponseTime: 58,
    totalSchemes: 18,
    optimalSchemes: 14,
  },
  {
    month: '2024-02',
    totalSimulations: 32,
    completedSimulations: 28,
    completionRate: 87.5,
    totalWarnings: 62,
    criticalWarnings: 15,
    averageResponseTime: 52,
    totalSchemes: 22,
    optimalSchemes: 18,
  },
  {
    month: '2024-03',
    totalSimulations: 35,
    completedSimulations: 31,
    completionRate: 88.6,
    totalWarnings: 55,
    criticalWarnings: 10,
    averageResponseTime: 48,
    totalSchemes: 25,
    optimalSchemes: 20,
  },
  {
    month: '2024-04',
    totalSimulations: 38,
    completedSimulations: 34,
    completionRate: 89.5,
    totalWarnings: 48,
    criticalWarnings: 8,
    averageResponseTime: 45,
    totalSchemes: 28,
    optimalSchemes: 24,
  },
  {
    month: '2024-05',
    totalSimulations: 42,
    completedSimulations: 38,
    completionRate: 90.5,
    totalWarnings: 52,
    criticalWarnings: 11,
    averageResponseTime: 43,
    totalSchemes: 30,
    optimalSchemes: 26,
  },
  {
    month: '2024-06',
    totalSimulations: 33,
    completedSimulations: 26,
    completionRate: 78.8,
    totalWarnings: 45,
    criticalWarnings: 14,
    averageResponseTime: 42,
    totalSchemes: 24,
    optimalSchemes: 21,
  },
];

export interface ContaminantStats {
  contaminantId: string;
  contaminantName: string;
  detectionCount: number;
  exceedanceCount: number;
  maxConcentration: number;
  averageConcentration: number;
  threshold: number;
  affectedSites: number;
}

export const mockContaminantStats: ContaminantStats[] = [
  {
    contaminantId: 'cont-001',
    contaminantName: '三氯乙烯',
    detectionCount: 156,
    exceedanceCount: 42,
    maxConcentration: 125.5,
    averageConcentration: 8.5,
    threshold: 0.07,
    affectedSites: 3,
  },
  {
    contaminantId: 'cont-003',
    contaminantName: '苯',
    detectionCount: 128,
    exceedanceCount: 35,
    maxConcentration: 85.3,
    averageConcentration: 5.2,
    threshold: 0.01,
    affectedSites: 2,
  },
  {
    contaminantId: 'cont-006',
    contaminantName: '总石油烃',
    detectionCount: 98,
    exceedanceCount: 28,
    maxConcentration: 250.0,
    averageConcentration: 15.8,
    threshold: 0.5,
    affectedSites: 1,
  },
  {
    contaminantId: 'cont-004',
    contaminantName: '甲苯',
    detectionCount: 112,
    exceedanceCount: 18,
    maxConcentration: 125.7,
    averageConcentration: 3.6,
    threshold: 0.7,
    affectedSites: 2,
  },
  {
    contaminantId: 'cont-008',
    contaminantName: '铬(VI)',
    detectionCount: 64,
    exceedanceCount: 12,
    maxConcentration: 8.5,
    averageConcentration: 0.8,
    threshold: 0.05,
    affectedSites: 1,
  },
  {
    contaminantId: 'cont-010',
    contaminantName: '氨氮',
    detectionCount: 85,
    exceedanceCount: 32,
    maxConcentration: 150.0,
    averageConcentration: 25.5,
    threshold: 0.5,
    affectedSites: 1,
  },
  {
    contaminantId: 'cont-002',
    contaminantName: '四氯乙烯',
    detectionCount: 72,
    exceedanceCount: 15,
    maxConcentration: 45.2,
    averageConcentration: 2.8,
    threshold: 0.04,
    affectedSites: 1,
  },
  {
    contaminantId: 'cont-007',
    contaminantName: '苯并[a]芘',
    detectionCount: 45,
    exceedanceCount: 8,
    maxConcentration: 0.15,
    averageConcentration: 0.02,
    threshold: 0.01,
    affectedSites: 1,
  },
];

export interface SitePerformance {
  siteId: string;
  siteName: string;
  totalTasks: number;
  completedTasks: number;
  completionRate: number;
  totalWarnings: number;
  criticalWarnings: number;
  averageComputationTime: number;
  lastSimulationDate: string;
}

export const mockSitePerformance: SitePerformance[] = [
  {
    siteId: 'site-001',
    siteName: '化工园区A区',
    totalTasks: 28,
    completedTasks: 25,
    completionRate: 89.3,
    totalWarnings: 18,
    criticalWarnings: 6,
    averageComputationTime: 12580,
    lastSimulationDate: '2024-06-15',
  },
  {
    siteId: 'site-003',
    siteName: '工业遗址C区',
    totalTasks: 32,
    completedTasks: 29,
    completionRate: 90.6,
    totalWarnings: 15,
    criticalWarnings: 4,
    averageComputationTime: 18420,
    lastSimulationDate: '2024-06-14',
  },
  {
    siteId: 'site-005',
    siteName: '加油站E区',
    totalTasks: 18,
    completedTasks: 16,
    completionRate: 88.9,
    totalWarnings: 8,
    criticalWarnings: 2,
    averageComputationTime: 9850,
    lastSimulationDate: '2024-06-04',
  },
  {
    siteId: 'site-002',
    siteName: '居住区B地块',
    totalTasks: 15,
    completedTasks: 14,
    completionRate: 93.3,
    totalWarnings: 3,
    criticalWarnings: 1,
    averageComputationTime: 8640,
    lastSimulationDate: '2024-06-14',
  },
  {
    siteId: 'site-006',
    siteName: '垃圾填埋场F区',
    totalTasks: 12,
    completedTasks: 8,
    completionRate: 66.7,
    totalWarnings: 6,
    criticalWarnings: 3,
    averageComputationTime: 15280,
    lastSimulationDate: '2024-06-13',
  },
  {
    siteId: 'site-004',
    siteName: '农田D区',
    totalTasks: 8,
    completedTasks: 7,
    completionRate: 87.5,
    totalWarnings: 4,
    criticalWarnings: 1,
    averageComputationTime: 7200,
    lastSimulationDate: '2024-06-15',
  },
  {
    siteId: 'site-007',
    siteName: '新城区G区',
    totalTasks: 5,
    completedTasks: 3,
    completionRate: 60.0,
    totalWarnings: 0,
    criticalWarnings: 0,
    averageComputationTime: 22400,
    lastSimulationDate: '2024-06-15',
  },
];

export interface UserPerformance {
  userId: string;
  userName: string;
  role: string;
  department: string;
  createdTasks: number;
  completedTasks: number;
  reviewedWarnings: number;
  approvedTasks: number;
  averageResponseTime: number;
  performanceScore: number;
}

export const mockUserPerformance: UserPerformance[] = [
  {
    userId: 'user-002',
    userName: '张明',
    role: '工程师',
    department: '环境工程一部',
    createdTasks: 42,
    completedTasks: 38,
    reviewedWarnings: 0,
    approvedTasks: 25,
    averageResponseTime: 35,
    performanceScore: 92,
  },
  {
    userId: 'user-003',
    userName: '李华',
    role: '工程师',
    department: '环境工程二部',
    createdTasks: 35,
    completedTasks: 32,
    reviewedWarnings: 0,
    approvedTasks: 18,
    averageResponseTime: 42,
    performanceScore: 88,
  },
  {
    userId: 'user-004',
    userName: '王教授',
    role: '技术专家',
    department: '技术专家委员会',
    createdTasks: 12,
    completedTasks: 12,
    reviewedWarnings: 28,
    approvedTasks: 0,
    averageResponseTime: 28,
    performanceScore: 95,
  },
  {
    userId: 'user-005',
    userName: '刘博士',
    role: '技术专家',
    department: '技术专家委员会',
    createdTasks: 8,
    completedTasks: 8,
    reviewedWarnings: 17,
    approvedTasks: 0,
    averageResponseTime: 32,
    performanceScore: 90,
  },
  {
    userId: 'user-006',
    userName: '陈总监',
    role: '监理',
    department: '监理部',
    createdTasks: 5,
    completedTasks: 5,
    reviewedWarnings: 0,
    approvedTasks: 22,
    averageResponseTime: 45,
    performanceScore: 89,
  },
  {
    userId: 'user-007',
    userName: '赵经理',
    role: '监理',
    department: '监理部',
    createdTasks: 3,
    completedTasks: 3,
    reviewedWarnings: 0,
    approvedTasks: 18,
    averageResponseTime: 52,
    performanceScore: 85,
  },
  {
    userId: 'user-009',
    userName: '周首席科学家',
    role: '首席科学家',
    department: '研发中心',
    createdTasks: 15,
    completedTasks: 15,
    reviewedWarnings: 8,
    approvedTasks: 0,
    averageResponseTime: 25,
    performanceScore: 96,
  },
];

export function mockGetPerformanceMetrics(startDate?: string, endDate?: string): PerformanceMetrics[] {
  if (!startDate && !endDate) return mockPerformanceMetrics;
  
  let data = [...mockPerformanceMetrics];
  if (startDate) {
    const start = new Date(startDate).getTime();
    data = data.filter(d => new Date(d.date).getTime() >= start);
  }
  if (endDate) {
    const end = new Date(endDate).getTime();
    data = data.filter(d => new Date(d.date).getTime() <= end);
  }
  return data;
}

export function mockGetTrendData(startDate?: string, endDate?: string): TrendData[] {
  let data = [...mockTrendData];
  if (startDate) {
    const start = new Date(startDate).getTime();
    data = data.filter(d => new Date(d.date).getTime() >= start);
  }
  if (endDate) {
    const end = new Date(endDate).getTime();
    data = data.filter(d => new Date(d.date).getTime() <= end);
  }
  return data;
}

export function mockGetKPIs(): KPIData[] {
  return [...mockKPIs];
}

export function mockGetMonthlySummaries(): MonthlySummary[] {
  return [...mockMonthlySummaries];
}

export function mockGetContaminantStats(): ContaminantStats[] {
  return [...mockContaminantStats];
}

export function mockGetSitePerformance(): SitePerformance[] {
  return [...mockSitePerformance];
}

export function mockGetUserPerformance(): UserPerformance[] {
  return [...mockUserPerformance];
}
