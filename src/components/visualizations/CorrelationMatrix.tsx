'use client';

import React, { useMemo } from 'react';
import { cn } from '@/lib/utils';
import { CorrelationData } from './types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Activity } from 'lucide-react';

interface CorrelationMatrixProps {
  data: CorrelationData;
  title?: string;
  className?: string;
  showSignificance?: boolean;
  threshold?: number;
}

export function CorrelationMatrix({
  data,
  title = 'Correlation Matrix',
  className,
  showSignificance = true,
  threshold = 0.5
}: CorrelationMatrixProps) {
  const getCorrelationColor = (value: number): string => {
    const intensity = Math.abs(value);
    if (value > 0) {
      return `rgba(34, 197, 94, ${intensity})`;
    } else {
      return `rgba(239, 68, 68, ${Math.abs(value)})`;
    }
  };

  const getCorrelationLabel = (value: number): string => {
    const abs = Math.abs(value);
    if (abs >= 0.8) return 'Very Strong';
    if (abs >= 0.6) return 'Strong';
    if (abs >= 0.4) return 'Moderate';
    if (abs >= 0.2) return 'Weak';
    return 'Very Weak';
  };

  const strongCorrelations = useMemo(() => {
    const correlations: { var1: string; var2: string; value: number; significance?: number }[] = [];

    for (let i = 0; i < data.variables.length; i++) {
      for (let j = i + 1; j < data.variables.length; j++) {
        const value = data.matrix[i][j];
        if (Math.abs(value) >= threshold) {
          correlations.push({
            var1: data.variables[i],
            var2: data.variables[j],
            value,
            significance: data.significance?.[i]?.[j]
          });
        }
      }
    }

    return correlations.sort((a, b) => Math.abs(b.value) - Math.abs(a.value));
  }, [data, threshold]);

  return (
    <div className={cn("space-y-4", className)}>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="w-5 h-5" />
            {title}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr>
                  <th className="p-2 text-left font-medium text-sm"></th>
                  {data.variables.map((variable) => (
                    <th
                      key={variable}
                      className="p-2 text-center font-medium text-sm min-w-[80px]"
                      title={variable}
                    >
                      <div className="truncate max-w-[80px]">{variable}</div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.variables.map((rowVariable, i) => (
                  <tr key={rowVariable}>
                    <td className="p-2 font-medium text-sm" title={rowVariable}>
                      <div className="truncate max-w-[100px]">{rowVariable}</div>
                    </td>
                    {data.variables.map((colVariable, j) => {
                      const value = data.matrix[i][j];
                      const significance = data.significance?.[i]?.[j];

                      return (
                        <td
                          key={colVariable}
                          className="p-1 text-center relative group"
                          style={{
                            backgroundColor: i === j ? 'rgba(156, 163, 175, 0.2)' : getCorrelationColor(value)
                          }}
                        >
                          <div className="text-xs font-mono">
                            {value.toFixed(2)}
                          </div>

                          {/* Tooltip */}
                          <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-black text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity z-10 whitespace-nowrap">
                            <div>{rowVariable} vs {colVariable}</div>
                            <div>Correlation: {value.toFixed(3)}</div>
                            <div>Strength: {getCorrelationLabel(value)}</div>
                            {significance && (
                              <div>p-value: {significance.toFixed(3)}</div>
                            )}
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Legend */}
          <div className="mt-4 flex items-center justify-center gap-4 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-green-500 rounded"></div>
              <span>Positive</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-red-500 rounded"></div>
              <span>Negative</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-gray-300 rounded"></div>
              <span>Diagonal</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Strong Correlations Summary */}
      {strongCorrelations.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              Strong Correlations (≥ {threshold})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {strongCorrelations.map((corr, index) => (
                <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex-1">
                    <div className="font-medium text-sm">
                      {corr.var1} ↔ {corr.var2}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {getCorrelationLabel(corr.value)} {corr.value > 0 ? 'positive' : 'negative'} correlation
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Badge
                      variant={Math.abs(corr.value) >= 0.8 ? 'default' : 'secondary'}
                      className="font-mono"
                    >
                      {corr.value.toFixed(3)}
                    </Badge>

                    {showSignificance && corr.significance && (
                      <Badge
                        variant={corr.significance < 0.05 ? 'default' : 'outline'}
                        className="text-xs"
                      >
                        p={corr.significance.toFixed(3)}
                      </Badge>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}