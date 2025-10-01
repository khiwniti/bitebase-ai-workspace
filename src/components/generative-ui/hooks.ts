'use client';

import { useCallback, useEffect, useState, useRef, useMemo } from 'react';
import { useGenerativeUI, useGenerativeUIContext } from '../../lib/generative-ui/hooks';
import { GenerativeUIResult, GenerativeUIOptions } from '../../lib/generative-ui/types';
import { GenerativeUIError, createGenerativeUIError } from './GenerativeUIErrorBoundary';
import { cacheUtils } from './OptimizedGenerativeUI';

// Enhanced hook that combines optimized performance with error handling
export function useOptimizedGenerativeUI(
  query: string,
  options: Partial<GenerativeUIOptions> = {},
  config: {
    enableCaching?: boolean;
    enableRetry?: boolean;
    debounceMs?: number;
    maxRetries?: number;
    retryDelay?: number;
  } = {}
) {
  const {
    enableCaching = true,
    enableRetry = true,
    debounceMs = 300,
    maxRetries = 3,
    retryDelay = 1000
  } = config;

  const [debouncedQuery, setDebouncedQuery] = useState(query);
  const [error, setError] = useState<GenerativeUIError | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [isRetrying, setIsRetrying] = useState(false);
  const retryTimeoutRef = useRef<NodeJS.Timeout>();

  // Debounce query changes
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query);
      setError(null);
      setRetryCount(0);
    }, debounceMs);

    return () => clearTimeout(timer);
  }, [query, debounceMs]);

  // Memoized options with caching
  const memoizedOptions = useMemo(() => ({
    theme: 'light' as const,
    responsive: true,
    interactive: true,
    showControls: false,
    enableCaching,
    ...options
  }), [options, enableCaching]);

  // Context setup
  const contextConfig = useMemo(() => ({
    userId: 'optimized-user',
    sessionId: `optimized-${Date.now()}`,
    workspaceState: options.workspaceState
  }), [options.workspaceState]);

  const { context } = useGenerativeUIContext(contextConfig);
  const {
    result,
    loading,
    error: hookError,
    execute,
    retry: hookRetry
  } = useGenerativeUI(debouncedQuery, memoizedOptions);

  // Enhanced error handling
  const handleError = useCallback((err: unknown, phase: 'parsing' | 'generation' | 'rendering' | 'data-fetching' = 'generation') => {
    let generativeError: GenerativeUIError;

    if (err instanceof Error) {
      generativeError = createGenerativeUIError(err.message, {
        phase,
        query: debouncedQuery,
        context: { options: memoizedOptions, retryCount },
        canRetry: enableRetry && retryCount < maxRetries,
        suggestions: getErrorSuggestions(phase, err.message)
      });
    } else {
      generativeError = createGenerativeUIError(
        'An unexpected error occurred',
        {
          phase,
          query: debouncedQuery,
          context: { originalError: err },
          canRetry: enableRetry && retryCount < maxRetries
        }
      );
    }

    setError(generativeError);
    return generativeError;
  }, [debouncedQuery, memoizedOptions, retryCount, enableRetry, maxRetries]);

  // Enhanced retry mechanism
  const retryExecution = useCallback(async () => {
    if (!enableRetry || retryCount >= maxRetries) {
      return;
    }

    setIsRetrying(true);
    setError(null);

    try {
      await new Promise(resolve => setTimeout(resolve, retryDelay * Math.pow(2, retryCount)));

      const newResult = await execute(debouncedQuery, context);
      setRetryCount(0);
      setIsRetrying(false);
      return newResult;
    } catch (err) {
      setRetryCount(prev => prev + 1);
      setIsRetrying(false);
      handleError(err, 'generation');
    }
  }, [enableRetry, retryCount, maxRetries, retryDelay, execute, debouncedQuery, context, handleError]);

  // Cache management
  const clearCache = useCallback(() => {
    cacheUtils.clear();
  }, []);

  const getCacheStats = useCallback(() => {
    return cacheUtils.getStats();
  }, []);

  // Expose hook error if not handled internally
  useEffect(() => {
    if (hookError && !error) {
      handleError(hookError, 'generation');
    }
  }, [hookError, error, handleError]);

  // Cleanup retry timeout
  useEffect(() => {
    return () => {
      if (retryTimeoutRef.current) {
        clearTimeout(retryTimeoutRef.current);
      }
    };
  }, []);

  return {
    result,
    loading: loading || isRetrying,
    error: error || hookError,
    execute,
    retry: retryExecution,
    canRetry: enableRetry && retryCount < maxRetries,
    retryCount,
    isRetrying,
    clearCache,
    getCacheStats,
    query: debouncedQuery
  };
}

