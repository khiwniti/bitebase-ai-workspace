import { BaseRepository } from './BaseRepository';
import { 
  MenuItem, 
  CreateMenuItemInput, 
  UpdateMenuItemInput,
  PaginationOptions,
  PaginationResult
} from '../types';
import { validateCreateMenuItem, validateUpdateMenuItem } from '../validation';
import { postgres } from '../../database/postgres';

export class MenuItemRepository extends BaseRepository<MenuItem, CreateMenuItemInput, UpdateMenuItemInput> {
  constructor() {
    super('menu_items');
  }

  mapRowToEntity(row: any): MenuItem {
    return {
      id: row.id,
      restaurantId: row.restaurant_id,
      canonicalName: row.canonical_name,
      rawNames: this.parseJsonField(row.raw_names),
      category: row.category,
      subcategory: row.subcategory,
      basePrice: row.base_price ? parseFloat(row.base_price) : undefined,
      cost: row.cost ? parseFloat(row.cost) : undefined,
      description: row.description,
      ingredients: this.parseArrayField(row.ingredients),
      allergens: this.parseArrayField(row.allergens),
      createdAt: new Date(row.created_at)
    };
  }

  validateCreate(input: CreateMenuItemInput): void {
    validateCreateMenuItem(input);
  }

  validateUpdate(input: UpdateMenuItemInput): void {
    validateUpdateMenuItem(input);
  }

  async create(input: CreateMenuItemInput): Promise<MenuItem> {
    this.validateCreate(input);

    try {
      const result = await postgres.query(
        `INSERT INTO menu_items (
          restaurant_id, canonical_name, raw_names, category, subcategory,
          base_price, cost, description, ingredients, allergens
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
        RETURNING *`,
        [
          input.restaurantId,
          input.canonicalName,
          JSON.stringify(input.rawNames || {}),
          input.category,
          input.subcategory,
          input.basePrice,
          input.cost,
          input.description,
          input.ingredients || [],
          input.allergens || []
        ]
      );

      return this.mapRowToEntity(result.rows[0]);
    } catch (error) {
      console.error('Error creating menu item:', error);
      throw error;
    }
  }

