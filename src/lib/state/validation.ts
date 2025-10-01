import { 
  BiteBaseState, 
  StateValidationResult, 
  StateValidationError,
  ChatState,
  LabState,
  NotebookState,
  AppState
} from './types';

// Validation utility functions
export class StateValidator {
  private errors: StateValidationError[] = [];

  validate(state: BiteBaseState): StateValidationResult {
    this.errors = [];

    this.validateChatState(state.chat, 'chat');
    this.validateLabState(state.lab, 'lab');
    this.validateNotebookState(state.notebook, 'notebook');
    this.validateAppState(state.app, 'app');
    this.validateRootState(state);

    return {
      valid: this.errors.length === 0,
      errors: [...this.errors]
    };
  }

  private addError(path: string, message: string, code: string) {
    this.errors.push({ path, message, code });
  }

  private validateChatState(state: ChatState, basePath: string) {
    if (!state) {
      this.addError(basePath, 'Chat state is required', 'MISSING_CHAT_STATE');
      return;
    }

    if (!Array.isArray(state.messages)) {
      this.addError(`${basePath}.messages`, 'Messages must be an array', 'INVALID_MESSAGES_TYPE');
    } else {
      state.messages.forEach((message, index) => {
        this.validateChatMessage(message, `${basePath}.messages[${index}]`);
      });
    }

    if (typeof state.isLoading !== 'boolean') {
      this.addError(`${basePath}.isLoading`, 'isLoading must be a boolean', 'INVALID_LOADING_TYPE');
    }

    if (state.error !== null && typeof state.error !== 'string') {
      this.addError(`${basePath}.error`, 'Error must be null or string', 'INVALID_ERROR_TYPE');
    }

    if (typeof state.currentModel !== 'string') {
      this.addError(`${basePath}.currentModel`, 'Current model must be a string', 'INVALID_MODEL_TYPE');
    }

    this.validateChatSettings(state.settings, `${basePath}.settings`);
  }

  private validateChatMessage(message: any, path: string) {
    if (!message.id || typeof message.id !== 'string') {
      this.addError(`${path}.id`, 'Message ID is required and must be a string', 'INVALID_MESSAGE_ID');
    }

    if (!message.content || typeof message.content !== 'string') {
      this.addError(`${path}.content`, 'Message content is required and must be a string', 'INVALID_MESSAGE_CONTENT');
    }

    if (!['user', 'assistant', 'system'].includes(message.role)) {
      this.addError(`${path}.role`, 'Message role must be user, assistant, or system', 'INVALID_MESSAGE_ROLE');
    }

    if (!(message.timestamp instanceof Date) && !this.isValidDateString(message.timestamp)) {
      this.addError(`${path}.timestamp`, 'Message timestamp must be a valid Date', 'INVALID_MESSAGE_TIMESTAMP');
    }
  }

  private validateChatSettings(settings: any, path: string) {
    if (!settings) {
      this.addError(path, 'Chat settings are required', 'MISSING_CHAT_SETTINGS');
      return;
    }

    if (typeof settings.temperature !== 'number' || settings.temperature < 0 || settings.temperature > 2) {
      this.addError(`${path}.temperature`, 'Temperature must be a number between 0 and 2', 'INVALID_TEMPERATURE');
    }

    if (typeof settings.maxTokens !== 'number' || settings.maxTokens < 1) {
      this.addError(`${path}.maxTokens`, 'Max tokens must be a positive number', 'INVALID_MAX_TOKENS');
    }

    if (typeof settings.streamingEnabled !== 'boolean') {
      this.addError(`${path}.streamingEnabled`, 'Streaming enabled must be a boolean', 'INVALID_STREAMING_TYPE');
    }
  }

  private validateLabState(state: LabState, basePath: string) {
    if (!state) {
      this.addError(basePath, 'Lab state is required', 'MISSING_LAB_STATE');
      return;
    }

    if (state.activeDataset !== null && typeof state.activeDataset !== 'string') {
      this.addError(`${basePath}.activeDataset`, 'Active dataset must be null or string', 'INVALID_ACTIVE_DATASET');
    }

    if (!Array.isArray(state.datasets)) {
      this.addError(`${basePath}.datasets`, 'Datasets must be an array', 'INVALID_DATASETS_TYPE');
    }

    if (!Array.isArray(state.tables)) {
      this.addError(`${basePath}.tables`, 'Tables must be an array', 'INVALID_TABLES_TYPE');
    }

    if (!Array.isArray(state.workflows)) {
      this.addError(`${basePath}.workflows`, 'Workflows must be an array', 'INVALID_WORKFLOWS_TYPE');
    }

    if (!['data', 'workflows', 'research'].includes(state.activeView)) {
      this.addError(`${basePath}.activeView`, 'Active view must be data, workflows, or research', 'INVALID_ACTIVE_VIEW');
    }

    if (!Array.isArray(state.selectedRows)) {
      this.addError(`${basePath}.selectedRows`, 'Selected rows must be an array', 'INVALID_SELECTED_ROWS');
    }

    if (!Array.isArray(state.filters)) {
      this.addError(`${basePath}.filters`, 'Filters must be an array', 'INVALID_FILTERS_TYPE');
    }
  }

