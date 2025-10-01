import { BaseRepository } from './BaseRepository';
import { 
  Restaurant, 
  CreateRestaurantInput, 
  UpdateRestaurantInput, 
  RestaurantFilter,
  PaginationOptions,
  PaginationResult
} from '../types';
import { validateCreateRestaurant, validateUpdateRestaurant } from '../validation';
import { postgres } from '../../database/postgres';

export class RestaurantRepository extends BaseRepository<Restaurant, CreateRestaurantInput, UpdateRestaurantInput> {
  constructor() {
    super('restaurants');
  }

  mapRowToEntity(row: any): Restaurant {
    return {
      id: row.id,
      name: row.name,
      cuisineTypes: this.parseArrayField(row.cuisine_types),
      address: row.address,
      district: row.district,
      coordinates: this.parseCoordinates(row.coordinates),
      phone: row.phone,
      operatingHours: this.parseJsonField(row.operating_hours),
      deliveryPlatforms: this.parseArrayField(row.delivery_platforms),
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at)
    };
  }

  validateCreate(input: CreateRestaurantInput): void {
    validateCreateRestaurant(input);
  }

  validateUpdate(input: UpdateRestaurantInput): void {
    validateUpdateRestaurant(input);
  }

  async create(input: CreateRestaurantInput): Promise<Restaurant> {
    this.validateCreate(input);

    try {
      const coordinatesValue = input.coordinates 
        ? this.formatCoordinates(input.coordinates)
        : null;

      const result = await postgres.query(
        `INSERT INTO restaurants (
          name, cuisine_types, address, district, coordinates, 
          phone, operating_hours, delivery_platforms
        ) VALUES ($1, $2, $3, $4, ${coordinatesValue ? '$5' : 'NULL'}, $6, $7, $8)
        RETURNING *`,
        [
          input.name,
          input.cuisineTypes,
          input.address,
          input.district,
          ...(coordinatesValue ? [coordinatesValue] : []),
          input.phone,
          JSON.stringify(input.operatingHours),
          input.deliveryPlatforms
        ].filter((_, index) => coordinatesValue || index !== 4)
      );

      return this.mapRowToEntity(result.rows[0]);
    } catch (error) {
      console.error('Error creating restaurant:', error);
      throw error;
    }
  }

  async update(id: string, input: UpdateRestaurantInput): Promise<Restaurant | null> {
    this.validateUpdate(input);

    try {
      const updates: string[] = [];
      const values: any[] = [];
      let paramIndex = 1;

      if (input.name !== undefined) {
        updates.push(`name = $${paramIndex++}`);
        values.push(input.name);
      }

      if (input.cuisineTypes !== undefined) {
        updates.push(`cuisine_types = $${paramIndex++}`);
        values.push(input.cuisineTypes);
      }

      if (input.address !== undefined) {
        updates.push(`address = $${paramIndex++}`);
        values.push(input.address);
      }

      if (input.district !== undefined) {
        updates.push(`district = $${paramIndex++}`);
        values.push(input.district);
      }

      if (input.coordinates !== undefined) {
        updates.push(`coordinates = $${paramIndex++}`);
        values.push(this.formatCoordinates(input.coordinates));
      }

      if (input.phone !== undefined) {
        updates.push(`phone = $${paramIndex++}`);
        values.push(input.phone);
      }

      if (input.operatingHours !== undefined) {
        updates.push(`operating_hours = $${paramIndex++}`);
        values.push(JSON.stringify(input.operatingHours));
      }

      if (input.deliveryPlatforms !== undefined) {
        updates.push(`delivery_platforms = $${paramIndex++}`);
        values.push(input.deliveryPlatforms);
      }

      if (updates.length === 0) {
        return this.findById(id);
      }

      updates.push(`updated_at = NOW()`);
      values.push(id);

      const result = await postgres.query(
        `UPDATE restaurants SET ${updates.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
        values
      );

      return result.rows.length > 0 ? this.mapRowToEntity(result.rows[0]) : null;
    } catch (error) {
      console.error('Error updating restaurant:', error);
      throw error;
    }
  }

  async findByFilter(filter: RestaurantFilter, pagination?: PaginationOptions): Promise<PaginationResult<Restaurant>> {
    try {
      const conditions: string[] = [];
      const values: any[] = [];
      let paramIndex = 1;

      if (filter.district) {
        conditions.push(`district = $${paramIndex++}`);
        values.push(filter.district);
      }

      if (filter.cuisineTypes && filter.cuisineTypes.length > 0) {
        conditions.push(`cuisine_types && $${paramIndex++}`);
        values.push(filter.cuisineTypes);
      }

      if (filter.deliveryPlatforms && filter.deliveryPlatforms.length > 0) {
        conditions.push(`delivery_platforms && $${paramIndex++}`);
        values.push(filter.deliveryPlatforms);
      }

      const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

      // Get total count
      const countResult = await postgres.query(
        `SELECT COUNT(*) FROM restaurants ${whereClause}`,
        values
      );
      const total = parseInt(countResult.rows[0].count);

      // Get paginated data
      const page = pagination?.page || 1;
      const limit = Math.min(pagination?.limit || 20, 100);
      const offset = (page - 1) * limit;

      const result = await postgres.query(
        `SELECT * FROM restaurants ${whereClause} 
         ORDER BY created_at DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
        [...values, limit, offset]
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
      console.error('Error finding restaurants by filter:', error);
      throw error;
    }
  }

  async findByDistrict(district: string, pagination?: PaginationOptions): Promise<PaginationResult<Restaurant>> {
    return this.findByFilter({ district }, pagination);
  }

  async findByCuisineType(cuisineType: string, pagination?: PaginationOptions): Promise<PaginationResult<Restaurant>> {
    return this.findByFilter({ cuisineTypes: [cuisineType] }, pagination);
  }

  async findByDeliveryPlatform(platform: string, pagination?: PaginationOptions): Promise<PaginationResult<Restaurant>> {
    return this.findByFilter({ deliveryPlatforms: [platform] }, pagination);
  }

  async findNearby(coordinates: { latitude: number; longitude: number }, radiusKm: number = 5): Promise<Restaurant[]> {
    try {
      // Use PostGIS ST_DWithin for geographic distance calculation
      const result = await postgres.query(
        `SELECT *, ST_Distance(coordinates, ST_GeogFromText('POINT($1 $2)')) as distance
         FROM restaurants 
         WHERE ST_DWithin(coordinates, ST_GeogFromText('POINT($1 $2)'), $3)
         ORDER BY distance`,
        [coordinates.longitude, coordinates.latitude, radiusKm * 1000] // Convert km to meters
      );

      return result.rows.map(row => this.mapRowToEntity(row));
    } catch (error) {
      console.error('Error finding nearby restaurants:', error);
      throw error;
    }
  }

  async getDistrictStats(): Promise<Array<{ district: string; count: number; avgRating?: number }>> {
    try {
      const result = await postgres.query(`
        SELECT 
          r.district,
          COUNT(r.id) as count,
          AVG(rev.rating) as avg_rating
        FROM restaurants r
        LEFT JOIN reviews rev ON r.id = rev.restaurant_id
        WHERE r.district IS NOT NULL
        GROUP BY r.district
        ORDER BY count DESC
      `);

      return result.rows.map(row => ({
        district: row.district,
        count: parseInt(row.count),
        avgRating: row.avg_rating ? parseFloat(row.avg_rating) : undefined
      }));
    } catch (error) {
      console.error('Error getting district stats:', error);
      throw error;
    }
  }

  async getCuisineStats(): Promise<Array<{ cuisine: string; count: number }>> {
    try {
      const result = await postgres.query(`
        SELECT 
          UNNEST(cuisine_types) as cuisine,
          COUNT(*) as count
        FROM restaurants
        GROUP BY cuisine
        ORDER BY count DESC
      `);

      return result.rows.map(row => ({
        cuisine: row.cuisine,
        count: parseInt(row.count)
      }));
    } catch (error) {
      console.error('Error getting cuisine stats:', error);
      throw error;
    }
  }

  async search(query: string, pagination?: PaginationOptions): Promise<PaginationResult<Restaurant>> {
    try {
      const searchQuery = `%${query.toLowerCase()}%`;
      
      // Get total count
      const countResult = await postgres.query(`
        SELECT COUNT(*) FROM restaurants 
        WHERE LOWER(name) LIKE $1 
           OR LOWER(address) LIKE $1 
           OR LOWER(district) LIKE $1
           OR EXISTS (
             SELECT 1 FROM UNNEST(cuisine_types) as cuisine 
             WHERE LOWER(cuisine) LIKE $1
           )
      `, [searchQuery]);
      
      const total = parseInt(countResult.rows[0].count);

      // Get paginated data
      const page = pagination?.page || 1;
      const limit = Math.min(pagination?.limit || 20, 100);
      const offset = (page - 1) * limit;

      const result = await postgres.query(`
        SELECT * FROM restaurants 
        WHERE LOWER(name) LIKE $1 
           OR LOWER(address) LIKE $1 
           OR LOWER(district) LIKE $1
           OR EXISTS (
             SELECT 1 FROM UNNEST(cuisine_types) as cuisine 
             WHERE LOWER(cuisine) LIKE $1
           )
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
      console.error('Error searching restaurants:', error);
      throw error;
    }
  }
}