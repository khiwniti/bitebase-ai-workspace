import { renderHook, act, waitFor } from '@testing-library/react';
import {
  useOptimizedGenerativeUI,
  useGenerativeUIMetrics,
  useBatchGenerativeUI,
  useGenerativeUIAssistant
} from '../hooks';
import { cacheUtils } from '../OptimizedGenerativeUI';

// Mock the core generative UI hooks
const mockExecute = jest.fn();
const mockRetry = jest.fn();
const mockResult = {
  success: true,
  component: <div>Mock Chart</div>,
  metadata: { executionTime: 150, confidence: 0.85 }
};

jest.mock('../../../lib/generative-ui/hooks', () => ({
  useGenerativeUI: jest.fn(() => ({
    result: mockResult,
    loading: false,
    error: null,
    execute: mockExecute,
    retry: mockRetry
  })),
  useGenerativeUIContext: jest.fn(() => ({
    context: { userId: 'test-user', sessionId: 'test-session' }
  }))
}));

// Mock the cache utils
jest.mock('../OptimizedGenerativeUI', () => ({
  cacheUtils: {
    clear: jest.fn(),
    getStats: jest.fn(() => ({ size: 5, entries: [] })),
    cleanExpired: jest.fn()
  }
}));

// Mock localStorage
const mockLocalStorage = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn()
};
Object.defineProperty(window, 'localStorage', {
  value: mockLocalStorage
});

// Mock performance API
Object.defineProperty(global, 'performance', {
  writable: true,
  value: {
    now: jest.fn(() => Date.now())
  }
});

