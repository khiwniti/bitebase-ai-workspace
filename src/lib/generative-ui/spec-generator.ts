/**
 * Visualization specification generator from natural language
 */

import { ParsedQuery, QueryType } from '@/lib/nlp';
import { ChartConfig } from '@/components/charts';

export interface VisualizationSpec {
  type: 'chart' | 'table' | 'metric' | 'text';
  chartType?: 'bar' | 'line' | 'pie' | 'scatter' | 'area' | 'heatmap';
  config: any;
  data: DataSpec;
  layout: LayoutSpec;
  title: string;
  description?: string;
  confidence: number;
}

export interface DataSpec {
  source: 'graphql' | 'rest' | 'mock';
  query: string;
  variables?: Record<string, any>;
  transformations?: DataTransformation[];
}

export interface DataTransformation {
  type: 'filter' | 'group' | 'sort' | 'aggregate' | 'join';
  config: any;
}

export interface LayoutSpec {
  width?: number;
  height?: number;
  responsive: boolean;
  position?: {
    x: number;
    y: number;
  };
}

/**
 * Visualization Specification Generator
 */
export class VisualizationSpecGenerator {
  /**
   * Generate visualization specification from parsed query
   */
  static generateSpec(parsedQuery: ParsedQuery): VisualizationSpec {
    const { intent, entities, queryType, parameters } = parsedQuery;
    
    // Determine visualization type
    const vizType = this.determineVisualizationType(queryType, intent.name, entities);
    
    // Generate appropriate specification
    switch (vizType.type) {
      case 'chart':
        return this.generateChartSpec(parsedQuery, vizType.chartType!);
      case 'table':
        return this.generateTableSpec(parsedQuery);
      case 'metric':
        return this.generateMetricSpec(parsedQuery);
      case 'text':
        return this.generateTextSpec(parsedQuery);
      default:
        return this.generateFallbackSpec(parsedQuery);
    }
  }

  /**
   * Determine the best visualization type for the query
   */
  private static determineVisualizationType(
    queryType: QueryType,
    intentName: string,
    entities: any[]
  ): { type: VisualizationSpec['type']; chartType?: VisualizationSpec['chartType'] } {
    
    // Single metric calculations -> Metric card
    if (queryType === 'aggregation' && entities.filter(e => e.type === 'metric').length === 1) {
      return { type: 'metric' };
    }
    
    // Comparisons -> Bar chart or table
    if (queryType === 'comparison') {
      const subjects = entities.filter(e => e.type === 'district' || e.type === 'cuisine' || e.type === 'restaurant');
      return subjects.length <= 5 
        ? { type: 'chart', chartType: 'bar' }
        : { type: 'table' };
    }
    
    // Trends over time -> Line chart
    if (queryType === 'trend_analysis' || intentName === 'analyze_trend') {
      return { type: 'chart', chartType: 'line' };
    }
    
    // Rankings -> Bar chart
    if (queryType === 'ranking' || intentName === 'find_top' || intentName === 'find_bottom') {
      return { type: 'chart', chartType: 'bar' };
    }
    
    // Geographic data -> Bar chart (could be map in future)
    const hasDistricts = entities.some(e => e.type === 'district');
    if (hasDistricts && queryType === 'data_retrieval') {
      return { type: 'chart', chartType: 'bar' };
    }
    
    // Proportional data -> Pie chart
    const hasProportionalMetrics = entities.some(e => 
      e.type === 'metric' && 
      (e.value.includes('share') || e.value.includes('percentage') || e.value.includes('distribution'))
    );
    if (hasProportionalMetrics) {
      return { type: 'chart', chartType: 'pie' };
    }
    
    // Correlation analysis -> Scatter plot
    if (entities.filter(e => e.type === 'metric').length >= 2) {
      return { type: 'chart', chartType: 'scatter' };
    }
    
    // Large datasets -> Table
    if (queryType === 'data_retrieval' && !entities.some(e => e.type === 'metric')) {
      return { type: 'table' };
    }
    
    // Default to bar chart for most cases
    return { type: 'chart', chartType: 'bar' };
  }

