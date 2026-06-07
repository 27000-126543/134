import type { Warning, WarningStats, WarningLevel, WarningStatus, PaginatedResponse } from '../types';

const levelLabels: Record<WarningLevel, string> = {
  attention: '注意',
  warning: '预警',
  critical: '严重',
};

const warningStatusLabels: Record<WarningStatus, string> = {
  pending: '待复核',
  reviewed: '已复核',
  ignored: '已忽略',
};

export const mockWarnings: Warning[] = [
  {
    id: 'warn-001',
    taskId: 'sim-001',
    level: 'critical',
    contaminantId: 'cont-001',
    contaminantName: '三氯乙烯',
    concentration: 0.58,
    threshold: 0.07,
    location: { x: 220, y: 180, z: -18 },
    timestamp: '2024-06-15T12:00:00Z',
    status: 'pending',
  },
  {
    id: 'warn-002',
    taskId: 'sim-001',
    level: 'warning',
    contaminantId: 'cont-002',
    contaminantName: '四氯乙烯',
    concentration: 0.12,
    threshold: 0.04,
    location: { x: 240, y: 200, z: -15 },
    timestamp: '2024-06-15T11:45:00Z',
    status: 'pending',
  },
  {
    id: 'warn-003',
    taskId: 'sim-001',
    level: 'warning',
    contaminantId: 'cont-001',
    contaminantName: '三氯乙烯',
    concentration: 0.09,
    threshold: 0.07,
    location: { x: 280, y: 220, z: -12 },
    timestamp: '2024-06-15T11:30:00Z',
    status: 'pending',
  },
  {
    id: 'warn-004',
    taskId: 'sim-003',
    level: 'critical',
    contaminantId: 'cont-003',
    contaminantName: '苯',
    concentration: 1.25,
    threshold: 0.01,
    location: { x: 150, y: 160, z: -20 },
    timestamp: '2024-06-12T16:00:00Z',
    status: 'reviewed',
    reviewedBy: 'user-004',
    reviewedAt: '2024-06-12T16:30:00Z',
    reviewComment: '浓度确实超标，已确认污染源为原化工厂储罐区，继续计算并在方案中重点考虑该区域治理。',
  },
  {
    id: 'warn-005',
    taskId: 'sim-003',
    level: 'warning',
    contaminantId: 'cont-004',
    contaminantName: '甲苯',
    concentration: 0.85,
    threshold: 0.7,
    location: { x: 180, y: 180, z: -18 },
    timestamp: '2024-06-12T15:30:00Z',
    status: 'reviewed',
    reviewedBy: 'user-004',
    reviewedAt: '2024-06-12T16:15:00Z',
    reviewComment: '轻微超标，趋势稳定，继续监测。',
  },
  {
    id: 'warn-006',
    taskId: 'sim-003',
    level: 'attention',
    contaminantId: 'cont-005',
    contaminantName: '乙苯',
    concentration: 0.28,
    threshold: 0.3,
    location: { x: 200, y: 190, z: -15 },
    timestamp: '2024-06-12T15:00:00Z',
    status: 'ignored',
    reviewedBy: 'user-004',
    reviewedAt: '2024-06-12T16:00:00Z',
    reviewComment: '浓度接近阈值但未超标，属于注意级别，无需特别处理。',
  },
  {
    id: 'warn-007',
    taskId: 'sim-005',
    level: 'critical',
    contaminantId: 'cont-006',
    contaminantName: '总石油烃',
    concentration: 15.8,
    threshold: 0.5,
    location: { x: 300, y: 250, z: -22 },
    timestamp: '2024-06-03T15:00:00Z',
    status: 'reviewed',
    reviewedBy: 'user-005',
    reviewedAt: '2024-06-03T15:30:00Z',
    reviewComment: '油库渗漏严重，已制定紧急抽采方案，需尽快实施。',
  },
  {
    id: 'warn-008',
    taskId: 'sim-005',
    level: 'warning',
    contaminantId: 'cont-006',
    contaminantName: '总石油烃',
    concentration: 2.3,
    threshold: 0.5,
    location: { x: 320, y: 280, z: -20 },
    timestamp: '2024-06-03T14:45:00Z',
    status: 'reviewed',
    reviewedBy: 'user-005',
    reviewedAt: '2024-06-03T15:20:00Z',
    reviewComment: '油库南侧扩散区，已纳入治理范围。',
  },
  {
    id: 'warn-009',
    taskId: 'sim-005',
    level: 'attention',
    contaminantId: 'cont-007',
    contaminantName: '苯并[a]芘',
    concentration: 0.008,
    threshold: 0.01,
    location: { x: 290, y: 260, z: -18 },
    timestamp: '2024-06-03T14:30:00Z',
    status: 'reviewed',
    reviewedBy: 'user-005',
    reviewedAt: '2024-06-03T15:10:00Z',
    reviewComment: '接近阈值，需长期监测。',
  },
  {
    id: 'warn-010',
    taskId: 'sim-002',
    level: 'attention',
    contaminantId: 'cont-008',
    contaminantName: '铬(VI)',
    concentration: 0.045,
    threshold: 0.05,
    location: { x: 120, y: 140, z: -15 },
    timestamp: '2024-06-13T13:00:00Z',
    status: 'reviewed',
    reviewedBy: 'user-004',
    reviewedAt: '2024-06-13T13:30:00Z',
    reviewComment: '接近标准限值，建议进一步调查污染源。',
  },
  {
    id: 'warn-011',
    taskId: 'sim-001',
    level: 'attention',
    contaminantId: 'cont-001',
    contaminantName: '三氯乙烯',
    concentration: 0.06,
    threshold: 0.07,
    location: { x: 320, y: 260, z: -10 },
    timestamp: '2024-06-15T11:00:00Z',
    status: 'pending',
  },
  {
    id: 'warn-012',
    taskId: 'sim-003',
    level: 'warning',
    contaminantId: 'cont-003',
    contaminantName: '苯',
    concentration: 0.15,
    threshold: 0.01,
    location: { x: 220, y: 180, z: -12 },
    timestamp: '2024-06-12T14:30:00Z',
    status: 'reviewed',
    reviewedBy: 'user-004',
    reviewedAt: '2024-06-12T15:00:00Z',
    reviewComment: '确认超标，已纳入羽流范围。',
  },
];

