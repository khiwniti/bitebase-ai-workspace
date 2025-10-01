# BiteBase Intelligence Authentication System

This directory contains the complete authentication and authorization system for BiteBase Intelligence, providing secure user management with JWT tokens, role-based access control, and Redis session management.

## Architecture Overview

```
server/services/
├── AuthService.ts      # Core authentication service
└── README.md          # This documentation

server/routes/
├── auth.ts            # Authentication REST endpoints

server/middleware/
├── auth.ts            # Authentication middleware

server/models/repositories/
├── UserRepository.ts  # User data access layer
```

## Authentication Flow

### Registration & Login
```mermaid
sequenceDiagram
    participant Client
    participant API
    participant AuthService
    participant Database
    participant Redis

    Client->>API: POST /auth/register
    API->>AuthService: register(userData)
    AuthService->>Database: Create user with hashed password
    AuthService->>Redis: Store session
    AuthService->>API: Return user + tokens
    API->>Client: Registration successful

    Client->>API: POST /auth/login
    API->>AuthService: login(credentials)
    AuthService->>Database: Verify password
    AuthService->>Redis: Store session
    AuthService->>API: Return user + tokens
    API->>Client: Login successful
```

### Token Refresh & Logout
```mermaid
sequenceDiagram
    participant Client
    participant API
    participant AuthService
    participant Redis

    Client->>API: POST /auth/refresh
    API->>AuthService: refreshTokens(refreshToken)
    AuthService->>Redis: Validate session
    AuthService->>API: Return new tokens
    API->>Client: Tokens refreshed

    Client->>API: POST /auth/logout
    API->>AuthService: logout(sessionId)
    AuthService->>Redis: Delete session
    API->>Client: Logout successful
```

## Core Features

### 🔐 **JWT Token Management**
- **Access Tokens**: Short-lived (15 minutes) for API access
- **Refresh Tokens**: Long-lived (7 days) for token renewal
- **Token Blacklisting**: Immediate token revocation support
- **Session Tracking**: Redis-based session management

### 👥 **User Role System**
- **ADMIN**: Full system access and user management
- **ANALYST**: Data analysis and reporting access
- **VIEWER**: Read-only access to data and reports
- **Hierarchical Permissions**: Role-based access control

### 🛡️ **Security Features**
- **Password Hashing**: bcrypt with 12 salt rounds
- **Session Management**: Redis-based session storage
- **Token Validation**: Comprehensive token verification
- **Rate Limiting**: Protection against brute force attacks

### 🔄 **Session Management**
- **Redis Storage**: Fast session lookup and management
- **Session Expiry**: Automatic cleanup of expired sessions
- **Multi-device Support**: Multiple concurrent sessions per user
- **Force Logout**: Admin capability to invalidate user sessions

## API Endpoints

### Public Endpoints

#### Register User
```http
POST /auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "securepassword123",
  "name": "User Name",
  "role": "ANALYST"  // Optional, defaults to VIEWER
}
```

**Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "name": "User Name",
      "role": "ANALYST",
      "createdAt": "2024-01-01T00:00:00Z",
      "updatedAt": "2024-01-01T00:00:00Z"
    },
    "tokens": {
      "accessToken": "jwt-access-token",
      "refreshToken": "jwt-refresh-token",
      "expiresIn": 900
    }
  }
}
```

#### Login User
```http
POST /auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "securepassword123"
}
```

#### Refresh Tokens
```http
POST /auth/refresh
Content-Type: application/json

{
  "refreshToken": "jwt-refresh-token"
}
```

### Protected Endpoints

#### Get Current User
```http
GET /auth/me
Authorization: Bearer jwt-access-token
```

#### Change Password
```http
POST /auth/change-password
Authorization: Bearer jwt-access-token
Content-Type: application/json

{
  "currentPassword": "oldpassword",
  "newPassword": "newpassword123"
}
```

#### Logout
```http
POST /auth/logout
Authorization: Bearer jwt-access-token
```

### Admin Endpoints

#### List Users
```http
GET /auth/users?page=1&limit=20&search=query
Authorization: Bearer admin-jwt-token
```

#### Update User Role
```http
PATCH /auth/users/:userId/role
Authorization: Bearer admin-jwt-token
Content-Type: application/json

{
  "role": "ANALYST"
}
```

#### Get User Statistics
```http
GET /auth/stats
Authorization: Bearer admin-jwt-token
```

## Role-Based Access Control

### Permission Hierarchy
```
ADMIN (Level 3)
├── Full system access
├── User management
├── Role assignment
└── System configuration

ANALYST (Level 2)
├── Data analysis access
├── Report generation
├── Restaurant data management
└── Limited user operations

VIEWER (Level 1)
├── Read-only access
├── View reports
├── Basic restaurant data
└── No modification rights
```

### Permission Checking
```typescript
// Check if user has required role level
authService.hasPermission(userRole, requiredRole)

