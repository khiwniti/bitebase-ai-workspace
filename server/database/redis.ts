import Redis from 'ioredis';
import { redisConfig } from './config';

class RedisDatabase {
  private client: Redis;
  private isConnected: boolean = false;

  constructor() {
    this.client = new Redis(redisConfig);
    this.setupEventHandlers();
  }

  private setupEventHandlers() {
    this.client.on('connect', () => {
      console.log('🔴 Redis connecting...');
    });

    this.client.on('ready', () => {
      this.isConnected = true;
      console.log('✅ Redis connected successfully');
      console.log(`🔴 Redis host: ${redisConfig.host}:${redisConfig.port}`);
      console.log(`🔴 Redis database: ${redisConfig.db}`);
    });

    this.client.on('error', (error) => {
      console.error('❌ Redis connection error:', error);
      this.isConnected = false;
    });

    this.client.on('close', () => {
      console.log('👋 Redis connection closed');
      this.isConnected = false;
    });

    this.client.on('reconnecting', (delay) => {
      console.log(`🔄 Redis reconnecting in ${delay}ms...`);
    });
  }

  async connect(): Promise<void> {
    try {
      if (!this.isConnected) {
        await this.client.connect();
      }
    } catch (error) {
      console.error('❌ Failed to connect to Redis:', error);
      throw error;
    }
  }

  async disconnect(): Promise<void> {
    try {
      await this.client.quit();
      this.isConnected = false;
      console.log('👋 Redis disconnected');
    } catch (error) {
      console.error('❌ Error disconnecting from Redis:', error);
      throw error;
    }
  }

  // Session management methods
  async setSession(sessionId: string, data: any, ttl: number = 86400): Promise<void> {
    try {
      const key = `session:${sessionId}`;
      await this.client.setex(key, ttl, JSON.stringify(data));
    } catch (error) {
      console.error('❌ Error setting session:', error);
      throw error;
    }
  }

  async getSession(sessionId: string): Promise<any | null> {
    try {
      const key = `session:${sessionId}`;
      const data = await this.client.get(key);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('❌ Error getting session:', error);
      throw error;
    }
  }

  async deleteSession(sessionId: string): Promise<void> {
    try {
      const key = `session:${sessionId}`;
      await this.client.del(key);
    } catch (error) {
      console.error('❌ Error deleting session:', error);
      throw error;
    }
  }

  async extendSession(sessionId: string, ttl: number = 86400): Promise<void> {
    try {
      const key = `session:${sessionId}`;
      await this.client.expire(key, ttl);
    } catch (error) {
      console.error('❌ Error extending session:', error);
      throw error;
    }
  }

  // Real-time state caching methods
  async setState(stateId: string, state: any, ttl: number = 3600): Promise<void> {
    try {
      const key = `state:${stateId}`;
      await this.client.setex(key, ttl, JSON.stringify(state));
    } catch (error) {
      console.error('❌ Error setting state:', error);
      throw error;
    }
  }

  async getState(stateId: string): Promise<any | null> {
    try {
      const key = `state:${stateId}`;
      const data = await this.client.get(key);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('❌ Error getting state:', error);
      throw error;
    }
  }

  async deleteState(stateId: string): Promise<void> {
    try {
      const key = `state:${stateId}`;
      await this.client.del(key);
    } catch (error) {
      console.error('❌ Error deleting state:', error);
      throw error;
    }
  }

  // Collaboration presence methods
  async setUserPresence(sessionId: string, userId: string, presence: any, ttl: number = 300): Promise<void> {
    try {
      const key = `presence:${sessionId}:${userId}`;
      await this.client.setex(key, ttl, JSON.stringify(presence));
    } catch (error) {
      console.error('❌ Error setting user presence:', error);
      throw error;
    }
  }

  async getUserPresence(sessionId: string, userId: string): Promise<any | null> {
    try {
      const key = `presence:${sessionId}:${userId}`;
      const data = await this.client.get(key);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('❌ Error getting user presence:', error);
      throw error;
    }
  }

