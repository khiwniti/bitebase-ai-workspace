/**
 * Chart type selection logic based on query intent and data characteristics
 */

import { ParsedQuery, QueryType, IntentType } from '@/lib/nlp';

export interface ChartRecommendation {
  chartType: ChartType;
  confidence: number;
  reasoning: string;
  alternatives: ChartAlternative[];
}

export interface ChartAlternative {
  chartType: ChartType;
  confidence: number;
  reasoning: string;
}

export type ChartType = 'bar' | 'line' | 'pie' | 'scatter' | 'area' | 'heatmap' | 'table' | 'metric';

/**
 * Chart Type Selection Engine
 */
export class ChartTypeSelector {
  /**
   * Select the best chart type for a parsed query
   */
  static selectChartType(parsedQuery: ParsedQuery): ChartRecommendation {
    const { intent, entities, queryType, parameters } = parsedQuery;
    
    // Analyze data characteristics
    const dataCharacteristics = this.analyzeDataCharacteristics(entities, parameters);
    
    // Get recommendations based on different factors
    const intentRecommendation = this.getRecommendationByIntent(intent.name as IntentType);
    const queryTypeRecommendation = this.getRecommendationByQueryType(queryType);
    const dataRecommendation = this.getRecommendationByData(dataCharacteristics);
    
    // Combine recommendations with weights
    const combinedRecommendations = this.combineRecommendations([
      { recommendation: intentRecommendation, weight: 0.4 },
      { recommendation: queryTypeRecommendation, weight: 0.3 },
      { recommendation: dataRecommendation, weight: 0.3 }
    ]);
    
    // Select the best recommendation (guaranteed to exist due to fallback)
    const bestRecommendation = combinedRecommendations[0];
    
    // Generate alternatives
    const alternatives = combinedRecommendations
      .slice(1, 4)
      .map(rec => ({
        chartType: rec.chartType,
        confidence: rec.confidence,
        reasoning: rec.reasoning
      }));
    
    return {
      chartType: bestRecommendation.chartType,
      confidence: bestRecommendation.confidence,
      reasoning: bestRecommendation.reasoning,
      alternatives
    };
  }

  /**
   * Analyze data characteristics from entities and parameters
   */
  private static analyzeDataCharacteristics(entities: any[], parameters: any): DataCharacteristics {
    const metrics = entities.filter(e => e.type === 'metric');
    const categories = entities.filter(e => 
      e.type === 'district' || e.type === 'cuisine' || e.type === 'restaurant'
    );
    const timeEntities = entities.filter(e => e.type === 'time_period');
    const numbers = entities.filter(e => e.type === 'number');
    
    return {
      metricCount: metrics.length,
      categoryCount: categories.length,
      hasTimeData: timeEntities.length > 0,
      hasNumericalData: numbers.length > 0,
      dataSize: this.estimateDataSize(parameters),
      metricTypes: metrics.map(m => m.resolved?.type || 'number'),
      categoryTypes: categories.map(c => c.type),
      aggregationType: parameters.aggregation,
      hasComparison: parameters.comparison !== undefined,
      hasFilters: parameters.filters && parameters.filters.length > 0
    };
  }

  /**
   * Get chart recommendation based on intent
   */
  private static getRecommendationByIntent(intent: IntentType): ChartRecommendation {
    const intentMappings: Record<IntentType, ChartRecommendation> = {
      show_data: {
        chartType: 'table',
        confidence: 0.7,
        reasoning: 'Show data intent typically requires detailed data display',
        alternatives: []
      },
      compare: {
        chartType: 'bar',
        confidence: 0.9,
        reasoning: 'Bar charts are ideal for comparing values across categories',
        alternatives: []
      },
      analyze_trend: {
        chartType: 'line',
        confidence: 0.95,
        reasoning: 'Line charts are perfect for showing trends over time',
        alternatives: []
      },
      find_top: {
        chartType: 'bar',
        confidence: 0.9,
        reasoning: 'Bar charts clearly show ranking and relative values',
        alternatives: []
      },
      find_bottom: {
        chartType: 'bar',
        confidence: 0.9,
        reasoning: 'Bar charts clearly show ranking and relative values',
        alternatives: []
      },
      calculate_metric: {
        chartType: 'metric',
        confidence: 0.85,
        reasoning: 'Single metric calculations are best displayed as metric cards',
        alternatives: []
      },
      filter_data: {
        chartType: 'table',
        confidence: 0.8,
        reasoning: 'Filtered data is often best displayed in tabular format',
        alternatives: []
      },
      group_by: {
        chartType: 'bar',
        confidence: 0.8,
        reasoning: 'Grouped data works well with bar charts for comparison',
        alternatives: []
      },
      export_data: {
        chartType: 'table',
        confidence: 0.9,
        reasoning: 'Export typically requires tabular data format',
        alternatives: []
      },
      help: {
        chartType: 'table',
        confidence: 0.5,
        reasoning: 'Help queries may need various formats',
        alternatives: []
      },
      greeting: {
        chartType: 'table',
        confidence: 0.3,
        reasoning: 'Greeting may not require specific visualization',
        alternatives: []
      },
      unknown: {
        chartType: 'table',
        confidence: 0.2,
        reasoning: 'Unknown intent defaults to table view',
        alternatives: []
      }
    };

    return intentMappings[intent] || intentMappings.unknown;
  }

