'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { WebSocketClient, WSClientConfig, ConnectionStatus, UserPresence, WSStats } from './client';
import { useBiteBaseState } from '../state/context';
import { StateAction } from '../state/types';

// Hook for WebSocket connection management
export function useWebSocket(config: WSClientConfig) {
  const [client, setClient] = useState<WebSocketClient | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>('disconnected');
  const [error, setError] = useState<string | null>(null);
  const { synchronizer } = useBiteBaseState();
  const configRef = useRef(config);

  // Update config ref when config changes
  useEffect(() => {
    configRef.current = config;
  }, [config]);

  // Initialize WebSocket client
  useEffect(() => {
    const wsClient = new WebSocketClient(configRef.current);

    // Set up event listeners
    const unsubscribe = wsClient.subscribe((event: string, data: any) => {
      switch (event) {
        case 'connection_status_changed':
          setConnectionStatus(data.newStatus);
          break;
        case 'error':
          setError(data.error || 'WebSocket error');
          break;
        case 'connected':
          setError(null);
          break;
      }
    });

    // Connect synchronizer
    if (synchronizer) {
      wsClient.setSynchronizer(synchronizer);
    }

    setClient(wsClient);

    return () => {
      unsubscribe();
      wsClient.destroy();
    };
  }, [synchronizer]);

  // Connect/disconnect methods
  const connect = useCallback(async () => {
    if (client) {
      try {
        await client.connect();
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Connection failed');
      }
    }
  }, [client]);

  const disconnect = useCallback(() => {
    if (client) {
      client.disconnect();
    }
  }, [client]);

  // User management
  const setUser = useCallback((userId: string, name: string, avatar?: string) => {
    if (client) {
      client.setUser(userId, name, avatar);
    }
  }, [client]);

  return {
    client,
    connectionStatus,
    error,
    isConnected: connectionStatus === 'connected',
    connect,
    disconnect,
    setUser
  };
}

// Hook for real-time state synchronization
export function useRealtimeSync() {
  const { client } = useWebSocket({ url: '/ws' });
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'conflict'>('idle');
  const [lastSync, setLastSync] = useState<Date | null>(null);

  useEffect(() => {
    if (!client) return;

    const unsubscribe = client.subscribe((event: string, data: any) => {
      switch (event) {
        case 'state_updated':
          setLastSync(new Date());
          setSyncStatus('idle');
          break;
        case 'state_synced':
          setLastSync(new Date());
          setSyncStatus('idle');
          break;
        case 'state_conflict':
          setSyncStatus('conflict');
          break;
      }
    });

    return unsubscribe;
  }, [client]);

  const requestSync = useCallback(() => {
    if (client) {
      setSyncStatus('syncing');
      client.requestStateSync();
    }
  }, [client]);

  return {
    syncStatus,
    lastSync,
    requestSync
  };
}

// Hook for optimistic updates
export function useOptimisticUpdates() {
  const { client } = useWebSocket({ url: '/ws', enableOptimisticUpdates: true });
  const [pendingUpdates, setPendingUpdates] = useState<Map<string, StateAction>>(new Map());
  const [confirmedUpdates, setConfirmedUpdates] = useState<Set<string>>(new Set());
  const [rejectedUpdates, setRejectedUpdates] = useState<Map<string, string>>(new Map());

  useEffect(() => {
    if (!client) return;

    const unsubscribe = client.subscribe((event: string, data: any) => {
      switch (event) {
        case 'optimistic_confirmed':
          setPendingUpdates(prev => {
            const next = new Map(prev);
            next.delete(data.updateId);
            return next;
          });
          setConfirmedUpdates(prev => new Set(prev).add(data.updateId));
          break;

        case 'optimistic_rejected':
          setPendingUpdates(prev => {
            const next = new Map(prev);
            next.delete(data.updateId);
            return next;
          });
          setRejectedUpdates(prev => new Map(prev).set(data.updateId, data.reason));
          break;

        case 'optimistic_rollback':
          setPendingUpdates(prev => {
            const next = new Map(prev);
            next.delete(data.updateId);
            return next;
          });
          break;
      }
    });

    return unsubscribe;
  }, [client]);

  const sendOptimisticUpdate = useCallback((action: StateAction) => {
    if (!client) {
      throw new Error('WebSocket client not available');
    }

    const updateId = client.sendOptimisticUpdate(action);
    setPendingUpdates(prev => new Map(prev).set(updateId, action));

    return updateId;
  }, [client]);

  const rollbackUpdate = useCallback((updateId: string) => {
    if (client) {
      client.rollbackOptimisticUpdate(updateId);
    }
  }, [client]);

  return {
    sendOptimisticUpdate,
    rollbackUpdate,
    pendingUpdates: Array.from(pendingUpdates.entries()),
    confirmedUpdates: Array.from(confirmedUpdates),
    rejectedUpdates: Array.from(rejectedUpdates.entries()),
    hasPendingUpdates: pendingUpdates.size > 0
  };
}

