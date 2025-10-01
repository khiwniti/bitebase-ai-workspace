// NLP module exports
export { IntentRecognizer } from './intents';
export { EntityRecognizer } from './entities';
export { QueryParser } from './parser';
export { ConversationMemory } from './memory';

// Re-export types
export type {
  Intent,
  Entity,
  EntityType,
  IntentType
} from './intents';

export type {
  EntityExtractor,
  EntityPattern
} from './entities';

export type {
  ParsedQuery,
  QueryParameters,
  FilterParameter,
  TimeRange,
  ComparisonParameter,
  QueryType,
  AggregationType,
  FilterOperator
} from './parser';

export type {
  ConversationContext,
  ContextFilter,
  ContextEntity,
  QueryHistoryItem,
  UserPreferences,
  ConversationState,
  ConversationPhase
} from './memory';