/**
 * Context-aware conversation memory for Bangkok F&B queries
 */

import { ParsedQuery } from './parser';
import { Intent, Entity } from './intents';

export interface ConversationContext {
  sessionId: string;
  userId?: string;
  startTime: Date;
  lastActivity: Date;
  messageCount: number;
  currentTopic?: string;
  activeFilters: ContextFilter[];
  recentEntities: ContextEntity[];
  queryHistory: QueryHistoryItem[];
  preferences: UserPreferences;
  state: ConversationState;
}

export interface ContextFilter {
  field: string;
  value: any;
  addedAt: Date;
  source: 'explicit' | 'inferred' | 'persistent';
  confidence: number;
}

export interface ContextEntity {
  entity: Entity;
  addedAt: Date;
  usageCount: number;
  lastUsed: Date;
  relevanceScore: number;
}

export interface QueryHistoryItem {
  query: string;
  parsedQuery: ParsedQuery;
  timestamp: Date;
  success: boolean;
  resultCount?: number;
}

export interface UserPreferences {
  preferredDistricts: string[];
  preferredCuisines: string[];
  preferredMetrics: string[];
  defaultTimeRange: string;
  defaultLimit: number;
  language: 'en' | 'th';
}

export interface ConversationState {
  phase: ConversationPhase;
  waitingFor?: string;
  lastIntent?: string;
  contextualData?: any;
  followUpSuggestions: string[];
}

export type ConversationPhase = 
  | 'greeting'
  | 'exploration'
  | 'analysis'
  | 'comparison'
  | 'drilling_down'
  | 'export'
  | 'help'
  | 'idle';

/**
 * Conversation Memory Manager
 */
export class ConversationMemory {
  private contexts: Map<string, ConversationContext> = new Map();
  private readonly MAX_CONTEXT_AGE = 24 * 60 * 60 * 1000; // 24 hours
  private readonly MAX_QUERY_HISTORY = 50;
  private readonly MAX_RECENT_ENTITIES = 20;

  /**
   * Initialize or get conversation context
   */
  getContext(sessionId: string, userId?: string): ConversationContext {
    let context = this.contexts.get(sessionId);
    
    if (!context) {
      context = this.createNewContext(sessionId, userId);
      this.contexts.set(sessionId, context);
    } else {
      context.lastActivity = new Date();
    }
    
    return context;
  }

  /**
   * Update context with new query
   */
  updateContext(sessionId: string, query: string, parsedQuery: ParsedQuery, success: boolean = true, resultCount?: number): ConversationContext {
    const context = this.getContext(sessionId);
    
    // Update basic stats
    context.messageCount++;
    context.lastActivity = new Date();
    
    // Add to query history
    context.queryHistory.unshift({
      query,
      parsedQuery,
      timestamp: new Date(),
      success,
      resultCount
    });
    
    // Limit history size
    if (context.queryHistory.length > this.MAX_QUERY_HISTORY) {
      context.queryHistory = context.queryHistory.slice(0, this.MAX_QUERY_HISTORY);
    }
    
    // Update conversation state
    this.updateConversationState(context, parsedQuery);
    
    // Update active filters
    this.updateActiveFilters(context, parsedQuery);
    
    // Update recent entities
    this.updateRecentEntities(context, parsedQuery.entities);
    
    // Update current topic
    this.updateCurrentTopic(context, parsedQuery);
    
    // Update user preferences
    this.updateUserPreferences(context, parsedQuery);
    
    return context;
  }

