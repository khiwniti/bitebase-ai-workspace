/**
 * Presence Tracking and Cursor Synchronization for BiteBase Intelligence
 * Handles real-time user presence awareness and cursor position tracking
 */

import {
  CollaborativeUser,
  CursorPosition,
  SelectionRange,
  PresenceData,
  BiteBaseState
} from './types';

export interface PresenceConfig {
  updateInterval: number;
  cursorSyncEnabled: boolean;
  selectionSyncEnabled: boolean;
  presenceTimeout: number;
  maxCursorHistory: number;
  smoothCursorMovement: boolean;
  showUserAvatars: boolean;
  showActiveUsers: boolean;
}

export interface CursorMovementEvent {
  userId: string;
  position: CursorPosition;
  velocity: { x: number; y: number };
  isActive: boolean;
}

export interface PresenceUpdateEvent {
  userId: string;
  presence: PresenceData;
  changes: string[];
}

export type PresenceEventHandler = (event: PresenceUpdateEvent | CursorMovementEvent) => void;

/**
 * Manages user presence tracking and cursor synchronization
 */
export class PresenceTracker {
  private config: PresenceConfig;
  private eventHandlers: Set<PresenceEventHandler> = new Set();
  private presenceMap: Map<string, PresenceData> = new Map();
  private cursorMap: Map<string, CursorPosition> = new Map();
  private selectionMap: Map<string, SelectionRange[]> = new Map();
  private cursorHistory: Map<string, CursorPosition[]> = new Map();
  private presenceTimer: NodeJS.Timeout | null = null;
  private activityTimeout: Map<string, NodeJS.Timeout> = new Map();

  constructor(config: PresenceConfig) {
    this.config = config;
    this.startPresenceTracking();
  }

  /**
   * Subscribe to presence events
   */
  subscribe(handler: PresenceEventHandler): () => void {
    this.eventHandlers.add(handler);
    return () => this.eventHandlers.delete(handler);
  }

  /**
   * Update user presence information
   */
  updatePresence(
    userId: string,
    workspace: 'lab' | 'notebook',
    activity: PresenceData['activity'],
    currentSection?: string
  ): void {
    const now = new Date();
    const previousPresence = this.presenceMap.get(userId);

    const newPresence: PresenceData = {
      userId,
      workspace,
      activity,
      currentSection,
      lastActivity: now
    };

    this.presenceMap.set(userId, newPresence);

    // Clear existing activity timeout
    const existingTimeout = this.activityTimeout.get(userId);
    if (existingTimeout) {
      clearTimeout(existingTimeout);
    }

    // Set new activity timeout
    const timeout = setTimeout(() => {
      this.updateUserActivity(userId, 'idle');
    }, this.config.presenceTimeout);
    this.activityTimeout.set(userId, timeout);

    // Determine what changed
    const changes: string[] = [];
    if (!previousPresence || previousPresence.workspace !== workspace) {
      changes.push('workspace');
    }
    if (!previousPresence || previousPresence.activity !== activity) {
      changes.push('activity');
    }
    if (!previousPresence || previousPresence.currentSection !== currentSection) {
      changes.push('currentSection');
    }

    this.emitPresenceEvent({
      userId,
      presence: newPresence,
      changes
    });
  }

  /**
   * Update user cursor position
   */
  updateCursor(
    userId: string,
    workspace: 'lab' | 'notebook',
    x: number,
    y: number,
    elementId?: string
  ): void {
    const now = new Date();
    const previousCursor = this.cursorMap.get(userId);

    const newCursor: CursorPosition = {
      userId,
      workspace,
      elementId,
      x,
      y,
      timestamp: now
    };

    // Calculate velocity if we have previous position
    let velocity = { x: 0, y: 0 };
    if (previousCursor) {
      const timeDelta = now.getTime() - previousCursor.timestamp.getTime();
      if (timeDelta > 0) {
        velocity.x = (x - previousCursor.x) / timeDelta;
        velocity.y = (y - previousCursor.y) / timeDelta;
      }
    }

    this.cursorMap.set(userId, newCursor);

    // Update cursor history
    this.updateCursorHistory(userId, newCursor);

    // Update user activity
    this.updateUserActivity(userId, 'viewing');

    this.emitCursorEvent({
      userId,
      position: newCursor,
      velocity,
      isActive: true
    });
  }

  /**
   * Update user selection
   */
  updateSelection(
    userId: string,
    workspace: 'lab' | 'notebook',
    elementId: string,
    startOffset: number,
    endOffset: number
  ): void {
    const now = new Date();

    const selection: SelectionRange = {
      userId,
      workspace,
      elementId,
      startOffset,
      endOffset,
      timestamp: now
    };

    const userSelections = this.selectionMap.get(userId) || [];
    const existingIndex = userSelections.findIndex(s => s.elementId === elementId);

    if (existingIndex !== -1) {
      userSelections[existingIndex] = selection;
    } else {
      userSelections.push(selection);
    }

    this.selectionMap.set(userId, userSelections);

    // Update user activity
    this.updateUserActivity(userId, 'editing');
  }

