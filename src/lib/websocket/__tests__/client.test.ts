import { WebSocketClient, WSMessage, ConnectionStatus } from '../client';
import { StateSynchronizer } from '../../state/synchronization';
import { createTestState } from '../../state/initial';
import { StateAction } from '../../state/types';

// Mock Socket.IO
const mockSocket = {
  connected: false,
  connect: jest.fn(),
  disconnect: jest.fn(),
  emit: jest.fn(),
  on: jest.fn(),
  removeAllListeners: jest.fn()
};

jest.mock('socket.io-client', () => ({
  io: jest.fn(() => mockSocket)
}));

describe('WebSocketClient', () => {
  let client: WebSocketClient;
  let synchronizer: StateSynchronizer;
  let mockListener: jest.Mock;

  beforeEach(() => {
    jest.clearAllMocks();
    mockSocket.connected = false;
    mockListener = jest.fn();

    const initialState = createTestState();
    synchronizer = new StateSynchronizer(initialState);

    client = new WebSocketClient({
      url: 'ws://localhost:4001',
      autoConnect: false,
      enablePresence: true,
      enableOptimisticUpdates: true
    });
  });

  afterEach(() => {
    client.destroy();
  });

  describe('Connection Management', () => {
    it('should initialize with disconnected status', () => {
      expect(client.getConnectionStatus()).toBe('disconnected');
      expect(client.isConnected()).toBe(false);
    });

    it('should connect to WebSocket server', async () => {
      const connectPromise = client.connect();

      // Simulate successful connection
      const connectHandler = mockSocket.on.mock.calls.find(call => call[0] === 'connect')[1];
      connectHandler();

      await connectPromise;

      expect(client.getConnectionStatus()).toBe('connected');
      expect(client.isConnected()).toBe(true);
    });

    it('should handle connection errors', async () => {
      const connectPromise = client.connect();

      // Simulate connection error
      const errorHandler = mockSocket.on.mock.calls.find(call => call[0] === 'connect_error')[1];
      errorHandler(new Error('Connection failed'));

      try {
        await connectPromise;
      } catch (error) {
        expect(error.message).toBe('Connection failed');
      }

      expect(client.getConnectionStatus()).toBe('error');
    });

    it('should disconnect from WebSocket server', () => {
      client.disconnect();

      expect(mockSocket.disconnect).toHaveBeenCalled();
      expect(client.getConnectionStatus()).toBe('disconnected');
    });

    it('should handle reconnection attempts', () => {
      // Simulate disconnect with auto-reconnect
      const disconnectHandler = mockSocket.on.mock.calls.find(call => call[0] === 'disconnect')[1];
      disconnectHandler('transport close');

      expect(client.getConnectionStatus()).toBe('disconnected');
      // Reconnection timer should be scheduled
    });
  });

  describe('State Synchronization', () => {
    beforeEach(() => {
      client.setSynchronizer(synchronizer);

      // Mock connected state
      mockSocket.connected = true;
      client.connect();
      const connectHandler = mockSocket.on.mock.calls.find(call => call[0] === 'connect')[1];
      connectHandler();
    });

    it('should set synchronizer and subscribe to state changes', () => {
      expect(synchronizer).toBeDefined();

      // Dispatch a state change
      const action: StateAction = {
        type: 'CHAT_ADD_MESSAGE',
        payload: {
          id: 'test-msg',
          content: 'Test message',
          role: 'user',
          timestamp: new Date(),
          user: { id: 'test-user', name: 'Test User' }
        }
      };

      synchronizer.dispatch(action);

      // Should have broadcasted the state update
      expect(mockSocket.emit).toHaveBeenCalledWith('state_update', expect.objectContaining({
        type: 'state_update',
        payload: expect.objectContaining({
          action
        })
      }));
    });

    it('should handle incoming state updates', () => {
      const stateUpdateHandler = mockSocket.on.mock.calls.find(call => call[0] === 'state_update')[1];

      const incomingMessage: WSMessage = {
        type: 'state_update',
        payload: {
          action: {
            type: 'CHAT_ADD_MESSAGE',
            payload: {
              id: 'remote-msg',
              content: 'Remote message',
              role: 'assistant',
              timestamp: new Date(),
              user: { id: 'remote-user', name: 'Remote User' }
            }
          }
        },
        timestamp: new Date(),
        sessionId: 'remote-session',
        userId: 'remote-user'
      };

      stateUpdateHandler(incomingMessage);

      // Should have applied the remote state update
      const currentState = synchronizer.getState();
      expect(currentState.chat.messages).toHaveLength(2); // Initial test message + remote message
    });

    it('should ignore own state updates', () => {
      const stateUpdateHandler = mockSocket.on.mock.calls.find(call => call[0] === 'state_update')[1];

      const ownMessage: WSMessage = {
        type: 'state_update',
        payload: {
          action: {
            type: 'CHAT_ADD_MESSAGE',
            payload: {
              id: 'own-msg',
              content: 'Own message',
              role: 'user',
              timestamp: new Date(),
              user: { id: 'test-user', name: 'Test User' }
            }
          }
        },
        timestamp: new Date(),
        sessionId: client.getStats().sessionId, // Same session ID
        userId: 'test-user'
      };

      const initialMessageCount = synchronizer.getState().chat.messages.length;
      stateUpdateHandler(ownMessage);

      // Should not have applied own state update
      expect(synchronizer.getState().chat.messages).toHaveLength(initialMessageCount);
    });

    it('should request state sync on error', () => {
      const stateUpdateHandler = mockSocket.on.mock.calls.find(call => call[0] === 'state_update')[1];

      // Mock synchronizer to throw error
      jest.spyOn(synchronizer, 'dispatch').mockImplementation(() => {
        throw new Error('Sync error');
      });

      const incomingMessage: WSMessage = {
        type: 'state_update',
        payload: { action: { type: 'INVALID_ACTION' } },
        timestamp: new Date(),
        sessionId: 'remote-session',
        userId: 'remote-user'
      };

      stateUpdateHandler(incomingMessage);

      // Should have requested full state sync
      expect(mockSocket.emit).toHaveBeenCalledWith('request_sync', expect.objectContaining({
        type: 'state_sync',
        payload: { request: true }
      }));
    });
  });

  describe('Optimistic Updates', () => {
    beforeEach(() => {
      mockSocket.connected = true;
    });

    it('should send optimistic updates', () => {
      const action: StateAction = {
        type: 'CHAT_ADD_MESSAGE',
        payload: {
          id: 'optimistic-msg',
          content: 'Optimistic message',
          role: 'user',
          timestamp: new Date(),
          user: { id: 'test-user', name: 'Test User' }
        }
      };

      const updateId = client.sendOptimisticUpdate(action);

      expect(updateId).toBeDefined();
      expect(mockSocket.emit).toHaveBeenCalledWith('optimistic_update', expect.objectContaining({
        type: 'state_update',
        payload: expect.objectContaining({
          action,
          optimistic: true,
          updateId
        })
      }));
    });

    it('should handle optimistic update confirmations', () => {
      const updateId = 'test-update-id';
      client.subscribe(mockListener);

      const optimisticConfirmHandler = mockSocket.on.mock.calls.find(call => call[0] === 'optimistic_confirm')[1];

      optimisticConfirmHandler({
        payload: { updateId }
      });

      expect(mockListener).toHaveBeenCalledWith('optimistic_confirmed', { updateId });
    });

    it('should handle optimistic update rejections with rollback', () => {
      client.setSynchronizer(synchronizer);

      const action: StateAction = {
        type: 'CHAT_ADD_MESSAGE',
        payload: {
          id: 'rejected-msg',
          content: 'Rejected message',
          role: 'user',
          timestamp: new Date(),
          user: { id: 'test-user', name: 'Test User' }
        }
      };

      const updateId = client.sendOptimisticUpdate(action);
      client.subscribe(mockListener);

      const optimisticRejectHandler = mockSocket.on.mock.calls.find(call => call[0] === 'optimistic_reject')[1];

      optimisticRejectHandler({
        payload: { updateId, reason: 'Validation failed' }
      });

      expect(mockListener).toHaveBeenCalledWith('optimistic_rejected', {
        updateId,
        reason: 'Validation failed'
      });
    });

    it('should rollback optimistic updates manually', () => {
      client.setSynchronizer(synchronizer);
      client.subscribe(mockListener);

      const action: StateAction = {
        type: 'CHAT_ADD_MESSAGE',
        payload: {
          id: 'rollback-msg',
          content: 'Rollback message',
          role: 'user',
          timestamp: new Date(),
          user: { id: 'test-user', name: 'Test User' }
        }
      };

      const updateId = client.sendOptimisticUpdate(action);
      client.rollbackOptimisticUpdate(updateId);

      expect(mockListener).toHaveBeenCalledWith('optimistic_rollback', {
        updateId,
        action
      });
    });
  });

  describe('User Presence', () => {
    beforeEach(() => {
      mockSocket.connected = true;
      client.setUser('test-user', 'Test User', 'avatar.png');
    });

    it('should set user information', () => {
      expect(mockSocket.emit).toHaveBeenCalledWith('presence_update', expect.objectContaining({
        type: 'presence_update',
        payload: expect.objectContaining({
          userId: 'test-user',
          name: 'Test User',
          avatar: 'avatar.png'
        })
      }));
    });

    it('should send presence updates', () => {
      client.sendPresenceUpdate({ name: 'Updated Name' });

      expect(mockSocket.emit).toHaveBeenCalledWith('presence_update', expect.objectContaining({
        type: 'presence_update',
        payload: expect.objectContaining({
          userId: 'test-user',
          name: 'Updated Name'
        })
      }));
    });

    it('should send cursor updates', () => {
      client.sendCursorUpdate(100, 200, 'chat-input');

      expect(mockSocket.emit).toHaveBeenCalledWith('presence_update', expect.objectContaining({
        type: 'presence_update',
        payload: expect.objectContaining({
          cursor: { x: 100, y: 200, component: 'chat-input' }
        })
      }));
    });

    it('should handle incoming presence updates', () => {
      client.subscribe(mockListener);

      const presenceUpdateHandler = mockSocket.on.mock.calls.find(call => call[0] === 'presence_update')[1];

      presenceUpdateHandler({
        userId: 'remote-user',
        payload: {
          userId: 'remote-user',
          name: 'Remote User',
          cursor: { x: 150, y: 250 }
        }
      });

      expect(mockListener).toHaveBeenCalledWith('presence_updated', {
        userId: 'remote-user',
        presence: expect.objectContaining({
          userId: 'remote-user',
          name: 'Remote User',
          cursor: { x: 150, y: 250 }
        })
      });
    });

    it('should handle user join events', () => {
      client.subscribe(mockListener);

      const userJoinHandler = mockSocket.on.mock.calls.find(call => call[0] === 'user_join')[1];

      userJoinHandler({
        userId: 'new-user',
        payload: {
          userId: 'new-user',
          name: 'New User',
          lastSeen: new Date()
        }
      });

      expect(mockListener).toHaveBeenCalledWith('user_joined', {
        userId: 'new-user',
        user: expect.objectContaining({
          userId: 'new-user',
          name: 'New User'
        })
      });
    });

    it('should handle user leave events', () => {
      client.subscribe(mockListener);

      const userLeaveHandler = mockSocket.on.mock.calls.find(call => call[0] === 'user_leave')[1];

      userLeaveHandler({
        userId: 'leaving-user'
      });

      expect(mockListener).toHaveBeenCalledWith('user_left', {
        userId: 'leaving-user'
      });
    });
  });

  describe('Event Subscription', () => {
    it('should subscribe to events', () => {
      const unsubscribe = client.subscribe(mockListener);

      expect(typeof unsubscribe).toBe('function');

      // Trigger an event
      client.setUser('test-user', 'Test User');

      // Unsubscribe
      unsubscribe();
    });

    it('should handle listener errors gracefully', () => {
      const errorListener = jest.fn(() => {
        throw new Error('Listener error');
      });

      client.subscribe(errorListener);

      // Should not throw when emitting events
      expect(() => {
        client.setUser('test-user', 'Test User');
      }).not.toThrow();
    });
  });

  describe('Statistics and Status', () => {
    it('should provide WebSocket statistics', () => {
      const stats = client.getStats();

      expect(stats).toMatchObject({
        connectionStatus: expect.any(String),
        reconnectAttempts: expect.any(Number),
        presenceUserCount: expect.any(Number),
        optimisticUpdateCount: expect.any(Number),
        sessionId: expect.any(String),
        connected: expect.any(Boolean)
      });
    });

    it('should track connection status changes', () => {
      client.subscribe(mockListener);

      // Simulate status change
      const connectHandler = mockSocket.on.mock.calls.find(call => call[0] === 'connect')[1];
      connectHandler();

      expect(mockListener).toHaveBeenCalledWith('connection_status_changed', {
        oldStatus: 'disconnected',
        newStatus: 'connected'
      });
    });
  });

  describe('Cleanup', () => {
    it('should clean up resources on destroy', () => {
      client.subscribe(mockListener);
      client.destroy();

      expect(mockSocket.disconnect).toHaveBeenCalled();
      expect(client.getConnectionStatus()).toBe('disconnected');
    });
  });
});