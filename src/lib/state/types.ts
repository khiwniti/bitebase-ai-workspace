// Core state types for BiteBase Intelligence
import { ChatMessage } from '@/components/chat/ChatMessage';

// Chat State
export interface ChatState {
  messages: ChatMessage[];
  isLoading: boolean;
  error: string | null;
  currentModel: string;
  settings: {
    temperature: number;
    maxTokens: number;
    streamingEnabled: boolean;
  };
}

// Lab Workspace State
export interface LabState {
  activeDataset: string | null;
  datasets: Dataset[];
  tables: DataTable[];
  workflows: Workflow[];
  activeView: 'data' | 'workflows' | 'research';
  selectedRows: string[];
  filters: Filter[];
  sortConfig: SortConfig | null;
}

export interface Dataset {
  id: string;
  name: string;
  description?: string;
  source: 'upload' | 'scraping' | 'api' | 'manual';
  rowCount: number;
  columnCount: number;
  lastUpdated: Date;
  schema: DataSchema;
  metadata: Record<string, any>;
}

export interface DataTable {
  id: string;
  datasetId: string;
  name: string;
  columns: DataColumn[];
  rows: DataRow[];
  pagination: {
    page: number;
    pageSize: number;
    totalRows: number;
  };
}

export interface DataColumn {
  id: string;
  name: string;
  type: 'string' | 'number' | 'date' | 'boolean' | 'currency' | 'percentage';
  nullable: boolean;
  unique: boolean;
  description?: string;
  format?: string;
}

export interface DataRow {
  id: string;
  values: Record<string, any>;
  metadata?: {
    source?: string;
    confidence?: number;
    lastUpdated?: Date;
  };
}

export interface DataSchema {
  columns: DataColumn[];
  primaryKey?: string;
  indexes: string[];
  relationships: Relationship[];
}

export interface Relationship {
  type: 'one-to-one' | 'one-to-many' | 'many-to-many';
  fromColumn: string;
  toTable: string;
  toColumn: string;
}

export interface Workflow {
  id: string;
  name: string;
  description?: string;
  steps: WorkflowStep[];
  status: 'draft' | 'running' | 'completed' | 'failed';
  lastRun?: Date;
  results?: any;
}

export interface WorkflowStep {
  id: string;
  type: 'scrape' | 'transform' | 'analyze' | 'export';
  config: Record<string, any>;
  status: 'pending' | 'running' | 'completed' | 'failed';
  output?: any;
}

export interface Filter {
  id: string;
  column: string;
  operator: 'equals' | 'contains' | 'startsWith' | 'endsWith' | 'greaterThan' | 'lessThan' | 'between' | 'in' | 'notIn';
  value: any;
  enabled: boolean;
}

export interface SortConfig {
  column: string;
  direction: 'asc' | 'desc';
}

// Notebook Workspace State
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

export interface Report {
  id: string;
  name: string;
  description?: string;
  sections: ReportSection[];
  layout: ReportLayout;
  filters: Filter[];
  dateRange: DateRange;
  lastUpdated: Date;
  isPublic: boolean;
  tags: string[];
}

export interface ReportSection {
  id: string;
  type: 'text' | 'chart' | 'table' | 'metric' | 'image';
  title?: string;
  content: any;
  position: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  config: Record<string, any>;
}

export interface ReportLayout {
  type: 'grid' | 'flow' | 'dashboard';
  columns: number;
  gap: number;
  padding: number;
}

export interface Chart {
  id: string;
  name: string;
  type: 'bar' | 'line' | 'pie' | 'scatter' | 'area' | 'heatmap' | 'treemap';
  dataSource: string;
  config: ChartConfig;
  data: any[];
  lastUpdated: Date;
}

export interface ChartConfig {
  xAxis: AxisConfig;
  yAxis: AxisConfig;
  series: SeriesConfig[];
  colors: string[];
  legend: LegendConfig;
  tooltip: TooltipConfig;
  responsive: boolean;
}