  async update(id: string, input: UpdateMenuItemInput): Promise<MenuItem | null> {
    this.validateUpdate(input);

    try {
      const updates: string[] = [];
      const values: any[] = [];
      let paramIndex = 1;

      if (input.canonicalName !== undefined) {
        updates.push(`canonical_name = $${paramIndex++}`);
        values.push(input.canonicalName);
      }

      if (input.rawNames !== undefined) {
        updates.push(`raw_names = $${paramIndex++}`);
        values.push(JSON.stringify(input.rawNames));
      }

      if (input.category !== undefined) {
        updates.push(`category = $${paramIndex++}`);
        values.push(input.category);
      }

      if (input.subcategory !== undefined) {
        updates.push(`subcategory = $${paramIndex++}`);
        values.push(input.subcategory);
      }

      if (input.basePrice !== undefined) {
        updates.push(`base_price = $${paramIndex++}`);
        values.push(input.basePrice);
      }

      if (input.cost !== undefined) {
        updates.push(`cost = $${paramIndex++}`);
        values.push(input.cost);
      }

      if (input.description !== undefined) {
        updates.push(`description = $${paramIndex++}`);
        values.push(input.description);
      }

      if (input.ingredients !== undefined) {
        updates.push(`ingredients = $${paramIndex++}`);
        values.push(input.ingredients);
      }

      if (input.allergens !== undefined) {
        updates.push(`allergens = $${paramIndex++}`);
        values.push(input.allergens);
      }

      if (updates.length === 0) {
        return this.findById(id);
      }

      values.push(id);

      const result = await postgres.query(
        `UPDATE menu_items SET ${updates.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
        values
      );

      return result.rows.length > 0 ? this.mapRowToEntity(result.rows[0]) : null;
    } catch (error) {
      console.error('Error updating menu item:', error);
      throw error;
    }
  }

  async findByRestaurant(restaurantId: string, pagination?: PaginationOptions): Promise<PaginationResult<MenuItem>> {
    try {
      // Get total count
      const countResult = await postgres.query(
        'SELECT COUNT(*) FROM menu_items WHERE restaurant_id = $1',
        [restaurantId]
      );
      const total = parseInt(countResult.rows[0].count);

      // Get paginated data
      const page = pagination?.page || 1;
      const limit = Math.min(pagination?.limit || 20, 100);
      const offset = (page - 1) * limit;

      const result = await postgres.query(
        `SELECT * FROM menu_items 
         WHERE restaurant_id = $1 
         ORDER BY category, canonical_name 
         LIMIT $2 OFFSET $3`,
        [restaurantId, limit, offset]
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
      console.error('Error finding menu items by restaurant:', error);
      throw error;
    }
  }

  async findByCategory(category: string, pagination?: PaginationOptions): Promise<PaginationResult<MenuItem>> {
    try {
      // Get total count
      const countResult = await postgres.query(
        'SELECT COUNT(*) FROM menu_items WHERE category = $1',
        [category]
      );
      const total = parseInt(countResult.rows[0].count);

      // Get paginated data
      const page = pagination?.page || 1;
      const limit = Math.min(pagination?.limit || 20, 100);
      const offset = (page - 1) * limit;

      const result = await postgres.query(
        `SELECT * FROM menu_items 
         WHERE category = $1 
         ORDER BY canonical_name 
         LIMIT $2 OFFSET $3`,
        [category, limit, offset]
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
      console.error('Error finding menu items by category:', error);
      throw error;
    }
  }

  async findByIngredient(ingredient: string, pagination?: PaginationOptions): Promise<PaginationResult<MenuItem>> {
    try {
      // Get total count
      const countResult = await postgres.query(
        'SELECT COUNT(*) FROM menu_items WHERE $1 = ANY(ingredients)',
        [ingredient]
      );
      const total = parseInt(countResult.rows[0].count);

      // Get paginated data
      const page = pagination?.page || 1;
      const limit = Math.min(pagination?.limit || 20, 100);
      const offset = (page - 1) * limit;

      const result = await postgres.query(
        `SELECT * FROM menu_items 
         WHERE $1 = ANY(ingredients)
         ORDER BY canonical_name 
         LIMIT $2 OFFSET $3`,
        [ingredient, limit, offset]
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
      console.error('Error finding menu items by ingredient:', error);
      throw error;
    }
  }

  async findByAllergen(allergen: string, pagination?: PaginationOptions): Promise<PaginationResult<MenuItem>> {
    try {
      // Get total count
      const countResult = await postgres.query(
        'SELECT COUNT(*) FROM menu_items WHERE $1 = ANY(allergens)',
        [allergen]
      );
      const total = parseInt(countResult.rows[0].count);

      // Get paginated data
      const page = pagination?.page || 1;
      const limit = Math.min(pagination?.limit || 20, 100);
      const offset = (page - 1) * limit;

      const result = await postgres.query(
        `SELECT * FROM menu_items 
         WHERE $1 = ANY(allergens)
         ORDER BY canonical_name 
         LIMIT $2 OFFSET $3`,
        [allergen, limit, offset]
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
      console.error('Error finding menu items by allergen:', error);
      throw error;
    }
  }

  async getPriceRange(restaurantId?: string): Promise<{ min: number; max: number; avg: number }> {
    try {
      const whereClause = restaurantId ? 'WHERE restaurant_id = $1 AND base_price IS NOT NULL' : 'WHERE base_price IS NOT NULL';
      const params = restaurantId ? [restaurantId] : [];

      const result = await postgres.query(
        `SELECT 
          MIN(base_price) as min_price,
          MAX(base_price) as max_price,
          AVG(base_price) as avg_price
         FROM menu_items ${whereClause}`,
        params
      );

      const row = result.rows[0];
      return {
        min: row.min_price ? parseFloat(row.min_price) : 0,
        max: row.max_price ? parseFloat(row.max_price) : 0,
        avg: row.avg_price ? parseFloat(row.avg_price) : 0
      };
    } catch (error) {
      console.error('Error getting price range:', error);
      throw error;
    }
  }

  async getCategoryStats(restaurantId?: string): Promise<Array<{ category: string; count: number; avgPrice: number }>> {
    try {
      const whereClause = restaurantId ? 'WHERE restaurant_id = $1' : '';
      const params = restaurantId ? [restaurantId] : [];

      const result = await postgres.query(
        `SELECT 
          category,
          COUNT(*) as count,
          AVG(base_price) as avg_price
         FROM menu_items 
         ${whereClause}
         GROUP BY category
         ORDER BY count DESC`,
        params
      );

      return result.rows.map(row => ({
        category: row.category || 'Uncategorized',
        count: parseInt(row.count),
        avgPrice: row.avg_price ? parseFloat(row.avg_price) : 0
      }));
    } catch (error) {
      console.error('Error getting category stats:', error);
      throw error;
    }
  }

  async search(query: string, restaurantId?: string, pagination?: PaginationOptions): Promise<PaginationResult<MenuItem>> {
    try {
      const searchQuery = `%${query.toLowerCase()}%`;
      const baseWhere = restaurantId 
        ? 'restaurant_id = $2 AND' 
        : '';
      const params = restaurantId ? [searchQuery, restaurantId] : [searchQuery];

      // Get total count
      const countResult = await postgres.query(`
        SELECT COUNT(*) FROM menu_items 
        WHERE ${baseWhere} (
          LOWER(canonical_name) LIKE $1 
          OR LOWER(description) LIKE $1
          OR LOWER(category) LIKE $1
          OR EXISTS (
            SELECT 1 FROM UNNEST(ingredients) as ingredient 
            WHERE LOWER(ingredient) LIKE $1
          )
        )
      `, params);
      
      const total = parseInt(countResult.rows[0].count);

      // Get paginated data
      const page = pagination?.page || 1;
      const limit = Math.min(pagination?.limit || 20, 100);
      const offset = (page - 1) * limit;

      const paginationParams = restaurantId 
        ? [searchQuery, restaurantId, limit, offset]
        : [searchQuery, limit, offset];

      const result = await postgres.query(`
        SELECT * FROM menu_items 
        WHERE ${baseWhere} (
          LOWER(canonical_name) LIKE $1 
          OR LOWER(description) LIKE $1
          OR LOWER(category) LIKE $1
          OR EXISTS (
            SELECT 1 FROM UNNEST(ingredients) as ingredient 
            WHERE LOWER(ingredient) LIKE $1
          )
        )
        ORDER BY 
          CASE WHEN LOWER(canonical_name) LIKE $1 THEN 1 ELSE 2 END,
          canonical_name
        LIMIT $${restaurantId ? 3 : 2} OFFSET $${restaurantId ? 4 : 3}
      `, paginationParams);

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
      console.error('Error searching menu items:', error);
      throw error;
    }
  }

  async bulkCreate(inputs: CreateMenuItemInput[]): Promise<MenuItem[]> {
    if (inputs.length === 0) return [];

    // Validate all inputs first
    inputs.forEach(input => this.validateCreate(input));

    try {
      return await this.withTransaction(async (client) => {
        const results: MenuItem[] = [];

        for (const input of inputs) {
          const result = await client.query(
            `INSERT INTO menu_items (
              restaurant_id, canonical_name, raw_names, category, subcategory,
              base_price, cost, description, ingredients, allergens
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
            RETURNING *`,
            [
              input.restaurantId,
              input.canonicalName,
              JSON.stringify(input.rawNames || {}),
              input.category,
              input.subcategory,
              input.basePrice,
              input.cost,
              input.description,
              input.ingredients || [],
              input.allergens || []
            ]
          );

          results.push(this.mapRowToEntity(result.rows[0]));
        }

        return results;
      });
    } catch (error) {
      console.error('Error bulk creating menu items:', error);
      throw error;
    }
  }
}