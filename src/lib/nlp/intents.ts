/**
 * Intent recognition system for Bangkok F&B domain queries
 */

export interface Intent {
  name: string;
  confidence: number;
  entities: Entity[];
  parameters: Record<string, any>;
}

export interface Entity {
  type: EntityType;
  value: string;
  start: number;
  end: number;
  confidence: number;
  resolved?: any;
}

export type EntityType = 
  | 'restaurant'
  | 'cuisine'
  | 'district'
  | 'menu_item'
  | 'metric'
  | 'time_period'
  | 'comparison'
  | 'number'
  | 'currency'
  | 'percentage';

export type IntentType =
  | 'show_data'
  | 'compare'
  | 'analyze_trend'
  | 'find_top'
  | 'find_bottom'
  | 'calculate_metric'
  | 'filter_data'
  | 'group_by'
  | 'export_data'
  | 'help'
  | 'greeting'
  | 'unknown';

/**
 * Intent patterns for Bangkok F&B domain
 */
const INTENT_PATTERNS: Record<IntentType, RegExp[]> = {
  show_data: [
    /show\s+me\s+(.*)/i,
    /display\s+(.*)/i,
    /what\s+is\s+the\s+(.*)/i,
    /list\s+(.*)/i,
    /get\s+(.*)/i
  ],
  compare: [
    /compare\s+(.*)\s+(?:with|vs|versus|against)\s+(.*)/i,
    /difference\s+between\s+(.*)\s+and\s+(.*)/i,
    /(.*)\s+vs\s+(.*)/i,
    /how\s+does\s+(.*)\s+compare\s+to\s+(.*)/i
  ],
  analyze_trend: [
    /trend\s+(?:of|for|in)\s+(.*)/i,
    /how\s+has\s+(.*)\s+changed/i,
    /(.*)\s+over\s+time/i,
    /growth\s+(?:of|in)\s+(.*)/i,
    /analyze\s+(.*)\s+trend/i
  ],
  find_top: [
    /top\s+(\d+)?\s*(.*)/i,
    /best\s+(.*)/i,
    /highest\s+(.*)/i,
    /most\s+(.*)/i,
    /leading\s+(.*)/i
  ],
  find_bottom: [
    /bottom\s+(\d+)?\s*(.*)/i,
    /worst\s+(.*)/i,
    /lowest\s+(.*)/i,
    /least\s+(.*)/i,
    /poorest\s+(.*)/i
  ],
  calculate_metric: [
    /calculate\s+(.*)/i,
    /what\s+is\s+the\s+(average|sum|total|count|percentage)\s+(?:of\s+)?(.*)/i,
    /(average|sum|total|count)\s+(?:of\s+)?(.*)/i,
    /how\s+much\s+(.*)/i,
    /how\s+many\s+(.*)/i
  ],
  filter_data: [
    /filter\s+(.*)\s+by\s+(.*)/i,
    /show\s+(?:me\s+)?(.*)\s+(?:where|with|in|from)\s+(.*)/i,
    /(.*)\s+in\s+(sukhumvit|silom|siam|chatuchak|thonglor|ekkamai|ari|phrom\s+phong)/i,
    /only\s+(.*)/i
  ],
  group_by: [
    /group\s+(.*)\s+by\s+(.*)/i,
    /break\s+down\s+(.*)\s+by\s+(.*)/i,
    /(.*)\s+by\s+(district|cuisine|category|type)/i,
    /segment\s+(.*)\s+by\s+(.*)/i
  ],
  export_data: [
    /export\s+(.*)/i,
    /download\s+(.*)/i,
    /save\s+(.*)/i,
    /generate\s+report/i
  ],
  help: [
    /help/i,
    /what\s+can\s+you\s+do/i,
    /how\s+do\s+i\s+(.*)/i,
    /commands/i,
    /instructions/i
  ],
  greeting: [
    /hello/i,
    /hi/i,
    /hey/i,
    /good\s+(morning|afternoon|evening)/i,
    /greetings/i
  ],
  unknown: []
};

/**
 * Intent Recognition Engine
 */
export class IntentRecognizer {
  private static readonly CONFIDENCE_THRESHOLD = 0.6;

  /**
   * Recognize intent from user query
   */
  static recognizeIntent(query: string): Intent {
    const normalizedQuery = this.normalizeQuery(query);
    
    // Try to match against each intent pattern
    for (const [intentName, patterns] of Object.entries(INTENT_PATTERNS)) {
      for (const pattern of patterns) {
        const match = normalizedQuery.match(pattern);
        if (match) {
          const confidence = this.calculateConfidence(match, pattern, normalizedQuery);
          
          if (confidence >= this.CONFIDENCE_THRESHOLD) {
            const entities = this.extractEntitiesFromMatch(match, normalizedQuery);
            const parameters = this.extractParameters(match, intentName as IntentType);
            
            return {
              name: intentName,
              confidence,
              entities,
              parameters
            };
          }
        }
      }
    }

    // Default to unknown intent
    return {
      name: 'unknown',
      confidence: 0.1,
      entities: [],
      parameters: {}
    };
  }

