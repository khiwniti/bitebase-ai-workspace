'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  ScatterChart,
  Scatter,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import { ChartConfig, VisualizationOptions } from './types';
import { Button } from '@/components/ui/button';
import {
  Download,
  Maximize2,
  RefreshCw,
  Settings,
  Eye,
  EyeOff
} from 'lucide-react';

// Chart colors for consistency
const CHART_COLORS = [
  '#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#8dd1e1', '#d084d0', '#ffb347'
];

interface ChartContainerProps {
  config: ChartConfig;
  options?: VisualizationOptions;
  className?: string;
  title?: string;
  description?: string;
  onExport?: () => void;
  onFullscreen?: () => void;
  onRefresh?: () => void;
  onSettings?: () => void;
  loading?: boolean;
  error?: string;
}

export function ChartContainer({
  config,
  options = {},
  className,
  title,
  description,
  onExport,
  onFullscreen,
  onRefresh,
  onSettings,
  loading = false,
  error
}: ChartContainerProps) {
  const [isVisible, setIsVisible] = React.useState(true);

  const renderChart = () => {
    if (loading) {
      return (
        <div className="flex items-center justify-center h-64">
          <RefreshCw className="w-8 h-8 animate-spin text-muted-foreground" />
          <span className="ml-2 text-muted-foreground">Loading chart...</span>
        </div>
      );
    }

    if (error) {
      return (
        <div className="flex items-center justify-center h-64 text-center">
          <div>
            <div className="text-red-500 mb-2">Chart Error</div>
            <div className="text-sm text-muted-foreground">{error}</div>
            {onRefresh && (
              <Button
                variant="outline"
                size="sm"
                onClick={onRefresh}
                className="mt-2"
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Retry
              </Button>
            )}
          </div>
        </div>
      );
    }

    if (!isVisible) {
      return (
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <EyeOff className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
            <div className="text-sm text-muted-foreground">Chart hidden</div>
          </div>
        </div>
      );
    }

    const data = config.data || [];
    const height = options.height || 300;

    switch (config.type) {
      case 'bar':
        return (
          <ResponsiveContainer width="100%" height={height}>
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="label" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="value" fill={CHART_COLORS[0]} />
            </BarChart>
          </ResponsiveContainer>
        );
      case 'line':
        return (
          <ResponsiveContainer width="100%" height={height}>
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="label" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="value" stroke={CHART_COLORS[0]} />
            </LineChart>
          </ResponsiveContainer>
        );
      case 'pie':
        return (
          <ResponsiveContainer width="100%" height={height}>
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                labelLine={false}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {data.map((entry: any, index: number) => (
                  <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        );
      case 'scatter':
        return (
          <ResponsiveContainer width="100%" height={height}>
            <ScatterChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="x" />
              <YAxis dataKey="y" />
              <Tooltip />
              <Legend />
              <Scatter name="Data" data={data} fill={CHART_COLORS[0]} />
            </ScatterChart>
          </ResponsiveContainer>
        );
      default:
        return (
          <ResponsiveContainer width="100%" height={height}>
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="label" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="value" fill={CHART_COLORS[0]} />
            </BarChart>
          </ResponsiveContainer>
        );
    }
  };

  return (
    <div className={cn(
      "border rounded-lg bg-background",
      className
    )}>
      {/* Chart Header */}
      {(title || onExport || onFullscreen || onRefresh || onSettings) && (
        <div className="flex items-center justify-between p-4 border-b">
          <div className="flex-1">
            {title && (
              <h3 className="font-semibold text-lg">{title}</h3>
            )}
            {description && (
              <p className="text-sm text-muted-foreground mt-1">{description}</p>
            )}
          </div>

          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsVisible(!isVisible)}
              title={isVisible ? "Hide chart" : "Show chart"}
            >
              {isVisible ? (
                <Eye className="w-4 h-4" />
              ) : (
                <EyeOff className="w-4 h-4" />
              )}
            </Button>

            {onRefresh && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onRefresh}
                title="Refresh chart"
              >
                <RefreshCw className="w-4 h-4" />
              </Button>
            )}

            {onSettings && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onSettings}
                title="Chart settings"
              >
                <Settings className="w-4 h-4" />
              </Button>
            )}

            {onFullscreen && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onFullscreen}
                title="Fullscreen"
              >
                <Maximize2 className="w-4 h-4" />
              </Button>
            )}

            {onExport && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onExport}
                title="Export chart"
              >
                <Download className="w-4 h-4" />
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Chart Content */}
      <div className="p-4">
        <div style={{
          height: options.height || 'auto',
          width: options.width || 'auto'
        }}>
          {renderChart()}
        </div>
      </div>
    </div>
  );
}