describe('Generative UI Hooks', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockLocalStorage.getItem.mockReturnValue(null);
  });

  describe('useOptimizedGenerativeUI', () => {
    it('should initialize with default values', () => {
      const { result } = renderHook(() =>
        useOptimizedGenerativeUI('test query')
      );

      expect(result.current.result).toBe(mockResult);
      expect(result.current.loading).toBe(false);
      expect(result.current.error).toBe(null);
      expect(result.current.canRetry).toBe(true);
      expect(result.current.retryCount).toBe(0);
    });

    it('should debounce query changes', async () => {
      jest.useFakeTimers();
      const { result, rerender } = renderHook(
        ({ query }) => useOptimizedGenerativeUI(query, {}, { debounceMs: 300 }),
        { initialProps: { query: 'initial' } }
      );

      rerender({ query: 'updated' });
      rerender({ query: 'final' });

      expect(result.current.query).toBe('initial');

      act(() => {
        jest.advanceTimersByTime(300);
      });

      expect(result.current.query).toBe('final');
      jest.useRealTimers();
    });

    it('should handle retry with exponential backoff', async () => {
      jest.useFakeTimers();
      const { result } = renderHook(() =>
        useOptimizedGenerativeUI('test query', {}, { retryDelay: 1000 })
      );

      act(() => {
        result.current.retry();
      });

      expect(result.current.isRetrying).toBe(true);

      act(() => {
        jest.advanceTimersByTime(1000);
      });

      await waitFor(() => {
        expect(mockExecute).toHaveBeenCalled();
      });

      jest.useRealTimers();
    });

    it('should respect max retry limit', () => {
      const { result } = renderHook(() =>
        useOptimizedGenerativeUI('test query', {}, { maxRetries: 2 })
      );

      // Simulate retries
      act(() => {
        result.current.retry();
      });
      act(() => {
        result.current.retry();
      });

      expect(result.current.canRetry).toBe(false);
      expect(result.current.retryCount).toBe(2);
    });

    it('should handle errors with proper error creation', async () => {
      const mockError = new Error('Test error');
      mockExecute.mockRejectedValueOnce(mockError);

      const { result } = renderHook(() =>
        useOptimizedGenerativeUI('test query')
      );

      await act(async () => {
        await result.current.retry();
      });

      expect(result.current.error).toBeTruthy();
      expect(result.current.error?.message).toContain('An unexpected error occurred');
    });

    it('should manage cache utilities', () => {
      const { result } = renderHook(() =>
        useOptimizedGenerativeUI('test query')
      );

      act(() => {
        result.current.clearCache();
      });

      expect(cacheUtils.clear).toHaveBeenCalled();

      const stats = result.current.getCacheStats();
      expect(cacheUtils.getStats).toHaveBeenCalled();
      expect(stats.size).toBe(5);
    });

    it('should handle caching configuration', () => {
      const { result } = renderHook(() =>
        useOptimizedGenerativeUI(
          'test query',
          {},
          { enableCaching: false }
        )
      );

      // Should still have access to cache utilities even when caching is disabled
      expect(typeof result.current.clearCache).toBe('function');
      expect(typeof result.current.getCacheStats).toBe('function');
    });

    it('should handle workspace state in context', () => {
      const workspaceState = { mode: 'lab', data: { test: true } };

      const { result } = renderHook(() =>
        useOptimizedGenerativeUI('test query', { workspaceState })
      );

      // Verify hook returns expected structure
      expect(result.current.result).toBe(mockResult);
    });
  });

  describe('useGenerativeUIMetrics', () => {
    it('should initialize with default metrics', () => {
      const { result } = renderHook(() => useGenerativeUIMetrics());

      expect(result.current.metrics.totalQueries).toBe(0);
      expect(result.current.metrics.averageResponseTime).toBe(0);
      expect(result.current.metrics.cacheHitRate).toBe(0);
      expect(result.current.metrics.errorRate).toBe(0);
    });

    it('should track query lifecycle', () => {
      const { result } = renderHook(() => useGenerativeUIMetrics());

      act(() => {
        result.current.startQuery('test-query-1');
      });

      act(() => {
        result.current.endQuery('test-query-1', false, false);
      });

      expect(result.current.metrics.totalQueries).toBe(1);
      expect(result.current.metrics.averageResponseTime).toBeGreaterThan(0);
    });

    it('should calculate cache hit rate correctly', () => {
      const { result } = renderHook(() => useGenerativeUIMetrics());

      act(() => {
        result.current.startQuery('query-1');
        result.current.endQuery('query-1', true, false); // cached
      });

      act(() => {
        result.current.startQuery('query-2');
        result.current.endQuery('query-2', false, false); // not cached
      });

      act(() => {
        result.current.startQuery('query-3');
        result.current.endQuery('query-3', true, false); // cached
      });

      expect(result.current.metrics.totalQueries).toBe(3);
      expect(result.current.metrics.cacheHitRate).toBeCloseTo(2/3, 2);
    });

    it('should calculate error rate correctly', () => {
      const { result } = renderHook(() => useGenerativeUIMetrics());

      act(() => {
        result.current.startQuery('query-1');
        result.current.endQuery('query-1', false, true); // error
      });

      act(() => {
        result.current.startQuery('query-2');
        result.current.endQuery('query-2', false, false); // success
      });

      expect(result.current.metrics.totalQueries).toBe(2);
      expect(result.current.metrics.errorRate).toBe(0.5);
    });

    it('should reset metrics', () => {
      const { result } = renderHook(() => useGenerativeUIMetrics());

      act(() => {
        result.current.startQuery('query-1');
        result.current.endQuery('query-1', false, false);
      });

      expect(result.current.metrics.totalQueries).toBe(1);

      act(() => {
        result.current.resetMetrics();
      });

      expect(result.current.metrics.totalQueries).toBe(0);
      expect(result.current.metrics.averageResponseTime).toBe(0);
    });

    it('should limit stored queries to 100', () => {
      const { result } = renderHook(() => useGenerativeUIMetrics());

      // Add 105 queries
      act(() => {
        for (let i = 0; i < 105; i++) {
          result.current.startQuery(`query-${i}`);
          result.current.endQuery(`query-${i}`, false, false);
        }
      });

      expect(result.current.metrics.totalQueries).toBe(100);
    });

    it('should handle missing start time gracefully', () => {
      const { result } = renderHook(() => useGenerativeUIMetrics());

      act(() => {
        result.current.endQuery('nonexistent-query', false, false);
      });

      expect(result.current.metrics.totalQueries).toBe(0);
    });
  });

  describe('useBatchGenerativeUI', () => {
    it('should initialize with empty state', () => {
      const { result } = renderHook(() => useBatchGenerativeUI());

      expect(result.current.results.size).toBe(0);
      expect(result.current.errors.size).toBe(0);
      expect(result.current.loading.size).toBe(0);
    });

    it('should execute batch queries successfully', async () => {
      mockExecute.mockResolvedValue(mockResult);
      const { result } = renderHook(() => useBatchGenerativeUI());

      const queries = [
        { id: 'query-1', query: 'Show revenue trends' },
        { id: 'query-2', query: 'Analyze customers' }
      ];

      await act(async () => {
        await result.current.executeBatch(queries);
      });

      expect(result.current.getResult('query-1')).toBe(mockResult);
      expect(result.current.getResult('query-2')).toBe(mockResult);
      expect(result.current.loading.size).toBe(0);
    });

    it('should handle batch query errors', async () => {
      mockExecute.mockRejectedValue(new Error('Query failed'));
      const { result } = renderHook(() => useBatchGenerativeUI());

      const queries = [{ id: 'query-1', query: 'Invalid query' }];

      await act(async () => {
        await result.current.executeBatch(queries);
      });

      expect(result.current.getError('query-1')).toBeTruthy();
      expect(result.current.getError('query-1')?.message).toContain('Query failed');
      expect(result.current.getResult('query-1')).toBeUndefined();
    });

    it('should track loading state during batch execution', async () => {
      let resolvePromise: (value: any) => void;
      const promise = new Promise(resolve => {
        resolvePromise = resolve;
      });
      mockExecute.mockReturnValue(promise);

      const { result } = renderHook(() => useBatchGenerativeUI());

      const queries = [{ id: 'query-1', query: 'Slow query' }];

      act(() => {
        result.current.executeBatch(queries);
      });

      expect(result.current.isLoading('query-1')).toBe(true);

      await act(async () => {
        resolvePromise!(mockResult);
        await promise;
      });

      expect(result.current.isLoading('query-1')).toBe(false);
    });

    it('should clear results and errors', () => {
      const { result } = renderHook(() => useBatchGenerativeUI());

      // Manually set some state for testing
      act(() => {
        result.current.clearResults();
      });

      expect(result.current.results.size).toBe(0);
      expect(result.current.errors.size).toBe(0);
      expect(result.current.loading.size).toBe(0);
    });

    it('should handle mixed success and failure in batch', async () => {
      mockExecute
        .mockResolvedValueOnce(mockResult)
        .mockRejectedValueOnce(new Error('Failed'));

      const { result } = renderHook(() => useBatchGenerativeUI());

      const queries = [
        { id: 'success-query', query: 'Good query' },
        { id: 'error-query', query: 'Bad query' }
      ];

      const batchResult = await act(async () => {
        return await result.current.executeBatch(queries);
      });

      expect(batchResult.successCount).toBe(1);
      expect(batchResult.errorCount).toBe(1);
      expect(result.current.getResult('success-query')).toBe(mockResult);
      expect(result.current.getError('error-query')).toBeTruthy();
    });

    it('should pass options to individual queries', async () => {
      mockExecute.mockResolvedValue(mockResult);
      const { result } = renderHook(() => useBatchGenerativeUI());

      const queries = [
        {
          id: 'query-1',
          query: 'Test query',
          options: { theme: 'dark' as const }
        }
      ];

      await act(async () => {
        await result.current.executeBatch(queries);
      });

      expect(mockExecute).toHaveBeenCalledWith(
        'Test query',
        expect.any(Object),
        { theme: 'dark' }
      );
    });
  });

  describe('useGenerativeUIAssistant', () => {
    beforeEach(() => {
      mockLocalStorage.getItem.mockReturnValue(null);
    });

    it('should initialize with empty state when no stored history', () => {
      const { result } = renderHook(() => useGenerativeUIAssistant());

      expect(result.current.suggestions).toEqual([]);
      expect(result.current.queryHistory).toEqual([]);
    });

    it('should load query history from localStorage', () => {
      const storedHistory = ['Previous query 1', 'Previous query 2'];
      mockLocalStorage.getItem.mockReturnValue(JSON.stringify(storedHistory));

      const { result } = renderHook(() => useGenerativeUIAssistant());

      expect(result.current.queryHistory).toEqual(storedHistory);
    });

    it('should handle corrupted localStorage data', () => {
      mockLocalStorage.getItem.mockReturnValue('corrupted json');
      const consoleSpy = jest.spyOn(console, 'warn').mockImplementation();

      const { result } = renderHook(() => useGenerativeUIAssistant());

      expect(result.current.queryHistory).toEqual([]);
      expect(consoleSpy).toHaveBeenCalledWith('Failed to parse query history:', expect.any(Error));

      consoleSpy.mockRestore();
    });

    it('should save queries to history', () => {
      const { result } = renderHook(() => useGenerativeUIAssistant());

      act(() => {
        result.current.saveQuery('New query');
      });

      expect(result.current.queryHistory).toContain('New query');
      expect(mockLocalStorage.setItem).toHaveBeenCalledWith(
        'generative-ui-query-history',
        JSON.stringify(['New query'])
      );
    });

    it('should not save empty queries', () => {
      const { result } = renderHook(() => useGenerativeUIAssistant());

      act(() => {
        result.current.saveQuery('   ');
      });

      expect(result.current.queryHistory).toEqual([]);
      expect(mockLocalStorage.setItem).not.toHaveBeenCalled();
    });

    it('should prevent duplicate queries in history', () => {
      const { result } = renderHook(() => useGenerativeUIAssistant());

      act(() => {
        result.current.saveQuery('Same query');
        result.current.saveQuery('Different query');
        result.current.saveQuery('Same query');
      });

      expect(result.current.queryHistory).toEqual(['Same query', 'Different query']);
    });

    it('should limit history to 50 entries', () => {
      const { result } = renderHook(() => useGenerativeUIAssistant());

      act(() => {
        for (let i = 0; i < 55; i++) {
          result.current.saveQuery(`Query ${i}`);
        }
      });

      expect(result.current.queryHistory).toHaveLength(50);
      expect(result.current.queryHistory[0]).toBe('Query 54'); // Most recent first
    });

    it('should generate suggestions based on partial query', () => {
      const { result } = renderHook(() => useGenerativeUIAssistant());

      // Add some history first
      act(() => {
        result.current.saveQuery('Show revenue by district');
        result.current.saveQuery('Analyze customer data');
      });

      act(() => {
        result.current.getSuggestions('revenue');
      });

      expect(result.current.suggestions).toContain('Show revenue by district');
      expect(result.current.suggestions).toContain('Show revenue by district'); // From common queries
    });

    it('should limit suggestions to 5 items', () => {
      const { result } = renderHook(() => useGenerativeUIAssistant());

      // Add history that would match
      act(() => {
        for (let i = 0; i < 10; i++) {
          result.current.saveQuery(`Revenue query ${i}`);
        }
      });

      act(() => {
        result.current.getSuggestions('revenue');
      });

      expect(result.current.suggestions).toHaveLength(5);
    });

    it('should clear suggestions for empty query', () => {
      const { result } = renderHook(() => useGenerativeUIAssistant());

      act(() => {
        result.current.getSuggestions('test');
        result.current.getSuggestions('');
      });

      expect(result.current.suggestions).toEqual([]);
    });

    it('should provide Bangkok F&B specific suggestions', () => {
      const { result } = renderHook(() => useGenerativeUIAssistant());

      act(() => {
        result.current.getSuggestions('restaurant');
      });

      expect(result.current.suggestions.some(s =>
        s.toLowerCase().includes('restaurant')
      )).toBe(true);
    });

    it('should clear history', () => {
      const { result } = renderHook(() => useGenerativeUIAssistant());

      act(() => {
        result.current.saveQuery('Test query');
        result.current.clearHistory();
      });

      expect(result.current.queryHistory).toEqual([]);
      expect(mockLocalStorage.removeItem).toHaveBeenCalledWith('generative-ui-query-history');
    });

    it('should handle case-insensitive matching', () => {
      const { result } = renderHook(() => useGenerativeUIAssistant());

      act(() => {
        result.current.saveQuery('Show Revenue Trends');
        result.current.getSuggestions('revenue');
      });

      expect(result.current.suggestions).toContain('Show Revenue Trends');
    });
  });

  describe('Hook integration', () => {
    it('should work together for complete workflow', async () => {
      const { result: optimizedResult } = renderHook(() =>
        useOptimizedGenerativeUI('test query')
      );

      const { result: metricsResult } = renderHook(() =>
        useGenerativeUIMetrics()
      );

      const { result: assistantResult } = renderHook(() =>
        useGenerativeUIAssistant()
      );

      // Simulate complete workflow
      act(() => {
        assistantResult.current.saveQuery('test query');
        metricsResult.current.startQuery('test-1');
      });

      expect(assistantResult.current.queryHistory).toContain('test query');

      act(() => {
        metricsResult.current.endQuery('test-1', false, false);
      });

      expect(metricsResult.current.metrics.totalQueries).toBe(1);
      expect(optimizedResult.current.result).toBe(mockResult);
    });
  });
});