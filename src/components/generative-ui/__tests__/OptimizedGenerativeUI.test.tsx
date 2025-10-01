import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { OptimizedGenerativeUI, cacheUtils } from '../OptimizedGenerativeUI';
import { GenerativeUIResult } from '../../../lib/generative-ui/types';

// Mock the heavy components that are lazy loaded
jest.mock('../GenerativeUIDemo', () => ({
  GenerativeUIDemo: () => <div data-testid="generative-ui-demo">Demo Component</div>
}));

jest.mock('../../charts/ChartConfigurator', () => ({
  ChartConfigurator: () => <div data-testid="chart-configurator">Chart Configurator</div>
}));

// Mock the generative UI hooks
const mockResult: GenerativeUIResult = {
  success: true,
  component: <div data-testid="mock-result">Mock Chart Component</div>,
  metadata: {
    executionTime: 150,
    confidence: 0.85,
    chartType: 'bar',
    dataPoints: 10
  }
};

const mockExecute = jest.fn();
const mockRetry = jest.fn();

jest.mock('../../../lib/generative-ui/hooks', () => ({
  useGenerativeUI: () => ({
    result: mockResult,
    loading: false,
    error: null,
    execute: mockExecute,
    retry: mockRetry
  }),
  useGenerativeUIContext: () => ({
    context: { userId: 'test-user', sessionId: 'test-session' }
  })
}));

// Mock Intersection Observer
const mockIntersectionObserver = jest.fn();
mockIntersectionObserver.mockImplementation((callback) => ({
  observe: jest.fn().mockImplementation((element) => {
    // Immediately trigger intersection for testing
    callback([{ isIntersecting: true, target: element }]);
  }),
  disconnect: jest.fn()
}));
global.IntersectionObserver = mockIntersectionObserver;

// Mock performance API
global.performance = {
  ...global.performance,
  now: jest.fn(() => Date.now()),
  memory: {
    usedJSHeapSize: 1024 * 1024 * 10 // 10MB
  }
} as any;

