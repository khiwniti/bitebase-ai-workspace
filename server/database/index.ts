import { postgres } from './postgres';
import { redis } from './redis';
import { migrationManager } from './migrations';
import { seeder } from './seeders';

export class DatabaseManager {
  private isInitialized: boolean = false;

  async initialize(): Promise<void> {
    if (this.isInitialized) {
      console.log('📊 Database already initialized');
      return;
    }

    console.log('🚀 Initializing database connections...');

    try {
      // Connect to PostgreSQL
      await postgres.connect();

      // Connect to Redis
      await redis.connect();

      // Run database migrations
      await migrationManager.runMigrations();

      // Seed database with sample data in development
      if (process.env.NODE_ENV === 'development') {
        await seeder.seedAll();
        await this.seedDefaultUsers();
      }

      this.isInitialized = true;
      console.log('✅ Database initialization completed successfully');

      // Setup cleanup handlers
      this.setupCleanupHandlers();

    } catch (error) {
      console.error('❌ Database initialization failed:', error);
      throw error;
    }
  }

  async healthCheck(): Promise<{
    status: string;
    databases: {
      postgres: any;
      redis: any;
    };
  }> {
    const postgresHealth = await postgres.healthCheck();
    const redisHealth = await redis.healthCheck();

    const overallStatus = 
      postgresHealth.status === 'healthy' && redisHealth.status === 'healthy'
        ? 'healthy'
        : 'unhealthy';

    return {
      status: overallStatus,
      databases: {
        postgres: postgresHealth,
        redis: redisHealth
      }
    };
  }

  async shutdown(): Promise<void> {
    console.log('🔄 Shutting down database connections...');

    try {
      await Promise.all([
        postgres.disconnect(),
        redis.disconnect()
      ]);

      this.isInitialized = false;
      console.log('✅ Database connections closed successfully');
    } catch (error) {
      console.error('❌ Error during database shutdown:', error);
      throw error;
    }
  }

  private setupCleanupHandlers(): void {
    // Graceful shutdown handlers
    const cleanup = async () => {
      try {
        await this.shutdown();
        process.exit(0);
      } catch (error) {
        console.error('❌ Error during cleanup:', error);
        process.exit(1);
      }
    };

    process.on('SIGTERM', cleanup);
    process.on('SIGINT', cleanup);
    process.on('SIGUSR2', cleanup); // For nodemon

    // Handle uncaught exceptions
    process.on('uncaughtException', async (error) => {
      console.error('❌ Uncaught exception:', error);
      await this.shutdown();
      process.exit(1);
    });

    process.on('unhandledRejection', async (reason, promise) => {
      console.error('❌ Unhandled rejection at:', promise, 'reason:', reason);
      await this.shutdown();
      process.exit(1);
    });
  }

  // Utility methods
  get isReady(): boolean {
    return this.isInitialized && postgres.isHealthy && redis.isHealthy;
  }

  get postgres() {
    return postgres;
  }

  get redis() {
    return redis;
  }

  get migrations() {
    return migrationManager;
  }

  private async seedDefaultUsers(): Promise<void> {
    try {
      const { userRepository } = await import('../models/repositories');
      
      // Check if admin user already exists
      const existingAdmin = await userRepository.findByEmail('admin@bitebase.com');
      if (existingAdmin) {
        console.log('📊 Default users already exist, skipping user seeding');
        return;
      }

      console.log('👤 Seeding default users...');

      // Create admin user
      await userRepository.create({
        email: 'admin@bitebase.com',
        password: 'admin123456',
        name: 'BiteBase Admin',
        role: 'ADMIN' as any
      });

      // Create analyst user
      await userRepository.create({
        email: 'analyst@bitebase.com',
        password: 'analyst123456',
        name: 'BiteBase Analyst',
        role: 'ANALYST' as any
      });

      // Create viewer user
      await userRepository.create({
        email: 'viewer@bitebase.com',
        password: 'viewer123456',
        name: 'BiteBase Viewer',
        role: 'VIEWER' as any
      });

      console.log('✅ Default users seeded successfully');
      console.log('   Admin: admin@bitebase.com / admin123456');
      console.log('   Analyst: analyst@bitebase.com / analyst123456');
      console.log('   Viewer: viewer@bitebase.com / viewer123456');
    } catch (error) {
      console.error('❌ Error seeding default users:', error);
    }
  }
}

// Create singleton instance
export const database = new DatabaseManager();

// Export individual database instances for direct access
export { postgres, redis, migrationManager, seeder };

// Export types
export type { Migration } from './migrations';