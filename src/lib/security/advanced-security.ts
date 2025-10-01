/**
 * Production Security & Compliance Module
 * Advanced security features for BiteBase Intelligence
 */

import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { Request, Response, NextFunction } from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'ADMIN' | 'ANALYST' | 'VIEWER';
  permissions: string[];
  lastLogin?: Date;
  failedAttempts: number;
  lockedUntil?: Date;
  twoFactorEnabled: boolean;
  twoFactorSecret?: string;
}

export interface AuditLog {
  id: string;
  userId: string;
  action: string;
  resource: string;
  metadata: Record<string, any>;
  ipAddress: string;
  userAgent: string;
  timestamp: Date;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
}

export interface SecurityEvent {
  type: 'LOGIN_ATTEMPT' | 'LOGIN_SUCCESS' | 'LOGIN_FAILURE' | 'DATA_ACCESS' | 'PERMISSION_DENIED' | 'SUSPICIOUS_ACTIVITY';
  userId?: string;
  ipAddress: string;
  userAgent: string;
  metadata: Record<string, any>;
  timestamp: Date;
}

/**
 * Role-Based Access Control (RBAC) System
 */
export class RBACManager {
  private roles: Map<string, Set<string>> = new Map();
  private userRoles: Map<string, string> = new Map();

  constructor() {
    this.initializeDefaultRoles();
  }

  private initializeDefaultRoles(): void {
    // Define role permissions
    this.roles.set('ADMIN', new Set([
      'restaurants:create',
      'restaurants:read',
      'restaurants:update',
      'restaurants:delete',
      'users:create',
      'users:read',
      'users:update',
      'users:delete',
      'analytics:read',
      'analytics:create',
      'analytics:export',
      'scraping:manage',
      'system:configure',
      'audit:read'
    ]));

    this.roles.set('ANALYST', new Set([
      'restaurants:read',
      'restaurants:update',
      'analytics:read',
      'analytics:create',
      'analytics:export',
      'scraping:read'
    ]));

    this.roles.set('VIEWER', new Set([
      'restaurants:read',
      'analytics:read'
    ]));
  }

  /**
   * Check if user has permission
   */
  hasPermission(userId: string, permission: string): boolean {
    const userRole = this.userRoles.get(userId);
    if (!userRole) return false;

    const rolePermissions = this.roles.get(userRole);
    return rolePermissions ? rolePermissions.has(permission) : false;
  }

  /**
   * Assign role to user
   */
  assignRole(userId: string, role: string): void {
    if (!this.roles.has(role)) {
      throw new Error(`Role ${role} does not exist`);
    }
    this.userRoles.set(userId, role);
  }

  /**
   * Get user permissions
   */
  getUserPermissions(userId: string): string[] {
    const userRole = this.userRoles.get(userId);
    if (!userRole) return [];

    const rolePermissions = this.roles.get(userRole);
    return rolePermissions ? Array.from(rolePermissions) : [];
  }
}

/**
 * Advanced Authentication Manager
 */
export class AuthenticationManager {
  private jwtSecret: string;
  private jwtRefreshSecret: string;
  private maxFailedAttempts = 5;
  private lockoutDuration = 15 * 60 * 1000; // 15 minutes
  private users: Map<string, User> = new Map();
  private rbac: RBACManager;

  constructor(jwtSecret: string, jwtRefreshSecret: string) {
    this.jwtSecret = jwtSecret;
    this.jwtRefreshSecret = jwtRefreshSecret;
    this.rbac = new RBACManager();
  }

  /**
   * Hash password securely
   */
  async hashPassword(password: string): Promise<string> {
    const saltRounds = 12;
    return bcrypt.hash(password, saltRounds);
  }

