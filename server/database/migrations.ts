import { postgres } from './postgres';
import { PoolClient } from 'pg';

export interface Migration {
  id: string;
  name: string;
  up: (client: PoolClient) => Promise<void>;
  down: (client: PoolClient) => Promise<void>;
}

class MigrationManager {
  private migrations: Migration[] = [];

  constructor() {
    this.loadMigrations();
  }

  private loadMigrations() {
    // Migration 001: Create migrations table
    this.migrations.push({
      id: '001',
      name: 'create_migrations_table',
      up: async (client: PoolClient) => {
        await client.query(`
          CREATE TABLE IF NOT EXISTS migrations (
            id VARCHAR(255) PRIMARY KEY,
            name VARCHAR(255) NOT NULL,
            executed_at TIMESTAMPTZ DEFAULT NOW()
          )
        `);
      },
      down: async (client: PoolClient) => {
        await client.query('DROP TABLE IF EXISTS migrations');
      }
    });

    // Migration 002: Create users table
    this.migrations.push({
      id: '002',
      name: 'create_users_table',
      up: async (client: PoolClient) => {
        await client.query(`
          CREATE TABLE IF NOT EXISTS users (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            email VARCHAR(255) UNIQUE NOT NULL,
            name VARCHAR(255),
            password_hash VARCHAR(255),
            role VARCHAR(50) DEFAULT 'VIEWER' CHECK (role IN ('ADMIN', 'ANALYST', 'VIEWER')),
            created_at TIMESTAMPTZ DEFAULT NOW(),
            updated_at TIMESTAMPTZ DEFAULT NOW()
          )
        `);

        // Create indexes
        await client.query('CREATE INDEX IF NOT EXISTS idx_users_email ON users(email)');
        await client.query('CREATE INDEX IF NOT EXISTS idx_users_role ON users(role)');
      },
      down: async (client: PoolClient) => {
        await client.query('DROP TABLE IF EXISTS users CASCADE');
      }
    });

    // Migration 003: Create restaurants table
    this.migrations.push({
      id: '003',
      name: 'create_restaurants_table',
      up: async (client: PoolClient) => {
        await client.query(`
          CREATE TABLE IF NOT EXISTS restaurants (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            name VARCHAR(255) NOT NULL,
            cuisine_types TEXT[] DEFAULT '{}',
            address TEXT,
            district VARCHAR(100),
            coordinates POINT,
            phone VARCHAR(50),
            operating_hours JSONB,
            delivery_platforms TEXT[] DEFAULT '{}',
            created_at TIMESTAMPTZ DEFAULT NOW(),
            updated_at TIMESTAMPTZ DEFAULT NOW()
          )
        `);

        // Create indexes
        await client.query('CREATE INDEX IF NOT EXISTS idx_restaurants_name ON restaurants(name)');
        await client.query('CREATE INDEX IF NOT EXISTS idx_restaurants_district ON restaurants(district)');
        await client.query('CREATE INDEX IF NOT EXISTS idx_restaurants_cuisine_types ON restaurants USING GIN(cuisine_types)');
        await client.query('CREATE INDEX IF NOT EXISTS idx_restaurants_delivery_platforms ON restaurants USING GIN(delivery_platforms)');
        
        // Spatial index for coordinates
        await client.query('CREATE INDEX IF NOT EXISTS idx_restaurants_coordinates ON restaurants USING GIST(coordinates)');
      },
      down: async (client: PoolClient) => {
        await client.query('DROP TABLE IF EXISTS restaurants CASCADE');
      }
    });

    // Migration 004: Create menu_items table
    this.migrations.push({
      id: '004',
      name: 'create_menu_items_table',
      up: async (client: PoolClient) => {
        await client.query(`
          CREATE TABLE IF NOT EXISTS menu_items (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            restaurant_id UUID NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
            canonical_name VARCHAR(255) NOT NULL,
            raw_names JSONB DEFAULT '{}',
            category VARCHAR(100),
            subcategory VARCHAR(100),
            base_price DECIMAL(10,2),
            cost DECIMAL(10,2),
            description TEXT,
            ingredients TEXT[] DEFAULT '{}',
            allergens TEXT[] DEFAULT '{}',
            created_at TIMESTAMPTZ DEFAULT NOW()
          )
        `);

        // Create indexes
        await client.query('CREATE INDEX IF NOT EXISTS idx_menu_items_restaurant_id ON menu_items(restaurant_id)');
        await client.query('CREATE INDEX IF NOT EXISTS idx_menu_items_canonical_name ON menu_items(canonical_name)');
        await client.query('CREATE INDEX IF NOT EXISTS idx_menu_items_category ON menu_items(category)');
        await client.query('CREATE INDEX IF NOT EXISTS idx_menu_items_ingredients ON menu_items USING GIN(ingredients)');
        await client.query('CREATE INDEX IF NOT EXISTS idx_menu_items_allergens ON menu_items USING GIN(allergens)');
      },
      down: async (client: PoolClient) => {
        await client.query('DROP TABLE IF EXISTS menu_items CASCADE');
      }
    });

    // Migration 005: Create transactions table (time-series)
    this.migrations.push({
      id: '005',
      name: 'create_transactions_table',
      up: async (client: PoolClient) => {
        await client.query(`
          CREATE TABLE IF NOT EXISTS transactions (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            restaurant_id UUID NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
            menu_item_id UUID NOT NULL REFERENCES menu_items(id) ON DELETE CASCADE,
            order_timestamp TIMESTAMPTZ NOT NULL,
            quantity INTEGER NOT NULL CHECK (quantity > 0),
            unit_price DECIMAL(10,2) NOT NULL CHECK (unit_price >= 0),
            total_amount DECIMAL(10,2) NOT NULL CHECK (total_amount >= 0),
            channel VARCHAR(50) NOT NULL CHECK (channel IN ('DELIVERY', 'DINE_IN', 'TAKEOUT')),
            platform VARCHAR(100),
            customer_segment VARCHAR(100),
            created_at TIMESTAMPTZ DEFAULT NOW()
          )
        `);

        // Create indexes
        await client.query('CREATE INDEX IF NOT EXISTS idx_transactions_restaurant_id ON transactions(restaurant_id)');
        await client.query('CREATE INDEX IF NOT EXISTS idx_transactions_menu_item_id ON transactions(menu_item_id)');
        await client.query('CREATE INDEX IF NOT EXISTS idx_transactions_order_timestamp ON transactions(order_timestamp)');
        await client.query('CREATE INDEX IF NOT EXISTS idx_transactions_channel ON transactions(channel)');
        await client.query('CREATE INDEX IF NOT EXISTS idx_transactions_platform ON transactions(platform)');
        
        // Composite indexes for analytics
        await client.query('CREATE INDEX IF NOT EXISTS idx_transactions_restaurant_timestamp ON transactions(restaurant_id, order_timestamp)');
        await client.query('CREATE INDEX IF NOT EXISTS idx_transactions_menu_timestamp ON transactions(menu_item_id, order_timestamp)');
      },
      down: async (client: PoolClient) => {
        await client.query('DROP TABLE IF EXISTS transactions CASCADE');
      }
    });

    // Migration 006: Create reviews table
    this.migrations.push({
      id: '006',
      name: 'create_reviews_table',
      up: async (client: PoolClient) => {
        await client.query(`
          CREATE TABLE IF NOT EXISTS reviews (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            restaurant_id UUID NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
            platform VARCHAR(100) NOT NULL,
            rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
            review_text TEXT,
            sentiment_score DECIMAL(3,2) CHECK (sentiment_score >= -1 AND sentiment_score <= 1),
            sentiment_label VARCHAR(50),
            review_date TIMESTAMPTZ,
            reviewer_id VARCHAR(255),
            created_at TIMESTAMPTZ DEFAULT NOW()
          )
        `);

        // Create indexes
        await client.query('CREATE INDEX IF NOT EXISTS idx_reviews_restaurant_id ON reviews(restaurant_id)');
        await client.query('CREATE INDEX IF NOT EXISTS idx_reviews_platform ON reviews(platform)');
        await client.query('CREATE INDEX IF NOT EXISTS idx_reviews_rating ON reviews(rating)');
        await client.query('CREATE INDEX IF NOT EXISTS idx_reviews_review_date ON reviews(review_date)');
        await client.query('CREATE INDEX IF NOT EXISTS idx_reviews_sentiment_score ON reviews(sentiment_score)');
        
        // Composite indexes
        await client.query('CREATE INDEX IF NOT EXISTS idx_reviews_restaurant_date ON reviews(restaurant_id, review_date)');
        await client.query('CREATE INDEX IF NOT EXISTS idx_reviews_platform_date ON reviews(platform, review_date)');
      },
      down: async (client: PoolClient) => {
        await client.query('DROP TABLE IF EXISTS reviews CASCADE');
      }
    });

    // Migration 007: Create session_states table
    this.migrations.push({
      id: '007',
      name: 'create_session_states_table',
      up: async (client: PoolClient) => {
        await client.query(`
          CREATE TABLE IF NOT EXISTS session_states (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            session_id UUID NOT NULL,
            version INTEGER NOT NULL,
            state_data JSONB NOT NULL,
            snapshot_url TEXT,
            created_by UUID REFERENCES users(id) ON DELETE SET NULL,
            created_at TIMESTAMPTZ DEFAULT NOW(),
            expires_at TIMESTAMPTZ,
            UNIQUE(session_id, version)
          )
        `);

        // Create indexes
        await client.query('CREATE INDEX IF NOT EXISTS idx_session_states_session_id ON session_states(session_id)');
        await client.query('CREATE INDEX IF NOT EXISTS idx_session_states_created_by ON session_states(created_by)');
        await client.query('CREATE INDEX IF NOT EXISTS idx_session_states_expires_at ON session_states(expires_at)');
        
        // GIN index for JSONB queries
        await client.query('CREATE INDEX IF NOT EXISTS idx_session_states_state_data ON session_states USING GIN(state_data)');
      },
      down: async (client: PoolClient) => {
        await client.query('DROP TABLE IF EXISTS session_states CASCADE');
      }
    });

    // Migration 008: Create analytics_results table
    this.migrations.push({
      id: '008',
      name: 'create_analytics_results_table',
      up: async (client: PoolClient) => {
        await client.query(`
          CREATE TABLE IF NOT EXISTS analytics_results (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            type VARCHAR(100) NOT NULL CHECK (type IN (
              'REVENUE_TREND', 'MENU_PERFORMANCE', 'CUSTOMER_SEGMENTATION',
              'GEOGRAPHIC_ANALYSIS', 'SENTIMENT_ANALYSIS', 'COMPETITIVE_ANALYSIS'
            )),
            restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE,
            data JSONB NOT NULL,
            metadata JSONB DEFAULT '{}',
            created_at TIMESTAMPTZ DEFAULT NOW(),
            expires_at TIMESTAMPTZ
          )
        `);

        // Create indexes
        await client.query('CREATE INDEX IF NOT EXISTS idx_analytics_results_type ON analytics_results(type)');
        await client.query('CREATE INDEX IF NOT EXISTS idx_analytics_results_restaurant_id ON analytics_results(restaurant_id)');
        await client.query('CREATE INDEX IF NOT EXISTS idx_analytics_results_created_at ON analytics_results(created_at)');
        await client.query('CREATE INDEX IF NOT EXISTS idx_analytics_results_expires_at ON analytics_results(expires_at)');
        
        // GIN indexes for JSONB queries
        await client.query('CREATE INDEX IF NOT EXISTS idx_analytics_results_data ON analytics_results USING GIN(data)');
        await client.query('CREATE INDEX IF NOT EXISTS idx_analytics_results_metadata ON analytics_results USING GIN(metadata)');
      },
      down: async (client: PoolClient) => {
        await client.query('DROP TABLE IF EXISTS analytics_results CASCADE');
      }
    });
  }

