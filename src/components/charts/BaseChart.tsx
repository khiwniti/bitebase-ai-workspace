import React, { forwardRef, useRef, useImperativeHandle, useMemo } from 'react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Download, Maximize2, Settings, RefreshCw } from 'lucide-react';

export interface ChartData {
  [key: string]: any;
}

export interface ChartConfig {
  title?: string;
  subtitle?: string;
  xAxis: {
    dataKey: string;
    label?: string;
    type?: 'category' | 'number' | 'time';
  };
  yAxis: {
    dataKey: string;
    label?: string;
    type?: 'number';
  };
  colors: string[];
  showLegend: boolean;
  showGrid: boolean;
  showTooltip: boolean;
  responsive: boolean;
  animation: boolean;
}

export interface BaseChartProps {
  data: ChartData[];
  config: ChartConfig;
  width?: number;
  height?: number;
  className?: string;
  children?: React.ReactNode;
  onDataPointClick?: (data: any, index: number) => void;
  onExport?: (format: 'png' | 'pdf' | 'svg') => void;
  onConfigChange?: (config: Partial<ChartConfig>) => void;
  loading?: boolean;
  error?: string;
}

export interface ChartRef {
  exportChart: (format: 'png' | 'pdf' | 'svg') => void;
  refreshData: () => void;
  getChartData: () => ChartData[];
}

const BaseChartComponent = forwardRef<ChartRef, BaseChartProps>(({
  data,
  config,
  width = 600,
  height = 400,
  className,
  onDataPointClick,
  onExport,
  onConfigChange,
  loading = false,
  error,
  children
}, ref) => {
  const chartRef = useRef<HTMLDivElement>(null);

  // Memoize data to prevent unnecessary re-renders
  const memoizedData = useMemo(() => data, [JSON.stringify(data)]);
  const memoizedConfig = useMemo(() => config, [JSON.stringify(config)]);

  useImperativeHandle(ref, () => ({
    exportChart: (format: 'png' | 'pdf' | 'svg') => {
      if (onExport) {
        onExport(format);
      } else {
        // Default export implementation
        handleExport(format);
      }
    },
    refreshData: () => {
      // Trigger data refresh
      console.log('Refreshing chart data');
    },
    getChartData: () => memoizedData
  }));

  const handleExport = async (format: 'png' | 'pdf' | 'svg') => {
    if (!chartRef.current) return;

    try {
      // For now, we'll use a simple approach
      // In a real implementation, you'd use libraries like html2canvas or jsPDF
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');

      if (ctx) {
        canvas.width = width;
        canvas.height = height;

        // Simple export placeholder
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);
        ctx.fillStyle = '#000000';
        ctx.font = '16px Arial';
        ctx.fillText(config.title || 'Chart', 20, 30);

        // Download the canvas as image
        const link = document.createElement('a');
        link.download = `chart.${format === 'svg' ? 'png' : format}`;
        link.href = canvas.toDataURL();
        link.click();
      }
    } catch (error) {
      console.error('Export failed:', error);
    }
  };

  if (loading) {
    return (
      <div className={cn("flex items-center justify-center border border-border rounded-lg", className)} style={{ width, height }}>
        <div className="flex flex-col items-center gap-2">
          <RefreshCw className="w-8 h-8 animate-spin text-muted-foreground" />
          <span className="text-sm text-muted-foreground">Loading chart...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={cn("flex items-center justify-center border border-destructive rounded-lg bg-destructive/10", className)} style={{ width, height }}>
        <div className="text-center">
          <p className="text-destructive font-medium">Chart Error</p>
          <p className="text-sm text-muted-foreground mt-1">{error}</p>
        </div>
      </div>
    );
  }

  if (!memoizedData || memoizedData.length === 0) {
    return (
      <div className={cn("flex items-center justify-center border border-dashed border-border rounded-lg", className)} style={{ width, height }}>
        <div className="text-center">
          <p className="text-muted-foreground">No data available</p>
          <p className="text-sm text-muted-foreground mt-1">Add data to display chart</p>
        </div>
      </div>
    );
  }

  return (
    <div className={cn("relative group", className)}>
      {/* Chart Header */}
      {(config.title || config.subtitle) && (
        <div className="mb-4">
          {config.title && (
            <h3 className="text-lg font-semibold">{config.title}</h3>
          )}
          {config.subtitle && (
            <p className="text-sm text-muted-foreground">{config.subtitle}</p>
          )}
        </div>
      )}

      {/* Chart Container */}
      <div
        ref={chartRef}
        className="relative border border-border rounded-lg bg-background"
        style={{ width, height }}
      >
        {/* Chart Actions */}
        <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
          <div className="flex items-center gap-1 bg-background/80 backdrop-blur-sm rounded-md p-1 border border-border">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onConfigChange && onConfigChange({})}
              className="h-7 w-7 p-0"
            >
              <Settings className="w-3 h-3" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleExport('png')}
              className="h-7 w-7 p-0"
            >
              <Download className="w-3 h-3" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {}}
              className="h-7 w-7 p-0"
            >
              <Maximize2 className="w-3 h-3" />
            </Button>
          </div>
        </div>

        {/* Chart Content */}
        <div className="p-4 h-full">
          {children}
        </div>
      </div>

      {/* Chart Footer */}
      <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
        <span>{memoizedData.length} data points</span>
        <span>Last updated: {new Date().toLocaleTimeString()}</span>
      </div>
    </div>
  );
});

export const BaseChart = React.memo(BaseChartComponent, (prevProps, nextProps) => {
  // Custom comparison for performance
  return (
    JSON.stringify(prevProps.data) === JSON.stringify(nextProps.data) &&
    JSON.stringify(prevProps.config) === JSON.stringify(nextProps.config) &&
    prevProps.loading === nextProps.loading &&
    prevProps.error === nextProps.error
  );
});

BaseChart.displayName = 'BaseChart';