// Hook for monitoring generative UI performance across components
export function useGenerativeUIMetrics() {
  const [metrics, setMetrics] = useState<{
    totalQueries: number;
    averageResponseTime: number;
    cacheHitRate: number;
    errorRate: number;
    lastUpdated: Date;
  }>({
    totalQueries: 0,
    averageResponseTime: 0,
    cacheHitRate: 0,
    errorRate: 0,
    lastUpdated: new Date()
  });

  const metricsRef = useRef({
    queries: [] as Array<{ duration: number; cached: boolean; error: boolean; timestamp: Date }>,
    startTimes: new Map<string, number>()
  });

  const startQuery = useCallback((queryId: string) => {
    metricsRef.current.startTimes.set(queryId, performance.now());
  }, []);

  const endQuery = useCallback((queryId: string, cached: boolean = false, error: boolean = false) => {
    const startTime = metricsRef.current.startTimes.get(queryId);
    if (!startTime) return;

    const duration = performance.now() - startTime;
    metricsRef.current.queries.push({
      duration,
      cached,
      error,
      timestamp: new Date()
    });

    // Keep only last 100 queries for metrics
    if (metricsRef.current.queries.length > 100) {
      metricsRef.current.queries.shift();
    }

    metricsRef.current.startTimes.delete(queryId);

    // Update metrics
    const queries = metricsRef.current.queries;
    const totalQueries = queries.length;
    const averageResponseTime = queries.reduce((sum, q) => sum + q.duration, 0) / totalQueries;
    const cacheHits = queries.filter(q => q.cached).length;
    const errors = queries.filter(q => q.error).length;

    setMetrics({
      totalQueries,
      averageResponseTime,
      cacheHitRate: totalQueries > 0 ? cacheHits / totalQueries : 0,
      errorRate: totalQueries > 0 ? errors / totalQueries : 0,
      lastUpdated: new Date()
    });
  }, []);

  const resetMetrics = useCallback(() => {
    metricsRef.current.queries = [];
    metricsRef.current.startTimes.clear();
    setMetrics({
      totalQueries: 0,
      averageResponseTime: 0,
      cacheHitRate: 0,
      errorRate: 0,
      lastUpdated: new Date()
    });
  }, []);

  return {
    metrics,
    startQuery,
    endQuery,
    resetMetrics
  };
}

// Hook for batch generative UI operations
export function useBatchGenerativeUI() {
  const [batchResults, setBatchResults] = useState<Map<string, GenerativeUIResult>>(new Map());
  const [batchLoading, setBatchLoading] = useState<Set<string>>(new Set());
  const [batchErrors, setBatchErrors] = useState<Map<string, GenerativeUIError>>(new Map());

  const { context } = useGenerativeUIContext();
  const { execute } = useGenerativeUI('', {});

  const executeBatch = useCallback(async (
    queries: Array<{ id: string; query: string; options?: Partial<GenerativeUIOptions> }>
  ) => {
    // Set loading state for all queries
    setBatchLoading(new Set(queries.map(q => q.id)));

    // Clear previous errors
    setBatchErrors(new Map());

    // Execute all queries in parallel
    const promises = queries.map(async ({ id, query, options = {} }) => {
      try {
        const result = await execute(query, context, options);
        return { id, result, error: null };
      } catch (error) {
        const generativeError = createGenerativeUIError(
          error instanceof Error ? error.message : 'Batch execution failed',
          {
            phase: 'generation',
            query,
            context: { batchId: id }
          }
        );
        return { id, result: null, error: generativeError };
      }
    });

    const results = await Promise.allSettled(promises);

    // Process results
    const newResults = new Map<string, GenerativeUIResult>();
    const newErrors = new Map<string, GenerativeUIError>();

    results.forEach((result, index) => {
      const queryId = queries[index].id;

      if (result.status === 'fulfilled') {
        const { id, result: queryResult, error } = result.value;
        if (queryResult) {
          newResults.set(id, queryResult);
        }
        if (error) {
          newErrors.set(id, error);
        }
      } else {
        newErrors.set(queryId, createGenerativeUIError(
          'Batch promise rejected',
          {
            phase: 'generation',
            query: queries[index].query,
            context: { batchId: queryId }
          }
        ));
      }
    });

    setBatchResults(newResults);
    setBatchErrors(newErrors);
    setBatchLoading(new Set());

    return {
      results: newResults,
      errors: newErrors,
      successCount: newResults.size,
      errorCount: newErrors.size
    };
  }, [execute, context]);

  const getResult = useCallback((id: string) => {
    return batchResults.get(id);
  }, [batchResults]);

  const getError = useCallback((id: string) => {
    return batchErrors.get(id);
  }, [batchErrors]);

  const isLoading = useCallback((id: string) => {
    return batchLoading.has(id);
  }, [batchLoading]);

  const clearResults = useCallback(() => {
    setBatchResults(new Map());
    setBatchErrors(new Map());
    setBatchLoading(new Set());
  }, []);

  return {
    executeBatch,
    getResult,
    getError,
    isLoading,
    clearResults,
    results: batchResults,
    errors: batchErrors,
    loading: batchLoading
  };
}

