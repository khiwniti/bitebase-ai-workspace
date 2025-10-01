'use client';

import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { Sidebar } from './Sidebar';
import { WorkspaceArea } from './WorkspaceArea';
import { ChatSidebar } from './ChatSidebar';
import { ErrorBoundary, WorkspaceErrorFallback, ChatErrorFallback } from '@/components/ui/error-boundary';

export type AppMode = 'lab' | 'notebook';
export type ViewMode = 'chat-sidebar' | 'full-workspace';

interface AppLayoutProps {
  children?: React.ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  const [appMode, setAppMode] = useState<AppMode>('lab');
  const [viewMode, setViewMode] = useState<ViewMode>('chat-sidebar');
  const [isChatOpen, setIsChatOpen] = useState(true);

  const toggleViewMode = () => {
    setViewMode(prev => prev === 'chat-sidebar' ? 'full-workspace' : 'chat-sidebar');
  };

  const toggleChat = () => {
    setIsChatOpen(prev => !prev);
  };

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* Main Navigation Sidebar */}
      <Sidebar 
        appMode={appMode} 
        onModeChange={setAppMode}
        viewMode={viewMode}
        onViewModeToggle={toggleViewMode}
        onChatToggle={toggleChat}
        isChatOpen={isChatOpen}
      />

      {/* Main Content Area */}
      <div className="flex flex-1 min-w-0 overflow-hidden">
        {/* Chat Sidebar - 30% width when open */}
        {isChatOpen && viewMode === 'chat-sidebar' && (
          <div className="w-[30%] min-w-[320px] max-w-[480px] border-r border-gray-200 flex-shrink-0">
            <ChatSidebar />
          </div>
        )}

        {/* Workspace Area - Responsive width */}
        <div className={cn(
          "flex-1 min-w-0 overflow-hidden",
          viewMode === 'chat-sidebar' && isChatOpen ? "w-[70%]" : "w-full"
        )}>
          <WorkspaceArea mode={appMode} viewMode={viewMode}>
            {children}
          </WorkspaceArea>
        </div>
      </div>
    </div>
  );
}