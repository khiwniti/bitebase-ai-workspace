# BiteBase Intelligence Database Infrastructure

This directory contains the complete database infrastructure for BiteBase Intelligence, including PostgreSQL with TimescaleDB for time-series data and Redis for session management and real-time state caching.

## Architecture Overview

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Application   │    │   PostgreSQL    │    │      Redis      │
│                 │    │  + TimescaleDB  │    │                 │
│                 │────│                 │    │                 │
│  - GraphQL API  │    │  - Restaurant   │    │  - Sessions     │
│  - WebSocket    │    │    Data         │    │  - State Cache  │
│  - Real-time    │    │  - Time-series  │    │  - Presence     │
│    Collaboration│    │    Analytics    │    │  - Pub/Sub      │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## Database Components

### PostgreSQL + TimescaleDB
- **Primary Database**: All persistent data storage
- **Time-series Data**: Transaction and analytics data with TimescaleDB hypertables
- **ACID Compliance**: Reliable data consistency for business-critical operations
- **Advanced Indexing**: Optimized for Bangkok F&B analytics queries

### Redis
- **Session Management**: User authentication and session state
- **Real-time Cache**: Fast access to frequently used data
- **Collaboration State**: Live synchronization between users
- **Pub/Sub**: Real-time notifications and updates

## Quick Start

### 1. Automated Setup (Recommended)

```bash
# Setup databases with Docker
npm run db:setup

# Test connections
npm run db:test

# Start the server (runs migrations automatically)
npm run server:dev
```

### 2. Manual Setup

```bash
# Install PostgreSQL with TimescaleDB
# Install Redis

# Create database
createdb bitebase_intelligence_dev

# Update .env with your credentials
# Start services and run server
npm run server:dev
```

## Database Schema

### Core Tables

#### `restaurants`
- Restaurant information for Bangkok F&B establishments
- Geographic data with spatial indexing
- Multi-platform delivery integration

#### `menu_items`
- Canonical menu item naming across platforms
- Ingredient and allergen tracking
- Cost and pricing analysis

#### `transactions` (TimescaleDB Hypertable)
- Time-series sales and transaction data
- Multi-channel tracking (delivery, dine-in, takeout)
- Real-time analytics support

#### `reviews` (TimescaleDB Hypertable)
- Multi-platform review aggregation
- Sentiment analysis and scoring
- Time-based trend analysis

#### `session_states`
- Real-time collaboration state
- Version control for shared sessions
- Cross-interface synchronization

#### `analytics_results`
- Cached analytics computations
- 4Ps framework analysis results
- Performance optimization

### Indexes and Optimization

- **Spatial Indexes**: Geographic queries for Bangkok districts
- **GIN Indexes**: JSONB and array field searches
- **Composite Indexes**: Multi-column analytics queries
- **TimescaleDB Compression**: Automatic time-series data compression

## Migration System

### Running Migrations

```bash
# Migrations run automatically on server start
npm run server:dev

# Or manually through the database manager
```

### Migration Structure

```typescript
interface Migration {
  id: string;           // Unique migration ID
  name: string;         // Descriptive name
  up: (client) => void; // Forward migration
  down: (client) => void; // Rollback migration
}
```

### Available Migrations

1. **001**: Create migrations table
2. **002**: Create users table with RBAC
3. **003**: Create restaurants table with spatial data
4. **004**: Create menu_items table with canonical naming
5. **005**: Create transactions table (TimescaleDB hypertable)
6. **006**: Create reviews table with sentiment analysis
7. **007**: Create session_states table for collaboration
8. **008**: Create analytics_results table for caching

## Connection Management

### PostgreSQL Connection Pool

```typescript
const pool = new Pool({
  min: 2,              // Minimum connections
  max: 20,             // Maximum connections
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000
});
```

### Redis Configuration

```typescript
const redis = new Redis({
  host: 'localhost',
  port: 6379,
  keyPrefix: 'bitebase:',
  lazyConnect: true,
  maxRetriesPerRequest: 3
});
```

## Data Access Patterns

### PostgreSQL Queries

```typescript
// Direct query
const result = await postgres.query('SELECT * FROM restaurants WHERE district = $1', ['Sukhumvit']);

// Transaction
await postgres.transaction(async (client) => {
  await client.query('INSERT INTO restaurants ...');
  await client.query('INSERT INTO menu_items ...');
});
```

### Redis Operations

```typescript
// Session management
await redis.setSession('session-123', userData, 86400);
const session = await redis.getSession('session-123');

// State caching
await redis.setState('workspace-456', workspaceState, 3600);
const state = await redis.getState('workspace-456');

// Real-time presence
await redis.setUserPresence('session-123', 'user-456', presenceData);
```

## Performance Optimization

### TimescaleDB Features

- **Hypertables**: Automatic partitioning for time-series data
- **Compression**: Automatic compression for older data
- **Continuous Aggregates**: Pre-computed analytics views
- **Data Retention**: Automatic cleanup of old data

### Redis Optimization

- **Key Expiration**: Automatic cleanup of temporary data
- **Memory Optimization**: Efficient data structures
- **Pub/Sub**: Real-time event distribution
- **Pipeline**: Batch operations for better performance

## Monitoring and Health Checks

### Database Health

```bash
# Test all connections
npm run db:test

# Check health endpoint
curl http://localhost:4000/health
```

### Monitoring Queries

```sql
-- PostgreSQL connection stats
SELECT * FROM pg_stat_activity;

-- TimescaleDB hypertable info
SELECT * FROM timescaledb_information.hypertables;

-- Table sizes
SELECT schemaname, tablename, pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) as size
FROM pg_tables WHERE schemaname = 'public';
```

### Redis Monitoring

```bash
# Redis info
redis-cli info

# Memory usage
redis-cli info memory

# Connected clients
redis-cli info clients
```

## Backup and Recovery

### PostgreSQL Backup

```bash
# Full database backup
pg_dump bitebase_intelligence_dev > backup.sql

# Restore
psql bitebase_intelligence_dev < backup.sql
```

### Redis Backup

```bash
# Save current state
redis-cli BGSAVE

# Copy dump file
cp /var/lib/redis/dump.rdb backup/
```

## Development vs Production

### Development
- Local PostgreSQL and Redis instances
- Docker Compose for easy setup
- Relaxed connection limits
- Debug logging enabled

### Production
- Managed database services (AWS RDS, ElastiCache)
- SSL/TLS encryption
- Connection pooling and monitoring
- Automated backups and failover

## Troubleshooting

### Common Issues

1. **Connection Refused**
   - Check if databases are running
   - Verify connection credentials
   - Check firewall settings

2. **Migration Failures**
   - Check database permissions
   - Verify TimescaleDB extension
   - Review migration logs

3. **Performance Issues**
   - Monitor connection pool usage
   - Check query execution plans
   - Review index usage

### Debug Commands

```bash
# Check PostgreSQL status
pg_isready -h localhost -p 5432

# Check Redis status
redis-cli ping

# View server logs
npm run server:dev

# Test specific connections
npm run db:test
```

## Security Considerations

- **Connection Encryption**: SSL/TLS for production
- **Access Control**: Role-based permissions
- **Input Validation**: Parameterized queries
- **Audit Logging**: Track data access and changes
- **Backup Encryption**: Secure backup storage

## Next Steps

- [ ] Set up database monitoring and alerting
- [ ] Implement automated backup strategies
- [ ] Add database performance optimization
- [ ] Set up read replicas for analytics
- [ ] Implement data archiving policies