  private validateNotebookState(state: NotebookState, basePath: string) {
    if (!state) {
      this.addError(basePath, 'Notebook state is required', 'MISSING_NOTEBOOK_STATE');
      return;
    }

    if (!Array.isArray(state.reports)) {
      this.addError(`${basePath}.reports`, 'Reports must be an array', 'INVALID_REPORTS_TYPE');
    }

    if (state.activeReport !== null && typeof state.activeReport !== 'string') {
      this.addError(`${basePath}.activeReport`, 'Active report must be null or string', 'INVALID_ACTIVE_REPORT');
    }

    if (!Array.isArray(state.charts)) {
      this.addError(`${basePath}.charts`, 'Charts must be an array', 'INVALID_CHARTS_TYPE');
    }

    if (state.activeChart !== null && typeof state.activeChart !== 'string') {
      this.addError(`${basePath}.activeChart`, 'Active chart must be null or string', 'INVALID_ACTIVE_CHART');
    }

    if (!Array.isArray(state.templates)) {
      this.addError(`${basePath}.templates`, 'Templates must be an array', 'INVALID_TEMPLATES_TYPE');
    }
  }

  private validateAppState(state: AppState, basePath: string) {
    if (!state) {
      this.addError(basePath, 'App state is required', 'MISSING_APP_STATE');
      return;
    }

    this.validateUIState(state.ui, `${basePath}.ui`);
    this.validateAppSettings(state.settings, `${basePath}.settings`);
  }

  private validateUIState(state: any, path: string) {
    if (!state) {
      this.addError(path, 'UI state is required', 'MISSING_UI_STATE');
      return;
    }

    if (!['lab', 'notebook'].includes(state.mode)) {
      this.addError(`${path}.mode`, 'Mode must be lab or notebook', 'INVALID_MODE');
    }

    if (typeof state.chatSidebarOpen !== 'boolean') {
      this.addError(`${path}.chatSidebarOpen`, 'Chat sidebar open must be a boolean', 'INVALID_CHAT_SIDEBAR_TYPE');
    }

    if (typeof state.sidebarCollapsed !== 'boolean') {
      this.addError(`${path}.sidebarCollapsed`, 'Sidebar collapsed must be a boolean', 'INVALID_SIDEBAR_TYPE');
    }

    if (typeof state.loading !== 'boolean') {
      this.addError(`${path}.loading`, 'Loading must be a boolean', 'INVALID_LOADING_TYPE');
    }

    if (!Array.isArray(state.notifications)) {
      this.addError(`${path}.notifications`, 'Notifications must be an array', 'INVALID_NOTIFICATIONS_TYPE');
    }

    if (!Array.isArray(state.modals)) {
      this.addError(`${path}.modals`, 'Modals must be an array', 'INVALID_MODALS_TYPE');
    }
  }

  private validateAppSettings(settings: any, path: string) {
    if (!settings) {
      this.addError(path, 'App settings are required', 'MISSING_APP_SETTINGS');
      return;
    }

    if (typeof settings.apiEndpoint !== 'string' || !this.isValidUrl(settings.apiEndpoint)) {
      this.addError(`${path}.apiEndpoint`, 'API endpoint must be a valid URL', 'INVALID_API_ENDPOINT');
    }

    if (typeof settings.wsEndpoint !== 'string' || !this.isValidUrl(settings.wsEndpoint)) {
      this.addError(`${path}.wsEndpoint`, 'WebSocket endpoint must be a valid URL', 'INVALID_WS_ENDPOINT');
    }

    if (typeof settings.maxChatHistory !== 'number' || settings.maxChatHistory < 1) {
      this.addError(`${path}.maxChatHistory`, 'Max chat history must be a positive number', 'INVALID_MAX_CHAT_HISTORY');
    }

    if (typeof settings.autoSave !== 'boolean') {
      this.addError(`${path}.autoSave`, 'Auto save must be a boolean', 'INVALID_AUTO_SAVE_TYPE');
    }

    if (typeof settings.autoSaveInterval !== 'number' || settings.autoSaveInterval < 1000) {
      this.addError(`${path}.autoSaveInterval`, 'Auto save interval must be at least 1000ms', 'INVALID_AUTO_SAVE_INTERVAL');
    }
  }

