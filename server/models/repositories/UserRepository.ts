import { BaseRepository } from './BaseRepository';
import { 
  User, 
  CreateUserInput, 
  UpdateUserInput,
  UserRole,
  PaginationOptions,
  PaginationResult
} from '../types';
import { validateCreateUser, validateUpdateUser } from '../validation';
import { postgres } from '../../database/postgres';
import bcrypt from 'bcryptjs';

export class UserRepository extends BaseRepository<User, CreateUserInput, UpdateUserInput> {
  constructor() {
    super('users');
  }

  mapRowToEntity(row: any): User {
    return {
      id: row.id,
      email: row.email,
      name: row.name,
      passwordHash: row.password_hash,
      role: row.role as UserRole,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at)
    };
  }

  validateCreate(input: CreateUserInput): void {
    validateCreateUser(input);
  }

  validateUpdate(input: UpdateUserInput): void {
    validateUpdateUser(input);
  }

  async create(input: CreateUserInput): Promise<User> {
    this.validateCreate(input);

    try {
      // Hash the password
      const saltRounds = 12;
      const passwordHash = await bcrypt.hash(input.password, saltRounds);

      const result = await postgres.query(
        `INSERT INTO users (email, name, password_hash, role)
         VALUES ($1, $2, $3, $4)
         RETURNING *`,
        [
          input.email.toLowerCase(),
          input.name,
          passwordHash,
          input.role || UserRole.VIEWER
        ]
      );

      return this.mapRowToEntity(result.rows[0]);
    } catch (error: any) {
      // Handle unique constraint violation for email
      if (error.code === '23505' && error.constraint === 'users_email_key') {
        throw new Error('Email address is already registered');
      }
      console.error('Error creating user:', error);
      throw error;
    }
  }

  async update(id: string, input: UpdateUserInput): Promise<User | null> {
    this.validateUpdate(input);

    try {
      const updates: string[] = [];
      const values: any[] = [];
      let paramIndex = 1;

      if (input.name !== undefined) {
        updates.push(`name = $${paramIndex++}`);
        values.push(input.name);
      }

      if (input.role !== undefined) {
        updates.push(`role = $${paramIndex++}`);
        values.push(input.role);
      }

      if (updates.length === 0) {
        return this.findById(id);
      }

      updates.push(`updated_at = NOW()`);
      values.push(id);

      const result = await postgres.query(
        `UPDATE users SET ${updates.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
        values
      );

      return result.rows.length > 0 ? this.mapRowToEntity(result.rows[0]) : null;
    } catch (error) {
      console.error('Error updating user:', error);
      throw error;
    }
  }

  async findByEmail(email: string): Promise<User | null> {
    try {
      const result = await postgres.query(
        'SELECT * FROM users WHERE email = $1',
        [email.toLowerCase()]
      );
      
      return result.rows.length > 0 ? this.mapRowToEntity(result.rows[0]) : null;
    } catch (error) {
      console.error('Error finding user by email:', error);
      throw error;
    }
  }

  async findByRole(role: UserRole, pagination?: PaginationOptions): Promise<PaginationResult<User>> {
    try {
      // Get total count
      const countResult = await postgres.query(
        'SELECT COUNT(*) FROM users WHERE role = $1',
        [role]
      );
      const total = parseInt(countResult.rows[0].count);

      // Get paginated data
      const page = pagination?.page || 1;
      const limit = Math.min(pagination?.limit || 20, 100);
      const offset = (page - 1) * limit;

      const result = await postgres.query(
        `SELECT * FROM users 
         WHERE role = $1 
         ORDER BY created_at DESC 
         LIMIT $2 OFFSET $3`,
        [role, limit, offset]
      );

      const data = result.rows.map(row => this.mapRowToEntity(row));
      const totalPages = Math.ceil(total / limit);

      return {
        data,
        pagination: {
          page,
          limit,
          total,
          totalPages,
          hasNextPage: page < totalPages,
          hasPreviousPage: page > 1
        }
      };
    } catch (error) {
      console.error('Error finding users by role:', error);
      throw error;
    }
  }

  async verifyPassword(email: string, password: string): Promise<User | null> {
    try {
      const user = await this.findByEmail(email);
      if (!user || !user.passwordHash) {
        return null;
      }

      const isValid = await bcrypt.compare(password, user.passwordHash);
      return isValid ? user : null;
    } catch (error) {
      console.error('Error verifying password:', error);
      throw error;
    }
  }

  async changePassword(id: string, newPassword: string): Promise<boolean> {
    try {
      // Validate password strength
      if (newPassword.length < 8) {
        throw new Error('Password must be at least 8 characters long');
      }

      const saltRounds = 12;
      const passwordHash = await bcrypt.hash(newPassword, saltRounds);

      const result = await postgres.query(
        `UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2`,
        [passwordHash, id]
      );

      return (result.rowCount ?? 0) > 0;
    } catch (error) {
      console.error('Error changing password:', error);
      throw error;
    }
  }

  async getUserStats(): Promise<{
    total: number;
    byRole: Array<{ role: UserRole; count: number }>;
    recentSignups: number;
  }> {
    try {
      // Get total count
      const totalResult = await postgres.query('SELECT COUNT(*) FROM users');
      const total = parseInt(totalResult.rows[0].count);

      // Get count by role
      const roleResult = await postgres.query(`
        SELECT role, COUNT(*) as count 
        FROM users 
        GROUP BY role 
        ORDER BY count DESC
      `);
      const byRole = roleResult.rows.map(row => ({
        role: row.role as UserRole,
        count: parseInt(row.count)
      }));

      // Get recent signups (last 7 days)
      const recentResult = await postgres.query(`
        SELECT COUNT(*) FROM users 
        WHERE created_at >= NOW() - INTERVAL '7 days'
      `);
      const recentSignups = parseInt(recentResult.rows[0].count);

      return {
        total,
        byRole,
        recentSignups
      };
    } catch (error) {
      console.error('Error getting user stats:', error);
      throw error;
    }
  }

  async search(query: string, pagination?: PaginationOptions): Promise<PaginationResult<User>> {
    try {
      const searchQuery = `%${query.toLowerCase()}%`;
      
      // Get total count
      const countResult = await postgres.query(`
        SELECT COUNT(*) FROM users 
        WHERE LOWER(name) LIKE $1 OR LOWER(email) LIKE $1
      `, [searchQuery]);
      
      const total = parseInt(countResult.rows[0].count);

      // Get paginated data
      const page = pagination?.page || 1;
      const limit = Math.min(pagination?.limit || 20, 100);
      const offset = (page - 1) * limit;

      const result = await postgres.query(`
        SELECT * FROM users 
        WHERE LOWER(name) LIKE $1 OR LOWER(email) LIKE $1
        ORDER BY 
          CASE WHEN LOWER(name) LIKE $1 THEN 1 ELSE 2 END,
          created_at DESC
        LIMIT $2 OFFSET $3
      `, [searchQuery, limit, offset]);

      const data = result.rows.map(row => this.mapRowToEntity(row));
      const totalPages = Math.ceil(total / limit);

      return {
        data,
        pagination: {
          page,
          limit,
          total,
          totalPages,
          hasNextPage: page < totalPages,
          hasPreviousPage: page > 1
        }
      };
    } catch (error) {
      console.error('Error searching users:', error);
      throw error;
    }
  }

  // Override delete to prevent deletion of admin users
  async delete(id: string): Promise<boolean> {
    try {
      const user = await this.findById(id);
      if (!user) {
        return false;
      }

      // Prevent deletion of admin users if they're the last admin
      if (user.role === UserRole.ADMIN) {
        const adminCount = await postgres.query(
          'SELECT COUNT(*) FROM users WHERE role = $1',
          [UserRole.ADMIN]
        );
        
        if (parseInt(adminCount.rows[0].count) <= 1) {
          throw new Error('Cannot delete the last admin user');
        }
      }

      const result = await postgres.query(
        'DELETE FROM users WHERE id = $1',
        [id]
      );

      return (result.rowCount ?? 0) > 0;
    } catch (error) {
      console.error('Error deleting user:', error);
      throw error;
    }
  }

  // Get user without password hash for API responses
  async findByIdSafe(id: string): Promise<Omit<User, 'passwordHash'> | null> {
    const user = await this.findById(id);
    if (!user) return null;

    const { passwordHash, ...safeUser } = user;
    return safeUser;
  }

  async findByEmailSafe(email: string): Promise<Omit<User, 'passwordHash'> | null> {
    const user = await this.findByEmail(email);
    if (!user) return null;

    const { passwordHash, ...safeUser } = user;
    return safeUser;
  }
}