'use client';

import React, { createContext, useContext, useState, useCallback } from 'react';

// Simple fallback state for lab functionality
interface SimpleLabState {
  datasets: any[];
  activeDataset: string | null;
  activeView: 'data' | 'workflows' | 'research';
  filters: any[];
  sortConfig: any;
  selectedRows: string[];
}

interface SimpleLabContext {
  datasets: any[];
  activeDataset: string | null;
  addDataset: (dataset: any) => void;
  setActiveDataset: (id: string | null) => void;
  updateDataset: (id: string, updates: any) => void;
  removeDataset: (id: string) => void;
  setActiveView: (view: 'data' | 'workflows' | 'research') => void;
  addFilter: (filter: any) => void;
  removeFilter: (filterId: string) => void;
  setSort: (sortConfig: any) => void;
  selectRows: (rowIds: string[]) => void;
}

const SimpleLabContext = createContext<SimpleLabContext | null>(null);

export function SimpleLabProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<SimpleLabState>({
    datasets: [],
    activeDataset: null,
    activeView: 'data',
    filters: [],
    sortConfig: null,
    selectedRows: []
  });

  const addDataset = useCallback((dataset: any) => {
    setState(prev => ({
      ...prev,
      datasets: [...prev.datasets, { id: Date.now().toString(), ...dataset }]
    }));
  }, []);

  const setActiveDataset = useCallback((id: string | null) => {
    setState(prev => ({ ...prev, activeDataset: id }));
  }, []);

  const updateDataset = useCallback((id: string, updates: any) => {
    setState(prev => ({
      ...prev,
      datasets: prev.datasets.map(d => d.id === id ? { ...d, ...updates } : d)
    }));
  }, []);

  const removeDataset = useCallback((id: string) => {
    setState(prev => ({
      ...prev,
      datasets: prev.datasets.filter(d => d.id !== id),
      activeDataset: prev.activeDataset === id ? null : prev.activeDataset
    }));
  }, []);

  const setActiveView = useCallback((view: 'data' | 'workflows' | 'research') => {
    setState(prev => ({ ...prev, activeView: view }));
  }, []);

  const addFilter = useCallback((filter: any) => {
    setState(prev => ({
      ...prev,
      filters: [...prev.filters, { id: Date.now().toString(), ...filter }]
    }));
  }, []);

  const removeFilter = useCallback((filterId: string) => {
    setState(prev => ({
      ...prev,
      filters: prev.filters.filter(f => f.id !== filterId)
    }));
  }, []);

  const setSort = useCallback((sortConfig: any) => {
    setState(prev => ({ ...prev, sortConfig }));
  }, []);

  const selectRows = useCallback((rowIds: string[]) => {
    setState(prev => ({ ...prev, selectedRows: rowIds }));
  }, []);

  const value: SimpleLabContext = {
    ...state,
    addDataset,
    setActiveDataset,
    updateDataset,
    removeDataset,
    setActiveView,
    addFilter,
    removeFilter,
    setSort,
    selectRows
  };

  return (
    <SimpleLabContext.Provider value={value}>
      {children}
    </SimpleLabContext.Provider>
  );
}

export function useSimpleLabState(): SimpleLabContext {
  const context = useContext(SimpleLabContext);
  if (!context) {
    throw new Error('useSimpleLabState must be used within a SimpleLabProvider');
  }
  return context;
}