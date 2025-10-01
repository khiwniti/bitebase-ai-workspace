import { BiteBaseState, StateAction, StateSyncEvent } from './types';
import { StateSerializer, StateDiffer, StateDiff } from './serialization';
import { validateState } from './validation';

// State synchronization engine for local state management
export class StateSynchronizer {
  private state: BiteBaseState;
  private listeners: Set<StateListener> = new Set();
  private history: StateHistoryEntry[] = [];
  private maxHistorySize: number = 50;
  private autoSaveEnabled: boolean = true;
  private autoSaveInterval: number = 5000; // 5 seconds
  private autoSaveTimer: NodeJS.Timeout | null = null;
  private sessionId: string;

  constructor(initialState: BiteBaseState) {
    this.state = StateSerializer.clone(initialState);
    this.sessionId = this.generateSessionId();
    this.startAutoSave();
  }

  /**
   * Get current state (immutable)
   */
  getState(): BiteBaseState {
    return StateSerializer.clone(this.state);
  }

  /**
   * Dispatch an action to update state
   */
  dispatch(action: StateAction): void {
    try {
      const oldState = StateSerializer.clone(this.state);
      const newState = this.reducer(this.state, action);
      
      // Validate new state
      const validation = validateState(newState);
      if (!validation.valid) {
        throw new Error(`Invalid state after action ${action.type}: ${validation.errors.map(e => e.message).join(', ')}`);
      }

      // Update state
      this.state = newState;
      
      // Add to history
      this.addToHistory(oldState, newState, action);
      
      // Notify listeners
      this.notifyListeners({
        type: 'state_update',
        payload: { action, oldState, newState },
        timestamp: new Date(),
        source: 'local',
        sessionId: this.sessionId
      });
      
      // Trigger auto-save
      this.scheduleAutoSave();
    } catch (error) {
      console.error('State dispatch error:', error);
      throw error;
    }
  }

  /**
   * Subscribe to state changes
   */
  subscribe(listener: StateListener): () => void {
    this.listeners.add(listener);
    
    // Return unsubscribe function
    return () => {
      this.listeners.delete(listener);
    };
  }

  /**
   * Reset state to initial or provided state
   */
  reset(newState?: BiteBaseState): void {
    const oldState = StateSerializer.clone(this.state);
    
    if (newState) {
      const validation = validateState(newState);
      if (!validation.valid) {
        throw new Error(`Invalid reset state: ${validation.errors.map(e => e.message).join(', ')}`);
      }
      this.state = StateSerializer.clone(newState);
    } else {
      // Reset to initial state from history
      if (this.history.length > 0) {
        this.state = StateSerializer.clone(this.history[0].oldState);
      }
    }
    
    // Clear history
    this.history = [];
    
    // Notify listeners
    this.notifyListeners({
      type: 'state_reset',
      payload: { oldState, newState: this.state },
      timestamp: new Date(),
      source: 'local',
      sessionId: this.sessionId
    });
  }

  /**
   * Undo last action
   */
  undo(): boolean {
    if (this.history.length === 0) {
      return false;
    }
    
    const lastEntry = this.history.pop()!;
    const oldState = StateSerializer.clone(this.state);
    this.state = StateSerializer.clone(lastEntry.oldState);
    
    // Notify listeners
    this.notifyListeners({
      type: 'state_update',
      payload: { 
        action: { type: 'UNDO' as any }, 
        oldState, 
        newState: this.state 
      },
      timestamp: new Date(),
      source: 'local',
      sessionId: this.sessionId
    });
    
    return true;
  }

  /**
   * Get state history
   */
  getHistory(): StateHistoryEntry[] {
    return [...this.history];
  }

  /**
   * Save state to localStorage
   */
  save(key: string = 'bitebase-state'): void {
    try {
      const serialized = StateSerializer.serialize(this.state);
      localStorage.setItem(key, JSON.stringify(serialized));
      localStorage.setItem(`${key}-timestamp`, new Date().toISOString());
    } catch (error) {
      console.error('Failed to save state:', error);
    }
  }

  /**
   * Load state from localStorage
   */
  load(key: string = 'bitebase-state'): boolean {
    try {
      const saved = localStorage.getItem(key);
      if (!saved) {
        return false;
      }
      
      const serialized = JSON.parse(saved);
      const loadedState = StateSerializer.deserialize(serialized);
      
      // Update session ID and timestamp
      loadedState.sessionId = this.sessionId;
      loadedState.lastUpdated = new Date();
      
      const oldState = StateSerializer.clone(this.state);
      this.state = loadedState;
      
      // Notify listeners
      this.notifyListeners({
        type: 'state_update',
        payload: { 
          action: { type: 'LOAD_STATE' as any }, 
          oldState, 
          newState: this.state 
        },
        timestamp: new Date(),
        source: 'local',
        sessionId: this.sessionId
      });
      
      return true;
    } catch (error) {
      console.error('Failed to load state:', error);
      return false;
    }
  }

