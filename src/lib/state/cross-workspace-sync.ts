/**
 * Cross-Workspace State Synchronization for BiteBase Intelligence
 * Handles bidirectional sync between Lab and Notebook workspaces
 */

import {
  BiteBaseState,
  LabState,
  NotebookState,
  CrossWorkspaceSync,
  WorkspaceSyncRule,
  Dataset,
  Report,
  Chart,
  Analysis,
  StateAction
} from './types';
import { StateSerializer, StateDiffer } from './serialization';

export interface CrossWorkspaceSyncConfig {
  enabled: boolean;
  debounceInterval: number;
  maxSyncHistory: number;
  autoSyncRules: WorkspaceSyncRule[];
  conflictResolution: 'lab_wins' | 'notebook_wins' | 'timestamp_wins' | 'manual';
}

export type SyncEventHandler = (event: CrossWorkspaceSyncEvent) => void;

export interface CrossWorkspaceSyncEvent {
  type: 'sync_started' | 'sync_completed' | 'sync_failed' | 'conflict_detected' | 'rule_triggered';
  sourceWorkspace: 'lab' | 'notebook';
  targetWorkspace: 'lab' | 'notebook';
  ruleId: string;
  data: any;
  timestamp: Date;
  error?: string;
}

export interface SyncHistoryEntry {
  timestamp: Date;
  sourceWorkspace: 'lab' | 'notebook';
  targetWorkspace: 'lab' | 'notebook';
  ruleId: string;
  sourceData: any;
  targetData: any;
  success: boolean;
  error?: string;
}

/**
 * Manages cross-workspace state synchronization
 */
export class CrossWorkspaceSynchronizer {
  private config: CrossWorkspaceSyncConfig;
  private syncRules: Map<string, WorkspaceSyncRule> = new Map();
  private eventHandlers: Set<SyncEventHandler> = new Set();
  private syncHistory: SyncHistoryEntry[] = [];
  private debounceTimers: Map<string, NodeJS.Timeout> = new Map();
  private activeSyncs: Set<string> = new Set();

  constructor(config: CrossWorkspaceSyncConfig) {
    this.config = config;
    this.initializeDefaultRules();
    config.autoSyncRules.forEach(rule => this.addSyncRule(rule));
  }

  /**
   * Add a synchronization rule
   */
  addSyncRule(rule: WorkspaceSyncRule): void {
    this.syncRules.set(rule.id, rule);
  }

  /**
   * Remove a synchronization rule
   */
  removeSyncRule(ruleId: string): void {
    this.syncRules.delete(ruleId);
    this.clearDebounceTimer(ruleId);
  }

  /**
   * Get all sync rules
   */
  getSyncRules(): WorkspaceSyncRule[] {
    return Array.from(this.syncRules.values());
  }

  /**
   * Subscribe to sync events
   */
  subscribe(handler: SyncEventHandler): () => void {
    this.eventHandlers.add(handler);
    return () => this.eventHandlers.delete(handler);
  }

  /**
   * Synchronize data between workspaces based on rules
   */
  async synchronize(
    currentState: BiteBaseState,
    action: StateAction,
    targetWorkspace?: 'lab' | 'notebook'
  ): Promise<Partial<BiteBaseState> | null> {
    if (!this.config.enabled) {
      return null;
    }

    const sourceWorkspace = this.getActionWorkspace(action);
    if (!sourceWorkspace) {
      return null;
    }

    const applicableRules = this.getApplicableRules(
      action,
      sourceWorkspace,
      targetWorkspace
    );

    if (applicableRules.length === 0) {
      return null;
    }

    const updates: Partial<BiteBaseState> = {};

    for (const rule of applicableRules) {
      try {
        const syncUpdate = await this.applySyncRule(
          rule,
          currentState,
          action,
          sourceWorkspace
        );

        if (syncUpdate) {
          // Merge updates
          this.mergeUpdates(updates, syncUpdate);
        }
      } catch (error) {
        console.error(`Sync rule ${rule.id} failed:`, error);
        this.emitSyncEvent({
          type: 'sync_failed',
          sourceWorkspace,
          targetWorkspace: rule.targetWorkspace,
          ruleId: rule.id,
          data: action,
          timestamp: new Date(),
          error: error instanceof Error ? error.message : 'Unknown error'
        });
      }
    }

    return Object.keys(updates).length > 0 ? updates : null;
  }