// Hook for user presence
export function usePresence() {
  const { client } = useWebSocket({ url: '/ws', enablePresence: true });
  const [users, setUsers] = useState<UserPresence[]>([]);
  const [currentUser, setCurrentUser] = useState<UserPresence | null>(null);

  useEffect(() => {
    if (!client) return;

    const unsubscribe = client.subscribe((event: string, data: any) => {
      switch (event) {
        case 'presence_updated':
          setUsers(prev => {
            const next = [...prev];
            const index = next.findIndex(u => u.userId === data.userId);
            if (index >= 0) {
              next[index] = data.presence;
            } else {
              next.push(data.presence);
            }
            return next;
          });
          break;

        case 'user_joined':
          setUsers(prev => {
            if (!prev.find(u => u.userId === data.userId)) {
              return [...prev, data.user];
            }
            return prev;
          });
          break;

        case 'user_left':
          setUsers(prev => prev.filter(u => u.userId !== data.userId));
          break;
      }
    });

    return unsubscribe;
  }, [client]);

  const updatePresence = useCallback((updates: Partial<UserPresence>) => {
    if (client) {
      client.sendPresenceUpdate(updates);

      if (currentUser) {
        setCurrentUser({ ...currentUser, ...updates });
      }
    }
  }, [client, currentUser]);

  const updateCursor = useCallback((x: number, y: number, component?: string) => {
    if (client) {
      client.sendCursorUpdate(x, y, component);
    }
  }, [client]);

  const setUser = useCallback((userId: string, name: string, avatar?: string) => {
    if (client) {
      client.setUser(userId, name, avatar);
      setCurrentUser({
        userId,
        name,
        avatar,
        lastSeen: new Date()
      });
    }
  }, [client]);

  return {
    users,
    currentUser,
    updatePresence,
    updateCursor,
    setUser,
    userCount: users.length
  };
}

// Hook for connection status with indicators
export function useConnectionStatus() {
  const { client, connectionStatus, error } = useWebSocket({ url: '/ws' });
  const [stats, setStats] = useState<WSStats | null>(null);
  const [reconnectAttempts, setReconnectAttempts] = useState(0);

  useEffect(() => {
    if (!client) return;

    const updateStats = () => {
      setStats(client.getStats());
    };

    const unsubscribe = client.subscribe((event: string, data: any) => {
      updateStats();

      if (event === 'connection_status_changed') {
        if (data.newStatus === 'reconnecting') {
          setReconnectAttempts(prev => prev + 1);
        } else if (data.newStatus === 'connected') {
          setReconnectAttempts(0);
        }
      }
    });

    // Initial stats
    updateStats();

    // Update stats periodically
    const interval = setInterval(updateStats, 1000);

    return () => {
      unsubscribe();
      clearInterval(interval);
    };
  }, [client]);

  const getStatusColor = useCallback(() => {
    switch (connectionStatus) {
      case 'connected': return 'green';
      case 'connecting': return 'yellow';
      case 'reconnecting': return 'orange';
      case 'disconnected': return 'gray';
      case 'error': return 'red';
      default: return 'gray';
    }
  }, [connectionStatus]);

  const getStatusText = useCallback(() => {
    switch (connectionStatus) {
      case 'connected': return 'Connected';
      case 'connecting': return 'Connecting...';
      case 'reconnecting': return `Reconnecting... (${reconnectAttempts})`;
      case 'disconnected': return 'Disconnected';
      case 'error': return 'Connection Error';
      default: return 'Unknown';
    }
  }, [connectionStatus, reconnectAttempts]);

  return {
    connectionStatus,
    error,
    stats,
    reconnectAttempts,
    getStatusColor,
    getStatusText,
    isConnected: connectionStatus === 'connected',
    isReconnecting: connectionStatus === 'reconnecting'
  };
}

// Hook for WebSocket events
export function useWebSocketEvents() {
  const { client } = useWebSocket({ url: '/ws' });
  const [events, setEvents] = useState<Array<{ event: string; data: any; timestamp: Date }>>([]);
  const maxEvents = 100;

  useEffect(() => {
    if (!client) return;

    const unsubscribe = client.subscribe((event: string, data: any) => {
      setEvents(prev => {
        const newEvent = { event, data, timestamp: new Date() };
        const next = [newEvent, ...prev].slice(0, maxEvents);
        return next;
      });
    });

    return unsubscribe;
  }, [client]);

  const clearEvents = useCallback(() => {
    setEvents([]);
  }, []);

  return {
    events,
    clearEvents,
    eventCount: events.length
  };
}

// Combined hook for full WebSocket functionality
export function useRealtimeCollaboration(config?: Partial<WSClientConfig>) {
  const defaultConfig: WSClientConfig = {
    url: process.env.NEXT_PUBLIC_WS_URL || '/ws',
    enablePresence: true,
    enableOptimisticUpdates: true,
    ...config
  };

  const websocket = useWebSocket(defaultConfig);
  const sync = useRealtimeSync();
  const optimistic = useOptimisticUpdates();
  const presence = usePresence();
  const connection = useConnectionStatus();

  return {
    // WebSocket connection
    ...websocket,

    // State synchronization
    ...sync,

    // Optimistic updates
    ...optimistic,

    // User presence
    ...presence,

    // Connection status
    ...connection
  };
}