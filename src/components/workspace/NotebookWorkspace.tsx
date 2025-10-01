'use client';

import React from 'react';
import { NotebookContainer } from '@/components/notebook';

export function NotebookWorkspace() {
  const handleNotebookStateChange = (notebookState: any) => {
    // For now, just log the state changes
    // This will be connected to the global state management later
    console.log('Notebook state changed:', notebookState);
  };

  return (
    <div className="h-full">
      <NotebookContainer
        initialState={{
          reports: [],
          charts: [],
          analyses: [],
          isLoading: false,
          hasUnsavedChanges: false
        }}
        onStateChange={handleNotebookStateChange}
        className="h-full"
      />
    </div>
  );
}