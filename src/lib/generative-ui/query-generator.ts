/**
 * Data query generator that connects NL queries to GraphQL
 */

import { ParsedQuery } from '@/lib/nlp';

export interface GeneratedQuery {
  type: 'graphql' | 'rest' | 'sql';
  query: string;
  variables: Record<string, any>;
  operationName?: string;
  fragments?: string[];
  metadata: QueryMetadata;
}

export interface QueryMetadata {
  estimatedComplexity: number;
  estimatedRows: number;
  requiredPermissions: string[];
  cacheable: boolean;
  cacheKey?: string;
  timeout: number;
}

export interface GraphQLField {
  name: string;
  type: string;
  required: boolean;
  description?: string;
}

/**
 * GraphQL Query Generator for Bangkok F&B Data
 */
export class QueryGenerator {
  private static readonly SCHEMA_FIELDS: Record<string, GraphQLField[]> = {
    Restaurant: [
      { name: 'id', type: 'ID', required: true, description: 'Unique restaurant identifier' },
      { name: 'name', type: 'String', required: true, description: 'Restaurant name' },
      { name: 'district', type: 'String', required: true, description: 'Bangkok district location' },
      { name: 'cuisine', type: 'String', required: true, description: 'Cuisine type' },
      { name: 'rating', type: 'Float', required: false, description: 'Average customer rating (1-5)' },
      { name: 'averagePrice', type: 'Float', required: false, description: 'Average meal price in THB' },
      { name: 'revenue', type: 'Float', required: false, description: 'Monthly revenue in THB' },
      { name: 'customerCount', type: 'Int', required: false, description: 'Monthly customer count' },
      { name: 'orderCount', type: 'Int', required: false, description: 'Monthly order count' },
      { name: 'isOpen24Hours', type: 'Boolean', required: false, description: '24-hour operation status' },
      { name: 'hasDelivery', type: 'Boolean', required: false, description: 'Delivery service availability' },
      { name: 'openingHours', type: 'String', required: false, description: 'Operating hours' },
      { name: 'address', type: 'String', required: false, description: 'Full address' },
      { name: 'phoneNumber', type: 'String', required: false, description: 'Contact phone number' },
      { name: 'website', type: 'String', required: false, description: 'Website URL' },
      { name: 'createdAt', type: 'DateTime', required: true, description: 'Record creation date' },
      { name: 'updatedAt', type: 'DateTime', required: true, description: 'Last update date' }
    ],
    MenuItem: [
      { name: 'id', type: 'ID', required: true, description: 'Unique menu item identifier' },
      { name: 'name', type: 'String', required: true, description: 'Menu item name' },
      { name: 'restaurantId', type: 'ID', required: true, description: 'Associated restaurant ID' },
      { name: 'category', type: 'String', required: true, description: 'Menu category' },
      { name: 'price', type: 'Float', required: true, description: 'Item price in THB' },
      { name: 'description', type: 'String', required: false, description: 'Item description' },
      { name: 'isSpicy', type: 'Boolean', required: false, description: 'Spicy food indicator' },
      { name: 'isVegetarian', type: 'Boolean', required: false, description: 'Vegetarian option' },
      { name: 'orderCount', type: 'Int', required: false, description: 'Monthly order count' },
      { name: 'rating', type: 'Float', required: false, description: 'Item rating (1-5)' }
    ],
    Transaction: [
      { name: 'id', type: 'ID', required: true, description: 'Unique transaction identifier' },
      { name: 'restaurantId', type: 'ID', required: true, description: 'Associated restaurant ID' },
      { name: 'amount', type: 'Float', required: true, description: 'Transaction amount in THB' },
      { name: 'customerCount', type: 'Int', required: true, description: 'Number of customers' },
      { name: 'orderType', type: 'String', required: true, description: 'dine_in, takeaway, delivery' },
      { name: 'paymentMethod', type: 'String', required: true, description: 'Payment method used' },
      { name: 'timestamp', type: 'DateTime', required: true, description: 'Transaction timestamp' },
      { name: 'items', type: '[MenuItem]', required: false, description: 'Ordered menu items' }
    ]
  };