  /**
   * Get chart recommendation based on query type
   */
  private static getRecommendationByQueryType(queryType: QueryType): ChartRecommendation {
    const queryTypeMappings: Record<QueryType, ChartRecommendation> = {
      data_retrieval: {
        chartType: 'table',
        confidence: 0.8,
        reasoning: 'Data retrieval queries typically need detailed tabular view',
        alternatives: []
      },
      aggregation: {
        chartType: 'metric',
        confidence: 0.85,
        reasoning: 'Aggregated values are best shown as metrics or simple charts',
        alternatives: []
      },
      comparison: {
        chartType: 'bar',
        confidence: 0.9,
        reasoning: 'Comparisons are most effective with bar charts',
        alternatives: []
      },
      trend_analysis: {
        chartType: 'line',
        confidence: 0.95,
        reasoning: 'Trend analysis requires time-series visualization',
        alternatives: []
      },
      ranking: {
        chartType: 'bar',
        confidence: 0.9,
        reasoning: 'Rankings are clearly displayed with horizontal or vertical bars',
        alternatives: []
      },
      filtering: {
        chartType: 'table',
        confidence: 0.75,
        reasoning: 'Filtered results often need detailed inspection',
        alternatives: []
      },
      export: {
        chartType: 'table',
        confidence: 0.9,
        reasoning: 'Export functionality typically requires tabular format',
        alternatives: []
      },
      help: {
        chartType: 'table',
        confidence: 0.4,
        reasoning: 'Help content may vary in format needs',
        alternatives: []
      },
      unknown: {
        chartType: 'table',
        confidence: 0.3,
        reasoning: 'Unknown query type defaults to safe table option',
        alternatives: []
      }
    };

    return queryTypeMappings[queryType] || queryTypeMappings.unknown;
  }

  /**
   * Get chart recommendation based on data characteristics
   */
  private static getRecommendationByData(characteristics: DataCharacteristics): ChartRecommendation {
    const { 
      metricCount, 
      categoryCount, 
      hasTimeData, 
      dataSize, 
      metricTypes,
      hasComparison 
    } = characteristics;

    // Single metric, no categories -> Metric card
    if (metricCount === 1 && categoryCount === 0) {
      return {
        chartType: 'metric',
        confidence: 0.9,
        reasoning: 'Single metric without categories is best displayed as a metric card',
        alternatives: []
      };
    }

    // Time series data -> Line chart
    if (hasTimeData && metricCount >= 1) {
      return {
        chartType: 'line',
        confidence: 0.95,
        reasoning: 'Time-based data with metrics requires line chart for trend visualization',
        alternatives: []
      };
    }

    // Multiple metrics, few categories -> Bar chart
    if (metricCount >= 1 && categoryCount > 0 && categoryCount <= 10) {
      return {
        chartType: 'bar',
        confidence: 0.85,
        reasoning: 'Multiple categories with metrics work well with bar charts',
        alternatives: []
      };
    }

    // Proportional data -> Pie chart
    if (metricTypes.includes('percentage') || hasComparison) {
      return {
        chartType: 'pie',
        confidence: 0.8,
        reasoning: 'Proportional or percentage data is effectively shown with pie charts',
        alternatives: []
      };
    }

    // Two metrics -> Scatter plot
    if (metricCount === 2 && categoryCount > 0) {
      return {
        chartType: 'scatter',
        confidence: 0.75,
        reasoning: 'Two metrics can show correlation patterns in scatter plots',
        alternatives: []
      };
    }

    // Large datasets -> Table
    if (dataSize === 'large' || categoryCount > 15) {
      return {
        chartType: 'table',
        confidence: 0.8,
        reasoning: 'Large datasets are better explored in tabular format',
        alternatives: []
      };
    }

    // Default to bar chart
    return {
      chartType: 'bar',
      confidence: 0.6,
      reasoning: 'Bar chart is a safe default for most data combinations',
      alternatives: []
    };
  }

