import { apiGet, apiPost, apiPut } from './api';
import type {
  ApiResponse,
  PaginatedResponse,
  ApprovalRecord,
  ApprovalFilter,
  ApprovalActionRequest,
  ApprovalStats,
  ApprovalStep,
} from '../types';

const mockApprovals: ApprovalRecord[] = [
  {
    id: 'approval-1',
    taskId: 'sim-2',
    engineerVerification: {
      userId: '2',
      userName: '张工程师',
      timestamp: '2024-01-13T09:00:00Z',
      status: 'approved',
      comments: '模拟结果准确，数据质量良好，建议通过。',
    },
    supervisorApproval: {
      userId: '3',
      userName: '李主管',
      timestamp: '2024-01-13T14:00:00Z',
      status: 'approved',
      comments: '同意工程师意见，可执行治理方案。',
    },
    status: 'approved',
    notifiedToExecution: true,
    executionNotifiedAt: '2024-01-13T14:30:00Z',
  },
  {
    id: 'approval-2',
    taskId: 'sim-1',
    engineerVerification: {
      userId: '2',
      userName: '张工程师',
      timestamp: '2024-01-16T08:00:00Z',
      status: 'pending',
      comments: '',
    },
    supervisorApproval: {
      userId: '3',
      userName: '李主管',
      timestamp: '',
      status: 'pending',
      comments: '',
    },
    status: 'pending',
    notifiedToExecution: false,
  },
  {
    id: 'approval-3',
    taskId: 'sim-3',
    engineerVerification: {
      userId: '2',
      userName: '张工程师',
      timestamp: '2024-01-14T10:00:00Z',
      status: 'rejected',
      comments: '模拟参数设置不合理，建议调整网格分辨率和时间步长后重新计算。',
    },
    supervisorApproval: {
      userId: '3',
      userName: '李主管',
      timestamp: '',
      status: 'pending',
      comments: '',
    },
    status: 'rejected',
    notifiedToExecution: false,
  },
];

const delay = <T>(data: T, ms: number = 500): Promise<T> => {
  return new Promise((resolve) => setTimeout(() => resolve(data), ms));
};

