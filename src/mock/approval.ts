import type {
  ApprovalRecord,
  ApprovalStatus,
  ApprovalStepStatus,
  ApprovalStats,
  PaginatedResponse,
} from '../types';
import { mockUsers } from './user';

const approvalStatusLabels: Record<ApprovalStatus, string> = {
  pending: '待审批',
  engineer_approved: '工程师审核通过',
  rejected: '已拒绝',
  approved: '审批通过',
};

const stepStatusLabels: Record<ApprovalStepStatus, string> = {
  approved: '通过',
  rejected: '拒绝',
  pending: '待处理',
};

export const mockApprovals: ApprovalRecord[] = [
  {
    id: 'app-001',
    taskId: 'sim-002',
    engineerVerification: {
      userId: 'user-002',
      userName: '张明',
      timestamp: '2024-06-14T09:00:00Z',
      status: 'approved',
      comments: '数据完整，模型参数合理，计算结果可信。质量平衡误差0.2%，在允许范围内。风险评估结果显示区域整体风险可控。同意进入监理审批环节。',
      attachments: ['/attachments/sim-002-engineer-report.pdf'],
    },
    supervisorApproval: {
      userId: 'user-006',
      userName: '陈总监',
      timestamp: '2024-06-14T15:00:00Z',
      status: 'approved',
      comments: '同意工程师意见。该地块污染程度较轻，建议采取监测自然衰减结合局部修复的策略。已通知现场执行部门做好实施准备。',
      attachments: ['/attachments/sim-002-supervisor-opinion.pdf'],
    },
    status: 'approved',
    notifiedToExecution: true,
    executionNotifiedAt: '2024-06-14T15:30:00Z',
  },
  {
    id: 'app-002',
    taskId: 'sim-005',
    engineerVerification: {
      userId: 'user-003',
      userName: '李华',
      timestamp: '2024-06-04T09:30:00Z',
      status: 'approved',
      comments: '油库渗漏情况严重，模拟结果符合现场实际勘察情况。建议立即启动应急抽采方案，控制污染羽进一步扩散。',
      attachments: ['/attachments/sim-005-emergency-plan.pdf'],
    },
    supervisorApproval: {
      userId: 'user-007',
      userName: '赵经理',
      timestamp: '2024-06-04T14:00:00Z',
      status: 'approved',
      comments: '情况紧急，同意启动应急预案。请现场执行部24小时内完成抽采设备安装调试，每周上报治理进展。',
      attachments: ['/attachments/sim-005-execution-order.pdf'],
    },
    status: 'approved',
    notifiedToExecution: true,
    executionNotifiedAt: '2024-06-04T14:30:00Z',
  },
  {
    id: 'app-003',
    taskId: 'sim-003',
    engineerVerification: {
      userId: 'user-002',
      userName: '张明',
      timestamp: '',
      status: 'pending',
      comments: '',
      attachments: [],
    },
    supervisorApproval: {
      userId: '',
      userName: '',
      timestamp: '',
      status: 'pending',
      comments: '',
      attachments: [],
    },
    status: 'pending',
    notifiedToExecution: false,
  },
  {
    id: 'app-004',
    taskId: 'sim-001',
    engineerVerification: {
      userId: 'user-003',
      userName: '李华',
      timestamp: '2024-06-10T10:00:00Z',
      status: 'rejected',
      comments: '边界条件设置存在问题，东侧河流边界未考虑水位季节变化。建议重新核实水文地质参数后再提交审核。',
      attachments: ['/attachments/sim-001-review-comments.pdf'],
    },
    supervisorApproval: {
      userId: '',
      userName: '',
      timestamp: '',
      status: 'pending',
      comments: '',
      attachments: [],
    },
    status: 'rejected',
    notifiedToExecution: false,
  },
  {
    id: 'app-005',
    taskId: 'sim-004',
    engineerVerification: {
      userId: 'user-002',
      userName: '张明',
      timestamp: '2024-06-15T08:00:00Z',
      status: 'approved',
      comments: '农药迁移模拟参数设置合理，考虑了吸附、降解等过程。建议后续增加降雨入渗对农药迁移影响的情景分析。',
      attachments: [],
    },
    supervisorApproval: {
      userId: '',
      userName: '',
      timestamp: '',
      status: 'pending',
      comments: '',
      attachments: [],
    },
    status: 'engineer_approved',
    notifiedToExecution: false,
  },
];

export const mockApprovalStats: ApprovalStats = {
  total: 5,
  pending: 1,
  engineerApproved: 1,
  approved: 2,
  rejected: 1,
  averageApprovalTime: 420,
};

export const mockApprovalStatusLabels = approvalStatusLabels;
export const mockStepStatusLabels = stepStatusLabels;

export function mockGetApprovalList(
  page: number = 1,
  pageSize: number = 10,
  filters?: {
    taskId?: string;
    status?: ApprovalStatus;
    engineerId?: string;
    supervisorId?: string;
    startDate?: string;
    endDate?: string;
  }
): PaginatedResponse<ApprovalRecord> {
  let items = [...mockApprovals];
  
  if (filters) {
    if (filters.taskId) items = items.filter(a => a.taskId === filters.taskId);
    if (filters.status) items = items.filter(a => a.status === filters.status);
    if (filters.engineerId) items = items.filter(a => a.engineerVerification.userId === filters.engineerId);
    if (filters.supervisorId) items = items.filter(a => a.supervisorApproval.userId === filters.supervisorId);
    if (filters.startDate) {
      const start = new Date(filters.startDate).getTime();
      items = items.filter(a => {
        const ts = a.engineerVerification.timestamp || a.supervisorApproval.timestamp;
        return ts ? new Date(ts).getTime() >= start : true;
      });
    }
    if (filters.endDate) {
      const end = new Date(filters.endDate).getTime();
      items = items.filter(a => {
        const ts = a.engineerVerification.timestamp || a.supervisorApproval.timestamp;
        return ts ? new Date(ts).getTime() <= end : true;
      });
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

export function mockGetApprovalDetail(approvalId: string): ApprovalRecord | undefined {
  return mockApprovals.find(a => a.id === approvalId);
}

export function mockGetApprovalByTaskId(taskId: string): ApprovalRecord | undefined {
  return mockApprovals.find(a => a.taskId === taskId);
}

export function mockGetApprovalStats(): ApprovalStats {
  return { ...mockApprovalStats };
}

export function mockGetPendingApprovals(userId: string, role: string): ApprovalRecord[] {
  return mockApprovals.filter(a => {
    if (role === 'engineer' || role === 'scientist' || role === 'admin') {
      if (a.engineerVerification.status === 'pending') return true;
    }
    if (role === 'supervisor' || role === 'admin') {
      if (a.engineerVerification.status === 'approved' && a.supervisorApproval.status === 'pending') return true;
    }
    return false;
  });
}

export function mockGetApprovalHistory(taskId: string): ApprovalRecord[] {
  return mockApprovals.filter(a => a.taskId === taskId);
}

export function mockGetApprovalUser(userId: string) {
  return mockUsers.find(u => u.id === userId);
}
