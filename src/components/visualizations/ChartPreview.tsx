'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { ChartConfig } from './types';
import { ChartContainer } from './ChartContainer';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Eye, EyeOff, RefreshCw } from 'lucide-react';

interface ChartPreviewProps {
  config: ChartConfig;
  title?: string;
  description?: string;
  className?: string;
  showControls?: boolean;
  height?: number;
  onRefresh?: () => void;
  onToggleVisibility?: () => void;
  loading?: boolean;
  error?: string;
  visible?: boolean;
}

export function ChartPreview({
  config,
  title,
  description,
  className,
  showControls = true,
  height = 300,
  onRefresh,
  onToggleVisibility,
  loading = false,
  error,
  visible = true
}: ChartPreviewProps) {
  const chartTitle = title || config.options.plugins?.title?.text || `${config.type.charAt(0).toUpperCase() + config.type.slice(1)} Chart`;

  if (!visible) {
    return (
      <Card className={cn("bg-muted/50", className)}>
        <CardContent className="flex items-center justify-center h-32">
          <div className="text-center">
            <EyeOff className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">Chart hidden</p>
            {onToggleVisibility && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onToggleVisibility}
                className="mt-2"
              >
                <Eye className="w-4 h-4 mr-2" />
                Show Chart
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={cn("overflow-hidden", className)}>
      {(title || description || showControls) && (
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              {title && (
                <CardTitle className="text-lg">{chartTitle}</CardTitle>
              )}
              {description && (
                <p className="text-sm text-muted-foreground">{description}</p>
              )}
              <div className="flex items-center gap-2">
                <Badge variant="secondary" className="text-xs">
                  {config.type}
                </Badge>
                {config.data.datasets && (
                  <Badge variant="outline" className="text-xs">
                    {config.data.datasets.length} dataset{config.data.datasets.length !== 1 ? 's' : ''}
                  </Badge>
                )}
              </div>
            </div>

            {showControls && (
              <div className="flex items-center gap-1">
                {onToggleVisibility && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={onToggleVisibility}
                    title="Toggle visibility"
                  >
                    <Eye className="w-4 h-4" />
                  </Button>
                )}

                {onRefresh && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={onRefresh}
                    title="Refresh chart"
                    disabled={loading}
                  >
                    <RefreshCw className={cn("w-4 h-4", loading && "animate-spin")} />
                  </Button>
                )}
              </div>
            )}
          </div>
        </CardHeader>
      )}

      <CardContent className="p-0">
        <ChartContainer
          config={config}
          options={{
            height,
            responsive: true,
            interactive: true
          }}
          loading={loading}
          error={error}
          className="border-0"
        />
      </CardContent>
    </Card>
  );
}