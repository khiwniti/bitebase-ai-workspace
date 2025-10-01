import jwt from 'jsonwebtoken';
import { UserRepository } from '../models/repositories/UserRepository';
import { redis } from '../database/redis';
import { User, UserRole, CreateUserInput } from '../models/types';

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface TokenPayload {
  userId: string;
  email: string;
  role: UserRole;
  sessionId: string;
}

export interface RefreshTokenPayload {
  userId: string;
  sessionId: string;
  tokenVersion: number;
}

export class AuthService {
  private userRepository: UserRepository;
  private jwtSecret: string;
  private jwtRefreshSecret: string;
  private accessTokenExpiry: string;
  private refreshTokenExpiry: string;

  constructor() {
    this.userRepository = new UserRepository();
    this.jwtSecret = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
    this.jwtRefreshSecret = process.env.JWT_REFRESH_SECRET || 'your-refresh-secret-key-change-in-production';
    this.accessTokenExpiry = process.env.JWT_EXPIRES_IN || '15m';
    this.refreshTokenExpiry = process.env.JWT_REFRESH_EXPIRES_IN || '7d';
  }

  async register(input: CreateUserInput): Promise<{ user: Omit<User, 'passwordHash'>; tokens: AuthTokens }> {
    try {
      // Create the user
      const user = await this.userRepository.create(input);
      
      // Generate session ID
      const sessionId = this.generateSessionId();
      
      // Generate tokens
      const tokens = await this.generateTokens(user, sessionId);
      
      // Store session in Redis
      await this.storeSession(sessionId, user.id, tokens.refreshToken);
      
      // Return user without password hash
      const { passwordHash, ...safeUser } = user;
      
      return {
        user: safeUser,
        tokens
      };
    } catch (error) {
      console.error('Registration error:', error);
      throw error;
    }
  }

