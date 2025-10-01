'use client';

import React, { useState, useCallback, useEffect, useRef } from 'react';
import { GenerativeUIErrorBoundary } from './GenerativeUIErrorBoundary';
import { OptimizedGenerativeUI } from './OptimizedGenerativeUI';
import { useOptimizedGenerativeUI, useGenerativeUIMetrics, useGenerativeUIAssistant } from './hooks';
import { GenerativeUIOptions, GenerativeUIResult } from '../../lib/generative-ui/types';
import { Search, TrendingUp, BarChart3, PieChart, Activity, Zap, Eye, AlertCircle } from 'lucide-react';

interface ProductionGenerativeUIProps {
  initialQuery?: string;
  options?: Partial<GenerativeUIOptions>;
  onResult?: (result: GenerativeUIResult) => void;
  onError?: (error: Error) => void;
  showMetrics?: boolean;
  showQueryAssistant?: boolean;
  enableKeyboardShortcuts?: boolean;
  className?: string;
}

export function ProductionGenerativeUI({
  initialQuery = '',
  options = {},
  onResult,
  onError,
  showMetrics = false,
  showQueryAssistant = true,
  enableKeyboardShortcuts = true,
  className = ''
}: ProductionGenerativeUIProps) {
  const [query, setQuery] = useState(initialQuery);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Enhanced hooks
  const {
    result,
    loading,
    error,
    retry,
    canRetry,
    retryCount,
    clearCache,
    getCacheStats
  } = useOptimizedGenerativeUI(query, options);

  const { metrics, startQuery, endQuery, resetMetrics } = useGenerativeUIMetrics();
  const { suggestions, getSuggestions, saveQuery, queryHistory } = useGenerativeUIAssistant();

  // Handle query submission
  const handleSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    const queryId = `query-${Date.now()}`;
    startQuery(queryId);
    saveQuery(query);

    // Monitor result and end query tracking
    const checkResult = () => {
      if (result) {
        endQuery(queryId, false, false);
        onResult?.(result);
      } else if (error) {
        endQuery(queryId, false, true);
        onError?.(error);
      }
    };

    // Use timeout to check result after state updates
    setTimeout(checkResult, 100);
  }, [query, startQuery, saveQuery, result, error, endQuery, onResult, onError]);

  // Quick query suggestions
  const quickQueries = [
    { icon: TrendingUp, text: 'Revenue trends by district', query: 'Show revenue trends by Bangkok district over the last 6 months' },
    { icon: BarChart3, text: 'Top restaurants analysis', query: 'Compare top 10 restaurants by revenue and customer ratings' },
    { icon: PieChart, text: 'Market share breakdown', query: 'Show market share by restaurant category in Bangkok' },
    { icon: Activity, text: 'Peak hours patterns', query: 'Analyze peak dining hours across different Bangkok areas' }
  ];

  // Keyboard shortcuts
  useEffect(() => {
    if (!enableKeyboardShortcuts) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      // Ctrl/Cmd + K to focus search
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
      }

      // Ctrl/Cmd + Enter to submit
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        handleSubmit(e as any);
      }

      // Escape to clear
      if (e.key === 'Escape') {
        setQuery('');
        inputRef.current?.blur();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [enableKeyboardShortcuts, handleSubmit]);

  // Handle input changes for suggestions
  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const newQuery = e.target.value;
    setQuery(newQuery);
    getSuggestions(newQuery);
  }, [getSuggestions]);

  return (
    <div className={`production-generative-ui space-y-6 ${className}`}>
      {/* Query Input Section */}
      <div className="query-section">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={handleInputChange}
              placeholder="Ask about Bangkok restaurants... (Ctrl+K to focus)"
              className="block w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              disabled={loading}
            />
            {loading && (
              <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-500"></div>
              </div>
            )}
          </div>

          {/* Query Suggestions */}
          {showQueryAssistant && suggestions.length > 0 && (
            <div className="suggestions bg-white border border-gray-200 rounded-lg shadow-lg max-h-48 overflow-y-auto">
              {suggestions.map((suggestion, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => setQuery(suggestion)}
                  className="block w-full px-4 py-2 text-left hover:bg-gray-50 focus:bg-gray-50 focus:outline-none"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          )}

          {/* Quick Query Buttons */}
          <div className="quick-queries">
            <p className="text-sm font-medium text-gray-700 mb-2">Quick Insights:</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {quickQueries.map((quick, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => setQuery(quick.query)}
                  className="flex items-center p-3 text-left border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-colors"
                  disabled={loading}
                >
                  <quick.icon className="h-5 w-5 text-blue-500 mr-3" />
                  <div>
                    <div className="font-medium text-sm">{quick.text}</div>
                    <div className="text-xs text-gray-500 truncate">{quick.query}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Advanced Options Toggle */}
          <button
            type="button"
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="text-sm text-gray-600 hover:text-gray-800"
          >
            {showAdvanced ? 'Hide' : 'Show'} advanced options
          </button>

          {showAdvanced && (
            <div className="advanced-options border border-gray-200 rounded-lg p-4 space-y-3">
              <div className="flex flex-wrap gap-4">
                <button
                  type="button"
                  onClick={clearCache}
                  className="inline-flex items-center px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200"
                >
                  <Zap className="w-4 h-4 mr-1" />
                  Clear Cache
                </button>

                {showMetrics && (
                  <button
                    type="button"
                    onClick={resetMetrics}
                    className="inline-flex items-center px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200"
                  >
                    <Activity className="w-4 h-4 mr-1" />
                    Reset Metrics
                  </button>
                )}
              </div>

              {/* Cache Stats */}
              <div className="text-xs text-gray-600">
                Cache: {getCacheStats().size} entries
                {showMetrics && (
                  <span className="ml-4">
                    Queries: {metrics.totalQueries} |
                    Avg Response: {metrics.averageResponseTime.toFixed(0)}ms |
                    Cache Hit: {(metrics.cacheHitRate * 100).toFixed(1)}% |
                    Error Rate: {(metrics.errorRate * 100).toFixed(1)}%
                  </span>
                )}
              </div>
            </div>
          )}
        </form>
      </div>

      {/* Error Display with Retry */}
      {error && (
        <div className="error-section">
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-start">
              <AlertCircle className="h-5 w-5 text-red-500 mt-0.5 mr-3" />
              <div className="flex-1">
                <h3 className="text-sm font-medium text-red-800">
                  Error generating visualization
                </h3>
                <p className="mt-1 text-sm text-red-700">{error.message}</p>
                {canRetry && (
                  <button
                    onClick={retry}
                    className="mt-2 inline-flex items-center px-3 py-1 text-sm bg-red-100 text-red-700 rounded hover:bg-red-200"
                  >
                    Retry {retryCount > 0 && `(${retryCount})`}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Performance Metrics (Development Mode) */}
      {showMetrics && process.env.NODE_ENV === 'development' && (
        <div className="metrics-section">
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
            <h3 className="text-sm font-medium text-gray-800 mb-3 flex items-center">
              <Eye className="w-4 h-4 mr-2" />
              Performance Metrics
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <div className="text-gray-600">Total Queries</div>
                <div className="font-medium">{metrics.totalQueries}</div>
              </div>
              <div>
                <div className="text-gray-600">Avg Response</div>
                <div className="font-medium">{metrics.averageResponseTime.toFixed(0)}ms</div>
              </div>
              <div>
                <div className="text-gray-600">Cache Hit Rate</div>
                <div className="font-medium">{(metrics.cacheHitRate * 100).toFixed(1)}%</div>
              </div>
              <div>
                <div className="text-gray-600">Error Rate</div>
                <div className="font-medium">{(metrics.errorRate * 100).toFixed(1)}%</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Visualization Area */}
      <div className="visualization-section">
        <GenerativeUIErrorBoundary
          onError={(error, errorInfo) => {
            console.error('Production GenerativeUI Error:', { error, errorInfo });
            onError?.(error);
          }}
          enableRecovery={true}
          showDetails={process.env.NODE_ENV === 'development'}
        >
          <OptimizedGenerativeUI
            query={query}
            options={options}
            onResult={onResult}
            onError={onError}
            enableLazyLoading={true}
            enableMemoization={true}
            debounceMs={300}
            className="min-h-[400px]"
          />
        </GenerativeUIErrorBoundary>
      </div>

      {/* Query History (when no active query) */}
      {showQueryAssistant && !query && queryHistory.length > 0 && (
        <div className="history-section">
          <h3 className="text-sm font-medium text-gray-800 mb-3">Recent Queries</h3>
          <div className="space-y-2">
            {queryHistory.slice(0, 5).map((historyQuery, index) => (
              <button
                key={index}
                onClick={() => setQuery(historyQuery)}
                className="block w-full p-3 text-left text-sm bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors"
              >
                {historyQuery}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default ProductionGenerativeUI;