  /**
   * Normalize query for better matching
   */
  private static normalizeQuery(query: string): string {
    return query
      .toLowerCase()
      .trim()
      .replace(/[^\w\s]/g, ' ')
      .replace(/\s+/g, ' ');
  }

  /**
   * Calculate confidence score for a match
   */
  private static calculateConfidence(
    match: RegExpMatchArray,
    pattern: RegExp,
    query: string
  ): number {
    const matchLength = match[0].length;
    const queryLength = query.length;
    const coverage = matchLength / queryLength;
    
    // Base confidence from coverage
    let confidence = Math.min(coverage * 1.2, 1.0);
    
    // Boost confidence for exact matches
    if (matchLength === queryLength) {
      confidence = Math.min(confidence + 0.2, 1.0);
    }
    
    // Boost confidence for specific patterns
    if (pattern.source.includes('\\d+')) {
      confidence = Math.min(confidence + 0.1, 1.0);
    }
    
    return confidence;
  }

  /**
   * Extract entities from regex match
   */
  private static extractEntitiesFromMatch(
    match: RegExpMatchArray,
    query: string
  ): Entity[] {
    const entities: Entity[] = [];
    
    // Extract captured groups as potential entities
    for (let i = 1; i < match.length; i++) {
      const value = match[i];
      if (value && value.trim()) {
        const start = query.indexOf(value);
        const end = start + value.length;
        
        const entityType = this.classifyEntity(value);
        const confidence = this.calculateEntityConfidence(value, entityType);
        
        entities.push({
          type: entityType,
          value: value.trim(),
          start,
          end,
          confidence,
          resolved: this.resolveEntity(value, entityType)
        });
      }
    }
    
    return entities;
  }

  /**
   * Classify entity type based on value
   */
  private static classifyEntity(value: string): EntityType {
    const normalizedValue = value.toLowerCase().trim();
    
    // Bangkok districts
    const districts = [
      'sukhumvit', 'silom', 'siam', 'chatuchak', 'thonglor', 'ekkamai',
      'ari', 'phrom phong', 'asok', 'nana', 'ratchathewi', 'pathum wan'
    ];
    
    if (districts.some(district => normalizedValue.includes(district))) {
      return 'district';
    }
    
    // Cuisine types
    const cuisines = [
      'thai', 'japanese', 'chinese', 'italian', 'american', 'korean',
      'indian', 'french', 'mexican', 'vietnamese', 'mediterranean'
    ];
    
    if (cuisines.some(cuisine => normalizedValue.includes(cuisine))) {
      return 'cuisine';
    }
    
    // Metrics
    const metrics = [
      'revenue', 'sales', 'profit', 'customers', 'orders', 'rating',
      'reviews', 'price', 'cost', 'margin', 'turnover', 'occupancy'
    ];
    
    if (metrics.some(metric => normalizedValue.includes(metric))) {
      return 'metric';
    }
    
    // Time periods
    const timePeriods = [
      'today', 'yesterday', 'week', 'month', 'year', 'quarter',
      'daily', 'weekly', 'monthly', 'yearly', 'last', 'this', 'next'
    ];
    
    if (timePeriods.some(period => normalizedValue.includes(period))) {
      return 'time_period';
    }
    
    // Numbers
    if (/^\d+$/.test(normalizedValue)) {
      return 'number';
    }
    
    // Currency
    if (/^\d+\s*(baht|thb|฿)$/i.test(normalizedValue)) {
      return 'currency';
    }
    
    // Percentage
    if (/^\d+\s*%$/.test(normalizedValue)) {
      return 'percentage';
    }
    
    // Default to restaurant/menu item
    return 'restaurant';
  }

  /**
   * Calculate entity confidence
   */
  private static calculateEntityConfidence(value: string, type: EntityType): number {
    const baseConfidence = 0.7;
    
    // Higher confidence for specific types
    switch (type) {
      case 'district':
      case 'cuisine':
      case 'metric':
        return Math.min(baseConfidence + 0.2, 1.0);
      case 'number':
      case 'currency':
      case 'percentage':
        return Math.min(baseConfidence + 0.3, 1.0);
      default:
        return baseConfidence;
    }
  }

  /**
   * Resolve entity to structured data
   */
  private static resolveEntity(value: string, type: EntityType): any {
    const normalizedValue = value.toLowerCase().trim();
    
    switch (type) {
      case 'district':
        return this.resolveDistrict(normalizedValue);
      case 'cuisine':
        return this.resolveCuisine(normalizedValue);
      case 'metric':
        return this.resolveMetric(normalizedValue);
      case 'time_period':
        return this.resolveTimePeriod(normalizedValue);
      case 'number':
        return parseInt(value, 10);
      case 'currency':
        return this.resolveCurrency(value);
      case 'percentage':
        return parseFloat(value.replace('%', ''));
      default:
        return value;
    }
  }

