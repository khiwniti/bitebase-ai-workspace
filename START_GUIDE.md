# BiteBase Intelligence - Service Management Guide

This guide helps you start and manage all services for the BiteBase Intelligence platform.

## Quick Start

### Prerequisites
- Node.js 18+ installed
- Docker and Docker Compose installed
- Git installed

### 1. First-Time Setup
```bash
# Clone and setup the project
git clone <repository-url>
cd bitebase-ai-agent

# Complete environment setup
./start.sh setup
```

### 2. Start Development Environment
```bash
# Start all services (infrastructure + app)
npm run dev:full

# OR use the management script
./start.sh dev
```

### 3. Start Only Application (if services already running)
```bash
npm run dev:app
```

## Available npm Scripts

### Development Scripts
- `npm run dev` - Start Next.js frontend only
- `npm run dev:frontend` - Start Next.js frontend only
- `npm run dev:backend` - Start Express GraphQL server only
- `npm run dev:app` - Start both frontend and backend
- `npm run dev:full` - Start infrastructure + frontend + backend

### Infrastructure Scripts
- `npm run services:start` - Start Docker services (PostgreSQL, Redis)
- `npm run services:stop` - Stop Docker services
- `npm run services:restart` - Restart Docker services
- `npm run services:logs` - View Docker service logs

### Database Scripts
- `npm run db:setup` - Initialize database tables
- `npm run db:seed` - Populate with sample data
- `npm run db:reset` - Clear + migrate + seed database
- `npm run db:migrate` - Run database migrations

### Build Scripts
- `npm run build` - Build Next.js application
- `npm run build:full` - Build both frontend and backend
- `npm run start` - Start production Next.js server
- `npm run start:full` - Start complete production stack

### Testing Scripts
- `npm run test` - Run all tests
- `npm run test:watch` - Run tests in watch mode
- `npm run test:coverage` - Run tests with coverage
- `npm run test:e2e` - Run end-to-end tests

### Docker Scripts
- `npm run docker:dev:up` - Start development Docker services
- `npm run docker:dev:down` - Stop development Docker services
- `npm run docker:prod:up` - Start production Docker services

## Service Management Script

Use the `./start.sh` script for comprehensive service management:

```bash
./start.sh setup     # First-time environment setup
./start.sh dev       # Start development environment
./start.sh start     # Start infrastructure services only
./start.sh stop      # Stop infrastructure services
./start.sh restart   # Restart infrastructure services
./start.sh logs      # View service logs
./start.sh status    # Show service status
./start.sh clean     # Clean environment
./start.sh help      # Show help
```

## Service URLs

When all services are running:

### Application
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:4000
- **GraphQL Playground**: http://localhost:4000/graphql

### Infrastructure Management
- **Database Admin (Adminer)**: http://localhost:8080
- **Redis Admin**: http://localhost:8081

### Infrastructure Services
- **PostgreSQL**: localhost:5432
- **Redis**: localhost:6379

## Environment Variables

Copy `.env.example` to `.env` and configure:

```bash
cp .env.example .env
```

Key variables:
- `DATABASE_URL` - PostgreSQL connection string
- `REDIS_URL` - Redis connection string
- `JWT_SECRET` - JWT signing secret
- `NODE_ENV` - Environment (development/production)

## Troubleshooting

### Port Conflicts
If you encounter port conflicts:
1. Check running services: `./start.sh status`
2. Stop conflicting services
3. Update port configurations in `docker-compose.dev.yml`

### Database Connection Issues
```bash
# Reset database
npm run db:reset

# Check database status
./start.sh logs
```

### Permission Issues (Linux/Mac)
```bash
# Make script executable
chmod +x start.sh

# Fix Docker permissions
sudo usermod -aG docker $USER
```

### Clean Start
```bash
# Complete clean and restart
./start.sh clean
./start.sh setup
```

## Development Workflow

### Daily Development
1. Start services: `./start.sh dev`
2. Develop and test
3. Stop services: `./start.sh stop`

### Testing Changes
1. Run unit tests: `npm run test:watch`
2. Run integration tests: `npm run test:graphql`
3. Run e2e tests: `npm run test:e2e`

### Database Changes
1. Update migrations in `server/database/migrations/`
2. Run: `npm run db:migrate`
3. Update seeders if needed: `npm run db:seed`

## Production Deployment

### Build for Production
```bash
npm run build:full
```

### Start Production Services
```bash
# Using Docker Compose
npm run docker:prod:up

# OR manual start
npm run start:full
```

## Support

For issues and questions:
1. Check service logs: `./start.sh logs`
2. Check service status: `./start.sh status`
3. Try clean restart: `./start.sh clean && ./start.sh setup`