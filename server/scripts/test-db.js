#!/usr/bin/env node

const { Client } = require('pg');
const Redis = require('ioredis');

async function testPostgreSQL() {
  console.log('🔍 Testing PostgreSQL connection...');
  
  const client = new Client({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432'),
    database: process.env.DB_NAME || 'bitebase_intelligence_dev',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'password',
  });

  try {
    await client.connect();
    
    // Test basic query
    const result = await client.query('SELECT NOW() as current_time, version() as version');
    console.log('✅ PostgreSQL connection successful');
    console.log(`📅 Current time: ${result.rows[0].current_time}`);
    
    // Check for TimescaleDB
    const timescaleResult = await client.query(
      "SELECT EXISTS(SELECT 1 FROM pg_extension WHERE extname = 'timescaledb')"
    );
    
    if (timescaleResult.rows[0].exists) {
      console.log('✅ TimescaleDB extension detected');
    } else {
      console.log('⚠️  TimescaleDB extension not found');
    }
    
    await client.end();
    return true;
  } catch (error) {
    console.error('❌ PostgreSQL connection failed:', error.message);
    return false;
  }
}

async function testRedis() {
  console.log('🔍 Testing Redis connection...');
  
  const redis = new Redis({
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379'),
    password: process.env.REDIS_PASSWORD || undefined,
    db: parseInt(process.env.REDIS_DB || '0'),
    lazyConnect: true,
  });

  try {
    await redis.connect();
    
    // Test basic operations
    await redis.set('test:connection', 'success');
    const result = await redis.get('test:connection');
    await redis.del('test:connection');
    
    if (result === 'success') {
      console.log('✅ Redis connection successful');
      
      // Get Redis info
      const info = await redis.info('server');
      const version = info.match(/redis_version:([^\r\n]+)/)?.[1];
      console.log(`📦 Redis version: ${version}`);
    }
    
    await redis.quit();
    return true;
  } catch (error) {
    console.error('❌ Redis connection failed:', error.message);
    return false;
  }
}

async function main() {
  console.log('🧪 Testing BiteBase Intelligence Database Connections...\n');
  
  // Load environment variables
  require('dotenv').config();
  
  const postgresOk = await testPostgreSQL();
  console.log('');
  const redisOk = await testRedis();
  
  console.log('\n📊 Test Results:');
  console.log(`PostgreSQL: ${postgresOk ? '✅ PASS' : '❌ FAIL'}`);
  console.log(`Redis: ${redisOk ? '✅ PASS' : '❌ FAIL'}`);
  
  if (postgresOk && redisOk) {
    console.log('\n🎉 All database connections are working!');
    console.log('🚀 Ready to run migrations and start the server.');
  } else {
    console.log('\n⚠️  Some database connections failed.');
    console.log('💡 Run setup script: npm run db:setup');
  }
}

main().catch(console.error);