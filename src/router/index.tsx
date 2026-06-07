import React, { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Spin } from 'antd';
import { AuthGuard } from './guard';
import type { UserRole } from '../types';

const LoadingFallback: React.FC = () => (
  <div className="flex flex-col items-center justify-center min-h-screen gap-4">
    <Spin size="large" />
    <p className="text-dark-400 text-sm">页面加载中...</p>
  </div>
);

const LoginPage = lazy(() => import('../pages/auth/LoginPage'));
const DashboardPage = lazy(() => import('../pages/dashboard/DashboardPage'));
const DataUploadPage = lazy(() => import('../pages/data/DataUploadPage'));
const DataListPage = lazy(() => import('../pages/data/DataListPage'));
const SimulationListPage = lazy(() => import('../pages/simulation/SimulationListPage'));
const SimulationCreatePage = lazy(() => import('../pages/simulation/SimulationCreatePage'));
const SimulationConfigPage = lazy(() => import('../pages/simulation/SimulationConfigPage'));
const SimulationVisualizationPage = lazy(() => import('../pages/simulation/SimulationVisualizationPage'));
const WarningCenterPage = lazy(() => import('../pages/warning/WarningCenterPage'));
const OptimizationSchemePage = lazy(() => import('../pages/optimization/OptimizationSchemePage'));
const RiskAssessmentPage = lazy(() => import('../pages/risk/RiskAssessmentPage'));
const ApprovalCenterPage = lazy(() => import('../pages/approval/ApprovalCenterPage'));
const ReportGeneratePage = lazy(() => import('../pages/report/ReportGeneratePage'));
const RecommendationMonitoringPage = lazy(() => import('../pages/recommendation/RecommendationMonitoringPage'));
const QualityControlPage = lazy(() => import('../pages/quality/QualityControlPage'));
const PerformanceDashboardPage = lazy(() => import('../pages/performance/PerformanceDashboardPage'));
const SystemSettingsPage = lazy(() => import('../pages/settings/SystemSettingsPage'));
const ProfilePage = lazy(() => import('../pages/profile/ProfilePage'));
const NotFoundPage = lazy(() => import('../pages/NotFoundPage'));

export interface RouteConfig {
  path: string;
  element?: React.ReactNode;
  label?: string;
  icon?: string;
  requiredRoles?: UserRole[];
  requiredPermissions?: string[];
  requireAnyPermission?: boolean;
  isPublic?: boolean;
  showInMenu?: boolean;
  children?: RouteConfig[];
}

const engineerAndAbove: UserRole[] = ['engineer', 'expert', 'scientist', 'admin'];
const expertAndAbove: UserRole[] = ['expert', 'scientist', 'admin'];
const supervisorAndAbove: UserRole[] = ['supervisor', 'admin'];
const scientistAndAbove: UserRole[] = ['scientist', 'admin'];
const adminOnly: UserRole[] = ['admin'];
const allAuthenticated: UserRole[] = ['engineer', 'expert', 'supervisor', 'execution', 'scientist', 'admin'];

