/**
 * State Version Tracking System
 * Manages version history, branching, and restoration
 */

import { BiteBaseState, StateAction } from './types';
import { StateSerializer } from './serialization';

export interface StateVersion {
  id: string;
  version: string;
  state: BiteBaseState;
  action: StateAction;
  timestamp: Date;
  userId: string;
  branchId: string;
  parentVersionId?: string;
  description?: string;
  tags: string[];
}

export interface VersionBranch {
  id: string;
  name: string;
  description: string;
  createdAt: Date;
  createdBy: string;
  baseVersionId: string;
  isActive: boolean;
}

export interface VersionComparison {
  versionA: StateVersion;
  versionB: StateVersion;
  differences: VersionDifference[];
  similarity: number;
}

export interface VersionDifference {
  path: string;
  type: 'added' | 'removed' | 'modified';
  oldValue?: any;
  newValue?: any;
}

export class VersionManager {
  private versions: Map<string, StateVersion> = new Map();
  private branches: Map<string, VersionBranch> = new Map();
  private currentBranchId: string = 'main';
  private maxVersions: number;
  private serializer: StateSerializer;

  constructor(maxVersions: number = 100) {
    this.maxVersions = maxVersions;
    this.serializer = new StateSerializer();
    this.initializeMainBranch();
  }

  /**
   * Create a new version from state and action
   */
  createVersion(
    state: BiteBaseState,
    action: StateAction,
    userId: string,
    description?: string
  ): StateVersion {
    const versionId = this.generateVersionId();
    const parentVersion = this.getLatestVersion(this.currentBranchId);

    const version: StateVersion = {
      id: versionId,
      version: state.version,
      state: this.serializer.serialize(state),
      action,
      timestamp: new Date(),
      userId,
      branchId: this.currentBranchId,
      parentVersionId: parentVersion?.id,
      description,
      tags: []
    };

    this.versions.set(versionId, version);
    this.cleanupOldVersions();

    return version;
  }

  /**
   * Create a new branch from a version
   */
  createBranch(
    name: string,
    baseVersionId: string,
    userId: string,
    description: string = ''
  ): VersionBranch {
    const branchId = this.generateBranchId();

    const branch: VersionBranch = {
      id: branchId,
      name,
      description,
      createdAt: new Date(),
      createdBy: userId,
      baseVersionId,
      isActive: false
    };

    this.branches.set(branchId, branch);
    return branch;
  }

  /**
   * Switch to a different branch
   */
  switchBranch(branchId: string): StateVersion | null {
    const branch = this.branches.get(branchId);
    if (!branch) {
      throw new Error(`Branch ${branchId} not found`);
    }

    this.currentBranchId = branchId;
    return this.getLatestVersion(branchId);
  }

  /**
   * Get version by ID
   */
  getVersion(versionId: string): StateVersion | null {
    return this.versions.get(versionId) || null;
  }

  /**
   * Get all versions for a branch
   */
  getVersionHistory(branchId: string = this.currentBranchId): StateVersion[] {
    return Array.from(this.versions.values())
      .filter(v => v.branchId === branchId)
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  }

  /**
   * Get latest version on a branch
   */
  getLatestVersion(branchId: string = this.currentBranchId): StateVersion | null {
    const versions = this.getVersionHistory(branchId);
    return versions.length > 0 ? versions[0] : null;
  }

  /**
   * Compare two versions
   */
  compareVersions(versionIdA: string, versionIdB: string): VersionComparison {
    const versionA = this.versions.get(versionIdA);
    const versionB = this.versions.get(versionIdB);

    if (!versionA || !versionB) {
      throw new Error('One or both versions not found');
    }

    const differences = this.findDifferences(versionA.state, versionB.state);
    const similarity = this.calculateSimilarity(versionA.state, versionB.state);

    return {
      versionA,
      versionB,
      differences,
      similarity
    };
  }

  /**
   * Restore state to a specific version
   */
  restoreVersion(versionId: string): BiteBaseState {
    const version = this.versions.get(versionId);
    if (!version) {
      throw new Error(`Version ${versionId} not found`);
    }

    return this.serializer.deserialize(version.state);
  }

  /**
   * Tag a version
   */
  tagVersion(versionId: string, tag: string): void {
    const version = this.versions.get(versionId);
    if (version && !version.tags.includes(tag)) {
      version.tags.push(tag);
    }
  }

  /**
   * Get all branches
   */
  getBranches(): VersionBranch[] {
    return Array.from(this.branches.values());
  }

  /**
   * Delete a branch
   */
  deleteBranch(branchId: string): void {
    if (branchId === 'main') {
      throw new Error('Cannot delete main branch');
    }

    // Delete all versions on this branch
    const versionsToDelete = Array.from(this.versions.values())
      .filter(v => v.branchId === branchId);

    versionsToDelete.forEach(v => this.versions.delete(v.id));
    this.branches.delete(branchId);
  }

  /**
   * Export version history
   */
  exportHistory(): { versions: StateVersion[]; branches: VersionBranch[] } {
    return {
      versions: Array.from(this.versions.values()),
      branches: Array.from(this.branches.values())
    };
  }

  /**
   * Import version history
   */
  importHistory(data: { versions: StateVersion[]; branches: VersionBranch[] }): void {
    data.branches.forEach(branch => this.branches.set(branch.id, branch));
    data.versions.forEach(version => this.versions.set(version.id, version));
  }

  // Private methods

  private initializeMainBranch(): void {
    const mainBranch: VersionBranch = {
      id: 'main',
      name: 'Main',
      description: 'Primary development branch',
      createdAt: new Date(),
      createdBy: 'system',
      baseVersionId: '',
      isActive: true
    };
    this.branches.set('main', mainBranch);
  }

  private generateVersionId(): string {
    return `v_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private generateBranchId(): string {
    return `branch_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private cleanupOldVersions(): void {
    const allVersions = Array.from(this.versions.values())
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());

    if (allVersions.length > this.maxVersions) {
      const toDelete = allVersions.slice(this.maxVersions);
      toDelete.forEach(v => this.versions.delete(v.id));
    }
  }

  private findDifferences(stateA: any, stateB: any, path: string = ''): VersionDifference[] {
    const differences: VersionDifference[] = [];

    // Simple deep comparison
    const keysA = new Set(Object.keys(stateA || {}));
    const keysB = new Set(Object.keys(stateB || {}));

    // Check for added/removed keys
    keysB.forEach(key => {
      if (!keysA.has(key)) {
        differences.push({
          path: path ? `${path}.${key}` : key,
          type: 'added',
          newValue: stateB[key]
        });
      }
    });

    keysA.forEach(key => {
      if (!keysB.has(key)) {
        differences.push({
          path: path ? `${path}.${key}` : key,
          type: 'removed',
          oldValue: stateA[key]
        });
      } else if (JSON.stringify(stateA[key]) !== JSON.stringify(stateB[key])) {
        differences.push({
          path: path ? `${path}.${key}` : key,
          type: 'modified',
          oldValue: stateA[key],
          newValue: stateB[key]
        });
      }
    });

    return differences;
  }

  private calculateSimilarity(stateA: any, stateB: any): number {
    const strA = JSON.stringify(stateA);
    const strB = JSON.stringify(stateB);

    if (strA === strB) return 1.0;

    // Simple Jaccard similarity
    const setA = new Set(strA.split(''));
    const setB = new Set(strB.split(''));
    const intersection = new Set([...setA].filter(x => setB.has(x)));
    const union = new Set([...setA, ...setB]);

    return intersection.size / union.size;
  }
}
