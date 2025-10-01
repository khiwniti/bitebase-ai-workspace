import express, { Request, Response } from 'express';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import { ApolloServer } from '@apollo/server';
import { startStandaloneServer } from '@apollo/server/standalone';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import { typeDefs } from './graphql/schema';
import { resolvers } from './graphql/resolvers';
import { setupWebSocket } from './websocket/socketHandler';
import { authMiddleware } from './middleware/auth';
import { errorHandler } from './middleware/errorHandler';
import { database } from './database';
import authRoutes from './routes/auth';
import errorRoutes from './routes/errors';

// Load environment variables
dotenv.config();

const PORT = process.env.PORT || 4000;
const GRAPHQL_PORT = parseInt(process.env.GRAPHQL_PORT || '4001');
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000';

async function startServer() {
  // Initialize database connections
  await database.initialize();

  // Create Express app for main server
  const app = express();
  
  // Create HTTP server
  const httpServer = createServer(app);
  
  // Create Socket.IO server
  const io = new SocketIOServer(httpServer, {
    cors: {
      origin: FRONTEND_URL,
      methods: ['GET', 'POST'],
      credentials: true
    }
  });

  // Setup WebSocket handlers
  setupWebSocket(io);

  // Apply middleware
  app.use(helmet({
    contentSecurityPolicy: process.env.NODE_ENV === 'production' ? undefined : false,
  }));
  
  app.use(morgan('combined'));
  
  app.use(cors({
    origin: FRONTEND_URL,
    credentials: true
  }));
  
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true }));

  // Health check endpoint
  app.get('/health', async (req: Request, res: Response) => {
    try {
      const dbHealth = await database.healthCheck();
      
      res.status(200).json({
        status: database.isReady ? 'healthy' : 'unhealthy',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        environment: process.env.NODE_ENV || 'development',
        services: {
          websocket: 'running',
          graphql: `http://localhost:${GRAPHQL_PORT}/graphql`,
          database: dbHealth
        }
      });
    } catch (error) {
      res.status(503).json({
        status: 'unhealthy',
        timestamp: new Date().toISOString(),
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  // API info endpoint
  app.get('/api', (req: Request, res: Response) => {
    res.status(200).json({
      name: 'BiteBase Intelligence API',
      version: '1.0.0',
      endpoints: {
        health: '/health',
        auth: '/auth',
        graphql: `http://localhost:${GRAPHQL_PORT}/graphql`,
        websocket: `ws://localhost:${PORT}`
      }
    });
  });

  // Authentication routes
  app.use('/auth', authRoutes);

  // Error reporting routes
  app.use('/api/errors', errorRoutes);

  // Error handling middleware
  app.use(errorHandler);

  // Start the main server (WebSocket + REST)
  httpServer.listen(PORT, () => {
    console.log(`🚀 Main server ready at http://localhost:${PORT}`);
    console.log(`🔌 WebSocket server running on port ${PORT}`);
    console.log(`🏥 Health check: http://localhost:${PORT}/health`);
  });

  // Create separate Apollo Server
  const apolloServer = new ApolloServer({
    typeDefs,
    resolvers,
    introspection: process.env.NODE_ENV !== 'production',
  });

  // Start Apollo Server on separate port
  const { url } = await startStandaloneServer(apolloServer, {
    listen: { port: GRAPHQL_PORT },
    context: async ({ req }) => {
      // Simple auth for development
      return {
        user: {
          id: 'dev-user-1',
          email: 'dev@bitebase.com',
          name: 'Development User',
          role: 'ADMIN'
        }
      };
    },
  });

  console.log(`📊 GraphQL server ready at ${url}`);
}

// Handle graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully');
  process.exit(0);
});

// Start the server
startServer().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});