  /**
   * Manual sync between specific datasets and reports
   */
  async syncDatasetToReport(
    dataset: Dataset,
    reportId: string,
    state: BiteBaseState
  ): Promise<Partial<NotebookState> | null> {
    const report = state.notebook.reports.find(r => r.id === reportId);
    if (!report) {
      return null;
    }

    const updatedReport: Report = {
      ...report,
      lastUpdated: new Date(),
      filters: this.syncFiltersFromDataset(dataset, report.filters)
    };

    // Update charts that use this dataset
    const updatedCharts = state.notebook.charts
      .filter(chart => chart.dataSource === dataset.id)
      .map(chart => ({
        ...chart,
        data: this.transformDatasetForChart(dataset, chart),
        lastUpdated: new Date()
      }));

    return {
      reports: state.notebook.reports.map(r =>
        r.id === reportId ? updatedReport : r
      ),
      charts: state.notebook.charts.map(c => {
        const updated = updatedCharts.find(uc => uc.id === c.id);
        return updated || c;
      })
    };
  }

  /**
   * Sync analysis results from Notebook to Lab insights
   */
  async syncAnalysisToLabInsights(
    analysis: Analysis,
    state: BiteBaseState
  ): Promise<Partial<LabState> | null> {
    if (!analysis.results || analysis.status !== 'completed') {
      return null;
    }

    // Convert analysis results to Lab workflow results
    const workflowUpdate = this.convertAnalysisToWorkflow(analysis);

    if (!workflowUpdate) {
      return null;
    }

    const existingWorkflow = state.lab.workflows.find(w =>
      w.name.includes(analysis.title) || w.id === analysis.id
    );

    if (existingWorkflow) {
      return {
        workflows: state.lab.workflows.map(w =>
          w.id === existingWorkflow.id
            ? { ...w, ...workflowUpdate, lastRun: new Date() }
            : w
        )
      };
    } else {
      // Create new workflow from analysis
      const newWorkflow = {
        id: `workflow_${analysis.id}`,
        name: `Workflow: ${analysis.title}`,
        description: `Auto-generated from analysis: ${analysis.description}`,
        steps: this.convertAnalysisToWorkflowSteps(analysis),
        status: 'completed' as const,
        lastRun: new Date(),
        results: analysis.results
      };

      return {
        workflows: [...state.lab.workflows, newWorkflow]
      };
    }
  }

  /**
   * Bidirectional sync of filters between Lab and Notebook
   */
  syncFilters(
    sourceWorkspace: 'lab' | 'notebook',
    targetWorkspace: 'lab' | 'notebook',
    state: BiteBaseState
  ): Partial<BiteBaseState> | null {
    const sourceFilters = sourceWorkspace === 'lab'
      ? state.lab.filters
      : state.notebook.currentReport?.filters || [];

    const targetFilters = this.transformFiltersForWorkspace(
      sourceFilters,
      targetWorkspace,
      state
    );

    if (targetWorkspace === 'lab') {
      return {
        lab: {
          ...state.lab,
          filters: targetFilters
        }
      };
    } else {
      if (!state.notebook.currentReport) {
        return null;
      }

      return {
        notebook: {
          ...state.notebook,
          currentReport: {
            ...state.notebook.currentReport,
            filters: targetFilters
          }
        }
      };
    }
  }

  /**
   * Get sync history
   */
  getSyncHistory(): SyncHistoryEntry[] {
    return [...this.syncHistory];
  }

  /**
   * Clear sync history
   */
  clearSyncHistory(): void {
    this.syncHistory = [];
  }

  // Private methods