  /**
   * Get contextual suggestions for next query
   */
  getContextualSuggestions(sessionId: string): string[] {
    const context = this.contexts.get(sessionId);
    if (!context) return [];
    
    const suggestions: string[] = [];
    
    // Suggestions based on conversation state
    switch (context.state.phase) {
      case 'greeting':
        suggestions.push(
          'Show me revenue for restaurants in Sukhumvit',
          'Compare Thai and Japanese cuisine performance',
          'What are the top rated restaurants?'
        );
        break;
        
      case 'exploration':
        if (context.activeFilters.length > 0) {
          suggestions.push('Show me more details about these results');
          suggestions.push('Compare with other districts');
          suggestions.push('Show trends over time');
        }
        break;
        
      case 'analysis':
        suggestions.push('Break this down by cuisine type');
        suggestions.push('Show me the trend over time');
        suggestions.push('Export this data');
        break;
        
      case 'comparison':
        suggestions.push('Add another comparison subject');
        suggestions.push('Show percentage differences');
        suggestions.push('Analyze the reasons for differences');
        break;
    }
    
    // Suggestions based on recent entities
    const recentDistricts = context.recentEntities
      .filter(e => e.entity.type === 'district')
      .slice(0, 2);
    
    if (recentDistricts.length > 0) {
      suggestions.push(`Show customer trends in ${recentDistricts[0].entity.value}`);
    }
    
    // Suggestions based on user preferences
    if (context.preferences.preferredCuisines.length > 0) {
      const cuisine = context.preferences.preferredCuisines[0];
      suggestions.push(`How is ${cuisine} cuisine performing this month?`);
    }
    
    // Follow-up suggestions from state
    suggestions.push(...context.state.followUpSuggestions);
    
    return [...new Set(suggestions)].slice(0, 5);
  }

  /**
   * Resolve contextual references in query
   */
  resolveContextualReferences(sessionId: string, query: string): string {
    const context = this.contexts.get(sessionId);
    if (!context) return query;
    
    let resolvedQuery = query;
    
    // Resolve pronouns and references
    const pronouns = ['it', 'them', 'that', 'this', 'these', 'those'];
    const hasPronouns = pronouns.some(pronoun => 
      query.toLowerCase().includes(pronoun)
    );
    
    if (hasPronouns && context.queryHistory.length > 0) {
      const lastQuery = context.queryHistory[0];
      
      // Replace "it" with the last mentioned entity
      if (query.toLowerCase().includes(' it ')) {
        const lastEntity = lastQuery.parsedQuery.entities
          .filter(e => e.type === 'district' || e.type === 'cuisine' || e.type === 'restaurant')[0];
        
        if (lastEntity) {
          resolvedQuery = resolvedQuery.replace(/\bit\b/gi, lastEntity.value);
        }
      }
      
      // Replace "them" with multiple entities
      if (query.toLowerCase().includes('them')) {
        const lastEntities = lastQuery.parsedQuery.entities
          .filter(e => e.type === 'district' || e.type === 'cuisine')
          .map(e => e.value);
        
        if (lastEntities.length > 1) {
          resolvedQuery = resolvedQuery.replace(/them/gi, lastEntities.join(' and '));
        }
      }
    }
    
    // Add implicit filters from context
    if (context.activeFilters.length > 0) {
      const implicitFilters = context.activeFilters
        .filter(f => f.source === 'persistent')
        .map(f => `${f.field}: ${f.value}`)
        .join(', ');
      
      if (implicitFilters && !this.hasExplicitFilters(query)) {
        resolvedQuery += ` for ${implicitFilters}`;
      }
    }
    
    return resolvedQuery;
  }

  /**
   * Get conversation summary
   */
  getConversationSummary(sessionId: string): any {
    const context = this.contexts.get(sessionId);
    if (!context) return null;
    
    const recentQueries = context.queryHistory.slice(0, 5);
    const topEntities = context.recentEntities
      .sort((a, b) => b.relevanceScore - a.relevanceScore)
      .slice(0, 5);
    
    return {
      sessionInfo: {
        duration: Date.now() - context.startTime.getTime(),
        messageCount: context.messageCount,
        phase: context.state.phase,
        topic: context.currentTopic
      },
      recentActivity: {
        queries: recentQueries.map(q => ({
          query: q.query,
          intent: q.parsedQuery.intent.name,
          success: q.success,
          timestamp: q.timestamp
        })),
        entities: topEntities.map(e => ({
          type: e.entity.type,
          value: e.entity.value,
          usageCount: e.usageCount,
          relevance: e.relevanceScore
        }))
      },
      activeContext: {
        filters: context.activeFilters,
        preferences: context.preferences
      }
    };
  }

