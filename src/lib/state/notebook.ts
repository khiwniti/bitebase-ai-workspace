import { useState, useCallback, useReducer } from 'react';

export interface NotebookState {
  currentNotebook?: Notebook;
  reports: Report[];
  charts: Chart[];
  analyses: Analysis[];
  currentReport?: Report;
  selectedChart?: Chart;
  currentAnalysis?: Analysis;
  isLoading: boolean;
  hasUnsavedChanges: boolean;
  error?: string;
}

export interface Notebook {
  id: string;
  title: string;
  description: string;
  createdAt: Date;
  lastModified: Date;
  reports: string[];
  charts: string[];
  analyses: string[];
}

export interface Report {
  id: string;
  title: string;
  description: string;
  type: 'dashboard' | 'analysis' | 'comparison' | 'trend';
  sections: ReportSection[];
  createdAt: Date;
  lastModified: Date;
  isTemplate?: boolean;
}

export interface ReportSection {
  id: string;
  type: 'text' | 'chart' | 'table' | 'metric';
  title: string;
  content: any;
  position: { x: number; y: number; width: number; height: number };
}

export interface Chart {
  id: string;
  title: string;
  description: string;
  type: 'bar' | 'line' | 'pie' | 'scatter' | 'area' | 'heatmap';
  data: any[];
  config: ChartConfig;
  createdAt: Date;
  lastModified: Date;
}

export interface ChartConfig {
  xAxis: string;
  yAxis: string;
  groupBy?: string;
  colors: string[];
  showLegend: boolean;
  showGrid: boolean;
  title: string;
  subtitle?: string;
}

export interface Analysis {
  id: string;
  title: string;
  description: string;
  type: 'trend' | 'correlation' | 'prediction' | 'anomaly' | 'segmentation';
  status: 'draft' | 'running' | 'completed' | 'failed';
  results?: AnalysisResult[];
  createdAt: Date;
  lastModified: Date;
  progress?: number;
}

export interface AnalysisResult {
  id: string;
  type: 'insight' | 'recommendation' | 'warning' | 'opportunity';
  title: string;
  description: string;
  confidence: number;
  impact: 'low' | 'medium' | 'high';
  data?: any;
}

type NotebookAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | undefined }
  | { type: 'SET_UNSAVED_CHANGES'; payload: boolean }
  | { type: 'SET_CURRENT_NOTEBOOK'; payload: Notebook | undefined }
  | { type: 'ADD_REPORT'; payload: Report }
  | { type: 'UPDATE_REPORT'; payload: Report }
  | { type: 'DELETE_REPORT'; payload: string }
  | { type: 'SET_CURRENT_REPORT'; payload: Report | undefined }
  | { type: 'ADD_CHART'; payload: Chart }
  | { type: 'UPDATE_CHART'; payload: Chart }
  | { type: 'DELETE_CHART'; payload: string }
  | { type: 'SET_SELECTED_CHART'; payload: Chart | undefined }
  | { type: 'ADD_ANALYSIS'; payload: Analysis }
  | { type: 'UPDATE_ANALYSIS'; payload: Analysis }
  | { type: 'DELETE_ANALYSIS'; payload: string }
  | { type: 'SET_CURRENT_ANALYSIS'; payload: Analysis | undefined };

const initialState: NotebookState = {
  reports: [],
  charts: [],
  analyses: [],
  isLoading: false,
  hasUnsavedChanges: false
};

function notebookReducer(state: NotebookState, action: NotebookAction): NotebookState {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    
    case 'SET_UNSAVED_CHANGES':
      return { ...state, hasUnsavedChanges: action.payload };
    
    case 'SET_CURRENT_NOTEBOOK':
      return { ...state, currentNotebook: action.payload };
    
    case 'ADD_REPORT':
      return {
        ...state,
        reports: [...state.reports, action.payload],
        hasUnsavedChanges: true
      };
    
    case 'UPDATE_REPORT':
      return {
        ...state,
        reports: state.reports.map(r => r.id === action.payload.id ? action.payload : r),
        currentReport: state.currentReport?.id === action.payload.id ? action.payload : state.currentReport,
        hasUnsavedChanges: true
      };
    
    case 'DELETE_REPORT':
      return {
        ...state,
        reports: state.reports.filter(r => r.id !== action.payload),
        currentReport: state.currentReport?.id === action.payload ? undefined : state.currentReport,
        hasUnsavedChanges: true
      };
    
    case 'SET_CURRENT_REPORT':
      return { ...state, currentReport: action.payload };
    
    case 'ADD_CHART':
      return {
        ...state,
        charts: [...state.charts, action.payload],
        hasUnsavedChanges: true
      };
    
    case 'UPDATE_CHART':
      return {
        ...state,
        charts: state.charts.map(c => c.id === action.payload.id ? action.payload : c),
        selectedChart: state.selectedChart?.id === action.payload.id ? action.payload : state.selectedChart,
        hasUnsavedChanges: true
      };
    
    case 'DELETE_CHART':
      return {
        ...state,
        charts: state.charts.filter(c => c.id !== action.payload),
        selectedChart: state.selectedChart?.id === action.payload ? undefined : state.selectedChart,
        hasUnsavedChanges: true
      };
    
    case 'SET_SELECTED_CHART':
      return { ...state, selectedChart: action.payload };
    
    case 'ADD_ANALYSIS':
      return {
        ...state,
        analyses: [...state.analyses, action.payload],
        hasUnsavedChanges: true
      };
    
    case 'UPDATE_ANALYSIS':
      return {
        ...state,
        analyses: state.analyses.map(a => a.id === action.payload.id ? action.payload : a),
        currentAnalysis: state.currentAnalysis?.id === action.payload.id ? action.payload : state.currentAnalysis,
        hasUnsavedChanges: true
      };
    
    case 'DELETE_ANALYSIS':
      return {
        ...state,
        analyses: state.analyses.filter(a => a.id !== action.payload),
        currentAnalysis: state.currentAnalysis?.id === action.payload ? undefined : state.currentAnalysis,
        hasUnsavedChanges: true
      };
    
    case 'SET_CURRENT_ANALYSIS':
      return { ...state, currentAnalysis: action.payload };
    
    default:
      return state;
  }
}