export const routeConfig: RouteConfig[] = [
  {
    path: '/login',
    element: <LoginPage />,
    label: '登录',
    isPublic: true,
    showInMenu: false,
  },
  {
    path: '/dashboard',
    element: (
      <AuthGuard requiredRoles={allAuthenticated}>
        <DashboardPage />
      </AuthGuard>
    ),
    label: '仪表盘',
    icon: 'DashboardOutlined',
    requiredRoles: allAuthenticated,
    showInMenu: true,
  },
  {
    path: '/data',
    label: '数据管理',
    icon: 'DatabaseOutlined',
    showInMenu: true,
    children: [
      {
        path: '/data/upload',
        element: (
          <AuthGuard requiredRoles={engineerAndAbove}>
            <DataUploadPage />
          </AuthGuard>
        ),
        label: '数据上传',
        icon: 'UploadOutlined',
        requiredRoles: engineerAndAbove,
        showInMenu: true,
      },
      {
        path: '/data/list',
        element: (
          <AuthGuard requiredRoles={allAuthenticated}>
            <DataListPage />
          </AuthGuard>
        ),
        label: '数据列表',
        icon: 'UnorderedListOutlined',
        requiredRoles: allAuthenticated,
        showInMenu: true,
      },
    ],
  },
  {
    path: '/simulation',
    label: '模拟任务',
    icon: 'ExperimentOutlined',
    showInMenu: true,
    children: [
      {
        path: '/simulation/list',
        element: (
          <AuthGuard requiredRoles={allAuthenticated}>
            <SimulationListPage />
          </AuthGuard>
        ),
        label: '任务列表',
        icon: 'UnorderedListOutlined',
        requiredRoles: allAuthenticated,
        showInMenu: true,
      },
      {
        path: '/simulation/create',
        element: (
          <AuthGuard requiredRoles={engineerAndAbove}>
            <SimulationCreatePage />
          </AuthGuard>
        ),
        label: '创建任务',
        icon: 'PlusOutlined',
        requiredRoles: engineerAndAbove,
        showInMenu: true,
      },
      {
        path: '/simulation/:id/config',
        element: (
          <AuthGuard requiredRoles={engineerAndAbove}>
            <SimulationConfigPage />
          </AuthGuard>
        ),
        label: '模拟配置',
        requiredRoles: engineerAndAbove,
        showInMenu: false,
      },
      {
        path: '/simulation/:id/visualization',
        element: (
          <AuthGuard requiredRoles={allAuthenticated}>
            <SimulationVisualizationPage />
          </AuthGuard>
        ),
        label: '三维可视化',
        icon: 'BarChartOutlined',
        requiredRoles: allAuthenticated,
        showInMenu: false,
      },
    ],
  },
  {
    path: '/warning/center',
    element: (
      <AuthGuard requiredRoles={expertAndAbove}>
        <WarningCenterPage />
      </AuthGuard>
    ),
    label: '预警中心',
    icon: 'WarningOutlined',
    requiredRoles: expertAndAbove,
    showInMenu: true,
  },
  {
    path: '/optimization/scheme',
    element: (
      <AuthGuard requiredRoles={expertAndAbove}>
        <OptimizationSchemePage />
      </AuthGuard>
    ),
    label: '方案优化',
    icon: 'RocketOutlined',
    requiredRoles: expertAndAbove,
    showInMenu: true,
  },
  {
    path: '/risk/assessment',
    element: (
      <AuthGuard requiredRoles={allAuthenticated}>
        <RiskAssessmentPage />
      </AuthGuard>
    ),
    label: '风险评估',
    icon: 'AlertOutlined',
    requiredRoles: allAuthenticated,
    showInMenu: true,
  },
  {
    path: '/approval/center',
    element: (
      <AuthGuard requiredRoles={supervisorAndAbove}>
        <ApprovalCenterPage />
      </AuthGuard>
    ),
    label: '审批中心',
    icon: 'CheckCircleOutlined',
    requiredRoles: supervisorAndAbove,
    showInMenu: true,
  },
  {
    path: '/report/generate',
    element: (
      <AuthGuard requiredRoles={allAuthenticated}>
        <ReportGeneratePage />
      </AuthGuard>
    ),
    label: '报告生成',
    icon: 'FileTextOutlined',
    requiredRoles: allAuthenticated,
    showInMenu: true,
  },
  {
    path: '/recommendation/monitoring',
    element: (
      <AuthGuard requiredRoles={engineerAndAbove}>
        <RecommendationMonitoringPage />
      </AuthGuard>
    ),
    label: '监测推荐',
    icon: 'BulbOutlined',
    requiredRoles: engineerAndAbove,
    showInMenu: true,
  },
  {
    path: '/quality/control',
    element: (
      <AuthGuard requiredRoles={scientistAndAbove}>
        <QualityControlPage />
      </AuthGuard>
    ),
    label: '质量监控',
    icon: 'AuditOutlined',
    requiredRoles: scientistAndAbove,
    showInMenu: true,
  },
  {
    path: '/performance/dashboard',
    element: (
      <AuthGuard requiredRoles={adminOnly}>
        <PerformanceDashboardPage />
      </AuthGuard>
    ),
    label: '性能看板',
    icon: 'LineChartOutlined',
    requiredRoles: adminOnly,
    showInMenu: true,
  },
  {
    path: '/system/settings',
    element: (
      <AuthGuard requiredRoles={adminOnly}>
        <SystemSettingsPage />
      </AuthGuard>
    ),
    label: '系统设置',
    icon: 'SettingOutlined',
    requiredRoles: adminOnly,
    showInMenu: true,
  },
  {
    path: '/profile',
    element: (
      <AuthGuard requiredRoles={allAuthenticated}>
        <ProfilePage />
      </AuthGuard>
    ),
    label: '个人中心',
    icon: 'UserOutlined',
    requiredRoles: allAuthenticated,
    showInMenu: false,
  },
  {
    path: '/',
    element: <Navigate to="/dashboard" replace />,
    isPublic: true,
    showInMenu: false,
  },
  {
    path: '*',
    element: <NotFoundPage />,
    label: '页面未找到',
    isPublic: true,
    showInMenu: false,
  },
];

const renderRoutes = (routes: RouteConfig[]): React.ReactNode => {
  return routes.map((route, index) => {
    if (route.children) {
      return (
        <Route key={index} path={route.path}>
          {renderRoutes(route.children)}
        </Route>
      );
    }
    if (!route.element) {
      return null;
    }
    return (
      <Route
        key={index}
        path={route.path}
        element={
          <Suspense fallback={<LoadingFallback />}>
            {route.element}
          </Suspense>
        }
      />
    );
  });
};

const AppRouter: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        {renderRoutes(routeConfig)}
      </Routes>
    </BrowserRouter>
  );
};

export const getMenuRoutes = (): RouteConfig[] => {
  const flattenRoutes = (routes: RouteConfig[]): RouteConfig[] => {
    const result: RouteConfig[] = [];
    routes.forEach(route => {
      if (route.showInMenu) {
        if (route.children) {
          result.push({ ...route, children: route.children.filter(c => c.showInMenu) });
        } else if (route.element) {
          result.push(route);
        }
      }
    });
    return result;
  };
  return flattenRoutes(routeConfig);
};

export const getBreadcrumbRoutes = (): RouteConfig[] => {
  const flattenRoutes = (routes: RouteConfig[]): RouteConfig[] => {
    const result: RouteConfig[] = [];
    routes.forEach(route => {
      if (route.element && route.path !== '*') {
        result.push(route);
      }
      if (route.children) {
        result.push(...flattenRoutes(route.children));
      }
    });
    return result;
  };
  return flattenRoutes(routeConfig);
};

export default AppRouter;
