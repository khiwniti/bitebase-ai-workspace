import { Server as SocketIOServer, Socket } from 'socket.io';
import { pubsub } from '../graphql/resolvers';

interface CollaboratorInfo {
  userId: string;
  name: string;
  avatar?: string;
  sessionId: string;
  joinedAt: Date;
}

interface SessionRoom {
  sessionId: string;
  collaborators: Map<string, CollaboratorInfo>;
  state: any;
  lastUpdated: Date;
}

// In-memory storage for active sessions (in production, use Redis)
const activeSessions = new Map<string, SessionRoom>();

export function setupWebSocket(io: SocketIOServer) {
  console.log('🔌 Setting up WebSocket handlers');

  io.on('connection', (socket: Socket) => {
    console.log(`👤 Client connected: ${socket.id}`);

    // Handle joining a session
    socket.on('join-session', (data: { sessionId: string; user: CollaboratorInfo }) => {
      const { sessionId, user } = data;
      
      console.log(`👥 User ${user.name} joining session: ${sessionId}`);
      
      // Join the socket room
      socket.join(sessionId);
      
      // Get or create session room
      if (!activeSessions.has(sessionId)) {
        activeSessions.set(sessionId, {
          sessionId,
          collaborators: new Map(),
          state: null,
          lastUpdated: new Date()
        });
      }
      
      const sessionRoom = activeSessions.get(sessionId)!;
      
      // Add user to session
      const collaborator: CollaboratorInfo = {
        ...user,
        sessionId,
        joinedAt: new Date()
      };
      
      sessionRoom.collaborators.set(socket.id, collaborator);
      
      // Notify other users in the session
      socket.to(sessionId).emit('user-joined', {
        user: collaborator,
        collaborators: Array.from(sessionRoom.collaborators.values())
      });
      
      // Send current session state to the new user
      socket.emit('session-joined', {
        sessionId,
        state: sessionRoom.state,
        collaborators: Array.from(sessionRoom.collaborators.values())
      });
      
      console.log(`✅ User ${user.name} joined session ${sessionId}. Total collaborators: ${sessionRoom.collaborators.size}`);
    });

    // Handle leaving a session
    socket.on('leave-session', (data: { sessionId: string }) => {
      const { sessionId } = data;
      handleUserLeave(socket, sessionId);
    });

    // Handle state synchronization
    socket.on('state-update', (data: { 
      sessionId: string; 
      patch: any; 
      vectorClock?: any;
      userId: string;
    }) => {
      const { sessionId, patch, vectorClock, userId } = data;
      
      console.log(`🔄 State update from ${userId} in session ${sessionId}`);
      
      const sessionRoom = activeSessions.get(sessionId);
      if (!sessionRoom) {
        socket.emit('error', { message: 'Session not found' });
        return;
      }
      
      // Apply the patch to session state (simplified - in production use OT/CRDT)
      sessionRoom.state = applyPatch(sessionRoom.state, patch);
      sessionRoom.lastUpdated = new Date();
      
      // Broadcast to all other users in the session
      socket.to(sessionId).emit('state-updated', {
        patch,
        vectorClock,
        userId,
        timestamp: new Date().toISOString()
      });
      
      // Publish to GraphQL subscriptions
      pubsub.publish('SESSION_STATE_UPDATED', {
        sessionStateUpdated: {
          id: Date.now().toString(),
          sessionId,
          version: Date.now(),
          stateData: sessionRoom.state,
          createdAt: new Date().toISOString()
        }
      });
    });

    // Handle cursor movement
    socket.on('cursor-move', (data: {
      sessionId: string;
      position: { x: number; y: number };
      userId: string;
      userName: string;
    }) => {
      const { sessionId, position, userId, userName } = data;
      
      // Broadcast cursor position to other users
      socket.to(sessionId).emit('cursor-moved', {
        userId,
        userName,
        position,
        timestamp: new Date().toISOString()
      });
    });

    // Handle component selection
    socket.on('component-select', (data: {
      sessionId: string;
      componentId: string;
      userId: string;
      userName: string;
    }) => {
      const { sessionId, componentId, userId, userName } = data;
      
      // Broadcast component selection to other users
      socket.to(sessionId).emit('component-selected', {
        componentId,
        userId,
        userName,
        timestamp: new Date().toISOString()
      });
    });

    // Handle chat messages in session
    socket.on('session-message', (data: {
      sessionId: string;
      message: string;
      userId: string;
      userName: string;
      type: 'text' | 'system' | 'ai-response';
    }) => {
      const { sessionId, message, userId, userName, type } = data;
      
      const messageData = {
        id: Date.now().toString(),
        message,
        userId,
        userName,
        type,
        timestamp: new Date().toISOString()
      };
      
      // Broadcast message to all users in the session
      io.to(sessionId).emit('session-message-received', messageData);
    });

    // Handle AI query requests
    socket.on('ai-query', (data: {
      sessionId: string;
      query: string;
      context: any;
      userId: string;
    }) => {
      const { sessionId, query, context, userId } = data;
      
      console.log(`🤖 AI query from ${userId} in session ${sessionId}: ${query}`);
      
      // TODO: Integrate with AI service
      // For now, send a mock response
      setTimeout(() => {
        const aiResponse = {
          id: Date.now().toString(),
          query,
          response: `Mock AI response for: "${query}". This will be replaced with actual AI integration.`,
          generatedComponents: [],
          context,
          timestamp: new Date().toISOString()
        };
        
        io.to(sessionId).emit('ai-response', aiResponse);
      }, 1000 + Math.random() * 2000); // Simulate processing time
    });

    // Handle disconnection
    socket.on('disconnect', () => {
      console.log(`👋 Client disconnected: ${socket.id}`);
      
      // Find and clean up user from all sessions
      for (const [sessionId, sessionRoom] of activeSessions.entries()) {
        if (sessionRoom.collaborators.has(socket.id)) {
          handleUserLeave(socket, sessionId);
          break;
        }
      }
    });

    // Handle connection errors
    socket.on('error', (error) => {
      console.error(`❌ Socket error for ${socket.id}:`, error);
    });
  });

  // Helper function to handle user leaving
  function handleUserLeave(socket: Socket, sessionId: string) {
    const sessionRoom = activeSessions.get(sessionId);
    if (!sessionRoom) return;
    
    const collaborator = sessionRoom.collaborators.get(socket.id);
    if (!collaborator) return;
    
    console.log(`👋 User ${collaborator.name} leaving session: ${sessionId}`);
    
    // Remove user from session
    sessionRoom.collaborators.delete(socket.id);
    socket.leave(sessionId);
    
    // Notify other users
    socket.to(sessionId).emit('user-left', {
      user: collaborator,
      collaborators: Array.from(sessionRoom.collaborators.values())
    });
    
    // Clean up empty sessions
    if (sessionRoom.collaborators.size === 0) {
      console.log(`🧹 Cleaning up empty session: ${sessionId}`);
      activeSessions.delete(sessionId);
    }
    
    console.log(`✅ User ${collaborator.name} left session ${sessionId}. Remaining collaborators: ${sessionRoom.collaborators.size}`);
  }

  // Helper function to apply state patches (simplified)
  function applyPatch(currentState: any, patch: any): any {
    if (!currentState) {
      return patch.value || {};
    }
    
    // Simple patch application - in production, use proper operational transforms
    try {
      switch (patch.operation) {
        case 'replace':
          return { ...currentState, ...patch.value };
        case 'insert':
          return { ...currentState, [patch.path]: patch.value };
        case 'delete':
          const newState = { ...currentState };
          delete newState[patch.path];
          return newState;
        default:
          return currentState;
      }
    } catch (error) {
      console.error('Error applying patch:', error);
      return currentState;
    }
  }

  console.log('✅ WebSocket handlers setup complete');
}