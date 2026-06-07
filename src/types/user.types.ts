export type UserRole = 'engineer' | 'expert' | 'supervisor' | 'execution' | 'scientist' | 'admin';

export interface User {
  id: string;
  username: string;
  email: string;
  role: UserRole;
  fullName: string;
  phone?: string;
  department?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  lastLoginAt?: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  accessToken: string | null;
  refreshToken: string | null;
  isLoading: boolean;
  error: string | null;
}

export interface Permission {
  id: string;
  name: string;
  code: string;
  description: string;
  module: string;
}

export interface RolePermission {
  role: UserRole;
  permissions: string[];
}

export const ROLE_PERMISSIONS: Record<UserRole, string[]> = {
  engineer: [
    'data:upload',
    'data:view',
    'simulation:create',
    'simulation:view',
    'simulation:config',
    'simulation:visualize',
    'recommendation:view',
    'report:generate',
    'risk:view',
  ],
  expert: [
    'data:upload',
    'data:view',
    'simulation:create',
    'simulation:view',
    'simulation:config',
    'simulation:visualize',
    'warning:view',
    'warning:review',
    'optimization:view',
    'optimization:run',
    'recommendation:view',
    'recommendation:run',
    'report:generate',
    'risk:view',
    'risk:assess',
  ],
  supervisor: [
    'data:upload',
    'data:view',
    'simulation:view',
    'simulation:visualize',
    'approval:view',
    'approval:approve',
    'report:generate',
    'risk:view',
  ],
  execution: [
    'data:view',
    'simulation:view',
    'simulation:visualize',
    'approval:view',
    'report:view',
  ],
  scientist: [
    'data:upload',
    'data:view',
    'simulation:create',
    'simulation:view',
    'simulation:config',
    'simulation:visualize',
    'warning:view',
    'warning:review',
    'optimization:view',
    'optimization:run',
    'quality:view',
    'quality:manage',
    'recommendation:view',
    'recommendation:run',
    'report:generate',
    'risk:view',
    'risk:assess',
  ],
  admin: [
    'data:upload',
    'data:view',
    'data:delete',
    'simulation:create',
    'simulation:view',
    'simulation:config',
    'simulation:visualize',
    'simulation:delete',
    'warning:view',
    'warning:review',
    'warning:delete',
    'optimization:view',
    'optimization:run',
    'approval:view',
    'approval:approve',
    'quality:view',
    'quality:manage',
    'performance:view',
    'recommendation:view',
    'recommendation:run',
    'report:generate',
    'report:view',
    'report:delete',
    'risk:view',
    'risk:assess',
    'system:settings',
    'user:manage',
  ],
};

export interface UserFilter {
  role?: UserRole;
  isActive?: boolean;
  department?: string;
  search?: string;
}

export interface UserCreateRequest {
  username: string;
  email: string;
  password: string;
  role: UserRole;
  fullName: string;
  phone?: string;
  department?: string;
}

export interface UserUpdateRequest {
  email?: string;
  role?: UserRole;
  fullName?: string;
  phone?: string;
  department?: string;
  isActive?: boolean;
}

export interface Notification {
  id: string;
  userId: string;
  type: 'warning' | 'approval' | 'simulation' | 'system' | 'report';
  title: string;
  content?: string;
  relatedType?: string;
  relatedId?: string;
  isRead: boolean;
  readAt?: string;
  createdAt: string;
}

export interface NotificationFilter {
  type?: Notification['type'];
  isRead?: boolean;
  startDate?: string;
  endDate?: string;
}