  /**
   * Clear user selection
   */
  clearSelection(userId: string, elementId?: string): void {
    const userSelections = this.selectionMap.get(userId) || [];

    if (elementId) {
      const filtered = userSelections.filter(s => s.elementId !== elementId);
      this.selectionMap.set(userId, filtered);
    } else {
      this.selectionMap.delete(userId);
    }
  }

  /**
   * Remove user from tracking
   */
  removeUser(userId: string): void {
    this.presenceMap.delete(userId);
    this.cursorMap.delete(userId);
    this.selectionMap.delete(userId);
    this.cursorHistory.delete(userId);

    const timeout = this.activityTimeout.get(userId);
    if (timeout) {
      clearTimeout(timeout);
      this.activityTimeout.delete(userId);
    }
  }

  /**
   * Get current user presence
   */
  getUserPresence(userId: string): PresenceData | null {
    return this.presenceMap.get(userId) || null;
  }

  /**
   * Get all active users
   */
  getActiveUsers(): PresenceData[] {
    const now = new Date();
    const activeThreshold = this.config.presenceTimeout;

    return Array.from(this.presenceMap.values()).filter(presence => {
      const timeSinceActivity = now.getTime() - presence.lastActivity.getTime();
      return timeSinceActivity < activeThreshold && presence.activity !== 'away';
    });
  }

  /**
   * Get users in specific workspace
   */
  getUsersInWorkspace(workspace: 'lab' | 'notebook'): PresenceData[] {
    return this.getActiveUsers().filter(presence => presence.workspace === workspace);
  }

  /**
   * Get user cursor position
   */
  getUserCursor(userId: string): CursorPosition | null {
    return this.cursorMap.get(userId) || null;
  }

  /**
   * Get all visible cursors
   */
  getVisibleCursors(workspace: 'lab' | 'notebook'): CursorPosition[] {
    const now = new Date();
    const cursorTimeout = 5000; // 5 seconds

    return Array.from(this.cursorMap.values()).filter(cursor => {
      const timeSinceCursor = now.getTime() - cursor.timestamp.getTime();
      return cursor.workspace === workspace && timeSinceCursor < cursorTimeout;
    });
  }

  /**
   * Get user selections
   */
  getUserSelections(userId: string): SelectionRange[] {
    return this.selectionMap.get(userId) || [];
  }

  /**
   * Get all selections in workspace
   */
  getSelectionsInWorkspace(workspace: 'lab' | 'notebook'): SelectionRange[] {
    const allSelections: SelectionRange[] = [];

    this.selectionMap.forEach(selections => {
      const workspaceSelections = selections.filter(s => s.workspace === workspace);
      allSelections.push(...workspaceSelections);
    });

    return allSelections;
  }

  /**
   * Get cursor movement prediction
   */
  predictCursorMovement(userId: string, lookaheadMs: number = 100): CursorPosition | null {
    const history = this.cursorHistory.get(userId);
    if (!history || history.length < 2) {
      return null;
    }

    const recent = history.slice(-2);
    const [prev, current] = recent;

    const timeDelta = current.timestamp.getTime() - prev.timestamp.getTime();
    if (timeDelta === 0) {
      return current;
    }

    const velocityX = (current.x - prev.x) / timeDelta;
    const velocityY = (current.y - prev.y) / timeDelta;

    return {
      ...current,
      x: current.x + velocityX * lookaheadMs,
      y: current.y + velocityY * lookaheadMs,
      timestamp: new Date(current.timestamp.getTime() + lookaheadMs)
    };
  }

  /**
   * Get presence statistics
   */
  getPresenceStats(): {
    totalUsers: number;
    activeUsers: number;
    usersInLab: number;
    usersInNotebook: number;
    editingUsers: number;
    idleUsers: number;
  } {
    const activeUsers = this.getActiveUsers();

    return {
      totalUsers: this.presenceMap.size,
      activeUsers: activeUsers.length,
      usersInLab: activeUsers.filter(p => p.workspace === 'lab').length,
      usersInNotebook: activeUsers.filter(p => p.workspace === 'notebook').length,
      editingUsers: activeUsers.filter(p => p.activity === 'editing').length,
      idleUsers: activeUsers.filter(p => p.activity === 'idle').length
    };
  }

  /**
   * Export presence data for synchronization
   */
  exportPresenceData(): {
    presence: PresenceData[];
    cursors: CursorPosition[];
    selections: SelectionRange[];
  } {
    return {
      presence: Array.from(this.presenceMap.values()),
      cursors: Array.from(this.cursorMap.values()),
      selections: Array.from(this.selectionMap.values()).flat()
    };
  }

