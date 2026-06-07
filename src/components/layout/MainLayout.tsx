import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import Sidebar from './Sidebar';
import Header from './Header';
import Content from './Content';

interface MainLayoutProps {
  children: React.ReactNode;
  className?: string;
}

export default function MainLayout({ children, className }: MainLayoutProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const toggleSidebar = () => {
    setSidebarCollapsed(!sidebarCollapsed);
  };

  return (
    <div className={cn('flex h-screen bg-dark-950 text-white overflow-hidden', className)}>
      <AnimatePresence mode="wait">
        <motion.div
          key="sidebar"
          initial={false}
          animate={{ width: sidebarCollapsed ? 72 : 260 }}
          transition={{ duration: 0.3, ease: 'easeInOut' }}
          className="flex-shrink-0 relative z-30"
        >
          <Sidebar collapsed={sidebarCollapsed} onToggle={toggleSidebar} />
        </motion.div>
      </AnimatePresence>

      <div className="flex flex-col flex-1 overflow-hidden">
        <Header onToggleSidebar={toggleSidebar} sidebarCollapsed={sidebarCollapsed} />
        <Content>{children}</Content>
      </div>
    </div>
  );
}
