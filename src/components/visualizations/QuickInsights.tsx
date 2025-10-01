'use client';

import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { QuickInsight, ChartType } from './types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  TrendingUp,
  BarChart3,
  PieChart,
  Activity,
  FileText,
  ChevronRight,
  Lightbulb,
  Target,
  AlertCircle,
  Info
} from 'lucide-react';

interface QuickInsightsProps {
  insights: QuickInsight[];
  className?: string;
  onInsightClick?: (insight: QuickInsight) => void;
  onCreateChart?: (insight: QuickInsight) => void;
  maxVisible?: number;
}

export function QuickInsights({
  insights,
  className,
  onInsightClick,
  onCreateChart,
  maxVisible = 4
}: QuickInsightsProps) {
  const [showAll, setShowAll] = useState(false);

  const visibleInsights = showAll ? insights : insights.slice(0, maxVisible);

  const getInsightIcon = (type: QuickInsight['type']) => {
    switch (type) {
      case 'trend':
        return <TrendingUp className="w-5 h-5" />;
      case 'correlation':
        return <Activity className="w-5 h-5" />;
      case 'outlier':
        return <AlertCircle className="w-5 h-5" />;
      case 'pattern':
        return <Target className="w-5 h-5" />;
      case 'summary':
        return <FileText className="w-5 h-5" />;
      default:
        return <Info className="w-5 h-5" />;
    }
  };

  const getInsightColor = (type: QuickInsight['type']) => {
    switch (type) {
      case 'trend':
        return 'text-blue-600 bg-blue-50 border-blue-200';
      case 'correlation':
        return 'text-purple-600 bg-purple-50 border-purple-200';
      case 'outlier':
        return 'text-orange-600 bg-orange-50 border-orange-200';
      case 'pattern':
        return 'text-green-600 bg-green-50 border-green-200';
      case 'summary':
        return 'text-gray-600 bg-gray-50 border-gray-200';
      default:
        return 'text-blue-600 bg-blue-50 border-blue-200';
    }
  };

  const getChartIcon = (chartType?: ChartType) => {
    switch (chartType) {
      case 'bar':
        return <BarChart3 className="w-4 h-4" />;
      case 'pie':
        return <PieChart className="w-4 h-4" />;
      case 'line':
      case 'area':
        return <Activity className="w-4 h-4" />;
      default:
        return <BarChart3 className="w-4 h-4" />;
    }
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.9) return 'text-green-600 bg-green-100';
    if (confidence >= 0.7) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  if (insights.length === 0) {
    return (
      <Card className={cn("p-8 text-center", className)}>
        <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
          <Lightbulb className="w-8 h-8 text-muted-foreground" />
        </div>
        <h3 className="text-lg font-semibold mb-2">No Insights Available</h3>
        <p className="text-muted-foreground">
          Select data and run analysis to generate insights about your Bangkok F&B data.
        </p>
      </Card>
    );
  }

  return (
    <div className={cn("space-y-4", className)}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Lightbulb className="w-5 h-5 text-primary" />
          <h3 className="text-lg font-semibold">Quick Insights</h3>
          <Badge variant="secondary">
            {insights.length} insight{insights.length !== 1 ? 's' : ''}
          </Badge>
        </div>

        {insights.length > maxVisible && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowAll(!showAll)}
          >
            {showAll ? 'Show Less' : `Show All (${insights.length})`}
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {visibleInsights.map((insight) => (
          <Card
            key={insight.id}
            className="transition-all hover:shadow-md cursor-pointer group"
            onClick={() => onInsightClick?.(insight)}
          >
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <Badge
                    variant="outline"
                    className={cn("rounded-full p-1", getInsightColor(insight.type))}
                  >
                    {getInsightIcon(insight.type)}
                  </Badge>
                  <span className="text-xs uppercase tracking-wide text-muted-foreground font-medium">
                    {insight.type}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <Badge
                    variant="outline"
                    className={cn("text-xs px-2 py-1", getConfidenceColor(insight.confidence))}
                  >
                    {Math.round(insight.confidence * 100)}% confidence
                  </Badge>
                  <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-3">
              <div>
                <CardTitle className="text-base font-semibold mb-2">
                  {insight.title}
                </CardTitle>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {insight.description}
                </p>
              </div>

              <div className="flex items-center justify-between pt-2 border-t">
                <div className="flex items-center gap-2">
                  {insight.value && (
                    <Badge variant="secondary" className="font-mono">
                      {insight.value}
                    </Badge>
                  )}
                  {insight.change && (
                    <Badge
                      variant="outline"
                      className={cn(
                        insight.change > 0
                          ? 'text-green-600 border-green-200'
                          : 'text-red-600 border-red-200'
                      )}
                    >
                      {insight.change > 0 ? '+' : ''}{insight.change}%
                    </Badge>
                  )}
                </div>

                {insight.chartType && onCreateChart && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      onCreateChart(insight);
                    }}
                    className="opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    {getChartIcon(insight.chartType)}
                    <span className="ml-1 text-xs">Chart</span>
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {insights.length > maxVisible && !showAll && (
        <div className="text-center pt-2">
          <Button
            variant="outline"
            onClick={() => setShowAll(true)}
            className="w-full"
          >
            View {insights.length - maxVisible} More Insights
          </Button>
        </div>
      )}
    </div>
  );
}