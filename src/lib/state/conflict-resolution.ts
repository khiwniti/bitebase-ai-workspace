/**
 * Conflict Resolution System for BiteBase Intelligence
 * Handles concurrent edits and state conflicts in real-time collaboration
 */

import {
  BiteBaseState,
  StateConflict,
  ConflictResolution,
  CollaborativeUser,
  ResourceLock,
  StateAction
} from './types';
import { StateSerializer, StateDiffer, StateDiff } from './serialization';

export interface ConflictResolutionConfig {
  autoResolutionEnabled: boolean;
  autoResolutionStrategies: ConflictResolutionStrategy[];
  manualResolutionTimeout: number;
  lockTimeout: number;
  maxConflictHistory: number;
  operationalTransformEnabled: boolean;
}

export interface ConflictResolutionStrategy {
  type: ConflictType;
  strategy: 'local_wins' | 'remote_wins' | 'timestamp_wins' | 'merge' | 'manual';
  priority: number;
  conditions?: ConflictCondition[];
}

export interface ConflictCondition {
  field: string;
  operator: 'equals' | 'contains' | 'greater_than' | 'less_than';
  value: any;
}

export type ConflictType = 'concurrent_edit' | 'version_mismatch' | 'permission_denied' | 'lock_violation' | 'schema_conflict' | 'data_conflict';

export interface ConflictContext {
  conflict: StateConflict;
  localState: BiteBaseState;
  remoteState: BiteBaseState;
  conflictingUsers: CollaborativeUser[];
  timeline: ConflictTimelineEntry[];
}

export interface ConflictTimelineEntry {
  timestamp: Date;
  userId: string;
  action: StateAction;
  stateBefore: any;
  stateAfter: any;
}

export interface OperationalTransform {
  operation: 'insert' | 'delete' | 'retain' | 'replace';
  position: number;
  content?: any;
  length?: number;
  attributes?: Record<string, any>;
}

export interface ConflictResolutionResult {
  resolution: ConflictResolution;
  mergedState?: Partial<BiteBaseState>;
  operationalTransforms?: OperationalTransform[];
  requiresManualReview: boolean;
  confidence: number;
}

export type ConflictResolver = (context: ConflictContext) => Promise<ConflictResolutionResult>;
export type ConflictEventHandler = (event: ConflictResolutionEvent) => void;

export interface ConflictResolutionEvent {
  type: 'conflict_detected' | 'resolution_started' | 'resolution_completed' | 'resolution_failed' | 'manual_intervention_required';
  conflictId: string;
  resolution?: ConflictResolutionResult;
  timestamp: Date;
  error?: string;
}

/**
 * Advanced conflict resolution system
 */
export class ConflictResolutionEngine {
  private config: ConflictResolutionConfig;
  private resolvers: Map<ConflictType, ConflictResolver> = new Map();
  private eventHandlers: Set<ConflictEventHandler> = new Set();
  private activeConflicts: Map<string, ConflictContext> = new Map();
  private resolutionHistory: Array<{
    conflict: StateConflict;
    resolution: ConflictResolutionResult;
    timestamp: Date;
  }> = [];

  constructor(config: ConflictResolutionConfig) {
    this.config = config;
    this.initializeDefaultResolvers();
  }

  /**
   * Register a custom conflict resolver
   */
  registerResolver(type: ConflictType, resolver: ConflictResolver): void {
    this.resolvers.set(type, resolver);
  }

  /**
   * Subscribe to conflict resolution events
   */
  subscribe(handler: ConflictEventHandler): () => void {
    this.eventHandlers.add(handler);
    return () => this.eventHandlers.delete(handler);
  }

  /**
   * Detect conflicts between local and remote states
   */
  detectConflicts(
    localState: BiteBaseState,
    remoteState: BiteBaseState,
    localAction: StateAction,
    remoteAction: StateAction
  ): StateConflict[] {
    const conflicts: StateConflict[] = [];
    const timestamp = new Date();

    // Check for concurrent edits
    const concurrentConflicts = this.detectConcurrentEdits(
      localState,
      remoteState,
      localAction,
      remoteAction,
      timestamp
    );
    conflicts.push(...concurrentConflicts);

    // Check for version mismatches
    if (localState.version !== remoteState.version) {
      conflicts.push(this.createVersionMismatchConflict(
        localState,
        remoteState,
        timestamp
      ));
    }

    // Check for schema conflicts
    const schemaConflicts = this.detectSchemaConflicts(
      localState,
      remoteState,
      timestamp
    );
    conflicts.push(...schemaConflicts);

    // Check for lock violations
    const lockConflicts = this.detectLockViolations(
      localState,
      remoteState,
      localAction,
      remoteAction,
      timestamp
    );
    conflicts.push(...lockConflicts);

    return conflicts;
  }

