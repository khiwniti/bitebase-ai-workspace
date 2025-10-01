import { StateSynchronizer } from '../synchronization';
import { createInitialState, createTestState } from '../initial';
import { BiteBaseState, StateAction, StateSyncEvent } from '../types';

// Mock localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {};
  
  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => {
      store[key] = value;
    },
    removeItem: (key: string) => {
      delete store[key];
    },
    clear: () => {
      store = {};
    }
  };
})();

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock
});

describe('StateSynchronizer', () => {
  let synchronizer: StateSynchronizer;
  let initialState: BiteBaseState;

  beforeEach(() => {
    initialState = createTestState();
    synchronizer = new StateSynchronizer(initialState);
    localStorageMock.clear();
  });

  afterEach(() => {
    synchronizer.destroy();
  });

  describe('initialization', () => {
    it('should initialize with provided state', () => {
      const state = synchronizer.getState();
      
      expect(state).toEqual(initialState);
      expect(state).not.toBe(initialState); // Should be a clone
    });

    it('should generate a session ID', () => {
      const stats = synchronizer.getStats();
      
      expect(stats.sessionId).toBeDefined();
      expect(typeof stats.sessionId).toBe('string');
      expect(stats.sessionId).toMatch(/^session_/);
    });
  });

  describe('state management', () => {
    it('should get current state as immutable copy', () => {
      const state1 = synchronizer.getState();
      const state2 = synchronizer.getState();
      
      expect(state1).toEqual(state2);
      expect(state1).not.toBe(state2);
    });

    it('should dispatch actions and update state', () => {
      const action: StateAction = {
        type: 'CHAT_SET_LOADING',
        payload: true
      };
      
      synchronizer.dispatch(action);
      const state = synchronizer.getState();
      
      expect(state.chat.isLoading).toBe(true);
    });

    it('should update lastUpdated timestamp on dispatch', () => {
      const beforeTime = new Date();
      
      synchronizer.dispatch({
        type: 'CHAT_SET_LOADING',
        payload: true
      });
      
      const state = synchronizer.getState();
      expect(state.lastUpdated.getTime()).toBeGreaterThanOrEqual(beforeTime.getTime());
    });

    it('should reject invalid state changes', () => {
      const action: StateAction = {
        type: 'APP_SET_MODE',
        payload: 'invalid-mode' as any
      };
      
      expect(() => {
        synchronizer.dispatch(action);
      }).toThrow();
    });
  });

  describe('chat actions', () => {
    it('should add chat messages', () => {
      const message = {
        id: 'new-message',
        content: 'Hello world',
        role: 'user' as const,
        timestamp: new Date()
      };
      
      synchronizer.dispatch({
        type: 'CHAT_ADD_MESSAGE',
        payload: message
      });
      
      const state = synchronizer.getState();
      expect(state.chat.messages).toContainEqual(message);
    });

    it('should update chat messages', () => {
      const messageId = initialState.chat.messages[0].id;
      
      synchronizer.dispatch({
        type: 'CHAT_UPDATE_MESSAGE',
        payload: {
          id: messageId,
          updates: { content: 'Updated content' }
        }
      });
      
      const state = synchronizer.getState();
      const updatedMessage = state.chat.messages.find(m => m.id === messageId);
      
      expect(updatedMessage?.content).toBe('Updated content');
    });

    it('should remove chat messages', () => {
      const messageId = initialState.chat.messages[0].id;
      
      synchronizer.dispatch({
        type: 'CHAT_REMOVE_MESSAGE',
        payload: messageId
      });
      
      const state = synchronizer.getState();
      expect(state.chat.messages.find(m => m.id === messageId)).toBeUndefined();
    });

    it('should clear all chat messages', () => {
      synchronizer.dispatch({ type: 'CHAT_CLEAR_MESSAGES' });
      
      const state = synchronizer.getState();
      expect(state.chat.messages).toHaveLength(0);
    });
  });

  describe('app actions', () => {
    it('should toggle chat sidebar', () => {
      const initialOpen = synchronizer.getState().app.ui.chatSidebarOpen;
      
      synchronizer.dispatch({ type: 'APP_TOGGLE_CHAT_SIDEBAR' });
      
      const state = synchronizer.getState();
      expect(state.app.ui.chatSidebarOpen).toBe(!initialOpen);
    });

    it('should set app mode', () => {
      synchronizer.dispatch({
        type: 'APP_SET_MODE',
        payload: 'notebook'
      });
      
      const state = synchronizer.getState();
      expect(state.app.ui.mode).toBe('notebook');
    });

    it('should add notifications', () => {
      const notification = {
        id: 'test-notification',
        type: 'info' as const,
        title: 'Test',
        message: 'Test message',
        timestamp: new Date(),
        read: false
      };
      
      synchronizer.dispatch({
        type: 'APP_ADD_NOTIFICATION',
        payload: notification
      });
      
      const state = synchronizer.getState();
      expect(state.app.ui.notifications).toContainEqual(notification);
    });
  });

  describe('event subscription', () => {
    it('should notify listeners on state changes', (done) => {
      const listener = (event: StateSyncEvent) => {
        expect(event.type).toBe('state_update');
        expect(event.payload.action.type).toBe('CHAT_SET_LOADING');
        done();
      };
      
      synchronizer.subscribe(listener);
      
      synchronizer.dispatch({
        type: 'CHAT_SET_LOADING',
        payload: true
      });
    });

    it('should allow unsubscribing', () => {
      let callCount = 0;
      
      const listener = () => {
        callCount++;
      };
      
      const unsubscribe = synchronizer.subscribe(listener);
      
      synchronizer.dispatch({ type: 'CHAT_SET_LOADING', payload: true });
      expect(callCount).toBe(1);
      
      unsubscribe();
      
      synchronizer.dispatch({ type: 'CHAT_SET_LOADING', payload: false });
      expect(callCount).toBe(1); // Should not increment
    });
  });

  describe('history management', () => {
    it('should track state history', () => {
      synchronizer.dispatch({ type: 'CHAT_SET_LOADING', payload: true });
      synchronizer.dispatch({ type: 'APP_SET_MODE', payload: 'notebook' });
      
      const history = synchronizer.getHistory();
      
      expect(history).toHaveLength(2);
      expect(history[0].action.type).toBe('CHAT_SET_LOADING');
      expect(history[1].action.type).toBe('APP_SET_MODE');
    });

    it('should support undo operations', () => {
      const originalMode = synchronizer.getState().app.ui.mode;
      
      synchronizer.dispatch({ type: 'APP_SET_MODE', payload: 'notebook' });
      expect(synchronizer.getState().app.ui.mode).toBe('notebook');
      
      const undoResult = synchronizer.undo();
      expect(undoResult).toBe(true);
      expect(synchronizer.getState().app.ui.mode).toBe(originalMode);
    });

    it('should return false when no history to undo', () => {
      const undoResult = synchronizer.undo();
      expect(undoResult).toBe(false);
    });

    it('should reset state and clear history', () => {
      synchronizer.dispatch({ type: 'CHAT_SET_LOADING', payload: true });
      synchronizer.dispatch({ type: 'APP_SET_MODE', payload: 'notebook' });
      
      expect(synchronizer.getHistory()).toHaveLength(2);
      
      synchronizer.reset();
      
      expect(synchronizer.getHistory()).toHaveLength(0);
    });
  });

  describe('persistence', () => {
    it('should save state to localStorage', () => {
      synchronizer.save('test-key');
      
      const saved = localStorageMock.getItem('test-key');
      expect(saved).toBeDefined();
      expect(typeof saved).toBe('string');
    });

    it('should load state from localStorage', () => {
      // Modify state
      synchronizer.dispatch({ type: 'CHAT_SET_LOADING', payload: true });
      synchronizer.save('test-key');
      
      // Create new synchronizer with different state
      const newInitialState = createInitialState();
      const newSynchronizer = new StateSynchronizer(newInitialState);
      
      // Load saved state
      const loaded = newSynchronizer.load('test-key');
      expect(loaded).toBe(true);
      
      const loadedState = newSynchronizer.getState();
      expect(loadedState.chat.isLoading).toBe(true);
      
      newSynchronizer.destroy();
    });

    it('should return false when loading non-existent key', () => {
      const loaded = synchronizer.load('non-existent-key');
      expect(loaded).toBe(false);
    });

    it('should export state as JSON', () => {
      const exported = synchronizer.export();
      
      expect(typeof exported).toBe('string');
      
      const parsed = JSON.parse(exported);
      expect(parsed).toHaveProperty('data');
      expect(parsed).toHaveProperty('version');
      expect(parsed).toHaveProperty('exportedAt');
    });

    it('should import state from JSON', () => {
      // Export current state
      const exported = synchronizer.export();
      
      // Modify state
      synchronizer.dispatch({ type: 'CHAT_SET_LOADING', payload: true });
      
      // Import original state
      synchronizer.import(exported);
      
      const state = synchronizer.getState();
      expect(state.chat.isLoading).toBe(false);
    });
  });

  describe('statistics', () => {
    it('should provide state statistics', () => {
      const stats = synchronizer.getStats();
      
      expect(stats).toHaveProperty('stateSize');
      expect(stats).toHaveProperty('historySize');
      expect(stats).toHaveProperty('maxHistorySize');
      expect(stats).toHaveProperty('listenerCount');
      expect(stats).toHaveProperty('sessionId');
      expect(stats).toHaveProperty('lastUpdated');
      expect(stats).toHaveProperty('autoSaveEnabled');
      expect(stats).toHaveProperty('autoSaveInterval');
      
      expect(typeof stats.stateSize).toBe('number');
      expect(typeof stats.historySize).toBe('number');
      expect(typeof stats.listenerCount).toBe('number');
    });
  });

  describe('auto-save configuration', () => {
    it('should configure auto-save settings', () => {
      synchronizer.configureAutoSave(false, 10000);
      
      const stats = synchronizer.getStats();
      expect(stats.autoSaveEnabled).toBe(false);
      expect(stats.autoSaveInterval).toBe(10000);
    });
  });

  describe('cleanup', () => {
    it('should cleanup resources on destroy', () => {
      const listener = jest.fn();
      synchronizer.subscribe(listener);
      
      synchronizer.destroy();
      
      // Should not throw or cause issues
      synchronizer.dispatch({ type: 'CHAT_SET_LOADING', payload: true });
      
      // Listener should not be called after destroy
      expect(listener).not.toHaveBeenCalled();
    });
  });
});