  async login(credentials: LoginCredentials): Promise<{ user: Omit<User, 'passwordHash'>; tokens: AuthTokens }> {
    try {
      const { email, password } = credentials;
      
      // Verify credentials
      const user = await this.userRepository.verifyPassword(email, password);
      if (!user) {
        throw new Error('Invalid email or password');
      }
      
      // Generate session ID
      const sessionId = this.generateSessionId();
      
      // Generate tokens
      const tokens = await this.generateTokens(user, sessionId);
      
      // Store session in Redis
      await this.storeSession(sessionId, user.id, tokens.refreshToken);
      
      // Return user without password hash
      const { passwordHash, ...safeUser } = user;
      
      return {
        user: safeUser,
        tokens
      };
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  }

  async logout(sessionId: string): Promise<void> {
    try {
      // Remove session from Redis
      await redis.deleteSession(sessionId);
      
      // Add token to blacklist (optional - for extra security)
      await redis.setCache(`blacklist:${sessionId}`, true, 86400); // 24 hours
    } catch (error) {
      console.error('Logout error:', error);
      throw error;
    }
  }

  async refreshTokens(refreshToken: string): Promise<AuthTokens> {
    try {
      // Verify refresh token
      const payload = jwt.verify(refreshToken, this.jwtRefreshSecret) as RefreshTokenPayload;
      
      // Check if session exists
      const sessionData = await redis.getSession(payload.sessionId);
      if (!sessionData || sessionData.refreshToken !== refreshToken) {
        throw new Error('Invalid refresh token');
      }
      
      // Get user
      const user = await this.userRepository.findById(payload.userId);
      if (!user) {
        throw new Error('User not found');
      }
      
      // Generate new tokens
      const tokens = await this.generateTokens(user, payload.sessionId);
      
      // Update session with new refresh token
      await this.storeSession(payload.sessionId, user.id, tokens.refreshToken);
      
      return tokens;
    } catch (error) {
      console.error('Token refresh error:', error);
      throw new Error('Invalid refresh token');
    }
  }

  async verifyAccessToken(token: string): Promise<TokenPayload> {
    try {
      const payload = jwt.verify(token, this.jwtSecret) as TokenPayload;
      
      // Check if token is blacklisted
      const isBlacklisted = await redis.getCache(`blacklist:${payload.sessionId}`);
      if (isBlacklisted) {
        throw new Error('Token is blacklisted');
      }
      
      // Verify session still exists
      const sessionData = await redis.getSession(payload.sessionId);
      if (!sessionData) {
        throw new Error('Session not found');
      }
      
      return payload;
    } catch (error) {
      console.error('Token verification error:', error);
      throw new Error('Invalid access token');
    }
  }

  async getCurrentUser(userId: string): Promise<Omit<User, 'passwordHash'> | null> {
    try {
      return await this.userRepository.findByIdSafe(userId);
    } catch (error) {
      console.error('Get current user error:', error);
      return null;
    }
  }

  async changePassword(userId: string, currentPassword: string, newPassword: string): Promise<void> {
    try {
      // Get user with password hash
      const user = await this.userRepository.findById(userId);
      if (!user) {
        throw new Error('User not found');
      }
      
      // Verify current password
      const isCurrentPasswordValid = await this.userRepository.verifyPassword(user.email, currentPassword);
      if (!isCurrentPasswordValid) {
        throw new Error('Current password is incorrect');
      }
      
      // Change password
      await this.userRepository.changePassword(userId, newPassword);
      
      // Invalidate all sessions for this user (force re-login)
      await this.invalidateAllUserSessions(userId);
    } catch (error) {
      console.error('Change password error:', error);
      throw error;
    }
  }

  async updateUserRole(userId: string, newRole: UserRole, adminUserId: string): Promise<Omit<User, 'passwordHash'> | null> {
    try {
      // Verify admin permissions
      const admin = await this.userRepository.findById(adminUserId);
      if (!admin || admin.role !== UserRole.ADMIN) {
        throw new Error('Insufficient permissions');
      }
      
      // Prevent demoting the last admin
      if (newRole !== UserRole.ADMIN) {
        const user = await this.userRepository.findById(userId);
        if (user?.role === UserRole.ADMIN) {
          const adminCount = await this.userRepository.count();
          // This is a simplified check - in production, you'd count actual admins
          if (adminCount <= 1) {
            throw new Error('Cannot demote the last admin user');
          }
        }
      }
      
      // Update role
      const updatedUser = await this.userRepository.update(userId, { role: newRole });
      if (!updatedUser) {
        throw new Error('User not found');
      }
      
      // Return user without password hash
      const { passwordHash, ...safeUser } = updatedUser;
      return safeUser;
    } catch (error) {
      console.error('Update user role error:', error);
      throw error;
    }
  }

  private async generateTokens(user: User, sessionId: string): Promise<AuthTokens> {
    const tokenPayload: TokenPayload = {
      userId: user.id,
      email: user.email,
      role: user.role,
      sessionId
    };
    
    const refreshPayload: RefreshTokenPayload = {
      userId: user.id,
      sessionId,
      tokenVersion: 1 // For token versioning/invalidation
    };
    
    const accessToken = jwt.sign(tokenPayload, this.jwtSecret, {
      expiresIn: this.accessTokenExpiry
    });
    
    const refreshToken = jwt.sign(refreshPayload, this.jwtRefreshSecret, {
      expiresIn: this.refreshTokenExpiry
    });
    
    // Calculate expiry time in seconds
    const expiresIn = this.parseExpiryToSeconds(this.accessTokenExpiry);
    
    return {
      accessToken,
      refreshToken,
      expiresIn
    };
  }

  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private async storeSession(sessionId: string, userId: string, refreshToken: string): Promise<void> {
    const sessionData = {
      userId,
      refreshToken,
      createdAt: new Date().toISOString(),
      lastActivity: new Date().toISOString()
    };
    
    // Store session for 7 days (same as refresh token expiry)
    await redis.setSession(sessionId, sessionData, 7 * 24 * 60 * 60);
  }

  private async invalidateAllUserSessions(userId: string): Promise<void> {
    try {
      // This is a simplified implementation
      // In production, you'd maintain a user-to-sessions mapping
      console.log(`Invalidating all sessions for user: ${userId}`);
      
      // For now, we'll just add the user to a "force logout" list
      await redis.setCache(`force_logout:${userId}`, true, 86400);
    } catch (error) {
      console.error('Error invalidating user sessions:', error);
    }
  }

  private parseExpiryToSeconds(expiry: string): number {
    const match = expiry.match(/^(\d+)([smhd])$/);
    if (!match) return 900; // Default 15 minutes
    
    const value = parseInt(match[1]);
    const unit = match[2];
    
    switch (unit) {
      case 's': return value;
      case 'm': return value * 60;
      case 'h': return value * 60 * 60;
      case 'd': return value * 24 * 60 * 60;
      default: return 900;
    }
  }

  // Permission checking utilities
  hasPermission(userRole: UserRole, requiredRole: UserRole): boolean {
    const roleHierarchy = {
      [UserRole.VIEWER]: 1,
      [UserRole.ANALYST]: 2,
      [UserRole.ADMIN]: 3
    };
    
    return roleHierarchy[userRole] >= roleHierarchy[requiredRole];
  }

  canAccessResource(userRole: UserRole, resourceOwnerId?: string, currentUserId?: string): boolean {
    // Admins can access everything
    if (userRole === UserRole.ADMIN) return true;
    
    // Users can access their own resources
    if (resourceOwnerId && currentUserId && resourceOwnerId === currentUserId) return true;
    
    // Analysts can access most resources
    if (userRole === UserRole.ANALYST) return true;
    
    // Viewers have limited access
    return false;
  }
}