  /**
   * Generate GraphQL query from parsed natural language query
   */
  static generateQuery(parsedQuery: ParsedQuery): GeneratedQuery {
    const { entities, parameters, queryType, intent } = parsedQuery;
    
    // Determine the main entity type
    const entityType = this.determineEntityType(entities, queryType);
    
    // Generate query based on intent and entity type
    const queryBuilder = new GraphQLQueryBuilder(entityType);
    
    // Add fields based on entities and parameters
    this.addFieldsToQuery(queryBuilder, entities, parameters);
    
    // Add filters based on parameters
    this.addFiltersToQuery(queryBuilder, parameters);
    
    // Add sorting and pagination
    this.addSortingAndPagination(queryBuilder, parameters);
    
    // Generate the final query
    const query = queryBuilder.build();
    const variables = this.extractVariables(parameters);
    const metadata = this.generateMetadata(parsedQuery, query);
    
    return {
      type: 'graphql',
      query,
      variables,
      operationName: this.generateOperationName(intent.name, entityType),
      fragments: this.generateFragments(entityType),
      metadata
    };
  }

  /**
   * Determine the main entity type from the query
   */
  private static determineEntityType(entities: any[], queryType: string): string {
    // Check for explicit entity mentions
    const menuItems = entities.filter(e => e.type === 'menu_item');
    if (menuItems.length > 0) {
      return 'MenuItem';
    }
    
    // Check for transaction-related queries
    const hasTransactionMetrics = entities.some(e => 
      e.type === 'metric' && 
      (e.value.includes('transaction') || e.value.includes('order') || e.value.includes('payment'))
    );
    if (hasTransactionMetrics) {
      return 'Transaction';
    }
    
    // Default to Restaurant for most queries
    return 'Restaurant';
  }

  /**
   * Add fields to the query based on entities and parameters
   */
  private static addFieldsToQuery(
    queryBuilder: GraphQLQueryBuilder, 
    entities: any[], 
    parameters: any
  ): void {
    const entityType = queryBuilder.getEntityType();
    const availableFields = this.SCHEMA_FIELDS[entityType] || [];
    
    // Always include ID and name
    queryBuilder.addField('id');
    queryBuilder.addField('name');
    
    // Add fields based on metrics
    if (parameters.metrics) {
      parameters.metrics.forEach((metric: string) => {
        const field = this.mapMetricToField(metric);
        if (availableFields.some(f => f.name === field)) {
          queryBuilder.addField(field);
        }
      });
    }
    
    // Add fields based on entities
    entities.forEach(entity => {
      switch (entity.type) {
        case 'district':
          if (entityType === 'Restaurant') {
            queryBuilder.addField('district');
          }
          break;
        case 'cuisine':
          if (entityType === 'Restaurant') {
            queryBuilder.addField('cuisine');
          }
          break;
        case 'metric':
          const field = this.mapMetricToField(entity.value);
          if (availableFields.some(f => f.name === field)) {
            queryBuilder.addField(field);
          }
          break;
      }
    });
    
    // Add common fields for context
    if (entityType === 'Restaurant') {
      queryBuilder.addField('district');
      queryBuilder.addField('cuisine');
      queryBuilder.addField('rating');
    }
  }

  /**
   * Add filters to the query based on parameters
   */
  private static addFiltersToQuery(queryBuilder: GraphQLQueryBuilder, parameters: any): void {
    if (!parameters.filters) return;
    
    parameters.filters.forEach((filter: any) => {
      queryBuilder.addFilter(filter.field, filter.operator, filter.value);
    });
  }

