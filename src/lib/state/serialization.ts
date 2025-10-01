import {
  BiteBaseState,
  SerializedState,
  StateValidationResult,
  ChatMessage,
  Dataset,
  Report,
  Chart,
  Analysis
} from './types';
import { validateState } from './validation';

// Advanced serialization configuration and types
export interface SerializationConfig {
  version: string;
  compressionEnabled: boolean;
  encryptionEnabled: boolean;
  checksumValidation: boolean;
  includeMetadata: boolean;
  excludeFields: string[];
  customSerializers: Map<string, FieldSerializer>;
}

export interface FieldSerializer {
  serialize: (value: any) => any;
  deserialize: (value: any) => any;
  validate?: (value: any) => boolean;
}

export interface SerializationResult {
  success: boolean;
  data?: SerializedState;
  error?: string;
  size: number;
  compressionRatio?: number;
}

export interface DeserializationResult {
  success: boolean;
  state?: BiteBaseState;
  validation?: StateValidationResult;
  error?: string;
  migrationApplied?: boolean;
}

export interface StateDelta {
  path: string;
  operation: 'add' | 'update' | 'delete';
  oldValue?: any;
  newValue?: any;
  timestamp: Date;
}

export interface StateDiff {
  deltas: StateDelta[];
  changeCount: number;
  totalSize: number;
  diffSize: number;
}

export type MigrationHandler = (data: any) => Promise<any> | any;

// Serialization utilities for BiteBase state
export class StateSerializer {
  private config: SerializationConfig;
  private migrationHandlers: Map<string, MigrationHandler> = new Map();

  constructor(config?: Partial<SerializationConfig>) {
    this.config = { ...defaultSerializationConfig, ...config };
    this.registerDefaultSerializers();
  }

