/**
 * React component renderer for charts and tables from specifications
 */

import React from 'react';
import { VisualizationSpec } from './spec-generator';
import { BarChart, LineChart, PieChart, ScatterChart } from '@/components/charts';

export interface RenderedComponent {
  id: string;
  component: React.ComponentType<any>;
  props: any;
  spec: VisualizationSpec;
  data: any[];
  error?: string;
}

export interface RenderOptions {
  theme?: 'light' | 'dark';
  responsive?: boolean;
  interactive?: boolean;
  showControls?: boolean;
}

/**
 * Component Renderer for Generative UI
 */
export class ComponentRenderer {
  /**
   * Render React component from visualization specification
   */
  static renderComponent(
    spec: VisualizationSpec,
    data: any[],
    options: RenderOptions = {}
  ): RenderedComponent {
    const {
      theme = 'light',
      responsive = true,
      interactive = true,
      showControls = true
    } = options;

    try {
      const renderedComponent = this.createComponent(spec, data, {
        theme,
        responsive,
        interactive,
        showControls
      });

      return {
        id: `component-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        component: renderedComponent.component,
        props: renderedComponent.props,
        spec,
        data,
        error: undefined
      };
    } catch (error) {
      return {
        id: `error-${Date.now()}`,
        component: this.createErrorComponent(),
        props: {
          error: error instanceof Error ? error.message : 'Unknown rendering error',
          spec,
          data
        },
        spec,
        data,
        error: error instanceof Error ? error.message : 'Unknown rendering error'
      };
    }
  }

  /**
   * Create the appropriate React component based on specification
   */
  private static createComponent(
    spec: VisualizationSpec,
    data: any[],
    options: RenderOptions
  ): { component: React.ComponentType<any>; props: any } {
    switch (spec.type) {
      case 'chart':
        return this.createChartComponent(spec, data, options);
      case 'table':
        return this.createTableComponent(spec, data, options);
      case 'metric':
        return this.createMetricComponent(spec, data, options);
      case 'text':
        return this.createTextComponent(spec, data, options);
      default:
        throw new Error(`Unsupported visualization type: ${spec.type}`);
    }
  }

  /**
   * Create chart component
   */
  private static createChartComponent(
    spec: VisualizationSpec,
    data: any[],
    options: RenderOptions
  ): { component: React.ComponentType<any>; props: any } {
    const chartProps = {
      data,
      config: spec.config,
      width: spec.layout.width,
      height: spec.layout.height,
      className: options.theme === 'dark' ? 'dark-theme' : '',
      onDataPointClick: options.interactive ? this.createDataPointClickHandler() : undefined,
      onExport: options.showControls ? this.createExportHandler() : undefined
    };

    switch (spec.chartType) {
      case 'bar':
        return {
          component: BarChart,
          props: {
            ...chartProps,
            orientation: this.determineBarOrientation(data),
            stacked: this.shouldStackBars(spec, data)
          }
        };

      case 'line':
        return {
          component: LineChart,
          props: {
            ...chartProps,
            smooth: true,
            showDots: data.length <= 20,
            showBrush: data.length > 50
          }
        };

      case 'pie':
        return {
          component: PieChart,
          props: {
            ...chartProps,
            innerRadius: this.shouldUseDonut(data) ? 40 : 0,
            showLabels: data.length <= 8
          }
        };

      case 'scatter':
        return {
          component: ScatterChart,
          props: {
            ...chartProps,
            showTrendLine: this.shouldShowTrendLine(spec, data)
          }
        };

      default:
        return {
          component: BarChart,
          props: chartProps
        };
    }
  }

  /**
   * Create table component
   */
  private static createTableComponent(
    spec: VisualizationSpec,
    data: any[],
    options: RenderOptions
  ): { component: React.ComponentType<any>; props: any } {
    return {
      component: this.createDataTable(),
      props: {
        data,
        columns: spec.config.columns,
        sortable: spec.config.sortable && options.interactive,
        filterable: spec.config.filterable && options.interactive,
        pagination: spec.config.pagination,
        pageSize: spec.config.pageSize,
        exportable: spec.config.exportable && options.showControls,
        responsive: options.responsive,
        theme: options.theme
      }
    };
  }

  /**
   * Create metric component
   */
  private static createMetricComponent(
    spec: VisualizationSpec,
    data: any[],
    options: RenderOptions
  ): { component: React.ComponentType<any>; props: any } {
    return {
      component: this.createMetricCard(),
      props: {
        value: this.calculateMetricValue(spec, data),
        title: spec.title,
        format: spec.config.format,
        showTrend: spec.config.showTrend,
        trendData: this.calculateTrendData(spec, data),
        theme: options.theme
      }
    };
  }

  /**
   * Create text component
   */
  private static createTextComponent(
    spec: VisualizationSpec,
    data: any[],
    options: RenderOptions
  ): { component: React.ComponentType<any>; props: any } {
    return {
      component: this.createTextDisplay(),
      props: {
        content: this.generateTextContent(spec, data),
        format: spec.config.format,
        showSummary: spec.config.showSummary,
        theme: options.theme
      }
    };
  }

  /**
   * Helper methods for component creation
   */
  
  private static determineBarOrientation(data: any[]): 'vertical' | 'horizontal' {
    // Use horizontal bars for long category names
    const hasLongNames = data.some(item => 
      item.name && item.name.length > 15
    );
    
    return hasLongNames ? 'horizontal' : 'vertical';
  }

  private static shouldStackBars(spec: VisualizationSpec, data: any[]): boolean {
    // Stack bars if we have multiple metrics
    return spec.config.yAxis && Array.isArray(spec.config.yAxis);
  }

  private static shouldUseDonut(data: any[]): boolean {
    // Use donut chart for better label readability with many categories
    return data.length > 5;
  }

  private static shouldShowTrendLine(spec: VisualizationSpec, data: any[]): boolean {
    // Show trend line for scatter plots with sufficient data points
    return data.length >= 5;
  }

  private static calculateMetricValue(spec: VisualizationSpec, data: any[]): number {
    const metric = spec.config.metric;
    const aggregation = spec.config.aggregation;
    
    if (!data.length) return 0;
    
    const values = data.map(item => item[metric]).filter(val => typeof val === 'number');
    
    switch (aggregation) {
      case 'sum':
        return values.reduce((sum, val) => sum + val, 0);
      case 'average':
        return values.length > 0 ? values.reduce((sum, val) => sum + val, 0) / values.length : 0;
      case 'count':
        return values.length;
      case 'min':
        return Math.min(...values);
      case 'max':
        return Math.max(...values);
      default:
        return values.reduce((sum, val) => sum + val, 0);
    }
  }

  private static calculateTrendData(spec: VisualizationSpec, data: any[]): any[] {
    // Simple trend calculation - would be more sophisticated in real implementation
    if (data.length < 2) return [];
    
    const values = data.map(item => item[spec.config.metric]).filter(val => typeof val === 'number');
    const trend = values.length > 1 ? (values[values.length - 1] - values[0]) / values[0] : 0;
    
    return [{ trend: trend * 100, direction: trend > 0 ? 'up' : 'down' }];
  }

  private static generateTextContent(spec: VisualizationSpec, data: any[]): string {
    if (spec.config.message) {
      return spec.config.message;
    }
    
    // Generate summary text from data
    const summary = `Analysis of ${data.length} records shows `;
    // Add more sophisticated text generation here
    
    return summary + 'detailed insights about Bangkok F&B performance.';
  }

  /**
   * Event handlers
   */
  
  private static createDataPointClickHandler() {
    return (data: any, index: number) => {
      console.log('Data point clicked:', data, index);
      // Implement drill-down functionality
    };
  }

  private static createExportHandler() {
    return (format: string) => {
      console.log('Export requested:', format);
      // Implement export functionality
    };
  }

  /**
   * Component factories (these would be actual React components in implementation)
   */
  
  private static createDataTable(): React.ComponentType<any> {
    return (props: any) => React.createElement('div', { 
      className: 'data-table-placeholder' 
    }, 'Data Table Component');
  }

  private static createMetricCard(): React.ComponentType<any> {
    return (props: any) => React.createElement('div', { 
      className: 'metric-card-placeholder' 
    }, `Metric: ${props.value}`);
  }

  private static createTextDisplay(): React.ComponentType<any> {
    return (props: any) => React.createElement('div', { 
      className: 'text-display-placeholder' 
    }, props.content);
  }

  private static createErrorComponent(): React.ComponentType<any> {
    return (props: any) => React.createElement('div', { 
      className: 'error-component bg-destructive/10 p-4 rounded border border-destructive' 
    }, `Error: ${props.error}`);
  }
}