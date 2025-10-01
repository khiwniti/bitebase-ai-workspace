/**
 * React hooks for workspace synchronization
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { WorkspaceSync, WorkspaceState, WorkspaceComponent, WorkspaceSyncEvent } from './sync';
import { GenerativeUIResult } from '@/lib/generative-ui/pipeline';

/**
 * Hook for managing workspace state and synchronization
 */
export function useWorkspaceSync() {
  const [state, setState] = useState<WorkspaceState>(() => WorkspaceSync.getInstance().getState());
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const syncRef = useRef(WorkspaceSync.getInstance());

  useEffect(() => {
    const sync = syncRef.current;
    
    const unsubscribe = sync.subscribe('workspace-hook', (event: WorkspaceSyncEvent) => {
      setState(sync.getState());
      setError(null);
    });

    return unsubscribe;
  }, []);

  const addComponent = useCallback(async (
    result: GenerativeUIResult,
    options?: {
      query?: string;
      position?: Partial<WorkspaceComponent['position']>;
      source?: 'chat' | 'manual';
    }
  ) => {
    setIsLoading(true);
    setError(null);

    try {
      const component = syncRef.current.addGeneratedComponent(result, options);
      if (!component) {
        throw new Error('Failed to add component to workspace');
      }
      return component;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const updateComponent = useCallback((
    componentId: string,
    updates: Partial<WorkspaceComponent>
  ) => {
    setError(null);
    const result = syncRef.current.updateComponent(componentId, updates);
    if (!result) {
      setError('Component not found');
    }
    return result;
  }, []);

  const removeComponent = useCallback((componentId: string) => {
    setError(null);
    const success = syncRef.current.removeComponent(componentId);
    if (!success) {
      setError('Component not found');
    }
    return success;
  }, []);

  const applyFilters = useCallback((filters: Record<string, any>) => {
    setError(null);
    syncRef.current.applyFilters(filters);
  }, []);

  const clearWorkspace = useCallback(() => {
    setError(null);
    syncRef.current.clearWorkspace();
  }, []);

  const exportState = useCallback(() => {
    setError(null);
    try {
      return syncRef.current.exportState();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Export failed';
      setError(errorMessage);
      return null;
    }
  }, []);

  const importState = useCallback((stateJson: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const success = syncRef.current.importState(stateJson);
      if (!success) {
        throw new Error('Failed to import workspace state');
      }
      return true;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Import failed';
      setError(errorMessage);
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    state,
    isLoading,
    error,
    addComponent,
    updateComponent,
    removeComponent,
    applyFilters,
    clearWorkspace,
    exportState,
    importState,
    filteredComponents: syncRef.current.getFilteredComponents(),
    statistics: syncRef.current.getStatistics()
  };
}

/**
 * Hook for listening to specific workspace events
 */
export function useWorkspaceEvents(
  eventTypes: WorkspaceSyncEvent['type'][],
  callback: (event: WorkspaceSyncEvent) => void
) {
  const callbackRef = useRef(callback);
  callbackRef.current = callback;

  useEffect(() => {
    const sync = WorkspaceSync.getInstance();
    const id = `event-listener-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    const unsubscribe = sync.subscribe(id, (event: WorkspaceSyncEvent) => {
      if (eventTypes.includes(event.type)) {
        callbackRef.current(event);
      }
    });

    return unsubscribe;
  }, [eventTypes]);
}

/**
 * Hook for managing component selection and focus
 */
export function useWorkspaceSelection() {
  const [selectedComponents, setSelectedComponents] = useState<string[]>([]);
  const [focusedComponent, setFocusedComponent] = useState<string | null>(null);

  const selectComponent = useCallback((componentId: string, multiSelect = false) => {
    setSelectedComponents(prev => {
      if (multiSelect) {
        return prev.includes(componentId)
          ? prev.filter(id => id !== componentId)
          : [...prev, componentId];
      } else {
        return [componentId];
      }
    });
    setFocusedComponent(componentId);
  }, []);

  const selectMultiple = useCallback((componentIds: string[]) => {
    setSelectedComponents(componentIds);
    setFocusedComponent(componentIds[componentIds.length - 1] || null);
  }, []);

  const clearSelection = useCallback(() => {
    setSelectedComponents([]);
    setFocusedComponent(null);
  }, []);

  const selectAll = useCallback((componentIds: string[]) => {
    setSelectedComponents(componentIds);
    setFocusedComponent(componentIds[componentIds.length - 1] || null);
  }, []);

  return {
    selectedComponents,
    focusedComponent,
    selectComponent,
    selectMultiple,
    clearSelection,
    selectAll,
    isSelected: useCallback((componentId: string) => selectedComponents.includes(componentId), [selectedComponents]),
    isFocused: useCallback((componentId: string) => focusedComponent === componentId, [focusedComponent])
  };
}

/**
 * Hook for managing workspace layout and positioning
 */
export function useWorkspaceLayout() {
  const { state, updateComponent } = useWorkspaceSync();
  const [isDragging, setIsDragging] = useState(false);
  const [draggedComponent, setDraggedComponent] = useState<string | null>(null);

  const startDrag = useCallback((componentId: string) => {
    setIsDragging(true);
    setDraggedComponent(componentId);
  }, []);

  const endDrag = useCallback(() => {
    setIsDragging(false);
    setDraggedComponent(null);
  }, []);

  const moveComponent = useCallback((
    componentId: string,
    position: { x: number; y: number }
  ) => {
    updateComponent(componentId, { position: { ...state.components.find(c => c.id === componentId)?.position, ...position } });
  }, [updateComponent, state.components]);

  const resizeComponent = useCallback((
    componentId: string,
    size: { width: number; height: number }
  ) => {
    updateComponent(componentId, { position: { ...state.components.find(c => c.id === componentId)?.position, ...size } });
  }, [updateComponent, state.components]);

  const snapToGrid = useCallback((position: { x: number; y: number }, gridSize = 20) => {
    return {
      x: Math.round(position.x / gridSize) * gridSize,
      y: Math.round(position.y / gridSize) * gridSize
    };
  }, []);

  const getComponentBounds = useCallback((componentId: string) => {
    const component = state.components.find(c => c.id === componentId);
    if (!component) return null;

    return {
      left: component.position.x,
      top: component.position.y,
      right: component.position.x + component.position.width,
      bottom: component.position.y + component.position.height,
      width: component.position.width,
      height: component.position.height
    };
  }, [state.components]);

  const checkCollision = useCallback((
    componentId: string,
    newPosition: { x: number; y: number; width?: number; height?: number }
  ) => {
    const component = state.components.find(c => c.id === componentId);
    if (!component) return false;

    const bounds = {
      left: newPosition.x,
      top: newPosition.y,
      right: newPosition.x + (newPosition.width || component.position.width),
      bottom: newPosition.y + (newPosition.height || component.position.height)
    };

    return state.components.some(other => {
      if (other.id === componentId) return false;

      const otherBounds = {
        left: other.position.x,
        top: other.position.y,
        right: other.position.x + other.position.width,
        bottom: other.position.y + other.position.height
      };

      return !(
        bounds.right <= otherBounds.left ||
        bounds.left >= otherBounds.right ||
        bounds.bottom <= otherBounds.top ||
        bounds.top >= otherBounds.bottom
      );
    });
  }, [state.components]);

  return {
    layout: state.layout,
    isDragging,
    draggedComponent,
    startDrag,
    endDrag,
    moveComponent,
    resizeComponent,
    snapToGrid,
    getComponentBounds,
    checkCollision
  };
}

/**
 * Hook for workspace persistence and auto-save
 */
export function useWorkspacePersistence(autoSaveInterval = 30000) {
  const { state, exportState, importState } = useWorkspaceSync();
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const autoSaveRef = useRef<NodeJS.Timeout>();

  const saveToLocalStorage = useCallback(async () => {
    setIsSaving(true);
    try {
      const stateJson = exportState();
      if (stateJson) {
        localStorage.setItem('bitebase-workspace-state', stateJson);
        setLastSaved(new Date());
      }
    } catch (error) {
      console.error('Failed to save workspace to localStorage:', error);
    } finally {
      setIsSaving(false);
    }
  }, [exportState]);

  const loadFromLocalStorage = useCallback(async () => {
    try {
      const stateJson = localStorage.getItem('bitebase-workspace-state');
      if (stateJson) {
        const success = importState(stateJson);
        if (success) {
          setLastSaved(new Date());
        }
        return success;
      }
      return false;
    } catch (error) {
      console.error('Failed to load workspace from localStorage:', error);
      return false;
    }
  }, [importState]);

  const clearSavedState = useCallback(() => {
    localStorage.removeItem('bitebase-workspace-state');
    setLastSaved(null);
  }, []);

  // Auto-save functionality
  useEffect(() => {
    if (autoSaveInterval > 0) {
      autoSaveRef.current = setInterval(() => {
        if (state.components.length > 0) {
          saveToLocalStorage();
        }
      }, autoSaveInterval);

      return () => {
        if (autoSaveRef.current) {
          clearInterval(autoSaveRef.current);
        }
      };
    }
  }, [autoSaveInterval, saveToLocalStorage, state.components.length]);

  // Load saved state on mount
  useEffect(() => {
    loadFromLocalStorage();
  }, [loadFromLocalStorage]);

  return {
    lastSaved,
    isSaving,
    saveToLocalStorage,
    loadFromLocalStorage,
    clearSavedState
  };
}