  // Instance methods for advanced serialization
  async serialize(state: BiteBaseState): Promise<SerializationResult> {
    try {
      const startTime = Date.now();

      // Validate state before serialization
      const validation = validateState(state);
      if (!validation.valid) {
        return {
          success: false,
          error: `State validation failed: ${validation.errors.map(e => e.message).join(', ')}`,
          size: 0
        };
      }

      // Clean and prepare state
      const cleanedState = this.cleanState(state);

      // Apply custom serializers
      const serializedState = this.applySerializers(cleanedState);

      // Create serialized data structure
      const serializedData: SerializedState = {
        data: JSON.stringify(serializedState),
        version: this.config.version,
        timestamp: new Date(),
        checksum: ''
      };

      // Add metadata if enabled
      if (this.config.includeMetadata) {
        (serializedData as any).metadata = {
          serializationTime: Date.now() - startTime,
          originalSize: JSON.stringify(cleanedState).length,
          serializedFields: Object.keys(serializedState),
          excludedFields: this.config.excludeFields
        };
      }

      // Apply compression
      if (this.config.compressionEnabled) {
        serializedData.data = await this.compress(serializedData.data);
      }

      // Generate checksum
      if (this.config.checksumValidation) {
        serializedData.checksum = await this.generateChecksum(serializedData.data);
      }

      const finalSize = JSON.stringify(serializedData).length;
      const originalSize = JSON.stringify(cleanedState).length;

      return {
        success: true,
        data: serializedData,
        size: finalSize,
        compressionRatio: this.config.compressionEnabled ? originalSize / finalSize : 1
      };

    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown serialization error',
        size: 0
      };
    }
  }

  async deserialize(serializedState: SerializedState): Promise<DeserializationResult> {
    try {
      // Validate checksum if enabled
      if (this.config.checksumValidation && serializedState.checksum) {
        const isValid = await this.validateChecksum(serializedState.data, serializedState.checksum);
        if (!isValid) {
          return {
            success: false,
            error: 'Checksum validation failed'
          };
        }
      }

      // Decompress data if needed
      let data = serializedState.data;
      if (this.config.compressionEnabled) {
        data = await this.decompress(data);
      }

      // Parse JSON data
      const parsedData = JSON.parse(data);

      // Apply migrations if needed
      const { migratedData, migrationApplied } = await this.applyMigrations(
        parsedData,
        serializedState.version
      );

      // Apply custom deserializers
      const deserializedState = this.applyDeserializers(migratedData);

      // Validate deserialized state
      const validation = validateState(deserializedState);

      return {
        success: true,
        state: deserializedState,
        validation,
        migrationApplied
      };

    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown deserialization error'
      };
    }
  }

  /**
   * Create diff between two states
   */
  diff(oldState: BiteBaseState, newState: BiteBaseState): StateDiff {
    const deltas: StateDelta[] = [];
    const timestamp = new Date();

    this.generateDeltas('', oldState, newState, deltas, timestamp);

    const totalSize = JSON.stringify(newState).length;
    const diffSize = JSON.stringify(deltas).length;

    return {
      deltas,
      changeCount: deltas.length,
      totalSize,
      diffSize
    };
  }

  /**
   * Apply diff to state
   */
  applyDiff(baseState: BiteBaseState, diff: StateDiff): BiteBaseState {
    let result = JSON.parse(JSON.stringify(baseState)); // Deep clone

    diff.deltas.forEach(delta => {
      this.applyDelta(result, delta);
    });

    return result;
  }

  /**
   * Register migration handler for version upgrades
   */
  registerMigration(fromVersion: string, toVersion: string, handler: MigrationHandler): void {
    const key = `${fromVersion}->${toVersion}`;
    this.migrationHandlers.set(key, handler);
  }

  /**
   * Register custom field serializer
   */
  registerSerializer(fieldPath: string, serializer: FieldSerializer): void {
    this.config.customSerializers.set(fieldPath, serializer);
  }

  // Private methods for advanced functionality

  private cleanState(state: BiteBaseState): any {
    const cleaned = JSON.parse(JSON.stringify(state));

    // Remove excluded fields
    this.config.excludeFields.forEach(field => {
      this.deleteNestedProperty(cleaned, field);
    });

    // Remove functions and undefined values
    return this.removeNonSerializable(cleaned);
  }

  private removeNonSerializable(obj: any): any {
    if (obj === null || typeof obj !== 'object') {
      return obj;
    }

    if (Array.isArray(obj)) {
      return obj.map(item => this.removeNonSerializable(item));
    }

    const result: any = {};
    for (const [key, value] of Object.entries(obj)) {
      if (typeof value === 'function' || value === undefined) {
        continue;
      }
      result[key] = this.removeNonSerializable(value);
    }

    return result;
  }

  private applySerializers(state: any): any {
    const result = JSON.parse(JSON.stringify(state));

    this.config.customSerializers.forEach((serializer, path) => {
      const value = this.getNestedProperty(result, path);
      if (value !== undefined) {
        const serialized = serializer.serialize(value);
        this.setNestedProperty(result, path, serialized);
      }
    });

    return result;
  }

  private applyDeserializers(state: any): any {
    const result = JSON.parse(JSON.stringify(state));

    this.config.customSerializers.forEach((serializer, path) => {
      const value = this.getNestedProperty(result, path);
      if (value !== undefined) {
        const deserialized = serializer.deserialize(value);
        this.setNestedProperty(result, path, deserialized);
      }
    });

    return result;
  }

  private async applyMigrations(
    data: any,
    fromVersion: string
  ): Promise<{ migratedData: any; migrationApplied: boolean }> {
    let currentData = data;
    let currentVersion = fromVersion;
    let migrationApplied = false;

    // Apply migrations in sequence until we reach current version
    while (currentVersion !== this.config.version) {
      const migrationKey = `${currentVersion}->${this.config.version}`;
      const handler = this.migrationHandlers.get(migrationKey);

      if (!handler) {
        // Try to find intermediate migration
        const intermediateMigration = this.findIntermediateMigration(currentVersion);
        if (!intermediateMigration) {
          throw new Error(`No migration path from ${currentVersion} to ${this.config.version}`);
        }

        currentData = await intermediateMigration.handler(currentData);
        currentVersion = intermediateMigration.toVersion;
        migrationApplied = true;
      } else {
        currentData = await handler(currentData);
        currentVersion = this.config.version;
        migrationApplied = true;
      }
    }

    return { migratedData: currentData, migrationApplied };
  }

  private findIntermediateMigration(fromVersion: string): { handler: MigrationHandler; toVersion: string } | null {
    for (const [key, handler] of this.migrationHandlers.entries()) {
      if (key.startsWith(`${fromVersion}->`)) {
        const toVersion = key.split('->')[1];
        return { handler, toVersion };
      }
    }
    return null;
  }

  private generateDeltas(
    path: string,
    oldValue: any,
    newValue: any,
    deltas: StateDelta[],
    timestamp: Date
  ): void {
    if (oldValue === newValue) {
      return;
    }

    if (oldValue === undefined && newValue !== undefined) {
      deltas.push({
        path,
        operation: 'add',
        newValue,
        timestamp
      });
      return;
    }

    if (oldValue !== undefined && newValue === undefined) {
      deltas.push({
        path,
        operation: 'delete',
        oldValue,
        timestamp
      });
      return;
    }

    if (typeof oldValue !== 'object' || typeof newValue !== 'object' ||
        oldValue === null || newValue === null ||
        Array.isArray(oldValue) !== Array.isArray(newValue)) {
      deltas.push({
        path,
        operation: 'update',
        oldValue,
        newValue,
        timestamp
      });
      return;
    }

    // Handle objects
    const allKeys = new Set([...Object.keys(oldValue), ...Object.keys(newValue)]);
    allKeys.forEach(key => {
      const newPath = path ? `${path}.${key}` : key;
      this.generateDeltas(newPath, oldValue[key], newValue[key], deltas, timestamp);
    });
  }

  private applyDelta(target: any, delta: StateDelta): void {
    const pathParts = delta.path.split('.');
    const lastKey = pathParts.pop()!;

    let current = target;
    for (const part of pathParts) {
      if (!(part in current)) {
        current[part] = {};
      }
      current = current[part];
    }

    switch (delta.operation) {
      case 'add':
      case 'update':
        current[lastKey] = delta.newValue;
        break;
      case 'delete':
        delete current[lastKey];
        break;
    }
  }

  private getNestedProperty(obj: any, path: string): any {
    return path.split('.').reduce((current, key) => {
      return current && current[key] !== undefined ? current[key] : undefined;
    }, obj);
  }

  private setNestedProperty(obj: any, path: string, value: any): void {
    const pathParts = path.split('.');
    const lastKey = pathParts.pop()!;

    let current = obj;
    for (const part of pathParts) {
      if (!(part in current)) {
        current[part] = {};
      }
      current = current[part];
    }

    current[lastKey] = value;
  }

  private deleteNestedProperty(obj: any, path: string): void {
    const pathParts = path.split('.');
    const lastKey = pathParts.pop()!;

    let current = obj;
    for (const part of pathParts) {
      if (!(part in current)) {
        return;
      }
      current = current[part];
    }

    delete current[lastKey];
  }

  private async compress(data: string): Promise<string> {
    // Simplified compression - in real implementation, use a compression library
    try {
      // This is a placeholder - implement actual compression
      return Buffer.from(data).toString('base64');
    } catch (error) {
      throw new Error(`Compression failed: ${error}`);
    }
  }

  private async decompress(data: string): Promise<string> {
    // Simplified decompression - in real implementation, use a compression library
    try {
      // This is a placeholder - implement actual decompression
      return Buffer.from(data, 'base64').toString();
    } catch (error) {
      throw new Error(`Decompression failed: ${error}`);
    }
  }

  private async generateChecksum(data: string): Promise<string> {
    // Simple checksum - in real implementation, use a proper hash function
    let hash = 0;
    for (let i = 0; i < data.length; i++) {
      const char = data.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return hash.toString(36);
  }

  private async validateChecksum(data: string, expectedChecksum: string): Promise<boolean> {
    const actualChecksum = await this.generateChecksum(data);
    return actualChecksum === expectedChecksum;
  }

  private registerDefaultSerializers(): void {
    // Date serializer
    this.registerSerializer('**.lastUpdated', {
      serialize: (date: Date) => date.toISOString(),
      deserialize: (dateString: string) => new Date(dateString),
      validate: (value: any) => value instanceof Date || typeof value === 'string'
    });

    // Chat message serializer
    this.registerSerializer('chat.messages', {
      serialize: (messages: ChatMessage[]) => messages.map(msg => ({
        ...msg,
        timestamp: msg.timestamp.toISOString()
      })),
      deserialize: (messages: any[]) => messages.map(msg => ({
        ...msg,
        timestamp: new Date(msg.timestamp)
      }))
    });

    // Dataset serializer
    this.registerSerializer('lab.datasets', {
      serialize: (datasets: Dataset[]) => datasets.map(dataset => ({
        ...dataset,
        lastUpdated: dataset.lastUpdated.toISOString()
      })),
      deserialize: (datasets: any[]) => datasets.map(dataset => ({
        ...dataset,
        lastUpdated: new Date(dataset.lastUpdated)
      }))
    });
  }

  // Static methods for backward compatibility
  private static readonly VERSION = '1.0.0';
  private static readonly COMPRESSION_THRESHOLD = 1024; // 1KB

  /**
   * Serialize state to a compressed string format
   */
  static serialize(state: BiteBaseState): SerializedState {
    try {
      // Validate state before serialization
      const validation = validateState(state);
      if (!validation.valid) {
        throw new Error(`Invalid state: ${validation.errors.map(e => e.message).join(', ')}`);
      }

      // Prepare state for serialization
      const serializable = this.prepareForSerialization(state);
      
      // Convert to JSON string
      const jsonString = JSON.stringify(serializable);
      
      // Compress if needed
      const data = jsonString.length > this.COMPRESSION_THRESHOLD 
        ? this.compress(jsonString)
        : jsonString;
      
      // Generate checksum
      const checksum = this.generateChecksum(data);
      
      return {
        data,
        version: this.VERSION,
        timestamp: new Date(),
        checksum
      };
    } catch (error) {
      throw new Error(`Serialization failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Deserialize state from string format
   */
  static deserialize(serialized: SerializedState): BiteBaseState {
    try {
      // Verify checksum
      const expectedChecksum = this.generateChecksum(serialized.data);
      if (serialized.checksum !== expectedChecksum) {
        throw new Error('Checksum mismatch - data may be corrupted');
      }

      // Check version compatibility
      if (!this.isVersionCompatible(serialized.version)) {
        throw new Error(`Incompatible version: ${serialized.version}. Current version: ${this.VERSION}`);
      }

      // Decompress if needed
      const jsonString = this.isCompressed(serialized.data)
        ? this.decompress(serialized.data)
        : serialized.data;

      // Parse JSON
      const parsed = JSON.parse(jsonString);
      
      // Restore from serialization
      const state = this.restoreFromSerialization(parsed);
      
      // Validate restored state
      const validation = validateState(state);
      if (!validation.valid) {
        throw new Error(`Invalid restored state: ${validation.errors.map(e => e.message).join(', ')}`);
      }

      return state;
    } catch (error) {
      throw new Error(`Deserialization failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Create a deep clone of the state
   */
  static clone(state: BiteBaseState): BiteBaseState {
    const serialized = this.serialize(state);
    return this.deserialize(serialized);
  }

  /**
   * Compare two states for equality
   */
  static equals(state1: BiteBaseState, state2: BiteBaseState): boolean {
    try {
      const serialized1 = this.serialize(state1);
      const serialized2 = this.serialize(state2);
      return serialized1.checksum === serialized2.checksum;
    } catch {
      return false;
    }
  }

  /**
   * Get state size in bytes
   */
  static getSize(state: BiteBaseState): number {
    try {
      const serialized = this.serialize(state);
      return new Blob([serialized.data]).size;
    } catch {
      return 0;
    }
  }

  /**
   * Prepare state for serialization by converting non-serializable types
   */
  private static prepareForSerialization(state: BiteBaseState): any {
    return JSON.parse(JSON.stringify(state, (key, value) => {
      // Convert Date objects to ISO strings
      if (value instanceof Date) {
        return { __type: 'Date', value: value.toISOString() };
      }
      
      // Convert RegExp objects
      if (value instanceof RegExp) {
        return { __type: 'RegExp', value: value.toString() };
      }
      
      // Convert Map objects
      if (value instanceof Map) {
        return { __type: 'Map', value: Array.from(value.entries()) };
      }
      
      // Convert Set objects
      if (value instanceof Set) {
        return { __type: 'Set', value: Array.from(value) };
      }
      
      return value;
    }));
  }

  /**
   * Restore state from serialization by converting back to original types
   */
  private static restoreFromSerialization(data: any): BiteBaseState {
    return JSON.parse(JSON.stringify(data), (key, value) => {
      if (value && typeof value === 'object' && value.__type) {
        switch (value.__type) {
          case 'Date':
            return new Date(value.value);
          case 'RegExp':
            const match = value.value.match(/^\/(.*)\/([gimuy]*)$/);
            return match ? new RegExp(match[1], match[2]) : new RegExp(value.value);
          case 'Map':
            return new Map(value.value);
          case 'Set':
            return new Set(value.value);
          default:
            return value;
        }
      }
      return value;
    });
  }

  /**
   * Simple compression using LZ-string-like algorithm
   */
  private static compress(data: string): string {
    // Simple run-length encoding for demonstration
    // In production, use a proper compression library like lz-string
    let compressed = '';
    let count = 1;
    let current = data[0];
    
    for (let i = 1; i < data.length; i++) {
      if (data[i] === current && count < 255) {
        count++;
      } else {
        compressed += count > 1 ? `${count}${current}` : current;
        current = data[i];
        count = 1;
      }
    }
    
    compressed += count > 1 ? `${count}${current}` : current;
    
    // Add compression marker
    return `__COMPRESSED__${compressed}`;
  }

  /**
   * Decompress data
   */
  private static decompress(data: string): string {
    if (!this.isCompressed(data)) {
      return data;
    }
    
    // Remove compression marker
    const compressed = data.replace('__COMPRESSED__', '');
    
    // Simple run-length decoding
    let decompressed = '';
    let i = 0;
    
    while (i < compressed.length) {
      const char = compressed[i];
      
      if (i + 1 < compressed.length && /\\d/.test(char)) {
        const count = parseInt(char);
        const repeatChar = compressed[i + 1];
        decompressed += repeatChar.repeat(count);
        i += 2;
      } else {
        decompressed += char;
        i++;
      }
    }
    
    return decompressed;
  }

  /**
   * Check if data is compressed
   */
  private static isCompressed(data: string): boolean {
    return data.startsWith('__COMPRESSED__');
  }

  /**
   * Generate checksum for data integrity
   */
  private static generateChecksum(data: string): string {
    let hash = 0;
    
    for (let i = 0; i < data.length; i++) {
      const char = data.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    
    return Math.abs(hash).toString(36);
  }

  /**
   * Check version compatibility
   */
  private static isVersionCompatible(version: string): boolean {
    const [major, minor] = version.split('.').map(Number);
    const [currentMajor, currentMinor] = this.VERSION.split('.').map(Number);
    
    // Same major version is compatible
    // Higher minor versions are backward compatible
    return major === currentMajor && minor <= currentMinor;
  }
}

// Export utility functions
export const {
  serialize,
  deserialize,
  clone,
  equals,
  getSize
} = StateSerializer;

// State diff utilities
export class StateDiffer {
  /**
   * Generate a diff between two states
   */
  static diff(oldState: BiteBaseState, newState: BiteBaseState): StateDiff {
    const changes: StateChange[] = [];
    
    this.diffObject(oldState, newState, '', changes);
    
    return {
      changes,
      timestamp: new Date(),
      oldChecksum: StateSerializer.serialize(oldState).checksum,
      newChecksum: StateSerializer.serialize(newState).checksum
    };
  }

  /**
   * Apply a diff to a state
   */
  static applyDiff(state: BiteBaseState, diff: StateDiff): BiteBaseState {
    const cloned = StateSerializer.clone(state);
    
    for (const change of diff.changes) {
      this.applyChange(cloned, change);
    }
    
    return cloned;
  }

  private static diffObject(oldObj: any, newObj: any, path: string, changes: StateChange[]) {
    const oldKeys = new Set(Object.keys(oldObj || {}));
    const newKeys = new Set(Object.keys(newObj || {}));
    const allKeys = new Set([...oldKeys, ...newKeys]);
    
    for (const key of allKeys) {
      const currentPath = path ? `${path}.${key}` : key;
      const oldValue = oldObj?.[key];
      const newValue = newObj?.[key];
      
      if (!oldKeys.has(key)) {
        // Added
        changes.push({
          type: 'add',
          path: currentPath,
          value: newValue
        });
      } else if (!newKeys.has(key)) {
        // Removed
        changes.push({
          type: 'remove',
          path: currentPath,
          oldValue
        });
      } else if (this.isPrimitive(oldValue) || this.isPrimitive(newValue)) {
        // Changed primitive
        if (oldValue !== newValue) {
          changes.push({
            type: 'change',
            path: currentPath,
            oldValue,
            value: newValue
          });
        }
      } else {
        // Recurse into objects
        this.diffObject(oldValue, newValue, currentPath, changes);
      }
    }
  }

  private static applyChange(obj: any, change: StateChange) {
    const pathParts = change.path.split('.');
    const lastKey = pathParts.pop()!;
    
    let current = obj;
    for (const part of pathParts) {
      if (!(part in current)) {
        current[part] = {};
      }
      current = current[part];
    }
    
    switch (change.type) {
      case 'add':
      case 'change':
        current[lastKey] = change.value;
        break;
      case 'remove':
        delete current[lastKey];
        break;
    }
  }

  private static isPrimitive(value: any): boolean {
    return value === null || 
           typeof value === 'string' || 
           typeof value === 'number' || 
           typeof value === 'boolean' || 
           value instanceof Date;
  }
}

// Types for state diffing
export interface StateDiff {
  changes: StateChange[];
  timestamp: Date;
  oldChecksum: string;
  newChecksum: string;
}

export interface StateChange {
  type: 'add' | 'remove' | 'change';
  path: string;
  value?: any;
  oldValue?: any;
}