/**
 * Advanced State Synchronization with Operational Transforms
 * Production-ready state management for collaborative BiteBase Intelligence
 */

import { EventEmitter } from 'events';

export interface Operation {
  id: string;
  type: 'insert' | 'delete' | 'replace' | 'move';
  path: string;
  value?: any;
  oldValue?: any;
  position?: number;
  length?: number;
  timestamp: number;
  userId: string;
  vectorClock: VectorClock;
}

export interface VectorClock {
  [userId: string]: number;
}

export interface StateSnapshot {
  id: string;
  state: any;
  vectorClock: VectorClock;
  operations: Operation[];
  timestamp: number;
  createdBy: string;
  version: number;
}

export interface ConflictResolution {
  strategy: 'last-write-wins' | 'operational-transform' | 'manual';
  resolver?: (ops: Operation[]) => Operation[];
}

/**
 * Operational Transform Engine for BiteBase Intelligence
 * Handles real-time collaborative editing with conflict resolution
 */
export class OperationalTransformEngine extends EventEmitter {
  private currentState: any = {};
  private operationHistory: Operation[] = [];
  private vectorClock: VectorClock = {};
  private snapshots: StateSnapshot[] = [];
  private userId: string;
  private conflictResolution: ConflictResolution;
  private maxHistorySize = 1000;
  private snapshotInterval = 100; // Create snapshot every 100 operations

  constructor(
    userId: string, 
    initialState: any = {},
    conflictResolution: ConflictResolution = { strategy: 'operational-transform' }
  ) {
    super();
    this.userId = userId;
    this.currentState = this.deepClone(initialState);
    this.conflictResolution = conflictResolution;
    this.vectorClock[userId] = 0;
  }

  /**
   * Apply a local operation and generate transform
   */
  applyLocalOperation(operation: Omit<Operation, 'id' | 'timestamp' | 'userId' | 'vectorClock'>): Operation {
    const fullOperation: Operation = {
      ...operation,
      id: this.generateOperationId(),
      timestamp: Date.now(),
      userId: this.userId,
      vectorClock: this.incrementVectorClock(this.userId)
    };

    this.applyOperation(fullOperation);
    this.addToHistory(fullOperation);
    
    this.emit('local-operation', fullOperation);
    return fullOperation;
  }

  /**
   * Apply a remote operation with conflict resolution
   */
  applyRemoteOperation(operation: Operation): boolean {
    try {
      // Update vector clock
      this.updateVectorClock(operation.vectorClock);
      
      // Check for conflicts
      const conflicts = this.detectConflicts(operation);
      
      if (conflicts.length > 0) {
        const resolvedOp = this.resolveConflicts(operation, conflicts);
        if (resolvedOp) {
          this.applyOperation(resolvedOp);
          this.addToHistory(resolvedOp);
          this.emit('remote-operation', resolvedOp);
          return true;
        }
        return false;
      }

      this.applyOperation(operation);
      this.addToHistory(operation);
      this.emit('remote-operation', operation);
      return true;
    } catch (error) {
      this.emit('error', { type: 'operation-failed', error, operation });
      return false;
    }
  }

  /**
   * Create state snapshot for version history
   */
  createSnapshot(name?: string): StateSnapshot {
    const snapshot: StateSnapshot = {
      id: this.generateSnapshotId(),
      state: this.deepClone(this.currentState),
      vectorClock: { ...this.vectorClock },
      operations: [...this.operationHistory],
      timestamp: Date.now(),
      createdBy: this.userId,
      version: this.snapshots.length + 1
    };

    this.snapshots.push(snapshot);
    this.emit('snapshot-created', snapshot);
    
    // Cleanup old snapshots (keep last 50)
    if (this.snapshots.length > 50) {
      this.snapshots.splice(0, this.snapshots.length - 50);
    }

    return snapshot;
  }

  /**
   * Restore state from snapshot
   */
  restoreFromSnapshot(snapshotId: string): boolean {
    const snapshot = this.snapshots.find(s => s.id === snapshotId);
    if (!snapshot) {
      this.emit('error', { type: 'snapshot-not-found', snapshotId });
      return false;
    }

    this.currentState = this.deepClone(snapshot.state);
    this.vectorClock = { ...snapshot.vectorClock };
    this.operationHistory = [...snapshot.operations];
    
    this.emit('state-restored', { snapshot, state: this.currentState });
    return true;
  }

