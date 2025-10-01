/**
 * Query parsing and validation for Bangkok F&B domain
 */

import { IntentRecognizer, Intent } from './intents';
import { EntityRecognizer, Entity } from './entities';

export interface ParsedQuery {
  originalQuery: string;
  intent: Intent;
  entities: Entity[];
  isValid: boolean;
  confidence: number;
  errors: string[];
  suggestions: string[];
  queryType: QueryType;
  parameters: QueryParameters;
}

export interface QueryParameters {
  metrics?: string[];
  filters?: FilterParameter[];
  groupBy?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  limit?: number;
  timeRange?: TimeRange;
  aggregation?: AggregationType;
  comparison?: ComparisonParameter;
}

export interface FilterParameter {
  field: string;
  operator: FilterOperator;
  value: any;
}

export interface TimeRange {
  start: Date;
  end: Date;
  period: 'day' | 'week' | 'month' | 'quarter' | 'year';
}

export interface ComparisonParameter {
  subjects: string[];
  metric: string;
  type: 'absolute' | 'relative' | 'percentage';
}

export type QueryType = 
  | 'data_retrieval'
  | 'aggregation'
  | 'comparison'
  | 'trend_analysis'
  | 'ranking'
  | 'filtering'
  | 'export'
  | 'help'
  | 'unknown';

export type AggregationType = 'sum' | 'average' | 'count' | 'min' | 'max' | 'median';
export type FilterOperator = 'equals' | 'contains' | 'greater_than' | 'less_than' | 'between' | 'in';

/**
 * Natural Language Query Parser
 */
export class QueryParser {
  private intentRecognizer: IntentRecognizer;
  private entityRecognizer: EntityRecognizer;
  
  constructor() {
    this.intentRecognizer = new IntentRecognizer();
    this.entityRecognizer = new EntityRecognizer();
  }

  /**
   * Parse natural language query
   */
  parse(query: string): ParsedQuery {
    const normalizedQuery = this.normalizeQuery(query);
    
    // Extract intent and entities
    const intent = IntentRecognizer.recognizeIntent(normalizedQuery);
    const entities = this.entityRecognizer.extract(normalizedQuery);
    
    // Determine query type
    const queryType = this.determineQueryType(intent, entities);
    
    // Extract parameters
    const parameters = this.extractParameters(intent, entities);
    
    // Validate query
    const validation = this.validateQuery(intent, entities, parameters);
    
    // Calculate overall confidence
    const confidence = this.calculateOverallConfidence(intent, entities, validation);
    
    // Generate suggestions
    const suggestions = this.generateSuggestions(intent, entities, validation);

    return {
      originalQuery: query,
      intent,
      entities,
      isValid: validation.isValid,
      confidence,
      errors: validation.errors,
      suggestions,
      queryType,
      parameters
    };
  }

  /**
   * Normalize query for processing
   */
  private normalizeQuery(query: string): string {
    return query
      .toLowerCase()
      .trim()
      .replace(/[^\w\s]/g, ' ')
      .replace(/\s+/g, ' ');
  }

  /**
   * Determine query type based on intent and entities
   */
  private determineQueryType(intent: Intent, entities: Entity[]): QueryType {
    switch (intent.name) {
      case 'show_data':
        return entities.some(e => e.type === 'metric') ? 'aggregation' : 'data_retrieval';
      case 'compare':
        return 'comparison';
      case 'analyze_trend':
        return 'trend_analysis';
      case 'find_top':
      case 'find_bottom':
        return 'ranking';
      case 'calculate_metric':
        return 'aggregation';
      case 'filter_data':
        return 'filtering';
      case 'export_data':
        return 'export';
      case 'help':
        return 'help';
      default:
        return 'unknown';
    }
  }