  /**
   * Generate chart specification
   */
  private static generateChartSpec(parsedQuery: ParsedQuery, chartType: string): VisualizationSpec {
    const { entities, parameters } = parsedQuery;
    
    // Extract key entities
    const metrics = entities.filter(e => e.type === 'metric');
    const districts = entities.filter(e => e.type === 'district');
    const cuisines = entities.filter(e => e.type === 'cuisine');
    const timeEntities = entities.filter(e => e.type === 'time_period');
    
    // Determine axes
    let xAxisField = 'name';
    let yAxisField = 'value';
    let xAxisLabel = 'Category';
    let yAxisLabel = 'Value';
    
    // Set X-axis based on entities
    if (districts.length > 0) {
      xAxisField = 'district';
      xAxisLabel = 'District';
    } else if (cuisines.length > 0) {
      xAxisField = 'cuisine';
      xAxisLabel = 'Cuisine';
    } else if (timeEntities.length > 0) {
      xAxisField = 'date';
      xAxisLabel = 'Time';
    }
    
    // Set Y-axis based on metrics
    if (metrics.length > 0) {
      const metric = metrics[0];
      yAxisField = metric.resolved?.field || metric.value;
      yAxisLabel = metric.value.charAt(0).toUpperCase() + metric.value.slice(1);
      
      if (metric.resolved?.unit) {
        yAxisLabel += ` (${metric.resolved.unit})`;
      }
    }
    
    // Generate title
    const title = this.generateChartTitle(parsedQuery, chartType);
    
    // Chart configuration
    const config: ChartConfig = {
      title,
      xAxis: {
        dataKey: xAxisField,
        label: xAxisLabel,
        type: timeEntities.length > 0 ? 'time' : 'category'
      },
      yAxis: {
        dataKey: yAxisField,
        label: yAxisLabel,
        type: 'number'
      },
      colors: this.getChartColors(chartType),
      showLegend: chartType === 'pie' || metrics.length > 1,
      showGrid: chartType !== 'pie',
      showTooltip: true,
      responsive: true,
      animation: true
    };
    
    // Data specification
    const dataSpec: DataSpec = {
      source: 'graphql',
      query: this.generateGraphQLQuery(parsedQuery),
      variables: this.extractQueryVariables(parsedQuery),
      transformations: this.generateDataTransformations(parsedQuery)
    };
    
    return {
      type: 'chart',
      chartType: chartType as any,
      config,
      data: dataSpec,
      layout: {
        width: 600,
        height: 400,
        responsive: true
      },
      title,
      description: this.generateDescription(parsedQuery),
      confidence: this.calculateSpecConfidence(parsedQuery, 'chart')
    };
  }

  /**
   * Generate table specification
   */
  private static generateTableSpec(parsedQuery: ParsedQuery): VisualizationSpec {
    const { entities, parameters } = parsedQuery;
    
    // Determine columns based on entities and parameters
    const columns = this.determineTableColumns(entities, parameters);
    
    const config = {
      columns,
      sortable: true,
      filterable: true,
      pagination: true,
      pageSize: parameters.limit || 20,
      exportable: true
    };
    
    const title = this.generateTableTitle(parsedQuery);
    
    return {
      type: 'table',
      config,
      data: {
        source: 'graphql',
        query: this.generateGraphQLQuery(parsedQuery),
        variables: this.extractQueryVariables(parsedQuery),
        transformations: this.generateDataTransformations(parsedQuery)
      },
      layout: {
        responsive: true
      },
      title,
      description: this.generateDescription(parsedQuery),
      confidence: this.calculateSpecConfidence(parsedQuery, 'table')
    };
  }

  /**
   * Generate metric specification
   */
  private static generateMetricSpec(parsedQuery: ParsedQuery): VisualizationSpec {
    const { entities, parameters } = parsedQuery;
    
    const metric = entities.find(e => e.type === 'metric');
    const aggregation = parameters.aggregation || 'sum';
    
    const config = {
      metric: metric?.resolved?.field || metric?.value || 'value',
      aggregation,
      format: this.getMetricFormat(metric),
      showTrend: true,
      showComparison: false
    };
    
    const title = this.generateMetricTitle(parsedQuery);
    
    return {
      type: 'metric',
      config,
      data: {
        source: 'graphql',
        query: this.generateGraphQLQuery(parsedQuery),
        variables: this.extractQueryVariables(parsedQuery)
      },
      layout: {
        width: 300,
        height: 200,
        responsive: true
      },
      title,
      description: this.generateDescription(parsedQuery),
      confidence: this.calculateSpecConfidence(parsedQuery, 'metric')
    };
  }

