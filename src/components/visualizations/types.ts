/**
 * Visualization Types for BiteBase Lab Workspace
 */

export type ChartType =
  | 'bar'
  | 'line'
  | 'scatter'
  | 'pie'
  | 'area'
  | 'histogram'
  | 'box'
  | 'heatmap'
  | 'geospatial'
  | 'timeline';

export interface ChartData {
  labels: string[];
  datasets: ChartDataset[];
}

export interface ChartDataset {
  label: string;
  data: number[];
  backgroundColor?: string | string[];
  borderColor?: string | string[];
  borderWidth?: number;
  fill?: boolean;
  tension?: number;
}

export interface ChartConfig {
  type: ChartType;
  data: ChartData;
  options: ChartOptions;
  responsive?: boolean;
  maintainAspectRatio?: boolean;
}

export interface ChartOptions {
  responsive?: boolean;
  plugins?: {
    legend?: {
      display?: boolean;
      position?: 'top' | 'bottom' | 'left' | 'right';
    };
    title?: {
      display?: boolean;
      text?: string;
    };
    tooltip?: {
      enabled?: boolean;
      callbacks?: {
        label?: (context: any) => string;
      };
    };
  };
  scales?: {
    x?: {
      display?: boolean;
      title?: {
        display?: boolean;
        text?: string;
      };
    };
    y?: {
      display?: boolean;
      title?: {
        display?: boolean;
        text?: string;
      };
      beginAtZero?: boolean;
    };
  };
  interaction?: {
    intersect?: boolean;
    mode?: 'index' | 'dataset' | 'point' | 'nearest';
  };
}

export interface VisualizationOptions {
  width?: number;
  height?: number;
  theme?: 'light' | 'dark';
  interactive?: boolean;
  exportable?: boolean;
  realTime?: boolean;
}

export interface QuickInsight {
  id: string;
  type: 'trend' | 'correlation' | 'outlier' | 'pattern' | 'summary';
  title: string;
  description: string;
  confidence: number;
  value?: string | number;
  change?: number;
  chartType?: ChartType;
  data?: any;
}

export interface StatisticValue {
  label: string;
  value: string | number;
  change?: number;
  changeLabel?: string;
  format?: 'number' | 'currency' | 'percentage';
  trend?: 'up' | 'down' | 'neutral';
}

export interface DistributionData {
  bins: { start: number; end: number; count: number; percentage: number }[];
  mean: number;
  median: number;
  mode: number[];
  standardDeviation: number;
  skewness: number;
  kurtosis: number;
}

export interface CorrelationData {
  variables: string[];
  matrix: number[][];
  significance?: number[][];
}

export interface TimeSeriesPoint {
  timestamp: Date;
  value: number;
  label?: string;
}

export interface GeoDataPoint {
  lat: number;
  lng: number;
  value: number;
  label: string;
  district?: string;
  color?: string;
}

export interface ChartBuilderState {
  selectedColumns: string[];
  chartType: ChartType;
  groupBy?: string;
  aggregation?: 'sum' | 'avg' | 'count' | 'min' | 'max';
  filters?: { column: string; value: any }[];
  title?: string;
  description?: string;
}