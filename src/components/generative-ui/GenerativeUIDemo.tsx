/**
 * Demo component showing how to use the generative UI pipeline
 */

'use client';

import React, { useState } from 'react';
import { useGenerativeUI, useGenerativeUIContext } from '@/lib/generative-ui/hooks';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader2, AlertCircle, CheckCircle, RefreshCw } from 'lucide-react';

export function GenerativeUIDemo() {
  const [query, setQuery] = useState('');
  const { context, addQuery, setWorkspaceState } = useGenerativeUIContext({
    userId: 'demo-user',
    sessionId: 'demo-session'
  });

  const {
    result,
    loading,
    error,
    execute,
    retry,
    clear
  } = useGenerativeUI('', {
    theme: 'light',
    responsive: true,
    interactive: true,
    showControls: true,
    debounceMs: 300
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    addQuery(query);
    await execute(query, context);
  };

  const sampleQueries = [
    'Show me revenue by district',
    'What are the top 5 restaurants by rating?',
    'Compare customer count across different cuisines',
    'Show me the trend of orders over time',
    'Calculate total revenue for Thai restaurants'
  ];

  const handleSampleQuery = async (sampleQuery: string) => {
    setQuery(sampleQuery);
    addQuery(sampleQuery);
    await execute(sampleQuery, context);
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Generative UI Pipeline Demo</CardTitle>
          <CardDescription>
            Enter a natural language query to generate visualizations and UI components
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={handleSubmit} className="flex gap-2">
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ask about Bangkok restaurant data..."
              className="flex-1"
              disabled={loading}
            />
            <Button type="submit" disabled={loading || !query.trim()}>
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Processing
                </>
              ) : (
                'Generate'
              )}
            </Button>
          </form>

          <div className="flex flex-wrap gap-2">
            <span className="text-sm text-muted-foreground">Try these examples:</span>
            {sampleQueries.map((sampleQuery, index) => (
              <Button
                key={index}
                variant="outline"
                size="sm"
                onClick={() => handleSampleQuery(sampleQuery)}
                disabled={loading}
              >
                {sampleQuery}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Results Section */}
      {(result || error) && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                {result?.success ? (
                  <CheckCircle className="w-5 h-5 text-green-500" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-red-500" />
                )}
                Results
              </CardTitle>
              {result?.metadata && (
                <CardDescription>
                  Processed in {result.metadata.processingTime}ms • 
                  Confidence: {Math.round(result.metadata.confidence * 100)}%
                </CardDescription>
              )}
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={retry} disabled={loading}>
                <RefreshCw className="w-4 h-4 mr-2" />
                Retry
              </Button>
              <Button variant="outline" size="sm" onClick={clear}>
                Clear
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {error && (
              <div className="p-4 bg-destructive/10 border border-destructive rounded-lg">
                <p className="text-destructive font-medium">Error</p>
                <p className="text-sm text-destructive/80">{error}</p>
                {result?.error?.suggestions && (
                  <div className="mt-2">
                    <p className="text-sm font-medium text-destructive">Suggestions:</p>
                    <ul className="text-sm text-destructive/80 list-disc list-inside">
                      {result.error.suggestions.map((suggestion, index) => (
                        <li key={index}>{suggestion}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {result?.success && (
              <div className="space-y-4">
                {/* Specification Info */}
                {result.spec && (
                  <div className="p-4 bg-muted rounded-lg">
                    <h4 className="font-medium mb-2">Generated Specification</h4>
                    <div className="flex flex-wrap gap-2 mb-2">
                      <Badge variant="secondary">
                        Type: {result.spec.type}
                      </Badge>
                      {result.spec.chartType && (
                        <Badge variant="secondary">
                          Chart: {result.spec.chartType}
                        </Badge>
                      )}
                      <Badge variant="secondary">
                        Confidence: {Math.round(result.spec.confidence * 100)}%
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {result.spec.title}
                    </p>
                    {result.spec.description && (
                      <p className="text-xs text-muted-foreground mt-1">
                        {result.spec.description}
                      </p>
                    )}
                  </div>
                )}

                {/* Chart Recommendation */}
                {result.recommendation && (
                  <div className="p-4 bg-muted rounded-lg">
                    <h4 className="font-medium mb-2">Chart Recommendation</h4>
                    <div className="flex flex-wrap gap-2 mb-2">
                      <Badge variant="outline">
                        {result.recommendation.chartType}
                      </Badge>
                      <Badge variant="outline">
                        {Math.round(result.recommendation.confidence * 100)}% confidence
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {result.recommendation.reasoning}
                    </p>
                    {result.recommendation.alternatives.length > 0 && (
                      <div className="mt-2">
                        <p className="text-sm font-medium">Alternatives:</p>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {result.recommendation.alternatives.map((alt, index) => (
                            <Badge key={index} variant="outline" className="text-xs">
                              {alt.chartType} ({Math.round(alt.confidence * 100)}%)
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Generated Component */}
                {result.component && (
                  <div className="p-4 border rounded-lg">
                    <h4 className="font-medium mb-2">Generated Component</h4>
                    <div className="bg-muted p-4 rounded">
                      <p className="text-sm text-muted-foreground">
                        Component ID: {result.component.id}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Data points: {result.component.data.length}
                      </p>
                      {result.component.error && (
                        <p className="text-sm text-destructive">
                          Error: {result.component.error}
                        </p>
                      )}
                      
                      {/* Placeholder for actual component rendering */}
                      <div className="mt-4 p-8 bg-background border-2 border-dashed rounded-lg text-center">
                        <p className="text-muted-foreground">
                          Generated {result.spec?.type} component would render here
                        </p>
                        <p className="text-sm text-muted-foreground mt-1">
                          Chart type: {result.spec?.chartType || 'N/A'}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Debug Information */}
                {result.metadata?.debugInfo && (
                  <details className="p-4 bg-muted rounded-lg">
                    <summary className="font-medium cursor-pointer">
                      Debug Information
                    </summary>
                    <pre className="text-xs mt-2 overflow-auto">
                      {JSON.stringify(result.metadata.debugInfo, null, 2)}
                    </pre>
                  </details>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Context Information */}
      <Card>
        <CardHeader>
          <CardTitle>Context Information</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div>
              <span className="text-sm font-medium">Session ID:</span>
              <span className="text-sm text-muted-foreground ml-2">
                {context.sessionId}
              </span>
            </div>
            <div>
              <span className="text-sm font-medium">Previous Queries:</span>
              <span className="text-sm text-muted-foreground ml-2">
                {context.previousQueries?.length || 0}
              </span>
            </div>
            {context.previousQueries && context.previousQueries.length > 0 && (
              <div className="mt-2">
                <p className="text-sm font-medium">Recent queries:</p>
                <ul className="text-sm text-muted-foreground list-disc list-inside">
                  {context.previousQueries.slice(-3).map((q, index) => (
                    <li key={index} className="truncate">{q}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}