  /**
   * Verify password
   */
  async verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
    return bcrypt.compare(password, hashedPassword);
  }

  /**
   * Generate JWT tokens
   */
  generateTokens(user: User): { accessToken: string; refreshToken: string } {
    const payload = {
      id: user.id,
      email: user.email,
      role: user.role,
      permissions: this.rbac.getUserPermissions(user.id)
    };

    const accessToken = jwt.sign(payload, this.jwtSecret, {
      expiresIn: '15m',
      issuer: 'bitebase-intelligence',
      audience: 'bitebase-app'
    });

    const refreshToken = jwt.sign(
      { id: user.id, tokenType: 'refresh' },
      this.jwtRefreshSecret,
      {
        expiresIn: '7d',
        issuer: 'bitebase-intelligence'
      }
    );

    return { accessToken, refreshToken };
  }

  /**
   * Verify JWT token
   */
  verifyToken(token: string): any {
    try {
      return jwt.verify(token, this.jwtSecret, {
        issuer: 'bitebase-intelligence',
        audience: 'bitebase-app'
      });
    } catch (error) {
      throw new Error('Invalid or expired token');
    }
  }

  /**
   * Refresh JWT token
   */
  refreshToken(refreshToken: string): string {
    try {
      const decoded = jwt.verify(refreshToken, this.jwtRefreshSecret) as any;
      
      if (decoded.tokenType !== 'refresh') {
        throw new Error('Invalid refresh token');
      }

      const user = this.users.get(decoded.id);
      if (!user) {
        throw new Error('User not found');
      }

      const { accessToken } = this.generateTokens(user);
      return accessToken;
    } catch (error) {
      throw new Error('Invalid refresh token');
    }
  }

  /**
   * Authenticate user with rate limiting
   */
  async authenticate(email: string, password: string, ipAddress: string): Promise<{ user: User; tokens: { accessToken: string; refreshToken: string } }> {
    const user = Array.from(this.users.values()).find(u => u.email === email);
    
    if (!user) {
      throw new Error('Invalid credentials');
    }

    // Check if account is locked
    if (user.lockedUntil && user.lockedUntil > new Date()) {
      throw new Error('Account temporarily locked due to too many failed attempts');
    }

    // Verify password (mock - in production, retrieve from database)
    const isValidPassword = await this.verifyPassword(password, 'hashed_password_from_db');
    
    if (!isValidPassword) {
      // Increment failed attempts
      user.failedAttempts++;
      
      if (user.failedAttempts >= this.maxFailedAttempts) {
        user.lockedUntil = new Date(Date.now() + this.lockoutDuration);
      }
      
      throw new Error('Invalid credentials');
    }

    // Reset failed attempts on successful login
    user.failedAttempts = 0;
    user.lockedUntil = undefined;
    user.lastLogin = new Date();

    const tokens = this.generateTokens(user);
    
    return { user, tokens };
  }

  /**
   * Register new user
   */
  async registerUser(email: string, password: string, name: string, role: 'ADMIN' | 'ANALYST' | 'VIEWER' = 'VIEWER'): Promise<User> {
    // Check if user already exists
    const existingUser = Array.from(this.users.values()).find(u => u.email === email);
    if (existingUser) {
      throw new Error('User already exists');
    }

    const userId = crypto.randomUUID();
    const hashedPassword = await this.hashPassword(password);

    const user: User = {
      id: userId,
      email,
      name,
      role,
      permissions: this.rbac.getUserPermissions(userId),
      failedAttempts: 0,
      twoFactorEnabled: false
    };

    this.users.set(userId, user);
    this.rbac.assignRole(userId, role);

    return user;
  }

  /**
   * Get RBAC manager
   */
  getRBAC(): RBACManager {
    return this.rbac;
  }
}

/**
 * Audit Logging System
 */
export class AuditLogger {
  private logs: AuditLog[] = [];
  private maxLogs = 10000;

  /**
   * Log security event
   */
  log(event: Omit<AuditLog, 'id' | 'timestamp'>): void {
    const auditLog: AuditLog = {
      ...event,
      id: crypto.randomUUID(),
      timestamp: new Date()
    };

    this.logs.push(auditLog);

    // Cleanup old logs
    if (this.logs.length > this.maxLogs) {
      this.logs.splice(0, this.logs.length - this.maxLogs);
    }

    // In production, persist to database and alert on high severity
    if (auditLog.severity === 'CRITICAL') {
      console.error('CRITICAL SECURITY EVENT:', auditLog);
      // Send alerts to security team
    }
  }

  /**
   * Query audit logs
   */
  query(filters: {
    userId?: string;
    action?: string;
    resource?: string;
    severity?: string;
    startDate?: Date;
    endDate?: Date;
    limit?: number;
  }): AuditLog[] {
    let filtered = this.logs;

    if (filters.userId) {
      filtered = filtered.filter(log => log.userId === filters.userId);
    }

    if (filters.action) {
      filtered = filtered.filter(log => log.action === filters.action);
    }

    if (filters.resource) {
      filtered = filtered.filter(log => log.resource === filters.resource);
    }

    if (filters.severity) {
      filtered = filtered.filter(log => log.severity === filters.severity);
    }

    if (filters.startDate) {
      filtered = filtered.filter(log => log.timestamp >= filters.startDate!);
    }

    if (filters.endDate) {
      filtered = filtered.filter(log => log.timestamp <= filters.endDate!);
    }

    // Sort by timestamp (newest first)
    filtered.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());

