import { io, Socket } from 'socket.io-client';
import { BiteBaseState, StateAction, StateSyncEvent } from '../state/types';
import { StateSynchronizer } from '../state/synchronization';
import { StateSerializer } from '../state/serialization';

// WebSocket message types
export interface WSMessage {
  type: WSMessageType;
  payload: any;
  timestamp: Date;
  sessionId: string;
  userId?: string;
}

export type WSMessageType =
  | 'state_sync'
  | 'state_update'
  | 'state_conflict'
  | 'user_join'
  | 'user_leave'
  | 'cursor_update'
  | 'presence_update'
  | 'chat_message'
  | 'workspace_update'
  | 'connection_status'
  | 'error';

// Connection status
export type ConnectionStatus =
  | 'disconnected'
  | 'connecting'
  | 'connected'
  | 'reconnecting'
  | 'error';

// User presence information
export interface UserPresence {
  userId: string;
  name: string;
  avatar?: string;
  cursor?: {
    x: number;
    y: number;
    component?: string;
  };
  activeWorkspace?: string;
  lastSeen: Date;
}

// WebSocket client configuration
export interface WSClientConfig {
  url: string;
  autoConnect?: boolean;
  reconnectAttempts?: number;
  reconnectDelay?: number;
  timeout?: number;
  enablePresence?: boolean;
  enableOptimisticUpdates?: boolean;
}

// WebSocket client for real-time state synchronization
export class WebSocketClient {
  private socket: Socket | null = null;
  private config: Required<WSClientConfig>;
  private synchronizer: StateSynchronizer | null = null;
  private connectionStatus: ConnectionStatus = 'disconnected';
  private reconnectAttempts = 0;
  private reconnectTimer: NodeJS.Timeout | null = null;
  private presenceUsers = new Map<string, UserPresence>();
  private optimisticUpdates = new Map<string, StateAction>();
  private listeners = new Set<WSEventListener>();
  private sessionId: string;
  private userId?: string;

  constructor(config: WSClientConfig) {
    this.config = {
      autoConnect: true,
      reconnectAttempts: 5,
      reconnectDelay: 1000,
      timeout: 10000,
      enablePresence: true,
      enableOptimisticUpdates: true,
      ...config
    };

    this.sessionId = this.generateSessionId();

    if (this.config.autoConnect) {
      this.connect();
    }
  }