// Check resource access
authService.canAccessResource(userRole, resourceOwnerId, currentUserId)
```

## Middleware Usage

### Required Authentication
```typescript
import { authMiddleware } from '../middleware/auth';

// Require valid JWT token
app.get('/protected', authMiddleware, (req, res) => {
  // req.user contains authenticated user data
  res.json({ user: req.user });
});
```

### Role-Based Protection
```typescript
import { requireRole, requirePermission } from '../middleware/auth';
import { UserRole } from '../models/types';

// Require specific roles
app.get('/admin', authMiddleware, requireRole([UserRole.ADMIN]), handler);

// Require minimum permission level
app.get('/analytics', authMiddleware, requirePermission(UserRole.ANALYST), handler);
```

### Optional Authentication
```typescript
import { optionalAuthMiddleware } from '../middleware/auth';

// User data available if token provided, but not required
app.get('/public', optionalAuthMiddleware, (req, res) => {
  const user = req.user; // May be undefined
  res.json({ user: user || null });
});
```

## Security Best Practices

### Password Security
- **Minimum Length**: 8 characters required
- **Hashing**: bcrypt with 12 salt rounds
- **No Plain Text**: Passwords never stored in plain text
- **Validation**: Server-side password strength validation

### Token Security
- **Short Access Tokens**: 15-minute expiry for security
- **Secure Refresh**: 7-day refresh token rotation
- **Blacklisting**: Immediate token revocation capability
- **Session Validation**: Redis session verification

### Session Management
- **Redis Storage**: Fast, scalable session management
- **Automatic Cleanup**: Expired session removal
- **Force Logout**: Admin session invalidation
- **Multi-device**: Concurrent session support

## Development & Testing

### Default Users
The system automatically creates default users in development:

```
Admin User:
- Email: admin@bitebase.com
- Password: admin123456
- Role: ADMIN

Analyst User:
- Email: analyst@bitebase.com
- Password: analyst123456
- Role: ANALYST

Viewer User:
- Email: viewer@bitebase.com
- Password: viewer123456
- Role: VIEWER
```

### Testing Commands
```bash
# Test authentication endpoints
npm run auth:test

# Test with development users
curl -X POST http://localhost:4000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@bitebase.com","password":"admin123456"}'
```

### Development Mode
In development mode, the auth middleware provides fallback authentication:
```typescript
// Development fallback user
{
  id: 'dev-user-1',
  email: 'dev@bitebase.com',
  name: 'Development User',
  role: 'ADMIN',
  sessionId: 'dev-session-1'
}
```

## Error Handling

### Authentication Errors
```json
{
  "success": false,
  "error": "Invalid email or password",
  "code": "INVALID_CREDENTIALS"
}
```

### Authorization Errors
```json
{
  "success": false,
  "error": "Insufficient permissions",
  "code": "INSUFFICIENT_PERMISSIONS",
  "required": "ADMIN",
  "current": "VIEWER"
}
```

### Token Errors
```json
{
  "success": false,
  "error": "Token has been revoked",
  "code": "TOKEN_BLACKLISTED"
}
```

## Configuration

### Environment Variables
```env
# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_REFRESH_SECRET=your-super-secret-refresh-key-change-in-production
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

# Redis Configuration (for sessions)
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=
REDIS_DB=0
```

### Production Considerations
- **Strong JWT Secrets**: Use cryptographically secure random keys
- **HTTPS Only**: Never transmit tokens over HTTP
- **Rate Limiting**: Implement login attempt rate limiting
- **Monitoring**: Log authentication events for security analysis
- **Token Rotation**: Regular refresh token rotation
- **Session Cleanup**: Automated cleanup of expired sessions

## Integration Examples

### Frontend Integration
```typescript
// Login and store tokens
const response = await fetch('/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email, password })
});

const { data } = await response.json();
localStorage.setItem('accessToken', data.tokens.accessToken);
localStorage.setItem('refreshToken', data.tokens.refreshToken);

// Use token for API calls
const apiResponse = await fetch('/api/restaurants', {
  headers: {
    'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
  }
});
```

### GraphQL Integration
```typescript
// Apollo Client with auth headers
const client = new ApolloClient({
  uri: 'http://localhost:4001/graphql',
  headers: {
    authorization: `Bearer ${getAccessToken()}`
  }
});
```

### WebSocket Integration
```typescript
// Socket.IO with authentication
const socket = io('http://localhost:4000', {
  auth: {
    token: getAccessToken()
  }
});
```

## Future Enhancements

- [ ] **OAuth Integration**: Google, Facebook, LINE login
- [ ] **Two-Factor Authentication**: TOTP/SMS 2FA support
- [ ] **Password Reset**: Email-based password recovery
- [ ] **Account Lockout**: Brute force protection
- [ ] **Audit Logging**: Comprehensive security event logging
- [ ] **Device Management**: Track and manage user devices
- [ ] **Single Sign-On**: SSO integration for enterprise
- [ ] **API Key Management**: Service-to-service authentication