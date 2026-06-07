import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Notification, NotificationFilter } from '../types';

type ThemeMode = 'light' | 'dark' | 'system';
type SidebarPosition = 'left' | 'right';

interface LoadingState {
  global: boolean;
  [key: string]: boolean;
}

interface Toast {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
  duration?: number;
}

interface UIStore {
  sidebar: {
    isOpen: boolean;
    position: SidebarPosition;
    collapsed: boolean;
    width: number;
  };
  theme: {
    mode: ThemeMode;
    primaryColor: string;
    compact: boolean;
  };
  loading: LoadingState;
  toasts: Toast[];
  notifications: Notification[];
  unreadCount: number;
  notificationFilter: NotificationFilter;
  isNotificationPanelOpen: boolean;
  currentPageTitle: string;
  breadcrumbs: Array<{ label: string; path?: string }>;
  modalStack: Array<{ id: string; name: string; props?: Record<string, unknown> }>;

  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  toggleSidebarCollapsed: () => void;
  setSidebarPosition: (position: SidebarPosition) => void;
  setSidebarWidth: (width: number) => void;

  setThemeMode: (mode: ThemeMode) => void;
  toggleThemeMode: () => void;
  setPrimaryColor: (color: string) => void;
  setCompactMode: (compact: boolean) => void;

  setLoading: (key: string, value: boolean) => void;
  setGlobalLoading: (value: boolean) => void;

  showToast: (toast: Omit<Toast, 'id'>) => void;
  removeToast: (id: string) => void;
  clearToasts: () => void;

  fetchNotifications: () => Promise<void>;
  markNotificationAsRead: (id: string) => Promise<void>;
  markAllNotificationsAsRead: () => Promise<void>;
  addNotification: (notification: Notification) => void;
  removeNotification: (id: string) => void;
  setNotificationFilter: (filter: Partial<NotificationFilter>) => void;
  setNotificationPanelOpen: (open: boolean) => void;
  toggleNotificationPanel: () => void;

  setCurrentPageTitle: (title: string) => void;
  setBreadcrumbs: (breadcrumbs: Array<{ label: string; path?: string }>) => void;

  openModal: (name: string, props?: Record<string, unknown>) => string;
  closeModal: (id: string) => void;
  closeAllModals: () => void;
  getTopModal: () => { id: string; name: string; props?: Record<string, unknown> } | null;

  resetUI: () => void;
}

const initialState = {
  sidebar: {
    isOpen: true,
    position: 'left' as SidebarPosition,
    collapsed: false,
    width: 240,
  },
  theme: {
    mode: 'light' as ThemeMode,
    primaryColor: '#1677ff',
    compact: false,
  },
  loading: {
    global: false,
  },
  toasts: [],
  notifications: [],
  unreadCount: 0,
  notificationFilter: {},
  isNotificationPanelOpen: false,
  currentPageTitle: '',
  breadcrumbs: [],
  modalStack: [],
};