  /**
   * Clear old contexts
   */
  cleanup(): void {
    const now = Date.now();
    
    for (const [sessionId, context] of this.contexts.entries()) {
      if (now - context.lastActivity.getTime() > this.MAX_CONTEXT_AGE) {
        this.contexts.delete(sessionId);
      }
    }
  }

  /**
   * Private helper methods
   */
  
  private createNewContext(sessionId: string, userId?: string): ConversationContext {
    return {
      sessionId,
      userId,
      startTime: new Date(),
      lastActivity: new Date(),
      messageCount: 0,
      activeFilters: [],
      recentEntities: [],
      queryHistory: [],
      preferences: {
        preferredDistricts: [],
        preferredCuisines: [],
        preferredMetrics: ['revenue', 'rating', 'customers'],
        defaultTimeRange: 'this month',
        defaultLimit: 10,
        language: 'en'
      },
      state: {
        phase: 'greeting',
        followUpSuggestions: []
      }
    };
  }

  private updateConversationState(context: ConversationContext, parsedQuery: ParsedQuery): void {
    const intent = parsedQuery.intent.name;
    
    // Update phase based on intent
    switch (intent) {
      case 'greeting':
        context.state.phase = 'greeting';
        break;
      case 'show_data':
      case 'filter_data':
        context.state.phase = 'exploration';
        break;
      case 'calculate_metric':
      case 'analyze_trend':
        context.state.phase = 'analysis';
        break;
      case 'compare':
        context.state.phase = 'comparison';
        break;
      case 'export_data':
        context.state.phase = 'export';
        break;
      case 'help':
        context.state.phase = 'help';
        break;
    }
    
    // Update follow-up suggestions
    context.state.followUpSuggestions = this.generateFollowUpSuggestions(context, parsedQuery);
    
    // Update last intent
    context.state.lastIntent = intent;
  }

  private updateActiveFilters(context: ConversationContext, parsedQuery: ParsedQuery): void {
    if (!parsedQuery.parameters.filters) return;
    
    for (const filter of parsedQuery.parameters.filters) {
      // Remove existing filter for the same field
      context.activeFilters = context.activeFilters.filter(f => f.field !== filter.field);
      
      // Add new filter
      context.activeFilters.push({
        field: filter.field,
        value: filter.value,
        addedAt: new Date(),
        source: 'explicit',
        confidence: 0.9
      });
    }
    
    // Limit active filters
    if (context.activeFilters.length > 5) {
      context.activeFilters = context.activeFilters
        .sort((a, b) => b.addedAt.getTime() - a.addedAt.getTime())
        .slice(0, 5);
    }
  }

  private updateRecentEntities(context: ConversationContext, entities: Entity[]): void {
    for (const entity of entities) {
      // Find existing entity
      const existingIndex = context.recentEntities.findIndex(
        e => e.entity.type === entity.type && e.entity.value === entity.value
      );
      
      if (existingIndex >= 0) {
        // Update existing entity
        const existing = context.recentEntities[existingIndex];
        existing.usageCount++;
        existing.lastUsed = new Date();
        existing.relevanceScore = this.calculateRelevanceScore(existing);
      } else {
        // Add new entity
        context.recentEntities.push({
          entity,
          addedAt: new Date(),
          usageCount: 1,
          lastUsed: new Date(),
          relevanceScore: entity.confidence
        });
      }
    }
    
    // Sort by relevance and limit
    context.recentEntities = context.recentEntities
      .sort((a, b) => b.relevanceScore - a.relevanceScore)
      .slice(0, this.MAX_RECENT_ENTITIES);
  }

