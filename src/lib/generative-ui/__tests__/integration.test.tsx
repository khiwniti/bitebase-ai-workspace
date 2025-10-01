/**
 * Integration tests for AI-driven workflows
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { GenerativeUIPipeline } from '../pipeline';
import { WorkspaceSync } from '@/lib/workspace/sync';
import { AIEnhancedChatInterface } from '@/components/chat/AIEnhancedChatInterface';
import { IntegratedAIWorkspace } from '@/components/workspace/IntegratedAIWorkspace';
import { NLPProcessor } from '@/lib/nlp';

// Mock dependencies
jest.mock('@/lib/nlp', () => ({
  NLPProcessor: {
    parseQuery: jest.fn()
  }
}));

jest.mock('../pipeline', () => ({
  GenerativeUIPipeline: {
    processQuery: jest.fn()
  }
}));

const mockNLPProcessor = NLPProcessor as jest.Mocked<typeof NLPProcessor>;
const mockPipeline = GenerativeUIPipeline as jest.Mocked<typeof GenerativeUIPipeline>;

describe('AI-Driven Workflow Integration', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    
    // Reset workspace state
    const workspace = WorkspaceSync.getInstance();
    workspace.clearWorkspace();
  });

  describe('Chat to Visualization Flow', () => {
    it('should generate visualization from chat query', async () => {
      // Mock successful NLP parsing
      mockNLPProcessor.parseQuery.mockReturnValue({
        originalQuery: 'show revenue by district',
        intent: { name: 'show_data', confidence: 0.9 },
        entities: [
          { type: 'metric', value: 'revenue', confidence: 0.9 },
          { type: 'district', value: 'district', confidence: 0.8 }
        ],
        queryType: 'data_retrieval',
        parameters: {
          metrics: ['revenue'],
          groupBy: ['district']
        },
        confidence: 0.85
      });

      // Mock successful pipeline processing
      mockPipeline.processQuery.mockResolvedValue({
        success: true,
        component: {
          id: 'test-component',
          component: () => React.createElement('div', {}, 'Test Chart'),
          props: { data: [] },
          spec: {
            type: 'chart',
            chartType: 'bar',
            title: 'Revenue by District',
            config: {},
            data: { source: 'graphql', query: '' },
            layout: { responsive: true },
            confidence: 0.85
          },
          data: []
        },
        spec: {
          type: 'chart',
          chartType: 'bar',
          title: 'Revenue by District',
          config: {},
          data: { source: 'graphql', query: '' },
          layout: { responsive: true },
          confidence: 0.85
        },
        query: {
          type: 'graphql',
          query: 'test query',
          variables: {},
          metadata: {
            estimatedComplexity: 1,
            estimatedRows: 10,
            requiredPermissions: [],
            cacheable: true,
            timeout: 5000
          }
        },
        recommendation: {
          chartType: 'bar',
          confidence: 0.9,
          reasoning: 'Bar charts are ideal for comparing values',
          alternatives: []
        },
        metadata: {
          processingTime: 1500,
          confidence: 0.85,
          queryComplexity: 2
        }
      });

      const onComponentGenerated = jest.fn();

      render(
        <AIEnhancedChatInterface
          onComponentGenerated={onComponentGenerated}
        />
      );

      // Type a query
      const input = screen.getByPlaceholderText(/ask about bangkok restaurant data/i);
      fireEvent.change(input, { target: { value: 'show revenue by district' } });

      // Submit the query
      const submitButton = screen.getByRole('button', { name: /send/i });
      fireEvent.click(submitButton);

      // Wait for processing
      await waitFor(() => {
        expect(onComponentGenerated).toHaveBeenCalledWith(
          expect.objectContaining({
            success: true,
            spec: expect.objectContaining({
              type: 'chart',
              chartType: 'bar',
              title: 'Revenue by District'
            })
          })
        );
      });
    });

    it('should handle visualization generation errors gracefully', async () => {
      // Mock parsing failure
      mockNLPProcessor.parseQuery.mockImplementation(() => {
        throw new Error('Unable to parse query');
      });

      const onComponentGenerated = jest.fn();

      render(
        <AIEnhancedChatInterface
          onComponentGenerated={onComponentGenerated}
        />
      );

      const input = screen.getByPlaceholderText(/ask about bangkok restaurant data/i);
      fireEvent.change(input, { target: { value: 'invalid query' } });

      const submitButton = screen.getByRole('button', { name: /send/i });
      fireEvent.click(submitButton);

      // Should show error message
      await waitFor(() => {
        expect(screen.getByText(/encountered an error/i)).toBeInTheDocument();
      });

      // Should not call onComponentGenerated
      expect(onComponentGenerated).not.toHaveBeenCalled();
    });
  });

  describe('Workspace Integration', () => {
    it('should add generated components to workspace', async () => {
      const mockResult = {
        success: true,
        component: {
          id: 'test-component',
          component: () => React.createElement('div', {}, 'Test Chart'),
          props: { data: [] },
          spec: {
            type: 'chart',
            chartType: 'bar',
            title: 'Test Chart',
            config: {},
            data: { source: 'graphql', query: '' },
            layout: { responsive: true },
            confidence: 0.85
          },
          data: []
        },
        spec: {
          type: 'chart',
          chartType: 'bar',
          title: 'Test Chart',
          config: {},
          data: { source: 'graphql', query: '' },
          layout: { responsive: true },
          confidence: 0.85
        },
        metadata: {
          processingTime: 1000,
          confidence: 0.85,
          queryComplexity: 1
        }
      };

      const workspace = WorkspaceSync.getInstance();
      const component = workspace.addGeneratedComponent(mockResult, {
        query: 'test query',
        source: 'chat'
      });

      expect(component).toBeTruthy();
      expect(component?.type).toBe('chart');
      expect(component?.title).toBe('Test Chart');
      expect(component?.metadata.source).toBe('chat');
      expect(component?.metadata.query).toBe('test query');

      const state = workspace.getState();
      expect(state.components).toHaveLength(1);
      expect(state.components[0].id).toBe(component?.id);
    });

    it('should synchronize context between chat and workspace', async () => {
      const onStateChange = jest.fn();

      render(
        <IntegratedAIWorkspace
          onStateChange={onStateChange}
        />
      );

      // Should call onStateChange with initial state
      expect(onStateChange).toHaveBeenCalledWith(
        expect.objectContaining({
          workspace: expect.any(Object),
          chatVisible: true,
          selectedComponent: null,
          statistics: expect.any(Object)
        })
      );
    });

    it('should handle component selection and updates', async () => {
      const workspace = WorkspaceSync.getInstance();
      
      // Add a test component
      const mockResult = {
        success: true,
        component: {
          id: 'test-component',
          component: () => React.createElement('div', {}, 'Test'),
          props: { data: [] },
          spec: {
            type: 'chart',
            title: 'Test Chart',
            config: {},
            data: { source: 'graphql', query: '' },
            layout: { responsive: true },
            confidence: 0.85
          },
          data: []
        },
        spec: {
          type: 'chart',
          title: 'Test Chart',
          config: {},
          data: { source: 'graphql', query: '' },
          layout: { responsive: true },
          confidence: 0.85
        },
        metadata: {
          processingTime: 1000,
          confidence: 0.85,
          queryComplexity: 1
        }
      };

      const component = workspace.addGeneratedComponent(mockResult);
      expect(component).toBeTruthy();

      // Update component
      const updatedComponent = workspace.updateComponent(component!.id, {
        isVisible: false
      });

      expect(updatedComponent?.isVisible).toBe(false);
      expect(updatedComponent?.metadata.updatedAt).toBeInstanceOf(Date);
    });
  });

  describe('Real-time Synchronization', () => {
    it('should emit events when components are added', (done) => {
      const workspace = WorkspaceSync.getInstance();
      
      const unsubscribe = workspace.subscribe('test', (event) => {
        if (event.type === 'component_added') {
          expect(event.payload.component).toBeTruthy();
          expect(event.source).toBe('chat');
          unsubscribe();
          done();
        }
      });

      const mockResult = {
        success: true,
        component: {
          id: 'test-component',
          component: () => React.createElement('div', {}, 'Test'),
          props: { data: [] },
          spec: {
            type: 'chart',
            title: 'Test Chart',
            config: {},
            data: { source: 'graphql', query: '' },
            layout: { responsive: true },
            confidence: 0.85
          },
          data: []
        },
        spec: {
          type: 'chart',
          title: 'Test Chart',
          config: {},
          data: { source: 'graphql', query: '' },
          layout: { responsive: true },
          confidence: 0.85
        },
        metadata: {
          processingTime: 1000,
          confidence: 0.85,
          queryComplexity: 1
        }
      };

      workspace.addGeneratedComponent(mockResult, { source: 'chat' });
    });

    it('should handle multiple subscribers', () => {
      const workspace = WorkspaceSync.getInstance();
      const listener1 = jest.fn();
      const listener2 = jest.fn();

      const unsubscribe1 = workspace.subscribe('listener1', listener1);
      const unsubscribe2 = workspace.subscribe('listener2', listener2);

      workspace.applyFilters({ type: 'chart' });

      expect(listener1).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'filter_changed',
          payload: { filters: { type: 'chart' } }
        })
      );

      expect(listener2).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'filter_changed',
          payload: { filters: { type: 'chart' } }
        })
      );

      unsubscribe1();
      unsubscribe2();
    });
  });

  describe('Error Handling and Recovery', () => {
    it('should handle workspace sync failures gracefully', () => {
      const workspace = WorkspaceSync.getInstance();
      
      // Try to add invalid component
      const invalidResult = {
        success: false,
        error: {
          type: 'generation' as const,
          message: 'Failed to generate component'
        },
        metadata: {
          processingTime: 0,
          confidence: 0,
          queryComplexity: 0
        }
      };

      const component = workspace.addGeneratedComponent(invalidResult);
      expect(component).toBeNull();

      const state = workspace.getState();
      expect(state.components).toHaveLength(0);
    });

    it('should recover from component update failures', () => {
      const workspace = WorkspaceSync.getInstance();
      
      // Try to update non-existent component
      const result = workspace.updateComponent('non-existent-id', {
        isVisible: false
      });

      expect(result).toBeNull();
    });

    it('should handle import/export errors', () => {
      const workspace = WorkspaceSync.getInstance();
      
      // Try to import invalid JSON
      const success = workspace.importState('invalid json');
      expect(success).toBe(false);

      // Export should still work
      const exported = workspace.exportState();
      expect(exported).toBeTruthy();
      expect(() => JSON.parse(exported)).not.toThrow();
    });
  });

  describe('Performance and Optimization', () => {
    it('should handle large numbers of components efficiently', () => {
      const workspace = WorkspaceSync.getInstance();
      const startTime = Date.now();

      // Add 100 components
      for (let i = 0; i < 100; i++) {
        const mockResult = {
          success: true,
          component: {
            id: `test-component-${i}`,
            component: () => React.createElement('div', {}, `Test ${i}`),
            props: { data: [] },
            spec: {
              type: 'chart',
              title: `Test Chart ${i}`,
              config: {},
              data: { source: 'graphql', query: '' },
              layout: { responsive: true },
              confidence: 0.85
            },
            data: []
          },
          spec: {
            type: 'chart',
            title: `Test Chart ${i}`,
            config: {},
            data: { source: 'graphql', query: '' },
            layout: { responsive: true },
            confidence: 0.85
          },
          metadata: {
            processingTime: 1000,
            confidence: 0.85,
            queryComplexity: 1
          }
        };

        workspace.addGeneratedComponent(mockResult);
      }

      const endTime = Date.now();
      const duration = endTime - startTime;

      // Should complete within reasonable time (less than 1 second)
      expect(duration).toBeLessThan(1000);

      const state = workspace.getState();
      expect(state.components).toHaveLength(100);

      // Statistics should be calculated correctly
      const stats = workspace.getStatistics();
      expect(stats.totalComponents).toBe(100);
      expect(stats.componentsByType.chart).toBe(100);
    });

    it('should filter components efficiently', () => {
      const workspace = WorkspaceSync.getInstance();

      // Add mixed component types
      const types = ['chart', 'table', 'metric', 'text'];
      for (let i = 0; i < 40; i++) {
        const type = types[i % types.length];
        const mockResult = {
          success: true,
          component: {
            id: `test-component-${i}`,
            component: () => React.createElement('div', {}, `Test ${i}`),
            props: { data: [] },
            spec: {
              type,
              title: `Test ${type} ${i}`,
              config: {},
              data: { source: 'graphql', query: '' },
              layout: { responsive: true },
              confidence: 0.85
            },
            data: []
          },
          spec: {
            type,
            title: `Test ${type} ${i}`,
            config: {},
            data: { source: 'graphql', query: '' },
            layout: { responsive: true },
            confidence: 0.85
          },
          metadata: {
            processingTime: 1000,
            confidence: 0.85,
            queryComplexity: 1
          }
        };

        workspace.addGeneratedComponent(mockResult);
      }

      // Apply filter
      workspace.applyFilters({ type: 'chart' });
      const filtered = workspace.getFilteredComponents();

      expect(filtered).toHaveLength(10); // 40/4 = 10 charts
      expect(filtered.every(c => c.type === 'chart')).toBe(true);
    });
  });
});