export type WarningLevel = 'attention' | 'warning' | 'critical';

export type WarningStatus = 'pending' | 'reviewed' | 'ignored';

export interface Warning {
  id: string;
  taskId: string;
  level: WarningLevel;
  contaminantId: string;
  contaminantName: string;
  concentration: number;
  threshold: number;
  location: { x: number; y: number; z: number };
  timestamp: string;
  status: WarningStatus;
  reviewedBy?: string;
  reviewedAt?: string;
  reviewComment?: string;
}

export interface WarningReviewRequest {
  status: 'reviewed' | 'ignored';
  comment: string;
}

export interface WarningFilter {
  taskId?: string;
  level?: WarningLevel;
  status?: WarningStatus;
  contaminantId?: string;
  startDate?: string;
  endDate?: string;
}

export interface WarningStats {
  total: number;
  pending: number;
  reviewed: number;
  ignored: number;
  byLevel: {
    attention: number;
    warning: number;
    critical: number;
  };
}