  /**
   * Resolve district names
   */
  private static resolveDistrict(value: string): any {
    const districtMap: Record<string, any> = {
      'sukhumvit': { name: 'Sukhumvit', code: 'SUK', zone: 'Central' },
      'silom': { name: 'Silom', code: 'SIL', zone: 'Central' },
      'siam': { name: 'Siam', code: 'SIA', zone: 'Central' },
      'chatuchak': { name: 'Chatuchak', code: 'CHA', zone: 'North' },
      'thonglor': { name: 'Thonglor', code: 'THO', zone: 'East' },
      'ekkamai': { name: 'Ekkamai', code: 'EKK', zone: 'East' },
      'ari': { name: 'Ari', code: 'ARI', zone: 'North' },
      'phrom phong': { name: 'Phrom Phong', code: 'PHR', zone: 'Central' }
    };
    
    for (const [key, district] of Object.entries(districtMap)) {
      if (value.includes(key)) {
        return district;
      }
    }
    
    return { name: value, code: value.toUpperCase(), zone: 'Unknown' };
  }

  /**
   * Resolve cuisine types
   */
  private static resolveCuisine(value: string): any {
    const cuisineMap: Record<string, any> = {
      'thai': { name: 'Thai', category: 'Asian', spiceLevel: 'Medium' },
      'japanese': { name: 'Japanese', category: 'Asian', spiceLevel: 'Low' },
      'chinese': { name: 'Chinese', category: 'Asian', spiceLevel: 'Medium' },
      'italian': { name: 'Italian', category: 'European', spiceLevel: 'Low' },
      'korean': { name: 'Korean', category: 'Asian', spiceLevel: 'High' },
      'indian': { name: 'Indian', category: 'Asian', spiceLevel: 'High' }
    };
    
    for (const [key, cuisine] of Object.entries(cuisineMap)) {
      if (value.includes(key)) {
        return cuisine;
      }
    }
    
    return { name: value, category: 'Other', spiceLevel: 'Unknown' };
  }

  /**
   * Resolve metric names
   */
  private static resolveMetric(value: string): any {
    const metricMap: Record<string, any> = {
      'revenue': { field: 'revenue', type: 'currency', aggregation: 'sum' },
      'sales': { field: 'sales', type: 'currency', aggregation: 'sum' },
      'customers': { field: 'customerCount', type: 'number', aggregation: 'sum' },
      'orders': { field: 'orderCount', type: 'number', aggregation: 'sum' },
      'rating': { field: 'rating', type: 'number', aggregation: 'average' },
      'price': { field: 'averagePrice', type: 'currency', aggregation: 'average' }
    };
    
    for (const [key, metric] of Object.entries(metricMap)) {
      if (value.includes(key)) {
        return metric;
      }
    }
    
    return { field: value, type: 'number', aggregation: 'sum' };
  }

  /**
   * Resolve time periods
   */
  private static resolveTimePeriod(value: string): any {
    const now = new Date();
    
    if (value.includes('today')) {
      return {
        start: new Date(now.getFullYear(), now.getMonth(), now.getDate()),
        end: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1),
        period: 'day'
      };
    }
    
    if (value.includes('week')) {
      const startOfWeek = new Date(now);
      startOfWeek.setDate(now.getDate() - now.getDay());
      const endOfWeek = new Date(startOfWeek);
      endOfWeek.setDate(startOfWeek.getDate() + 7);
      
      return {
        start: startOfWeek,
        end: endOfWeek,
        period: 'week'
      };
    }
    
    if (value.includes('month')) {
      return {
        start: new Date(now.getFullYear(), now.getMonth(), 1),
        end: new Date(now.getFullYear(), now.getMonth() + 1, 1),
        period: 'month'
      };
    }
    
    return { period: value, relative: true };
  }

  /**
   * Resolve currency values
   */
  private static resolveCurrency(value: string): any {
    const amount = parseFloat(value.replace(/[^\d.]/g, ''));
    const currency = value.toLowerCase().includes('baht') || value.includes('฿') ? 'THB' : 'USD';
    
    return { amount, currency };
  }

  /**
   * Extract parameters based on intent type
   */
  private static extractParameters(match: RegExpMatchArray, intent: IntentType): Record<string, any> {
    const parameters: Record<string, any> = {};
    
    switch (intent) {
      case 'find_top':
      case 'find_bottom':
        // Extract number if present
        const numberMatch = match[1];
        if (numberMatch && /^\d+$/.test(numberMatch)) {
          parameters.limit = parseInt(numberMatch, 10);
        } else {
          parameters.limit = 10; // default
        }
        break;
        
      case 'calculate_metric':
        // Extract aggregation type
        const aggregationMatch = match[1];
        if (aggregationMatch) {
          parameters.aggregation = aggregationMatch.toLowerCase();
        }
        break;
        
      case 'compare':
        // Extract comparison subjects
        if (match[1] && match[2]) {
          parameters.subject1 = match[1].trim();
          parameters.subject2 = match[2].trim();
        }
        break;
    }
    
    return parameters;
  }
}