  /**
   * Generate text specification
   */
  private static generateTextSpec(parsedQuery: ParsedQuery): VisualizationSpec {
    const title = 'Analysis Results';
    
    return {
      type: 'text',
      config: {
        format: 'markdown',
        showSummary: true
      },
      data: {
        source: 'graphql',
        query: this.generateGraphQLQuery(parsedQuery),
        variables: this.extractQueryVariables(parsedQuery)
      },
      layout: {
        responsive: true
      },
      title,
      description: 'Detailed analysis and insights',
      confidence: this.calculateSpecConfidence(parsedQuery, 'text')
    };
  }

  /**
   * Generate fallback specification
   */
  private static generateFallbackSpec(parsedQuery: ParsedQuery): VisualizationSpec {
    return {
      type: 'text',
      config: {
        message: 'Unable to generate visualization for this query. Please try rephrasing your request.',
        suggestions: [
          'Try asking for specific metrics like revenue or customer count',
          'Specify a location like Sukhumvit or Silom',
          'Ask for comparisons between different categories'
        ]
      },
      data: {
        source: 'mock',
        query: ''
      },
      layout: {
        responsive: true
      },
      title: 'Query Not Supported',
      confidence: 0.1
    };
  }

  /**
   * Helper methods
   */
  
  private static generateChartTitle(parsedQuery: ParsedQuery, chartType: string): string {
    const { entities, intent } = parsedQuery;
    
    const metrics = entities.filter(e => e.type === 'metric');
    const districts = entities.filter(e => e.type === 'district');
    const cuisines = entities.filter(e => e.type === 'cuisine');
    
    let title = '';
    
    // Add metric to title
    if (metrics.length > 0) {
      title = metrics[0].value.charAt(0).toUpperCase() + metrics[0].value.slice(1);
    } else {
      title = 'Data';
    }
    
    // Add grouping to title
    if (districts.length > 0) {
      title += ` by District`;
    } else if (cuisines.length > 0) {
      title += ` by Cuisine`;
    }
    
    // Add intent context
    if (intent.name === 'find_top') {
      title = `Top ${title}`;
    } else if (intent.name === 'find_bottom') {
      title = `Bottom ${title}`;
    } else if (intent.name === 'compare') {
      title = `${title} Comparison`;
    } else if (intent.name === 'analyze_trend') {
      title = `${title} Trend`;
    }
    
    return title;
  }

  private static generateTableTitle(parsedQuery: ParsedQuery): string {
    const { entities, intent } = parsedQuery;
    
    let title = 'Data Table';
    
    const cuisines = entities.filter(e => e.type === 'cuisine');
    const districts = entities.filter(e => e.type === 'district');
    
    if (cuisines.length > 0) {
      title = `${cuisines[0].value} Restaurants`;
    } else if (districts.length > 0) {
      title = `Restaurants in ${districts[0].value}`;
    }
    
    if (intent.name === 'find_top') {
      title = `Top ${title}`;
    } else if (intent.name === 'find_bottom') {
      title = `Bottom ${title}`;
    }
    
    return title;
  }

  private static generateMetricTitle(parsedQuery: ParsedQuery): string {
    const { entities, parameters } = parsedQuery;
    
    const metric = entities.find(e => e.type === 'metric');
    const aggregation = parameters.aggregation || 'Total';
    
    let title = aggregation.charAt(0).toUpperCase() + aggregation.slice(1);
    
    if (metric) {
      title += ` ${metric.value.charAt(0).toUpperCase() + metric.value.slice(1)}`;
    }
    
    return title;
  }

  private static generateDescription(parsedQuery: ParsedQuery): string {
    const { originalQuery, entities } = parsedQuery;
    
    let description = `Analysis based on: "${originalQuery}"`;
    
    if (entities.length > 0) {
      const entityTypes = [...new Set(entities.map(e => e.type))];
      description += ` | Includes: ${entityTypes.join(', ')}`;
    }
    
    return description;
  }