    // Apply limit
    if (filters.limit) {
      filtered = filtered.slice(0, filters.limit);
    }

    return filtered;
  }

  /**
   * Get audit statistics
   */
  getStatistics(): {
    totalEvents: number;
    eventsBySeverity: Record<string, number>;
    recentEvents: number;
    topUsers: Array<{ userId: string; eventCount: number }>;
  } {
    const eventsBySeverity: Record<string, number> = {};
    const userEventCounts: Record<string, number> = {};
    const now = new Date();
    const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

    for (const log of this.logs) {
      // Count by severity
      eventsBySeverity[log.severity] = (eventsBySeverity[log.severity] || 0) + 1;
      
      // Count by user
      userEventCounts[log.userId] = (userEventCounts[log.userId] || 0) + 1;
    }

    const recentEvents = this.logs.filter(log => log.timestamp >= oneDayAgo).length;

    const topUsers = Object.entries(userEventCounts)
      .map(([userId, count]) => ({ userId, eventCount: count }))
      .sort((a, b) => b.eventCount - a.eventCount)
      .slice(0, 10);

    return {
      totalEvents: this.logs.length,
      eventsBySeverity,
      recentEvents,
      topUsers
    };
  }
}

/**
 * Input Validation & Sanitization
 */
export class InputValidator {
  /**
   * Validate email format
   */
  static isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  /**
   * Validate password strength
   */
  static isStrongPassword(password: string): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (password.length < 8) {
      errors.push('Password must be at least 8 characters long');
    }

    if (!/[A-Z]/.test(password)) {
      errors.push('Password must contain at least one uppercase letter');
    }

    if (!/[a-z]/.test(password)) {
      errors.push('Password must contain at least one lowercase letter');
    }

    if (!/\d/.test(password)) {
      errors.push('Password must contain at least one number');
    }

