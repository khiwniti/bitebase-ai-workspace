/**
 * Workspace synchronization system for AI-generated components
 */

import { GenerativeUIResult } from '@/lib/generative-ui/pipeline';
import { RenderedComponent } from '@/lib/generative-ui/component-renderer';

export interface WorkspaceComponent {
  id: string;
  type: 'chart' | 'table' | 'metric' | 'text';
  title: string;
  description?: string;
  component: RenderedComponent;
  position: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  metadata: {
    createdAt: Date;
    updatedAt: Date;
    source: 'chat' | 'manual' | 'import';
    query?: string;
    confidence?: number;
  };
  isVisible: boolean;
  isLocked: boolean;
}

export interface WorkspaceState {
  components: WorkspaceComponent[];
  layout: 'grid' | 'freeform' | 'tabs';
  activeTab?: string;
  filters: Record<string, any>;
  settings: {
    theme: 'light' | 'dark';
    autoLayout: boolean;
    snapToGrid: boolean;
    showMetadata: boolean;
  };
}

export interface WorkspaceSyncEvent {
  type: 'component_added' | 'component_updated' | 'component_removed' | 'layout_changed' | 'filter_changed';
  payload: any;
  timestamp: Date;
  source: 'chat' | 'workspace' | 'external';
}

/**
 * Workspace Synchronization Manager
 */
export class WorkspaceSync {
  private static instance: WorkspaceSync;
  private listeners: Map<string, (event: WorkspaceSyncEvent) => void> = new Map();
  private state: WorkspaceState = {
    components: [],
    layout: 'grid',
    filters: {},
    settings: {
      theme: 'light',
      autoLayout: true,
      snapToGrid: true,
      showMetadata: false
    }
  };

  static getInstance(): WorkspaceSync {
    if (!WorkspaceSync.instance) {
      WorkspaceSync.instance = new WorkspaceSync();
    }
    return WorkspaceSync.instance;
  }

  /**
   * Subscribe to workspace events
   */
  subscribe(id: string, callback: (event: WorkspaceSyncEvent) => void): () => void {
    this.listeners.set(id, callback);
    
    return () => {
      this.listeners.delete(id);
    };
  }

  /**
   * Emit workspace event
   */
  private emit(event: WorkspaceSyncEvent): void {
    this.listeners.forEach(callback => {
      try {
        callback(event);
      } catch (error) {
        console.error('Workspace sync listener error:', error);
      }
    });
  }

  /**
   * Get current workspace state
   */
  getState(): WorkspaceState {
    return { ...this.state };
  }

  /**
   * Update workspace state
   */
  updateState(updates: Partial<WorkspaceState>): void {
    this.state = { ...this.state, ...updates };
    
    this.emit({
      type: 'layout_changed',
      payload: updates,
      timestamp: new Date(),
      source: 'workspace'
    });
  }

