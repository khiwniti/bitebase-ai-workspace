'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  FlaskConical,
  NotebookPen,
  MessageSquare,
  Maximize2,
  Minimize2,
  Settings,
  HelpCircle,
  User,
  LogOut,
  ChevronUp
} from 'lucide-react';
import { useAuth } from '@/lib/auth/context';
import type { AppMode, ViewMode } from './AppLayout';

interface SidebarProps {
  appMode: AppMode;
  onModeChange: (mode: AppMode) => void;
  viewMode: ViewMode;
  onViewModeToggle: () => void;
  onChatToggle: () => void;
  isChatOpen: boolean;
}

export function Sidebar({
  appMode,
  onModeChange,
  viewMode,
  onViewModeToggle,
  onChatToggle,
  isChatOpen
}: SidebarProps) {
  const { user, logout } = useAuth();
  const [showUserMenu, setShowUserMenu] = useState(false);

  const handleLogout = async () => {
    await logout();
    setShowUserMenu(false);
  };

  return (
    <div className="w-16 bg-white border-r border-gray-200 flex flex-col items-center py-4">
      {/* Logo */}
      <div className="mb-8">
        <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-lg flex items-center justify-center">
          <span className="text-white font-bold text-lg">B</span>
        </div>
      </div>

      {/* Mode Navigation */}
      <div className="flex flex-col gap-2 mb-8">
        <Button
          variant={appMode === 'lab' ? 'primary' : 'ghost'}
          size="sm"
          className="w-12 h-12 p-0"
          onClick={() => onModeChange('lab')}
          title="BiteBase Lab - Data Research"
        >
          <FlaskConical className="w-5 h-5" />
        </Button>

        <Button
          variant={appMode === 'notebook' ? 'primary' : 'ghost'}
          size="sm"
          className="w-12 h-12 p-0"
          onClick={() => onModeChange('notebook')}
          title="BiteBase Notebook - Analytics"
        >
          <NotebookPen className="w-5 h-5" />
        </Button>
      </div>

      {/* View Controls */}
      <div className="flex flex-col gap-2 mb-auto">
        <Button
          variant={isChatOpen ? 'secondary' : 'ghost'}
          size="sm"
          className="w-12 h-12 p-0"
          onClick={onChatToggle}
          title="Toggle Chat"
        >
          <MessageSquare className="w-5 h-5" />
        </Button>

        <Button
          variant="ghost"
          size="sm"
          className="w-12 h-12 p-0"
          onClick={onViewModeToggle}
          title={viewMode === 'chat-sidebar' ? 'Full Workspace' : 'Chat Sidebar'}
        >
          {viewMode === 'chat-sidebar' ? (
            <Maximize2 className="w-5 h-5" />
          ) : (
            <Minimize2 className="w-5 h-5" />
          )}
        </Button>
      </div>

      {/* Bottom Actions */}
      <div className="flex flex-col gap-2">
        <Button
          variant="ghost"
          size="sm"
          className="w-12 h-12 p-0"
          title="Settings"
        >
          <Settings className="w-5 h-5" />
        </Button>

        <Button
          variant="ghost"
          size="sm"
          className="w-12 h-12 p-0"
          title="Help"
        >
          <HelpCircle className="w-5 h-5" />
        </Button>

        {/* User Menu */}
        <div className="relative">
          <Button
            variant="ghost"
            size="sm"
            className="w-12 h-12 p-0"
            onClick={() => setShowUserMenu(!showUserMenu)}
            title={user?.name || 'User Menu'}
          >
            <User className="w-5 h-5" />
          </Button>

          {/* User Dropdown Menu */}
          {showUserMenu && (
            <div className="absolute bottom-full left-16 mb-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-50">
              <div className="px-4 py-2 border-b border-gray-100">
                <p className="text-sm font-medium text-gray-900">{user?.name}</p>
                <p className="text-xs text-gray-500">{user?.email}</p>
              </div>

              <div className="py-1">
                <button
                  onClick={handleLogout}
                  className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center"
                >
                  <LogOut className="w-4 h-4 mr-3" />
                  Sign out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}