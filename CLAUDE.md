# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

BiteBase Intelligence is an AI-powered market research platform for Bangkok's café and restaurant industry. It features dual-mode architecture with a Lab workspace (Clay-style data research) and Notebook analytics interface (FormulaBot-style), connected by a sophisticated real-time collaboration system.

## Tech Stack

- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS, Framer Motion, Recharts
- **Backend**: Node.js, Express, Apollo GraphQL Server, Socket.io
- **Database**: PostgreSQL with Redis caching
- **Real-time**: Custom WebSocket-based collaboration system

## Essential Commands

### Development
```bash
npm run dev:full         # Start both frontend (3000) and backend (4000)
npm run dev              # Frontend only
npm run server:dev       # Backend only
```

### Testing & Quality
```bash
npm test                 # Run all Jest tests
npm run lint             # ESLint validation
npm run type-check       # TypeScript validation
```

### Database
```bash
npm run db:setup         # Initialize PostgreSQL database
npm run db:seed          # Seed with Bangkok restaurant data
npm run db:test          # Test database connection
```

### Build
```bash
npm run build:full       # Build frontend and backend
```

## Architecture Patterns

### Dual-Mode Interface
- **Lab Mode** (`/lab`): Data research workspace with AI operations
- **Notebook Mode** (`/notebook`): Analytics interface with 4Ps framework
- **View Toggle**: Chat sidebar (30/70 split) or full workspace mode

### Custom State Management
Located in `src/lib/state/` - complex system handling:
- Real-time synchronization between users
- Cross-workspace state sharing (Lab ↔ Notebook)
- Type-safe serialization/deserialization
- WebSocket-based conflict resolution

### Real-time Collaboration
- Socket.io server on port 4001 for GraphQL subscriptions
- WebSocket handlers in `server/websocket/`
- Presence tracking and cursor synchronization
- Session-based collaborative editing

### Component Structure
- **Layout**: `src/components/layout/` - AppLayout, Sidebar, ChatSidebar, WorkspaceArea
- **Workspace**: `src/components/workspace/` - Lab and Notebook interfaces
- **Generative UI**: `src/components/generative-ui/` - Dynamic chart generation
- **Analytics**: `src/components/analytics/` - 4Ps dashboard components

## Database Schema

PostgreSQL models for Bangkok F&B market:
- Restaurants with Thai Baht pricing
- Bangkok district mapping
- Menu items and seasonal data
- User reviews and sentiment analysis
- Transaction data with local tax calculations

## Key Configuration

- **Environment**: Comprehensive `.env.example` with database URLs, JWT secrets, API keys
- **TypeScript**: Strict mode with path mapping (@/ to src/)
- **Tailwind**: BiteBase brand colors and Bangkok-themed design system
- **Jest**: Testing with @/ path resolution

## Development Notes

- State management is custom-built, not Redux/Zustand
- WebSocket events require both client and server-side handlers
- Bangkok timezone (GMT+7) used throughout for analytics
- Authentication uses JWT with refresh token rotation
- All currency formatting assumes Thai Baht (THB)

## Testing Strategy

- Unit tests: React Testing Library for components
- Integration tests: GraphQL endpoint validation
- Type safety: Strict TypeScript enforcement
- Real-time tests: WebSocket event verification