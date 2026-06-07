import React, { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Spin, Result, Button } from 'antd';
import { useAuthStore } from '../store/authStore';
import type { UserRole } from '../types';
import { ROLE_PERMISSIONS } from '../types/user.types';

export interface RouteGuardProps {
  children: React.ReactNode;
  requiredRoles?: UserRole[];
  requiredPermissions?: string[];
  requireAnyPermission?: boolean;
}

export const AuthGuard: React.FC<RouteGuardProps> = ({
  children,
  requiredRoles,
  requiredPermissions,
  requireAnyPermission = true,
}) => {
  const location = useLocation();
  const { isAuthenticated, user, isLoading } = useAuthStore();
  const [isChecking, setIsChecking] = useState(true);
  const [hasAccess, setHasAccess] = useState(false);
  const [denyReason, setDenyReason] = useState<'unauthenticated' | 'unauthorized' | null>(null);

  useEffect(() => {
    if (isLoading) {
      return;
    }

    if (!isAuthenticated || !user) {
      setHasAccess(false);
      setDenyReason('unauthenticated');
      setIsChecking(false);
      return;
    }

    if (requiredRoles && requiredRoles.length > 0) {
      if (!requiredRoles.includes(user.role)) {
        setHasAccess(false);
        setDenyReason('unauthorized');
        setIsChecking(false);
        return;
      }
    }

    if (requiredPermissions && requiredPermissions.length > 0) {
      const userPermissions = ROLE_PERMISSIONS[user.role] || [];
      const hasPermission = requireAnyPermission
        ? requiredPermissions.some(p => userPermissions.includes(p))
        : requiredPermissions.every(p => userPermissions.includes(p));

      if (!hasPermission) {
        setHasAccess(false);
        setDenyReason('unauthorized');
        setIsChecking(false);
        return;
      }
    }

    setHasAccess(true);
    setDenyReason(null);
    setIsChecking(false);
  }, [isAuthenticated, user, isLoading, requiredRoles, requiredPermissions, requireAnyPermission]);

  if (isChecking || isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-4">
        <Spin size="large" />
        <p className="text-dark-400 text-sm">正在验证权限...</p>
      </div>
    );
  }

  if (!hasAccess) {
    if (denyReason === 'unauthenticated') {
      return (
        <Navigate
          to="/login"
          replace
          state={{ from: location.pathname + location.search }}
        />
      );
    }

    return (
      <div className="flex items-center justify-center min-h-screen">
        <Result
          status="403"
          title="403"
          subTitle="抱歉，您没有权限访问该页面"
          extra={
            <Button type="primary" href="/dashboard">
              返回首页
            </Button>
          }
        />
      </div>
    );
  }

  return <>{children}</>;
};

export const withAuthGuard = <P extends object>(
  Component: React.ComponentType<P>,
  guardProps: Omit<RouteGuardProps, 'children'>
) => {
  const WrappedComponent: React.FC<P> = (props) => (
    <AuthGuard {...guardProps}>
      <Component {...props} />
    </AuthGuard>
  );
  WrappedComponent.displayName = `withAuthGuard(${Component.displayName || Component.name || 'Component'})`;
  return WrappedComponent;
};

export const useRouteGuard = () => {
  const { user, isAuthenticated } = useAuthStore();

  const hasRole = (role: UserRole | UserRole[]): boolean => {
    if (!isAuthenticated || !user) return false;
    if (Array.isArray(role)) {
      return role.includes(user.role);
    }
    return user.role === role;
  };

  const hasPermission = (permission: string): boolean => {
    if (!isAuthenticated || !user) return false;
    const permissions = ROLE_PERMISSIONS[user.role] || [];
    return permissions.includes(permission);
  };

  const hasAnyPermission = (permissions: string[]): boolean => {
    if (!isAuthenticated || !user) return false;
    return permissions.some(p => hasPermission(p));
  };

  const hasAllPermissions = (permissions: string[]): boolean => {
    if (!isAuthenticated || !user) return false;
    return permissions.every(p => hasPermission(p));
  };

  const canAccessRoute = (
    routeConfig: {
      requiredRoles?: UserRole[];
      requiredPermissions?: string[];
      requireAnyPermission?: boolean;
    }
  ): boolean => {
    if (!isAuthenticated || !user) return false;

    if (routeConfig.requiredRoles && routeConfig.requiredRoles.length > 0) {
      if (!routeConfig.requiredRoles.includes(user.role)) {
        return false;
      }
    }

    if (routeConfig.requiredPermissions && routeConfig.requiredPermissions.length > 0) {
      const checkFn = routeConfig.requireAnyPermission !== false ? hasAnyPermission : hasAllPermissions;
      if (!checkFn(routeConfig.requiredPermissions)) {
        return false;
      }
    }

    return true;
  };

  return {
    hasRole,
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    canAccessRoute,
  };
};

export default AuthGuard;
