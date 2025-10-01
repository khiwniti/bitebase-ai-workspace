#!/bin/bash

# BiteBase Intelligence - Service Management Script
# This script helps manage all services for the BiteBase platform

set -e

PROJECT_NAME="BiteBase Intelligence"
COMPOSE_FILE="docker-compose.dev.yml"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Print colored output
print_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if Docker is running
check_docker() {
    if ! docker info >/dev/null 2>&1; then
        print_error "Docker is not running. Please start Docker and try again."
        exit 1
    fi
    print_success "Docker is running"
}

# Check if Docker Compose is available
check_docker_compose() {
    if command -v docker-compose >/dev/null 2>&1; then
        DOCKER_COMPOSE_CMD="docker-compose"
        print_success "Docker Compose is available"
    elif docker compose version >/dev/null 2>&1; then
        DOCKER_COMPOSE_CMD="docker compose"
        print_success "Docker Compose (plugin) is available"
    else
        print_warning "Docker Compose not found. Will use individual Docker commands as fallback."
        DOCKER_COMPOSE_CMD=""
        return 1
    fi
}

# Start infrastructure services
start_services() {
    print_info "Starting infrastructure services..."
    check_docker
    
    # Try to use Docker Compose, fallback to individual commands
    if check_docker_compose && [ -f "$COMPOSE_FILE" ]; then
        print_info "Using Docker Compose to start services..."
        if $DOCKER_COMPOSE_CMD -f $COMPOSE_FILE up -d 2>/dev/null; then
            print_success "Infrastructure services started with Docker Compose"
        else
            print_warning "Docker Compose failed, trying individual Docker commands..."
            start_services_individual
        fi
    else
        print_info "Using individual Docker commands to start services..."
        start_services_individual
    fi
    
    print_info "Waiting for services to be ready..."
    sleep 10
    
    print_info "Running database setup..."
    npm run db:setup || print_warning "Database setup failed - this is normal for first-time setup"
    
    print_success "Services are ready!"
    print_info "Available services:"
    echo "  - PostgreSQL: localhost:5432"
    echo "  - Redis: localhost:6379"
    echo "  - Adminer (DB Admin): http://localhost:8080"
    echo "  - Redis Commander: http://localhost:8081"
}

# Start services using individual Docker commands
start_services_individual() {
    # Create network if it doesn't exist
    docker network create bitebase-network 2>/dev/null || print_info "Network already exists"
    
    print_info "Starting PostgreSQL..."
    docker run -d --name bitebase-postgres-dev \
        -e POSTGRES_DB=bitebase_dev \
        -e POSTGRES_USER=postgres \
        -e POSTGRES_PASSWORD=postgres \
        -p 5432:5432 \
        --network bitebase-network \
        postgres:15-alpine 2>/dev/null || print_warning "PostgreSQL container already exists or failed to start"
    
    print_info "Starting Redis..."
    docker run -d --name bitebase-redis-dev \
        -p 6379:6379 \
        --network bitebase-network \
        redis:7-alpine 2>/dev/null || print_warning "Redis container already exists or failed to start"
    
    print_info "Starting Adminer..."
    docker run -d --name bitebase-adminer-dev \
        -p 8080:8080 \
        --network bitebase-network \
        adminer:4-standalone 2>/dev/null || print_warning "Adminer container already exists or failed to start"
    
    print_info "Starting Redis Commander..."
    docker run -d --name bitebase-redis-commander-dev \
        -e REDIS_HOSTS=local:bitebase-redis-dev:6379 \
        -p 8081:8081 \
        --network bitebase-network \
        rediscommander/redis-commander:latest 2>/dev/null || print_warning "Redis Commander container already exists or failed to start"
}

# Stop infrastructure services
stop_services() {
    print_info "Stopping infrastructure services..."
    
    # Try Docker Compose first
    if check_docker_compose && [ -f "$COMPOSE_FILE" ]; then
        $DOCKER_COMPOSE_CMD -f $COMPOSE_FILE down 2>/dev/null && print_success "Infrastructure services stopped with Docker Compose"
    fi
    
    # Stop individual containers as fallback/backup
    print_info "Stopping individual containers..."
    docker stop bitebase-postgres-dev bitebase-redis-dev bitebase-adminer-dev bitebase-redis-commander-dev 2>/dev/null || print_info "Some containers were not running"
    docker rm bitebase-postgres-dev bitebase-redis-dev bitebase-adminer-dev bitebase-redis-commander-dev 2>/dev/null || print_info "Some containers were already removed"
    
    print_success "Infrastructure services stopped"
}

