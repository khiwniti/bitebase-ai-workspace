'use client';

import React, {
  memo,
  useMemo,
  useCallback,
  useState,
  useEffect,
  useRef,
  Suspense,
  lazy
} from 'react';
import { GenerativeUIErrorBoundary, createGenerativeUIError } from './GenerativeUIErrorBoundary';
import { useGenerativeUI, useGenerativeUIContext } from '../lib/generative-ui/hooks';
import { GenerativeUIRequest, GenerativeUIResult, GenerativeUIOptions } from '../lib/generative-ui/types';
import PerformanceOptimizer, { usePerformanceMonitoring, ProductionMonitor } from './PerformanceOptimizer';
import { Loader2, Zap, Eye, Settings, AlertTriangle, MessageSquare } from 'lucide-react';

// Lazy load heavy components
const GenerativeUIDemo = lazy(() => import('./GenerativeUIDemo').then(module => ({ default: module.GenerativeUIDemo })));
const ChartConfigurator = lazy(() => import('../charts/ChartConfigurator').then(module => ({ default: module.ChartConfigurator })));

interface OptimizedGenerativeUIProps {
  query: string;
  options?: Partial<GenerativeUIOptions>;
  workspaceState?: any;
  onResult?: (result: GenerativeUIResult) => void;
  onError?: (error: Error) => void;
  className?: string;
  enableLazyLoading?: boolean;
  enableMemoization?: boolean;
  debounceMs?: number;
  maxCacheSize?: number;
}

interface CacheEntry {
  result: GenerativeUIResult;
  timestamp: number;
  query: string;
  queryHash: string;
}

// Memoized query result cache
const queryCache = new Map<string, CacheEntry>();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes
const DEFAULT_MAX_CACHE_SIZE = 50;

// Utility function to generate query hash for caching
function generateQueryHash(query: string, options?: Partial<GenerativeUIOptions>): string {
  const normalizedQuery = query.toLowerCase().trim();
  const optionsString = JSON.stringify(options || {});
  return btoa(normalizedQuery + optionsString).replace(/[^a-zA-Z0-9]/g, '');
}

// Utility function to clean expired cache entries
function cleanExpiredCache(): void {
  const now = Date.now();
  for (const [key, entry] of queryCache.entries()) {
    if (now - entry.timestamp > CACHE_TTL) {
      queryCache.delete(key);
    }
  }
}

// Enhanced performance monitoring with PerformanceOptimizer
function useAdvancedPerformanceMonitor(query: string, componentName: string = 'OptimizedGenerativeUI') {
  const { startMeasurement, endMeasurement, recordMetric } = usePerformanceMonitoring(componentName);
  const [metrics, setMetrics] = useState<{
    renderTime: number;
    cacheHit: boolean;
    queryComplexity: number;
    memoryUsage?: number;
    bundleSize?: number;
    errorRate: number;
    componentCount: number;
    rerenderCount: number;
  }>({
    renderTime: 0,
    cacheHit: false,
    queryComplexity: 0,
    memoryUsage: 0,
    bundleSize: 0,
    errorRate: 0,
    componentCount: 1,
    rerenderCount: 0
  });

  const rerenderCountRef = useRef(0);

  const startAdvancedMeasurement = useCallback(() => {
    startMeasurement();
    rerenderCountRef.current += 1;
  }, [startMeasurement]);

  const endAdvancedMeasurement = useCallback((cacheHit: boolean = false, hasError: boolean = false) => {
    const renderTime = endMeasurement();
    const queryComplexity = calculateQueryComplexity(query);
    const memoryUsage = (performance as any).memory?.usedJSHeapSize || 0;

    const newMetrics = {
      renderTime,
      cacheHit,
      queryComplexity,
      memoryUsage,
      bundleSize: 0, // Could be calculated from webpack stats
      errorRate: hasError ? 1 : 0,
      componentCount: 1,
      rerenderCount: rerenderCountRef.current
    };

    setMetrics(newMetrics);

    // Record advanced metrics with PerformanceOptimizer
    recordMetric({
      renderTime,
      memoryUsage,
      queryComplexity,
      cacheHitRate: cacheHit ? 1 : 0,
      errorRate: hasError ? 1 : 0,
      componentCount: 1,
      rerenderCount: rerenderCountRef.current
    });

    // Report to production monitoring if in production
    if (process.env.NODE_ENV === 'production') {
      ProductionMonitor.reportPerformance({
        renderTime,
        memoryUsage,
        queryComplexity,
        cacheHitRate: cacheHit ? 1 : 0,
        errorRate: hasError ? 1 : 0,
        componentCount: 1,
        rerenderCount: rerenderCountRef.current,
        timestamp: Date.now()
      });
    }
  }, [endMeasurement, query, recordMetric]);

  return { metrics, startMeasurement: startAdvancedMeasurement, endMeasurement: endAdvancedMeasurement };
}