  /**
   * Resolve a conflict
   */
  async resolveConflict(
    conflict: StateConflict,
    localState: BiteBaseState,
    remoteState: BiteBaseState,
    conflictingUsers: CollaborativeUser[]
  ): Promise<ConflictResolutionResult> {
    const context: ConflictContext = {
      conflict,
      localState,
      remoteState,
      conflictingUsers,
      timeline: this.buildConflictTimeline(conflict, localState, remoteState)
    };

    this.activeConflicts.set(conflict.id, context);

    this.emitEvent({
      type: 'resolution_started',
      conflictId: conflict.id,
      timestamp: new Date()
    });

    try {
      let result: ConflictResolutionResult;

      if (this.config.autoResolutionEnabled) {
        result = await this.attemptAutoResolution(context);
      } else {
        result = await this.requestManualResolution(context);
      }

      // Add to history
      this.resolutionHistory.unshift({
        conflict,
        resolution: result,
        timestamp: new Date()
      });

      // Limit history
      if (this.resolutionHistory.length > this.config.maxConflictHistory) {
        this.resolutionHistory = this.resolutionHistory.slice(0, this.config.maxConflictHistory);
      }

      this.emitEvent({
        type: 'resolution_completed',
        conflictId: conflict.id,
        resolution: result,
        timestamp: new Date()
      });

      return result;
    } catch (error) {
      this.emitEvent({
        type: 'resolution_failed',
        conflictId: conflict.id,
        timestamp: new Date(),
        error: error instanceof Error ? error.message : 'Unknown error'
      });
      throw error;
    } finally {
      this.activeConflicts.delete(conflict.id);
    }
  }

  /**
   * Get conflict resolution history
   */
  getResolutionHistory(): Array<{
    conflict: StateConflict;
    resolution: ConflictResolutionResult;
    timestamp: Date;
  }> {
    return [...this.resolutionHistory];
  }

  /**
   * Get active conflicts
   */
  getActiveConflicts(): ConflictContext[] {
    return Array.from(this.activeConflicts.values());
  }

  // Private methods

  private initializeDefaultResolvers(): void {
    // Concurrent edit resolver
    this.registerResolver('concurrent_edit', async (context) => {
      if (this.config.operationalTransformEnabled) {
        return this.resolveWithOperationalTransform(context);
      } else {
        return this.resolveWithTimestampStrategy(context);
      }
    });

    // Version mismatch resolver
    this.registerResolver('version_mismatch', async (context) => {
      return this.resolveVersionMismatch(context);
    });

    // Schema conflict resolver
    this.registerResolver('schema_conflict', async (context) => {
      return this.resolveSchemaConflict(context);
    });

    // Lock violation resolver
    this.registerResolver('lock_violation', async (context) => {
      return this.resolveLockViolation(context);
    });

    // Data conflict resolver
    this.registerResolver('data_conflict', async (context) => {
      return this.resolveDataConflict(context);
    });

    // Permission denied resolver
    this.registerResolver('permission_denied', async (context) => {
      return this.resolvePermissionDenied(context);
    });
  }