  private initializeDefaultRules(): void {
    const defaultRules: WorkspaceSyncRule[] = [
      // Dataset updates trigger chart updates in Notebook
      {
        id: 'dataset_to_charts',
        sourceWorkspace: 'lab',
        targetWorkspace: 'notebook',
        sourceFields: ['lab.datasets'],
        targetFields: ['notebook.charts'],
        syncMode: 'debounced',
        enabled: true,
        transformFunction: this.transformDatasetToCharts.bind(this)
      },

      // Filter changes sync bidirectionally
      {
        id: 'filters_bidirectional',
        sourceWorkspace: 'lab',
        targetWorkspace: 'notebook',
        sourceFields: ['lab.filters'],
        targetFields: ['notebook.currentReport.filters'],
        syncMode: 'immediate',
        enabled: true,
        transformFunction: this.transformFiltersForWorkspace.bind(this)
      },

      // Analysis results create Lab workflows
      {
        id: 'analysis_to_workflows',
        sourceWorkspace: 'notebook',
        targetWorkspace: 'lab',
        sourceFields: ['notebook.analyses'],
        targetFields: ['lab.workflows'],
        syncMode: 'debounced',
        enabled: true,
        transformFunction: this.convertAnalysisToWorkflow.bind(this)
      },

      // Selected data in Lab updates current report context
      {
        id: 'selection_to_context',
        sourceWorkspace: 'lab',
        targetWorkspace: 'notebook',
        sourceFields: ['lab.selectedRows', 'lab.activeDataset'],
        targetFields: ['notebook.currentReport.sections'],
        syncMode: 'immediate',
        enabled: true,
        transformFunction: this.transformSelectionToContext.bind(this)
      }
    ];

    defaultRules.forEach(rule => this.addSyncRule(rule));
  }

  private getActionWorkspace(action: StateAction): 'lab' | 'notebook' | null {
    if (action.type.startsWith('LAB_')) {
      return 'lab';
    } else if (action.type.startsWith('NOTEBOOK_')) {
      return 'notebook';
    }
    return null;
  }

  private getApplicableRules(
    action: StateAction,
    sourceWorkspace: 'lab' | 'notebook',
    targetWorkspace?: 'lab' | 'notebook'
  ): WorkspaceSyncRule[] {
    return Array.from(this.syncRules.values()).filter(rule => {
      if (!rule.enabled) return false;
      if (rule.sourceWorkspace !== sourceWorkspace) return false;
      if (targetWorkspace && rule.targetWorkspace !== targetWorkspace) return false;

      // Check if action affects the source fields
      return this.actionAffectsFields(action, rule.sourceFields);
    });
  }

  private actionAffectsFields(action: StateAction, fields: string[]): boolean {
    // Simple field matching - could be more sophisticated
    const actionType = action.type.toLowerCase();

    return fields.some(field => {
      const fieldParts = field.toLowerCase().split('.');
      return fieldParts.some(part => actionType.includes(part));
    });
  }

  private async applySyncRule(
    rule: WorkspaceSyncRule,
    state: BiteBaseState,
    action: StateAction,
    sourceWorkspace: 'lab' | 'notebook'
  ): Promise<Partial<BiteBaseState> | null> {
    const syncKey = `${rule.id}_${Date.now()}`;

    if (rule.syncMode === 'debounced') {
      return this.debounceSync(rule, state, action, sourceWorkspace, syncKey);
    } else {
      return this.executeSync(rule, state, action, sourceWorkspace, syncKey);
    }
  }

  private debounceSync(
    rule: WorkspaceSyncRule,
    state: BiteBaseState,
    action: StateAction,
    sourceWorkspace: 'lab' | 'notebook',
    syncKey: string
  ): Promise<Partial<BiteBaseState> | null> {
    return new Promise((resolve) => {
      this.clearDebounceTimer(rule.id);

      const timer = setTimeout(async () => {
        const result = await this.executeSync(rule, state, action, sourceWorkspace, syncKey);
        resolve(result);
      }, this.config.debounceInterval);

      this.debounceTimers.set(rule.id, timer);
    });
  }

