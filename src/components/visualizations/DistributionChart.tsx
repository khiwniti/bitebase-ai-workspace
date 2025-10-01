'use client';

import React, { useMemo } from 'react';
import { cn } from '@/lib/utils';
import { DistributionData } from './types';
import { ChartContainer } from './ChartContainer';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { BarChart2 } from 'lucide-react';

interface DistributionChartProps {
  data: DistributionData;
  title?: string;
  className?: string;
  height?: number;
  showStatistics?: boolean;
}

export function DistributionChart({
  data,
  title = 'Distribution Analysis',
  className,
  height = 300,
  showStatistics = true
}: DistributionChartProps) {
  const chartConfig = useMemo(() => ({
    type: 'bar' as const,
    data: {
      labels: data.bins.map(bin => `${bin.start}-${bin.end}`),
      datasets: [{
        label: 'Frequency',
        data: data.bins.map(bin => bin.count),
        backgroundColor: 'rgba(59, 130, 246, 0.6)',
        borderColor: 'rgb(59, 130, 246)',
        borderWidth: 1
      }]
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
            label: (context: any) => {
              const bin = data.bins[context.dataIndex];
              return [
                `Count: ${bin.count}`,
                `Percentage: ${bin.percentage.toFixed(1)}%`,
                `Range: ${bin.start} - ${bin.end}`
              ];
            }
          }
        }
      },
      scales: {
        x: {
          title: {
            display: true,
            text: 'Value Range'
          }
        },
        y: {
          title: {
            display: true,
            text: 'Frequency'
          },
          beginAtZero: true
        }
      }
    }
  }), [data, title]);

  const statistics = [
    { label: 'Mean', value: data.mean.toFixed(2) },
    { label: 'Median', value: data.median.toFixed(2) },
    { label: 'Std Dev', value: data.standardDeviation.toFixed(2) },
    { label: 'Skewness', value: data.skewness.toFixed(2) }
  ];

  return (
    <div className={cn("space-y-4", className)}>
      <ChartContainer
        config={chartConfig}
        options={{ height }}
        title={title}
        description="Distribution of values with statistical analysis"
      />

      {showStatistics && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <BarChart2 className="w-4 h-4" />
              Statistical Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {statistics.map((stat) => (
                <div key={stat.label} className="text-center">
                  <div className="text-2xl font-bold">{stat.value}</div>
                  <div className="text-sm text-muted-foreground">{stat.label}</div>
                </div>
              ))}
            </div>

            {data.mode.length > 0 && (
              <div className="mt-4 pt-4 border-t">
                <div className="text-sm text-muted-foreground mb-2">Mode(s):</div>
                <div className="flex flex-wrap gap-1">
                  {data.mode.map((mode, index) => (
                    <Badge key={index} variant="outline">
                      {mode}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}