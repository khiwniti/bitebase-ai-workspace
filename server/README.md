# BiteBase Intelligence Server

This is the backend server for BiteBase Intelligence, providing GraphQL API and WebSocket support for real-time collaboration.

## Architecture

- **Express Server** (Port 4000): Main server with WebSocket support and health endpoints
- **Apollo GraphQL Server** (Port 4001): GraphQL API with subscriptions
- **Socket.IO**: Real-time collaboration and state synchronization
- **TypeScript**: Full type safety across the backend

## Quick Start

1. **Install dependencies** (from project root):
   ```bash
   npm install
   ```

2. **Start development server**:
   ```bash
   npm run server:dev
   ```

3. **Test the server**:
   ```bash
   node server/test-server.js
   ```

## Available Scripts

- `npm run server:dev` - Start development server with hot reload
- `npm run server:build` - Build server for production
- `npm run server:start` - Start production server
- `npm run dev:full` - Start both frontend and backend concurrently

## API Endpoints

### REST Endpoints

- `GET /health` - Health check endpoint
- `GET /api` - API information

### GraphQL Endpoint

- `POST /graphql` (Port 4001) - GraphQL API
- GraphQL Playground available in development mode

### WebSocket Events

- `join-session` - Join a collaboration session
- `leave-session` - Leave a collaboration session
- `state-update` - Synchronize state changes
- `cursor-move` - Real-time cursor tracking
- `component-select` - Component selection events
- `session-message` - Chat messages within sessions
- `ai-query` - AI assistant queries

## Environment Variables

Copy `.env.example` to `.env` and configure:

```env
NODE_ENV=development
PORT=4000
GRAPHQL_PORT=4001
FRONTEND_URL=http://localhost:3000
JWT_SECRET=your-secret-key
```

## GraphQL Schema

The server provides a comprehensive GraphQL schema for:

- **Restaurants**: Bangkok restaurant data management
- **Menu Items**: Menu item tracking and analytics
- **Transactions**: Sales and transaction data
- **Reviews**: Customer review and sentiment analysis
- **Analytics**: Business intelligence and reporting
- **Session State**: Real-time collaboration state

## Real-time Features

### State Synchronization

The server implements custom state synchronization for:
- Chat interface state
- Lab workspace state (data tables, workflows)
- Notebook state (reports, charts, insights)
- Cross-interface synchronization

### Collaboration Features

- Multi-user sessions with presence indicators
- Real-time cursor tracking
- Component selection synchronization
- Collaborative editing with conflict resolution
- Session sharing with persistent URLs

## Development

### Project Structure

```
server/
├── index.ts              # Main server entry point
├── graphql/
│   ├── schema.ts         # GraphQL type definitions
│   └── resolvers.ts      # GraphQL resolvers
├── websocket/
│   └── socketHandler.ts  # WebSocket event handlers
├── middleware/
│   ├── auth.ts           # Authentication middleware
│   └── errorHandler.ts   # Error handling middleware
├── test-server.js        # Server testing script
└── tsconfig.json         # TypeScript configuration
```

### Adding New Features

1. **GraphQL Types**: Add to `graphql/schema.ts`
2. **Resolvers**: Implement in `graphql/resolvers.ts`
3. **WebSocket Events**: Add handlers in `websocket/socketHandler.ts`
4. **Middleware**: Create in `middleware/` directory

### Testing

Run the test script to verify server functionality:

```bash
node server/test-server.js
```

## Production Deployment

1. **Build the server**:
   ```bash
   npm run server:build
   ```

2. **Set production environment variables**
3. **Start production server**:
   ```bash
   npm run server:start
   ```

## Next Steps

- [ ] Database integration (PostgreSQL + Redis)
- [ ] Authentication system
- [ ] AI service integration
- [ ] Data scraping pipeline
- [ ] Analytics engine
- [ ] Production deployment configuration