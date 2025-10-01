/**
 * Main generative UI pipeline orchestrator
 * Coordinates the entire flow from natural language to rendered components
 */

import { NLPProcessor, ParsedQuery } from '@/lib/nlp';
import { VisualizationSpecGenerator, VisualizationSpec } from './spec-generator';
import { ComponentRenderer, RenderedComponent, RenderOptions } from './component-renderer';
import { QueryGenerator, GeneratedQuery } from './query-generator';
import { ChartTypeSelector, ChartRecommendation } from './chart-selector';

export interface GenerativeUIRequest {
  query: string;
  context?: GenerativeUIContext;
  options?: GenerativeUIOptions;
}

export interface GenerativeUIContext {
  userId?: string;
  sessionId?: string;
  workspaceState?: any;
  previousQueries?: string[];
  currentData?: any[];
}

export interface GenerativeUIOptions {
  theme?: 'light' | 'dark';
  responsive?: boolean;
  interactive?: boolean;
  showControls?: boolean;
  maxRetries?: number;
  timeout?: number;
}

export interface GenerativeUIResult {
  success: boolean;
  component?: RenderedComponent;
  spec?: VisualizationSpec;
  query?: GeneratedQuery;
  recommendation?: ChartRecommendation;
  error?: GenerativeUIError;
  metadata: GenerativeUIMetadata;
}

export interface GenerativeUIError {
  type: 'parsing' | 'generation' | 'rendering' | 'data' | 'timeout';
  message: string;
  details?: any;
  suggestions?: string[];
}

export interface GenerativeUIMetadata {
  processingTime: number;
  confidence: number;
  queryComplexity: number;
  cacheKey?: string;
  debugInfo?: any;
}

/**
 * Main Generative UI Pipeline
 */
export class GenerativeUIPipeline {
  private static readonly DEFAULT_OPTIONS: GenerativeUIOptions = {
    theme: 'light',
    responsive: true,
    interactive: true,
    showControls: true,
    maxRetries: 3,
    timeout: 30000
  };

  /**
   * Process a natural language query and generate UI components
   */
  static async processQuery(request: GenerativeUIRequest): Promise<GenerativeUIResult> {
    const startTime = Date.now();
    const options = { ...this.DEFAULT_OPTIONS, ...request.options };
    
    try {
      // Step 1: Parse natural language query
      const parsedQuery = await this.parseQuery(request.query, request.context);
      
      // Step 2: Get chart type recommendation
      const recommendation = this.getChartRecommendation(parsedQuery);
      
      // Step 3: Generate visualization specification
      const spec = this.generateVisualizationSpec(parsedQuery, recommendation);
      
      // Step 4: Generate data query
      const dataQuery = this.generateDataQuery(parsedQuery);
      
      // Step 5: Fetch data (mock for now)
      const data = await this.fetchData(dataQuery, request.context);
      
      // Step 6: Render component
      const component = this.renderComponent(spec, data, options);
      
      // Step 7: Generate metadata
      const metadata = this.generateMetadata(
        parsedQuery,
        spec,
        recommendation,
        startTime
      );
      
      return {
        success: true,
        component,
        spec,
        query: dataQuery,
        recommendation,
        metadata
      };
      
    } catch (error) {
      return this.handleError(error, startTime, request);
    }
  }

