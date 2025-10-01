/**
 * Integrated AI Workspace - Combines chat interface with workspace canvas
 */

'use client';

import React, { useState, useCallback, useEffect } from 'react';
import { AIEnhancedChatInterface } from '@/components/chat/AIEnhancedChatInterface';
import { AIWorkspaceCanvas } from './AIWorkspaceCanvas';
import { useWorkspaceSync } from '@/lib/workspace/hooks';
import { GenerativeUIResult } from '@/lib/generative-ui/pipeline';
import { WorkspaceComponent } from '@/lib/workspace/sync';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  MessageSquare, 
  Layout, 
  Settings, 
  Download, 
  Upload, 
  Trash2,
  Grid3X3,
  Maximize2,
  PanelLeftClose,
  PanelLeftOpen,
  Filter,
  BarChart3,
  Table,
  TrendingUp,
  FileText
} from 'lucide-react';
import { cn } from '@/lib/utils';

export interface IntegratedAIWorkspaceProps {
  className?: string;
  initialChatVisible?: boolean;
  onStateChange?: (state: any) => void;
}

export function IntegratedAIWorkspace({
  className,
  initialChatVisible = true,
  onStateChange
}: IntegratedAIWorkspaceProps) {
  const [chatVisible, setChatVisible] = useState(initialChatVisible);
  const [selectedComponent, setSelectedComponent] = useState<string | null>(null);
  const [workspaceFilters, setWorkspaceFilters] = useState<Record<string, any>>({});
  
  const {
    state,
    addComponent,
    updateComponent,
    removeComponent,
    applyFilters,
    clearWorkspace,
    exportState,
    importState,
    filteredComponents,
    statistics
  } = useWorkspaceSync();

  // Notify parent of state changes
  useEffect(() => {
    if (onStateChange) {
      onStateChange({
        workspace: state,
        chatVisible,
        selectedComponent,
        statistics
      });
    }
  }, [state, chatVisible, selectedComponent, statistics, onStateChange]);

  const handleComponentGenerated = useCallback(async (result: GenerativeUIResult) => {
    if (result.success) {
      try {
        const component = await addComponent(result, {
          source: 'chat',
          query: result.metadata?.debugInfo?.parsedQuery?.originalQuery
        });
        
        if (component) {
          setSelectedComponent(component.id);
          
          // Auto-show workspace if hidden
          if (chatVisible && window.innerWidth > 768) {
            // Keep chat visible on larger screens
          } else {
            setChatVisible(false);
          }
        }
      } catch (error) {
        console.error('Failed to add generated component:', error);
      }
    }
  }, [addComponent, chatVisible]);

  const handleWorkspaceSync = useCallback((data: any) => {
    // Handle any workspace synchronization data from chat
    console.log('Workspace sync data:', data);
  }, []);

  const handleComponentSelect = useCallback((componentId: string) => {
    setSelectedComponent(componentId);
  }, []);

  const handleComponentUpdate = useCallback((componentId: string, updates: Partial<WorkspaceComponent>) => {
    // Component was updated, could trigger additional actions here
    console.log('Component updated:', componentId, updates);
  }, []);

  const handleFilterChange = useCallback((filters: Record<string, any>) => {
    setWorkspaceFilters(filters);
    applyFilters(filters);
  }, [applyFilters]);

  const handleExport = useCallback(() => {
    const stateJson = exportState();
    if (stateJson) {
      const blob = new Blob([stateJson], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `bitebase-workspace-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  }, [exportState]);

  const handleImport = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const content = e.target?.result as string;
        if (content) {
          importState(content);
        }
      };
      reader.readAsText(file);
    }
  }, [importState]);

  const getComponentIcon = (type: string) => {
    switch (type) {
      case 'chart': return <BarChart3 className="w-4 h-4" />;
      case 'table': return <Table className="w-4 h-4" />;
      case 'metric': return <TrendingUp className="w-4 h-4" />;
      case 'text': return <FileText className="w-4 h-4" />;
      default: return <Layout className="w-4 h-4" />;
    }
  };

  const selectedComponentData = selectedComponent 
    ? state.components.find(c => c.id === selectedComponent)
    : null;

  return (
    <div className={cn("flex h-full bg-gray-50", className)}>
      {/* Chat Sidebar */}
      <div className={cn(
        "flex-shrink-0 border-r border-gray-200 bg-white transition-all duration-300",
        chatVisible ? "w-80" : "w-0 overflow-hidden"
      )}>
        <AIEnhancedChatInterface
          onComponentGenerated={handleComponentGenerated}
          onWorkspaceSync={handleWorkspaceSync}
          workspaceState={state}
          className="h-full"
        />
      </div>

      {/* Main Workspace Area */}
      <div className="flex-1 flex flex-col">
        {/* Workspace Header */}
        <div className="flex items-center justify-between p-4 bg-white border-b border-gray-200">
          <div className="flex items-center gap-4">
            {/* Chat Toggle */}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setChatVisible(!chatVisible)}
            >
              {chatVisible ? (
                <PanelLeftClose className="w-4 h-4" />
              ) : (
                <PanelLeftOpen className="w-4 h-4" />
              )}
            </Button>

            <Separator orientation="vertical" className="h-6" />

            {/* Workspace Info */}
            <div className="flex items-center gap-2">
              <Layout className="w-4 h-4 text-gray-600" />
              <span className="text-sm font-medium">AI Workspace</span>
              <Badge variant="secondary" className="text-xs">
                {filteredComponents.length} components
              </Badge>
            </div>

            {/* Component Type Filters */}
            <div className="flex items-center gap-1">
              {Object.entries(statistics.componentsByType).map(([type, count]) => (
                <Button
                  key={type}
                  variant={workspaceFilters.type === type ? "default" : "ghost"}
                  size="sm"
                  className="h-6 px-2 text-xs"
                  onClick={() => {
                    const newFilters = workspaceFilters.type === type 
                      ? { ...workspaceFilters, type: undefined }
                      : { ...workspaceFilters, type };
                    handleFilterChange(newFilters);
                  }}
                >
                  {getComponentIcon(type)}
                  <span className="ml-1">{count}</span>
                </Button>
              ))}
            </div>
          </div>

          {/* Workspace Actions */}
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleExport}
              disabled={filteredComponents.length === 0}
            >
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>

            <div className="relative">
              <input
                type="file"
                accept=".json"
                onChange={handleImport}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              <Button variant="ghost" size="sm">
                <Upload className="w-4 h-4 mr-2" />
                Import
              </Button>
            </div>

            <Button
              variant="ghost"
              size="sm"
              onClick={clearWorkspace}
              disabled={filteredComponents.length === 0}
              className="text-red-600 hover:text-red-700"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Clear
            </Button>
          </div>
        </div>

        {/* Workspace Content */}
        <div className="flex-1 flex">
          {/* Canvas Area */}
          <div className="flex-1">
            <AIWorkspaceCanvas
              onComponentSelect={handleComponentSelect}
              onComponentUpdate={handleComponentUpdate}
              showGrid={state.settings.snapToGrid}
              gridSize={20}
              className="h-full"
            />
          </div>

          {/* Component Inspector */}
          {selectedComponentData && (
            <div className="w-80 border-l border-gray-200 bg-white">
              <Card className="h-full rounded-none border-0">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm flex items-center gap-2">
                    {getComponentIcon(selectedComponentData.type)}
                    Component Details
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Basic Info */}
                  <div>
                    <h4 className="text-sm font-medium mb-2">Basic Information</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Title:</span>
                        <span className="font-medium">{selectedComponentData.title}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Type:</span>
                        <Badge variant="outline" className="text-xs">
                          {selectedComponentData.type}
                        </Badge>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Source:</span>
                        <Badge variant="secondary" className="text-xs">
                          {selectedComponentData.metadata.source}
                        </Badge>
                      </div>
                      {selectedComponentData.metadata.confidence && (
                        <div className="flex justify-between">
                          <span className="text-gray-600">Confidence:</span>
                          <span className="font-medium">
                            {Math.round(selectedComponentData.metadata.confidence * 100)}%
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Position & Size */}
                  <div>
                    <h4 className="text-sm font-medium mb-2">Position & Size</h4>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div>
                        <span className="text-gray-600">X:</span>
                        <span className="ml-2">{selectedComponentData.position.x}px</span>
                      </div>
                      <div>
                        <span className="text-gray-600">Y:</span>
                        <span className="ml-2">{selectedComponentData.position.y}px</span>
                      </div>
                      <div>
                        <span className="text-gray-600">Width:</span>
                        <span className="ml-2">{selectedComponentData.position.width}px</span>
                      </div>
                      <div>
                        <span className="text-gray-600">Height:</span>
                        <span className="ml-2">{selectedComponentData.position.height}px</span>
                      </div>
                    </div>
                  </div>

                  {/* Query Info */}
                  {selectedComponentData.metadata.query && (
                    <div>
                      <h4 className="text-sm font-medium mb-2">Original Query</h4>
                      <div className="text-xs bg-gray-50 p-2 rounded border">
                        "{selectedComponentData.metadata.query}"
                      </div>
                    </div>
                  )}

                  {/* Data Info */}
                  <div>
                    <h4 className="text-sm font-medium mb-2">Data</h4>
                    <div className="text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Data Points:</span>
                        <span className="font-medium">
                          {selectedComponentData.component.data.length}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Timestamps */}
                  <div>
                    <h4 className="text-sm font-medium mb-2">Timestamps</h4>
                    <div className="space-y-1 text-xs text-gray-600">
                      <div>
                        Created: {selectedComponentData.metadata.createdAt.toLocaleString()}
                      </div>
                      <div>
                        Updated: {selectedComponentData.metadata.updatedAt.toLocaleString()}
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="pt-4 border-t">
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1"
                        onClick={() => {
                          updateComponent(selectedComponentData.id, {
                            isVisible: !selectedComponentData.isVisible
                          });
                        }}
                      >
                        {selectedComponentData.isVisible ? 'Hide' : 'Show'}
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1"
                        onClick={() => {
                          updateComponent(selectedComponentData.id, {
                            isLocked: !selectedComponentData.isLocked
                          });
                        }}
                      >
                        {selectedComponentData.isLocked ? 'Unlock' : 'Lock'}
                      </Button>
                    </div>
                    <Button
                      variant="destructive"
                      size="sm"
                      className="w-full mt-2"
                      onClick={() => {
                        removeComponent(selectedComponentData.id);
                        setSelectedComponent(null);
                      }}
                    >
                      Remove Component
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}