# Restart infrastructure services
restart_services() {
    print_info "Restarting infrastructure services..."
    stop_services
    start_services
}

# Show service logs
show_logs() {
    if [ -f "$COMPOSE_FILE" ]; then
        docker-compose -f $COMPOSE_FILE logs -f
    else
        print_error "Docker Compose file not found: $COMPOSE_FILE"
        exit 1
    fi
}

# Show service status
show_status() {
    print_info "Service Status:"
    if [ -f "$COMPOSE_FILE" ]; then
        docker-compose -f $COMPOSE_FILE ps
    else
        print_warning "Docker Compose file not found: $COMPOSE_FILE"
    fi
    
    print_info "Node.js processes:"
    ps aux | grep -E "(node|npm|next)" | grep -v grep || echo "No Node.js processes running"
}

# Start development environment
start_dev() {
    print_info "Starting $PROJECT_NAME development environment..."
    
    # Start infrastructure
    start_services
    
    # Install dependencies if needed
    if [ ! -d "node_modules" ]; then
        print_info "Installing dependencies..."
        npm install
    fi
    
    # Start development servers
    print_info "Starting development servers..."
    print_info "Frontend will be available at: http://localhost:3000"
    print_info "Backend will be available at: http://localhost:4000"
    print_info "GraphQL Playground: http://localhost:4000/graphql"
    
    # Use concurrently to run both servers
    npm run dev:full
}

# Setup complete environment
setup_env() {
    print_info "Setting up $PROJECT_NAME development environment..."
    
    # Check prerequisites
    check_docker
    check_docker_compose
    
    # Install dependencies
    print_info "Installing dependencies..."
    npm install
    
    # Start services
    start_services
    
    # Setup database
    print_info "Setting up database..."
    npm run db:setup
    npm run db:seed
    
    print_success "Environment setup complete!"
    print_info "Run 'npm run dev:full' to start all services, or './start.sh dev' for development mode"
}

# Clean environment
clean_env() {
    print_info "Cleaning $PROJECT_NAME environment..."
    
    # Stop services
    stop_services
    
    # Clean build artifacts
    print_info "Removing build artifacts..."
    rm -rf .next dist node_modules/.cache
    
    # Remove Docker volumes (optional)
    read -p "Remove Docker volumes (this will delete all data)? [y/N]: " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        docker-compose -f $COMPOSE_FILE down -v
        print_warning "Docker volumes removed"
    fi
    
    print_success "Environment cleaned"
}

# Show help
show_help() {
    echo "BiteBase Intelligence - Service Management"
    echo ""
    echo "Usage: $0 [command]"
    echo ""
    echo "Commands:"
    echo "  start       Start infrastructure services (PostgreSQL, Redis)"
    echo "  stop        Stop infrastructure services"
    echo "  restart     Restart infrastructure services"
    echo "  logs        Show service logs"
    echo "  status      Show service status"
    echo "  dev         Start complete development environment"
    echo "  setup       Setup complete development environment"
    echo "  clean       Clean environment and optionally remove data"
    echo "  help        Show this help message"
    echo ""
    echo "Examples:"
    echo "  $0 setup       # First-time setup"
    echo "  $0 dev         # Start development environment"
    echo "  $0 start       # Start only infrastructure services"
    echo "  $0 logs        # Monitor service logs"
}

# Main script logic
case "${1:-help}" in
    start)
        start_services
        ;;
    stop)
        stop_services
        ;;
    restart)
        restart_services
        ;;
    logs)
        show_logs
        ;;
    status)
        show_status
        ;;
    dev)
        start_dev
        ;;
    setup)
        setup_env
        ;;
    clean)
        clean_env
        ;;
    help|--help|-h)
        show_help
        ;;
    *)
        print_error "Unknown command: $1"
        show_help
        exit 1
        ;;
esac