function calculateQueryComplexity(query: string): number {
  if (!query) return 0;

  const factors = {
    length: Math.min(query.length / 100, 1),
    keywords: (query.match(/\b(show|compare|analyze|calculate|filter|group|sort)\b/gi) || []).length * 0.2,
    entities: (query.match(/\b(restaurant|district|revenue|customer|rating)\b/gi) || []).length * 0.1,
    complexity: (query.match(/\b(over time|by|across|between|correlation|trend)\b/gi) || []).length * 0.3
  };

  return Math.min(Object.values(factors).reduce((sum, val) => sum + val, 0), 1);
}

// Memoized GenerativeUI component with performance optimizations
export const OptimizedGenerativeUI = memo(function OptimizedGenerativeUI({
  query,
  options = {},
  workspaceState,
  onResult,
  onError,
  className = '',
  enableLazyLoading = true,
  enableMemoization = true,
  debounceMs = 300,
  maxCacheSize = DEFAULT_MAX_CACHE_SIZE
}: OptimizedGenerativeUIProps) {
  const [debouncedQuery, setDebouncedQuery] = useState(query);
  const [isVisible, setIsVisible] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const { metrics, startMeasurement, endMeasurement } = useAdvancedPerformanceMonitor(debouncedQuery, 'OptimizedGenerativeUI');

  // Debounce query updates
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query);
    }, debounceMs);

    return () => clearTimeout(timer);
  }, [query, debounceMs]);

  // Intersection observer for lazy loading
  useEffect(() => {
    if (!enableLazyLoading) {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => observer.disconnect();
  }, [enableLazyLoading]);

  // Cache management
  useEffect(() => {
    if (queryCache.size > maxCacheSize) {
      cleanExpiredCache();

      // If still over limit, remove oldest entries
      if (queryCache.size > maxCacheSize) {
        const sortedEntries = Array.from(queryCache.entries())
          .sort(([, a], [, b]) => a.timestamp - b.timestamp);

        const toRemove = sortedEntries.slice(0, queryCache.size - maxCacheSize);
        toRemove.forEach(([key]) => queryCache.delete(key));
      }
    }
  }, [maxCacheSize]);

  // Memoized context setup
  const contextConfig = useMemo(() => ({
    userId: 'optimized-user',
    sessionId: `optimized-${Date.now()}`,
    workspaceState
  }), [workspaceState]);

  const { context } = useGenerativeUIContext(contextConfig);

  // Memoized options
  const memoizedOptions = useMemo(() => ({
    theme: 'light' as const,
    responsive: true,
    interactive: true,
    showControls: false,
    enableCaching: enableMemoization,
    ...options
  }), [options, enableMemoization]);

  // Check cache before executing
  const getCachedResult = useCallback((queryToCheck: string): GenerativeUIResult | null => {
    if (!enableMemoization || !queryToCheck.trim()) return null;

    const queryHash = generateQueryHash(queryToCheck, memoizedOptions);
    const cached = queryCache.get(queryHash);

    if (cached && (Date.now() - cached.timestamp) < CACHE_TTL) {
      return cached.result;
    }

    return null;
  }, [enableMemoization, memoizedOptions]);

  // Cache result after execution
  const setCachedResult = useCallback((queryToCache: string, result: GenerativeUIResult) => {
    if (!enableMemoization || !queryToCache.trim()) return;

    const queryHash = generateQueryHash(queryToCache, memoizedOptions);
    queryCache.set(queryHash, {
      result,
      timestamp: Date.now(),
      query: queryToCache,
      queryHash
    });
  }, [enableMemoization, memoizedOptions]);

  const {
    result,
    loading,
    error,
    execute,
    retry
  } = useGenerativeUI(debouncedQuery, memoizedOptions);

  // Enhanced execute function with caching
  const executeWithCache = useCallback(async (queryToExecute: string) => {
    if (!queryToExecute.trim()) return;

    startMeasurement();

    // Check cache first
    const cachedResult = getCachedResult(queryToExecute);
    if (cachedResult) {
      endMeasurement(true);
      onResult?.(cachedResult);
      return;
    }

    try {
      const newResult = await execute(queryToExecute, context);
      if (newResult?.success) {
        setCachedResult(queryToExecute, newResult);
        onResult?.(newResult);
      }
      endMeasurement(false);
    } catch (err) {
      endMeasurement(false, true); // Pass hasError = true
      const enhancedError = createGenerativeUIError(
        'Failed to execute query',
        {
          phase: 'generation',
          query: queryToExecute,
          context: { options: memoizedOptions, metrics }
        }
      );

      // Report error to production monitoring
      if (process.env.NODE_ENV === 'production') {
        ProductionMonitor.reportError(enhancedError, {
          query: queryToExecute,
          options: memoizedOptions,
          metrics,
          timestamp: Date.now()
        });
      }

      onError?.(enhancedError);
    }
  }, [execute, context, getCachedResult, setCachedResult, onResult, onError, startMeasurement, endMeasurement, memoizedOptions, metrics]);

  // Execute query when it changes and component is visible
  useEffect(() => {
    if (isVisible && debouncedQuery && debouncedQuery.trim()) {
      executeWithCache(debouncedQuery);
    }
  }, [debouncedQuery, isVisible, executeWithCache]);

  // Render loading placeholder if not visible yet
  if (!isVisible) {
    return (
      <div ref={containerRef} className={`min-h-[200px] ${className}`}>
        <div className="flex items-center justify-center h-full">
          <div className="animate-pulse bg-gray-200 rounded-lg w-full h-48"></div>
        </div>
      </div>
    );
  }

  return (
    <div ref={containerRef} className={className}>
      <GenerativeUIErrorBoundary
        onError={(error, errorInfo) => {
          console.error('OptimizedGenerativeUI Error:', { error, errorInfo, metrics });
          onError?.(error);
        }}
        enableRecovery={true}
        showDetails={process.env.NODE_ENV === 'development'}
      >
        <GenerativeUIContent
          result={result}
          loading={loading}
          error={error}
          metrics={metrics}
          onRetry={() => executeWithCache(debouncedQuery)}
          enableLazyLoading={enableLazyLoading}
        />
      </GenerativeUIErrorBoundary>
    </div>
  );
});