  private detectConcurrentEdits(
    localState: BiteBaseState,
    remoteState: BiteBaseState,
    localAction: StateAction,
    remoteAction: StateAction,
    timestamp: Date
  ): StateConflict[] {
    const conflicts: StateConflict[] = [];

    // Check for edits to the same resource
    const localResource = this.extractResourceFromAction(localAction);
    const remoteResource = this.extractResourceFromAction(remoteAction);

    if (localResource && remoteResource &&
        localResource.type === remoteResource.type &&
        localResource.id === remoteResource.id) {

      conflicts.push({
        id: `concurrent_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        type: 'concurrent_edit',
        resourceType: localResource.type,
        resourceId: localResource.id,
        conflictingUsers: [localAction.type, remoteAction.type], // Simplified
        localChange: localAction,
        remoteChange: remoteAction,
        timestamp,
        resolved: false
      });
    }

    return conflicts;
  }

  private createVersionMismatchConflict(
    localState: BiteBaseState,
    remoteState: BiteBaseState,
    timestamp: Date
  ): StateConflict {
    return {
      id: `version_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type: 'version_mismatch',
      resourceType: 'state',
      resourceId: 'global',
      conflictingUsers: [localState.sessionId, remoteState.sessionId],
      localChange: { version: localState.version },
      remoteChange: { version: remoteState.version },
      timestamp,
      resolved: false
    };
  }

  private detectSchemaConflicts(
    localState: BiteBaseState,
    remoteState: BiteBaseState,
    timestamp: Date
  ): StateConflict[] {
    const conflicts: StateConflict[] = [];

    // Check dataset schema conflicts
    localState.lab.datasets.forEach(localDataset => {
      const remoteDataset = remoteState.lab.datasets.find(d => d.id === localDataset.id);
      if (remoteDataset && !this.schemasMatch(localDataset.schema, remoteDataset.schema)) {
        conflicts.push({
          id: `schema_${localDataset.id}_${Date.now()}`,
          type: 'schema_conflict',
          resourceType: 'dataset',
          resourceId: localDataset.id,
          conflictingUsers: [localState.sessionId, remoteState.sessionId],
          localChange: localDataset.schema,
          remoteChange: remoteDataset.schema,
          timestamp,
          resolved: false
        });
      }
    });

    return conflicts;
  }

  private detectLockViolations(
    localState: BiteBaseState,
    remoteState: BiteBaseState,
    localAction: StateAction,
    remoteAction: StateAction,
    timestamp: Date
  ): StateConflict[] {
    const conflicts: StateConflict[] = [];

    // Check if actions violate existing locks
    const localResource = this.extractResourceFromAction(localAction);
    const remoteResource = this.extractResourceFromAction(remoteAction);

    if (localResource) {
      const lock = this.findActiveLock(localResource, remoteState.collaboration.locks);
      if (lock && this.actionViolatesLock(localAction, lock)) {
        conflicts.push({
          id: `lock_${lock.id}_${Date.now()}`,
          type: 'lock_violation',
          resourceType: lock.resourceType,
          resourceId: lock.resourceId,
          conflictingUsers: [localState.sessionId, lock.userId],
          localChange: localAction,
          remoteChange: lock,
          timestamp,
          resolved: false
        });
      }
    }

    return conflicts;
  }

  private async attemptAutoResolution(context: ConflictContext): Promise<ConflictResolutionResult> {
    const strategy = this.findBestStrategy(context.conflict);

    if (!strategy || strategy.strategy === 'manual') {
      return this.requestManualResolution(context);
    }

    const resolver = this.resolvers.get(context.conflict.type);
    if (!resolver) {
      throw new Error(`No resolver found for conflict type: ${context.conflict.type}`);
    }

    return resolver(context);
  }

  private async requestManualResolution(context: ConflictContext): Promise<ConflictResolutionResult> {
    this.emitEvent({
      type: 'manual_intervention_required',
      conflictId: context.conflict.id,
      timestamp: new Date()
    });

    // Return a placeholder resolution that requires manual review
    return {
      resolution: {
        strategy: 'manual',
        resolvedBy: 'system',
        resolvedAt: new Date()
      },
      requiresManualReview: true,
      confidence: 0
    };
  }

  private async resolveWithOperationalTransform(context: ConflictContext): Promise<ConflictResolutionResult> {
    const localOps = this.extractOperations(context.localState, context.conflict.localChange);
    const remoteOps = this.extractOperations(context.remoteState, context.conflict.remoteChange);

    const transformedOps = this.transformOperations(localOps, remoteOps);
    const mergedState = this.applyOperations(context.localState, transformedOps);

    return {
      resolution: {
        strategy: 'merge',
        resolvedBy: 'operational_transform',
        resolvedAt: new Date()
      },
      mergedState,
      operationalTransforms: transformedOps,
      requiresManualReview: false,
      confidence: 0.9
    };
  }

  private async resolveWithTimestampStrategy(context: ConflictContext): Promise<ConflictResolutionResult> {
    const localTimestamp = context.conflict.localChange.timestamp || new Date(0);
    const remoteTimestamp = context.conflict.remoteChange.timestamp || new Date(0);

    const strategy = localTimestamp > remoteTimestamp ? 'local_wins' : 'remote_wins';
    const winningState = strategy === 'local_wins' ? context.localState : context.remoteState;

    return {
      resolution: {
        strategy,
        resolvedBy: 'timestamp_comparison',
        resolvedAt: new Date()
      },
      mergedState: this.extractRelevantState(winningState, context.conflict),
      requiresManualReview: false,
      confidence: 0.7
    };
  }

  private async resolveVersionMismatch(context: ConflictContext): Promise<ConflictResolutionResult> {
    // Use the state with the higher version number
    const localVersion = context.localState.version;
    const remoteVersion = context.remoteState.version;

    const strategy = this.compareVersions(localVersion, remoteVersion) > 0 ? 'local_wins' : 'remote_wins';

    return {
      resolution: {
        strategy,
        resolvedBy: 'version_comparison',
        resolvedAt: new Date()
      },
      mergedState: strategy === 'local_wins'
        ? { version: localVersion }
        : { version: remoteVersion },
      requiresManualReview: false,
      confidence: 1.0
    };
  }

  private async resolveSchemaConflict(context: ConflictContext): Promise<ConflictResolutionResult> {
    // For schema conflicts, prefer the schema with more columns (additive changes)
    const localSchema = context.conflict.localChange;
    const remoteSchema = context.conflict.remoteChange;

    const localColumns = localSchema.columns?.length || 0;
    const remoteColumns = remoteSchema.columns?.length || 0;

    const strategy = localColumns >= remoteColumns ? 'local_wins' : 'remote_wins';
    const mergedSchema = this.mergeSchemas(localSchema, remoteSchema);

    return {
      resolution: {
        strategy: 'merge',
        resolvedBy: 'schema_merger',
        resolvedAt: new Date()
      },
      mergedState: {
        lab: {
          datasets: context.localState.lab.datasets.map(d =>
            d.id === context.conflict.resourceId
              ? { ...d, schema: mergedSchema }
              : d
          )
        }
      },
      requiresManualReview: false,
      confidence: 0.8
    };
  }

  private async resolveLockViolation(context: ConflictContext): Promise<ConflictResolutionResult> {
    // Lock violations should generally respect the lock
    return {
      resolution: {
        strategy: 'remote_wins',
        resolvedBy: 'lock_enforcement',
        resolvedAt: new Date()
      },
      requiresManualReview: true,
      confidence: 1.0
    };
  }

  private async resolveDataConflict(context: ConflictContext): Promise<ConflictResolutionResult> {
    // Attempt to merge data changes
    const mergedData = this.mergeDataChanges(
      context.conflict.localChange,
      context.conflict.remoteChange
    );

    return {
      resolution: {
        strategy: 'merge',
        resolvedBy: 'data_merger',
        resolvedAt: new Date()
      },
      mergedState: mergedData,
      requiresManualReview: mergedData === null,
      confidence: mergedData !== null ? 0.6 : 0
    };
  }

  private async resolvePermissionDenied(context: ConflictContext): Promise<ConflictResolutionResult> {
    // Permission conflicts should reject the unauthorized change
    return {
      resolution: {
        strategy: 'remote_wins',
        resolvedBy: 'permission_check',
        resolvedAt: new Date()
      },
      requiresManualReview: true,
      confidence: 1.0
    };
  }

  private buildConflictTimeline(
    conflict: StateConflict,
    localState: BiteBaseState,
    remoteState: BiteBaseState
  ): ConflictTimelineEntry[] {
    // Build a timeline of changes leading to the conflict
    // This is a simplified implementation
    return [
      {
        timestamp: conflict.timestamp,
        userId: localState.sessionId,
        action: conflict.localChange,
        stateBefore: {},
        stateAfter: {}
      },
      {
        timestamp: conflict.timestamp,
        userId: remoteState.sessionId,
        action: conflict.remoteChange,
        stateBefore: {},
        stateAfter: {}
      }
    ];
  }

  private findBestStrategy(conflict: StateConflict): ConflictResolutionStrategy | null {
    return this.config.autoResolutionStrategies
      .filter(strategy => strategy.type === conflict.type)
      .sort((a, b) => b.priority - a.priority)[0] || null;
  }

  private extractResourceFromAction(action: StateAction): { type: string; id: string } | null {
    // Extract resource information from action
    // This is a simplified implementation
    if ('payload' in action && typeof action.payload === 'object' && action.payload?.id) {
      return {
        type: action.type.split('_')[1]?.toLowerCase() || 'unknown',
        id: action.payload.id
      };
    }
    return null;
  }

  private schemasMatch(schema1: any, schema2: any): boolean {
    // Compare schemas for compatibility
    if (!schema1 || !schema2) return false;

    const columns1 = schema1.columns || [];
    const columns2 = schema2.columns || [];

    return columns1.length === columns2.length &&
           columns1.every((col1: any) =>
             columns2.some((col2: any) =>
               col1.name === col2.name && col1.type === col2.type
             )
           );
  }

  private findActiveLock(resource: { type: string; id: string }, locks: ResourceLock[]): ResourceLock | null {
    const now = new Date();
    return locks.find(lock =>
      lock.resourceType === resource.type &&
      lock.resourceId === resource.id &&
      lock.expiresAt > now
    ) || null;
  }

  private actionViolatesLock(action: StateAction, lock: ResourceLock): boolean {
    // Check if action violates the lock
    return lock.lockType === 'exclusive' ||
           (lock.lockType === 'write' && this.isWriteAction(action));
  }

  private isWriteAction(action: StateAction): boolean {
    const writeActions = ['ADD', 'UPDATE', 'DELETE', 'REMOVE', 'SET'];
    return writeActions.some(verb => action.type.includes(verb));
  }

  private extractOperations(state: BiteBaseState, change: any): OperationalTransform[] {
    // Extract operational transforms from changes
    // This is a placeholder implementation
    return [];
  }

  private transformOperations(localOps: OperationalTransform[], remoteOps: OperationalTransform[]): OperationalTransform[] {
    // Apply operational transformation algorithm
    // This is a simplified implementation
    return [...localOps, ...remoteOps];
  }

  private applyOperations(state: BiteBaseState, ops: OperationalTransform[]): Partial<BiteBaseState> {
    // Apply operational transforms to state
    // This is a placeholder implementation
    return {};
  }

  private extractRelevantState(state: BiteBaseState, conflict: StateConflict): Partial<BiteBaseState> {
    // Extract the relevant portion of state for the conflict
    // This is a simplified implementation
    return {};
  }

  private compareVersions(version1: string, version2: string): number {
    // Compare version strings
    const v1Parts = version1.split('.').map(Number);
    const v2Parts = version2.split('.').map(Number);

    for (let i = 0; i < Math.max(v1Parts.length, v2Parts.length); i++) {
      const v1Part = v1Parts[i] || 0;
      const v2Part = v2Parts[i] || 0;

      if (v1Part > v2Part) return 1;
      if (v1Part < v2Part) return -1;
    }

    return 0;
  }

  private mergeSchemas(schema1: any, schema2: any): any {
    // Merge two schemas by combining columns
    const allColumns = [...(schema1.columns || [])];

    (schema2.columns || []).forEach((col2: any) => {
      if (!allColumns.find((col1: any) => col1.name === col2.name)) {
        allColumns.push(col2);
      }
    });

    return {
      ...schema1,
      ...schema2,
      columns: allColumns
    };
  }

  private mergeDataChanges(localChange: any, remoteChange: any): any | null {
    // Attempt to merge data changes
    // This is a simplified implementation
    if (typeof localChange === 'object' && typeof remoteChange === 'object') {
      return { ...localChange, ...remoteChange };
    }
    return null;
  }

  private emitEvent(event: ConflictResolutionEvent): void {
    this.eventHandlers.forEach(handler => {
      try {
        handler(event);
      } catch (error) {
        console.error('Conflict resolution event handler error:', error);
      }
    });
  }
}

/**
 * Default configuration for conflict resolution
 */
export const defaultConflictResolutionConfig: ConflictResolutionConfig = {
  autoResolutionEnabled: true,
  autoResolutionStrategies: [
    { type: 'version_mismatch', strategy: 'timestamp_wins', priority: 1 },
    { type: 'concurrent_edit', strategy: 'merge', priority: 2 },
    { type: 'lock_violation', strategy: 'remote_wins', priority: 3 },
    { type: 'permission_denied', strategy: 'remote_wins', priority: 4 },
    { type: 'schema_conflict', strategy: 'merge', priority: 2 },
    { type: 'data_conflict', strategy: 'manual', priority: 1 }
  ],
  manualResolutionTimeout: 300000, // 5 minutes
  lockTimeout: 300000, // 5 minutes
  maxConflictHistory: 50,
  operationalTransformEnabled: true
};