  /**
   * Parse natural language query
   */
  private static async parseQuery(
    query: string, 
    context?: GenerativeUIContext
  ): Promise<ParsedQuery> {
    try {
      // Add context to the query if available
      const contextualQuery = this.addContextToQuery(query, context);
      
      // Parse the query using NLP processor
      const parsedQuery = NLPProcessor.parseQuery(contextualQuery);
      
      // Validate the parsed query
      this.validateParsedQuery(parsedQuery);
      
      return parsedQuery;
    } catch (error) {
      throw new Error(`Query parsing failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get chart type recommendation
   */
  private static getChartRecommendation(parsedQuery: ParsedQuery): ChartRecommendation {
    try {
      return ChartTypeSelector.selectChartType(parsedQuery);
    } catch (error) {
      // Return fallback recommendation
      return {
        chartType: 'table',
        confidence: 0.3,
        reasoning: 'Fallback recommendation due to selection error',
        alternatives: []
      };
    }
  }

  /**
   * Generate visualization specification
   */
  private static generateVisualizationSpec(
    parsedQuery: ParsedQuery,
    recommendation: ChartRecommendation
  ): VisualizationSpec {
    try {
      // Override chart type with recommendation if confidence is high
      if (recommendation.confidence > 0.7) {
        const modifiedQuery = {
          ...parsedQuery,
          suggestedChartType: recommendation.chartType
        };
        return VisualizationSpecGenerator.generateSpec(modifiedQuery);
      }
      
      return VisualizationSpecGenerator.generateSpec(parsedQuery);
    } catch (error) {
      throw new Error(`Specification generation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Generate data query
   */
  private static generateDataQuery(parsedQuery: ParsedQuery): GeneratedQuery {
    try {
      return QueryGenerator.generateQuery(parsedQuery);
    } catch (error) {
      throw new Error(`Query generation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Fetch data using the generated query
   */
  private static async fetchData(
    query: GeneratedQuery,
    context?: GenerativeUIContext
  ): Promise<any[]> {
    try {
      // For now, return mock data
      // In a real implementation, this would execute the GraphQL query
      return this.generateMockData(query, context);
    } catch (error) {
      throw new Error(`Data fetching failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Render the component
   */
  private static renderComponent(
    spec: VisualizationSpec,
    data: any[],
    options: GenerativeUIOptions
  ): RenderedComponent {
    try {
      const renderOptions = {
        theme: options.theme,
        responsive: options.responsive,
        interactive: options.interactive,
        showControls: options.showControls
      };
      
      return ComponentRenderer.renderComponent(spec, data, renderOptions);
    } catch (error) {
      throw new Error(`Component rendering failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Generate metadata for the result
   */
  private static generateMetadata(
    parsedQuery: ParsedQuery,
    spec: VisualizationSpec,
    recommendation: ChartRecommendation,
    startTime: number
  ): GenerativeUIMetadata {
    const processingTime = Date.now() - startTime;
    
    return {
      processingTime,
      confidence: Math.min(parsedQuery.confidence, spec.confidence, recommendation.confidence),
      queryComplexity: this.calculateQueryComplexity(parsedQuery),
      cacheKey: this.generateCacheKey(parsedQuery),
      debugInfo: {
        parsedQuery: {
          intent: parsedQuery.intent.name,
          entities: parsedQuery.entities.length,
          queryType: parsedQuery.queryType
        },
        spec: {
          type: spec.type,
          chartType: spec.chartType
        },
        recommendation: {
          chartType: recommendation.chartType,
          confidence: recommendation.confidence
        }
      }
    };
  }

  /**
   * Handle errors in the pipeline
   */
  private static handleError(
    error: any,
    startTime: number,
    request: GenerativeUIRequest
  ): GenerativeUIResult {
    const processingTime = Date.now() - startTime;
    
    let errorType: GenerativeUIError['type'] = 'generation';
    let suggestions: string[] = [];
    
    if (error.message.includes('parsing')) {
      errorType = 'parsing';
      suggestions = [
        'Try rephrasing your query',
        'Be more specific about what you want to see',
        'Include specific metrics like revenue or customer count'
      ];
    } else if (error.message.includes('rendering')) {
      errorType = 'rendering';
      suggestions = [
        'Try a different visualization type',
        'Simplify your query',
        'Check if the data format is supported'
      ];
    } else if (error.message.includes('data')) {
      errorType = 'data';
      suggestions = [
        'Check your filters and parameters',
        'Try a broader time range',
        'Verify the data source is available'
      ];
    }
    
    return {
      success: false,
      error: {
        type: errorType,
        message: error.message || 'Unknown error occurred',
        details: error,
        suggestions
      },
      metadata: {
        processingTime,
        confidence: 0,
        queryComplexity: 0
      }
    };
  }

  /**
   * Helper methods
   */
  
  private static addContextToQuery(query: string, context?: GenerativeUIContext): string {
    if (!context) return query;
    
    let contextualQuery = query;
    
    // Add workspace context if available
    if (context.workspaceState?.currentFilters) {
      contextualQuery += ` (with current filters: ${JSON.stringify(context.workspaceState.currentFilters)})`;
    }
    
    return contextualQuery;
  }

  private static validateParsedQuery(parsedQuery: ParsedQuery): void {
    if (!parsedQuery.intent || !parsedQuery.intent.name) {
      throw new Error('Invalid parsed query: missing intent');
    }
    
    if (parsedQuery.confidence < 0.1) {
      throw new Error('Query confidence too low - please rephrase your request');
    }
  }

  private static calculateQueryComplexity(parsedQuery: ParsedQuery): number {
    let complexity = 1;
    
    complexity += parsedQuery.entities.length * 0.2;
    complexity += Object.keys(parsedQuery.parameters).length * 0.1;
    
    if (parsedQuery.parameters.filters) {
      complexity += parsedQuery.parameters.filters.length * 0.3;
    }
    
    return Math.min(complexity, 10);
  }

  private static generateCacheKey(parsedQuery: ParsedQuery): string {
    const keyParts = [
      parsedQuery.intent.name,
      parsedQuery.queryType,
      JSON.stringify(parsedQuery.parameters),
      parsedQuery.entities.map(e => `${e.type}:${e.value}`).join(',')
    ];
    
    return btoa(keyParts.join('|')).substring(0, 16);
  }

  private static generateMockData(query: GeneratedQuery, context?: GenerativeUIContext): any[] {
    // Generate realistic mock data based on the query
    const mockData = [];
    const districts = ['Sukhumvit', 'Silom', 'Siam', 'Chatuchak', 'Thonglor', 'Ekkamai'];
    const cuisines = ['Thai', 'Japanese', 'Italian', 'Chinese', 'American', 'French'];
    
    for (let i = 0; i < 20; i++) {
      mockData.push({
        id: `restaurant-${i + 1}`,
        name: `Restaurant ${i + 1}`,
        district: districts[i % districts.length],
        cuisine: cuisines[i % cuisines.length],
        revenue: Math.floor(Math.random() * 500000) + 50000,
        customerCount: Math.floor(Math.random() * 1000) + 100,
        rating: Math.round((Math.random() * 2 + 3) * 10) / 10,
        averagePrice: Math.floor(Math.random() * 800) + 200,
        orderCount: Math.floor(Math.random() * 500) + 50
      });
    }
    
    return mockData;
  }

  /**
   * Batch processing for multiple queries
   */
  static async processQueries(requests: GenerativeUIRequest[]): Promise<GenerativeUIResult[]> {
    const results = await Promise.allSettled(
      requests.map(request => this.processQuery(request))
    );
    
    return results.map(result => 
      result.status === 'fulfilled' 
        ? result.value 
        : {
            success: false,
            error: {
              type: 'generation' as const,
              message: result.reason?.message || 'Batch processing failed',
              details: result.reason
            },
            metadata: {
              processingTime: 0,
              confidence: 0,
              queryComplexity: 0
            }
          }
    );
  }

  /**
   * Get pipeline health status
   */
  static getHealthStatus(): { healthy: boolean; components: Record<string, boolean> } {
    return {
      healthy: true,
      components: {
        nlpProcessor: true,
        specGenerator: true,
        queryGenerator: true,
        componentRenderer: true,
        chartSelector: true
      }
    };
  }
}