  private async executeSync(
    rule: WorkspaceSyncRule,
    state: BiteBaseState,
    action: StateAction,
    sourceWorkspace: 'lab' | 'notebook',
    syncKey: string
  ): Promise<Partial<BiteBaseState> | null> {
    if (this.activeSyncs.has(syncKey)) {
      return null; // Prevent duplicate syncs
    }

    this.activeSyncs.add(syncKey);

    try {
      this.emitSyncEvent({
        type: 'sync_started',
        sourceWorkspace,
        targetWorkspace: rule.targetWorkspace,
        ruleId: rule.id,
        data: action,
        timestamp: new Date()
      });

      const sourceData = this.extractSourceData(state, rule.sourceFields, sourceWorkspace);
      let targetData = sourceData;

      // Apply transformation if provided
      if (rule.transformFunction) {
        targetData = rule.transformFunction(sourceData, state, action);
      }

      if (!targetData) {
        return null;
      }

      const updates = this.createTargetUpdates(
        targetData,
        rule.targetFields,
        rule.targetWorkspace
      );

      this.addToSyncHistory({
        timestamp: new Date(),
        sourceWorkspace,
        targetWorkspace: rule.targetWorkspace,
        ruleId: rule.id,
        sourceData,
        targetData,
        success: true
      });

      this.emitSyncEvent({
        type: 'sync_completed',
        sourceWorkspace,
        targetWorkspace: rule.targetWorkspace,
        ruleId: rule.id,
        data: updates,
        timestamp: new Date()
      });

      return updates;
    } catch (error) {
      this.addToSyncHistory({
        timestamp: new Date(),
        sourceWorkspace,
        targetWorkspace: rule.targetWorkspace,
        ruleId: rule.id,
        sourceData: null,
        targetData: null,
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      });

      throw error;
    } finally {
      this.activeSyncs.delete(syncKey);
    }
  }

  private extractSourceData(
    state: BiteBaseState,
    sourceFields: string[],
    workspace: 'lab' | 'notebook'
  ): any {
    const data: any = {};

    sourceFields.forEach(field => {
      const value = this.getNestedValue(state, field);
      if (value !== undefined) {
        data[field] = value;
      }
    });

    return data;
  }

  private getNestedValue(obj: any, path: string): any {
    return path.split('.').reduce((current, key) => {
      return current && current[key] !== undefined ? current[key] : undefined;
    }, obj);
  }

  private createTargetUpdates(
    data: any,
    targetFields: string[],
    targetWorkspace: 'lab' | 'notebook'
  ): Partial<BiteBaseState> {
    const updates: any = {};

    targetFields.forEach(field => {
      const fieldParts = field.split('.');
      const workspaceKey = fieldParts[0];

      if (workspaceKey !== targetWorkspace) {
        return;
      }

      if (!updates[workspaceKey]) {
        updates[workspaceKey] = {};
      }

      this.setNestedValue(updates[workspaceKey], fieldParts.slice(1), data[field]);
    });

    return updates;
  }

  private setNestedValue(obj: any, path: string[], value: any): void {
    const lastKey = path.pop()!;
    const target = path.reduce((current, key) => {
      if (!current[key]) {
        current[key] = {};
      }
      return current[key];
    }, obj);

    target[lastKey] = value;
  }

  private transformDatasetToCharts(sourceData: any, state: BiteBaseState): any {
    // Transform Lab dataset changes to Notebook chart updates
    const datasets = sourceData['lab.datasets'] || [];
    const charts = state.notebook.charts;

    return charts.map(chart => {
      const dataset = datasets.find((d: Dataset) => d.id === chart.dataSource);
      if (dataset) {
        return {
          ...chart,
          data: this.transformDatasetForChart(dataset, chart),
          lastUpdated: new Date()
        };
      }
      return chart;
    });
  }