export const mockWarningStats: WarningStats = {
  total: 12,
  pending: 4,
  reviewed: 6,
  ignored: 2,
  byLevel: {
    attention: 4,
    warning: 4,
    critical: 4,
  },
};

export const mockLevelLabels = levelLabels;
export const mockWarningStatusLabels = warningStatusLabels;

export function mockGetWarningList(
  page: number = 1,
  pageSize: number = 10,
  filters?: {
    taskId?: string;
    level?: WarningLevel;
    status?: WarningStatus;
    contaminantId?: string;
    startDate?: string;
    endDate?: string;
  }
): PaginatedResponse<Warning> {
  let items = [...mockWarnings];
  
  if (filters) {
    if (filters.taskId) items = items.filter(w => w.taskId === filters.taskId);
    if (filters.level) items = items.filter(w => w.level === filters.level);
    if (filters.status) items = items.filter(w => w.status === filters.status);
    if (filters.contaminantId) items = items.filter(w => w.contaminantId === filters.contaminantId);
    if (filters.startDate) {
      const start = new Date(filters.startDate).getTime();
      items = items.filter(w => new Date(w.timestamp).getTime() >= start);
    }
    if (filters.endDate) {
      const end = new Date(filters.endDate).getTime();
      items = items.filter(w => new Date(w.timestamp).getTime() <= end);
    }
  }
  
  const total = items.length;
  const start = (page - 1) * pageSize;
  const end = start + pageSize;
  
  return {
    items: items.slice(start, end),
    total,
    page,
    pageSize,
  };
}

export function mockGetWarningDetail(warningId: string): Warning | undefined {
  return mockWarnings.find(w => w.id === warningId);
}

export function mockGetWarningStats(): WarningStats {
  return { ...mockWarningStats };
}

export function mockGetWarningsByTask(taskId: string): Warning[] {
  return mockWarnings.filter(w => w.taskId === taskId);
}

export function mockGetPendingWarningsCount(): number {
  return mockWarnings.filter(w => w.status === 'pending').length;
}
