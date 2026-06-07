import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  Database,
  PlayCircle,
  Eye,
  AlertTriangle,
  FileText,
  Settings,
  Users,
  ChevronRight,
  ChevronLeft,
  Droplets,
  Map,
  Layers,
  Activity,
  Shield,
  BarChart3,
  Wrench,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/authStore';
import type { UserRole } from '@/types/user.types';

interface MenuItem {
  path: string;
  label: string;
  icon: React.ReactNode;
  permissions?: string[];
  roles?: UserRole[];
  children?: MenuItem[];
}

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

const menuItems: MenuItem[] = [
  {
    path: '/dashboard',
    label: '控制台',
    icon: <LayoutDashboard size={20} />,
    permissions: ['data:view'],
  },
  {
    path: '/sites',
    label: '站点管理',
    icon: <Map size={20} />,
    permissions: ['data:view'],
  },
  {
    path: '/data',
    label: '数据管理',
    icon: <Database size={20} />,
    permissions: ['data:view', 'data:upload'],
    children: [
      { path: '/data/upload', label: '数据上传', icon: <Database size={18} />, permissions: ['data:upload'] },
      { path: '/data/quality', label: '质量控制', icon: <Shield size={18} />, permissions: ['quality:view'] },
    ],
  },
  {
    path: '/simulation',
    label: '数值模拟',
    icon: <PlayCircle size={20} />,
    permissions: ['simulation:view', 'simulation:create'],
    children: [
      { path: '/simulation/create', label: '创建模拟', icon: <PlayCircle size={18} />, permissions: ['simulation:create'] },
      { path: '/simulation/list', label: '模拟列表', icon: <Eye size={18} />, permissions: ['simulation:view'] },
      { path: '/simulation/visualize', label: '可视化', icon: <Layers size={18} />, permissions: ['simulation:visualize'] },
    ],
  },
  {
    path: '/warning',
    label: '预警中心',
    icon: <AlertTriangle size={20} />,
    permissions: ['warning:view', 'warning:review'],
  },
  {
    path: '/optimization',
    label: '优化方案',
    icon: <Wrench size={20} />,
    permissions: ['optimization:view', 'optimization:run'],
  },
  {
    path: '/recommendation',
    label: '推荐方案',
    icon: <Activity size={20} />,
    permissions: ['recommendation:view', 'recommendation:run'],
  },
  {
    path: '/risk',
    label: '风险评估',
    icon: <BarChart3 size={20} />,
    permissions: ['risk:view', 'risk:assess'],
  },
  {
    path: '/approval',
    label: '审批管理',
    icon: <FileText size={20} />,
    permissions: ['approval:view', 'approval:approve'],
  },
  {
    path: '/report',
    label: '报告中心',
    icon: <FileText size={20} />,
    permissions: ['report:generate', 'report:view'],
  },
  {
    path: '/wells',
    label: '井群管理',
    icon: <Droplets size={20} />,
    permissions: ['data:view'],
  },
  {
    path: '/users',
    label: '用户管理',
    icon: <Users size={20} />,
    permissions: ['user:manage'],
    roles: ['admin'],
  },
  {
    path: '/settings',
    label: '系统设置',
    icon: <Settings size={20} />,
    permissions: ['system:settings'],
    roles: ['admin'],
  },
];

const roleLabels: Record<UserRole, string> = {
  engineer: '工程师',
  expert: '专家',
  supervisor: '主管',
  execution: '执行人员',
  scientist: '研究员',
  admin: '管理员',
};