  async getSessionPresence(sessionId: string): Promise<any[]> {
    try {
      const pattern = `presence:${sessionId}:*`;
      const keys = await this.client.keys(pattern);
      
      if (keys.length === 0) return [];
      
      const values = await this.client.mget(keys);
      return values
        .filter(value => value !== null)
        .map(value => JSON.parse(value!));
    } catch (error) {
      console.error('❌ Error getting session presence:', error);
      throw error;
    }
  }

  async removeUserPresence(sessionId: string, userId: string): Promise<void> {
    try {
      const key = `presence:${sessionId}:${userId}`;
      await this.client.del(key);
    } catch (error) {
      console.error('❌ Error removing user presence:', error);
      throw error;
    }
  }

  // Cache methods for analytics and data
  async setCache(key: string, data: any, ttl: number = 3600): Promise<void> {
    try {
      const cacheKey = `cache:${key}`;
      await this.client.setex(cacheKey, ttl, JSON.stringify(data));
    } catch (error) {
      console.error('❌ Error setting cache:', error);
      throw error;
    }
  }

  async getCache(key: string): Promise<any | null> {
    try {
      const cacheKey = `cache:${key}`;
      const data = await this.client.get(cacheKey);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('❌ Error getting cache:', error);
      throw error;
    }
  }

  async deleteCache(key: string): Promise<void> {
    try {
      const cacheKey = `cache:${key}`;
      await this.client.del(cacheKey);
    } catch (error) {
      console.error('❌ Error deleting cache:', error);
      throw error;
    }
  }

  async clearCachePattern(pattern: string): Promise<void> {
    try {
      const keys = await this.client.keys(`cache:${pattern}`);
      if (keys.length > 0) {
        await this.client.del(...keys);
      }
    } catch (error) {
      console.error('❌ Error clearing cache pattern:', error);
      throw error;
    }
  }

  // Pub/Sub methods for real-time updates
  async publish(channel: string, message: any): Promise<void> {
    try {
      await this.client.publish(channel, JSON.stringify(message));
    } catch (error) {
      console.error('❌ Error publishing message:', error);
      throw error;
    }
  }

  async subscribe(channel: string, callback: (message: any) => void): Promise<void> {
    try {
      const subscriber = this.client.duplicate();
      await subscriber.subscribe(channel);
      
      subscriber.on('message', (receivedChannel, message) => {
        if (receivedChannel === channel) {
          try {
            const parsedMessage = JSON.parse(message);
            callback(parsedMessage);
          } catch (error) {
            console.error('❌ Error parsing subscribed message:', error);
          }
        }
      });
    } catch (error) {
      console.error('❌ Error subscribing to channel:', error);
      throw error;
    }
  }

  // Health check method
  async healthCheck(): Promise<{ status: string; details: any }> {
    try {
      const start = Date.now();
      await this.client.ping();
      const latency = Date.now() - start;
      
      const info = await this.client.info('server');
      const memory = await this.client.info('memory');
      
      return {
        status: 'healthy',
        details: {
          latency: `${latency}ms`,
          connected: this.isConnected,
          server: this.parseRedisInfo(info),
          memory: this.parseRedisInfo(memory)
        }
      };
    } catch (error) {
      return {
        status: 'unhealthy',
        details: {
          error: error instanceof Error ? error.message : 'Unknown error',
          connected: this.isConnected
        }
      };
    }
  }

  private parseRedisInfo(info: string): Record<string, string> {
    const result: Record<string, string> = {};
    info.split('\r\n').forEach(line => {
      if (line && !line.startsWith('#')) {
        const [key, value] = line.split(':');
        if (key && value) {
          result[key] = value;
        }
      }
    });
    return result;
  }

  // Utility methods
  async flushAll(): Promise<void> {
    if (process.env.NODE_ENV !== 'production') {
      await this.client.flushall();
      console.log('🧹 Redis cache cleared (development only)');
    } else {
      console.warn('⚠️  Cannot flush Redis in production');
    }
  }

  get isHealthy(): boolean {
    return this.isConnected;
  }

  get rawClient(): Redis {
    return this.client;
  }
}

// Create singleton instance
export const redis = new RedisDatabase();