  /**
   * Get current state
   */
  getState(): any {
    return this.deepClone(this.currentState);
  }

  /**
   * Get operation history
   */
  getHistory(limit?: number): Operation[] {
    return limit 
      ? this.operationHistory.slice(-limit)
      : [...this.operationHistory];
  }

  /**
   * Get snapshots
   */
  getSnapshots(): StateSnapshot[] {
    return [...this.snapshots];
  }

  /**
   * Get vector clock
   */
  getVectorClock(): VectorClock {
    return { ...this.vectorClock };
  }

  /**
   * Branch from current state
   */
  createBranch(branchName: string): OperationalTransformEngine {
    const branch = new OperationalTransformEngine(
      `${this.userId}-${branchName}`,
      this.currentState,
      this.conflictResolution
    );
    
    branch.vectorClock = { ...this.vectorClock };
    branch.operationHistory = [...this.operationHistory];
    
    this.emit('branch-created', { branchName, branch });
    return branch;
  }

  /**
   * Merge branch back to main
   */
  mergeBranch(branch: OperationalTransformEngine): boolean {
    try {
      // Get operations that are in branch but not in main
      const branchOps = branch.getHistory();
      const mainOps = this.getHistory();
      
      const newOps = branchOps.filter(branchOp => 
        !mainOps.some(mainOp => mainOp.id === branchOp.id)
      );

      // Apply new operations with conflict resolution
      for (const op of newOps) {
        this.applyRemoteOperation(op);
      }

      this.emit('branch-merged', { branch, operations: newOps });
      return true;
    } catch (error) {
      this.emit('error', { type: 'branch-merge-failed', error, branch });
      return false;
    }
  }

  // Private Methods

  private applyOperation(operation: Operation): void {
    const { type, path, value, position, length } = operation;
    
    try {
      switch (type) {
        case 'insert':
          this.insertAtPath(this.currentState, path, value, position);
          break;
        case 'delete':
          this.deleteAtPath(this.currentState, path, position, length);
          break;
        case 'replace':
          this.replaceAtPath(this.currentState, path, value);
          break;
        case 'move':
          this.moveAtPath(this.currentState, path, position);
          break;
        default:
          throw new Error(`Unknown operation type: ${type}`);
      }
    } catch (error) {
      throw new Error(`Failed to apply operation ${operation.id}: ${error}`);
    }
  }

  private insertAtPath(obj: any, path: string, value: any, position?: number): void {
    const keys = this.parsePath(path);
    const target = this.getAtPath(obj, keys.slice(0, -1));
    const lastKey = keys[keys.length - 1];

    if (Array.isArray(target[lastKey])) {
      const pos = position !== undefined ? position : target[lastKey].length;
      target[lastKey].splice(pos, 0, value);
    } else {
      target[lastKey] = value;
    }
  }

  private deleteAtPath(obj: any, path: string, position?: number, length?: number): void {
    const keys = this.parsePath(path);
    const target = this.getAtPath(obj, keys.slice(0, -1));
    const lastKey = keys[keys.length - 1];

    if (Array.isArray(target[lastKey])) {
      const pos = position || 0;
      const len = length || 1;
      target[lastKey].splice(pos, len);
    } else {
      delete target[lastKey];
    }
  }

  private replaceAtPath(obj: any, path: string, value: any): void {
    const keys = this.parsePath(path);
    const target = this.getAtPath(obj, keys.slice(0, -1));
    const lastKey = keys[keys.length - 1];
    target[lastKey] = value;
  }

  private moveAtPath(obj: any, path: string, newPosition: number): void {
    const keys = this.parsePath(path);
    const target = this.getAtPath(obj, keys.slice(0, -1));
    const lastKey = keys[keys.length - 1];

    if (Array.isArray(target)) {
      const item = target.splice(parseInt(lastKey), 1)[0];
      target.splice(newPosition, 0, item);
    }
  }

  private detectConflicts(operation: Operation): Operation[] {
    const recentOps = this.operationHistory.slice(-50); // Check last 50 operations
    
    return recentOps.filter(existingOp => 
      this.operationsConflict(existingOp, operation)
    );
  }

