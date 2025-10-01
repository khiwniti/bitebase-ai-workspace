import { Router, Request, Response } from 'express';
import { AuthService, LoginCredentials } from '../services/AuthService';
import { authMiddleware, requireRole, requirePermission } from '../middleware/auth';
import { UserRole, CreateUserInput } from '../models/types';
import { ValidationError } from '../models/validation';
import { asyncHandler } from '../middleware/errorHandler';

const router = Router();
const authService = new AuthService();

// Register new user
router.post('/register', asyncHandler(async (req: Request, res: Response) => {
  try {
    const input: CreateUserInput = req.body;
    
    const result = await authService.register(input);
    
    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        user: result.user,
        tokens: result.tokens
      }
    });
  } catch (error) {
    if (error instanceof ValidationError) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: error.message,
        field: error.field
      });
    }
    
    if (error.message.includes('already registered')) {
      return res.status(409).json({
        success: false,
        error: 'Email address is already registered',
        code: 'EMAIL_EXISTS'
      });
    }
    
    throw error;
  }
}));

// Login user
router.post('/login', asyncHandler(async (req: Request, res: Response) => {
  try {
    const credentials: LoginCredentials = req.body;
    
    if (!credentials.email || !credentials.password) {
      return res.status(400).json({
        success: false,
        error: 'Email and password are required',
        code: 'MISSING_CREDENTIALS'
      });
    }
    
    const result = await authService.login(credentials);
    
    res.json({
      success: true,
      message: 'Login successful',
      data: {
        user: result.user,
        tokens: result.tokens
      }
    });
  } catch (error) {
    if (error.message.includes('Invalid email or password')) {
      return res.status(401).json({
        success: false,
        error: 'Invalid email or password',
        code: 'INVALID_CREDENTIALS'
      });
    }
    
    throw error;
  }
}));

// Refresh access token
router.post('/refresh', asyncHandler(async (req: Request, res: Response) => {
  try {
    const { refreshToken } = req.body;
    
    if (!refreshToken) {
      return res.status(400).json({
        success: false,
        error: 'Refresh token is required',
        code: 'MISSING_REFRESH_TOKEN'
      });
    }
    
    const tokens = await authService.refreshTokens(refreshToken);
    
    res.json({
      success: true,
      message: 'Tokens refreshed successfully',
      data: { tokens }
    });
  } catch (error) {
    return res.status(401).json({
      success: false,
      error: 'Invalid refresh token',
      code: 'INVALID_REFRESH_TOKEN'
    });
  }
}));

// Logout user
router.post('/logout', authMiddleware, asyncHandler(async (req: Request, res: Response) => {
  try {
    if (req.user?.sessionId) {
      await authService.logout(req.user.sessionId);
    }
    
    res.json({
      success: true,
      message: 'Logout successful'
    });
  } catch (error) {
    // Even if logout fails, return success to client
    res.json({
      success: true,
      message: 'Logout successful'
    });
  }
}));

// Get current user profile
router.get('/me', authMiddleware, asyncHandler(async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'User not authenticated',
        code: 'NOT_AUTHENTICATED'
      });
    }
    
    const user = await authService.getCurrentUser(req.user.id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found',
        code: 'USER_NOT_FOUND'
      });
    }
    
    res.json({
      success: true,
      data: { user }
    });
  } catch (error) {
    throw error;
  }
}));

// Change password
router.post('/change-password', authMiddleware, asyncHandler(async (req: Request, res: Response) => {
  try {
    const { currentPassword, newPassword } = req.body;
    
    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        error: 'Current password and new password are required',
        code: 'MISSING_PASSWORDS'
      });
    }
    
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'User not authenticated',
        code: 'NOT_AUTHENTICATED'
      });
    }
    
    await authService.changePassword(req.user.id, currentPassword, newPassword);
    
    res.json({
      success: true,
      message: 'Password changed successfully'
    });
  } catch (error) {
    if (error.message.includes('Current password is incorrect')) {
      return res.status(400).json({
        success: false,
        error: 'Current password is incorrect',
        code: 'INCORRECT_CURRENT_PASSWORD'
      });
    }
    
    if (error.message.includes('Password must be at least')) {
      return res.status(400).json({
        success: false,
        error: error.message,
        code: 'WEAK_PASSWORD'
      });
    }
    
    throw error;
  }
}));

// Admin routes - User management
router.get('/users', 
  authMiddleware, 
  requirePermission(UserRole.ADMIN), 
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = Math.min(parseInt(req.query.limit as string) || 20, 100);
      const search = req.query.search as string;
      
      const userRepository = authService['userRepository']; // Access private property for admin operations
      
      let result;
      if (search) {
        result = await userRepository.search(search, { page, limit });
      } else {
        result = await userRepository.findAll({ page, limit });
      }
      
      // Remove password hashes from all users
      const safeUsers = result.data.map(user => {
        const { passwordHash, ...safeUser } = user;
        return safeUser;
      });
      
      res.json({
        success: true,
        data: {
          users: safeUsers,
          pagination: result.pagination
        }
      });
    } catch (error) {
      throw error;
    }
  })
);

// Update user role (Admin only)
router.patch('/users/:userId/role', 
  authMiddleware, 
  requirePermission(UserRole.ADMIN), 
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const { userId } = req.params;
      const { role } = req.body;
      
      if (!Object.values(UserRole).includes(role)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid role',
          code: 'INVALID_ROLE',
          validRoles: Object.values(UserRole)
        });
      }
      
      if (!req.user) {
        return res.status(401).json({
          success: false,
          error: 'User not authenticated',
          code: 'NOT_AUTHENTICATED'
        });
      }
      
      const updatedUser = await authService.updateUserRole(userId, role, req.user.id);
      
      if (!updatedUser) {
        return res.status(404).json({
          success: false,
          error: 'User not found',
          code: 'USER_NOT_FOUND'
        });
      }
      
      res.json({
        success: true,
        message: 'User role updated successfully',
        data: { user: updatedUser }
      });
    } catch (error) {
      if (error.message.includes('Insufficient permissions')) {
        return res.status(403).json({
          success: false,
          error: 'Insufficient permissions',
          code: 'INSUFFICIENT_PERMISSIONS'
        });
      }
      
      if (error.message.includes('Cannot demote the last admin')) {
        return res.status(400).json({
          success: false,
          error: 'Cannot demote the last admin user',
          code: 'LAST_ADMIN_PROTECTION'
        });
      }
      
      throw error;
    }
  })
);

// Get user statistics (Admin only)
router.get('/stats', 
  authMiddleware, 
  requirePermission(UserRole.ADMIN), 
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const userRepository = authService['userRepository'];
      const stats = await userRepository.getUserStats();
      
      res.json({
        success: true,
        data: { stats }
      });
    } catch (error) {
      throw error;
    }
  })
);

// Validate token endpoint (for frontend token validation)
router.get('/validate', authMiddleware, asyncHandler(async (req: Request, res: Response) => {
  res.json({
    success: true,
    message: 'Token is valid',
    data: {
      user: {
        id: req.user?.id,
        email: req.user?.email,
        name: req.user?.name,
        role: req.user?.role
      }
    }
  });
}));

export default router;