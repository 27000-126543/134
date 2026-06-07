import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Menu,
  Search,
  Bell,
  ChevronDown,
  LogOut,
  User,
  Settings,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/authStore';
import type { Notification } from '@/types/user.types';

interface HeaderProps {
  onToggleSidebar: () => void;
  sidebarCollapsed: boolean;
}

const mockNotifications: Notification[] = [
  {
    id: '1',
    userId: '1',
    type: 'warning',
    title: '新的预警信息',
    content: '监测站点 A01 检测到浓度超标',
    isRead: false,
    createdAt: '2024-01-15 10:30:00',
  },
  {
    id: '2',
    userId: '1',
    type: 'approval',
    title: '审批请求',
    content: '模拟方案 #2024015 等待您的审批',
    isRead: false,
    createdAt: '2024-01-15 09:15:00',
  },
  {
    id: '3',
    userId: '1',
    type: 'simulation',
    title: '模拟完成',
    content: '地下水运移模拟已完成',
    isRead: true,
    createdAt: '2024-01-14 16:45:00',
  },
  {
    id: '4',
    userId: '1',
    type: 'system',
    title: '系统更新',
    content: '系统将于今晚 22:00 进行维护',
    isRead: true,
    createdAt: '2024-01-14 14:00:00',
  },
];

export default function Header({ onToggleSidebar, sidebarCollapsed }: HeaderProps) {
  const { user, logout } = useAuthStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>(mockNotifications);

  const searchRef = useRef<HTMLDivElement>(null);
  const notificationRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setShowUserMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const markAsRead = (id: string) => {
    setNotifications(prev =>
      prev.map(n => (n.id === id ? { ...n, isRead: true } : n))
    );
  };

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
  };

  const getNotificationIcon = (type: Notification['type']) => {
    switch (type) {
      case 'warning':
        return <span className="w-2 h-2 rounded-full bg-warning-danger" />;
      case 'approval':
        return <span className="w-2 h-2 rounded-full bg-warning-warning" />;
      case 'simulation':
        return <span className="w-2 h-2 rounded-full bg-secondary-500" />;
      default:
        return <span className="w-2 h-2 rounded-full bg-primary-400" />;
    }
  };

  const handleLogout = () => {
    logout();
    setShowUserMenu(false);
  };

  return (
    <header className="h-16 bg-dark-900/80 backdrop-blur-md border-b border-dark-700 flex items-center px-4 sticky top-0 z-20">
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={onToggleSidebar}
        className="p-2 rounded-lg hover:bg-dark-700 transition-colors mr-4"
      >
        <Menu size={20} />
      </motion.button>

      <div className="flex-1 flex items-center gap-4">
        <AnimatePresence mode="wait">
          {showSearch ? (
            <motion.div
              ref={searchRef}
              initial={{ width: 40, opacity: 0 }}
              animate={{ width: 320, opacity: 1 }}
              exit={{ width: 40, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="relative"
            >
              <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="搜索站点、数据、模拟..."
                className="w-full h-10 pl-10 pr-10 bg-dark-800 border border-dark-600 rounded-lg focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all text-sm"
                autoFocus
              />
              <button
                onClick={() => {
                  setShowSearch(false);
                  setSearchQuery('');
                }}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1 hover:bg-dark-600 rounded transition-colors"
              >
                <X size={16} />
              </button>
            </motion.div>
          ) : (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowSearch(true)}
              className="p-2 rounded-lg hover:bg-dark-700 transition-colors"
            >
              <Search size={20} />
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      <div className="flex items-center gap-2">
        <div className="relative" ref={notificationRef}>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2 rounded-lg hover:bg-dark-700 transition-colors"
          >
            <Bell size={20} />
            {unreadCount > 0 && (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-warning-danger rounded-full text-xs flex items-center justify-center font-medium"
              >
                {unreadCount}
              </motion.span>
            )}
          </motion.button>

          <AnimatePresence>
            {showNotifications && (
              <motion.div
                initial={{ opacity: 0, y: -10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.95 }}
                transition={{ duration: 0.2 }}
                className="absolute right-0 top-full mt-2 w-80 bg-dark-800 border border-dark-600 rounded-xl shadow-card-dark overflow-hidden z-50"
              >
                <div className="flex items-center justify-between px-4 py-3 border-b border-dark-700">
                  <h3 className="font-semibold">通知中心</h3>
                  {unreadCount > 0 && (
                    <button
                      onClick={markAllAsRead}
                      className="text-xs text-primary-400 hover:text-primary-300 transition-colors"
                    >
                      全部已读
                    </button>
                  )}
                </div>

                <div className="max-h-80 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="px-4 py-8 text-center text-dark-400">
                      暂无通知
                    </div>
                  ) : (
                    <div className="divide-y divide-dark-700">
                      {notifications.map((notification) => (
                        <motion.div
                          key={notification.id}
                          whileHover={{ backgroundColor: 'rgba(62, 146, 204, 0.1)' }}
                          onClick={() => markAsRead(notification.id)}
                          className={cn(
                            'px-4 py-3 cursor-pointer transition-colors',
                            !notification.isRead && 'bg-primary-900/20'
                          )}
                        >
                          <div className="flex items-start gap-3">
                            {getNotificationIcon(notification.type)}
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <p className={cn(
                                  'text-sm font-medium',
                                  !notification.isRead ? 'text-white' : 'text-dark-300'
                                )}>
                                  {notification.title}
                                </p>
                                {!notification.isRead && (
                                  <span className="w-2 h-2 rounded-full bg-primary-400 flex-shrink-0" />
                                )}
                              </div>
                              <p className="text-xs text-dark-400 mt-0.5 line-clamp-1">
                                {notification.content}
                              </p>
                              <p className="text-xs text-dark-500 mt-1">
                                {notification.createdAt}
                              </p>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="px-4 py-3 border-t border-dark-700">
                  <button className="w-full text-sm text-primary-400 hover:text-primary-300 transition-colors">
                    查看全部通知
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="relative" ref={userMenuRef}>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-dark-700 transition-colors"
          >
            <div className="w-8 h-8 rounded-full bg-gradient-primary flex items-center justify-center font-bold text-sm">
              {user?.fullName.charAt(0)}
            </div>
            {!sidebarCollapsed && (
              <>
                <span className="text-sm font-medium">{user?.fullName}</span>
                <ChevronDown size={16} className={cn(
                  'transition-transform duration-200',
                  showUserMenu && 'rotate-180'
                )} />
              </>
            )}
          </motion.button>

          <AnimatePresence>
            {showUserMenu && (
              <motion.div
                initial={{ opacity: 0, y: -10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.95 }}
                transition={{ duration: 0.2 }}
                className="absolute right-0 top-full mt-2 w-56 bg-dark-800 border border-dark-600 rounded-xl shadow-card-dark overflow-hidden z-50"
              >
                <div className="px-4 py-3 border-b border-dark-700">
                  <p className="font-medium">{user?.fullName}</p>
                  <p className="text-sm text-dark-400">{user?.email}</p>
                </div>

                <div className="py-1">
                  <button className="w-full flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-dark-700 transition-colors">
                    <User size={18} />
                    <span>个人中心</span>
                  </button>
                  <button className="w-full flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-dark-700 transition-colors">
                    <Settings size={18} />
                    <span>账户设置</span>
                  </button>
                </div>

                <div className="border-t border-dark-700 py-1">
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-warning-danger hover:bg-dark-700 transition-colors"
                  >
                    <LogOut size={18} />
                    <span>退出登录</span>
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}