  private transformDatasetForChart(dataset: Dataset, chart: Chart): any[] {
    // Transform dataset data for chart consumption
    // This is a simplified implementation
    if (!dataset.schema || !dataset.schema.columns) {
      return [];
    }

    const xField = chart.config.xAxis.field;
    const yFields = chart.config.series.map(s => s.field);

    // Generate sample data based on schema
    return Array.from({ length: 10 }, (_, i) => {
      const row: any = {};

      dataset.schema.columns.forEach(column => {
        if (column.name === xField) {
          row[column.name] = `Item ${i + 1}`;
        } else if (yFields.includes(column.name)) {
          row[column.name] = Math.floor(Math.random() * 100) + 1;
        }
      });

      return row;
    });
  }

  private transformFiltersForWorkspace(
    filters: any[],
    targetWorkspace: 'lab' | 'notebook',
    state: BiteBaseState
  ): any[] {
    // Transform filters between workspace contexts
    return filters.map(filter => ({
      ...filter,
      id: `${targetWorkspace}_${filter.id}`,
      // Adjust field names for target workspace context
      column: this.mapColumnForWorkspace(filter.column, targetWorkspace, state)
    }));
  }

  private mapColumnForWorkspace(
    column: string,
    workspace: 'lab' | 'notebook',
    state: BiteBaseState
  ): string {
    // Map column names between Lab and Notebook contexts
    // This would be more sophisticated in a real implementation
    return column;
  }

  private syncFiltersFromDataset(dataset: Dataset, existingFilters: any[]): any[] {
    // Sync filters based on dataset schema changes
    return existingFilters.filter(filter => {
      return dataset.schema.columns.some(col => col.name === filter.column);
    });
  }

  private convertAnalysisToWorkflow(analysis: Analysis): any {
    if (!analysis.results) return null;

    return {
      results: analysis.results,
      status: 'completed',
      lastRun: new Date()
    };
  }

  private convertAnalysisToWorkflowSteps(analysis: Analysis): any[] {
    return [
      {
        id: 'analysis_step',
        type: 'analyze',
        config: {
          analysisType: analysis.type,
          title: analysis.title
        },
        status: 'completed',
        output: analysis.results
      }
    ];
  }

  private transformSelectionToContext(sourceData: any, state: BiteBaseState): any {
    const selectedRows = sourceData['lab.selectedRows'] || [];
    const activeDataset = sourceData['lab.activeDataset'];

    if (!selectedRows.length || !activeDataset) {
      return null;
    }

    // Create context section for current report
    return {
      id: 'selection_context',
      type: 'text',
      title: 'Lab Selection Context',
      content: `${selectedRows.length} rows selected from dataset: ${activeDataset}`,
      position: { x: 0, y: 0, width: 12, height: 2 },
      config: { autoGenerated: true }
    };
  }

  private mergeUpdates(target: any, source: any): void {
    Object.keys(source).forEach(key => {
      if (typeof source[key] === 'object' && source[key] !== null && !Array.isArray(source[key])) {
        if (!target[key]) {
          target[key] = {};
        }
        this.mergeUpdates(target[key], source[key]);
      } else {
        target[key] = source[key];
      }
    });
  }

  private clearDebounceTimer(ruleId: string): void {
    const timer = this.debounceTimers.get(ruleId);
    if (timer) {
      clearTimeout(timer);
      this.debounceTimers.delete(ruleId);
    }
  }

  private addToSyncHistory(entry: SyncHistoryEntry): void {
    this.syncHistory.unshift(entry);

    // Limit history size
    if (this.syncHistory.length > this.config.maxSyncHistory) {
      this.syncHistory = this.syncHistory.slice(0, this.config.maxSyncHistory);
    }
  }

  private emitSyncEvent(event: CrossWorkspaceSyncEvent): void {
    this.eventHandlers.forEach(handler => {
      try {
        handler(event);
      } catch (error) {
        console.error('Sync event handler error:', error);
      }
    });
  }
}

/**
 * Default configuration for cross-workspace synchronization
 */
export const defaultCrossWorkspaceSyncConfig: CrossWorkspaceSyncConfig = {
  enabled: true,
  debounceInterval: 1000, // 1 second
  maxSyncHistory: 100,
  autoSyncRules: [],
  conflictResolution: 'timestamp_wins'
};