export const approvalService = {
  getList: async (
    page: number = 1,
    pageSize: number = 10,
    filter?: ApprovalFilter
  ): Promise<ApiResponse<PaginatedResponse<ApprovalRecord>>> => {
    try {
      return await apiGet<PaginatedResponse<ApprovalRecord>>('/approvals', {
        params: { page, pageSize, ...filter },
      });
    } catch (error) {
      if (import.meta.env.VITE_USE_MOCK === 'true') {
        let filtered = [...mockApprovals];
        if (filter?.taskId) {
          filtered = filtered.filter((a) => a.taskId === filter.taskId);
        }
        if (filter?.status) {
          filtered = filtered.filter((a) => a.status === filter.status);
        }
        const start = (page - 1) * pageSize;
        const end = start + pageSize;
        return delay({
          code: 200,
          message: '获取审批列表成功',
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

  getDetail: async (id: string): Promise<ApiResponse<ApprovalRecord>> => {
    try {
      return await apiGet<ApprovalRecord>(`/approvals/${id}`);
    } catch (error) {
      if (import.meta.env.VITE_USE_MOCK === 'true') {
        const approval = mockApprovals.find((a) => a.id === id);
        if (!approval) {
          throw new Error('审批记录不存在');
        }
        return delay({
          code: 200,
          message: '获取审批详情成功',
          data: approval,
          timestamp: Date.now(),
        });
      }
      throw error;
    }
  },

  getByTaskId: async (
    taskId: string
  ): Promise<ApiResponse<ApprovalRecord | null>> => {
    try {
      return await apiGet<ApprovalRecord | null>(`/approvals/task/${taskId}`);
    } catch (error) {
      if (import.meta.env.VITE_USE_MOCK === 'true') {
        const approval = mockApprovals.find((a) => a.taskId === taskId) || null;
        return delay({
          code: 200,
          message: '获取任务审批记录成功',
          data: approval,
          timestamp: Date.now(),
        });
      }
      throw error;
    }
  },

  engineerVerify: async (
    approvalId: string,
    request: ApprovalActionRequest
  ): Promise<ApiResponse<ApprovalRecord>> => {
    try {
      return await apiPut<ApprovalRecord>(
        `/approvals/${approvalId}/engineer-verify`,
        request
      );
    } catch (error) {
      if (import.meta.env.VITE_USE_MOCK === 'true') {
        const index = mockApprovals.findIndex((a) => a.id === approvalId);
        if (index === -1) {
          throw new Error('审批记录不存在');
        }
        const step: ApprovalStep = {
          userId: '2',
          userName: '张工程师',
          timestamp: new Date().toISOString(),
          status: request.status,
          comments: request.comments,
          attachments: request.attachments,
        };
        mockApprovals[index] = {
          ...mockApprovals[index],
          engineerVerification: step,
          status: request.status === 'approved' ? 'engineer_approved' : 'rejected',
        };
        return delay({
          code: 200,
          message: '工程师复核完成',
          data: mockApprovals[index],
          timestamp: Date.now(),
        });
      }
      throw error;
    }
  },

  supervisorApprove: async (
    approvalId: string,
    request: ApprovalActionRequest
  ): Promise<ApiResponse<ApprovalRecord>> => {
    try {
      return await apiPut<ApprovalRecord>(
        `/approvals/${approvalId}/supervisor-approve`,
        request
      );
    } catch (error) {
      if (import.meta.env.VITE_USE_MOCK === 'true') {
        const index = mockApprovals.findIndex((a) => a.id === approvalId);
        if (index === -1) {
          throw new Error('审批记录不存在');
        }
        const step: ApprovalStep = {
          userId: '3',
          userName: '李主管',
          timestamp: new Date().toISOString(),
          status: request.status,
          comments: request.comments,
          attachments: request.attachments,
        };
        const isApproved = request.status === 'approved';
        mockApprovals[index] = {
          ...mockApprovals[index],
          supervisorApproval: step,
          status: isApproved ? 'approved' : 'rejected',
          notifiedToExecution: isApproved,
          executionNotifiedAt: isApproved ? new Date().toISOString() : undefined,
        };
        return delay({
          code: 200,
          message: '主管审批完成',
          data: mockApprovals[index],
          timestamp: Date.now(),
        });
      }
      throw error;
    }
  },

  getStats: async (
    filter?: ApprovalFilter
  ): Promise<ApiResponse<ApprovalStats>> => {
    try {
      return await apiGet<ApprovalStats>('/approvals/stats', { params: filter });
    } catch (error) {
      if (import.meta.env.VITE_USE_MOCK === 'true') {
        let filtered = [...mockApprovals];
        if (filter?.startDate) {
          filtered = filtered.filter((a) => a.engineerVerification.timestamp >= filter.startDate!);
        }
        const stats: ApprovalStats = {
          total: filtered.length,
          pending: filtered.filter((a) => a.status === 'pending' || a.status === 'engineer_approved').length,
          engineerApproved: filtered.filter((a) => a.status === 'engineer_approved').length,
          approved: filtered.filter((a) => a.status === 'approved').length,
          rejected: filtered.filter((a) => a.status === 'rejected').length,
          averageApprovalTime: 48,
        };
        return delay({
          code: 200,
          message: '获取审批统计成功',
          data: stats,
          timestamp: Date.now(),
        });
      }
      throw error;
    }
  },

  getHistory: async (
    taskId?: string
  ): Promise<ApiResponse<ApprovalRecord[]>> => {
    try {
      return await apiGet<ApprovalRecord[]>('/approvals/history', {
        params: { taskId },
      });
    } catch (error) {
      if (import.meta.env.VITE_USE_MOCK === 'true') {
        let filtered = [...mockApprovals];
        if (taskId) {
          filtered = filtered.filter((a) => a.taskId === taskId);
        }
        return delay({
          code: 200,
          message: '获取审批历史成功',
          data: filtered,
          timestamp: Date.now(),
        });
      }
      throw error;
    }
  },

  resubmit: async (
    taskId: string,
    comments: string
  ): Promise<ApiResponse<ApprovalRecord>> => {
    try {
      return await apiPost<ApprovalRecord>('/approvals/resubmit', {
        taskId,
        comments,
      });
    } catch (error) {
      if (import.meta.env.VITE_USE_MOCK === 'true') {
        const newApproval: ApprovalRecord = {
          id: 'approval-' + Date.now(),
          taskId,
          engineerVerification: {
            userId: '2',
            userName: '张工程师',
            timestamp: '',
            status: 'pending',
            comments: '',
          },
          supervisorApproval: {
            userId: '3',
            userName: '李主管',
            timestamp: '',
            status: 'pending',
            comments: '',
          },
          status: 'pending',
          notifiedToExecution: false,
        };
        mockApprovals.unshift(newApproval);
        return delay({
          code: 200,
          message: '重新提交审批成功',
          data: newApproval,
          timestamp: Date.now(),
        });
      }
      throw error;
    }
  },

  notifyExecution: async (
    approvalId: string
  ): Promise<ApiResponse<ApprovalRecord>> => {
    try {
      return await apiPost<ApprovalRecord>(`/approvals/${approvalId}/notify-execution`);
    } catch (error) {
      if (import.meta.env.VITE_USE_MOCK === 'true') {
        const index = mockApprovals.findIndex((a) => a.id === approvalId);
        if (index === -1) {
          throw new Error('审批记录不存在');
        }
        mockApprovals[index] = {
          ...mockApprovals[index],
          notifiedToExecution: true,
          executionNotifiedAt: new Date().toISOString(),
        };
        return delay({
          code: 200,
          message: '已推送至执行团队',
          data: mockApprovals[index],
          timestamp: Date.now(),
        });
      }
      throw error;
    }
  },
};
