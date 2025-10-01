'use client';

import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { BiteBaseState, StateAction, StateSyncEvent } from './types';
import { StateSynchronizer, StateListener } from './synchronization';
import { createInitialState } from './initial';

// Context types
interface BiteBaseStateContextType {
  state: BiteBaseState;
  dispatch: (action: StateAction) => void;
  synchronizer: StateSynchronizer;
  isLoading: boolean;
  error: string | null;
}

// Create context
const BiteBaseStateContext = createContext<BiteBaseStateContextType | null>(null);

// Provider component
interface BiteBaseStateProviderProps {
  children: React.ReactNode;
  initialState?: BiteBaseState;
  autoLoad?: boolean;
  autoSave?: boolean;
  autoSaveInterval?: number;
}

export function BiteBaseStateProvider({
  children,
  initialState,
  autoLoad = true,
  autoSave = true,
  autoSaveInterval = 5000
}: BiteBaseStateProviderProps) {
  const [state, setState] = useState<BiteBaseState>(() =>
    initialState || createInitialState()
  );
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const synchronizerRef = useRef<StateSynchronizer | null>(null);

  // Initialize synchronizer
  useEffect(() => {
    try {
      const initialStateToUse = initialState || createInitialState();
      synchronizerRef.current = new StateSynchronizer(initialStateToUse);

      // Configure auto-save
      synchronizerRef.current.configureAutoSave(autoSave, autoSaveInterval);

      // Subscribe to state changes
      const unsubscribe = synchronizerRef.current.subscribe((event: StateSyncEvent) => {
        if (event.type === 'state_update' || event.type === 'state_reset') {
          setState(synchronizerRef.current!.getState());
        }
      });

      // Load saved state if enabled
      if (autoLoad) {
        setIsLoading(true);
        const loaded = synchronizerRef.current.load();
        if (loaded) {
          setState(synchronizerRef.current.getState());
        }
        setIsLoading(false);
      }

      // Set initial state
      setState(synchronizerRef.current.getState());

      return () => {
        unsubscribe();
        synchronizerRef.current?.destroy();
      };
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to initialize state');
      setIsLoading(false);
    }
  }, [initialState, autoLoad, autoSave, autoSaveInterval]);

  // Dispatch function
  const dispatch = useCallback((action: StateAction) => {
    try {
      setError(null);
      synchronizerRef.current?.dispatch(action);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to dispatch action');
    }
  }, []);

  const contextValue: BiteBaseStateContextType = {
    state,
    dispatch,
    synchronizer: synchronizerRef.current!,
    isLoading,
    error
  };

  return (
    <BiteBaseStateContext.Provider value={contextValue}>
      {children}
    </BiteBaseStateContext.Provider>
  );
}

// Hook to use the state context
export function useBiteBaseState(): BiteBaseStateContextType {
  const context = useContext(BiteBaseStateContext);

  if (!context) {
    throw new Error('useBiteBaseState must be used within a BiteBaseStateProvider');
  }

  return context;
}

// Specialized hooks for different parts of the state

// Chat state hooks
export function useChatState() {
  const { state, dispatch } = useBiteBaseState();

  const addMessage = useCallback((message: any) => {
    dispatch({ type: 'CHAT_ADD_MESSAGE', payload: message });
  }, [dispatch]);

  const updateMessage = useCallback((id: string, updates: any) => {
    dispatch({ type: 'CHAT_UPDATE_MESSAGE', payload: { id, updates } });
  }, [dispatch]);

  const removeMessage = useCallback((id: string) => {
    dispatch({ type: 'CHAT_REMOVE_MESSAGE', payload: id });
  }, [dispatch]);

  const clearMessages = useCallback(() => {
    dispatch({ type: 'CHAT_CLEAR_MESSAGES' });
  }, [dispatch]);

  const setLoading = useCallback((loading: boolean) => {
    dispatch({ type: 'CHAT_SET_LOADING', payload: loading });
  }, [dispatch]);

  const setError = useCallback((error: string | null) => {
    dispatch({ type: 'CHAT_SET_ERROR', payload: error });
  }, [dispatch]);

  const updateSettings = useCallback((settings: any) => {
    dispatch({ type: 'CHAT_UPDATE_SETTINGS', payload: settings });
  }, [dispatch]);

  return {
    ...state.chat,
    addMessage,
    updateMessage,
    removeMessage,
    clearMessages,
    setLoading,
    setError,
    updateSettings
  };
}

// Lab state hooks
export function useLabState() {
  const { state, dispatch } = useBiteBaseState();

  const setActiveDataset = useCallback((datasetId: string | null) => {
    dispatch({ type: 'LAB_SET_ACTIVE_DATASET', payload: datasetId });
  }, [dispatch]);

  const addDataset = useCallback((dataset: any) => {
    dispatch({ type: 'LAB_ADD_DATASET', payload: dataset });
  }, [dispatch]);

  const updateDataset = useCallback((id: string, updates: any) => {
    dispatch({ type: 'LAB_UPDATE_DATASET', payload: { id, updates } });
  }, [dispatch]);

  const removeDataset = useCallback((id: string) => {
    dispatch({ type: 'LAB_REMOVE_DATASET', payload: id });
  }, [dispatch]);

  const setActiveView = useCallback((view: 'data' | 'workflows' | 'research') => {
    dispatch({ type: 'LAB_SET_ACTIVE_VIEW', payload: view });
  }, [dispatch]);

  const addFilter = useCallback((filter: any) => {
    dispatch({ type: 'LAB_ADD_FILTER', payload: filter });
  }, [dispatch]);

  const removeFilter = useCallback((filterId: string) => {
    dispatch({ type: 'LAB_REMOVE_FILTER', payload: filterId });
  }, [dispatch]);

  const setSort = useCallback((sortConfig: any) => {
    dispatch({ type: 'LAB_SET_SORT', payload: sortConfig });
  }, [dispatch]);

  const selectRows = useCallback((rowIds: string[]) => {
    dispatch({ type: 'LAB_SELECT_ROWS', payload: rowIds });
  }, [dispatch]);

  return {
    ...state.lab,
    setActiveDataset,
    addDataset,
    updateDataset,
    removeDataset,
    setActiveView,
    addFilter,
    removeFilter,
    setSort,
    selectRows
  };
}

