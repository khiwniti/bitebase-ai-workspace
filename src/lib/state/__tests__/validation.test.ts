import { validateState, isValidState, validateDataColumn, validateFilter, validateChart } from '../validation';
import { createInitialState, createTestState } from '../initial';
import { BiteBaseState } from '../types';

describe('State Validation', () => {
  describe('validateState', () => {
    it('should validate a correct initial state', () => {
      const state = createInitialState();
      const result = validateState(state);
      
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should validate a test state', () => {
      const state = createTestState();
      const result = validateState(state);
      
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should reject state with missing chat section', () => {
      const state = createInitialState();
      delete (state as any).chat;
      
      const result = validateState(state);
      
      expect(result.valid).toBe(false);
      expect(result.errors.some(e => e.code === 'MISSING_CHAT_STATE')).toBe(true);
    });

    it('should reject state with invalid chat messages', () => {
      const state = createInitialState();
      state.chat.messages = [{ invalid: 'message' } as any];
      
      const result = validateState(state);
      
      expect(result.valid).toBe(false);
      expect(result.errors.some(e => e.code === 'INVALID_MESSAGE_ID')).toBe(true);
    });

    it('should reject state with invalid temperature', () => {
      const state = createInitialState();
      state.chat.settings.temperature = 5; // Invalid: should be 0-2
      
      const result = validateState(state);
      
      expect(result.valid).toBe(false);
      expect(result.errors.some(e => e.code === 'INVALID_TEMPERATURE')).toBe(true);
    });

    it('should reject state with invalid mode', () => {
      const state = createInitialState();
      state.app.ui.mode = 'invalid' as any;
      
      const result = validateState(state);
      
      expect(result.valid).toBe(false);
      expect(result.errors.some(e => e.code === 'INVALID_MODE')).toBe(true);
    });

    it('should reject state with invalid API endpoint', () => {
      const state = createInitialState();
      state.app.settings.apiEndpoint = 'not-a-url';
      
      const result = validateState(state);
      
      expect(result.valid).toBe(false);
      expect(result.errors.some(e => e.code === 'INVALID_API_ENDPOINT')).toBe(true);
    });
  });

  describe('isValidState', () => {
    it('should return true for valid state', () => {
      const state = createInitialState();
      expect(isValidState(state)).toBe(true);
    });

    it('should return false for invalid state', () => {
      const state = createInitialState();
      delete (state as any).chat;
      expect(isValidState(state)).toBe(false);
    });
  });

  describe('validateDataColumn', () => {
    it('should validate a correct column', () => {
      const column = {
        id: 'test-col',
        name: 'Test Column',
        type: 'string',
        nullable: false,
        unique: true
      };
      
      const errors = validateDataColumn(column);
      expect(errors).toHaveLength(0);
    });

    it('should reject column with missing ID', () => {
      const column = {
        name: 'Test Column',
        type: 'string',
        nullable: false,
        unique: true
      };
      
      const errors = validateDataColumn(column);
      expect(errors.some(e => e.code === 'INVALID_COLUMN_ID')).toBe(true);
    });

    it('should reject column with invalid type', () => {
      const column = {
        id: 'test-col',
        name: 'Test Column',
        type: 'invalid-type',
        nullable: false,
        unique: true
      };
      
      const errors = validateDataColumn(column);
      expect(errors.some(e => e.code === 'INVALID_COLUMN_TYPE')).toBe(true);
    });
  });

  describe('validateFilter', () => {
    it('should validate a correct filter', () => {
      const filter = {
        id: 'test-filter',
        column: 'name',
        operator: 'contains',
        value: 'test',
        enabled: true
      };
      
      const errors = validateFilter(filter);
      expect(errors).toHaveLength(0);
    });

    it('should reject filter with invalid operator', () => {
      const filter = {
        id: 'test-filter',
        column: 'name',
        operator: 'invalid-op',
        value: 'test',
        enabled: true
      };
      
      const errors = validateFilter(filter);
      expect(errors.some(e => e.code === 'INVALID_FILTER_OPERATOR')).toBe(true);
    });
  });

  describe('validateChart', () => {
    it('should validate a correct chart', () => {
      const chart = {
        id: 'test-chart',
        name: 'Test Chart',
        type: 'bar',
        dataSource: 'test-data',
        data: []
      };
      
      const errors = validateChart(chart);
      expect(errors).toHaveLength(0);
    });

    it('should reject chart with invalid type', () => {
      const chart = {
        id: 'test-chart',
        name: 'Test Chart',
        type: 'invalid-type',
        dataSource: 'test-data',
        data: []
      };
      
      const errors = validateChart(chart);
      expect(errors.some(e => e.code === 'INVALID_CHART_TYPE')).toBe(true);
    });
  });
});