  /**
   * Add sorting and pagination to the query
   */
  private static addSortingAndPagination(queryBuilder: GraphQLQueryBuilder, parameters: any): void {
    // Add sorting
    if (parameters.sortBy && parameters.sortOrder) {
      queryBuilder.addSort(parameters.sortBy, parameters.sortOrder);
    }
    
    // Add pagination
    if (parameters.limit) {
      queryBuilder.addPagination(parameters.limit);
    }
  }

  /**
   * Map metric names to database fields
   */
  private static mapMetricToField(metric: string): string {
    const metricMappings: Record<string, string> = {
      'revenue': 'revenue',
      'sales': 'revenue',
      'customers': 'customerCount',
      'customer count': 'customerCount',
      'orders': 'orderCount',
      'order count': 'orderCount',
      'rating': 'rating',
      'price': 'averagePrice',
      'average price': 'averagePrice'
    };
    
    return metricMappings[metric.toLowerCase()] || metric;
  }

  /**
   * Extract variables for the GraphQL query
   */
  private static extractVariables(parameters: any): Record<string, any> {
    const variables: Record<string, any> = {};
    
    if (parameters.filters) {
      variables.filters = {};
      parameters.filters.forEach((filter: any) => {
        variables.filters[filter.field] = filter.value;
      });
    }
    
    if (parameters.limit) {
      variables.limit = parameters.limit;
    }
    
    if (parameters.sortBy) {
      variables.sortBy = parameters.sortBy;
      variables.sortOrder = parameters.sortOrder || 'asc';
    }
    
    if (parameters.timeRange) {
      variables.dateRange = {
        start: parameters.timeRange.start.toISOString(),
        end: parameters.timeRange.end.toISOString()
      };
    }
    
    return variables;
  }

  /**
   * Generate operation name
   */
  private static generateOperationName(intentName: string, entityType: string): string {
    const intentMappings: Record<string, string> = {
      'show_data': 'Get',
      'find_top': 'GetTop',
      'find_bottom': 'GetBottom',
      'compare': 'Compare',
      'calculate_metric': 'Calculate',
      'filter_data': 'Filter',
      'analyze_trend': 'AnalyzeTrend'
    };
    
    const operation = intentMappings[intentName] || 'Get';
    return `${operation}${entityType}Data`;
  }

  /**
   * Generate GraphQL fragments
   */
  private static generateFragments(entityType: string): string[] {
    const fragments: string[] = [];
    
    if (entityType === 'Restaurant') {
      fragments.push(`
        fragment RestaurantBasic on Restaurant {
          id
          name
          district
          cuisine
          rating
          averagePrice
        }
      `);
      
      fragments.push(`
        fragment RestaurantMetrics on Restaurant {
          revenue
          customerCount
          orderCount
        }
      `);
    }
    
    return fragments;
  }

  /**
   * Generate query metadata
   */
  private static generateMetadata(parsedQuery: ParsedQuery, query: string): QueryMetadata {
    const complexity = this.estimateQueryComplexity(parsedQuery, query);
    const estimatedRows = this.estimateResultSize(parsedQuery);
    
    return {
      estimatedComplexity: complexity,
      estimatedRows,
      requiredPermissions: ['read:restaurants'],
      cacheable: this.isCacheable(parsedQuery),
      cacheKey: this.generateCacheKey(parsedQuery),
      timeout: this.calculateTimeout(complexity)
    };
  }