    if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
      errors.push('Password must contain at least one special character');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  /**
   * Sanitize user input
   */
  static sanitizeInput(input: string): string {
    // Remove HTML tags and dangerous characters
    return input
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
      .replace(/<[^>]*>/g, '')
      .replace(/[<>'"]/g, '')
      .trim();
  }

  /**
   * Validate GraphQL query complexity
   */
  static validateQueryComplexity(query: string): { isValid: boolean; complexity: number } {
    // Simple complexity calculation based on nesting and field count
    const depth = (query.match(/{/g) || []).length;
    const fieldCount = (query.match(/\w+(?=\s*[{(:])/g) || []).length;
    const complexity = depth * 2 + fieldCount;

    return {
      isValid: complexity <= 100, // Max complexity threshold
      complexity
    };
  }
}

/**
 * Security Middleware Factory
 */
export class SecurityMiddleware {
  private auditLogger: AuditLogger;
  private authManager: AuthenticationManager;

  constructor(auditLogger: AuditLogger, authManager: AuthenticationManager) {
    this.auditLogger = auditLogger;
    this.authManager = authManager;
  }

  /**
   * Authentication middleware
   */
  authenticate() {
    return (req: Request, res: Response, next: NextFunction) => {
      try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
          return res.status(401).json({ error: 'Missing or invalid authorization header' });
        }

        const token = authHeader.substring(7);
        const decoded = this.authManager.verifyToken(token);
        
        (req as any).user = decoded;
        
        // Log successful authentication
        this.auditLogger.log({
          userId: decoded.id,
          action: 'AUTHENTICATE',
          resource: 'AUTH',
          metadata: { endpoint: req.path },
          ipAddress: req.ip,
          userAgent: req.get('User-Agent') || '',
          severity: 'LOW'
        });

        next();
      } catch (error) {
        // Log failed authentication
        this.auditLogger.log({
          userId: '',
          action: 'AUTHENTICATE_FAILED',
          resource: 'AUTH',
          metadata: { endpoint: req.path, error: error instanceof Error ? error.message : 'Unknown error' },
          ipAddress: req.ip,
          userAgent: req.get('User-Agent') || '',
          severity: 'MEDIUM'
        });

        res.status(401).json({ error: 'Invalid or expired token' });
      }
    };
  }

  /**
   * Authorization middleware
   */
  authorize(requiredPermission: string) {
    return (req: Request, res: Response, next: NextFunction) => {
      const user = (req as any).user;
      
      if (!user) {
        return res.status(401).json({ error: 'Not authenticated' });
      }

      const rbac = this.authManager.getRBAC();
      if (!rbac.hasPermission(user.id, requiredPermission)) {
        // Log permission denied
        this.auditLogger.log({
          userId: user.id,
          action: 'PERMISSION_DENIED',
          resource: req.path,
          metadata: { requiredPermission, userPermissions: user.permissions },
          ipAddress: req.ip,
          userAgent: req.get('User-Agent') || '',
          severity: 'MEDIUM'
        });

        return res.status(403).json({ error: 'Insufficient permissions' });
      }

      next();
    };
  }

  /**
   * Request logging middleware
   */
  logRequests() {
    return (req: Request, res: Response, next: NextFunction) => {
      const user = (req as any).user;
      
      this.auditLogger.log({
        userId: user?.id || 'anonymous',
        action: req.method,
        resource: req.path,
        metadata: {
          query: req.query,
          body: req.method !== 'GET' ? req.body : undefined,
          statusCode: res.statusCode
        },
        ipAddress: req.ip,
        userAgent: req.get('User-Agent') || '',
        severity: 'LOW'
      });

      next();
    };
  }

  /**
   * Rate limiting middleware
   */
  rateLimiter(windowMs: number = 15 * 60 * 1000, max: number = 100) {
    return rateLimit({
      windowMs,
      max,
      message: 'Too many requests from this IP, please try again later',
      standardHeaders: true,
      legacyHeaders: false,
      handler: (req, res) => {
        this.auditLogger.log({
          userId: '',
          action: 'RATE_LIMIT_EXCEEDED',
          resource: req.path,
          metadata: { ip: req.ip },
          ipAddress: req.ip,
          userAgent: req.get('User-Agent') || '',
          severity: 'HIGH'
        });
        
        res.status(429).json({ error: 'Rate limit exceeded' });
      }
    });
  }

  /**
   * Security headers middleware
   */
  securityHeaders() {
    return helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
          fontSrc: ["'self'", "https://fonts.gstatic.com"],
          imgSrc: ["'self'", "data:", "https:"],
          scriptSrc: ["'self'"],
          connectSrc: ["'self'", "ws:", "wss:"],
          frameSrc: ["'none'"],
          objectSrc: ["'none'"]
        }
      },
      hsts: {
        maxAge: 31536000,
        includeSubDomains: true,
        preload: true
      }
    });
  }
}

/**
 * Data Privacy Manager
 */
export class DataPrivacyManager {
  /**
   * Anonymize user data
   */
  static anonymizeUserData(data: any): any {
    const anonymized = { ...data };
    
    // Remove or hash PII
    if (anonymized.email) {
      anonymized.email = this.hashEmail(anonymized.email);
    }
    
    if (anonymized.phone) {
      anonymized.phone = '***-***-' + anonymized.phone.slice(-4);
    }
    
    if (anonymized.address) {
      anonymized.address = this.maskAddress(anonymized.address);
    }

    return anonymized;
  }

  /**
   * Hash email for analytics
   */
  private static hashEmail(email: string): string {
    return crypto.createHash('sha256').update(email.toLowerCase()).digest('hex').substring(0, 8);
  }

  /**
   * Mask address for privacy
   */
  private static maskAddress(address: string): string {
    const parts = address.split(',');
    if (parts.length >= 2) {
      return `*****, ${parts[parts.length - 1].trim()}`;
    }
    return '*****';
  }

  /**
   * Check data retention compliance
   */
  static shouldRetainData(createdAt: Date, retentionPeriodDays: number = 365 * 2): boolean {
    const retentionPeriodMs = retentionPeriodDays * 24 * 60 * 60 * 1000;
    return Date.now() - createdAt.getTime() < retentionPeriodMs;
  }
}

// Export singleton instances for easy use
export const authManager = new AuthenticationManager(
  process.env.JWT_SECRET || 'dev-secret-key',
  process.env.JWT_REFRESH_SECRET || 'dev-refresh-secret-key'
);

export const auditLogger = new AuditLogger();
export const securityMiddleware = new SecurityMiddleware(auditLogger, authManager);

export default {
  AuthenticationManager,
  RBACManager,
  AuditLogger,
  InputValidator,
  SecurityMiddleware,
  DataPrivacyManager,
  authManager,
  auditLogger,
  securityMiddleware
};