// Notebook state hooks
export function useNotebookState() {
  const { state, dispatch } = useBiteBaseState();

  const setActiveReport = useCallback((reportId: string | null) => {
    dispatch({ type: 'NOTEBOOK_SET_ACTIVE_REPORT', payload: reportId });
  }, [dispatch]);

  const addReport = useCallback((report: any) => {
    dispatch({ type: 'NOTEBOOK_ADD_REPORT', payload: report });
  }, [dispatch]);

  const updateReport = useCallback((id: string, updates: any) => {
    dispatch({ type: 'NOTEBOOK_UPDATE_REPORT', payload: { id, updates } });
  }, [dispatch]);

  const removeReport = useCallback((id: string) => {
    dispatch({ type: 'NOTEBOOK_REMOVE_REPORT', payload: id });
  }, [dispatch]);

  const addChart = useCallback((chart: any) => {
    dispatch({ type: 'NOTEBOOK_ADD_CHART', payload: chart });
  }, [dispatch]);

  const updateChart = useCallback((id: string, updates: any) => {
    dispatch({ type: 'NOTEBOOK_UPDATE_CHART', payload: { id, updates } });
  }, [dispatch]);

  const removeChart = useCallback((id: string) => {
    dispatch({ type: 'NOTEBOOK_REMOVE_CHART', payload: id });
  }, [dispatch]);

  return {
    ...state.notebook,
    setActiveReport,
    addReport,
    updateReport,
    removeReport,
    addChart,
    updateChart,
    removeChart
  };
}

// App state hooks
export function useAppState() {
  const { state, dispatch } = useBiteBaseState();

  const setMode = useCallback((mode: 'lab' | 'notebook') => {
    dispatch({ type: 'APP_SET_MODE', payload: mode });
  }, [dispatch]);

  const toggleChatSidebar = useCallback(() => {
    dispatch({ type: 'APP_TOGGLE_CHAT_SIDEBAR' });
  }, [dispatch]);

  const toggleSidebar = useCallback(() => {
    dispatch({ type: 'APP_TOGGLE_SIDEBAR' });
  }, [dispatch]);

  const setLoading = useCallback((loading: boolean) => {
    dispatch({ type: 'APP_SET_LOADING', payload: loading });
  }, [dispatch]);

  const addNotification = useCallback((notification: any) => {
    dispatch({ type: 'APP_ADD_NOTIFICATION', payload: notification });
  }, [dispatch]);

  const removeNotification = useCallback((id: string) => {
    dispatch({ type: 'APP_REMOVE_NOTIFICATION', payload: id });
  }, [dispatch]);

  const openModal = useCallback((modal: any) => {
    dispatch({ type: 'APP_OPEN_MODAL', payload: modal });
  }, [dispatch]);

  const closeModal = useCallback((id: string) => {
    dispatch({ type: 'APP_CLOSE_MODAL', payload: id });
  }, [dispatch]);

  const setUser = useCallback((user: any) => {
    dispatch({ type: 'APP_SET_USER', payload: user });
  }, [dispatch]);

  return {
    ...state.app,
    setMode,
    toggleChatSidebar,
    toggleSidebar,
    setLoading,
    addNotification,
    removeNotification,
    openModal,
    closeModal,
    setUser
  };
}

// Utility hooks

// Hook for state persistence
export function useStatePersistence() {
  const { synchronizer } = useBiteBaseState();

  const save = useCallback((key?: string) => {
    synchronizer.save(key);
  }, [synchronizer]);

  const load = useCallback((key?: string) => {
    return synchronizer.load(key);
  }, [synchronizer]);

  const exportState = useCallback(() => {
    return synchronizer.export();
  }, [synchronizer]);

  const importState = useCallback((jsonData: string) => {
    synchronizer.import(jsonData);
  }, [synchronizer]);

  return {
    save,
    load,
    export: exportState,
    import: importState
  };
}

// Hook for state history
export function useStateHistory() {
  const { synchronizer } = useBiteBaseState();

  const undo = useCallback(() => {
    return synchronizer.undo();
  }, [synchronizer]);

  const getHistory = useCallback(() => {
    return synchronizer.getHistory();
  }, [synchronizer]);

  const reset = useCallback((newState?: BiteBaseState) => {
    synchronizer.reset(newState);
  }, [synchronizer]);

  return {
    undo,
    getHistory,
    reset
  };
}

// Hook for state statistics
export function useStateStats() {
  const { synchronizer } = useBiteBaseState();
  const [stats, setStats] = useState(() => synchronizer.getStats());

  useEffect(() => {
    const interval = setInterval(() => {
      setStats(synchronizer.getStats());
    }, 1000);

    return () => clearInterval(interval);
  }, [synchronizer]);

  return stats;
}

// Hook for subscribing to specific state changes
export function useStateSubscription(listener: StateListener) {
  const { synchronizer } = useBiteBaseState();

  useEffect(() => {
    const unsubscribe = synchronizer.subscribe(listener);
    return unsubscribe;
  }, [synchronizer, listener]);
}