  async runMigrations(): Promise<void> {
    console.log('🔄 Running database migrations...');

    try {
      // Ensure migrations table exists
      await this.migrations[0].up(await postgres.getClient());

      // Get executed migrations
      const executedResult = await postgres.query(
        'SELECT id FROM migrations ORDER BY executed_at'
      );
      const executedMigrations = new Set(executedResult.rows.map(row => row.id));

      // Run pending migrations
      for (const migration of this.migrations.slice(1)) {
        if (!executedMigrations.has(migration.id)) {
          console.log(`📝 Running migration ${migration.id}: ${migration.name}`);
          
          await postgres.transaction(async (client) => {
            await migration.up(client);
            await client.query(
              'INSERT INTO migrations (id, name) VALUES ($1, $2)',
              [migration.id, migration.name]
            );
          });
          
          console.log(`✅ Migration ${migration.id} completed`);
        }
      }

      // Create TimescaleDB hypertables for time-series data
      await this.createHypertables();

      console.log('✅ All migrations completed successfully');
    } catch (error) {
      console.error('❌ Migration failed:', error);
      throw error;
    }
  }

  private async createHypertables(): Promise<void> {
    try {
      // Create hypertable for transactions (time-series data)
      await postgres.createTimescaleHypertable('transactions', 'order_timestamp');
      
      // Create hypertable for reviews (time-series data)
      await postgres.createTimescaleHypertable('reviews', 'review_date');
      
      // Create hypertable for session_states (time-series data)
      await postgres.createTimescaleHypertable('session_states', 'created_at');
      
      // Create hypertable for analytics_results (time-series data)
      await postgres.createTimescaleHypertable('analytics_results', 'created_at');
      
    } catch (error) {
      console.log('⚠️  TimescaleDB hypertables creation skipped:', error.message);
    }
  }

  async rollbackMigration(migrationId: string): Promise<void> {
    console.log(`🔄 Rolling back migration ${migrationId}...`);

    const migration = this.migrations.find(m => m.id === migrationId);
    if (!migration) {
      throw new Error(`Migration ${migrationId} not found`);
    }

    try {
      await postgres.transaction(async (client) => {
        await migration.down(client);
        await client.query('DELETE FROM migrations WHERE id = $1', [migrationId]);
      });
      
      console.log(`✅ Migration ${migrationId} rolled back successfully`);
    } catch (error) {
      console.error(`❌ Rollback failed for migration ${migrationId}:`, error);
      throw error;
    }
  }

  async getMigrationStatus(): Promise<any[]> {
    try {
      const executedResult = await postgres.query(
        'SELECT * FROM migrations ORDER BY executed_at'
      );
      const executedMigrations = new Set(executedResult.rows.map(row => row.id));

      return this.migrations.map(migration => ({
        id: migration.id,
        name: migration.name,
        executed: executedMigrations.has(migration.id),
        executedAt: executedResult.rows.find(row => row.id === migration.id)?.executed_at
      }));
    } catch (error) {
      console.error('❌ Error getting migration status:', error);
      return [];
    }
  }
}

export const migrationManager = new MigrationManager();