// Memoized content component
const GenerativeUIContent = memo(function GenerativeUIContent({
  result,
  loading,
  error,
  metrics,
  onRetry,
  enableLazyLoading
}: {
  result: GenerativeUIResult | null;
  loading: boolean;
  error: Error | null;
  metrics: any;
  onRetry: () => void;
  enableLazyLoading: boolean;
}) {
  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="flex items-center space-x-3">
          <Loader2 className="w-6 h-6 animate-spin text-blue-500" />
          <span className="text-gray-600">Generating visualization...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 border border-red-200 rounded-lg bg-red-50">
        <div className="flex items-center space-x-2 mb-2">
          <AlertTriangle className="w-5 h-5 text-red-500" />
          <span className="font-medium text-red-800">Error</span>
        </div>
        <p className="text-red-700 mb-3">{error.message}</p>
        <button
          onClick={onRetry}
          className="px-3 py-1 text-sm bg-red-100 text-red-700 rounded hover:bg-red-200"
        >
          Retry
        </button>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="text-center p-8 text-gray-500">
        <MessageSquare className="w-12 h-12 mx-auto mb-3 text-gray-300" />
        <p>Enter a query to generate a visualization</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Performance metrics in development */}
      {process.env.NODE_ENV === 'development' && (
        <div className="text-xs text-gray-500 p-2 bg-gray-50 rounded">
          <div className="flex items-center space-x-4">
            <span className="flex items-center space-x-1">
              <Zap className="w-3 h-3" />
              <span>Render: {metrics.renderTime.toFixed(1)}ms</span>
            </span>
            {metrics.cacheHit && (
              <span className="flex items-center space-x-1 text-green-600">
                <Eye className="w-3 h-3" />
                <span>Cache Hit</span>
              </span>
            )}
            <span className="flex items-center space-x-1">
              <Settings className="w-3 h-3" />
              <span>Complexity: {(metrics.queryComplexity * 100).toFixed(0)}%</span>
            </span>
          </div>
        </div>
      )}

      {/* Main result content */}
      <div className="relative">
        {enableLazyLoading ? (
          <Suspense
            fallback={
              <div className="animate-pulse bg-gray-200 rounded-lg h-48"></div>
            }
          >
            {result.component}
          </Suspense>
        ) : (
          result.component
        )}
      </div>

      {/* Result metadata */}
      {result.metadata && (
        <div className="text-xs text-gray-500 mt-2">
          Generated in {result.metadata.executionTime}ms
          {result.metadata.confidence && (
            <span className="ml-2">
              Confidence: {(result.metadata.confidence * 100).toFixed(0)}%
            </span>
          )}
        </div>
      )}
    </div>
  );
});

// Export cache utilities for external management
export const cacheUtils = {
  clear: () => queryCache.clear(),
  size: () => queryCache.size,
  entries: () => Array.from(queryCache.entries()),
  cleanExpired: cleanExpiredCache,
  getStats: () => ({
    size: queryCache.size,
    entries: Array.from(queryCache.entries()).map(([key, entry]) => ({
      key,
      query: entry.query,
      timestamp: entry.timestamp,
      age: Date.now() - entry.timestamp
    }))
  })
};

export default OptimizedGenerativeUI;