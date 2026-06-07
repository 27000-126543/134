import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Badge,
  Button,
  Space,
  Typography,
  Tag,
  List,
  Empty,
  Tabs,
  Checkbox,
  Dropdown,
  Tooltip,
  Modal,
  Input,
  Switch,
  Divider,
} from 'antd';
import {
  Bell,
  Check,
  CheckCheck,
  Trash2,
  Filter,
  Clock,
  AlertTriangle,
  Info,
  AlertCircle,
  ChevronDown,
  Settings,
  X,
  Search as SearchIcon,
  Eye,
  ArrowRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const { Text, Title } = Typography;
const { Search: SearchInput } = Input;

export type NotificationType = 'simulation' | 'warning' | 'approval' | 'system' | 'quality';
export type NotificationPriority = 'low' | 'medium' | 'high' | 'critical';

export interface Notification {
  id: string;
  type: NotificationType;
  priority: NotificationPriority;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
  readAt?: string;
  metadata?: Record<string, unknown>;
  actionUrl?: string;
  actionLabel?: string;
}

export interface NotificationCenterProps {
  notifications: Notification[];
  onMarkAsRead: (id: string) => Promise<void>;
  onMarkAllAsRead: () => Promise<void>;
  onDismiss: (id: string) => Promise<void>;
  onClearAll: () => Promise<void>;
  onAction?: (notification: Notification) => void;
  onFilterChange?: (filters: { types: NotificationType[]; priorities: NotificationPriority[]; unreadOnly: boolean }) => void;
  className?: string;
}

const typeConfig: Record<NotificationType, { label: string; icon: React.ReactNode; color: string; bgClass: string }> = {
  simulation: {
    label: '模拟任务',
    icon: <Activity size={14} />,
    color: '#3E92CC',
    bgClass: 'bg-blue-500/20',
  },
  warning: {
    label: '预警通知',
    icon: <AlertTriangle size={14} />,
    color: '#F39C12',
    bgClass: 'bg-yellow-500/20',
  },
  approval: {
    label: '审批通知',
    icon: <UserCheck size={14} />,
    color: '#9B59B6',
    bgClass: 'bg-purple-500/20',
  },
  system: {
    label: '系统通知',
    icon: <Info size={14} />,
    color: '#3498DB',
    bgClass: 'bg-cyan-500/20',
  },
  quality: {
    label: '质量控制',
    icon: <Scale size={14} />,
    color: '#27AE60',
    bgClass: 'bg-green-500/20',
  },
};

const priorityConfig: Record<NotificationPriority, { label: string; color: string; dotClass: string }> = {
  low: { label: '低', color: 'default', dotClass: 'bg-gray-400' },
  medium: { label: '中', color: 'blue', dotClass: 'bg-blue-400' },
  high: { label: '高', color: 'orange', dotClass: 'bg-orange-400' },
  critical: { label: '紧急', color: 'red', dotClass: 'bg-red-500' },
};

function Activity(props: { size: number }) {
  return <AlertCircle size={props.size} />;
}

function UserCheck(props: { size: number }) {
  return <Check size={props.size} />;
}

function Scale(props: { size: number }) {
  return <Info size={props.size} />;
}

export default function NotificationCenter({
  notifications,
  onMarkAsRead,
  onMarkAllAsRead,
  onDismiss,
  onClearAll,
  onAction,
  onFilterChange,
  className,
}: NotificationCenterProps) {
  const [searchText, setSearchText] = useState('');
  const [selectedTypes, setSelectedTypes] = useState<NotificationType[]>([]);
  const [selectedPriorities, setSelectedPriorities] = useState<NotificationPriority[]>([]);
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [selectedNotification, setSelectedNotification] = useState<Notification | null>(null);

  const unreadCount = useMemo(() => notifications.filter(n => !n.read).length, [notifications]);

  const filteredNotifications = useMemo(() => {
    return notifications.filter(notification => {
      if (unreadOnly && notification.read) return false;
      if (selectedTypes.length > 0 && !selectedTypes.includes(notification.type)) return false;
      if (selectedPriorities.length > 0 && !selectedPriorities.includes(notification.priority)) return false;
      if (searchText) {
        const search = searchText.toLowerCase();
        return (
          notification.title.toLowerCase().includes(search) ||
          notification.message.toLowerCase().includes(search)
        );
      }
      return true;
    });
  }, [notifications, searchText, selectedTypes, selectedPriorities, unreadOnly]);

  const handleTypeFilter = (type: NotificationType) => {
    const newTypes = selectedTypes.includes(type)
      ? selectedTypes.filter(t => t !== type)
      : [...selectedTypes, type];
    setSelectedTypes(newTypes);
    onFilterChange?.({ types: newTypes, priorities: selectedPriorities, unreadOnly });
  };

  const handlePriorityFilter = (priority: NotificationPriority) => {
    const newPriorities = selectedPriorities.includes(priority)
      ? selectedPriorities.filter(p => p !== priority)
      : [...selectedPriorities, priority];
    setSelectedPriorities(newPriorities);
    onFilterChange?.({ types: selectedTypes, priorities: newPriorities, unreadOnly });
  };

  const handleUnreadOnlyChange = (checked: boolean) => {
    setUnreadOnly(checked);
    onFilterChange?.({ types: selectedTypes, priorities: selectedPriorities, unreadOnly: checked });
  };

  const formatTime = (timestamp: string): string => {
    const now = new Date();
    const date = new Date(timestamp);
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return '刚刚';
    if (diffMins < 60) return `${diffMins} 分钟前`;
    if (diffHours < 24) return `${diffHours} 小时前`;
    if (diffDays < 7) return `${diffDays} 天前`;
    return date.toLocaleDateString('zh-CN');
  };

  const renderNotificationItem = (notification: Notification) => {
    const typeInfo = typeConfig[notification.type];
    const priorityInfo = priorityConfig[notification.priority];

    return (
      <motion.div
        key={notification.id}
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 20 }}
        transition={{ duration: 0.2 }}
        className={cn(
          'p-4 rounded-xl border transition-all cursor-pointer group',
          notification.read
            ? 'bg-dark-800 border-dark-700'
            : 'bg-dark-800/80 border-primary-500/30'
        )}
        onClick={() => {
          if (!notification.read) {
            onMarkAsRead(notification.id);
          }
          setSelectedNotification(notification);
        }}
      >
        <div className="flex items-start gap-3">
          <div className="relative">
            <div
              className={cn('w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0', typeInfo.bgClass)}
              style={{ color: typeInfo.color }}
            >
              {typeInfo.icon}
            </div>
            {!notification.read && (
              <motion.div
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ repeat: Infinity, duration: 2 }}
                className={cn('absolute -top-1 -right-1 w-3 h-3 rounded-full border-2 border-dark-800', priorityInfo.dotClass)}
              />
            )}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2 mb-1">
              <div className="flex items-center gap-2 min-w-0">
                <Text
                  className={cn(
                    'font-medium truncate',
                    notification.read ? 'text-dark-300' : 'text-white'
                  )}
                >
                  {notification.title}
                </Text>
                <Tag color={priorityInfo.color} className="m-0 flex-shrink-0">
                  {priorityInfo.label}
                </Tag>
              </div>
              <div className="flex items-center gap-1 flex-shrink-0">
                <Text type="secondary" className="text-xs">
                  {formatTime(notification.createdAt)}
                </Text>
              </div>
            </div>

            <Text
              className={cn(
                'text-sm line-clamp-2 block mb-2',
                notification.read ? 'text-dark-400' : 'text-dark-300'
              )}
            >
              {notification.message}
            </Text>

            <div className="flex items-center justify-between">
              <Tag
                icon={typeInfo.icon}
                color={typeInfo.color as any}
                className="m-0"
              >
                {typeInfo.label}
              </Tag>

              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                {!notification.read && (
                  <Tooltip title="标记已读">
                    <Button
                      type="text"
                      size="small"
                      icon={<Check size={14} />}
                      onClick={(e) => {
                        e.stopPropagation();
                        onMarkAsRead(notification.id);
                      }}
                      className="text-green-400 p-0 h-auto"
                    />
                  </Tooltip>
                )}
                {notification.actionLabel && onAction && (
                  <Button
                    type="text"
                    size="small"
                    onClick={(e) => {
                      e.stopPropagation();
                      onAction(notification);
                    }}
                    className="text-primary-400 p-0 h-auto"
                  >
                    <Space size={2}>
                      {notification.actionLabel}
                      <ArrowRight size={12} />
                    </Space>
                  </Button>
                )}
                <Tooltip title="删除">
                  <Button
                    type="text"
                    size="small"
                    icon={<Trash2 size={14} />}
                    onClick={(e) => {
                      e.stopPropagation();
                      onDismiss(notification.id);
                    }}
                    className="text-red-400 p-0 h-auto"
                    danger
                  />
                </Tooltip>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    );
  };

  const filterDropdown = (
    <div className="p-4 bg-dark-800 rounded-xl border border-dark-700 w-64">
      <div className="mb-4">
        <Text className="text-white text-sm font-medium block mb-2">通知类型</Text>
        <Space wrap>
          {(Object.keys(typeConfig) as NotificationType[]).map(type => (
            <Tag.CheckableTag
              key={type}
              checked={selectedTypes.includes(type)}
              onChange={() => handleTypeFilter(type)}
            >
              {typeConfig[type].label}
            </Tag.CheckableTag>
          ))}
        </Space>
      </div>

      <div className="mb-4">
        <Text className="text-white text-sm font-medium block mb-2">优先级</Text>
        <Space wrap>
          {(Object.keys(priorityConfig) as NotificationPriority[]).map(priority => (
            <Tag.CheckableTag
              key={priority}
              checked={selectedPriorities.includes(priority)}
              onChange={() => handlePriorityFilter(priority)}
              className={cn(
                'border transition-colors',
                selectedPriorities.includes(priority)
                  ? priority === 'low'
                    ? 'border-gray-500 bg-gray-500/20'
                    : priority === 'medium'
                    ? 'border-blue-500 bg-blue-500/20'
                    : priority === 'high'
                    ? 'border-orange-500 bg-orange-500/20'
                    : 'border-red-500 bg-red-500/20'
                  : 'border-dark-600 bg-dark-800'
              )}
            >
              {priorityConfig[priority].label}
            </Tag.CheckableTag>
          ))}
        </Space>
      </div>

      <div>
        <Checkbox checked={unreadOnly} onChange={(e) => handleUnreadOnlyChange(e.target.checked)}>
          <Text className="text-dark-300 text-sm">仅显示未读</Text>
        </Checkbox>
      </div>
    </div>
  );

  const tabs = [
    { key: 'all', label: '全部', count: notifications.length },
    { key: 'unread', label: '未读', count: unreadCount },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className={cn('w-full', className)}
    >
      <div className="bg-dark-800 rounded-2xl border border-dark-700 overflow-hidden">
        <div className="p-4 border-b border-dark-700">
          <div className="flex items-center justify-between mb-4">
            <Space>
              <div className="relative">
                <Bell size={24} className="text-primary-400" />
                {unreadCount > 0 && (
                  <Badge
                    count={unreadCount}
                    size="small"
                    className="absolute -top-2 -right-2"
                  />
                )}
              </div>
              <div>
                <Title level={5} className="!m-0 !text-white">通知中心</Title>
                <Text type="secondary" className="text-xs">
                  共 {notifications.length} 条通知，{unreadCount} 条未读
                </Text>
              </div>
            </Space>

            <Space>
              <Dropdown
                dropdownRender={() => filterDropdown}
                trigger={['click']}
                placement="bottomRight"
              >
                <Button
                  icon={<Filter size={16} />}
                  className={cn(
                    selectedTypes.length > 0 || selectedPriorities.length > 0 || unreadOnly
                      ? 'text-primary-400'
                      : 'text-dark-300'
                  )}
                >
                  筛选
                  <ChevronDown size={14} />
                </Button>
              </Dropdown>

              <Tooltip title="通知设置">
                <Button
                  type="text"
                  icon={<Settings size={16} />}
                  onClick={() => setShowSettings(true)}
                  className="text-dark-300"
                />
              </Tooltip>

              {unreadCount > 0 && (
                <Button
                  type="primary"
                  icon={<CheckCheck size={16} />}
                  onClick={onMarkAllAsRead}
                >
                  全部已读
                </Button>
              )}

              {notifications.length > 0 && (
                <Tooltip title="清空通知">
                  <Button
                    type="text"
                    icon={<Trash2 size={16} />}
                    onClick={onClearAll}
                    className="text-red-400"
                    danger
                  />
                </Tooltip>
              )}
            </Space>
          </div>

          <SearchInput
            placeholder="搜索通知..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            allowClear
            prefix={<SearchIcon size={16} className="text-dark-400" />}
            className="bg-dark-900"
          />
        </div>

        <Tabs
          items={tabs.map(tab => ({
            key: tab.key,
            label: (
              <Space>
                {tab.label}
                <Badge count={tab.count} size="small" />
              </Space>
            ),
          }))}
          defaultActiveKey="all"
          onChange={(key) => handleUnreadOnlyChange(key === 'unread')}
          className="px-4"
        />

        <div className="p-4 max-h-96 overflow-y-auto">
          {filteredNotifications.length === 0 ? (
            <Empty
              description={
                searchText || selectedTypes.length > 0 || selectedPriorities.length > 0 || unreadOnly
                  ? '没有找到匹配的通知'
                  : '暂无通知'
              }
              className="py-12"
            />
          ) : (
            <AnimatePresence mode="popLayout">
              <List
                dataSource={filteredNotifications}
                renderItem={renderNotificationItem}
                className="space-y-3"
              />
            </AnimatePresence>
          )}
        </div>
      </div>

      <AnimatePresence>
        {selectedNotification && (
          <Modal
            title={
              <div className="flex items-center gap-3">
                <div
                  className={cn(
                    'w-10 h-10 rounded-xl flex items-center justify-center',
                    typeConfig[selectedNotification.type].bgClass
                  )}
                  style={{ color: typeConfig[selectedNotification.type].color }}
                >
                  {typeConfig[selectedNotification.type].icon}
                </div>
                <div>
                  <Text className="text-white font-medium block">{selectedNotification.title}</Text>
                  <Text type="secondary" className="text-xs">
                    {formatTime(selectedNotification.createdAt)}
                  </Text>
                </div>
              </div>
            }
            open={selectedNotification !== null}
            onCancel={() => setSelectedNotification(null)}
            footer={
              <div className="flex items-center justify-between">
                <Space>
                  <Tag color={priorityConfig[selectedNotification.priority].color}>
                    {priorityConfig[selectedNotification.priority].label}优先级
                  </Tag>
                  <Tag icon={typeConfig[selectedNotification.type].icon}>
                    {typeConfig[selectedNotification.type].label}
                  </Tag>
                </Space>
                <Space>
                  {selectedNotification.actionLabel && onAction && (
                    <Button
                      type="primary"
                      onClick={() => {
                        onAction(selectedNotification);
                        setSelectedNotification(null);
                      }}
                    >
                      {selectedNotification.actionLabel}
                    </Button>
                  )}
                  <Button onClick={() => setSelectedNotification(null)}>关闭</Button>
                </Space>
              </div>
            }
            width={600}
          >
            <div className="bg-dark-900 rounded-xl p-6 mb-4">
              <Text className="text-dark-200 text-base leading-relaxed">
                {selectedNotification.message}
              </Text>
            </div>

            {selectedNotification.metadata && Object.keys(selectedNotification.metadata).length > 0 && (
              <div>
                <Text type="secondary" className="text-xs block mb-2">附加信息</Text>
                <div className="grid grid-cols-2 gap-2">
                  {Object.entries(selectedNotification.metadata).map(([key, value]) => (
                    <div key={key} className="bg-dark-900 rounded-lg p-3">
                      <Text type="secondary" className="text-xs block">{key}</Text>
                      <Text className="text-dark-200 text-sm">{String(value)}</Text>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </Modal>
        )}
      </AnimatePresence>

      <Modal
        title="通知设置"
        open={showSettings}
        onCancel={() => setShowSettings(false)}
        footer={null}
        width={500}
      >
        <div className="space-y-4">
          {(Object.keys(typeConfig) as NotificationType[]).map(type => (
            <div key={type} className="flex items-center justify-between p-3 bg-dark-900 rounded-lg">
              <div className="flex items-center gap-3">
                <div
                  className={cn('w-8 h-8 rounded-lg flex items-center justify-center', typeConfig[type].bgClass)}
                  style={{ color: typeConfig[type].color }}
                >
                  {typeConfig[type].icon}
                </div>
                <Text className="text-dark-200">{typeConfig[type].label}通知</Text>
              </div>
              <Switch defaultChecked />
            </div>
          ))}

          <Divider className="border-dark-700" />

          <div className="flex items-center justify-between p-3 bg-dark-900 rounded-lg">
            <div>
              <Text className="text-dark-200 block">免打扰模式</Text>
              <Text type="secondary" className="text-xs">22:00 - 08:00 不推送通知</Text>
            </div>
            <Switch />
          </div>

          <div className="flex items-center justify-between p-3 bg-dark-900 rounded-lg">
            <div>
              <Text className="text-dark-200 block">邮件通知</Text>
              <Text type="secondary" className="text-xs">重要通知发送邮件提醒</Text>
            </div>
            <Switch defaultChecked />
          </div>
        </div>
      </Modal>
    </motion.div>
  );
}