// Hook for generative UI query suggestions and auto-completion
export function useGenerativeUIAssistant() {
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [queryHistory, setQueryHistory] = useState<string[]>([]);

  // Load query history from localStorage
  useEffect(() => {
    const stored = localStorage.getItem('generative-ui-query-history');
    if (stored) {
      try {
        setQueryHistory(JSON.parse(stored));
      } catch (error) {
        console.warn('Failed to parse query history:', error);
      }
    }
  }, []);

  // Save query to history
  const saveQuery = useCallback((query: string) => {
    if (!query.trim()) return;

    setQueryHistory(prev => {
      const newHistory = [query, ...prev.filter(q => q !== query)].slice(0, 50);
      localStorage.setItem('generative-ui-query-history', JSON.stringify(newHistory));
      return newHistory;
    });
  }, []);

  // Generate suggestions based on partial query
  const getSuggestions = useCallback((partialQuery: string) => {
    if (!partialQuery.trim()) {
      setSuggestions([]);
      return;
    }

    const query = partialQuery.toLowerCase();

    // Common Bangkok F&B query patterns
    const commonQueries = [
      'Show revenue by district',
      'Compare restaurant ratings across Bangkok',
      'Top 10 restaurants by revenue',
      'Monthly sales trends',
      'Customer demographics by area',
      'Popular menu items analysis',
      'Seasonal revenue patterns',
      'Restaurant density map',
      'Average order value trends',
      'Peak hours analysis'
    ];

    // Filter suggestions based on query
    const matchingSuggestions = [
      ...queryHistory.filter(h => h.toLowerCase().includes(query)),
      ...commonQueries.filter(c => c.toLowerCase().includes(query))
    ].slice(0, 5);

    setSuggestions(matchingSuggestions);
  }, [queryHistory]);

  // Clear history
  const clearHistory = useCallback(() => {
    setQueryHistory([]);
    localStorage.removeItem('generative-ui-query-history');
  }, []);

  return {
    suggestions,
    queryHistory,
    getSuggestions,
    saveQuery,
    clearHistory
  };
}

// Utility functions
function getErrorSuggestions(phase: string, message: string): string[] {
  const baseSuggestions = [
    'Try a simpler query',
    'Check your internet connection',
    'Refresh the page and try again'
  ];

  switch (phase) {
    case 'parsing':
      return [
        'Use simpler language in your query',
        'Check for typos in restaurant or district names',
        'Try breaking down complex requests into simpler parts',
        ...baseSuggestions
      ];
    case 'generation':
      return [
        'Try a different chart type',
        'Simplify your data requirements',
        'Check if the requested visualization is supported',
        ...baseSuggestions
      ];
    case 'rendering':
      return [
        'Try reducing the amount of data being visualized',
        'Check if your browser supports the chart type',
        'Clear your browser cache',
        ...baseSuggestions
      ];
    case 'data-fetching':
      return [
        'Verify the data source is available',
        'Try a simpler query with less filtering',
        'Check if you have the necessary permissions',
        ...baseSuggestions
      ];
    default:
      return baseSuggestions;
  }
}

export default useOptimizedGenerativeUI;