  private static getChartColors(chartType: string): string[] {
    const colorSchemes = {
      bar: ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'],
      line: ['#3b82f6', '#10b981', '#f59e0b'],
      pie: ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#84cc16'],
      scatter: ['#3b82f6', '#10b981'],
      area: ['#3b82f6', '#10b981', '#f59e0b'],
      heatmap: ['#3b82f6', '#10b981', '#f59e0b', '#ef4444']
    };
    
    return colorSchemes[chartType as keyof typeof colorSchemes] || colorSchemes.bar;
  }

  private static determineTableColumns(entities: any[], parameters: any): any[] {
    const columns = [
      { key: 'name', label: 'Name', sortable: true },
    ];
    
    // Add metric columns
    if (parameters.metrics) {
      parameters.metrics.forEach((metric: string) => {
        columns.push({
          key: metric,
          label: metric.charAt(0).toUpperCase() + metric.slice(1),
          sortable: true,
          dataType: 'number'
        });
      });
    }
    
    // Add entity-based columns
    const districts = entities.filter(e => e.type === 'district');
    const cuisines = entities.filter(e => e.type === 'cuisine');
    
    if (districts.length === 0 && cuisines.length === 0) {
      columns.push(
        { key: 'district', label: 'District', sortable: true },
        { key: 'cuisine', label: 'Cuisine', sortable: true }
      );
    }
    
    return columns;
  }

  private static getMetricFormat(metric: any): string {
    if (!metric?.resolved) return 'number';
    
    switch (metric.resolved.type) {
      case 'currency':
        return 'currency';
      case 'percentage':
        return 'percentage';
      default:
        return 'number';
    }
  }

  private static generateGraphQLQuery(parsedQuery: ParsedQuery): string {
    // This would generate actual GraphQL queries based on the parsed query
    // For now, return a placeholder
    return `
      query GetRestaurantData($filters: RestaurantFilters) {
        restaurants(filters: $filters) {
          id
          name
          district
          cuisine
          revenue
          customerCount
          rating
          averagePrice
        }
      }
    `;
  }

  private static extractQueryVariables(parsedQuery: ParsedQuery): Record<string, any> {
    const variables: Record<string, any> = {};
    
    if (parsedQuery.parameters.filters) {
      variables.filters = {};
      
      parsedQuery.parameters.filters.forEach(filter => {
        variables.filters[filter.field] = filter.value;
      });
    }
    
    if (parsedQuery.parameters.limit) {
      variables.limit = parsedQuery.parameters.limit;
    }
    
    if (parsedQuery.parameters.timeRange) {
      variables.dateRange = {
        start: parsedQuery.parameters.timeRange.start,
        end: parsedQuery.parameters.timeRange.end
      };
    }
    
    return variables;
  }

  private static generateDataTransformations(parsedQuery: ParsedQuery): DataTransformation[] {
    const transformations: DataTransformation[] = [];
    
    // Add sorting transformation
    if (parsedQuery.parameters.sortBy && parsedQuery.parameters.sortOrder) {
      transformations.push({
        type: 'sort',
        config: {
          field: parsedQuery.parameters.sortBy,
          order: parsedQuery.parameters.sortOrder
        }
      });
    }
    
    // Add aggregation transformation
    if (parsedQuery.parameters.aggregation && parsedQuery.parameters.metrics) {
      transformations.push({
        type: 'aggregate',
        config: {
          metrics: parsedQuery.parameters.metrics,
          aggregation: parsedQuery.parameters.aggregation
        }
      });
    }
    
    return transformations;
  }

  private static calculateSpecConfidence(parsedQuery: ParsedQuery, vizType: string): number {
    let confidence = parsedQuery.confidence;
    
    // Boost confidence for well-matched visualization types
    if (parsedQuery.queryType === 'aggregation' && vizType === 'metric') {
      confidence += 0.1;
    } else if (parsedQuery.queryType === 'comparison' && vizType === 'chart') {
      confidence += 0.1;
    } else if (parsedQuery.queryType === 'trend_analysis' && vizType === 'chart') {
      confidence += 0.1;
    }
    
    // Reduce confidence for complex queries with simple visualizations
    if (parsedQuery.entities.length > 5 && vizType === 'metric') {
      confidence -= 0.1;
    }
    
    return Math.min(confidence, 1.0);
  }
}