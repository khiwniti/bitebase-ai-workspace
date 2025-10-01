/**
 * React Hooks for Optimized Chart Rendering
 */

import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { optimizeChartData, ProgressiveDataLoader, debounce, throttle } from './performance';
import type { PerformanceConfig } from './performance';

/**
 * Hook for optimized chart data with automatic downsampling
 */
export function useOptimizedChartData<T extends Record<string, any>>(
  data: T[],
  xField?: string,
  yField?: string,
  config?: Partial<PerformanceConfig>
): T[] {
  return useMemo(
    () => optimizeChartData(data, xField, yField, config),
    [data, xField, yField, config]
  );
}

/**
 * Hook for progressive data loading
 */
export function useProgressiveData<T>(
  data: T[],
  chunkSize: number = 1000,
  enabled: boolean = true
): {
  loadedData: T[];
  isLoading: boolean;
  progress: number;
} {
  const [loadedData, setLoadedData] = useState<T[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const loaderRef = useRef<ProgressiveDataLoader<T> | null>(null);

  useEffect(() => {
    if (!enabled || data.length < chunkSize) {
      setLoadedData(data);
      setProgress(100);
      return;
    }

    setIsLoading(true);
    setLoadedData([]);
    setProgress(0);

    const loader = new ProgressiveDataLoader(data, chunkSize);
    loaderRef.current = loader;

    const unsubscribe = loader.subscribe((chunk, isComplete) => {
      setLoadedData(prev => [...prev, ...chunk]);
      setProgress(Math.round((loadedData.length / data.length) * 100));

      if (isComplete) {
        setIsLoading(false);
        setProgress(100);
      }
    });

    loader.start();

    return () => {
      unsubscribe();
      loader.stop();
    };
  }, [data, chunkSize, enabled]);

  return { loadedData, isLoading, progress };
}

/**
 * Hook for debounced chart updates
 */
export function useDebouncedChartUpdate<T>(
  value: T,
  delay: number = 300
): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}

/**
 * Hook for throttled chart interactions
 */
export function useThrottledCallback<T extends (...args: any[]) => any>(
  callback: T,
  limit: number = 100
): T {
  const throttledFn = useMemo(
    () => throttle(callback, limit),
    [callback, limit]
  );

  return throttledFn as T;
}

/**
 * Hook for chart performance monitoring
 */
export function useChartPerformance(dataLength: number) {
  const [metrics, setMetrics] = useState({
    renderTime: 0,
    fps: 0,
    lastUpdate: Date.now()
  });

  const measureRender = useCallback(() => {
    const startTime = performance.now();

    // Use requestAnimationFrame to measure actual render time
    requestAnimationFrame(() => {
      const endTime = performance.now();
      const renderTime = endTime - startTime;
      const fps = Math.round(1000 / renderTime);

      setMetrics({
        renderTime,
        fps,
        lastUpdate: Date.now()
      });
    });
  }, []);

  useEffect(() => {
    measureRender();
  }, [dataLength, measureRender]);

  return metrics;
}

/**
 * Hook for lazy chart rendering (viewport-based)
 */
export function useLazyChartRender(ref: React.RefObject<HTMLElement>) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (!ref.current) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);
      },
      {
        threshold: 0.1,
        rootMargin: '50px'
      }
    );

    observer.observe(ref.current);

    return () => {
      observer.disconnect();
    };
  }, [ref]);

  return isVisible;
}

/**
 * Hook for chart data caching
 */
export function useCachedChartData<T>(
  key: string,
  fetcher: () => Promise<T>,
  ttl: number = 5 * 60 * 1000 // 5 minutes
): {
  data: T | null;
  isLoading: boolean;
  error: Error | null;
  refresh: () => void;
} {
  const [data, setData] = useState<T | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const cacheRef = useRef<Map<string, { data: T; timestamp: number }>>(new Map());

  const fetchData = useCallback(async () => {
    // Check cache first
    const cached = cacheRef.current.get(key);
    if (cached && Date.now() - cached.timestamp < ttl) {
      setData(cached.data);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const result = await fetcher();
      cacheRef.current.set(key, { data: result, timestamp: Date.now() });
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Unknown error'));
    } finally {
      setIsLoading(false);
    }
  }, [key, fetcher, ttl]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const refresh = useCallback(() => {
    cacheRef.current.delete(key);
    fetchData();
  }, [key, fetchData]);

  return { data, isLoading, error, refresh };
}
