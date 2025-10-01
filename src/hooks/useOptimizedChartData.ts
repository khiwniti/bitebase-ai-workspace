/**
 * React hooks for optimized chart data rendering
 * Provides automatic downsampling, progressive loading, and performance monitoring
 */

import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { optimizeChartData, ProgressiveDataLoader, debounce } from '@/lib/charts/performance';
import { ChartDataOptimizer } from '@/lib/charts/downsampling';

export interface UseOptimizedChartDataOptions {
  maxPoints?: number;
  xKey?: string;
  yKey?: string;
  enableProgressiveLoading?: boolean;
  chunkSize?: number;
  debounceMs?: number;
}

/**
 * Hook for optimized chart data with automatic downsampling
 */
export function useOptimizedChartData<T extends Record<string, any>>(
  data: T[],
  options: UseOptimizedChartDataOptions = {}
) {
  const {
    maxPoints = 5000,
    xKey = 'x',
    yKey = 'y',
    enableProgressiveLoading = false,
    chunkSize = 1000,
    debounceMs = 100
  } = options;

  const [optimizedData, setOptimizedData] = useState<T[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState(0);

  // Memoize the optimization function
  const optimize = useMemo(
    () =>
      debounce((inputData: T[]) => {
        if (inputData.length === 0) {
          setOptimizedData([]);
          return;
        }

        setIsLoading(true);

        // Use requestIdleCallback for non-blocking optimization
        const handle = requestIdleCallback(() => {
          const result = optimizeChartData(inputData, xKey, yKey, {
            enableDownsampling: true,
            chunkSize
          });

          setOptimizedData(result);
          setIsLoading(false);
          setProgress(100);
        });

        return () => cancelIdleCallback(handle);
      }, debounceMs),
    [xKey, yKey, chunkSize, debounceMs]
  );

  useEffect(() => {
    if (enableProgressiveLoading && data.length > chunkSize) {
      // Use progressive loading for very large datasets
      const loader = new ProgressiveDataLoader(data, chunkSize);
      const loadedChunks: T[] = [];

      const unsubscribe = loader.subscribe((chunk, isComplete) => {
        loadedChunks.push(...chunk);
        const optimized = optimizeChartData(loadedChunks, xKey, yKey);
        setOptimizedData(optimized);
        setProgress((loadedChunks.length / data.length) * 100);
        setIsLoading(!isComplete);
      });

      loader.start();

      return () => {
        unsubscribe();
        loader.stop();
      };
    } else {
      // Standard optimization
      optimize(data);
    }
  }, [data, enableProgressiveLoading, chunkSize, xKey, yKey, optimize]);

  return {
    data: optimizedData,
    isLoading,
    progress,
    originalCount: data.length,
    optimizedCount: optimizedData.length,
    reductionRatio: data.length > 0 ? optimizedData.length / data.length : 1
  };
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
 * Hook for progressive data loading
 */
export function useProgressiveData<T>(
  data: T[],
  chunkSize: number = 1000,
  delayMs: number = 16
) {
  const [loadedData, setLoadedData] = useState<T[]>([]);
  const [isComplete, setIsComplete] = useState(false);
  const [progress, setProgress] = useState(0);
  const loaderRef = useRef<ProgressiveDataLoader<T> | null>(null);

  useEffect(() => {
    if (data.length === 0) {
      setLoadedData([]);
      setIsComplete(true);
      setProgress(100);
      return;
    }

    if (data.length <= chunkSize) {
      setLoadedData(data);
      setIsComplete(true);
      setProgress(100);
      return;
    }

    const loader = new ProgressiveDataLoader(data, chunkSize);
    loaderRef.current = loader;

    const chunks: T[] = [];
    const unsubscribe = loader.subscribe((chunk, complete) => {
      chunks.push(...chunk);
      setLoadedData([...chunks]);
      setIsComplete(complete);
      setProgress((chunks.length / data.length) * 100);
    });

    loader.start(delayMs);

    return () => {
      unsubscribe();
      loader.stop();
    };
  }, [data, chunkSize, delayMs]);

  const reset = useCallback(() => {
    if (loaderRef.current) {
      loaderRef.current.reset();
      setLoadedData([]);
      setIsComplete(false);
      setProgress(0);
    }
  }, []);

  return {
    data: loadedData,
    isComplete,
    progress,
    reset,
    totalCount: data.length,
    loadedCount: loadedData.length
  };
}

/**
 * Hook for chart performance monitoring
 */
export function useChartPerformance() {
  const [renderTime, setRenderTime] = useState(0);
  const [fps, setFps] = useState(60);
  const startTimeRef = useRef<number>(0);

  const startMeasure = useCallback(() => {
    startTimeRef.current = performance.now();
  }, []);

  const endMeasure = useCallback(() => {
    const endTime = performance.now();
    const duration = endTime - startTimeRef.current;
    setRenderTime(duration);
    setFps(Math.round(1000 / duration));
  }, []);

  const isPerformanceGood = useMemo(() => {
    return renderTime < 100 && fps >= 30;
  }, [renderTime, fps]);

  return {
    renderTime,
    fps,
    isPerformanceGood,
    startMeasure,
    endMeasure
  };
}

/**
 * Hook for adaptive chart configuration based on data size
 */
export function useAdaptiveChartConfig<T extends Record<string, any>>(
  data: T[],
  chartType: 'line' | 'bar' | 'scatter' | 'area' = 'line'
) {
  return useMemo(() => {
    const dataSize = data.length;

    // Determine optimal configuration based on data size
    const config = {
      enableAnimation: dataSize < 1000,
      enableTooltip: true,
      enableLegend: true,
      enableGrid: dataSize < 5000,
      strokeWidth: dataSize > 5000 ? 1 : 2,
      dotSize: chartType === 'scatter' ? (dataSize > 1000 ? 2 : 4) : 0,
      maxPoints: ChartDataOptimizer.getRecommendedMaxPoints(chartType),
      shouldDownsample: dataSize > 1000
    };

    return config;
  }, [data.length, chartType]);
}

/**
 * Hook for chart data caching
 */
export function useCachedChartData<T>(
  data: T[],
  cacheKey: string,
  ttl: number = 60000 // 1 minute default
) {
  const cacheRef = useRef<Map<string, { data: T[]; timestamp: number }>>(new Map());

  return useMemo(() => {
    const now = Date.now();
    const cached = cacheRef.current.get(cacheKey);

    // Return cached data if valid
    if (cached && now - cached.timestamp < ttl) {
      return cached.data;
    }

    // Update cache
    cacheRef.current.set(cacheKey, { data, timestamp: now });

    // Clean up old cache entries
    for (const [key, value] of cacheRef.current.entries()) {
      if (now - value.timestamp > ttl) {
        cacheRef.current.delete(key);
      }
    }

    return data;
  }, [data, cacheKey, ttl]);
}

/**
 * Hook for responsive chart dimensions
 */
export function useChartDimensions(containerRef: React.RefObject<HTMLElement>) {
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

  useEffect(() => {
    if (!containerRef.current) return;

    const updateDimensions = () => {
      if (containerRef.current) {
        const { width, height } = containerRef.current.getBoundingClientRect();
        setDimensions({ width, height });
      }
    };

    // Initial measurement
    updateDimensions();

    // Set up resize observer
    const resizeObserver = new ResizeObserver(debounce(updateDimensions, 100));
    resizeObserver.observe(containerRef.current);

    return () => {
      resizeObserver.disconnect();
    };
  }, [containerRef]);

  return dimensions;
}

/**
 * Hook for chart zoom and pan state
 */
export function useChartZoom(initialDomain?: { x: [number, number]; y: [number, number] }) {
  const [domain, setDomain] = useState(initialDomain);
  const [zoomLevel, setZoomLevel] = useState(1);

  const zoom = useCallback((factor: number) => {
    setZoomLevel(prev => Math.max(0.1, Math.min(10, prev * factor)));
  }, []);

  const reset = useCallback(() => {
    setDomain(initialDomain);
    setZoomLevel(1);
  }, [initialDomain]);

  const pan = useCallback((dx: number, dy: number) => {
    setDomain(prev => {
      if (!prev) return prev;
      return {
        x: [prev.x[0] + dx, prev.x[1] + dx],
        y: [prev.y[0] + dy, prev.y[1] + dy]
      };
    });
  }, []);

  return {
    domain,
    zoomLevel,
    zoom,
    reset,
    pan,
    setDomain
  };
}

