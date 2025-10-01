import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../services/AuthService';
import { UserRole } from '../models/types';

// Extend Express Request type to include user
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        email: string;
        name?: string;
        role: UserRole;
        sessionId: string;
      };
    }
  }
}

const authService = new AuthService();

export interface AuthenticatedUser {
  id: string;
  email: string;
  name?: string;
  role: UserRole;
  sessionId: string;
}

export async function authMiddleware(req: Request, res: Response, next: NextFunction) {
  try {
    // Get token from Authorization header
    const authHeader = req.headers.authorization;
    
    if (!authHeader) {
      // For development, allow unauthenticated access
      if (process.env.NODE_ENV === 'development') {
        req.user = {
          id: 'dev-user-1',
          email: 'dev@bitebase.com',
          name: 'Development User',
          role: UserRole.ADMIN,
          sessionId: 'dev-session-1'
        };
        return next();
      }
      
      return res.status(401).json({ 
        error: 'No authorization header provided',
        code: 'NO_AUTH_HEADER'
      });
    }

    // Extract token from "Bearer <token>"
    const token = authHeader.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({ 
        error: 'No token provided',
        code: 'NO_TOKEN'
      });
    }

    // Verify JWT token using AuthService
    const tokenPayload = await authService.verifyAccessToken(token);
    
    // Get current user data
    const user = await authService.getCurrentUser(tokenPayload.userId);
    if (!user) {
      return res.status(401).json({ 
        error: 'User not found',
        code: 'USER_NOT_FOUND'
      });
    }
    
    // Attach user to request
    req.user = {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      sessionId: tokenPayload.sessionId
    };

    next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    
    // For development, allow access even with invalid tokens
    if (process.env.NODE_ENV === 'development') {
      req.user = {
        id: 'dev-user-1',
        email: 'dev@bitebase.com',
        name: 'Development User',
        role: UserRole.ADMIN,
        sessionId: 'dev-session-1'
      };
      return next();
    }
    
    let errorCode = 'INVALID_TOKEN';
    let errorMessage = 'Invalid or expired token';
    
    if (error.message.includes('blacklisted')) {
      errorCode = 'TOKEN_BLACKLISTED';
      errorMessage = 'Token has been revoked';
    } else if (error.message.includes('Session not found')) {
      errorCode = 'SESSION_EXPIRED';
      errorMessage = 'Session has expired';
    }
    
    return res.status(401).json({ 
      error: errorMessage,
      code: errorCode
    });
  }
}

export function requireRole(roles: UserRole[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ 
        error: 'Authentication required',
        code: 'AUTH_REQUIRED'
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ 
        error: 'Insufficient permissions',
        code: 'INSUFFICIENT_PERMISSIONS',
        required: roles,
        current: req.user.role
      });
    }

    next();
  };
}

export function requirePermission(requiredRole: UserRole) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ 
        error: 'Authentication required',
        code: 'AUTH_REQUIRED'
      });
    }

    if (!authService.hasPermission(req.user.role, requiredRole)) {
      return res.status(403).json({ 
        error: 'Insufficient permissions',
        code: 'INSUFFICIENT_PERMISSIONS',
        required: requiredRole,
        current: req.user.role
      });
    }

    next();
  };
}

// Optional auth middleware (doesn't fail if no token)
export async function optionalAuthMiddleware(req: Request, res: Response, next: NextFunction) {
  try {
    const authHeader = req.headers.authorization;
    
    if (authHeader) {
      const token = authHeader.split(' ')[1];
      
      if (token) {
        const tokenPayload = await authService.verifyAccessToken(token);
        const user = await authService.getCurrentUser(tokenPayload.userId);
        
        if (user) {
          req.user = {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
            sessionId: tokenPayload.sessionId
          };
        }
      }
    }
    
    next();
  } catch (error) {
    // Silently continue without user context
    next();
  }
}