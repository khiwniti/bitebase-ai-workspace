import { StateSerializer, serialize, deserialize, clone, equals, getSize, StateDiffer } from '../serialization';
import { createInitialState, createTestState } from '../initial';
import { BiteBaseState } from '../types';

describe('State Serialization', () => {
  describe('StateSerializer', () => {
    let testState: BiteBaseState;

    beforeEach(() => {
      testState = createTestState();
    });

    describe('serialize', () => {
      it('should serialize state correctly', () => {
        const serialized = StateSerializer.serialize(testState);
        
        expect(serialized).toHaveProperty('data');
        expect(serialized).toHaveProperty('version');
        expect(serialized).toHaveProperty('timestamp');
        expect(serialized).toHaveProperty('checksum');
        expect(typeof serialized.data).toBe('string');
        expect(serialized.version).toBe('1.0.0');
      });

      it('should generate consistent checksums for identical states', () => {
        const serialized1 = StateSerializer.serialize(testState);
        const serialized2 = StateSerializer.serialize(testState);
        
        expect(serialized1.checksum).toBe(serialized2.checksum);
      });

      it('should generate different checksums for different states', () => {
        const state1 = createTestState();
        const state2 = createInitialState();
        
        const serialized1 = StateSerializer.serialize(state1);
        const serialized2 = StateSerializer.serialize(state2);
        
        expect(serialized1.checksum).not.toBe(serialized2.checksum);
      });
    });

    describe('deserialize', () => {
      it('should deserialize state correctly', () => {
        const serialized = StateSerializer.serialize(testState);
        const deserialized = StateSerializer.deserialize(serialized);
        
        expect(deserialized).toEqual(testState);
      });

      it('should preserve Date objects', () => {
        const serialized = StateSerializer.serialize(testState);
        const deserialized = StateSerializer.deserialize(serialized);
        
        expect(deserialized.lastUpdated).toBeInstanceOf(Date);
        expect(deserialized.chat.messages[0].timestamp).toBeInstanceOf(Date);
      });

      it('should throw error for corrupted data', () => {
        const serialized = StateSerializer.serialize(testState);
        serialized.checksum = 'invalid-checksum';
        
        expect(() => {
          StateSerializer.deserialize(serialized);
        }).toThrow('Checksum mismatch');
      });

      it('should throw error for incompatible version', () => {
        const serialized = StateSerializer.serialize(testState);
        serialized.version = '999.0.0';
        
        expect(() => {
          StateSerializer.deserialize(serialized);
        }).toThrow('Incompatible version');
      });
    });

    describe('clone', () => {
      it('should create a deep clone', () => {
        const cloned = StateSerializer.clone(testState);
        
        expect(cloned).toEqual(testState);
        expect(cloned).not.toBe(testState);
        expect(cloned.chat).not.toBe(testState.chat);
        expect(cloned.chat.messages).not.toBe(testState.chat.messages);
      });

      it('should preserve all nested objects', () => {
        const cloned = StateSerializer.clone(testState);
        
        // Modify original
        testState.chat.messages.push({
          id: 'new-message',
          content: 'New message',
          role: 'user',
          timestamp: new Date()
        });
        
        // Clone should not be affected
        expect(cloned.chat.messages).toHaveLength(1);
        expect(testState.chat.messages).toHaveLength(2);
      });
    });

    describe('equals', () => {
      it('should return true for identical states', () => {
        const state1 = createTestState();
        const state2 = createTestState();
        
        expect(StateSerializer.equals(state1, state2)).toBe(true);
      });

      it('should return false for different states', () => {
        const state1 = createTestState();
        const state2 = createInitialState();
        
        expect(StateSerializer.equals(state1, state2)).toBe(false);
      });

      it('should return false when one state is modified', () => {
        const state1 = createTestState();
        const state2 = StateSerializer.clone(state1);
        
        state2.chat.messages.push({
          id: 'new-message',
          content: 'New message',
          role: 'user',
          timestamp: new Date()
        });
        
        expect(StateSerializer.equals(state1, state2)).toBe(false);
      });
    });

    describe('getSize', () => {
      it('should return a positive size', () => {
        const size = StateSerializer.getSize(testState);
        
        expect(size).toBeGreaterThan(0);
        expect(typeof size).toBe('number');
      });

      it('should return larger size for larger states', () => {
        const smallState = createInitialState();
        const largeState = createTestState();
        
        // Add more data to large state
        for (let i = 0; i < 100; i++) {
          largeState.chat.messages.push({
            id: `message-${i}`,
            content: `This is message number ${i} with some content`,
            role: 'user',
            timestamp: new Date()
          });
        }
        
        const smallSize = StateSerializer.getSize(smallState);
        const largeSize = StateSerializer.getSize(largeState);
        
        expect(largeSize).toBeGreaterThan(smallSize);
      });
    });
  });

  describe('Utility functions', () => {
    it('should export utility functions', () => {
      expect(typeof serialize).toBe('function');
      expect(typeof deserialize).toBe('function');
      expect(typeof clone).toBe('function');
      expect(typeof equals).toBe('function');
      expect(typeof getSize).toBe('function');
    });
  });

  describe('StateDiffer', () => {
    describe('diff', () => {
      it('should detect no changes for identical states', () => {
        const state1 = createTestState();
        const state2 = StateSerializer.clone(state1);
        
        const diff = StateDiffer.diff(state1, state2);
        
        expect(diff.changes).toHaveLength(0);
        expect(diff.oldChecksum).toBe(diff.newChecksum);
      });

      it('should detect added properties', () => {
        const state1 = createInitialState();
        const state2 = StateSerializer.clone(state1);
        
        state2.chat.messages.push({
          id: 'new-message',
          content: 'New message',
          role: 'user',
          timestamp: new Date()
        });
        
        const diff = StateDiffer.diff(state1, state2);
        
        expect(diff.changes.length).toBeGreaterThan(0);
        expect(diff.changes.some(c => c.type === 'add')).toBe(true);
      });

      it('should detect changed properties', () => {
        const state1 = createTestState();
        const state2 = StateSerializer.clone(state1);
        
        state2.chat.currentModel = 'different-model';
        
        const diff = StateDiffer.diff(state1, state2);
        
        expect(diff.changes.length).toBeGreaterThan(0);
        expect(diff.changes.some(c => c.type === 'change' && c.path === 'chat.currentModel')).toBe(true);
      });

      it('should detect removed properties', () => {
        const state1 = createTestState();
        const state2 = StateSerializer.clone(state1);
        
        state2.chat.messages = [];
        
        const diff = StateDiffer.diff(state1, state2);
        
        expect(diff.changes.length).toBeGreaterThan(0);
        expect(diff.changes.some(c => c.type === 'remove')).toBe(true);
      });
    });

    describe('applyDiff', () => {
      it('should apply changes correctly', () => {
        const state1 = createTestState();
        const state2 = StateSerializer.clone(state1);
        
        state2.chat.currentModel = 'new-model';
        state2.app.ui.mode = 'notebook';
        
        const diff = StateDiffer.diff(state1, state2);
        const appliedState = StateDiffer.applyDiff(state1, diff);
        
        expect(appliedState.chat.currentModel).toBe('new-model');
        expect(appliedState.app.ui.mode).toBe('notebook');
      });

      it('should not modify original state', () => {
        const state1 = createTestState();
        const state2 = StateSerializer.clone(state1);
        
        state2.chat.currentModel = 'new-model';
        
        const diff = StateDiffer.diff(state1, state2);
        const originalModel = state1.chat.currentModel;
        
        StateDiffer.applyDiff(state1, diff);
        
        expect(state1.chat.currentModel).toBe(originalModel);
      });
    });
  });
});