import { PoolClient } from 'pg';
import { postgres } from '../../database/postgres';
import { PaginationOptions, PaginationResult } from '../types';

export abstract class BaseRepository<T, CreateInput, UpdateInput> {
  protected tableName: string;

  constructor(tableName: string) {
    this.tableName = tableName;
  }

  // Abstract methods that must be implemented by subclasses
  abstract mapRowToEntity(row: any): T;
  abstract validateCreate(input: CreateInput): void;
  abstract validateUpdate(input: UpdateInput): void;

  // Common database operations
  async findById(id: string): Promise<T | null> {
    try {
      const result = await postgres.query(
        `SELECT * FROM ${this.tableName} WHERE id = $1`,
        [id]
      );
      
      return result.rows.length > 0 ? this.mapRowToEntity(result.rows[0]) : null;
    } catch (error) {
      console.error(`Error finding ${this.tableName} by ID:`, error);
      throw error;
    }
  }

  async findAll(pagination?: PaginationOptions): Promise<PaginationResult<T>> {
    try {
      const page = pagination?.page || 1;
      const limit = Math.min(pagination?.limit || 20, 100); // Max 100 items per page
      const offset = (page - 1) * limit;

      // Get total count
      const countResult = await postgres.query(`SELECT COUNT(*) FROM ${this.tableName}`);
      const total = parseInt(countResult.rows[0].count);

      // Get paginated data
      const result = await postgres.query(
        `SELECT * FROM ${this.tableName} ORDER BY created_at DESC LIMIT $1 OFFSET $2`,
        [limit, offset]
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
      console.error(`Error finding all ${this.tableName}:`, error);
      throw error;
    }
  }

  async exists(id: string): Promise<boolean> {
    try {
      const result = await postgres.query(
        `SELECT EXISTS(SELECT 1 FROM ${this.tableName} WHERE id = $1)`,
        [id]
      );
      return result.rows[0].exists;
    } catch (error) {
      console.error(`Error checking if ${this.tableName} exists:`, error);
      throw error;
    }
  }

  async delete(id: string): Promise<boolean> {
    try {
      const result = await postgres.query(
        `DELETE FROM ${this.tableName} WHERE id = $1`,
        [id]
      );
      return (result.rowCount ?? 0) > 0;
    } catch (error) {
      console.error(`Error deleting ${this.tableName}:`, error);
      throw error;
    }
  }

  async count(): Promise<number> {
    try {
      const result = await postgres.query(`SELECT COUNT(*) FROM ${this.tableName}`);
      return parseInt(result.rows[0].count);
    } catch (error) {
      console.error(`Error counting ${this.tableName}:`, error);
      throw error;
    }
  }

  // Transaction helper
  async withTransaction<R>(callback: (client: PoolClient) => Promise<R>): Promise<R> {
    return postgres.transaction(callback);
  }

  // Utility methods for building queries
  protected buildWhereClause(filters: Record<string, any>): { clause: string; values: any[] } {
    const conditions: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        if (Array.isArray(value)) {
          // Handle array filters (e.g., cuisine_types && $1)
          conditions.push(`${key} && $${paramIndex}`);
          values.push(value);
        } else if (typeof value === 'object' && value.start && value.end) {
          // Handle date range filters
          conditions.push(`${key} BETWEEN $${paramIndex} AND $${paramIndex + 1}`);
          values.push(value.start, value.end);
          paramIndex++;
        } else {
          // Handle simple equality filters
          conditions.push(`${key} = $${paramIndex}`);
          values.push(value);
        }
        paramIndex++;
      }
    });

    const clause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    return { clause, values };
  }

  protected buildOrderClause(orderBy?: string, orderDirection: 'ASC' | 'DESC' = 'DESC'): string {
    if (!orderBy) return 'ORDER BY created_at DESC';
    return `ORDER BY ${orderBy} ${orderDirection}`;
  }

  protected buildPaginationClause(pagination?: PaginationOptions): { clause: string; values: any[] } {
    const page = pagination?.page || 1;
    const limit = Math.min(pagination?.limit || 20, 100);
    const offset = (page - 1) * limit;

    return {
      clause: 'LIMIT $1 OFFSET $2',
      values: [limit, offset]
    };
  }

  // Helper for handling JSONB fields
  protected parseJsonField(value: any): any {
    if (typeof value === 'string') {
      try {
        return JSON.parse(value);
      } catch {
        return value;
      }
    }
    return value;
  }

  // Helper for handling array fields
  protected parseArrayField(value: any): any[] {
    if (typeof value === 'string') {
      // PostgreSQL array format: {item1,item2,item3}
      if (value.startsWith('{') && value.endsWith('}')) {
        return value.slice(1, -1).split(',').filter(item => item.length > 0);
      }
      return [value];
    }
    return Array.isArray(value) ? value : [];
  }

  // Helper for handling coordinates (PostGIS POINT)
  protected parseCoordinates(value: any): { latitude: number; longitude: number } | null {
    if (!value) return null;
    
    if (typeof value === 'string') {
      // PostGIS POINT format: (longitude,latitude)
      const match = value.match(/\(([^,]+),([^)]+)\)/);
      if (match) {
        return {
          longitude: parseFloat(match[1]),
          latitude: parseFloat(match[2])
        };
      }
    }
    
    return null;
  }

  // Helper for formatting coordinates for database insertion
  protected formatCoordinates(coordinates: { latitude: number; longitude: number }): string {
    return `POINT(${coordinates.longitude} ${coordinates.latitude})`;
  }
}