import type { User, LoginResponse, Notification, UserRole } from '../types';

export const mockUsers: User[] = [
  {
    id: 'user-001',
    username: 'admin',
    email: 'admin@groundwater.com',
    role: 'admin',
    fullName: '系统管理员',
    phone: '13800138000',
    department: '信息中心',
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-06-01T10:30:00Z',
    lastLoginAt: '2024-06-15T08:00:00Z',
  },
  {
    id: 'user-002',
    username: 'engineer1',
    email: 'engineer1@groundwater.com',
    role: 'engineer',
    fullName: '张明',
    phone: '13900139001',
    department: '环境工程一部',
    isActive: true,
    createdAt: '2024-01-15T00:00:00Z',
    updatedAt: '2024-05-20T14:20:00Z',
    lastLoginAt: '2024-06-14T09:15:00Z',
  },
  {
    id: 'user-003',
    username: 'engineer2',
    email: 'engineer2@groundwater.com',
    role: 'engineer',
    fullName: '李华',
    phone: '13900139002',
    department: '环境工程二部',
    isActive: true,
    createdAt: '2024-02-01T00:00:00Z',
    updatedAt: '2024-05-10T11:00:00Z',
    lastLoginAt: '2024-06-13T16:45:00Z',
  },
  {
    id: 'user-004',
    username: 'expert1',
    email: 'expert1@groundwater.com',
    role: 'expert',
    fullName: '王教授',
    phone: '13700137001',
    department: '技术专家委员会',
    isActive: true,
    createdAt: '2024-01-10T00:00:00Z',
    updatedAt: '2024-06-01T08:00:00Z',
    lastLoginAt: '2024-06-15T07:30:00Z',
  },
  {
    id: 'user-005',
    username: 'expert2',
    email: 'expert2@groundwater.com',
    role: 'expert',
    fullName: '刘博士',
    phone: '13700137002',
    department: '技术专家委员会',
    isActive: true,
    createdAt: '2024-03-01T00:00:00Z',
    updatedAt: '2024-05-25T15:30:00Z',
    lastLoginAt: '2024-06-12T10:00:00Z',
  },
  {
    id: 'user-006',
    username: 'supervisor1',
    email: 'supervisor1@groundwater.com',
    role: 'supervisor',
    fullName: '陈总监',
    phone: '13600136001',
    department: '监理部',
    isActive: true,
    createdAt: '2024-01-20T00:00:00Z',
    updatedAt: '2024-06-10T09:00:00Z',
    lastLoginAt: '2024-06-15T08:30:00Z',
  },
  {
    id: 'user-007',
    username: 'supervisor2',
    email: 'supervisor2@groundwater.com',
    role: 'supervisor',
    fullName: '赵经理',
    phone: '13600136002',
    department: '监理部',
    isActive: true,
    createdAt: '2024-02-15T00:00:00Z',
    updatedAt: '2024-05-30T16:00:00Z',
    lastLoginAt: '2024-06-14T14:20:00Z',
  },
  {
    id: 'user-008',
    username: 'execution1',
    email: 'execution1@groundwater.com',
    role: 'execution',
    fullName: '孙队长',
    phone: '13500135001',
    department: '现场执行部',
    isActive: true,
    createdAt: '2024-03-10T00:00:00Z',
    updatedAt: '2024-06-05T10:00:00Z',
    lastLoginAt: '2024-06-15T06:00:00Z',
  },
  {
    id: 'user-009',
    username: 'scientist1',
    email: 'scientist1@groundwater.com',
    role: 'scientist',
    fullName: '周首席科学家',
    phone: '13400134001',
    department: '研发中心',
    isActive: true,
    createdAt: '2024-01-05T00:00:00Z',
    updatedAt: '2024-06-12T11:30:00Z',
    lastLoginAt: '2024-06-15T07:00:00Z',
  },
  {
    id: 'user-010',
    username: 'engineer3',
    email: 'engineer3@groundwater.com',
    role: 'engineer',
    fullName: '吴工',
    phone: '13900139003',
    department: '环境工程一部',
    isActive: false,
    createdAt: '2024-01-25T00:00:00Z',
    updatedAt: '2024-04-01T00:00:00Z',
    lastLoginAt: '2024-03-31T17:00:00Z',
  },
];

