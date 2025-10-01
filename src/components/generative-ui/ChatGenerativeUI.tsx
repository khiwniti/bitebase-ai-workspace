/**
 * Integration component that connects generative UI pipeline with chat interface
 */

'use client';

import React, { useCallback, useEffect } from 'react';
import { useGenerativeUI, useGenerativeUIContext } from '@/lib/generative-ui/hooks';
import { GenerativeUIResult } from '@/lib/generative-ui/pipeline';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Loader2, AlertTriangle, BarChart3, Table, TrendingUp, PieChart } from 'lucide-react';

export interface ChatGenerativeUIProps {
  query: string;
  onResult?: (result: GenerativeUIResult) => void;
  onError?: (error: string) => void;
  workspaceState?: any;
  className?: string;
}

export function ChatGenerativeUI({
  query,
  onResult,
  onError,
  workspaceState,
  className
}: ChatGenerativeUIProps) {
  const { context, updateContext } = useGenerativeUIContext({
    userId: 'chat-user',
    sessionId: `chat-${Date.now()}`,
    workspaceState
  });

  const {
    result,
    loading,
    error,
    execute,
    retry
  } = useGenerativeUI('', {
    theme: 'light',
    responsive: true,
    interactive: true,
    showControls: true
  });

  // Update context when workspace state changes
  useEffect(() => {
    if (workspaceState) {
      updateContext({ workspaceState });
    }
  }, [workspaceState, updateContext]);

  // Execute query when it changes
  useEffect(() => {
    if (query && query.trim()) {
      execute(query, context);
    }
  }, [query, context, execute]);

  // Call callbacks when result or error changes
  useEffect(() => {
    if (result && onResult) {
      onResult(result);
    }
  }, [result, onResult]);

  useEffect(() => {
    if (error && onError) {
      onError(error);
    }
  }, [error, onError]);

  const getVisualizationIcon = (type: string, chartType?: string) => {
    if (type === 'table') return <Table className="w-4 h-4" />;
    if (type === 'metric') return <TrendingUp className="w-4 h-4" />;
    
    switch (chartType) {
      case 'bar':
        return <BarChart3 className="w-4 h-4" />;
      case 'line':
        return <TrendingUp className="w-4 h-4" />;
      case 'pie':
        return <PieChart className="w-4 h-4" />;
      default:
        return <BarChart3 className="w-4 h-4" />;
    }
  };

  if (loading) {
    return (
      <Card className={className}>
        <CardContent className="p-4">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span className="text-sm">Generating visualization...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className={className}>
        <CardContent className="p-4">
          <div className="flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-destructive mt-0.5" />
            <div className="flex-1">
              <p className="text-sm text-destructive font-medium">
                Unable to generate visualization
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {error}
              </p>
              {result?.error?.suggestions && (
                <div className="mt-2">
                  <p className="text-xs font-medium">Try:</p>
                  <ul className="text-xs text-muted-foreground list-disc list-inside">
                    {result.error.suggestions.slice(0, 2).map((suggestion, index) => (
                      <li key={index}>{suggestion}</li>
                    ))}
                  </ul>
                </div>
              )}
              <Button
                variant="outline"
                size="sm"
                onClick={retry}
                className="mt-2"
              >
                Try Again
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!result || !result.success) {
    return null;
  }

  return (
    <Card className={className}>
      <CardContent className="p-4 space-y-3">
        {/* Header with visualization info */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {getVisualizationIcon(result.spec?.type || 'chart', result.spec?.chartType)}
            <span className="text-sm font-medium">
              {result.spec?.title || 'Generated Visualization'}
            </span>
          </div>
          <div className="flex gap-1">
            <Badge variant="secondary" className="text-xs">
              {result.spec?.type}
            </Badge>
            {result.spec?.chartType && (
              <Badge variant="outline" className="text-xs">
                {result.spec.chartType}
              </Badge>
            )}
          </div>
        </div>

        {/* Description */}
        {result.spec?.description && (
          <p className="text-xs text-muted-foreground">
            {result.spec.description}
          </p>
        )}

        {/* Visualization placeholder */}
        <div className="border rounded-lg p-6 bg-muted/30">
          <div className="text-center space-y-2">
            {getVisualizationIcon(result.spec?.type || 'chart', result.spec?.chartType)}
            <div>
              <p className="text-sm font-medium">
                {result.spec?.type === 'chart' ? 'Chart' : 
                 result.spec?.type === 'table' ? 'Data Table' :
                 result.spec?.type === 'metric' ? 'Metric Card' : 'Visualization'}
              </p>
              <p className="text-xs text-muted-foreground">
                {result.component?.data.length || 0} data points
              </p>
            </div>
          </div>
        </div>

        {/* Metadata */}
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>
            Confidence: {Math.round((result.metadata?.confidence || 0) * 100)}%
          </span>
          <span>
            {result.metadata?.processingTime}ms
          </span>
        </div>

        {/* Chart recommendation info */}
        {result.recommendation && result.recommendation.confidence > 0.8 && (
          <div className="text-xs text-muted-foreground">
            <span className="font-medium">Recommendation:</span> {result.recommendation.reasoning}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

/**
 * Wrapper component for embedding in chat messages
 */
export interface ChatVisualizationProps {
  query: string;
  workspaceState?: any;
  compact?: boolean;
}

export function ChatVisualization({ 
  query, 
  workspaceState, 
  compact = false 
}: ChatVisualizationProps) {
  const handleResult = useCallback((result: GenerativeUIResult) => {
    // Could emit events or update global state here
    console.log('Chat visualization result:', result);
  }, []);

  const handleError = useCallback((error: string) => {
    console.error('Chat visualization error:', error);
  }, []);

  return (
    <ChatGenerativeUI
      query={query}
      onResult={handleResult}
      onError={handleError}
      workspaceState={workspaceState}
      className={compact ? 'max-w-sm' : 'max-w-lg'}
    />
  );
}

/**
 * Hook for integrating with chat messages
 */
export function useChatGenerativeUI() {
  const [activeVisualizations, setActiveVisualizations] = React.useState<
    Map<string, GenerativeUIResult>
  >(new Map());

  const addVisualization = useCallback((messageId: string, result: GenerativeUIResult) => {
    setActiveVisualizations(prev => new Map(prev).set(messageId, result));
  }, []);

  const removeVisualization = useCallback((messageId: string) => {
    setActiveVisualizations(prev => {
      const newMap = new Map(prev);
      newMap.delete(messageId);
      return newMap;
    });
  }, []);

  const getVisualization = useCallback((messageId: string) => {
    return activeVisualizations.get(messageId);
  }, [activeVisualizations]);

  const clearAll = useCallback(() => {
    setActiveVisualizations(new Map());
  }, []);

  return {
    activeVisualizations: Array.from(activeVisualizations.entries()),
    addVisualization,
    removeVisualization,
    getVisualization,
    clearAll
  };
}