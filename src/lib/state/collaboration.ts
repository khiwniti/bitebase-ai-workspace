/**
 * Real-time Collaboration Manager for BiteBase Intelligence
 * Handles multi-user collaboration, conflict resolution, and state synchronization
 */

import { io, Socket } from 'socket.io-client';
import {
  BiteBaseState,
  CollaborationState,
  CollaborativeUser,
  CursorPosition,
  SelectionRange,
  ResourceLock,
  PresenceData,
  StateConflict,
  ConflictResolution,
  WebSocketMessage,
  WebSocketMessageType,
  StateSyncEvent,
  CollaborationAction
} from './types';
import { StateSerializer, StateDiffer } from './serialization';
import { validateState } from './validation';

export interface CollaborationManagerConfig {
  wsEndpoint: string;
  workspaceId: string;
  userId: string;
  userName: string;
  userColor: string;
  reconnectAttempts: number;
  reconnectDelay: number;
  lockTimeout: number;
  presenceUpdateInterval: number;
  conflictResolutionTimeout: number;
}

export type CollaborationEventHandler = (event: StateSyncEvent) => void;
export type ConflictHandler = (conflict: StateConflict) => Promise<ConflictResolution | null>;

/**
 * Manages real-time collaboration features
 */
export class CollaborationManager {
  private socket: Socket | null = null;
  private config: CollaborationManagerConfig;
  private state: CollaborationState;
  private eventHandlers: Set<CollaborationEventHandler> = new Set();
  private conflictHandlers: Set<ConflictHandler> = new Set();
  private presenceTimer: NodeJS.Timeout | null = null;
  private reconnectTimer: NodeJS.Timeout | null = null;
  private lockCleanupTimer: NodeJS.Timeout | null = null;
  private isReconnecting = false;
  private messageQueue: WebSocketMessage[] = [];

  constructor(config: CollaborationManagerConfig) {
    this.config = config;
    this.state = this.createInitialCollaborationState();
    this.startPresenceUpdates();
    this.startLockCleanup();
  }

  /**
   * Initialize collaboration manager and connect to websocket
   */
  async initialize(): Promise<void> {
    try {
      await this.connect();
      this.updateConnectionStatus('connected');
    } catch (error) {
      console.error('Failed to initialize collaboration:', error);
      this.updateConnectionStatus('error');
      throw error;
    }
  }

  /**
   * Connect to WebSocket server
   */
  private async connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.socket = io(this.config.wsEndpoint, {
        auth: {
          userId: this.config.userId,
          userName: this.config.userName,
          workspaceId: this.config.workspaceId
        },
        transports: ['websocket']
      });

      this.socket.on('connect', () => {
        console.log('Collaboration WebSocket connected');
        this.isReconnecting = false;
        this.clearReconnectTimer();
        this.processMessageQueue();
        this.joinWorkspace();
        resolve();
      });

      this.socket.on('disconnect', (reason) => {
        console.log('Collaboration WebSocket disconnected:', reason);
        this.updateConnectionStatus('disconnected');
        this.handleDisconnect();
      });

      this.socket.on('connect_error', (error) => {
        console.error('Collaboration WebSocket connection error:', error);
        this.updateConnectionStatus('error');
        reject(error);
      });

      // Handle incoming messages
      this.socket.on('message', (message: WebSocketMessage) => {
        this.handleIncomingMessage(message);
      });

      // Handle specific collaboration events
      this.socket.on('user_joined', (user: CollaborativeUser) => {
        this.handleUserJoined(user);
      });

      this.socket.on('user_left', (userId: string) => {
        this.handleUserLeft(userId);
      });

      this.socket.on('state_sync', (data: { state: Partial<BiteBaseState>; timestamp: Date }) => {
        this.handleStateSync(data);
      });