  private updateCurrentTopic(context: ConversationContext, parsedQuery: ParsedQuery): void {
    const entities = parsedQuery.entities;
    
    // Determine topic from entities
    const districts = entities.filter(e => e.type === 'district');
    const cuisines = entities.filter(e => e.type === 'cuisine');
    const metrics = entities.filter(e => e.type === 'metric');
    
    if (districts.length > 0 && cuisines.length > 0) {
      context.currentTopic = `${cuisines[0].value} restaurants in ${districts[0].value}`;
    } else if (districts.length > 0) {
      context.currentTopic = `Restaurants in ${districts[0].value}`;
    } else if (cuisines.length > 0) {
      context.currentTopic = `${cuisines[0].value} cuisine`;
    } else if (metrics.length > 0) {
      context.currentTopic = `${metrics[0].value} analysis`;
    }
  }

  private updateUserPreferences(context: ConversationContext, parsedQuery: ParsedQuery): void {
    const entities = parsedQuery.entities;
    
    // Update preferred districts
    const districts = entities.filter(e => e.type === 'district').map(e => e.value);
    for (const district of districts) {
      if (!context.preferences.preferredDistricts.includes(district)) {
        context.preferences.preferredDistricts.push(district);
      }
    }
    
    // Update preferred cuisines
    const cuisines = entities.filter(e => e.type === 'cuisine').map(e => e.value);
    for (const cuisine of cuisines) {
      if (!context.preferences.preferredCuisines.includes(cuisine)) {
        context.preferences.preferredCuisines.push(cuisine);
      }
    }
    
    // Update preferred metrics
    const metrics = entities.filter(e => e.type === 'metric').map(e => e.value);
    for (const metric of metrics) {
      if (!context.preferences.preferredMetrics.includes(metric)) {
        context.preferences.preferredMetrics.push(metric);
      }
    }
    
    // Limit preferences
    context.preferences.preferredDistricts = context.preferences.preferredDistricts.slice(0, 5);
    context.preferences.preferredCuisines = context.preferences.preferredCuisines.slice(0, 5);
    context.preferences.preferredMetrics = context.preferences.preferredMetrics.slice(0, 5);
  }

  private generateFollowUpSuggestions(context: ConversationContext, parsedQuery: ParsedQuery): string[] {
    const suggestions: string[] = [];
    const intent = parsedQuery.intent.name;
    
    switch (intent) {
      case 'show_data':
        suggestions.push('Show me trends over time');
        suggestions.push('Compare with other areas');
        break;
      case 'compare':
        suggestions.push('Show percentage differences');
        suggestions.push('Analyze trends for both');
        break;
      case 'find_top':
        suggestions.push('Show bottom performers too');
        suggestions.push('Analyze what makes them successful');
        break;
    }
    
    return suggestions;
  }

  private calculateRelevanceScore(contextEntity: ContextEntity): number {
    const now = Date.now();
    const daysSinceLastUsed = (now - contextEntity.lastUsed.getTime()) / (1000 * 60 * 60 * 24);
    const daysSinceAdded = (now - contextEntity.addedAt.getTime()) / (1000 * 60 * 60 * 24);
    
    // Base score from usage count and entity confidence
    let score = (contextEntity.usageCount * 0.3) + (contextEntity.entity.confidence * 0.4);
    
    // Decay based on time since last used
    score *= Math.exp(-daysSinceLastUsed * 0.1);
    
    // Slight boost for recently added entities
    if (daysSinceAdded < 1) {
      score *= 1.2;
    }
    
    return Math.min(score, 1.0);
  }

  private hasExplicitFilters(query: string): boolean {
    const filterKeywords = ['in', 'for', 'where', 'with', 'from', 'by'];
    return filterKeywords.some(keyword => query.toLowerCase().includes(keyword));
  }
}