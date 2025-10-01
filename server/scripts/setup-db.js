#!/usr/bin/env node

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🚀 Setting up BiteBase Intelligence Database...\n');

// Check if Docker is available
function checkDocker() {
  try {
    execSync('docker --version', { stdio: 'ignore' });
    return true;
  } catch (error) {
    return false;
  }
}

// Check if PostgreSQL is running locally
function checkPostgres() {
  try {
    execSync('pg_isready -h localhost -p 5432', { stdio: 'ignore' });
    return true;
  } catch (error) {
    return false;
  }
}

// Check if Redis is running locally
function checkRedis() {
  try {
    execSync('redis-cli ping', { stdio: 'ignore' });
    return true;
  } catch (error) {
    return false;
  }
}

// Setup with Docker Compose
function setupWithDocker() {
  console.log('🐳 Setting up databases with Docker...\n');
  
  const dockerCompose = `version: '3.8'

services:
  postgres:
    image: timescale/timescaledb:latest-pg15
    container_name: bitebase-postgres
    environment:
      POSTGRES_DB: bitebase_intelligence_dev
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: password
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 10s
      timeout: 5s
      retries: 5

  redis:
    image: redis:7-alpine
    container_name: bitebase-redis
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 10s
      timeout: 5s
      retries: 5

volumes:
  postgres_data:
  redis_data:
`;

  // Write docker-compose.yml
  fs.writeFileSync('docker-compose.yml', dockerCompose);
  console.log('✅ Created docker-compose.yml');

  try {
    // Start services
    console.log('🔄 Starting database services...');
    execSync('docker-compose up -d', { stdio: 'inherit' });
    
    console.log('⏳ Waiting for services to be ready...');
    execSync('docker-compose exec -T postgres pg_isready -U postgres', { stdio: 'ignore' });
    execSync('docker-compose exec -T redis redis-cli ping', { stdio: 'ignore' });
    
    console.log('✅ Database services are running!');
    return true;
  } catch (error) {
    console.error('❌ Failed to start Docker services:', error.message);
    return false;
  }
}

// Setup instructions for manual installation
function showManualInstructions() {
  console.log('📋 Manual Database Setup Instructions:\n');
  
  console.log('1. Install PostgreSQL with TimescaleDB:');
  console.log('   - Download from: https://www.postgresql.org/download/');
  console.log('   - Install TimescaleDB: https://docs.timescale.com/install/');
  console.log('   - Create database: createdb bitebase_intelligence_dev\n');
  
  console.log('2. Install Redis:');
  console.log('   - Download from: https://redis.io/download');
  console.log('   - Or use package manager: brew install redis (macOS) / apt install redis (Ubuntu)\n');
  
  console.log('3. Start services:');
  console.log('   - PostgreSQL: pg_ctl start (or service postgresql start)');
  console.log('   - Redis: redis-server\n');
  
  console.log('4. Update .env file with your database credentials\n');
}

// Main setup function
function main() {
  const hasDocker = checkDocker();
  const hasPostgres = checkPostgres();
  const hasRedis = checkRedis();

  console.log('🔍 Checking system requirements...');
  console.log(`Docker: ${hasDocker ? '✅' : '❌'}`);
  console.log(`PostgreSQL: ${hasPostgres ? '✅' : '❌'}`);
  console.log(`Redis: ${hasRedis ? '✅' : '❌'}\n`);

  if (hasPostgres && hasRedis) {
    console.log('✅ All databases are already running!');
    console.log('🚀 You can now start the server with: npm run server:dev\n');
    return;
  }

  if (hasDocker) {
    const success = setupWithDocker();
    if (success) {
      console.log('\n🎉 Database setup completed successfully!');
      console.log('🚀 You can now start the server with: npm run server:dev');
      console.log('📊 Access databases:');
      console.log('   - PostgreSQL: localhost:5432 (user: postgres, password: password)');
      console.log('   - Redis: localhost:6379\n');
      console.log('🛑 To stop databases: docker-compose down');
      console.log('🗑️  To remove data: docker-compose down -v\n');
    } else {
      showManualInstructions();
    }
  } else {
    console.log('🐳 Docker not found. Manual setup required.\n');
    showManualInstructions();
  }
}

// Run setup
main();