  /**
   * Connect to WebSocket server
   */
  connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.socket?.connected) {
        resolve();
        return;
      }

      this.setConnectionStatus('connecting');

      this.socket = io(this.config.url, {
        timeout: this.config.timeout,
        transports: ['websocket', 'polling'],
        upgrade: true,
        rememberUpgrade: true
      });

      // Connection events
      this.socket.on('connect', () => {
        this.setConnectionStatus('connected');
        this.reconnectAttempts = 0;
        this.clearReconnectTimer();

        // Send initial presence
        if (this.config.enablePresence) {
          this.sendPresenceUpdate();
        }

        this.emit('connected', { sessionId: this.sessionId });
        resolve();
      });

      this.socket.on('disconnect', (reason) => {
        this.setConnectionStatus('disconnected');
        this.emit('disconnected', { reason });

        // Auto-reconnect if not manually disconnected
        if (reason !== 'io client disconnect') {
          this.scheduleReconnect();
        }
      });

      this.socket.on('connect_error', (error) => {
        this.setConnectionStatus('error');
        this.emit('error', { error: error.message });

        if (this.reconnectAttempts === 0) {
          reject(error);
        } else {
          this.scheduleReconnect();
        }
      });

      // Message handlers
      this.setupMessageHandlers();
    });
  }

  /**
   * Disconnect from WebSocket server
   */
  disconnect(): void {
    this.clearReconnectTimer();

    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }

    this.setConnectionStatus('disconnected');
    this.presenceUsers.clear();
    this.optimisticUpdates.clear();
  }

  /**
   * Set the state synchronizer
   */
  setSynchronizer(synchronizer: StateSynchronizer): void {
    this.synchronizer = synchronizer;

    // Subscribe to local state changes
    synchronizer.subscribe((event: StateSyncEvent) => {
      if (event.source === 'local' && this.isConnected()) {
        this.broadcastStateUpdate(event);
      }
    });
  }

  /**
   * Set user information
   */
  setUser(userId: string, name: string, avatar?: string): void {
    this.userId = userId;

    if (this.config.enablePresence && this.isConnected()) {
      this.sendPresenceUpdate({ name, avatar });
    }
  }

  /**
   * Send state update to other clients
   */
  private broadcastStateUpdate(event: StateSyncEvent): void {
    if (!this.socket || !this.synchronizer) return;

    const message: WSMessage = {
      type: 'state_update',
      payload: {
        action: event.payload.action,
        timestamp: event.timestamp,
        stateChecksum: StateSerializer.serialize(this.synchronizer.getState()).checksum
      },
      timestamp: new Date(),
      sessionId: this.sessionId,
      userId: this.userId
    };

    this.socket.emit('state_update', message);
  }

  /**
   * Send optimistic update
   */
  sendOptimisticUpdate(action: StateAction): string {
    if (!this.config.enableOptimisticUpdates || !this.socket) {
      throw new Error('Optimistic updates not enabled or not connected');
    }

    const updateId = this.generateUpdateId();
    this.optimisticUpdates.set(updateId, action);

    const message: WSMessage = {
      type: 'state_update',
      payload: {
        action,
        optimistic: true,
        updateId
      },
      timestamp: new Date(),
      sessionId: this.sessionId,
      userId: this.userId
    };

    this.socket.emit('optimistic_update', message);
    return updateId;
  }

  /**
   * Rollback optimistic update
   */
  rollbackOptimisticUpdate(updateId: string): void {
    const action = this.optimisticUpdates.get(updateId);
    if (!action || !this.synchronizer) return;

    // Perform rollback by undoing the action
    this.synchronizer.undo();
    this.optimisticUpdates.delete(updateId);

    this.emit('optimistic_rollback', { updateId, action });
  }

  /**
   * Send presence update
   */
  sendPresenceUpdate(updates?: Partial<UserPresence>): void {
    if (!this.socket || !this.userId) return;

    const presence: Partial<UserPresence> = {
      userId: this.userId,
      lastSeen: new Date(),
      ...updates
    };

    const message: WSMessage = {
      type: 'presence_update',
      payload: presence,
      timestamp: new Date(),
      sessionId: this.sessionId,
      userId: this.userId
    };

    this.socket.emit('presence_update', message);
  }

  /**
   * Send cursor position update
   */
  sendCursorUpdate(x: number, y: number, component?: string): void {
    if (!this.config.enablePresence || !this.socket || !this.userId) return;

    this.sendPresenceUpdate({
      cursor: { x, y, component }
    });
  }

  /**
   * Get connection status
   */
  getConnectionStatus(): ConnectionStatus {
    return this.connectionStatus;
  }

  /**
   * Check if connected
   */
  isConnected(): boolean {
    return this.connectionStatus === 'connected' && this.socket?.connected === true;
  }

  /**
   * Get presence users
   */
  getPresenceUsers(): UserPresence[] {
    return Array.from(this.presenceUsers.values());
  }

  /**
   * Subscribe to WebSocket events
   */
  subscribe(listener: WSEventListener): () => void {
    this.listeners.add(listener);

    return () => {
      this.listeners.delete(listener);
    };
  }

  /**
   * Request full state sync
   */
  requestStateSync(): void {
    if (!this.socket) return;

    const message: WSMessage = {
      type: 'state_sync',
      payload: { request: true },
      timestamp: new Date(),
      sessionId: this.sessionId,
      userId: this.userId
    };

    this.socket.emit('request_sync', message);
  }

  /**
   * Get WebSocket statistics
   */
  getStats(): WSStats {
    return {
      connectionStatus: this.connectionStatus,
      reconnectAttempts: this.reconnectAttempts,
      presenceUserCount: this.presenceUsers.size,
      optimisticUpdateCount: this.optimisticUpdates.size,
      sessionId: this.sessionId,
      userId: this.userId,
      connected: this.isConnected()
    };
  }

  // Private methods

  private setupMessageHandlers(): void {
    if (!this.socket) return;

    // State synchronization
    this.socket.on('state_update', (message: WSMessage) => {
      this.handleStateUpdate(message);
    });

    this.socket.on('state_sync', (message: WSMessage) => {
      this.handleStateSync(message);
    });

    this.socket.on('state_conflict', (message: WSMessage) => {
      this.handleStateConflict(message);
    });

    // Presence updates
    this.socket.on('presence_update', (message: WSMessage) => {
      this.handlePresenceUpdate(message);
    });

    this.socket.on('user_join', (message: WSMessage) => {
      this.handleUserJoin(message);
    });

    this.socket.on('user_leave', (message: WSMessage) => {
      this.handleUserLeave(message);
    });

    // Optimistic updates
    this.socket.on('optimistic_confirm', (message: WSMessage) => {
      this.handleOptimisticConfirm(message);
    });

    this.socket.on('optimistic_reject', (message: WSMessage) => {
      this.handleOptimisticReject(message);
    });

    // Error handling
    this.socket.on('error', (message: WSMessage) => {
      this.emit('error', message.payload);
    });
  }

  private handleStateUpdate(message: WSMessage): void {
    if (message.sessionId === this.sessionId) return; // Ignore own updates

    if (!this.synchronizer) {
      console.warn('Received state update but no synchronizer set');
      return;
    }

    try {
      // Apply remote state update
      this.synchronizer.dispatch(message.payload.action);

      this.emit('state_updated', {
        action: message.payload.action,
        source: 'remote',
        userId: message.userId
      });
    } catch (error) {
      console.error('Failed to apply remote state update:', error);
      this.requestStateSync(); // Request full sync on error
    }
  }

  private handleStateSync(message: WSMessage): void {
    if (!this.synchronizer) return;

    try {
      const remoteState = StateSerializer.deserialize(message.payload.state);
      this.synchronizer.reset(remoteState);

      this.emit('state_synced', {
        source: 'remote',
        userId: message.userId
      });
    } catch (error) {
      console.error('Failed to sync remote state:', error);
    }
  }

  private handleStateConflict(message: WSMessage): void {
    this.emit('state_conflict', {
      conflict: message.payload,
      userId: message.userId
    });
  }

  private handlePresenceUpdate(message: WSMessage): void {
    if (message.userId && message.userId !== this.userId) {
      const presence = message.payload as UserPresence;
      this.presenceUsers.set(message.userId, presence);

      this.emit('presence_updated', {
        userId: message.userId,
        presence
      });
    }
  }

  private handleUserJoin(message: WSMessage): void {
    if (message.userId && message.userId !== this.userId) {
      const user = message.payload as UserPresence;
      this.presenceUsers.set(message.userId, user);

      this.emit('user_joined', {
        userId: message.userId,
        user
      });
    }
  }

  private handleUserLeave(message: WSMessage): void {
    if (message.userId && message.userId !== this.userId) {
      this.presenceUsers.delete(message.userId);

      this.emit('user_left', {
        userId: message.userId
      });
    }
  }

  private handleOptimisticConfirm(message: WSMessage): void {
    const { updateId } = message.payload;

    if (this.optimisticUpdates.has(updateId)) {
      this.optimisticUpdates.delete(updateId);

      this.emit('optimistic_confirmed', {
        updateId
      });
    }
  }

  private handleOptimisticReject(message: WSMessage): void {
    const { updateId, reason } = message.payload;

    if (this.optimisticUpdates.has(updateId)) {
      this.rollbackOptimisticUpdate(updateId);

      this.emit('optimistic_rejected', {
        updateId,
        reason
      });
    }
  }

  private setConnectionStatus(status: ConnectionStatus): void {
    if (this.connectionStatus !== status) {
      const oldStatus = this.connectionStatus;
      this.connectionStatus = status;

      this.emit('connection_status_changed', {
        oldStatus,
        newStatus: status
      });
    }
  }

  private scheduleReconnect(): void {
    if (this.reconnectAttempts >= this.config.reconnectAttempts) {
      this.setConnectionStatus('error');
      return;
    }

    this.setConnectionStatus('reconnecting');
    this.reconnectAttempts++;

    const delay = this.config.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1);

    this.reconnectTimer = setTimeout(() => {
      this.connect().catch(() => {
        // Will be handled by connect_error event
      });
    }, delay);
  }

  private clearReconnectTimer(): void {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
  }

  private emit(event: string, data: any): void {
    this.listeners.forEach(listener => {
      try {
        listener(event, data);
      } catch (error) {
        console.error('WebSocket event listener error:', error);
      }
    });
  }

  private generateSessionId(): string {
    return `ws_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private generateUpdateId(): string {
    return `update_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Cleanup resources
   */
  destroy(): void {
    this.disconnect();
    this.listeners.clear();
  }
}

// Types
export type WSEventListener = (event: string, data: any) => void;

export interface WSStats {
  connectionStatus: ConnectionStatus;
  reconnectAttempts: number;
  presenceUserCount: number;
  optimisticUpdateCount: number;
  sessionId: string;
  userId?: string;
  connected: boolean;
}

// Factory function
export function createWebSocketClient(config: WSClientConfig): WebSocketClient {
  return new WebSocketClient(config);
}