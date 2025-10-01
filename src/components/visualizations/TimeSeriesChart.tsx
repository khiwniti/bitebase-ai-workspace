'use client';

import React, { useMemo } from 'react';
import { cn } from '@/lib/utils';
import { TimeSeriesPoint } from './types';
import { ChartContainer } from './ChartContainer';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Clock, TrendingUp, TrendingDown, Calendar } from 'lucide-react';

interface TimeSeriesChartProps {
  data: TimeSeriesPoint[];
  title?: string;
  className?: string;
  height?: number;
  showTrend?: boolean;
  aggregation?: 'none' | 'daily' | 'weekly' | 'monthly';
  onAggregationChange?: (aggregation: string) => void;
}

export function TimeSeriesChart({
  data,
  title = 'Time Series Analysis',
  className,
  height = 300,
  showTrend = true,
  aggregation = 'none',
  onAggregationChange
}: TimeSeriesChartProps) {
  const processedData = useMemo(() => {
    if (!data || data.length === 0) return { labels: [], values: [] };

    // Sort data by timestamp
    const sorted = [...data].sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());

    // Apply aggregation if specified
    let aggregated = sorted;
    if (aggregation !== 'none') {
      aggregated = aggregateData(sorted, aggregation);
    }

    return {
      labels: aggregated.map(point => {
        switch (aggregation) {
          case 'daily':
            return point.timestamp.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
          case 'weekly':
            return `Week of ${point.timestamp.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
          case 'monthly':
            return point.timestamp.toLocaleDateString('en-US', { year: 'numeric', month: 'short' });
          default:
            return point.timestamp.toLocaleString('en-US', {
              month: 'short',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            });
        }
      }),
      values: aggregated.map(point => point.value),
      points: aggregated
    };
  }, [data, aggregation]);

  const trendAnalysis = useMemo(() => {
    if (processedData.values.length < 2) return null;

    const values = processedData.values;
    const n = values.length;

    // Simple linear trend calculation
    const xMean = (n - 1) / 2;
    const yMean = values.reduce((sum, val) => sum + val, 0) / n;

    let numerator = 0;
    let denominator = 0;

    for (let i = 0; i < n; i++) {
      numerator += (i - xMean) * (values[i] - yMean);
      denominator += (i - xMean) ** 2;
    }

    const slope = denominator === 0 ? 0 : numerator / denominator;
    const percentChange = ((values[n - 1] - values[0]) / values[0]) * 100;

    return {
      slope,
      trend: slope > 0 ? 'increasing' : slope < 0 ? 'decreasing' : 'stable',
      percentChange,
      startValue: values[0],
      endValue: values[n - 1]
    };
  }, [processedData.values]);

  const chartConfig = useMemo(() => ({
    type: 'line' as const,
    data: {
      labels: processedData.labels,
      datasets: [
        {
          label: 'Value',
          data: processedData.values,
          borderColor: 'rgb(59, 130, 246)',
          backgroundColor: 'rgba(59, 130, 246, 0.1)',
          tension: 0.3,
          fill: true,
          pointRadius: aggregation === 'none' ? 2 : 4,
          pointHoverRadius: 6
        }
      ]
    },
    options: {
      responsive: true,
      plugins: {
        title: {
          display: true,
          text: title
        },
        legend: {
          display: false
        },
        tooltip: {
          callbacks: {
            title: (context: any) => {
              const point = processedData.points[context[0].dataIndex];
              return point.label || point.timestamp.toLocaleString();
            },
            label: (context: any) => {
              return `Value: ${context.parsed.y.toLocaleString()}`;
            }
          }
        }
      },
      scales: {
        x: {
          title: {
            display: true,
            text: 'Time'
          },
          grid: {
            display: true,
            color: 'rgba(0, 0, 0, 0.1)'
          }
        },
        y: {
          title: {
            display: true,
            text: 'Value'
          },
          beginAtZero: false,
          grid: {
            display: true,
            color: 'rgba(0, 0, 0, 0.1)'
          }
        }
      },
      interaction: {
        intersect: false,
        mode: 'index' as const
      }
    }
  }), [processedData, title, aggregation]);

  const aggregationOptions = [
    { value: 'none', label: 'Raw Data', icon: <Clock className="w-4 h-4" /> },
    { value: 'daily', label: 'Daily', icon: <Calendar className="w-4 h-4" /> },
    { value: 'weekly', label: 'Weekly', icon: <Calendar className="w-4 h-4" /> },
    { value: 'monthly', label: 'Monthly', icon: <Calendar className="w-4 h-4" /> }
  ];

  return (
    <div className={cn("space-y-4", className)}>
      {/* Controls */}
      {onAggregationChange && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Time Aggregation</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {aggregationOptions.map((option) => (
                <Button
                  key={option.value}
                  variant={aggregation === option.value ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => onAggregationChange(option.value)}
                  className="flex items-center gap-2"
                >
                  {option.icon}
                  {option.label}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Chart */}
      <ChartContainer
        config={chartConfig}
        options={{ height }}
        title={title}
        description={`Time series data with ${data.length} data points`}
      />

      {/* Trend Analysis */}
      {showTrend && trendAnalysis && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              {trendAnalysis.trend === 'increasing' && <TrendingUp className="w-4 h-4 text-green-600" />}
              {trendAnalysis.trend === 'decreasing' && <TrendingDown className="w-4 h-4 text-red-600" />}
              {trendAnalysis.trend === 'stable' && <Clock className="w-4 h-4 text-gray-600" />}
              Trend Analysis
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold">
                  {trendAnalysis.trend === 'increasing' && '↗'}
                  {trendAnalysis.trend === 'decreasing' && '↘'}
                  {trendAnalysis.trend === 'stable' && '→'}
                </div>
                <div className="text-sm text-muted-foreground">Direction</div>
                <Badge
                  variant={
                    trendAnalysis.trend === 'increasing' ? 'default' :
                    trendAnalysis.trend === 'decreasing' ? 'destructive' : 'secondary'
                  }
                  className="mt-1"
                >
                  {trendAnalysis.trend}
                </Badge>
              </div>

              <div className="text-center">
                <div className="text-2xl font-bold">
                  {trendAnalysis.percentChange > 0 ? '+' : ''}{trendAnalysis.percentChange.toFixed(1)}%
                </div>
                <div className="text-sm text-muted-foreground">Total Change</div>
              </div>

              <div className="text-center">
                <div className="text-2xl font-bold">
                  {trendAnalysis.startValue.toLocaleString()}
                </div>
                <div className="text-sm text-muted-foreground">Start Value</div>
              </div>

              <div className="text-center">
                <div className="text-2xl font-bold">
                  {trendAnalysis.endValue.toLocaleString()}
                </div>
                <div className="text-sm text-muted-foreground">End Value</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

// Helper function to aggregate data points
function aggregateData(data: TimeSeriesPoint[], aggregation: string): TimeSeriesPoint[] {
  if (aggregation === 'none') return data;

  const grouped = new Map<string, { values: number[]; timestamps: Date[]; labels: string[] }>();

  data.forEach(point => {
    let key: string;

    switch (aggregation) {
      case 'daily':
        key = point.timestamp.toDateString();
        break;
      case 'weekly':
        const weekStart = new Date(point.timestamp);
        weekStart.setDate(weekStart.getDate() - weekStart.getDay());
        key = weekStart.toDateString();
        break;
      case 'monthly':
        key = `${point.timestamp.getFullYear()}-${point.timestamp.getMonth()}`;
        break;
      default:
        key = point.timestamp.toISOString();
    }

    if (!grouped.has(key)) {
      grouped.set(key, { values: [], timestamps: [], labels: [] });
    }

    const group = grouped.get(key)!;
    group.values.push(point.value);
    group.timestamps.push(point.timestamp);
    if (point.label) group.labels.push(point.label);
  });

  return Array.from(grouped.entries()).map(([key, group]) => {
    // Calculate average value for the group
    const avgValue = group.values.reduce((sum, val) => sum + val, 0) / group.values.length;

    // Use the first timestamp as representative
    const timestamp = group.timestamps[0];

    // Combine labels if any
    const label = group.labels.length > 0 ? group.labels.join(', ') : undefined;

    return {
      timestamp,
      value: avgValue,
      label
    };
  }).sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
}