  /**
   * Add AI-generated component to workspace
   */
  addGeneratedComponent(
    result: GenerativeUIResult,
    options: {
      query?: string;
      position?: Partial<WorkspaceComponent['position']>;
      source?: 'chat' | 'manual';
    } = {}
  ): WorkspaceComponent | null {
    if (!result.success || !result.component || !result.spec) {
      return null;
    }

    const component: WorkspaceComponent = {
      id: `component-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      type: result.spec.type as WorkspaceComponent['type'],
      title: result.spec.title,
      description: result.spec.description,
      component: result.component,
      position: {
        x: 0,
        y: 0,
        width: result.spec.layout.width || 400,
        height: result.spec.layout.height || 300,
        ...options.position
      },
      metadata: {
        createdAt: new Date(),
        updatedAt: new Date(),
        source: options.source || 'chat',
        query: options.query,
        confidence: result.metadata?.confidence
      },
      isVisible: true,
      isLocked: false
    };

    // Auto-position if using grid layout
    if (this.state.layout === 'grid' && this.state.settings.autoLayout) {
      component.position = this.calculateGridPosition(component);
    }

    this.state.components.push(component);

    this.emit({
      type: 'component_added',
      payload: { component, result },
      timestamp: new Date(),
      source: options.source || 'chat'
    });

    return component;
  }

  /**
   * Update existing component
   */
  updateComponent(
    componentId: string, 
    updates: Partial<WorkspaceComponent>
  ): WorkspaceComponent | null {
    const index = this.state.components.findIndex(c => c.id === componentId);
    if (index === -1) return null;

    const updatedComponent = {
      ...this.state.components[index],
      ...updates,
      metadata: {
        ...this.state.components[index].metadata,
        updatedAt: new Date()
      }
    };

    this.state.components[index] = updatedComponent;

    this.emit({
      type: 'component_updated',
      payload: { componentId, updates, component: updatedComponent },
      timestamp: new Date(),
      source: 'workspace'
    });

    return updatedComponent;
  }

  /**
   * Remove component from workspace
   */
  removeComponent(componentId: string): boolean {
    const index = this.state.components.findIndex(c => c.id === componentId);
    if (index === -1) return false;

    const removedComponent = this.state.components[index];
    this.state.components.splice(index, 1);

    this.emit({
      type: 'component_removed',
      payload: { componentId, component: removedComponent },
      timestamp: new Date(),
      source: 'workspace'
    });

    return true;
  }

  /**
   * Apply filters to workspace
   */
  applyFilters(filters: Record<string, any>): void {
    this.state.filters = { ...this.state.filters, ...filters };

    this.emit({
      type: 'filter_changed',
      payload: { filters: this.state.filters },
      timestamp: new Date(),
      source: 'workspace'
    });
  }

  /**
   * Get components that match current filters
   */
  getFilteredComponents(): WorkspaceComponent[] {
    if (Object.keys(this.state.filters).length === 0) {
      return this.state.components.filter(c => c.isVisible);
    }

    return this.state.components.filter(component => {
      if (!component.isVisible) return false;

      // Apply filters based on component metadata and content
      for (const [key, value] of Object.entries(this.state.filters)) {
        switch (key) {
          case 'type':
            if (component.type !== value) return false;
            break;
          case 'source':
            if (component.metadata.source !== value) return false;
            break;
          case 'dateRange':
            const createdAt = component.metadata.createdAt;
            if (createdAt < value.start || createdAt > value.end) return false;
            break;
          case 'confidence':
            const confidence = component.metadata.confidence || 0;
            if (confidence < value.min || confidence > value.max) return false;
            break;
        }
      }

      return true;
    });
  }

  /**
   * Calculate optimal grid position for new component
   */
  private calculateGridPosition(component: WorkspaceComponent): WorkspaceComponent['position'] {
    const gridSize = 20;
    const margin = 10;
    const cols = 4;
    
    const existingComponents = this.state.components;
    const occupiedPositions = new Set<string>();
    
    // Mark occupied grid positions
    existingComponents.forEach(comp => {
      const gridX = Math.floor(comp.position.x / gridSize);
      const gridY = Math.floor(comp.position.y / gridSize);
      const gridW = Math.ceil(comp.position.width / gridSize);
      const gridH = Math.ceil(comp.position.height / gridSize);
      
      for (let x = gridX; x < gridX + gridW; x++) {
        for (let y = gridY; y < gridY + gridH; y++) {
          occupiedPositions.add(`${x},${y}`);
        }
      }
    });

    // Find first available position
    const componentGridW = Math.ceil(component.position.width / gridSize);
    const componentGridH = Math.ceil(component.position.height / gridSize);
    
    for (let row = 0; row < 100; row++) {
      for (let col = 0; col < cols; col++) {
        let canPlace = true;
        
        // Check if this position is available
        for (let x = col; x < col + componentGridW && x < cols; x++) {
          for (let y = row; y < row + componentGridH; y++) {
            if (occupiedPositions.has(`${x},${y}`)) {
              canPlace = false;
              break;
            }
          }
          if (!canPlace) break;
        }
        
        if (canPlace && col + componentGridW <= cols) {
          return {
            x: col * gridSize + margin,
            y: row * gridSize + margin,
            width: component.position.width,
            height: component.position.height
          };
        }
      }
    }

    // Fallback: place at bottom
    const maxY = Math.max(0, ...existingComponents.map(c => c.position.y + c.position.height));
    return {
      x: margin,
      y: maxY + margin,
      width: component.position.width,
      height: component.position.height
    };
  }

  /**
   * Export workspace state
   */
  exportState(): string {
    return JSON.stringify({
      ...this.state,
      exportedAt: new Date().toISOString(),
      version: '1.0'
    }, null, 2);
  }

  /**
   * Import workspace state
   */
  importState(stateJson: string): boolean {
    try {
      const importedState = JSON.parse(stateJson);
      
      // Validate imported state structure
      if (!importedState.components || !Array.isArray(importedState.components)) {
        throw new Error('Invalid state format');
      }

      // Merge with current state
      this.state = {
        ...this.state,
        ...importedState,
        components: importedState.components.map((comp: any) => ({
          ...comp,
          metadata: {
            ...comp.metadata,
            createdAt: new Date(comp.metadata.createdAt),
            updatedAt: new Date(comp.metadata.updatedAt)
          }
        }))
      };

      this.emit({
        type: 'layout_changed',
        payload: { imported: true },
        timestamp: new Date(),
        source: 'external'
      });

      return true;
    } catch (error) {
      console.error('Failed to import workspace state:', error);
      return false;
    }
  }

  /**
   * Clear all components
   */
  clearWorkspace(): void {
    const removedComponents = [...this.state.components];
    this.state.components = [];

    this.emit({
      type: 'layout_changed',
      payload: { cleared: true, removedComponents },
      timestamp: new Date(),
      source: 'workspace'
    });
  }

  /**
   * Get workspace statistics
   */
  getStatistics(): {
    totalComponents: number;
    componentsByType: Record<string, number>;
    componentsBySource: Record<string, number>;
    averageConfidence: number;
    oldestComponent?: Date;
    newestComponent?: Date;
  } {
    const components = this.state.components;
    
    const stats = {
      totalComponents: components.length,
      componentsByType: {} as Record<string, number>,
      componentsBySource: {} as Record<string, number>,
      averageConfidence: 0,
      oldestComponent: undefined as Date | undefined,
      newestComponent: undefined as Date | undefined
    };

    if (components.length === 0) return stats;

    // Count by type and source
    let totalConfidence = 0;
    let confidenceCount = 0;
    let oldest = components[0].metadata.createdAt;
    let newest = components[0].metadata.createdAt;

    components.forEach(comp => {
      // Type counts
      stats.componentsByType[comp.type] = (stats.componentsByType[comp.type] || 0) + 1;
      
      // Source counts
      stats.componentsBySource[comp.metadata.source] = (stats.componentsBySource[comp.metadata.source] || 0) + 1;
      
      // Confidence average
      if (comp.metadata.confidence !== undefined) {
        totalConfidence += comp.metadata.confidence;
        confidenceCount++;
      }
      
      // Date range
      if (comp.metadata.createdAt < oldest) oldest = comp.metadata.createdAt;
      if (comp.metadata.createdAt > newest) newest = comp.metadata.createdAt;
    });

    stats.averageConfidence = confidenceCount > 0 ? totalConfidence / confidenceCount : 0;
    stats.oldestComponent = oldest;
    stats.newestComponent = newest;

    return stats;
  }
}