export const mockLoginResponses: Record<string, LoginResponse> = {
  admin: {
    accessToken: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJ1c2VyLTAwMSIsInJvbGUiOiJhZG1pbiIsImlhdCI6MTcxODQzMjAwMCwiZXhwIjoxNzE4NTE4NDAwfQ.admin-token',
    refreshToken: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJ1c2VyLTAwMSIsInR5cGUiOiJyZWZyZXNoIiwiaWF0IjoxNzE4NDMyMDAwLCJleHAiOjE3MjEwMjQwMDB9.admin-refresh',
    user: mockUsers[0],
  },
  engineer1: {
    accessToken: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJ1c2VyLTAwMiIsInJvbGUiOiJlbmdpbmVlciIsImlhdCI6MTcxODQzMjAwMCwiZXhwIjoxNzE4NTE4NDAwfQ.engineer-token',
    refreshToken: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJ1c2VyLTAwMiIsInR5cGUiOiJyZWZyZXNoIiwiaWF0IjoxNzE4NDMyMDAwLCJleHAiOjE3MjEwMjQwMDB9.engineer-refresh',
    user: mockUsers[1],
  },
  expert1: {
    accessToken: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJ1c2VyLTAwNCIsInJvbGUiOiJleHBlcnQiLCJpYXQiOjE3MTg0MzIwMDAsImV4cCI6MTcxODUxODQwMH0.expert-token',
    refreshToken: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJ1c2VyLTAwNCIsInR5cGUiOiJyZWZyZXNoIiwiaWF0IjoxNzE4NDMyMDAwLCJleHAiOjE3MjEwMjQwMDB9.expert-refresh',
    user: mockUsers[3],
  },
  supervisor1: {
    accessToken: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJ1c2VyLTAwNiIsInJvbGUiOiJzdXBlcnZpc29yIiwiaWF0IjoxNzE4NDMyMDAwLCJleHAiOjE3MTg1MTg0MDB9.supervisor-token',
    refreshToken: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJ1c2VyLTAwNiIsInR5cGUiOiJyZWZyZXNoIiwiaWF0IjoxNzE4NDMyMDAwLCJleHAiOjE3MjEwMjQwMDB9.supervisor-refresh',
    user: mockUsers[5],
  },
  scientist1: {
    accessToken: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJ1c2VyLTAwOSIsInJvbGUiOiJzY2llbnRpc3QiLCJpYXQiOjE3MTg0MzIwMDAsImV4cCI6MTcxODUxODQwMH0.scientist-token',
    refreshToken: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJ1c2VyLTAwOSIsInR5cGUiOiJyZWZyZXNoIiwiaWF0IjoxNzE4NDMyMDAwLCJleHAiOjE3MjEwMjQwMDB9.scientist-refresh',
    user: mockUsers[8],
  },
};

export const mockNotifications: Notification[] = [
  {
    id: 'notif-001',
    userId: 'user-002',
    type: 'warning',
    title: '新预警生成',
    content: '模拟任务"化工园区A区地下水污染模拟"检测到三氯乙烯浓度超标，请及时复核。',
    relatedType: 'warning',
    relatedId: 'warn-001',
    isRead: false,
    createdAt: '2024-06-15T08:30:00Z',
  },
  {
    id: 'notif-002',
    userId: 'user-002',
    type: 'simulation',
    title: '模拟任务完成',
    content: '您创建的模拟任务"居住区B地块污染评估"已完成计算，请查看结果。',
    relatedType: 'simulation',
    relatedId: 'sim-002',
    isRead: false,
    createdAt: '2024-06-15T07:45:00Z',
  },
  {
    id: 'notif-003',
    userId: 'user-002',
    type: 'approval',
    title: '审批待处理',
    content: '模拟任务"工业遗址C区修复方案"已提交工程师审核，请及时处理。',
    relatedType: 'approval',
    relatedId: 'app-003',
    isRead: true,
    readAt: '2024-06-14T16:00:00Z',
    createdAt: '2024-06-14T15:30:00Z',
  },
  {
    id: 'notif-004',
    userId: 'user-002',
    type: 'system',
    title: '系统维护通知',
    content: '系统将于2024年6月20日22:00-次日02:00进行维护升级，请提前保存您的工作。',
    isRead: true,
    readAt: '2024-06-14T10:00:00Z',
    createdAt: '2024-06-14T09:00:00Z',
  },
  {
    id: 'notif-005',
    userId: 'user-002',
    type: 'report',
    title: '报告生成完成',
    content: '您请求的"2024年第二季度地下水污染趋势分析报告"已生成完成，可以下载。',
    relatedType: 'report',
    relatedId: 'report-001',
    isRead: false,
    createdAt: '2024-06-13T14:20:00Z',
  },
];

export const mockRoleLabels: Record<UserRole, string> = {
  engineer: '工程师',
  expert: '技术专家',
  supervisor: '监理',
  execution: '现场执行',
  scientist: '首席科学家',
  admin: '系统管理员',
};

export function mockLogin(username: string, password: string): LoginResponse | null {
  const response = mockLoginResponses[username];
  if (response && password === '123456') {
    return response;
  }
  return null;
}

export function mockGetUserById(userId: string): User | undefined {
  return mockUsers.find(u => u.id === userId);
}

export function mockGetUserByUsername(username: string): User | undefined {
  return mockUsers.find(u => u.username === username);
}

export function mockGetUsers(role?: UserRole, isActive?: boolean): User[] {
  return mockUsers.filter(u => {
    if (role && u.role !== role) return false;
    if (isActive !== undefined && u.isActive !== isActive) return false;
    return true;
  });
}

export function mockGetNotifications(userId: string, isRead?: boolean): Notification[] {
  return mockNotifications.filter(n => {
    if (n.userId !== userId) return false;
    if (isRead !== undefined && n.isRead !== isRead) return false;
    return true;
  });
}