export function useNotebookState(initialData?: Partial<NotebookState>) {
  const [state, dispatch] = useReducer(notebookReducer, {
    ...initialState,
    ...initialData
  });

  const actions = {
    // Notebook actions
    createNewNotebook: useCallback(() => {
      const newNotebook: Notebook = {
        id: `notebook-${Date.now()}`,
        title: 'New Notebook',
        description: 'Bangkok F&B Analysis Notebook',
        createdAt: new Date(),
        lastModified: new Date(),
        reports: [],
        charts: [],
        analyses: []
      };
      dispatch({ type: 'SET_CURRENT_NOTEBOOK', payload: newNotebook });
    }, []),

    saveNotebook: useCallback(() => {
      dispatch({ type: 'SET_LOADING', payload: true });
      // Simulate save operation
      setTimeout(() => {
        dispatch({ type: 'SET_UNSAVED_CHANGES', payload: false });
        dispatch({ type: 'SET_LOADING', payload: false });
      }, 1000);
    }, []),

    exportNotebook: useCallback(() => {
      const exportData = {
        notebook: state.currentNotebook,
        reports: state.reports,
        charts: state.charts,
        analyses: state.analyses,
        exportedAt: new Date().toISOString()
      };
      
      const blob = new Blob([JSON.stringify(exportData, null, 2)], {
        type: 'application/json'
      });
      
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `bitebase-notebook-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, [state]),

    shareNotebook: useCallback(() => {
      // Implement sharing logic
      console.log('Sharing notebook:', state.currentNotebook?.title);
    }, [state.currentNotebook]),

    // Report actions
    createReport: useCallback((template?: Partial<Report>) => {
      const newReport: Report = {
        id: `report-${Date.now()}`,
        title: template?.title || 'New Report',
        description: template?.description || 'Bangkok F&B Analysis Report',
        type: template?.type || 'dashboard',
        sections: template?.sections || [],
        createdAt: new Date(),
        lastModified: new Date()
      };
      dispatch({ type: 'ADD_REPORT', payload: newReport });
      dispatch({ type: 'SET_CURRENT_REPORT', payload: newReport });
    }, []),

    updateCurrentReport: useCallback((report: Report) => {
      dispatch({ type: 'UPDATE_REPORT', payload: { ...report, lastModified: new Date() } });
    }, []),

    deleteReport: useCallback((reportId: string) => {
      dispatch({ type: 'DELETE_REPORT', payload: reportId });
    }, []),

    duplicateReport: useCallback((reportId: string) => {
      const report = state.reports.find(r => r.id === reportId);
      if (report) {
        const duplicated: Report = {
          ...report,
          id: `report-${Date.now()}`,
          title: `${report.title} (Copy)`,
          createdAt: new Date(),
          lastModified: new Date()
        };
        dispatch({ type: 'ADD_REPORT', payload: duplicated });
      }
    }, [state.reports]),

    // Chart actions
    createChart: useCallback((type: Chart['type']) => {
      const newChart: Chart = {
        id: `chart-${Date.now()}`,
        title: `New ${type.charAt(0).toUpperCase() + type.slice(1)} Chart`,
        description: 'Bangkok F&B data visualization',
        type,
        data: [],
        config: {
          xAxis: '',
          yAxis: '',
          colors: ['#3b82f6', '#10b981', '#f59e0b', '#ef4444'],
          showLegend: true,
          showGrid: true,
          title: `New ${type} Chart`
        },
        createdAt: new Date(),
        lastModified: new Date()
      };
      dispatch({ type: 'ADD_CHART', payload: newChart });
      dispatch({ type: 'SET_SELECTED_CHART', payload: newChart });
    }, []),

    selectChart: useCallback((chart: Chart) => {
      dispatch({ type: 'SET_SELECTED_CHART', payload: chart });
    }, []),

    updateChart: useCallback((chart: Chart) => {
      dispatch({ type: 'UPDATE_CHART', payload: { ...chart, lastModified: new Date() } });
    }, []),

    deleteChart: useCallback((chartId: string) => {
      dispatch({ type: 'DELETE_CHART', payload: chartId });
    }, []),

    // Analysis actions
    createAnalysis: useCallback((type: Analysis['type']) => {
      const newAnalysis: Analysis = {
        id: `analysis-${Date.now()}`,
        title: `New ${type.charAt(0).toUpperCase() + type.slice(1)} Analysis`,
        description: 'AI-powered analysis of Bangkok F&B data',
        type,
        status: 'draft',
        createdAt: new Date(),
        lastModified: new Date()
      };
      dispatch({ type: 'ADD_ANALYSIS', payload: newAnalysis });
      dispatch({ type: 'SET_CURRENT_ANALYSIS', payload: newAnalysis });
    }, []),

    updateAnalysis: useCallback((analysis: Analysis) => {
      dispatch({ type: 'UPDATE_ANALYSIS', payload: { ...analysis, lastModified: new Date() } });
    }, []),

    deleteAnalysis: useCallback((analysisId: string) => {
      dispatch({ type: 'DELETE_ANALYSIS', payload: analysisId });
    }, [])
  };

  return { state, actions };
}