  private operationsConflict(op1: Operation, op2: Operation): boolean {
    // Simple conflict detection - same path, different users, close timing
    return (
      op1.path === op2.path &&
      op1.userId !== op2.userId &&
      Math.abs(op1.timestamp - op2.timestamp) < 5000 // 5 second window
    );
  }

  private resolveConflicts(operation: Operation, conflicts: Operation[]): Operation | null {
    switch (this.conflictResolution.strategy) {
      case 'last-write-wins':
        return operation; // Always prefer the newer operation
      
      case 'operational-transform':
        return this.transformOperation(operation, conflicts);
      
      case 'manual':
        if (this.conflictResolution.resolver) {
          const resolved = this.conflictResolution.resolver([...conflicts, operation]);
          return resolved[resolved.length - 1] || null;
        }
        return null;
      
      default:
        return operation;
    }
  }

  private transformOperation(operation: Operation, conflicts: Operation[]): Operation {
    // Simplified operational transform
    let transformedOp = { ...operation };
    
    for (const conflict of conflicts) {
      if (conflict.type === 'insert' && operation.type === 'insert') {
        // Adjust position for concurrent inserts
        if (operation.position !== undefined && conflict.position !== undefined) {
          if (conflict.position <= operation.position) {
            transformedOp.position = operation.position + 1;
          }
        }
      }
      
      if (conflict.type === 'delete' && operation.type === 'insert') {
        // Adjust position for deletes before insert
        if (operation.position !== undefined && conflict.position !== undefined) {
          if (conflict.position < operation.position) {
            transformedOp.position = Math.max(0, operation.position - (conflict.length || 1));
          }
        }
      }
    }
    
    return transformedOp;
  }

  private incrementVectorClock(userId: string): VectorClock {
    this.vectorClock[userId] = (this.vectorClock[userId] || 0) + 1;
    return { ...this.vectorClock };
  }

  private updateVectorClock(remoteClock: VectorClock): void {
    for (const [userId, timestamp] of Object.entries(remoteClock)) {
      this.vectorClock[userId] = Math.max(
        this.vectorClock[userId] || 0,
        timestamp
      );
    }
  }

  private addToHistory(operation: Operation): void {
    this.operationHistory.push(operation);
    
    // Cleanup old operations
    if (this.operationHistory.length > this.maxHistorySize) {
      this.operationHistory.splice(0, this.operationHistory.length - this.maxHistorySize);
    }

    // Create snapshot if needed
    if (this.operationHistory.length % this.snapshotInterval === 0) {
      this.createSnapshot(`auto-${Date.now()}`);
    }
  }

  private parsePath(path: string): string[] {
    return path.split('.').filter(key => key.length > 0);
  }

  private getAtPath(obj: any, keys: string[]): any {
    let current = obj;
    for (const key of keys) {
      if (current === null || current === undefined) {
        throw new Error(`Cannot access property '${key}' of ${current}`);
      }
      current = current[key];
    }
    return current;
  }

  private generateOperationId(): string {
    return `op_${this.userId}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private generateSnapshotId(): string {
    return `snap_${this.userId}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private deepClone(obj: any): any {
    if (obj === null || typeof obj !== 'object') return obj;
    if (obj instanceof Date) return new Date(obj.getTime());
    if (obj instanceof Array) return obj.map(item => this.deepClone(item));
    if (typeof obj === 'object') {
      const cloned: any = {};
      for (const key in obj) {
        if (obj.hasOwnProperty(key)) {
          cloned[key] = this.deepClone(obj[key]);
        }
      }
      return cloned;
    }
    return obj;
  }
}

/**
 * State Synchronization Manager
 * Manages multiple OT engines and cross-interface synchronization
 */
export class StateSynchronizationManager extends EventEmitter {
  private engines: Map<string, OperationalTransformEngine> = new Map();
  private crossInterfaceBindings: Map<string, string[]> = new Map();
  private userId: string;

  constructor(userId: string) {
    super();
    this.userId = userId;
  }