  /**
   * Extract query parameters from intent and entities
   */
  private extractParameters(intent: Intent, entities: Entity[]): QueryParameters {
    const parameters: QueryParameters = {};

    // Extract metrics
    const metricEntities = entities.filter(e => e.type === 'metric');
    if (metricEntities.length > 0) {
      parameters.metrics = metricEntities.map(e => e.resolved?.field || e.value);
    }

    // Extract filters
    const filters: FilterParameter[] = [];
    
    // District filters
    const districtEntities = entities.filter(e => e.type === 'district');
    if (districtEntities.length > 0) {
      filters.push({
        field: 'district',
        operator: 'in',
        value: districtEntities.map(e => e.resolved?.name || e.value)
      });
    }

    // Cuisine filters
    const cuisineEntities = entities.filter(e => e.type === 'cuisine');
    if (cuisineEntities.length > 0) {
      filters.push({
        field: 'cuisine',
        operator: 'in',
        value: cuisineEntities.map(e => e.resolved?.name || e.value)
      });
    }

    // Number filters (for limits, thresholds)
    const numberEntities = entities.filter(e => e.type === 'number');
    if (numberEntities.length > 0 && (intent.name === 'find_top' || intent.name === 'find_bottom')) {
      parameters.limit = numberEntities[0].resolved || parseInt(numberEntities[0].value);
    }

    if (filters.length > 0) {
      parameters.filters = filters;
    }

    // Extract time range
    const timeEntities = entities.filter(e => e.type === 'time_period');
    if (timeEntities.length > 0) {
      const timeEntity = timeEntities[0];
      if (timeEntity.resolved && timeEntity.resolved.start && timeEntity.resolved.end) {
        parameters.timeRange = {
          start: timeEntity.resolved.start,
          end: timeEntity.resolved.end,
          period: timeEntity.resolved.period
        };
      }
    }

    // Extract aggregation type
    if (intent.parameters.aggregation) {
      parameters.aggregation = intent.parameters.aggregation as AggregationType;
    } else if (intent.name === 'calculate_metric') {
      // Default aggregation based on metric type
      if (metricEntities.length > 0) {
        const metric = metricEntities[0].resolved;
        parameters.aggregation = metric?.aggregation || 'sum';
      }
    }

    // Extract sorting
    if (intent.name === 'find_top') {
      parameters.sortOrder = 'desc';
      parameters.limit = parameters.limit || 10;
    } else if (intent.name === 'find_bottom') {
      parameters.sortOrder = 'asc';
      parameters.limit = parameters.limit || 10;
    }

    // Extract comparison parameters
    if (intent.name === 'compare' && intent.parameters.subject1 && intent.parameters.subject2) {
      parameters.comparison = {
        subjects: [intent.parameters.subject1, intent.parameters.subject2],
        metric: parameters.metrics?.[0] || 'revenue',
        type: 'absolute'
      };
    }

    return parameters;
  }

  /**
   * Validate parsed query
   */
  private validateQuery(
    intent: Intent, 
    entities: Entity[], 
    parameters: QueryParameters
  ): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    // Check intent confidence
    if (intent.confidence < 0.5) {
      errors.push('Query intent is unclear. Please rephrase your question.');
    }

    // Validate required entities for specific intents
    switch (intent.name) {
      case 'compare':
        if (!parameters.comparison || parameters.comparison.subjects.length < 2) {
          errors.push('Comparison queries require two subjects to compare.');
        }
        break;

      case 'calculate_metric':
        if (!parameters.metrics || parameters.metrics.length === 0) {
          errors.push('Metric calculation requires specifying what to calculate.');
        }
        break;

      case 'find_top':
      case 'find_bottom':
        if (!parameters.metrics || parameters.metrics.length === 0) {
          errors.push('Ranking queries require specifying a metric to rank by.');
        }
        break;

      case 'filter_data':
        if (!parameters.filters || parameters.filters.length === 0) {
          errors.push('Filter queries require specifying filter criteria.');
        }
        break;
    }

    // Validate entity confidence
    const lowConfidenceEntities = entities.filter(e => e.confidence < 0.6);
    if (lowConfidenceEntities.length > 0) {
      errors.push(`Some terms may not be recognized correctly: ${lowConfidenceEntities.map(e => e.value).join(', ')}`);
    }

    // Validate time ranges
    if (parameters.timeRange) {
      if (parameters.timeRange.start >= parameters.timeRange.end) {
        errors.push('Invalid time range: start date must be before end date.');
      }
    }

