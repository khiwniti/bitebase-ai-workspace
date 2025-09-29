'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { 
  FlaskConical, 
  NotebookPen, 
  MessageSquare, 
  Maximize2, 
  Minimize2,
  Settings,
  HelpCircle
} from 'lucide-react';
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
      </div>
    </div>
  );
}