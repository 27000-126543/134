export type ApprovalStepStatus = 'approved' | 'rejected' | 'pending';

export type ApprovalStatus = 'pending' | 'engineer_approved' | 'rejected' | 'approved';

export interface ApprovalStep {
  userId: string;
  userName: string;
  timestamp: string;
  status: ApprovalStepStatus;
  comments: string;
  attachments?: string[];
}

export interface ApprovalRecord {
  id: string;
  taskId: string;
  engineerVerification: ApprovalStep;
  supervisorApproval: ApprovalStep;
  status: ApprovalStatus;
  notifiedToExecution: boolean;
  executionNotifiedAt?: string;
}

export interface ApprovalActionRequest {
  status: ApprovalStepStatus;
  comments: string;
  attachments?: string[];
}

export interface ApprovalFilter {
  taskId?: string;
  status?: ApprovalStatus;
  engineerId?: string;
  supervisorId?: string;
  startDate?: string;
  endDate?: string;
}

export interface ApprovalStats {
  total: number;
  pending: number;
  engineerApproved: number;
  approved: number;
  rejected: number;
  averageApprovalTime: number;
}