  /**
   * Combine multiple recommendations with weights
   */
  private static combineRecommendations(
    weightedRecommendations: Array<{ recommendation: ChartRecommendation; weight: number }>
  ): ChartRecommendation[] {
    const chartScores: Partial<Record<ChartType, { score: number; reasons: string[] }>> = {};

    // Calculate weighted scores for each chart type
    weightedRecommendations.forEach(({ recommendation, weight }) => {
      const chartType = recommendation.chartType;
      const score = recommendation.confidence * weight;

      if (!chartScores[chartType]) {
        chartScores[chartType] = { score: 0, reasons: [] };
      }

      chartScores[chartType]!.score += score;
      chartScores[chartType]!.reasons.push(recommendation.reasoning);
    });

    // Convert to sorted recommendations
    const recommendations = Object.entries(chartScores)
      .map(([chartType, data]) => ({
        chartType: chartType as ChartType,
        confidence: Math.min(data!.score, 1.0),
        reasoning: data!.reasons.join('; '),
        alternatives: []
      }))
      .sort((a, b) => b.confidence - a.confidence);

    // Ensure we have at least one recommendation
    if (recommendations.length === 0) {
      return [{
        chartType: 'table',
        confidence: 0.5,
        reasoning: 'Default fallback recommendation',
        alternatives: []
      }];
    }

    return recommendations;
  }

  /**
   * Estimate data size based on parameters
   */
  private static estimateDataSize(parameters: any): 'small' | 'medium' | 'large' {
    const limit = parameters.limit || 50;
    
    if (limit <= 10) return 'small';
    if (limit <= 50) return 'medium';
    return 'large';
  }

  /**
   * Get chart type recommendations for specific use cases
   */
  static getRecommendationsForUseCase(useCase: string): ChartRecommendation[] {
    const useCaseMappings: Record<string, ChartRecommendation[]> = {
      'revenue_analysis': [
        {
          chartType: 'bar',
          confidence: 0.9,
          reasoning: 'Bar charts clearly show revenue comparisons across categories',
          alternatives: []
        },
        {
          chartType: 'line',
          confidence: 0.8,
          reasoning: 'Line charts show revenue trends over time',
          alternatives: []
        }
      ],
      'customer_analysis': [
        {
          chartType: 'pie',
          confidence: 0.85,
          reasoning: 'Pie charts show customer segment distributions',
          alternatives: []
        },
        {
          chartType: 'bar',
          confidence: 0.8,
          reasoning: 'Bar charts compare customer counts across categories',
          alternatives: []
        }
      ],
      'performance_comparison': [
        {
          chartType: 'bar',
          confidence: 0.95,
          reasoning: 'Bar charts are ideal for performance comparisons',
          alternatives: []
        },
        {
          chartType: 'scatter',
          confidence: 0.7,
          reasoning: 'Scatter plots can show performance correlations',
          alternatives: []
        }
      ],
      'trend_analysis': [
        {
          chartType: 'line',
          confidence: 0.95,
          reasoning: 'Line charts are perfect for trend visualization',
          alternatives: []
        },
        {
          chartType: 'area',
          confidence: 0.8,
          reasoning: 'Area charts show cumulative trends',
          alternatives: []
        }
      ]
    };

    return useCaseMappings[useCase] || [];
  }

  /**
   * Validate chart type selection
   */
  static validateChartType(
    chartType: ChartType, 
    dataCharacteristics: DataCharacteristics
  ): { valid: boolean; issues: string[]; suggestions: string[] } {
    const issues: string[] = [];
    const suggestions: string[] = [];

    // Validate metric card requirements
    if (chartType === 'metric') {
      if (dataCharacteristics.metricCount === 0) {
        issues.push('Metric cards require at least one metric');
        suggestions.push('Add a metric like revenue, customers, or rating');
      }
      if (dataCharacteristics.categoryCount > 5) {
        issues.push('Too many categories for a single metric display');
        suggestions.push('Consider using a bar chart or table instead');
      }
    }

    // Validate line chart requirements
    if (chartType === 'line') {
      if (!dataCharacteristics.hasTimeData) {
        issues.push('Line charts work best with time-based data');
        suggestions.push('Add a time period or use a bar chart for categorical data');
      }
    }

    // Validate pie chart requirements
    if (chartType === 'pie') {
      if (dataCharacteristics.categoryCount > 8) {
        issues.push('Too many categories for effective pie chart display');
        suggestions.push('Consider using a bar chart for better readability');
      }
      if (dataCharacteristics.metricCount > 1) {
        issues.push('Pie charts work best with a single metric');
        suggestions.push('Use a bar chart to compare multiple metrics');
      }
    }

    // Validate scatter plot requirements
    if (chartType === 'scatter') {
      if (dataCharacteristics.metricCount < 2) {
        issues.push('Scatter plots require at least two metrics');
        suggestions.push('Add another metric or use a bar chart');
      }
    }

    return {
      valid: issues.length === 0,
      issues,
      suggestions
    };
  }
}

/**
 * Data characteristics interface
 */
interface DataCharacteristics {
  metricCount: number;
  categoryCount: number;
  hasTimeData: boolean;
  hasNumericalData: boolean;
  dataSize: 'small' | 'medium' | 'large';
  metricTypes: string[];
  categoryTypes: string[];
  aggregationType?: string;
  hasComparison: boolean;
  hasFilters: boolean;
}