      this.socket.on('conflict_detected', (conflict: StateConflict) => {
        this.handleConflictDetected(conflict);
      });
    });
  }

  /**
   * Disconnect from WebSocket
   */
  disconnect(): void {
    this.clearTimers();

    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }

    this.updateConnectionStatus('disconnected');
  }

  /**
   * Get current collaboration state
   */
  getCollaborationState(): CollaborationState {
    return { ...this.state };
  }

  /**
   * Subscribe to collaboration events
   */
  subscribe(handler: CollaborationEventHandler): () => void {
    this.eventHandlers.add(handler);
    return () => this.eventHandlers.delete(handler);
  }

  /**
   * Subscribe to conflict resolution requests
   */
  onConflict(handler: ConflictHandler): () => void {
    this.conflictHandlers.add(handler);
    return () => this.conflictHandlers.delete(handler);
  }

  /**
   * Send cursor position update
   */
  updateCursor(position: Omit<CursorPosition, 'userId' | 'timestamp'>): void {
    const cursorUpdate: CursorPosition = {
      ...position,
      userId: this.config.userId,
      timestamp: new Date()
    };

    this.sendMessage('cursor_update', cursorUpdate);
    this.updateLocalCursor(cursorUpdate);
  }

  /**
   * Send selection change update
   */
  updateSelection(selection: Omit<SelectionRange, 'userId' | 'timestamp'>): void {
    const selectionUpdate: SelectionRange = {
      ...selection,
      userId: this.config.userId,
      timestamp: new Date()
    };

    this.sendMessage('selection_update', selectionUpdate);
    this.updateLocalSelection(selectionUpdate);
  }

  /**
   * Request a lock on a resource
   */
  async requestLock(
    resourceType: ResourceLock['resourceType'],
    resourceId: string,
    lockType: ResourceLock['lockType'] = 'write'
  ): Promise<boolean> {
    const lockRequest: Omit<ResourceLock, 'id' | 'lockedAt' | 'expiresAt'> = {
      resourceType,
      resourceId,
      userId: this.config.userId,
      lockType
    };

    return new Promise((resolve) => {
      const timeout = setTimeout(() => resolve(false), 5000);

      const handleLockResponse = (message: WebSocketMessage) => {
        if (message.type === 'lock_response' && message.payload.resourceId === resourceId) {
          clearTimeout(timeout);
          this.socket?.off('message', handleLockResponse);
          resolve(message.payload.success);
        }
      };

      this.socket?.on('message', handleLockResponse);
      this.sendMessage('lock_request', lockRequest);
    });
  }

  /**
   * Release a lock on a resource
   */
  releaseLock(lockId: string): void {
    this.sendMessage('lock_release', { lockId });
    this.removeLocalLock(lockId);
  }

  /**
   * Update presence information
   */
  updatePresence(
    workspace: 'lab' | 'notebook',
    activity: PresenceData['activity'],
    currentSection?: string
  ): void {
    const presence: PresenceData = {
      userId: this.config.userId,
      workspace,
      activity,
      currentSection,
      lastActivity: new Date()
    };

    this.sendMessage('presence_update', presence);
    this.updateLocalPresence(presence);
  }

  /**
   * Sync local state changes with remote
   */
  syncStateChanges(
    localState: BiteBaseState,
    changes: Partial<BiteBaseState>
  ): void {
    const stateUpdate = {
      changes,
      timestamp: new Date(),
      userId: this.config.userId,
      sessionId: localState.sessionId
    };

    this.sendMessage('state_sync', stateUpdate);
  }

  /**
   * Resolve a state conflict
   */
  async resolveConflict(
    conflictId: string,
    resolution: ConflictResolution
  ): Promise<void> {
    this.sendMessage('conflict_resolved', {
      conflictId,
      resolution: {
        ...resolution,
        resolvedBy: this.config.userId,
        resolvedAt: new Date()
      }
    });

    this.markConflictResolved(conflictId, resolution);
  }

  // Private methods

  private createInitialCollaborationState(): CollaborationState {
    return {
      users: [],
      cursors: [],
      selections: [],
      locks: [],
      presence: [],
      conflicts: [],
      connectionStatus: 'disconnected',
      lastSyncTimestamp: new Date()
    };
  }

  private joinWorkspace(): void {
    const userInfo: CollaborativeUser = {
      id: this.config.userId,
      name: this.config.userName,
      color: this.config.userColor,
      isOnline: true,
      lastSeen: new Date(),
      currentWorkspace: null,
      permissions: {
        canEdit: true,
        canView: true,
        canComment: true,
        canShare: true,
        canDelete: false,
        isOwner: false
      }
    };

    this.sendMessage('user_join', userInfo);
  }

  private sendMessage(type: WebSocketMessageType, payload: any): void {
    const message: WebSocketMessage = {
      id: this.generateMessageId(),
      type,
      payload,
      timestamp: new Date(),
      userId: this.config.userId,
      sessionId: `session_${this.config.userId}_${Date.now()}`,
      workspaceId: this.config.workspaceId
    };

    if (this.socket?.connected) {
      this.socket.emit('message', message);
    } else {
      this.messageQueue.push(message);
    }
  }

  private handleIncomingMessage(message: WebSocketMessage): void {
    // Ignore messages from self
    if (message.userId === this.config.userId) {
      return;
    }

    switch (message.type) {
      case 'cursor_update':
        this.updateLocalCursor(message.payload);
        break;
      case 'selection_update':
        this.updateLocalSelection(message.payload);
        break;
      case 'presence_update':
        this.updateLocalPresence(message.payload);
        break;
      case 'lock_request':
        this.handleLockRequest(message.payload);
        break;
      case 'lock_release':
        this.removeLocalLock(message.payload.lockId);
        break;
      case 'state_sync':
        this.handleRemoteStateSync(message.payload);
        break;
      case 'conflict_detected':
        this.handleConflictDetected(message.payload);
        break;
      case 'conflict_resolved':
        this.markConflictResolved(message.payload.conflictId, message.payload.resolution);
        break;
    }
  }

  private handleUserJoined(user: CollaborativeUser): void {
    if (!this.state.users.find(u => u.id === user.id)) {
      this.state.users.push(user);
      this.emitEvent({
        type: 'user_join',
        payload: user,
        timestamp: new Date(),
        source: 'remote',
        sessionId: '',
        userId: user.id,
        workspaceId: this.config.workspaceId
      });
    }
  }

  private handleUserLeft(userId: string): void {
    this.state.users = this.state.users.filter(u => u.id !== userId);
    this.state.cursors = this.state.cursors.filter(c => c.userId !== userId);
    this.state.selections = this.state.selections.filter(s => s.userId !== userId);
    this.state.presence = this.state.presence.filter(p => p.userId !== userId);

    this.emitEvent({
      type: 'user_leave',
      payload: userId,
      timestamp: new Date(),
      source: 'remote',
      sessionId: '',
      userId,
      workspaceId: this.config.workspaceId
    });
  }

  private handleStateSync(data: { state: Partial<BiteBaseState>; timestamp: Date }): void {
    this.state.lastSyncTimestamp = data.timestamp;

    this.emitEvent({
      type: 'state_update',
      payload: data,
      timestamp: new Date(),
      source: 'remote',
      sessionId: '',
      workspaceId: this.config.workspaceId
    });
  }

  private handleRemoteStateSync(data: any): void {
    // Check for conflicts with local state
    const conflicts = this.detectConflicts(data);

    if (conflicts.length > 0) {
      conflicts.forEach(conflict => this.addConflict(conflict));
    } else {
      this.handleStateSync(data);
    }
  }

  private handleConflictDetected(conflict: StateConflict): void {
    this.addConflict(conflict);

    // Try to auto-resolve if possible
    this.attemptAutoResolution(conflict);
  }

  private handleDisconnect(): void {
    if (!this.isReconnecting) {
      this.isReconnecting = true;
      this.updateConnectionStatus('reconnecting');
      this.scheduleReconnect();
    }
  }

  private scheduleReconnect(): void {
    this.clearReconnectTimer();

    this.reconnectTimer = setTimeout(() => {
      if (this.isReconnecting) {
        this.connect().catch(() => {
          this.scheduleReconnect();
        });
      }
    }, this.config.reconnectDelay);
  }

  private updateConnectionStatus(status: CollaborationState['connectionStatus']): void {
    this.state.connectionStatus = status;

    this.emitEvent({
      type: 'state_update',
      payload: { connectionStatus: status },
      timestamp: new Date(),
      source: 'local',
      sessionId: '',
      workspaceId: this.config.workspaceId
    });
  }

  private updateLocalCursor(cursor: CursorPosition): void {
    const existingIndex = this.state.cursors.findIndex(c => c.userId === cursor.userId);

    if (existingIndex !== -1) {
      this.state.cursors[existingIndex] = cursor;
    } else {
      this.state.cursors.push(cursor);
    }

    this.emitEvent({
      type: 'cursor_move',
      payload: cursor,
      timestamp: new Date(),
      source: cursor.userId === this.config.userId ? 'local' : 'remote',
      sessionId: '',
      userId: cursor.userId,
      workspaceId: this.config.workspaceId
    });
  }

  private updateLocalSelection(selection: SelectionRange): void {
    const existingIndex = this.state.selections.findIndex(s =>
      s.userId === selection.userId && s.elementId === selection.elementId
    );

    if (existingIndex !== -1) {
      this.state.selections[existingIndex] = selection;
    } else {
      this.state.selections.push(selection);
    }

    this.emitEvent({
      type: 'selection_change',
      payload: selection,
      timestamp: new Date(),
      source: selection.userId === this.config.userId ? 'local' : 'remote',
      sessionId: '',
      userId: selection.userId,
      workspaceId: this.config.workspaceId
    });
  }

  private updateLocalPresence(presence: PresenceData): void {
    const existingIndex = this.state.presence.findIndex(p => p.userId === presence.userId);

    if (existingIndex !== -1) {
      this.state.presence[existingIndex] = presence;
    } else {
      this.state.presence.push(presence);
    }
  }

  private handleLockRequest(lockRequest: ResourceLock): void {
    // Check if resource is already locked
    const existingLock = this.state.locks.find(l =>
      l.resourceId === lockRequest.resourceId &&
      l.resourceType === lockRequest.resourceType
    );

    const lockId = this.generateLockId();
    const now = new Date();
    const expiresAt = new Date(now.getTime() + this.config.lockTimeout);

    if (!existingLock || existingLock.expiresAt < now) {
      const lock: ResourceLock = {
        ...lockRequest,
        id: lockId,
        lockedAt: now,
        expiresAt
      };

      this.addLock(lock);

      // Send lock confirmation
      this.sendMessage('lock_response', {
        resourceId: lockRequest.resourceId,
        lockId,
        success: true
      });
    } else {
      // Send lock denial
      this.sendMessage('lock_response', {
        resourceId: lockRequest.resourceId,
        success: false,
        reason: 'Resource already locked'
      });
    }
  }

  private addLock(lock: ResourceLock): void {
    this.state.locks.push(lock);

    this.emitEvent({
      type: 'lock_acquired',
      payload: lock,
      timestamp: new Date(),
      source: lock.userId === this.config.userId ? 'local' : 'remote',
      sessionId: '',
      userId: lock.userId,
      workspaceId: this.config.workspaceId
    });
  }

  private removeLocalLock(lockId: string): void {
    const lock = this.state.locks.find(l => l.id === lockId);
    this.state.locks = this.state.locks.filter(l => l.id !== lockId);

    if (lock) {
      this.emitEvent({
        type: 'lock_released',
        payload: lock,
        timestamp: new Date(),
        source: lock.userId === this.config.userId ? 'local' : 'remote',
        sessionId: '',
        userId: lock.userId,
        workspaceId: this.config.workspaceId
      });
    }
  }

  private addConflict(conflict: StateConflict): void {
    if (!this.state.conflicts.find(c => c.id === conflict.id)) {
      this.state.conflicts.push(conflict);

      this.emitEvent({
        type: 'state_conflict',
        payload: conflict,
        timestamp: new Date(),
        source: 'remote',
        sessionId: '',
        workspaceId: this.config.workspaceId
      });
    }
  }

  private markConflictResolved(conflictId: string, resolution: ConflictResolution): void {
    const conflict = this.state.conflicts.find(c => c.id === conflictId);
    if (conflict) {
      conflict.resolved = true;
      conflict.resolution = resolution;
    }
  }

  private detectConflicts(remoteData: any): StateConflict[] {
    // Implement conflict detection logic
    // This is a simplified version - real implementation would be more sophisticated
    return [];
  }

  private async attemptAutoResolution(conflict: StateConflict): Promise<void> {
    // Try automatic resolution strategies
    let resolution: ConflictResolution | null = null;

    switch (conflict.type) {
      case 'concurrent_edit':
        // Try to merge changes automatically
        resolution = await this.attemptMerge(conflict);
        break;
      case 'version_mismatch':
        // Use latest timestamp wins strategy
        resolution = {
          strategy: 'remote_wins',
          resolvedBy: this.config.userId,
          resolvedAt: new Date()
        };
        break;
      default:
        // Fall back to manual resolution
        break;
    }

    if (resolution) {
      await this.resolveConflict(conflict.id, resolution);
    } else {
      // Request manual resolution from conflict handlers
      for (const handler of this.conflictHandlers) {
        try {
          const manualResolution = await handler(conflict);
          if (manualResolution) {
            await this.resolveConflict(conflict.id, manualResolution);
            break;
          }
        } catch (error) {
          console.error('Conflict handler error:', error);
        }
      }
    }
  }

  private async attemptMerge(conflict: StateConflict): Promise<ConflictResolution | null> {
    // Implement three-way merge logic
    // This is a placeholder - real implementation would use operational transforms
    return null;
  }

  private startPresenceUpdates(): void {
    this.presenceTimer = setInterval(() => {
      // Send periodic presence updates
      if (this.socket?.connected) {
        this.sendMessage('presence_update', {
          userId: this.config.userId,
          timestamp: new Date()
        });
      }
    }, this.config.presenceUpdateInterval);
  }

  private startLockCleanup(): void {
    this.lockCleanupTimer = setInterval(() => {
      const now = new Date();
      const expiredLocks = this.state.locks.filter(lock => lock.expiresAt < now);

      expiredLocks.forEach(lock => {
        this.removeLocalLock(lock.id);
      });
    }, 30000); // Check every 30 seconds
  }

  private processMessageQueue(): void {
    while (this.messageQueue.length > 0) {
      const message = this.messageQueue.shift()!;
      if (this.socket?.connected) {
        this.socket.emit('message', message);
      } else {
        break;
      }
    }
  }

  private clearTimers(): void {
    this.clearReconnectTimer();

    if (this.presenceTimer) {
      clearInterval(this.presenceTimer);
      this.presenceTimer = null;
    }

    if (this.lockCleanupTimer) {
      clearInterval(this.lockCleanupTimer);
      this.lockCleanupTimer = null;
    }
  }

  private clearReconnectTimer(): void {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
  }

  private emitEvent(event: StateSyncEvent): void {
    this.eventHandlers.forEach(handler => {
      try {
        handler(event);
      } catch (error) {
        console.error('Collaboration event handler error:', error);
      }
    });
  }

  private generateMessageId(): string {
    return `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private generateLockId(): string {
    return `lock_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

/**
 * Default configuration for collaboration manager
 */
export const defaultCollaborationConfig: Partial<CollaborationManagerConfig> = {
  reconnectAttempts: 5,
  reconnectDelay: 3000,
  lockTimeout: 300000, // 5 minutes
  presenceUpdateInterval: 30000, // 30 seconds
  conflictResolutionTimeout: 60000 // 1 minute
};