  /**
   * Estimate query complexity
   */
  private static estimateQueryComplexity(parsedQuery: ParsedQuery, query: string): number {
    let complexity = 1;
    
    // Add complexity for filters
    if (parsedQuery.parameters.filters) {
      complexity += parsedQuery.parameters.filters.length * 0.5;
    }
    
    // Add complexity for sorting
    if (parsedQuery.parameters.sortBy) {
      complexity += 0.5;
    }
    
    // Add complexity for aggregations
    if (parsedQuery.parameters.aggregation) {
      complexity += 1;
    }
    
    // Add complexity for joins (estimated from query string)
    const joinCount = (query.match(/\{[^}]*\{/g) || []).length;
    complexity += joinCount * 0.5;
    
    return Math.min(complexity, 10);
  }

  /**
   * Estimate result size
   */
  private static estimateResultSize(parsedQuery: ParsedQuery): number {
    const baseSize = 1000; // Base estimate for restaurants in Bangkok
    let multiplier = 1;
    
    // Reduce size for filters
    if (parsedQuery.parameters.filters) {
      multiplier *= Math.pow(0.7, parsedQuery.parameters.filters.length);
    }
    
    // Apply limit
    const limit = parsedQuery.parameters.limit || 50;
    const estimatedSize = Math.floor(baseSize * multiplier);
    
    return Math.min(estimatedSize, limit);
  }

  /**
   * Check if query is cacheable
   */
  private static isCacheable(parsedQuery: ParsedQuery): boolean {
    // Don't cache real-time data or user-specific queries
    const hasTimeFilter = parsedQuery.parameters.timeRange;
    const isRealTime = parsedQuery.entities.some(e => 
      e.type === 'time_period' && 
      (e.value.includes('now') || e.value.includes('today'))
    );
    
    return !hasTimeFilter && !isRealTime;
  }

  /**
   * Generate cache key
   */
  private static generateCacheKey(parsedQuery: ParsedQuery): string {
    const keyParts = [
      parsedQuery.intent.name,
      parsedQuery.queryType,
      JSON.stringify(parsedQuery.parameters.filters || {}),
      parsedQuery.parameters.sortBy || '',
      parsedQuery.parameters.limit || 50
    ];
    
    return keyParts.join('|');
  }

  /**
   * Calculate query timeout
   */
  private static calculateTimeout(complexity: number): number {
    // Base timeout of 5 seconds, increased by complexity
    return Math.min(5000 + (complexity * 1000), 30000);
  }
}

/**
 * GraphQL Query Builder Helper Class
 */
class GraphQLQueryBuilder {
  private entityType: string;
  private fields: Set<string> = new Set();
  private filters: Array<{ field: string; operator: string; value: any }> = [];
  private sortBy?: string;
  private sortOrder?: string;
  private limit?: number;

  constructor(entityType: string) {
    this.entityType = entityType;
  }

  getEntityType(): string {
    return this.entityType;
  }

  addField(field: string): void {
    this.fields.add(field);
  }

  addFilter(field: string, operator: string, value: any): void {
    this.filters.push({ field, operator, value });
  }

  addSort(field: string, order: string): void {
    this.sortBy = field;
    this.sortOrder = order;
  }

  addPagination(limit: number): void {
    this.limit = limit;
  }

  build(): string {
    const entityName = this.entityType.toLowerCase() + 's';
    const fieldsStr = Array.from(this.fields).join('\n      ');
    
    let args = '';
    const argParts = [];
    
    if (this.filters.length > 0) {
      argParts.push('$filters: RestaurantFilters');
    }
    
    if (this.sortBy) {
      argParts.push('$sortBy: String');
      argParts.push('$sortOrder: SortOrder');
    }
    
    if (this.limit) {
      argParts.push('$limit: Int');
    }
    
    if (argParts.length > 0) {
      args = `(${argParts.join(', ')})`;
    }
    
    let queryArgs = '';
    const queryArgParts = [];
    
    if (this.filters.length > 0) {
      queryArgParts.push('filters: $filters');
    }
    
    if (this.sortBy) {
      queryArgParts.push('sortBy: $sortBy');
      queryArgParts.push('sortOrder: $sortOrder');
    }
    
    if (this.limit) {
      queryArgParts.push('limit: $limit');
    }
    
    if (queryArgParts.length > 0) {
      queryArgs = `(${queryArgParts.join(', ')})`;
    }
    
    return `
      query${args} {
        ${entityName}${queryArgs} {
          ${fieldsStr}
        }
      }
    `.trim();
  }
}