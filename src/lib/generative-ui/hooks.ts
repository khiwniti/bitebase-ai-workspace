/**
 * React hooks for using the generative UI pipeline
 */

import { useState, useCallback, useEffect, useRef } from 'react';
import { 
  GenerativeUIPipeline, 
  GenerativeUIRequest, 
  GenerativeUIResult, 
  GenerativeUIContext,
  GenerativeUIOptions 
} from './pipeline';

export interface UseGenerativeUIOptions extends GenerativeUIOptions {
  autoExecute?: boolean;
  debounceMs?: number;
}

export interface UseGenerativeUIReturn {
  result: GenerativeUIResult | null;
  loading: boolean;
  error: string | null;
  execute: (query: string, context?: GenerativeUIContext) => Promise<void>;
  retry: () => Promise<void>;
  clear: () => void;
}

/**
 * Hook for processing single generative UI queries
 */
export function useGenerativeUI(
  initialQuery?: string,
  options: UseGenerativeUIOptions = {}
): UseGenerativeUIReturn {
  const [result, setResult] = useState<GenerativeUIResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastQuery, setLastQuery] = useState<string>('');
  const [lastContext, setLastContext] = useState<GenerativeUIContext | undefined>();
  
  const debounceRef = useRef<NodeJS.Timeout>();
  const abortControllerRef = useRef<AbortController>();

  const execute = useCallback(async (query: string, context?: GenerativeUIContext) => {
    // Clear previous timeout
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    // Abort previous request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    setLastQuery(query);
    setLastContext(context);
    setError(null);

    const executeQuery = async () => {
      setLoading(true);
      
      try {
        abortControllerRef.current = new AbortController();
        
        const request: GenerativeUIRequest = {
          query,
          context,
          options
        };

        const result = await GenerativeUIPipeline.processQuery(request);
        
        if (!abortControllerRef.current.signal.aborted) {
          setResult(result);
          
          if (!result.success && result.error) {
            setError(result.error.message);
          }
        }
      } catch (err) {
        if (!abortControllerRef.current?.signal.aborted) {
          const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred';
          setError(errorMessage);
          setResult({
            success: false,
            error: {
              type: 'generation',
              message: errorMessage,
              details: err
            },
            metadata: {
              processingTime: 0,
              confidence: 0,
              queryComplexity: 0
            }
          });
        }
      } finally {
        if (!abortControllerRef.current?.signal.aborted) {
          setLoading(false);
        }
      }
    };

    if (options.debounceMs && options.debounceMs > 0) {
      debounceRef.current = setTimeout(executeQuery, options.debounceMs);
    } else {
      await executeQuery();
    }
  }, [options]);

  const retry = useCallback(async () => {
    if (lastQuery) {
      await execute(lastQuery, lastContext);
    }
  }, [execute, lastQuery, lastContext]);

  const clear = useCallback(() => {
    setResult(null);
    setError(null);
    setLastQuery('');
    setLastContext(undefined);
    
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
    
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
  }, []);

  // Auto-execute initial query
  useEffect(() => {
    if (initialQuery && options.autoExecute) {
      execute(initialQuery);
    }
  }, [initialQuery, options.autoExecute, execute]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  return {
    result,
    loading,
    error,
    execute,
    retry,
    clear
  };
}

/**
 * Hook for batch processing multiple queries
 */
export function useGenerativeUIBatch(): {
  results: GenerativeUIResult[];
  loading: boolean;
  error: string | null;
  execute: (requests: GenerativeUIRequest[]) => Promise<void>;
  clear: () => void;
} {
  const [results, setResults] = useState<GenerativeUIResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const execute = useCallback(async (requests: GenerativeUIRequest[]) => {
    setLoading(true);
    setError(null);
    
    try {
      const batchResults = await GenerativeUIPipeline.processQueries(requests);
      setResults(batchResults);
      
      // Check if any results have errors
      const hasErrors = batchResults.some(result => !result.success);
      if (hasErrors) {
        const errorCount = batchResults.filter(result => !result.success).length;
        setError(`${errorCount} out of ${batchResults.length} queries failed`);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Batch processing failed';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  const clear = useCallback(() => {
    setResults([]);
    setError(null);
  }, []);

  return {
    results,
    loading,
    error,
    execute,
    clear
  };
}

/**
 * Hook for managing generative UI context
 */
export function useGenerativeUIContext(
  initialContext?: GenerativeUIContext
): {
  context: GenerativeUIContext;
  updateContext: (updates: Partial<GenerativeUIContext>) => void;
  addQuery: (query: string) => void;
  setWorkspaceState: (state: any) => void;
} {
  const [context, setContext] = useState<GenerativeUIContext>(
    initialContext || {}
  );

  const updateContext = useCallback((updates: Partial<GenerativeUIContext>) => {
    setContext(prev => ({ ...prev, ...updates }));
  }, []);

  const addQuery = useCallback((query: string) => {
    setContext(prev => ({
      ...prev,
      previousQueries: [...(prev.previousQueries || []), query].slice(-10) // Keep last 10 queries
    }));
  }, []);

  const setWorkspaceState = useCallback((state: any) => {
    setContext(prev => ({
      ...prev,
      workspaceState: state
    }));
  }, []);

  return {
    context,
    updateContext,
    addQuery,
    setWorkspaceState
  };
}

/**
 * Hook for pipeline health monitoring
 */
export function useGenerativeUIHealth(): {
  health: { healthy: boolean; components: Record<string, boolean> } | null;
  loading: boolean;
  refresh: () => void;
} {
  const [health, setHealth] = useState<{ healthy: boolean; components: Record<string, boolean> } | null>(null);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(() => {
    setLoading(true);
    try {
      const healthStatus = GenerativeUIPipeline.getHealthStatus();
      setHealth(healthStatus);
    } catch (err) {
      setHealth({
        healthy: false,
        components: {
          nlpProcessor: false,
          specGenerator: false,
          queryGenerator: false,
          componentRenderer: false,
          chartSelector: false
        }
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return {
    health,
    loading,
    refresh
  };
}

/**
 * Hook for caching generative UI results
 */
export function useGenerativeUICache(): {
  getCached: (cacheKey: string) => GenerativeUIResult | null;
  setCached: (cacheKey: string, result: GenerativeUIResult) => void;
  clearCache: () => void;
  cacheSize: number;
} {
  const [cache, setCache] = useState<Map<string, GenerativeUIResult>>(new Map());

  const getCached = useCallback((cacheKey: string) => {
    return cache.get(cacheKey) || null;
  }, [cache]);

  const setCached = useCallback((cacheKey: string, result: GenerativeUIResult) => {
    setCache(prev => {
      const newCache = new Map(prev);
      newCache.set(cacheKey, result);
      
      // Limit cache size to 50 entries
      if (newCache.size > 50) {
        const firstKey = newCache.keys().next().value;
        newCache.delete(firstKey);
      }
      
      return newCache;
    });
  }, []);

  const clearCache = useCallback(() => {
    setCache(new Map());
  }, []);

  return {
    getCached,
    setCached,
    clearCache,
    cacheSize: cache.size
  };
}