  /**
   * Export state as JSON
   */
  export(): string {
    const serialized = StateSerializer.serialize(this.state);
    return JSON.stringify({
      ...serialized,
      exportedAt: new Date().toISOString(),
      version: '1.0.0'
    }, null, 2);
  }

  /**
   * Import state from JSON
   */
  import(jsonData: string): void {
    try {
      const data = JSON.parse(jsonData);
      const loadedState = StateSerializer.deserialize(data);
      
      // Update session ID and timestamp
      loadedState.sessionId = this.sessionId;
      loadedState.lastUpdated = new Date();
      
      const oldState = StateSerializer.clone(this.state);
      this.state = loadedState;
      
      // Clear history
      this.history = [];
      
      // Notify listeners
      this.notifyListeners({
        type: 'state_update',
        payload: { 
          action: { type: 'IMPORT_STATE' as any }, 
          oldState, 
          newState: this.state 
        },
        timestamp: new Date(),
        source: 'local',
        sessionId: this.sessionId
      });
    } catch (error) {
      throw new Error(`Failed to import state: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get state statistics
   */
  getStats(): StateStats {
    return {
      stateSize: StateSerializer.getSize(this.state),
      historySize: this.history.length,
      maxHistorySize: this.maxHistorySize,
      listenerCount: this.listeners.size,
      sessionId: this.sessionId,
      lastUpdated: this.state.lastUpdated,
      autoSaveEnabled: this.autoSaveEnabled,
      autoSaveInterval: this.autoSaveInterval
    };
  }

  /**
   * Configure auto-save settings
   */
  configureAutoSave(enabled: boolean, interval?: number): void {
    this.autoSaveEnabled = enabled;
    
    if (interval !== undefined) {
      this.autoSaveInterval = interval;
    }
    
    if (enabled) {
      this.startAutoSave();
    } else {
      this.stopAutoSave();
    }
  }

  /**
   * Destroy synchronizer and cleanup
   */
  destroy(): void {
    this.stopAutoSave();
    this.listeners.clear();
    this.history = [];
  }

  // Private methods

  private reducer(state: BiteBaseState, action: StateAction): BiteBaseState {
    const newState = StateSerializer.clone(state);
    newState.lastUpdated = new Date();
    
    switch (action.type) {
      // Chat actions
      case 'CHAT_ADD_MESSAGE':
        newState.chat.messages.push(action.payload);
        break;
      
      case 'CHAT_UPDATE_MESSAGE':
        const messageIndex = newState.chat.messages.findIndex(m => m.id === action.payload.id);
        if (messageIndex !== -1) {
          newState.chat.messages[messageIndex] = {
            ...newState.chat.messages[messageIndex],
            ...action.payload.updates
          };
        }
        break;
      
      case 'CHAT_REMOVE_MESSAGE':
        newState.chat.messages = newState.chat.messages.filter(m => m.id !== action.payload);
        break;
      
      case 'CHAT_CLEAR_MESSAGES':
        newState.chat.messages = [];
        break;
      
      case 'CHAT_SET_LOADING':
        newState.chat.isLoading = action.payload;
        break;
      
      case 'CHAT_SET_ERROR':
        newState.chat.error = action.payload;
        break;
      
      case 'CHAT_UPDATE_SETTINGS':
        newState.chat.settings = { ...newState.chat.settings, ...action.payload };
        break;
      
      // Lab actions
      case 'LAB_SET_ACTIVE_DATASET':
        newState.lab.activeDataset = action.payload;
        break;
      
      case 'LAB_ADD_DATASET':
        newState.lab.datasets.push(action.payload);
        break;
      
      case 'LAB_UPDATE_DATASET':
        const datasetIndex = newState.lab.datasets.findIndex(d => d.id === action.payload.id);
        if (datasetIndex !== -1) {
          newState.lab.datasets[datasetIndex] = {
            ...newState.lab.datasets[datasetIndex],
            ...action.payload.updates
          };
        }
        break;
      
      case 'LAB_REMOVE_DATASET':
        newState.lab.datasets = newState.lab.datasets.filter(d => d.id !== action.payload);
        break;
      
      case 'LAB_SET_ACTIVE_VIEW':
        newState.lab.activeView = action.payload;
        break;
      
      case 'LAB_ADD_FILTER':
        newState.lab.filters.push(action.payload);
        break;
      
      case 'LAB_REMOVE_FILTER':
        newState.lab.filters = newState.lab.filters.filter(f => f.id !== action.payload);
        break;
      
      case 'LAB_SET_SORT':
        newState.lab.sortConfig = action.payload;
        break;
      
      case 'LAB_SELECT_ROWS':
        newState.lab.selectedRows = action.payload;
        break;
      
      // Notebook actions
      case 'NOTEBOOK_SET_ACTIVE_REPORT':
        newState.notebook.activeReport = action.payload;
        break;
      
      case 'NOTEBOOK_ADD_REPORT':
        newState.notebook.reports.push(action.payload);
        break;
      
      case 'NOTEBOOK_UPDATE_REPORT':
        const reportIndex = newState.notebook.reports.findIndex(r => r.id === action.payload.id);
        if (reportIndex !== -1) {
          newState.notebook.reports[reportIndex] = {
            ...newState.notebook.reports[reportIndex],
            ...action.payload.updates
          };
        }
        break;
      
      case 'NOTEBOOK_REMOVE_REPORT':
        newState.notebook.reports = newState.notebook.reports.filter(r => r.id !== action.payload);
        break;
      
      case 'NOTEBOOK_ADD_CHART':
        newState.notebook.charts.push(action.payload);
        break;
      
      case 'NOTEBOOK_UPDATE_CHART':
        const chartIndex = newState.notebook.charts.findIndex(c => c.id === action.payload.id);
        if (chartIndex !== -1) {
          newState.notebook.charts[chartIndex] = {
            ...newState.notebook.charts[chartIndex],
            ...action.payload.updates
          };
        }
        break;
      
      case 'NOTEBOOK_REMOVE_CHART':
        newState.notebook.charts = newState.notebook.charts.filter(c => c.id !== action.payload);
        break;
      
      // App actions
      case 'APP_SET_MODE':
        newState.app.ui.mode = action.payload;
        break;
      
      case 'APP_TOGGLE_CHAT_SIDEBAR':
        newState.app.ui.chatSidebarOpen = !newState.app.ui.chatSidebarOpen;
        break;
      
      case 'APP_TOGGLE_SIDEBAR':
        newState.app.ui.sidebarCollapsed = !newState.app.ui.sidebarCollapsed;
        break;
      
      case 'APP_SET_LOADING':
        newState.app.ui.loading = action.payload;
        break;
      
      case 'APP_ADD_NOTIFICATION':
        newState.app.ui.notifications.push(action.payload);
        break;
      
      case 'APP_REMOVE_NOTIFICATION':
        newState.app.ui.notifications = newState.app.ui.notifications.filter(n => n.id !== action.payload);
        break;
      
      case 'APP_OPEN_MODAL':
        newState.app.ui.modals.push(action.payload);
        break;
      
      case 'APP_CLOSE_MODAL':
        newState.app.ui.modals = newState.app.ui.modals.filter(m => m.id !== action.payload);
        break;
      
      case 'APP_SET_USER':
        newState.app.user = action.payload;
        break;
      
      default:
        console.warn(`Unknown action type: ${(action as any).type}`);
        return state;
    }
    
    return newState;
  }

  private addToHistory(oldState: BiteBaseState, newState: BiteBaseState, action: StateAction): void {
    const diff = StateDiffer.diff(oldState, newState);
    
    this.history.push({
      timestamp: new Date(),
      action,
      oldState,
      newState,
      diff
    });
    
    // Limit history size
    if (this.history.length > this.maxHistorySize) {
      this.history.shift();
    }
  }

  private notifyListeners(event: StateSyncEvent): void {
    this.listeners.forEach(listener => {
      try {
        listener(event);
      } catch (error) {
        console.error('State listener error:', error);
      }
    });
  }

  private startAutoSave(): void {
    if (this.autoSaveEnabled && !this.autoSaveTimer) {
      this.autoSaveTimer = setInterval(() => {
        this.save();
      }, this.autoSaveInterval);
    }
  }

  private stopAutoSave(): void {
    if (this.autoSaveTimer) {
      clearInterval(this.autoSaveTimer);
      this.autoSaveTimer = null;
    }
  }

  private scheduleAutoSave(): void {
    if (this.autoSaveEnabled) {
      this.stopAutoSave();
      this.startAutoSave();
    }
  }

  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

// Types
export type StateListener = (event: StateSyncEvent) => void;

export interface StateHistoryEntry {
  timestamp: Date;
  action: StateAction;
  oldState: BiteBaseState;
  newState: BiteBaseState;
  diff: StateDiff;
}

export interface StateStats {
  stateSize: number;
  historySize: number;
  maxHistorySize: number;
  listenerCount: number;
  sessionId: string;
  lastUpdated: Date;
  autoSaveEnabled: boolean;
  autoSaveInterval: number;
}