  /**
   * Create or get OT engine for a workspace
   */
  getEngine(workspaceId: string, initialState?: any): OperationalTransformEngine {
    if (!this.engines.has(workspaceId)) {
      const engine = new OperationalTransformEngine(this.userId, initialState);
      this.engines.set(workspaceId, engine);
      
      // Forward engine events
      engine.on('local-operation', (op) => {
        this.emit('operation', { workspaceId, operation: op, source: 'local' });
        this.syncCrossInterface(workspaceId, op);
      });
      
      engine.on('remote-operation', (op) => {
        this.emit('operation', { workspaceId, operation: op, source: 'remote' });
      });
      
      engine.on('state-restored', (data) => {
        this.emit('state-restored', { workspaceId, ...data });
      });
    }
    
    return this.engines.get(workspaceId)!;
  }

  /**
   * Bind workspaces for cross-interface synchronization
   */
  bindWorkspaces(primaryId: string, secondaryIds: string[]): void {
    this.crossInterfaceBindings.set(primaryId, secondaryIds);
    
    // Also create reverse bindings
    for (const secondaryId of secondaryIds) {
      const existing = this.crossInterfaceBindings.get(secondaryId) || [];
      if (!existing.includes(primaryId)) {
        this.crossInterfaceBindings.set(secondaryId, [...existing, primaryId]);
      }
    }
    
    this.emit('workspaces-bound', { primaryId, secondaryIds });
  }

  /**
   * Sync operation across bound interfaces
   */
  private syncCrossInterface(sourceWorkspaceId: string, operation: Operation): void {
    const boundWorkspaces = this.crossInterfaceBindings.get(sourceWorkspaceId) || [];
    
    for (const targetWorkspaceId of boundWorkspaces) {
      const targetEngine = this.engines.get(targetWorkspaceId);
      if (targetEngine) {
        // Transform operation for target workspace context
        const transformedOp = this.transformForWorkspace(operation, targetWorkspaceId);
        if (transformedOp) {
          targetEngine.applyRemoteOperation(transformedOp);
        }
      }
    }
  }

  /**
   * Transform operation for different workspace context
   */
  private transformForWorkspace(operation: Operation, targetWorkspaceId: string): Operation | null {
    // Define transformation rules for different workspace types
    const transformations: Record<string, (op: Operation) => Operation | null> = {
      'lab-to-notebook': (op) => {
        // Transform Lab operations for Notebook context
        if (op.path.startsWith('data.')) {
          return {
            ...op,
            path: op.path.replace('data.', 'analysis.sourceData.'),
            id: this.generateTransformedId(op.id, targetWorkspaceId)
          };
        }
        return null;
      },
      
      'notebook-to-lab': (op) => {
        // Transform Notebook operations for Lab context
        if (op.path.startsWith('analysis.filters.')) {
          return {
            ...op,
            path: op.path.replace('analysis.filters.', 'filters.'),
            id: this.generateTransformedId(op.id, targetWorkspaceId)
          };
        }
        return null;
      },
      
      'chat-to-workspace': (op) => {
        // Transform chat operations to workspace actions
        if (op.type === 'insert' && op.path === 'messages') {
          // Convert chat message to workspace action
          return {
            ...op,
            path: 'actions.fromChat',
            id: this.generateTransformedId(op.id, targetWorkspaceId)
          };
        }
        return null;
      }
    };

    // Determine transformation type based on workspace IDs
    const transformationType = this.getTransformationType(operation.userId, targetWorkspaceId);
    const transformer = transformations[transformationType];
    
    return transformer ? transformer(operation) : null;
  }

  private getTransformationType(sourceId: string, targetId: string): string {
    if (sourceId.includes('lab') && targetId.includes('notebook')) return 'lab-to-notebook';
    if (sourceId.includes('notebook') && targetId.includes('lab')) return 'notebook-to-lab';
    if (sourceId.includes('chat')) return 'chat-to-workspace';
    return 'default';
  }

  private generateTransformedId(originalId: string, targetWorkspaceId: string): string {
    return `${originalId}_transformed_${targetWorkspaceId}`;
  }

  /**
   * Get all engines
   */
  getEngines(): Map<string, OperationalTransformEngine> {
    return new Map(this.engines);
  }

  /**
   * Clean up engine
   */
  removeEngine(workspaceId: string): boolean {
    return this.engines.delete(workspaceId);
  }
}

export default {
  OperationalTransformEngine,
  StateSynchronizationManager
};