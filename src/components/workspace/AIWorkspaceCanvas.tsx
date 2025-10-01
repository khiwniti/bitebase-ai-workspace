/**
 * AI Workspace Canvas - Displays and manages AI-generated components
 */

'use client';

import React, { useCallback, useRef, useState } from 'react';
import { useWorkspaceSync, useWorkspaceSelection, useWorkspaceLayout } from '@/lib/workspace/hooks';
import { WorkspaceComponent } from '@/lib/workspace/sync';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  X, 
  Move, 
  Maximize2, 
  Minimize2, 
  MoreHorizontal,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  Copy,
  Download
} from 'lucide-react';
import { cn } from '@/lib/utils';

export interface AIWorkspaceCanvasProps {
  className?: string;
  onComponentSelect?: (componentId: string) => void;
  onComponentUpdate?: (componentId: string, updates: Partial<WorkspaceComponent>) => void;
  showGrid?: boolean;
  gridSize?: number;
}

export function AIWorkspaceCanvas({
  className,
  onComponentSelect,
  onComponentUpdate,
  showGrid = true,
  gridSize = 20
}: AIWorkspaceCanvasProps) {
  const { 
    state, 
    removeComponent, 
    updateComponent, 
    filteredComponents 
  } = useWorkspaceSync();
  
  const {
    selectedComponents,
    focusedComponent,
    selectComponent,
    clearSelection,
    isSelected,
    isFocused
  } = useWorkspaceSelection();

  const {
    isDragging,
    draggedComponent,
    startDrag,
    endDrag,
    moveComponent,
    resizeComponent,
    snapToGrid,
    checkCollision
  } = useWorkspaceLayout();

  const canvasRef = useRef<HTMLDivElement>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

  const handleComponentMouseDown = useCallback((
    e: React.MouseEvent,
    componentId: string
  ) => {
    e.preventDefault();
    e.stopPropagation();

    const component = state.components.find(c => c.id === componentId);
    if (!component || component.isLocked) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const canvasRect = canvasRef.current?.getBoundingClientRect();
    
    if (canvasRect) {
      setDragOffset({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      });
    }

    selectComponent(componentId, e.ctrlKey || e.metaKey);
    startDrag(componentId);
    onComponentSelect?.(componentId);
  }, [state.components, selectComponent, startDrag, onComponentSelect]);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isDragging || !draggedComponent || !canvasRef.current) return;

    const canvasRect = canvasRef.current.getBoundingClientRect();
    let newX = e.clientX - canvasRect.left - dragOffset.x;
    let newY = e.clientY - canvasRect.top - dragOffset.y;

    // Snap to grid if enabled
    if (state.settings.snapToGrid) {
      const snapped = snapToGrid({ x: newX, y: newY }, gridSize);
      newX = snapped.x;
      newY = snapped.y;
    }

    // Prevent moving outside canvas
    newX = Math.max(0, newX);
    newY = Math.max(0, newY);

    // Check for collisions if needed
    if (!checkCollision(draggedComponent, { x: newX, y: newY })) {
      moveComponent(draggedComponent, { x: newX, y: newY });
    }
  }, [
    isDragging, 
    draggedComponent, 
    dragOffset, 
    state.settings.snapToGrid, 
    snapToGrid, 
    gridSize, 
    checkCollision, 
    moveComponent
  ]);

  const handleMouseUp = useCallback(() => {
    if (isDragging) {
      endDrag();
    }
  }, [isDragging, endDrag]);

  // Global mouse event listeners
  React.useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);

      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, handleMouseMove, handleMouseUp]);

  const handleCanvasClick = useCallback((e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      clearSelection();
    }
  }, [clearSelection]);

  const handleComponentAction = useCallback((
    action: string,
    componentId: string
  ) => {
    const component = state.components.find(c => c.id === componentId);
    if (!component) return;

    switch (action) {
      case 'remove':
        removeComponent(componentId);
        break;
      case 'toggle-visibility':
        updateComponent(componentId, { isVisible: !component.isVisible });
        break;
      case 'toggle-lock':
        updateComponent(componentId, { isLocked: !component.isLocked });
        break;
      case 'duplicate':
        // Create a copy with offset position
        const newComponent = {
          ...component,
          id: `${componentId}-copy-${Date.now()}`,
          position: {
            ...component.position,
            x: component.position.x + 20,
            y: component.position.y + 20
          },
          metadata: {
            ...component.metadata,
            createdAt: new Date(),
            updatedAt: new Date()
          }
        };
        // This would need to be implemented in the sync system
        break;
      case 'maximize':
        updateComponent(componentId, {
          position: {
            ...component.position,
            width: Math.min(800, canvasRef.current?.clientWidth || 800),
            height: Math.min(600, canvasRef.current?.clientHeight || 600)
          }
        });
        break;
      case 'minimize':
        updateComponent(componentId, {
          position: {
            ...component.position,
            width: 300,
            height: 200
          }
        });
        break;
    }

    onComponentUpdate?.(componentId, component);
  }, [state.components, removeComponent, updateComponent, onComponentUpdate]);

  const renderComponent = useCallback((component: WorkspaceComponent) => {
    const isComponentSelected = isSelected(component.id);
    const isComponentFocused = isFocused(component.id);
    const isBeingDragged = draggedComponent === component.id;

    return (
      <div
        key={component.id}
        className={cn(
          "absolute border-2 rounded-lg bg-white shadow-sm transition-all duration-200",
          isComponentSelected && "border-primary-500 shadow-lg",
          isComponentFocused && "ring-2 ring-primary-200",
          isBeingDragged && "shadow-xl z-50 opacity-90",
          component.isLocked && "border-gray-300",
          !component.isVisible && "opacity-50"
        )}
        style={{
          left: component.position.x,
          top: component.position.y,
          width: component.position.width,
          height: component.position.height,
          cursor: component.isLocked ? 'default' : 'move'
        }}
        onMouseDown={(e) => handleComponentMouseDown(e, component.id)}
      >
        {/* Component Header */}
        <div className="flex items-center justify-between p-2 border-b bg-gray-50 rounded-t-lg">
          <div className="flex items-center gap-2 min-w-0">
            <Move className="w-3 h-3 text-gray-400 flex-shrink-0" />
            <span className="text-xs font-medium truncate">
              {component.title}
            </span>
            <div className="flex gap-1">
              <Badge variant="outline" className="text-xs px-1 py-0">
                {component.type}
              </Badge>
              {component.metadata.confidence && (
                <Badge 
                  variant={component.metadata.confidence > 0.8 ? "default" : "secondary"}
                  className="text-xs px-1 py-0"
                >
                  {Math.round(component.metadata.confidence * 100)}%
                </Badge>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1">
            {/* Visibility Toggle */}
            <Button
              variant="ghost"
              size="sm"
              className="h-5 w-5 p-0"
              onClick={(e) => {
                e.stopPropagation();
                handleComponentAction('toggle-visibility', component.id);
              }}
            >
              {component.isVisible ? (
                <Eye className="w-3 h-3" />
              ) : (
                <EyeOff className="w-3 h-3" />
              )}
            </Button>

            {/* Lock Toggle */}
            <Button
              variant="ghost"
              size="sm"
              className="h-5 w-5 p-0"
              onClick={(e) => {
                e.stopPropagation();
                handleComponentAction('toggle-lock', component.id);
              }}
            >
              {component.isLocked ? (
                <Lock className="w-3 h-3" />
              ) : (
                <Unlock className="w-3 h-3" />
              )}
            </Button>

            {/* More Actions */}
            <div className="relative group">
              <Button
                variant="ghost"
                size="sm"
                className="h-5 w-5 p-0"
              >
                <MoreHorizontal className="w-3 h-3" />
              </Button>
              
              {/* Dropdown Menu */}
              <div className="absolute right-0 top-full mt-1 bg-white border rounded-md shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">
                <div className="py-1 min-w-[120px]">
                  <button
                    className="w-full px-3 py-1 text-xs text-left hover:bg-gray-100 flex items-center gap-2"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleComponentAction('duplicate', component.id);
                    }}
                  >
                    <Copy className="w-3 h-3" />
                    Duplicate
                  </button>
                  <button
                    className="w-full px-3 py-1 text-xs text-left hover:bg-gray-100 flex items-center gap-2"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleComponentAction('maximize', component.id);
                    }}
                  >
                    <Maximize2 className="w-3 h-3" />
                    Maximize
                  </button>
                  <button
                    className="w-full px-3 py-1 text-xs text-left hover:bg-gray-100 flex items-center gap-2"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleComponentAction('minimize', component.id);
                    }}
                  >
                    <Minimize2 className="w-3 h-3" />
                    Minimize
                  </button>
                  <div className="border-t my-1"></div>
                  <button
                    className="w-full px-3 py-1 text-xs text-left hover:bg-gray-100 text-red-600 flex items-center gap-2"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleComponentAction('remove', component.id);
                    }}
                  >
                    <X className="w-3 h-3" />
                    Remove
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Component Content */}
        <div className="p-2 h-full overflow-hidden">
          <div className="h-full flex items-center justify-center bg-gray-50 rounded border-2 border-dashed border-gray-200">
            <div className="text-center">
              <div className="text-sm font-medium text-gray-600 mb-1">
                {component.type.charAt(0).toUpperCase() + component.type.slice(1)} Component
              </div>
              <div className="text-xs text-gray-500">
                {component.component.data.length} data points
              </div>
              {component.metadata.query && (
                <div className="text-xs text-gray-400 mt-1 truncate max-w-[200px]">
                  "{component.metadata.query}"
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Resize Handle */}
        {!component.isLocked && (
          <div
            className="absolute bottom-0 right-0 w-3 h-3 bg-gray-300 cursor-se-resize"
            onMouseDown={(e) => {
              e.stopPropagation();
              // Implement resize logic here
            }}
          />
        )}
      </div>
    );
  }, [
    isSelected,
    isFocused,
    draggedComponent,
    handleComponentMouseDown,
    handleComponentAction
  ]);

  return (
    <div className={cn("relative w-full h-full overflow-hidden bg-gray-100", className)}>
      {/* Grid Background */}
      {showGrid && (
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: `
              linear-gradient(to right, #e5e7eb 1px, transparent 1px),
              linear-gradient(to bottom, #e5e7eb 1px, transparent 1px)
            `,
            backgroundSize: `${gridSize}px ${gridSize}px`
          }}
        />
      )}

      {/* Canvas */}
      <div
        ref={canvasRef}
        className="relative w-full h-full"
        onClick={handleCanvasClick}
      >
        {filteredComponents.map(renderComponent)}

        {/* Empty State */}
        {filteredComponents.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
                <MoreHorizontal className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                No Components Yet
              </h3>
              <p className="text-gray-600 text-sm max-w-md">
                Start a conversation with the AI to generate charts, tables, and insights. 
                Generated components will appear here automatically.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Selection Info */}
      {selectedComponents.length > 0 && (
        <div className="absolute bottom-4 left-4 bg-white border rounded-lg shadow-lg p-2">
          <div className="text-xs text-gray-600">
            {selectedComponents.length} component{selectedComponents.length > 1 ? 's' : ''} selected
          </div>
        </div>
      )}

      {/* Canvas Info */}
      <div className="absolute top-4 right-4 bg-white border rounded-lg shadow-sm p-2">
        <div className="text-xs text-gray-600 space-y-1">
          <div>Components: {filteredComponents.length}</div>
          <div>Layout: {state.layout}</div>
          {isDragging && (
            <div className="text-primary-600">Dragging...</div>
          )}
        </div>
      </div>
    </div>
  );
}