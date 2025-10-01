import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ProductionGenerativeUI } from '../ProductionGenerativeUI';
import { GenerativeUIResult } from '../../../lib/generative-ui/types';

// Mock the heavy components
jest.mock('../OptimizedGenerativeUI', () => ({
  OptimizedGenerativeUI: ({ query, onResult, onError }: any) => (
    <div data-testid="optimized-generative-ui">
      <div data-testid="query-display">{query}</div>
      <button
        data-testid="trigger-result"
        onClick={() => onResult?.({
          success: true,
          component: <div>Mock Chart</div>,
          metadata: { executionTime: 150, confidence: 0.85 }
        })}
      >
        Trigger Result
      </button>
      <button
        data-testid="trigger-error"
        onClick={() => onError?.(new Error('Mock error'))}
      >
        Trigger Error
      </button>
    </div>
  )
}));

jest.mock('../GenerativeUIErrorBoundary', () => ({
  GenerativeUIErrorBoundary: ({ children, onError }: any) => (
    <div data-testid="error-boundary">
      {children}
    </div>
  )
}));

// Mock the hooks
const mockOptimizedHook = {
  result: null,
  loading: false,
  error: null,
  retry: jest.fn(),
  canRetry: true,
  retryCount: 0,
  clearCache: jest.fn(),
  getCacheStats: jest.fn(() => ({ size: 5 }))
};

const mockMetricsHook = {
  metrics: {
    totalQueries: 10,
    averageResponseTime: 250,
    cacheHitRate: 0.75,
    errorRate: 0.05,
    lastUpdated: new Date()
  },
  startQuery: jest.fn(),
  endQuery: jest.fn(),
  resetMetrics: jest.fn()
};

const mockAssistantHook = {
  suggestions: [],
  getSuggestions: jest.fn(),
  saveQuery: jest.fn(),
  queryHistory: ['Previous query 1', 'Previous query 2']
};

jest.mock('../hooks', () => ({
  useOptimizedGenerativeUI: () => mockOptimizedHook,
  useGenerativeUIMetrics: () => mockMetricsHook,
  useGenerativeUIAssistant: () => mockAssistantHook
}));

// Mock Lucide icons
jest.mock('lucide-react', () => ({
  Search: () => <div data-testid="search-icon" />,
  TrendingUp: () => <div data-testid="trending-up-icon" />,
  BarChart3: () => <div data-testid="bar-chart-icon" />,
  PieChart: () => <div data-testid="pie-chart-icon" />,
  Activity: () => <div data-testid="activity-icon" />,
  Zap: () => <div data-testid="zap-icon" />,
  Eye: () => <div data-testid="eye-icon" />,
  AlertCircle: () => <div data-testid="alert-circle-icon" />
}));