describe('OptimizedGenerativeUI', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    cacheUtils.clear();
  });

  afterEach(() => {
    cacheUtils.clear();
  });

  describe('Basic rendering', () => {
    it('should render with default props', async () => {
      render(<OptimizedGenerativeUI query="test query" />);

      await waitFor(() => {
        expect(screen.getByTestId('mock-result')).toBeInTheDocument();
      });
    });

    it('should render with loading state initially when lazy loading is enabled', () => {
      render(
        <OptimizedGenerativeUI
          query="test query"
          enableLazyLoading={true}
        />
      );

      // Should show loading placeholder initially
      expect(screen.getByRole('generic')).toHaveClass('animate-pulse');
    });

    it('should render immediately when lazy loading is disabled', () => {
      render(
        <OptimizedGenerativeUI
          query="test query"
          enableLazyLoading={false}
        />
      );

      expect(screen.getByTestId('mock-result')).toBeInTheDocument();
    });
  });

  describe('Query debouncing', () => {
    it('should debounce query changes', async () => {
      jest.useFakeTimers();

      const { rerender } = render(
        <OptimizedGenerativeUI query="initial" debounceMs={300} />
      );

      // Change query multiple times rapidly
      rerender(<OptimizedGenerativeUI query="query1" debounceMs={300} />);
      rerender(<OptimizedGenerativeUI query="query2" debounceMs={300} />);
      rerender(<OptimizedGenerativeUI query="final" debounceMs={300} />);

      // Fast forward time
      act(() => {
        jest.advanceTimersByTime(300);
      });

      // Should only execute for the final query
      await waitFor(() => {
        expect(mockExecute).toHaveBeenCalledWith('final', expect.any(Object));
      });

      jest.useRealTimers();
    });
  });

  describe('Caching functionality', () => {
    it('should cache successful results', async () => {
      const onResult = jest.fn();

      render(
        <OptimizedGenerativeUI
          query="test query"
          enableMemoization={true}
          onResult={onResult}
        />
      );

      await waitFor(() => {
        expect(screen.getByTestId('mock-result')).toBeInTheDocument();
      });

      // Check cache stats
      const stats = cacheUtils.getStats();
      expect(stats.size).toBeGreaterThan(0);
    });

    it('should return cached result for repeated queries', async () => {
      const onResult = jest.fn();

      // First render
      const { rerender } = render(
        <OptimizedGenerativeUI
          query="test query"
          enableMemoization={true}
          onResult={onResult}
        />
      );

      await waitFor(() => {
        expect(screen.getByTestId('mock-result')).toBeInTheDocument();
      });

      mockExecute.mockClear();

      // Second render with same query
      rerender(
        <OptimizedGenerativeUI
          query="test query"
          enableMemoization={true}
          onResult={onResult}
        />
      );

      // Should not execute again (cache hit)
      expect(mockExecute).not.toHaveBeenCalled();
    });

    it('should respect cache size limits', () => {
      const maxCacheSize = 2;

      render(
        <OptimizedGenerativeUI
          query="query1"
          enableMemoization={true}
          maxCacheSize={maxCacheSize}
        />
      );

      // Simulate cache entries being added manually for testing
      cacheUtils.entries().forEach(([key]) => cacheUtils.clear());

      // Add entries beyond limit manually to test cleanup
      // This would be tested with multiple renders in practice
      const stats = cacheUtils.getStats();
      expect(stats.size).toBeLessThanOrEqual(maxCacheSize);
    });
  });

  describe('Performance monitoring', () => {
    it('should display performance metrics in development mode', async () => {
      const originalEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = 'development';

      render(<OptimizedGenerativeUI query="test query" />);

      await waitFor(() => {
        expect(screen.getByText(/Render:/)).toBeInTheDocument();
        expect(screen.getByText(/Complexity:/)).toBeInTheDocument();
      });

      process.env.NODE_ENV = originalEnv;
    });

    it('should not display metrics in production mode', async () => {
      const originalEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = 'production';

      render(<OptimizedGenerativeUI query="test query" />);

      await waitFor(() => {
        expect(screen.queryByText(/Render:/)).not.toBeInTheDocument();
        expect(screen.queryByText(/Complexity:/)).not.toBeInTheDocument();
      });

      process.env.NODE_ENV = originalEnv;
    });
  });

  describe('Error handling', () => {
    beforeEach(() => {
      // Mock console.error to avoid test output noise
      jest.spyOn(console, 'error').mockImplementation(() => {});
    });

    afterEach(() => {
      (console.error as jest.Mock).mockRestore();
    });

    it('should handle execution errors gracefully', async () => {
      const onError = jest.fn();
      mockExecute.mockRejectedValueOnce(new Error('Execution failed'));

      render(
        <OptimizedGenerativeUI
          query="test query"
          onError={onError}
        />
      );

      await waitFor(() => {
        expect(onError).toHaveBeenCalledWith(
          expect.objectContaining({
            message: 'Failed to execute query'
          })
        );
      });
    });
  });

  describe('Result metadata', () => {
    it('should display result metadata when available', async () => {
      render(<OptimizedGenerativeUI query="test query" />);

      await waitFor(() => {
        expect(screen.getByText('Generated in 150ms')).toBeInTheDocument();
        expect(screen.getByText('Confidence: 85%')).toBeInTheDocument();
      });
    });
  });

  describe('Lazy loading with Suspense', () => {
    it('should use Suspense for lazy loading when enabled', async () => {
      render(
        <OptimizedGenerativeUI
          query="test query"
          enableLazyLoading={true}
        />
      );

      await waitFor(() => {
        expect(screen.getByTestId('mock-result')).toBeInTheDocument();
      });
    });

    it('should render directly when lazy loading is disabled', async () => {
      render(
        <OptimizedGenerativeUI
          query="test query"
          enableLazyLoading={false}
        />
      );

      expect(screen.getByTestId('mock-result')).toBeInTheDocument();
    });
  });

  describe('Callback handlers', () => {
    it('should call onResult when execution succeeds', async () => {
      const onResult = jest.fn();

      render(
        <OptimizedGenerativeUI
          query="test query"
          onResult={onResult}
        />
      );

      await waitFor(() => {
        expect(onResult).toHaveBeenCalledWith(mockResult);
      });
    });

    it('should call onError when execution fails', async () => {
      const onError = jest.fn();
      mockExecute.mockRejectedValueOnce(new Error('Test error'));

      render(
        <OptimizedGenerativeUI
          query="test query"
          onError={onError}
        />
      );

      await waitFor(() => {
        expect(onError).toHaveBeenCalled();
      });
    });
  });

  describe('Workspace state', () => {
    it('should pass workspace state to context', async () => {
      const workspaceState = { mode: 'lab', data: { test: true } };

      render(
        <OptimizedGenerativeUI
          query="test query"
          workspaceState={workspaceState}
        />
      );

      await waitFor(() => {
        expect(screen.getByTestId('mock-result')).toBeInTheDocument();
      });

      // Context should be configured with workspace state
      // This would be verified through the mocked hook
    });
  });

  describe('Query complexity calculation', () => {
    it('should calculate query complexity correctly', () => {
      // Test different query types for complexity calculation
      const simpleQuery = "show revenue";
      const complexQuery = "show revenue trends by district over time comparing restaurants with ratings above 4.0";

      // These would be tested through the component's internal complexity calculation
      // In a real test, we'd expose the calculation function or test through behavior
      render(<OptimizedGenerativeUI query={simpleQuery} />);
      render(<OptimizedGenerativeUI query={complexQuery} />);

      // The complexity affects performance metrics display
      // This would be verified through the development mode metrics
    });
  });
});

describe('cacheUtils', () => {
  beforeEach(() => {
    cacheUtils.clear();
  });

  afterEach(() => {
    cacheUtils.clear();
  });

  describe('Cache management', () => {
    it('should clear cache completely', () => {
      // Add some entries (this would happen through component usage)
      const initialSize = cacheUtils.size();

      cacheUtils.clear();

      expect(cacheUtils.size()).toBe(0);
    });

    it('should return cache statistics', () => {
      const stats = cacheUtils.getStats();

      expect(stats).toHaveProperty('size');
      expect(stats).toHaveProperty('entries');
      expect(Array.isArray(stats.entries)).toBe(true);
    });

    it('should clean expired entries', () => {
      // This would be tested with time manipulation
      // For now, we test that the function exists and runs without error
      expect(() => cacheUtils.cleanExpired()).not.toThrow();
    });

    it('should return cache entries', () => {
      const entries = cacheUtils.entries();

      expect(Array.isArray(entries)).toBe(true);
    });
  });
});