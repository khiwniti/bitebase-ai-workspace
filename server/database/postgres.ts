import { Pool, PoolClient, QueryResult, QueryResultRow } from 'pg';
import { postgresConfig } from './config';

class PostgresDatabase {
  private pool: Pool;
  private isConnected: boolean = false;

  constructor() {
    this.pool = new Pool(postgresConfig);
    this.setupEventHandlers();
  }

  private setupEventHandlers() {
    // Handle pool errors
    this.pool.on('error', (err) => {
      console.error('PostgreSQL pool error:', err);
    });

    // Handle client connections
    this.pool.on('connect', (client) => {
      console.log('📊 New PostgreSQL client connected');
    });

    // Handle client removal
    this.pool.on('remove', (client) => {
      console.log('📊 PostgreSQL client removed');
    });
  }

  async connect(): Promise<void> {
    try {
      // Test the connection
      const client = await this.pool.connect();
      
      // Check if TimescaleDB extension is available
      const result = await client.query(
        "SELECT EXISTS(SELECT 1 FROM pg_extension WHERE extname = 'timescaledb')"
      );
      
      const hasTimescaleDB = result.rows[0].exists;
      
      if (hasTimescaleDB) {
        console.log('✅ TimescaleDB extension detected');
      } else {
        console.log('⚠️  TimescaleDB extension not found - time-series features will be limited');
      }
      
      client.release();
      this.isConnected = true;
      
      console.log('✅ PostgreSQL database connected successfully');
      console.log(`📊 Database: ${postgresConfig.database}`);
      console.log(`🏊 Pool size: ${postgresConfig.min}-${postgresConfig.max} connections`);
      
    } catch (error) {
      console.error('❌ Failed to connect to PostgreSQL:', error);
      throw error;
    }
  }

  async disconnect(): Promise<void> {
    try {
      await this.pool.end();
      this.isConnected = false;
      console.log('👋 PostgreSQL database disconnected');
    } catch (error) {
      console.error('❌ Error disconnecting from PostgreSQL:', error);
      throw error;
    }
  }

  async query<T extends QueryResultRow = any>(text: string, params?: any[]): Promise<QueryResult<T>> {
    if (!this.isConnected) {
      throw new Error('Database not connected');
    }

    const start = Date.now();
    
    try {
      const result = await this.pool.query<T>(text, params);
      const duration = Date.now() - start;
      
      // Log slow queries (> 1000ms)
      if (duration > 1000) {
        console.warn(`🐌 Slow query (${duration}ms):`, text.substring(0, 100));
      }
      
      return result;
    } catch (error) {
      console.error('❌ Database query error:', error);
      console.error('Query:', text);
      console.error('Params:', params);
      throw error;
    }
  }

  async getClient(): Promise<PoolClient> {
    if (!this.isConnected) {
      throw new Error('Database not connected');
    }
    return this.pool.connect();
  }

  async transaction<T>(callback: (client: PoolClient) => Promise<T>): Promise<T> {
    const client = await this.getClient();
    
    try {
      await client.query('BEGIN');
      const result = await callback(client);
      await client.query('COMMIT');
      return result;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  // Health check method
  async healthCheck(): Promise<{ status: string; details: any }> {
    try {
      const result = await this.query('SELECT NOW() as current_time, version() as version');
      const poolInfo = {
        totalCount: this.pool.totalCount,
        idleCount: this.pool.idleCount,
        waitingCount: this.pool.waitingCount
      };

      return {
        status: 'healthy',
        details: {
          currentTime: result.rows[0].current_time,
          version: result.rows[0].version,
          pool: poolInfo,
          connected: this.isConnected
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

  // Utility methods for common operations
  async tableExists(tableName: string): Promise<boolean> {
    const result = await this.query(
      `SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name = $1
      )`,
      [tableName]
    );
    return result.rows[0].exists;
  }

  async createTimescaleHypertable(tableName: string, timeColumn: string = 'created_at'): Promise<void> {
    try {
      // Check if TimescaleDB is available
      const hasTimescaleDB = await this.query(
        "SELECT EXISTS(SELECT 1 FROM pg_extension WHERE extname = 'timescaledb')"
      );

      if (!hasTimescaleDB.rows[0].exists) {
        console.log(`⚠️  Skipping hypertable creation for ${tableName} - TimescaleDB not available`);
        return;
      }

      // Create hypertable
      await this.query(
        `SELECT create_hypertable($1, $2, if_not_exists => TRUE)`,
        [tableName, timeColumn]
      );
      
      console.log(`✅ Created TimescaleDB hypertable: ${tableName}`);
    } catch (error) {
      console.error(`❌ Failed to create hypertable for ${tableName}:`, error);
      // Don't throw - table can still function without hypertable
    }
  }

  get isHealthy(): boolean {
    return this.isConnected;
  }

  get poolStats() {
    return {
      totalCount: this.pool.totalCount,
      idleCount: this.pool.idleCount,
      waitingCount: this.pool.waitingCount
    };
  }
}

// Create singleton instance
export const postgres = new PostgresDatabase();