export interface AxisConfig {
  field: string;
  label?: string;
  type: 'category' | 'value' | 'time';
  format?: string;
  min?: number;
  max?: number;
}

export interface SeriesConfig {
  field: string;
  name?: string;
  type?: string;
  color?: string;
  aggregation?: 'sum' | 'avg' | 'count' | 'min' | 'max';
}

export interface LegendConfig {
  show: boolean;
  position: 'top' | 'bottom' | 'left' | 'right';
}

export interface TooltipConfig {
  show: boolean;
  format?: string;
}

export interface AnalyticsConfig {
  framework: '4ps' | 'custom';
  metrics: Metric[];
  kpis: KPI[];
  benchmarks: Benchmark[];
}

export interface Metric {
  id: string;
  name: string;
  formula: string;
  unit: string;
  category: 'product' | 'place' | 'price' | 'promotion' | 'custom';
  description?: string;
}

export interface KPI {
  id: string;
  name: string;
  value: number;
  target?: number;
  trend: 'up' | 'down' | 'stable';
  change: number;
  period: string;
}

export interface Benchmark {
  id: string;
  name: string;
  value: number;
  source: string;
  category: string;
  lastUpdated: Date;
}

export interface ReportTemplate {
  id: string;
  name: string;
  description?: string;
  category: 'revenue' | 'menu' | 'customer' | 'location' | 'competition' | 'custom';
  sections: Omit<ReportSection, 'id'>[];
  defaultFilters: Filter[];
  tags: string[];
}

export interface DateRange {
  start: Date;
  end: Date;
  preset?: 'today' | 'yesterday' | 'last7days' | 'last30days' | 'thisMonth' | 'lastMonth' | 'thisYear' | 'custom';
}

// Application State
export interface AppState {
  user: UserState | null;
  ui: UIState;
  settings: AppSettings;
}

export interface UserState {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role: 'admin' | 'analyst' | 'viewer';
  preferences: UserPreferences;
  subscription: {
    plan: 'free' | 'pro' | 'enterprise';
    expiresAt?: Date;
    features: string[];
  };
}

export interface UserPreferences {
  theme: 'light' | 'dark' | 'system';
  language: 'en' | 'th';
  currency: 'THB' | 'USD';
  timezone: string;
  notifications: {
    email: boolean;
    push: boolean;
    reports: boolean;
  };
}

export interface UIState {
  mode: 'lab' | 'notebook';
  chatSidebarOpen: boolean;
  sidebarCollapsed: boolean;
  activeWorkspace: string | null;
  loading: boolean;
  notifications: Notification[];
  modals: Modal[];
}

export interface Notification {
  id: string;
  type: 'info' | 'success' | 'warning' | 'error';
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
  actions?: NotificationAction[];
}

export interface NotificationAction {
  label: string;
  action: string;
  primary?: boolean;
}

export interface Modal {
  id: string;
  type: string;
  props: Record<string, any>;
  closable: boolean;
}

export interface AppSettings {
  apiEndpoint: string;
  wsEndpoint: string;
  maxChatHistory: number;
  autoSave: boolean;
  autoSaveInterval: number;
  dataRetention: number;
  performance: {
    virtualScrolling: boolean;
    chartAnimations: boolean;
    realtimeUpdates: boolean;
  };
}

// Unified BiteBase State
export interface BiteBaseState {
  chat: ChatState;
  lab: LabState;
  notebook: NotebookState;
  app: AppState;
  version: string;
  lastUpdated: Date;
  sessionId: string;
}

// State Actions
export type StateAction = 
  | ChatAction
  | LabAction
  | NotebookAction
  | AppAction;

export type ChatAction =
  | { type: 'CHAT_ADD_MESSAGE'; payload: ChatMessage }
  | { type: 'CHAT_UPDATE_MESSAGE'; payload: { id: string; updates: Partial<ChatMessage> } }
  | { type: 'CHAT_REMOVE_MESSAGE'; payload: string }
  | { type: 'CHAT_CLEAR_MESSAGES' }
  | { type: 'CHAT_SET_LOADING'; payload: boolean }
  | { type: 'CHAT_SET_ERROR'; payload: string | null }
  | { type: 'CHAT_UPDATE_SETTINGS'; payload: Partial<ChatState['settings']> };

