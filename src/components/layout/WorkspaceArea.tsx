'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import type { AppMode, ViewMode } from './AppLayout';
import { LabWorkspace } from '../workspace/LabWorkspace';
import { NotebookWorkspace } from '../workspace/NotebookWorkspace';

interface WorkspaceAreaProps {
  mode: AppMode;
  viewMode: ViewMode;
  children?: React.ReactNode;
}

export function WorkspaceArea({ mode, viewMode, children }: WorkspaceAreaProps) {
  return (
    <div className={cn(
      "flex flex-col h-full bg-gray-50",
      viewMode === 'full-workspace' && "bg-white"
    )}>
      {/* Workspace Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold text-gray-900">
              {mode === 'lab' ? 'BiteBase Lab' : 'BiteBase Notebook'}
            </h1>
            <p className="text-sm text-gray-500">
              {mode === 'lab' 
                ? 'AI-powered data research and preparation workspace'
                : 'Conversational analytics and report generation'
              }
            </p>
          </div>
          
          <div className="flex items-center space-x-2">
            <div className={cn(
              "px-2 py-1 rounded-full text-xs font-medium",
              mode === 'lab' 
                ? "bg-blue-100 text-blue-800" 
                : "bg-purple-100 text-purple-800"
            )}>
              {mode === 'lab' ? 'Research Mode' : 'Analysis Mode'}
            </div>
          </div>
        </div>
      </div>

      {/* Workspace Content */}
      <div className="flex-1 overflow-hidden">
        {mode === 'lab' ? (
          <LabWorkspace />
        ) : (
          <NotebookWorkspace />
        )}
        {children}
      </div>
    </div>
  );
}