describe('ProductionGenerativeUI', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Reset hook mocks
    mockOptimizedHook.result = null;
    mockOptimizedHook.loading = false;
    mockOptimizedHook.error = null;
    mockOptimizedHook.retryCount = 0;
    mockAssistantHook.suggestions = [];
  });

  describe('Basic rendering and initialization', () => {
    it('should render with default props', () => {
      render(<ProductionGenerativeUI />);

      expect(screen.getByPlaceholderText(/Ask about Bangkok restaurants/)).toBeInTheDocument();
      expect(screen.getByText('Quick Insights:')).toBeInTheDocument();
      expect(screen.getByTestId('optimized-generative-ui')).toBeInTheDocument();
    });

    it('should render with initial query', () => {
      render(<ProductionGenerativeUI initialQuery="Show revenue trends" />);

      const input = screen.getByPlaceholderText(/Ask about Bangkok restaurants/);
      expect(input).toHaveValue('Show revenue trends');
      expect(screen.getByTestId('query-display')).toHaveTextContent('Show revenue trends');
    });

    it('should apply custom className', () => {
      render(<ProductionGenerativeUI className="custom-class" />);

      const container = screen.getByTestId('optimized-generative-ui').closest('.production-generative-ui');
      expect(container).toHaveClass('custom-class');
    });
  });

  describe('Query input functionality', () => {
    it('should handle query input changes', async () => {
      const user = userEvent.setup();
      render(<ProductionGenerativeUI />);

      const input = screen.getByPlaceholderText(/Ask about Bangkok restaurants/);

      await user.type(input, 'Bangkok restaurant analysis');

      expect(input).toHaveValue('Bangkok restaurant analysis');
      expect(mockAssistantHook.getSuggestions).toHaveBeenCalledWith('Bangkok restaurant analysis');
    });

    it('should handle form submission', async () => {
      const user = userEvent.setup();
      const onResult = jest.fn();

      render(<ProductionGenerativeUI onResult={onResult} />);

      const input = screen.getByPlaceholderText(/Ask about Bangkok restaurants/);

      await user.type(input, 'Show revenue trends');
      await user.keyboard('{Enter}');

      expect(mockMetricsHook.startQuery).toHaveBeenCalled();
      expect(mockAssistantHook.saveQuery).toHaveBeenCalledWith('Show revenue trends');
    });

    it('should not submit empty queries', async () => {
      const user = userEvent.setup();
      render(<ProductionGenerativeUI />);

      const input = screen.getByPlaceholderText(/Ask about Bangkok restaurants/);

      await user.keyboard('{Enter}');

      expect(mockMetricsHook.startQuery).not.toHaveBeenCalled();
      expect(mockAssistantHook.saveQuery).not.toHaveBeenCalled();
    });

    it('should disable input when loading', () => {
      mockOptimizedHook.loading = true;
      render(<ProductionGenerativeUI />);

      const input = screen.getByPlaceholderText(/Ask about Bangkok restaurants/);
      expect(input).toBeDisabled();
      expect(screen.getByTestId('optimized-generative-ui').parentElement).toContainHTML('animate-spin');
    });
  });

  describe('Quick query functionality', () => {
    it('should render quick query buttons', () => {
      render(<ProductionGenerativeUI />);

      expect(screen.getByText('Revenue trends by district')).toBeInTheDocument();
      expect(screen.getByText('Top restaurants analysis')).toBeInTheDocument();
      expect(screen.getByText('Market share breakdown')).toBeInTheDocument();
      expect(screen.getByText('Peak hours patterns')).toBeInTheDocument();
    });

    it('should set query when quick button is clicked', async () => {
      const user = userEvent.setup();
      render(<ProductionGenerativeUI />);

      const quickButton = screen.getByText('Revenue trends by district');
      await user.click(quickButton);

      const input = screen.getByPlaceholderText(/Ask about Bangkok restaurants/);
      expect(input).toHaveValue('Show revenue trends by Bangkok district over the last 6 months');
    });

    it('should disable quick buttons when loading', () => {
      mockOptimizedHook.loading = true;
      render(<ProductionGenerativeUI />);

      const quickButtons = screen.getAllByRole('button').filter(button =>
        button.textContent?.includes('trends') ||
        button.textContent?.includes('restaurants') ||
        button.textContent?.includes('share') ||
        button.textContent?.includes('hours')
      );

      quickButtons.forEach(button => {
        expect(button).toBeDisabled();
      });
    });
  });

  describe('Query suggestions', () => {
    it('should display suggestions when available', () => {
      mockAssistantHook.suggestions = ['Revenue by district', 'Customer analytics', 'Menu trends'];
      render(<ProductionGenerativeUI />);

      expect(screen.getByText('Revenue by district')).toBeInTheDocument();
      expect(screen.getByText('Customer analytics')).toBeInTheDocument();
      expect(screen.getByText('Menu trends')).toBeInTheDocument();
    });

    it('should hide suggestions when showQueryAssistant is false', () => {
      mockAssistantHook.suggestions = ['Revenue by district', 'Customer analytics'];
      render(<ProductionGenerativeUI showQueryAssistant={false} />);

      expect(screen.queryByText('Revenue by district')).not.toBeInTheDocument();
      expect(screen.queryByText('Customer analytics')).not.toBeInTheDocument();
    });

    it('should set query when suggestion is clicked', async () => {
      const user = userEvent.setup();
      mockAssistantHook.suggestions = ['Revenue by district'];
      render(<ProductionGenerativeUI />);

      const suggestion = screen.getByText('Revenue by district');
      await user.click(suggestion);

      const input = screen.getByPlaceholderText(/Ask about Bangkok restaurants/);
      expect(input).toHaveValue('Revenue by district');
    });
  });

  describe('Advanced options', () => {
    it('should toggle advanced options visibility', async () => {
      const user = userEvent.setup();
      render(<ProductionGenerativeUI />);

      const toggleButton = screen.getByText('Show advanced options');
      await user.click(toggleButton);

      expect(screen.getByText('Hide advanced options')).toBeInTheDocument();
      expect(screen.getByText('Clear Cache')).toBeInTheDocument();

      await user.click(screen.getByText('Hide advanced options'));
      expect(screen.queryByText('Clear Cache')).not.toBeInTheDocument();
    });

    it('should handle clear cache action', async () => {
      const user = userEvent.setup();
      render(<ProductionGenerativeUI />);

      const toggleButton = screen.getByText('Show advanced options');
      await user.click(toggleButton);

      const clearCacheButton = screen.getByText('Clear Cache');
      await user.click(clearCacheButton);

      expect(mockOptimizedHook.clearCache).toHaveBeenCalled();
    });

    it('should display cache stats', async () => {
      const user = userEvent.setup();
      render(<ProductionGenerativeUI />);

      const toggleButton = screen.getByText('Show advanced options');
      await user.click(toggleButton);

      expect(screen.getByText(/Cache: 5 entries/)).toBeInTheDocument();
    });

    it('should show metrics when enabled', async () => {
      const user = userEvent.setup();
      render(<ProductionGenerativeUI showMetrics={true} />);

      const toggleButton = screen.getByText('Show advanced options');
      await user.click(toggleButton);

      expect(screen.getByText(/Queries: 10/)).toBeInTheDocument();
      expect(screen.getByText(/Avg Response: 250ms/)).toBeInTheDocument();
      expect(screen.getByText(/Cache Hit: 75.0%/)).toBeInTheDocument();
      expect(screen.getByText(/Error Rate: 5.0%/)).toBeInTheDocument();
    });

    it('should handle reset metrics action', async () => {
      const user = userEvent.setup();
      render(<ProductionGenerativeUI showMetrics={true} />);

      const toggleButton = screen.getByText('Show advanced options');
      await user.click(toggleButton);

      const resetButton = screen.getByText('Reset Metrics');
      await user.click(resetButton);

      expect(mockMetricsHook.resetMetrics).toHaveBeenCalled();
    });
  });

  describe('Error handling', () => {
    it('should display error when present', () => {
      mockOptimizedHook.error = new Error('Query execution failed');
      render(<ProductionGenerativeUI />);

      expect(screen.getByText('Error generating visualization')).toBeInTheDocument();
      expect(screen.getByText('Query execution failed')).toBeInTheDocument();
    });

    it('should show retry button when canRetry is true', () => {
      mockOptimizedHook.error = new Error('Query execution failed');
      mockOptimizedHook.canRetry = true;
      mockOptimizedHook.retryCount = 2;
      render(<ProductionGenerativeUI />);

      const retryButton = screen.getByText('Retry (2)');
      expect(retryButton).toBeInTheDocument();
    });

    it('should hide retry button when canRetry is false', () => {
      mockOptimizedHook.error = new Error('Query execution failed');
      mockOptimizedHook.canRetry = false;
      render(<ProductionGenerativeUI />);

      expect(screen.queryByText(/Retry/)).not.toBeInTheDocument();
    });

    it('should handle retry action', async () => {
      const user = userEvent.setup();
      mockOptimizedHook.error = new Error('Query execution failed');
      mockOptimizedHook.canRetry = true;
      render(<ProductionGenerativeUI />);

      const retryButton = screen.getByText(/Retry/);
      await user.click(retryButton);

      expect(mockOptimizedHook.retry).toHaveBeenCalled();
    });

    it('should call onError callback when error occurs', () => {
      const onError = jest.fn();
      mockOptimizedHook.error = new Error('Test error');

      render(<ProductionGenerativeUI onError={onError} />);

      // Trigger the error callback through the optimized component
      fireEvent.click(screen.getByTestId('trigger-error'));

      expect(onError).toHaveBeenCalledWith(expect.any(Error));
    });
  });

  describe('Performance metrics display', () => {
    beforeEach(() => {
      // Mock NODE_ENV for development mode
      const originalEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = 'development';

      return () => {
        process.env.NODE_ENV = originalEnv;
      };
    });

    it('should display metrics in development mode when enabled', () => {
      render(<ProductionGenerativeUI showMetrics={true} />);

      expect(screen.getByText('Performance Metrics')).toBeInTheDocument();
      expect(screen.getByText('Total Queries')).toBeInTheDocument();
      expect(screen.getByText('10')).toBeInTheDocument();
      expect(screen.getByText('250ms')).toBeInTheDocument();
      expect(screen.getByText('75.0%')).toBeInTheDocument();
      expect(screen.getByText('5.0%')).toBeInTheDocument();
    });

    it('should hide metrics when showMetrics is false', () => {
      render(<ProductionGenerativeUI showMetrics={false} />);

      expect(screen.queryByText('Performance Metrics')).not.toBeInTheDocument();
    });
  });

  describe('Query history', () => {
    it('should display query history when no active query', () => {
      render(<ProductionGenerativeUI />);

      expect(screen.getByText('Recent Queries')).toBeInTheDocument();
      expect(screen.getByText('Previous query 1')).toBeInTheDocument();
      expect(screen.getByText('Previous query 2')).toBeInTheDocument();
    });

    it('should hide history when there is an active query', () => {
      render(<ProductionGenerativeUI initialQuery="Active query" />);

      expect(screen.queryByText('Recent Queries')).not.toBeInTheDocument();
    });

    it('should hide history when showQueryAssistant is false', () => {
      render(<ProductionGenerativeUI showQueryAssistant={false} />);

      expect(screen.queryByText('Recent Queries')).not.toBeInTheDocument();
    });

    it('should set query when history item is clicked', async () => {
      const user = userEvent.setup();
      render(<ProductionGenerativeUI />);

      const historyItem = screen.getByText('Previous query 1');
      await user.click(historyItem);

      const input = screen.getByPlaceholderText(/Ask about Bangkok restaurants/);
      expect(input).toHaveValue('Previous query 1');
    });
  });

  describe('Keyboard shortcuts', () => {
    it('should focus input on Ctrl+K', () => {
      render(<ProductionGenerativeUI />);

      const input = screen.getByPlaceholderText(/Ask about Bangkok restaurants/);

      fireEvent.keyDown(document, { key: 'k', ctrlKey: true });

      expect(input).toHaveFocus();
    });

    it('should submit on Ctrl+Enter', async () => {
      render(<ProductionGenerativeUI />);

      const input = screen.getByPlaceholderText(/Ask about Bangkok restaurants/);

      await userEvent.type(input, 'Test query');
      fireEvent.keyDown(document, { key: 'Enter', ctrlKey: true });

      expect(mockMetricsHook.startQuery).toHaveBeenCalled();
    });

    it('should clear input on Escape', () => {
      render(<ProductionGenerativeUI initialQuery="Test query" />);

      const input = screen.getByPlaceholderText(/Ask about Bangkok restaurants/);
      expect(input).toHaveValue('Test query');

      fireEvent.keyDown(document, { key: 'Escape' });

      expect(input).toHaveValue('');
    });

    it('should not register shortcuts when disabled', () => {
      render(<ProductionGenerativeUI enableKeyboardShortcuts={false} />);

      const input = screen.getByPlaceholderText(/Ask about Bangkok restaurants/);

      fireEvent.keyDown(document, { key: 'k', ctrlKey: true });

      expect(input).not.toHaveFocus();
    });
  });

  describe('Result handling', () => {
    it('should call onResult callback when result is received', () => {
      const onResult = jest.fn();
      render(<ProductionGenerativeUI onResult={onResult} />);

      fireEvent.click(screen.getByTestId('trigger-result'));

      expect(onResult).toHaveBeenCalledWith({
        success: true,
        component: expect.anything(),
        metadata: { executionTime: 150, confidence: 0.85 }
      });
    });

    it('should handle result through metrics tracking', async () => {
      const mockResult = {
        success: true,
        component: <div>Test Chart</div>,
        metadata: { executionTime: 150 }
      };

      mockOptimizedHook.result = mockResult;
      render(<ProductionGenerativeUI />);

      const input = screen.getByPlaceholderText(/Ask about Bangkok restaurants/);
      await userEvent.type(input, 'test query');
      fireEvent.submit(input.closest('form')!);

      expect(mockMetricsHook.startQuery).toHaveBeenCalled();
    });
  });

  describe('Integration with OptimizedGenerativeUI', () => {
    it('should pass correct props to OptimizedGenerativeUI', () => {
      const options = { theme: 'dark' as const };
      render(
        <ProductionGenerativeUI
          initialQuery="test query"
          options={options}
        />
      );

      expect(screen.getByTestId('query-display')).toHaveTextContent('test query');
    });

    it('should handle OptimizedGenerativeUI callbacks', () => {
      const onResult = jest.fn();
      const onError = jest.fn();

      render(
        <ProductionGenerativeUI
          onResult={onResult}
          onError={onError}
        />
      );

      fireEvent.click(screen.getByTestId('trigger-result'));
      fireEvent.click(screen.getByTestId('trigger-error'));

      expect(onResult).toHaveBeenCalled();
      expect(onError).toHaveBeenCalled();
    });
  });

  describe('Accessibility', () => {
    it('should have proper form structure', () => {
      render(<ProductionGenerativeUI />);

      const form = screen.getByRole('form');
      expect(form).toBeInTheDocument();

      const input = screen.getByRole('textbox');
      expect(input).toHaveAttribute('placeholder');
      expect(input).toHaveAttribute('type', 'text');
    });

    it('should have accessible buttons', () => {
      render(<ProductionGenerativeUI />);

      const buttons = screen.getAllByRole('button');
      buttons.forEach(button => {
        expect(button).toBeVisible();
      });
    });

    it('should show loading state accessibly', () => {
      mockOptimizedHook.loading = true;
      render(<ProductionGenerativeUI />);

      const input = screen.getByRole('textbox');
      expect(input).toBeDisabled();
    });
  });
});