export const useUIStore = create<UIStore>()(
  persist(
    (set, get) => ({
      ...initialState,

      toggleSidebar: () => {
        set((state) => ({
          sidebar: { ...state.sidebar, isOpen: !state.sidebar.isOpen },
        }));
      },

      setSidebarOpen: (open: boolean) => {
        set((state) => ({
          sidebar: { ...state.sidebar, isOpen: open },
        }));
      },

      setSidebarCollapsed: (collapsed: boolean) => {
        set((state) => ({
          sidebar: { ...state.sidebar, collapsed },
        }));
      },

      toggleSidebarCollapsed: () => {
        set((state) => ({
          sidebar: { ...state.sidebar, collapsed: !state.sidebar.collapsed },
        }));
      },

      setSidebarPosition: (position: SidebarPosition) => {
        set((state) => ({
          sidebar: { ...state.sidebar, position },
        }));
      },

      setSidebarWidth: (width: number) => {
        set((state) => ({
          sidebar: { ...state.sidebar, width },
        }));
      },

      setThemeMode: (mode: ThemeMode) => {
        set((state) => ({
          theme: { ...state.theme, mode },
        }));
        if (mode === 'dark') {
          document.documentElement.classList.add('dark');
        } else if (mode === 'light') {
          document.documentElement.classList.remove('dark');
        } else {
          const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
          if (prefersDark) {
            document.documentElement.classList.add('dark');
          } else {
            document.documentElement.classList.remove('dark');
          }
        }
      },

      toggleThemeMode: () => {
        const currentMode = get().theme.mode;
        const modes: ThemeMode[] = ['light', 'dark', 'system'];
        const currentIndex = modes.indexOf(currentMode);
        const nextMode = modes[(currentIndex + 1) % modes.length];
        get().setThemeMode(nextMode);
      },

      setPrimaryColor: (color: string) => {
        set((state) => ({
          theme: { ...state.theme, primaryColor: color },
        }));
        document.documentElement.style.setProperty('--primary-color', color);
      },

      setCompactMode: (compact: boolean) => {
        set((state) => ({
          theme: { ...state.theme, compact },
        }));
      },

      setLoading: (key: string, value: boolean) => {
        set((state) => ({
          loading: { ...state.loading, [key]: value },
        }));
      },

      setGlobalLoading: (value: boolean) => {
        set((state) => ({
          loading: { ...state.loading, global: value },
        }));
      },

      showToast: (toast: Omit<Toast, 'id'>) => {
        const id = `toast-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        const newToast: Toast = { id, ...toast };
        set((state) => ({
          toasts: [...state.toasts, newToast],
        }));
        const duration = toast.duration ?? 3000;
        if (duration > 0) {
          setTimeout(() => {
            get().removeToast(id);
          }, duration);
        }
      },

      removeToast: (id: string) => {
        set((state) => ({
          toasts: state.toasts.filter((t) => t.id !== id),
        }));
      },

      clearToasts: () => {
        set({ toasts: [] });
      },

      fetchNotifications: async () => {
        try {
          const queryParams = new URLSearchParams(get().notificationFilter as Record<string, string>);
          const response = await fetch(`/api/notifications?${queryParams}`);
          const data = await response.json();
          if (!response.ok) throw new Error(data.message || '获取通知失败');
          
          const notifications: Notification[] = data.data;
          const unreadCount = notifications.filter((n) => !n.isRead).length;
          set({ notifications, unreadCount });
        } catch (error) {
          console.error('获取通知失败:', error);
        }
      },

      markNotificationAsRead: async (id: string) => {
        try {
          const response = await fetch(`/api/notifications/${id}/read`, {
            method: 'PUT',
          });
          const data = await response.json();
          if (!response.ok) throw new Error(data.message || '标记已读失败');
          
          set((state) => ({
            notifications: state.notifications.map((n) =>
              n.id === id
                ? { ...n, isRead: true, readAt: new Date().toISOString() }
                : n
            ),
            unreadCount: Math.max(0, state.unreadCount - 1),
          }));
        } catch (error) {
          console.error('标记已读失败:', error);
        }
      },

      markAllNotificationsAsRead: async () => {
        try {
          const response = await fetch('/api/notifications/read-all', {
            method: 'PUT',
          });
          const data = await response.json();
          if (!response.ok) throw new Error(data.message || '全部标记已读失败');
          
          set((state) => ({
            notifications: state.notifications.map((n) =>
              n.isRead ? n : { ...n, isRead: true, readAt: new Date().toISOString() }
            ),
            unreadCount: 0,
          }));
        } catch (error) {
          console.error('全部标记已读失败:', error);
        }
      },

      addNotification: (notification: Notification) => {
        set((state) => ({
          notifications: [notification, ...state.notifications],
          unreadCount: notification.isRead
            ? state.unreadCount
            : state.unreadCount + 1,
        }));
      },

      removeNotification: (id: string) => {
        set((state) => {
          const notification = state.notifications.find((n) => n.id === id);
          return {
            notifications: state.notifications.filter((n) => n.id !== id),
            unreadCount:
              notification && !notification.isRead
                ? Math.max(0, state.unreadCount - 1)
                : state.unreadCount,
          };
        });
      },

      setNotificationFilter: (filter: Partial<NotificationFilter>) => {
        set((state) => ({
          notificationFilter: { ...state.notificationFilter, ...filter },
        }));
      },

      setNotificationPanelOpen: (open: boolean) => {
        set({ isNotificationPanelOpen: open });
      },

      toggleNotificationPanel: () => {
        set((state) => ({
          isNotificationPanelOpen: !state.isNotificationPanelOpen,
        }));
      },

      setCurrentPageTitle: (title: string) => {
        set({ currentPageTitle: title });
        document.title = title ? `${title} - 地下水污染模拟决策平台` : '地下水污染模拟决策平台';
      },

      setBreadcrumbs: (breadcrumbs: Array<{ label: string; path?: string }>) => {
        set({ breadcrumbs });
      },

      openModal: (name: string, props?: Record<string, unknown>) => {
        const id = `modal-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        set((state) => ({
          modalStack: [...state.modalStack, { id, name, props }],
        }));
        return id;
      },

      closeModal: (id: string) => {
        set((state) => ({
          modalStack: state.modalStack.filter((m) => m.id !== id),
        }));
      },

      closeAllModals: () => {
        set({ modalStack: [] });
      },

      getTopModal: () => {
        const stack = get().modalStack;
        return stack.length > 0 ? stack[stack.length - 1] : null;
      },

      resetUI: () => {
        set(initialState);
      },
    }),
    {
      name: 'ui-storage',
      partialize: (state) => ({
        sidebar: state.sidebar,
        theme: state.theme,
        notificationFilter: state.notificationFilter,
      }),
    }
  )
);