    // Validate limits
    if (parameters.limit !== undefined) {
      if (parameters.limit <= 0 || parameters.limit > 1000) {
        errors.push('Limit must be between 1 and 1000.');
      }
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  /**
   * Calculate overall confidence score
   */
  private calculateOverallConfidence(
    intent: Intent, 
    entities: Entity[], 
    validation: { isValid: boolean; errors: string[] }
  ): number {
    let confidence = intent.confidence;

    // Factor in entity confidence
    if (entities.length > 0) {
      const avgEntityConfidence = entities.reduce((sum, e) => sum + e.confidence, 0) / entities.length;
      confidence = (confidence + avgEntityConfidence) / 2;
    }

    // Reduce confidence for validation errors
    if (!validation.isValid) {
      confidence *= 0.7;
    }

    // Boost confidence for well-structured queries
    if (entities.length >= 2 && intent.confidence > 0.8) {
      confidence = Math.min(confidence + 0.1, 1.0);
    }

    return confidence;
  }

  /**
   * Generate suggestions for improving the query
   */
  private generateSuggestions(
    intent: Intent, 
    entities: Entity[], 
    validation: { isValid: boolean; errors: string[] }
  ): string[] {
    const suggestions: string[] = [];

    // Suggestions based on intent
    switch (intent.name) {
      case 'unknown':
        suggestions.push(
          'Try asking about revenue, customers, or ratings',
          'Specify a district like Sukhumvit or Silom',
          'Ask for comparisons between restaurants or cuisines'
        );
        break;

      case 'show_data':
        if (!entities.some(e => e.type === 'metric')) {
          suggestions.push('Specify what data you want to see (revenue, customers, ratings)');
        }
        if (!entities.some(e => e.type === 'district' || e.type === 'cuisine')) {
          suggestions.push('Add location or cuisine filters for more specific results');
        }
        break;

      case 'compare':
        if (!entities.some(e => e.type === 'metric')) {
          suggestions.push('Specify what metric to compare (revenue, ratings, customers)');
        }
        break;

      case 'find_top':
      case 'find_bottom':
        if (!entities.some(e => e.type === 'number')) {
          suggestions.push('Specify how many results you want (e.g., "top 5", "bottom 10")');
        }
        break;
    }

    // Suggestions for missing common entities
    if (!entities.some(e => e.type === 'time_period')) {
      suggestions.push('Add a time period (today, this week, last month)');
    }

    // Bangkok F&B specific suggestions
    if (intent.confidence > 0.7 && entities.length > 0) {
      suggestions.push(
        'Try asking about specific districts: Sukhumvit, Silom, Siam, Thonglor',
        'Popular cuisines to explore: Thai, Japanese, Chinese, Italian',
        'Common metrics: revenue, customer count, ratings, average price'
      );
    }

    return suggestions.slice(0, 5); // Limit to 5 suggestions
  }

  /**
   * Get example queries for help
   */
  static getExampleQueries(): string[] {
    return [
      'Show me revenue for Thai restaurants in Sukhumvit',
      'Compare revenue between Silom and Thonglor',
      'Top 10 restaurants by rating this month',
      'Average customer count for Japanese cuisine',
      'Revenue trend over the last 6 months',
      'Filter restaurants with rating above 4.5',
      'Total orders for pad thai last week',
      'Group revenue by district',
      'Lowest performing restaurants by profit',
      'Export revenue data for Italian restaurants'
    ];
  }

  /**
   * Get supported entities and their examples
   */
  static getSupportedEntities(): Record<string, string[]> {
    return {
      'Districts': [
        'Sukhumvit', 'Silom', 'Siam', 'Chatuchak', 'Thonglor', 
        'Ekkamai', 'Ari', 'Phrom Phong', 'Asok', 'Nana'
      ],
      'Cuisines': [
        'Thai', 'Japanese', 'Chinese', 'Italian', 'Korean', 
        'Indian', 'French', 'American', 'Vietnamese', 'Mexican'
      ],
      'Metrics': [
        'Revenue', 'Sales', 'Profit', 'Customers', 'Orders', 
        'Rating', 'Price', 'Turnover', 'Occupancy'
      ],
      'Time Periods': [
        'Today', 'Yesterday', 'This week', 'Last month', 
        'This year', 'Peak hours', 'Lunch time', 'Weekend'
      ],
      'Menu Items': [
        'Pad Thai', 'Som Tam', 'Tom Yum', 'Green Curry', 
        'Massaman', 'Pad Krapow', 'Mango Sticky Rice'
      ]
    };
  }
}