export type LabAction =
  | { type: 'LAB_SET_ACTIVE_DATASET'; payload: string | null }
  | { type: 'LAB_ADD_DATASET'; payload: Dataset }
  | { type: 'LAB_UPDATE_DATASET'; payload: { id: string; updates: Partial<Dataset> } }
  | { type: 'LAB_REMOVE_DATASET'; payload: string }
  | { type: 'LAB_SET_ACTIVE_VIEW'; payload: LabState['activeView'] }
  | { type: 'LAB_UPDATE_TABLE'; payload: { id: string; updates: Partial<DataTable> } }
  | { type: 'LAB_ADD_FILTER'; payload: Filter }
  | { type: 'LAB_REMOVE_FILTER'; payload: string }
  | { type: 'LAB_SET_SORT'; payload: SortConfig | null }
  | { type: 'LAB_SELECT_ROWS'; payload: string[] };

export type NotebookAction =
  | { type: 'NOTEBOOK_SET_CURRENT_NOTEBOOK'; payload: Notebook | undefined }
  | { type: 'NOTEBOOK_ADD_REPORT'; payload: Report }
  | { type: 'NOTEBOOK_UPDATE_REPORT'; payload: Report }
  | { type: 'NOTEBOOK_DELETE_REPORT'; payload: string }
  | { type: 'NOTEBOOK_SET_CURRENT_REPORT'; payload: Report | undefined }
  | { type: 'NOTEBOOK_ADD_CHART'; payload: Chart }
  | { type: 'NOTEBOOK_UPDATE_CHART'; payload: Chart }
  | { type: 'NOTEBOOK_DELETE_CHART'; payload: string }
  | { type: 'NOTEBOOK_SET_SELECTED_CHART'; payload: Chart | undefined }
  | { type: 'NOTEBOOK_ADD_ANALYSIS'; payload: Analysis }
  | { type: 'NOTEBOOK_UPDATE_ANALYSIS'; payload: Analysis }
  | { type: 'NOTEBOOK_DELETE_ANALYSIS'; payload: string }
  | { type: 'NOTEBOOK_SET_CURRENT_ANALYSIS'; payload: Analysis | undefined }
  | { type: 'NOTEBOOK_SET_LOADING'; payload: boolean }
  | { type: 'NOTEBOOK_SET_UNSAVED_CHANGES'; payload: boolean }
  | { type: 'NOTEBOOK_SET_ERROR'; payload: string | undefined }
  | { type: 'NOTEBOOK_UPDATE_STATE'; payload: Partial<NotebookState> };

export type AppAction =
  | { type: 'APP_SET_MODE'; payload: UIState['mode'] }
  | { type: 'APP_TOGGLE_CHAT_SIDEBAR' }
  | { type: 'APP_TOGGLE_SIDEBAR' }
  | { type: 'APP_SET_LOADING'; payload: boolean }
  | { type: 'APP_ADD_NOTIFICATION'; payload: Notification }
  | { type: 'APP_REMOVE_NOTIFICATION'; payload: string }
  | { type: 'APP_OPEN_MODAL'; payload: Modal }
  | { type: 'APP_CLOSE_MODAL'; payload: string }
  | { type: 'APP_SET_USER'; payload: UserState | null };

// State Validation
export interface StateValidationResult {
  valid: boolean;
  errors: StateValidationError[];
}

export interface StateValidationError {
  path: string;
  message: string;
  code: string;
}

// State Serialization
export interface SerializedState {
  data: string;
  version: string;
  timestamp: Date;
  checksum: string;
}

// State Synchronization
export interface StateSyncEvent {
  type: 'state_update' | 'state_reset' | 'state_conflict';
  payload: any;
  timestamp: Date;
  source: 'local' | 'remote';
  sessionId: string;
}