  private validateRootState(state: BiteBaseState) {
    if (typeof state.version !== 'string') {
      this.addError('version', 'Version must be a string', 'INVALID_VERSION_TYPE');
    }

    if (!(state.lastUpdated instanceof Date) && !this.isValidDateString(state.lastUpdated)) {
      this.addError('lastUpdated', 'Last updated must be a valid Date', 'INVALID_LAST_UPDATED');
    }

    if (typeof state.sessionId !== 'string') {
      this.addError('sessionId', 'Session ID must be a string', 'INVALID_SESSION_ID');
    }
  }

  private isValidDateString(value: any): boolean {
    if (typeof value !== 'string') return false;
    const date = new Date(value);
    return !isNaN(date.getTime());
  }

  private isValidUrl(value: string): boolean {
    try {
      new URL(value);
      return true;
    } catch {
      return false;
    }
  }
}

// Validation helper functions
export function validateState(state: BiteBaseState): StateValidationResult {
  const validator = new StateValidator();
  return validator.validate(state);
}

export function isValidState(state: BiteBaseState): boolean {
  return validateState(state).valid;
}

// Schema validation for specific data types
export function validateDataColumn(column: any): StateValidationError[] {
  const errors: StateValidationError[] = [];

  if (!column.id || typeof column.id !== 'string') {
    errors.push({ path: 'id', message: 'Column ID is required and must be a string', code: 'INVALID_COLUMN_ID' });
  }

  if (!column.name || typeof column.name !== 'string') {
    errors.push({ path: 'name', message: 'Column name is required and must be a string', code: 'INVALID_COLUMN_NAME' });
  }

  const validTypes = ['string', 'number', 'date', 'boolean', 'currency', 'percentage'];
  if (!validTypes.includes(column.type)) {
    errors.push({ path: 'type', message: `Column type must be one of: ${validTypes.join(', ')}`, code: 'INVALID_COLUMN_TYPE' });
  }

  if (typeof column.nullable !== 'boolean') {
    errors.push({ path: 'nullable', message: 'Column nullable must be a boolean', code: 'INVALID_COLUMN_NULLABLE' });
  }

  if (typeof column.unique !== 'boolean') {
    errors.push({ path: 'unique', message: 'Column unique must be a boolean', code: 'INVALID_COLUMN_UNIQUE' });
  }

  return errors;
}

export function validateFilter(filter: any): StateValidationError[] {
  const errors: StateValidationError[] = [];

  if (!filter.id || typeof filter.id !== 'string') {
    errors.push({ path: 'id', message: 'Filter ID is required and must be a string', code: 'INVALID_FILTER_ID' });
  }

  if (!filter.column || typeof filter.column !== 'string') {
    errors.push({ path: 'column', message: 'Filter column is required and must be a string', code: 'INVALID_FILTER_COLUMN' });
  }

  const validOperators = ['equals', 'contains', 'startsWith', 'endsWith', 'greaterThan', 'lessThan', 'between', 'in', 'notIn'];
  if (!validOperators.includes(filter.operator)) {
    errors.push({ path: 'operator', message: `Filter operator must be one of: ${validOperators.join(', ')}`, code: 'INVALID_FILTER_OPERATOR' });
  }

  if (filter.value === undefined) {
    errors.push({ path: 'value', message: 'Filter value is required', code: 'MISSING_FILTER_VALUE' });
  }

  if (typeof filter.enabled !== 'boolean') {
    errors.push({ path: 'enabled', message: 'Filter enabled must be a boolean', code: 'INVALID_FILTER_ENABLED' });
  }

  return errors;
}

export function validateChart(chart: any): StateValidationError[] {
  const errors: StateValidationError[] = [];

  if (!chart.id || typeof chart.id !== 'string') {
    errors.push({ path: 'id', message: 'Chart ID is required and must be a string', code: 'INVALID_CHART_ID' });
  }

  if (!chart.name || typeof chart.name !== 'string') {
    errors.push({ path: 'name', message: 'Chart name is required and must be a string', code: 'INVALID_CHART_NAME' });
  }

  const validTypes = ['bar', 'line', 'pie', 'scatter', 'area', 'heatmap', 'treemap'];
  if (!validTypes.includes(chart.type)) {
    errors.push({ path: 'type', message: `Chart type must be one of: ${validTypes.join(', ')}`, code: 'INVALID_CHART_TYPE' });
  }

  if (!chart.dataSource || typeof chart.dataSource !== 'string') {
    errors.push({ path: 'dataSource', message: 'Chart data source is required and must be a string', code: 'INVALID_CHART_DATA_SOURCE' });
  }

  if (!Array.isArray(chart.data)) {
    errors.push({ path: 'data', message: 'Chart data must be an array', code: 'INVALID_CHART_DATA' });
  }

  return errors;
}