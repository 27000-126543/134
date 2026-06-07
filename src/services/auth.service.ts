import { apiGet, apiPost, tokenStorage } from './api';
import type {
  ApiResponse,
  LoginRequest,
  LoginResponse,
  User,
  Permission,
} from '../types';

const mockUser: User = {
  id: '1',
  username: 'admin',
  email: 'admin@example.com',
  role: 'admin',
  fullName: '系统管理员',
  phone: '13800138000',
  department: '技术部',
  isActive: true,
  createdAt: '2024-01-01T00:00:00Z',
  updatedAt: '2024-01-01T00:00:00Z',
  lastLoginAt: '2024-01-15T10:30:00Z',
};

const mockPermissions: Permission[] = [
  { id: '1', name: '数据上传', code: 'data:upload', description: '上传监测数据', module: '数据管理' },
  { id: '2', name: '数据查看', code: 'data:view', description: '查看监测数据', module: '数据管理' },
  { id: '3', name: '模拟创建', code: 'simulation:create', description: '创建模拟任务', module: '模拟管理' },
  { id: '4', name: '模拟查看', code: 'simulation:view', description: '查看模拟任务', module: '模拟管理' },
  { id: '5', name: '模拟配置', code: 'simulation:config', description: '配置模拟参数', module: '模拟管理' },
  { id: '6', name: '模拟可视化', code: 'simulation:visualize', description: '查看模拟结果可视化', module: '模拟管理' },
  { id: '7', name: '预警查看', code: 'warning:view', description: '查看预警信息', module: '预警管理' },
  { id: '8', name: '预警复核', code: 'warning:review', description: '复核预警信息', module: '预警管理' },
  { id: '9', name: '方案优化', code: 'optimization:run', description: '运行方案优化', module: '方案管理' },
  { id: '10', name: '报告生成', code: 'report:generate', description: '生成报告', module: '报告管理' },
];

const delay = <T>(data: T, ms: number = 500): Promise<T> => {
  return new Promise((resolve) => setTimeout(() => resolve(data), ms));
};

export const authService = {
  login: async (request: LoginRequest): Promise<ApiResponse<LoginResponse>> => {
    try {
      const response = await apiPost<LoginResponse>('/auth/login', request);
      if (response.data?.accessToken) {
        tokenStorage.setAccessToken(response.data.accessToken);
        tokenStorage.setRefreshToken(response.data.refreshToken);
      }
      return response;
    } catch (error) {
      if (import.meta.env.VITE_USE_MOCK === 'true') {
        return delay({
          code: 200,
          message: '登录成功',
          data: {
            accessToken: 'mock_access_token_' + Date.now(),
            refreshToken: 'mock_refresh_token_' + Date.now(),
            user: { ...mockUser, username: request.username },
          },
          timestamp: Date.now(),
        });
      }
      throw error;
    }
  },

  logout: async (): Promise<ApiResponse<void>> => {
    try {
      const response = await apiPost<void>('/auth/logout');
      tokenStorage.clearTokens();
      return response;
    } catch (error) {
      if (import.meta.env.VITE_USE_MOCK === 'true') {
        tokenStorage.clearTokens();
        return delay({
          code: 200,
          message: '登出成功',
          data: undefined as void,
          timestamp: Date.now(),
        });
      }
      throw error;
    }
  },

  getUserInfo: async (): Promise<ApiResponse<User>> => {
    try {
      return await apiGet<User>('/auth/user');
    } catch (error) {
      if (import.meta.env.VITE_USE_MOCK === 'true') {
        return delay({
          code: 200,
          message: '获取用户信息成功',
          data: mockUser,
          timestamp: Date.now(),
        });
      }
      throw error;
    }
  },

  getPermissions: async (): Promise<ApiResponse<Permission[]>> => {
    try {
      return await apiGet<Permission[]>('/auth/permissions');
    } catch (error) {
      if (import.meta.env.VITE_USE_MOCK === 'true') {
        return delay({
          code: 200,
          message: '获取权限列表成功',
          data: mockPermissions,
          timestamp: Date.now(),
        });
      }
      throw error;
    }
  },

  refreshToken: async (): Promise<ApiResponse<{ accessToken: string; refreshToken: string }>> => {
    const refreshToken = tokenStorage.getRefreshToken();
    try {
      const response = await apiPost<{ accessToken: string; refreshToken: string }>(
        '/auth/refresh',
        { refreshToken }
      );
      if (response.data) {
        tokenStorage.setAccessToken(response.data.accessToken);
        tokenStorage.setRefreshToken(response.data.refreshToken);
      }
      return response;
    } catch (error) {
      if (import.meta.env.VITE_USE_MOCK === 'true') {
        const newAccessToken = 'mock_access_token_' + Date.now();
        const newRefreshToken = 'mock_refresh_token_' + Date.now();
        tokenStorage.setAccessToken(newAccessToken);
        tokenStorage.setRefreshToken(newRefreshToken);
        return delay({
          code: 200,
          message: '刷新令牌成功',
          data: {
            accessToken: newAccessToken,
            refreshToken: newRefreshToken,
          },
          timestamp: Date.now(),
        });
      }
      throw error;
    }
  },

  changePassword: async (
    oldPassword: string,
    newPassword: string
  ): Promise<ApiResponse<void>> => {
    try {
      return await apiPost<void>('/auth/change-password', {
        oldPassword,
        newPassword,
      });
    } catch (error) {
      if (import.meta.env.VITE_USE_MOCK === 'true') {
        return delay({
          code: 200,
          message: '密码修改成功',
          data: undefined as void,
          timestamp: Date.now(),
        });
      }
      throw error;
    }
  },
};