  /**
   * Import presence data from synchronization
   */
  importPresenceData(data: {
    presence: PresenceData[];
    cursors: CursorPosition[];
    selections: SelectionRange[];
  }): void {
    // Import presence data
    data.presence.forEach(presence => {
      this.presenceMap.set(presence.userId, presence);
    });

    // Import cursor data
    data.cursors.forEach(cursor => {
      this.cursorMap.set(cursor.userId, cursor);
      this.updateCursorHistory(cursor.userId, cursor);
    });

    // Import selection data
    data.selections.forEach(selection => {
      const userSelections = this.selectionMap.get(selection.userId) || [];
      const existingIndex = userSelections.findIndex(s => s.elementId === selection.elementId);

      if (existingIndex !== -1) {
        userSelections[existingIndex] = selection;
      } else {
        userSelections.push(selection);
      }

      this.selectionMap.set(selection.userId, userSelections);
    });
  }

  /**
   * Clean up expired data
   */
  cleanup(): void {
    const now = new Date();
    const expirationTime = this.config.presenceTimeout * 2;

    // Clean up expired presence data
    this.presenceMap.forEach((presence, userId) => {
      if (now.getTime() - presence.lastActivity.getTime() > expirationTime) {
        this.removeUser(userId);
      }
    });

    // Clean up old cursor history
    this.cursorHistory.forEach((history, userId) => {
      const filtered = history.filter(cursor =>
        now.getTime() - cursor.timestamp.getTime() < 60000 // Keep 1 minute of history
      );

      if (filtered.length === 0) {
        this.cursorHistory.delete(userId);
      } else {
        this.cursorHistory.set(userId, filtered);
      }
    });
  }

  /**
   * Destroy presence tracker
   */
  destroy(): void {
    if (this.presenceTimer) {
      clearInterval(this.presenceTimer);
      this.presenceTimer = null;
    }

    this.activityTimeout.forEach(timeout => clearTimeout(timeout));
    this.activityTimeout.clear();

    this.presenceMap.clear();
    this.cursorMap.clear();
    this.selectionMap.clear();
    this.cursorHistory.clear();
    this.eventHandlers.clear();
  }

  // Private methods

  private startPresenceTracking(): void {
    this.presenceTimer = setInterval(() => {
      this.cleanup();
    }, this.config.updateInterval);
  }

  private updateUserActivity(userId: string, activity: PresenceData['activity']): void {
    const presence = this.presenceMap.get(userId);
    if (presence && presence.activity !== activity) {
      this.updatePresence(userId, presence.workspace, activity, presence.currentSection);
    }
  }

  private updateCursorHistory(userId: string, cursor: CursorPosition): void {
    if (!this.config.smoothCursorMovement) {
      return;
    }

    const history = this.cursorHistory.get(userId) || [];
    history.push(cursor);

    // Limit history size
    if (history.length > this.config.maxCursorHistory) {
      history.shift();
    }

    this.cursorHistory.set(userId, history);
  }

  private emitPresenceEvent(event: PresenceUpdateEvent): void {
    this.eventHandlers.forEach(handler => {
      try {
        handler(event);
      } catch (error) {
        console.error('Presence event handler error:', error);
      }
    });
  }

  private emitCursorEvent(event: CursorMovementEvent): void {
    this.eventHandlers.forEach(handler => {
      try {
        handler(event);
      } catch (error) {
        console.error('Cursor event handler error:', error);
      }
    });
  }
}

/**
 * Default configuration for presence tracking
 */
export const defaultPresenceConfig: PresenceConfig = {
  updateInterval: 5000, // 5 seconds
  cursorSyncEnabled: true,
  selectionSyncEnabled: true,
  presenceTimeout: 30000, // 30 seconds
  maxCursorHistory: 10,
  smoothCursorMovement: true,
  showUserAvatars: true,
  showActiveUsers: true
};

/**
 * React hook for presence tracking
 */
export function usePresenceTracking(config?: Partial<PresenceConfig>) {
  const [presenceTracker] = React.useState(() =>
    new PresenceTracker({ ...defaultPresenceConfig, ...config })
  );

  const [presenceData, setPresenceData] = React.useState(() =>
    presenceTracker.exportPresenceData()
  );

  React.useEffect(() => {
    const unsubscribe = presenceTracker.subscribe(() => {
      setPresenceData(presenceTracker.exportPresenceData());
    });

    return () => {
      unsubscribe();
      presenceTracker.destroy();
    };
  }, [presenceTracker]);

  return {
    presenceTracker,
    activeUsers: presenceData.presence,
    cursors: presenceData.cursors,
    selections: presenceData.selections,
    stats: presenceTracker.getPresenceStats()
  };
}