export default function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const location = useLocation();
  const { user, hasPermission, hasRole } = useAuthStore();
  const [expandedMenus, setExpandedMenus] = useState<string[]>([]);

  const toggleSubmenu = (path: string) => {
    if (collapsed) return;
    setExpandedMenus(prev =>
      prev.includes(path) ? prev.filter(p => p !== path) : [...prev, path]
    );
  };

  const hasAccess = (item: MenuItem): boolean => {
    if (!user) return false;
    if (item.roles && !hasRole(item.roles)) return false;
    if (item.permissions && !hasAnyPermission(item.permissions)) return false;
    return true;
  };

  const hasAnyPermission = (permissions: string[]): boolean => {
    return permissions.some(p => hasPermission(p));
  };

  const isActive = (path: string): boolean => {
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  const filteredMenuItems = menuItems.filter(hasAccess);

  return (
    <div className="h-full bg-dark-900 border-r border-dark-700 flex flex-col">
      <div className="flex items-center justify-between h-16 px-4 border-b border-dark-700">
        <AnimatePresence mode="wait">
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
              className="flex items-center gap-2"
            >
              <div className="w-8 h-8 rounded-lg bg-gradient-primary flex items-center justify-center">
                <Droplets size={18} className="text-white" />
              </div>
              <span className="font-bold text-lg bg-gradient-to-r from-primary-400 to-secondary-400 bg-clip-text text-transparent">
                地下水污染模拟
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onToggle}
          className={cn(
            'p-2 rounded-lg hover:bg-dark-700 transition-colors',
            collapsed && 'mx-auto'
          )}
        >
          {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </motion.button>
      </div>

      {user && !collapsed && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="px-4 py-3 border-b border-dark-700"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-primary flex items-center justify-center font-bold">
              {user.fullName.charAt(0)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium truncate">{user.fullName}</p>
              <p className="text-sm text-dark-400 truncate">
                {roleLabels[user.role] || user.role}
              </p>
            </div>
          </div>
        </motion.div>
      )}

      <nav className="flex-1 overflow-y-auto py-4 px-2">
        <ul className="space-y-1">
          {filteredMenuItems.map((item, index) => (
            <li key={`${item.path}-${index}`}>
              {item.children ? (
                <div>
                  <button
                    onClick={() => toggleSubmenu(item.path)}
                    className={cn(
                      'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200',
                      isActive(item.path)
                        ? 'bg-primary-600/20 text-primary-400'
                        : 'hover:bg-dark-700 text-dark-300 hover:text-white'
                    )}
                  >
                    <span className="flex-shrink-0">{item.icon}</span>
                    {!collapsed && (
                      <>
                        <span className="flex-1 text-left text-sm">{item.label}</span>
                        <motion.span
                          animate={{ rotate: expandedMenus.includes(item.path) ? 180 : 0 }}
                          transition={{ duration: 0.2 }}
                        >
                          <ChevronRight size={16} />
                        </motion.span>
                      </>
                    )}
                  </button>

                  {!collapsed && item.children && (
                    <AnimatePresence>
                      {expandedMenus.includes(item.path) && (
                        <motion.ul
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.2 }}
                          className="ml-4 mt-1 space-y-1 overflow-hidden"
                        >
                          {item.children.filter(hasAccess).map((child, childIndex) => (
                            <li key={`${child.path}-${childIndex}`}>
                              <NavLink
                                to={child.path}
                                className={({ isActive }) =>
                                  cn(
                                    'flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all duration-200',
                                    isActive
                                      ? 'bg-primary-600/20 text-primary-400'
                                      : 'hover:bg-dark-700 text-dark-400 hover:text-white'
                                  )
                                }
                              >
                                <span className="flex-shrink-0">{child.icon}</span>
                                <span>{child.label}</span>
                              </NavLink>
                            </li>
                          ))}
                        </motion.ul>
                      )}
                    </AnimatePresence>
                  )}
                </div>
              ) : (
                <NavLink
                  to={item.path}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group',
                      isActive
                        ? 'bg-primary-600/20 text-primary-400 shadow-glow-primary'
                        : 'hover:bg-dark-700 text-dark-300 hover:text-white'
                    )
                  }
                >
                  <span className="flex-shrink-0">{item.icon}</span>
                  {!collapsed && <span className="text-sm">{item.label}</span>}
                  {!collapsed && isActive && (
                    <motion.div
                      layoutId="activeIndicator"
                      className="ml-auto w-1.5 h-1.5 rounded-full bg-primary-400"
                    />
                  )}
                </NavLink>
              )}
            </li>
          ))}
        </ul>
      </nav>

      {!collapsed && (
        <div className="px-4 py-3 border-t border-dark-700">
          <div className="text-xs text-dark-500 text-center">
            版本 v1.0.0
          </div>
        </div>
      )}
    </div>
  );
}
