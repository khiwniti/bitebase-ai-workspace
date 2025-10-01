import { BaseRepository } from './BaseRepository';
import { 
  Transaction, 
  CreateTransactionInput, 
  TransactionFilter,
  TransactionChannel,
  PaginationOptions,
  PaginationResult
} from '../types';
import { validateCreateTransaction, validateBatchTransactions } from '../validation';
import { postgres } from '../../database/postgres';

export class TransactionRepository extends BaseRepository<Transaction, CreateTransactionInput, never> {
  constructor() {
    super('transactions');
  }

  mapRowToEntity(row: any): Transaction {
    return {
      id: row.id,
      restaurantId: row.restaurant_id,
      menuItemId: row.menu_item_id,
      orderTimestamp: new Date(row.order_timestamp),
      quantity: parseInt(row.quantity),
      unitPrice: parseFloat(row.unit_price),
      totalAmount: parseFloat(row.total_amount),
      channel: row.channel as TransactionChannel,
      platform: row.platform,
      customerSegment: row.customer_segment,
      createdAt: new Date(row.created_at)
    };
  }

  validateCreate(input: CreateTransactionInput): void {
    validateCreateTransaction(input);
  }

  validateUpdate(): void {
    throw new Error('Transactions cannot be updated');
  }

  async create(input: CreateTransactionInput): Promise<Transaction> {
    this.validateCreate(input);

    try {
      const result = await postgres.query(
        `INSERT INTO transactions (
          restaurant_id, menu_item_id, order_timestamp, quantity,
          unit_price, total_amount, channel, platform, customer_segment
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        RETURNING *`,
        [
          input.restaurantId,
          input.menuItemId,
          input.orderTimestamp,
          input.quantity,
          input.unitPrice,
          input.totalAmount,
          input.channel,
          input.platform,
          input.customerSegment
        ]
      );

      return this.mapRowToEntity(result.rows[0]);
    } catch (error) {
      console.error('Error creating transaction:', error);
      throw error;
    }
  }

  // Transactions cannot be updated
  async update(): Promise<never> {
    throw new Error('Transactions cannot be updated');
  }

  async findByFilter(filter: TransactionFilter, pagination?: PaginationOptions): Promise<PaginationResult<Transaction>> {
    try {
      const conditions: string[] = [];
      const values: any[] = [];
      let paramIndex = 1;

      if (filter.restaurantId) {
        conditions.push(`restaurant_id = $${paramIndex++}`);
        values.push(filter.restaurantId);
      }

      if (filter.menuItemId) {
        conditions.push(`menu_item_id = $${paramIndex++}`);
        values.push(filter.menuItemId);
      }

      if (filter.channel) {
        conditions.push(`channel = $${paramIndex++}`);
        values.push(filter.channel);
      }

      if (filter.platform) {
        conditions.push(`platform = $${paramIndex++}`);
        values.push(filter.platform);
      }

      if (filter.dateRange) {
        conditions.push(`order_timestamp BETWEEN $${paramIndex} AND $${paramIndex + 1}`);
        values.push(filter.dateRange.start, filter.dateRange.end);
        paramIndex += 2;
      }

      const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

      // Get total count
      const countResult = await postgres.query(
        `SELECT COUNT(*) FROM transactions ${whereClause}`,
        values
      );
      const total = parseInt(countResult.rows[0].count);

      // Get paginated data
      const page = pagination?.page || 1;
      const limit = Math.min(pagination?.limit || 20, 100);
      const offset = (page - 1) * limit;

      const result = await postgres.query(
        `SELECT * FROM transactions ${whereClause} 
         ORDER BY order_timestamp DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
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
      console.error('Error finding transactions by filter:', error);
      throw error;
    }
  }

  async findByRestaurant(restaurantId: string, pagination?: PaginationOptions): Promise<PaginationResult<Transaction>> {
    return this.findByFilter({ restaurantId }, pagination);
  }

  async findByMenuItem(menuItemId: string, pagination?: PaginationOptions): Promise<PaginationResult<Transaction>> {
    return this.findByFilter({ menuItemId }, pagination);
  }

  async findByDateRange(start: Date, end: Date, pagination?: PaginationOptions): Promise<PaginationResult<Transaction>> {
    return this.findByFilter({ dateRange: { start, end } }, pagination);
  }

  async getRevenueStats(restaurantId?: string, dateRange?: { start: Date; end: Date }): Promise<{
    totalRevenue: number;
    totalTransactions: number;
    averageOrderValue: number;
    totalQuantity: number;
  }> {
    try {
      const conditions: string[] = [];
      const values: any[] = [];
      let paramIndex = 1;

      if (restaurantId) {
        conditions.push(`restaurant_id = $${paramIndex++}`);
        values.push(restaurantId);
      }

      if (dateRange) {
        conditions.push(`order_timestamp BETWEEN $${paramIndex} AND $${paramIndex + 1}`);
        values.push(dateRange.start, dateRange.end);
        paramIndex += 2;
      }

      const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

      const result = await postgres.query(
        `SELECT 
          SUM(total_amount) as total_revenue,
          COUNT(*) as total_transactions,
          AVG(total_amount) as average_order_value,
          SUM(quantity) as total_quantity
         FROM transactions ${whereClause}`,
        values
      );

      const row = result.rows[0];
      return {
        totalRevenue: row.total_revenue ? parseFloat(row.total_revenue) : 0,
        totalTransactions: parseInt(row.total_transactions || '0'),
        averageOrderValue: row.average_order_value ? parseFloat(row.average_order_value) : 0,
        totalQuantity: parseInt(row.total_quantity || '0')
      };
    } catch (error) {
      console.error('Error getting revenue stats:', error);
      throw error;
    }
  }

  async getChannelStats(restaurantId?: string, dateRange?: { start: Date; end: Date }): Promise<Array<{
    channel: TransactionChannel;
    revenue: number;
    transactions: number;
    averageOrderValue: number;
  }>> {
    try {
      const conditions: string[] = [];
      const values: any[] = [];
      let paramIndex = 1;

      if (restaurantId) {
        conditions.push(`restaurant_id = $${paramIndex++}`);
        values.push(restaurantId);
      }

      if (dateRange) {
        conditions.push(`order_timestamp BETWEEN $${paramIndex} AND $${paramIndex + 1}`);
        values.push(dateRange.start, dateRange.end);
        paramIndex += 2;
      }

      const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

      const result = await postgres.query(
        `SELECT 
          channel,
          SUM(total_amount) as revenue,
          COUNT(*) as transactions,
          AVG(total_amount) as average_order_value
         FROM transactions ${whereClause}
         GROUP BY channel
         ORDER BY revenue DESC`,
        values
      );

      return result.rows.map(row => ({
        channel: row.channel as TransactionChannel,
        revenue: parseFloat(row.revenue),
        transactions: parseInt(row.transactions),
        averageOrderValue: parseFloat(row.average_order_value)
      }));
    } catch (error) {
      console.error('Error getting channel stats:', error);
      throw error;
    }
  }

  async getPlatformStats(restaurantId?: string, dateRange?: { start: Date; end: Date }): Promise<Array<{
    platform: string;
    revenue: number;
    transactions: number;
    averageOrderValue: number;
  }>> {
    try {
      const conditions: string[] = [];
      const values: any[] = [];
      let paramIndex = 1;

      if (restaurantId) {
        conditions.push(`restaurant_id = $${paramIndex++}`);
        values.push(restaurantId);
      }

      if (dateRange) {
        conditions.push(`order_timestamp BETWEEN $${paramIndex} AND $${paramIndex + 1}`);
        values.push(dateRange.start, dateRange.end);
        paramIndex += 2;
      }

      const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')} AND platform IS NOT NULL` : 'WHERE platform IS NOT NULL';

      const result = await postgres.query(
        `SELECT 
          platform,
          SUM(total_amount) as revenue,
          COUNT(*) as transactions,
          AVG(total_amount) as average_order_value
         FROM transactions ${whereClause}
         GROUP BY platform
         ORDER BY revenue DESC`,
        values
      );

      return result.rows.map(row => ({
        platform: row.platform,
        revenue: parseFloat(row.revenue),
        transactions: parseInt(row.transactions),
        averageOrderValue: parseFloat(row.average_order_value)
      }));
    } catch (error) {
      console.error('Error getting platform stats:', error);
      throw error;
    }
  }

  async getHourlyStats(restaurantId?: string, dateRange?: { start: Date; end: Date }): Promise<Array<{
    hour: number;
    revenue: number;
    transactions: number;
  }>> {
    try {
      const conditions: string[] = [];
      const values: any[] = [];
      let paramIndex = 1;

      if (restaurantId) {
        conditions.push(`restaurant_id = $${paramIndex++}`);
        values.push(restaurantId);
      }

      if (dateRange) {
        conditions.push(`order_timestamp BETWEEN $${paramIndex} AND $${paramIndex + 1}`);
        values.push(dateRange.start, dateRange.end);
        paramIndex += 2;
      }

      const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

      const result = await postgres.query(
        `SELECT 
          EXTRACT(HOUR FROM order_timestamp) as hour,
          SUM(total_amount) as revenue,
          COUNT(*) as transactions
         FROM transactions ${whereClause}
         GROUP BY EXTRACT(HOUR FROM order_timestamp)
         ORDER BY hour`,
        values
      );

      return result.rows.map(row => ({
        hour: parseInt(row.hour),
        revenue: parseFloat(row.revenue),
        transactions: parseInt(row.transactions)
      }));
    } catch (error) {
      console.error('Error getting hourly stats:', error);
      throw error;
    }
  }

  async getDailyStats(restaurantId?: string, dateRange?: { start: Date; end: Date }): Promise<Array<{
    date: string;
    revenue: number;
    transactions: number;
    averageOrderValue: number;
  }>> {
    try {
      const conditions: string[] = [];
      const values: any[] = [];
      let paramIndex = 1;

      if (restaurantId) {
        conditions.push(`restaurant_id = $${paramIndex++}`);
        values.push(restaurantId);
      }

      if (dateRange) {
        conditions.push(`order_timestamp BETWEEN $${paramIndex} AND $${paramIndex + 1}`);
        values.push(dateRange.start, dateRange.end);
        paramIndex += 2;
      }

      const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

      const result = await postgres.query(
        `SELECT 
          DATE(order_timestamp) as date,
          SUM(total_amount) as revenue,
          COUNT(*) as transactions,
          AVG(total_amount) as average_order_value
         FROM transactions ${whereClause}
         GROUP BY DATE(order_timestamp)
         ORDER BY date DESC`,
        values
      );

      return result.rows.map(row => ({
        date: row.date,
        revenue: parseFloat(row.revenue),
        transactions: parseInt(row.transactions),
        averageOrderValue: parseFloat(row.average_order_value)
      }));
    } catch (error) {
      console.error('Error getting daily stats:', error);
      throw error;
    }
  }

  async getTopMenuItems(restaurantId?: string, dateRange?: { start: Date; end: Date }, limit: number = 10): Promise<Array<{
    menuItemId: string;
    revenue: number;
    quantity: number;
    transactions: number;
  }>> {
    try {
      const conditions: string[] = [];
      const values: any[] = [];
      let paramIndex = 1;

      if (restaurantId) {
        conditions.push(`restaurant_id = $${paramIndex++}`);
        values.push(restaurantId);
      }

      if (dateRange) {
        conditions.push(`order_timestamp BETWEEN $${paramIndex} AND $${paramIndex + 1}`);
        values.push(dateRange.start, dateRange.end);
        paramIndex += 2;
      }

      const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

      const result = await postgres.query(
        `SELECT 
          menu_item_id,
          SUM(total_amount) as revenue,
          SUM(quantity) as quantity,
          COUNT(*) as transactions
         FROM transactions ${whereClause}
         GROUP BY menu_item_id
         ORDER BY revenue DESC
         LIMIT $${paramIndex}`,
        [...values, limit]
      );

      return result.rows.map(row => ({
        menuItemId: row.menu_item_id,
        revenue: parseFloat(row.revenue),
        quantity: parseInt(row.quantity),
        transactions: parseInt(row.transactions)
      }));
    } catch (error) {
      console.error('Error getting top menu items:', error);
      throw error;
    }
  }

  async bulkCreate(inputs: CreateTransactionInput[]): Promise<Transaction[]> {
    if (inputs.length === 0) return [];

    // Validate all inputs first
    validateBatchTransactions(inputs);

    try {
      return await this.withTransaction(async (client) => {
        const results: Transaction[] = [];

        // Process in batches of 100 for better performance
        const batchSize = 100;
        for (let i = 0; i < inputs.length; i += batchSize) {
          const batch = inputs.slice(i, i + batchSize);
          
          for (const input of batch) {
            const result = await client.query(
              `INSERT INTO transactions (
                restaurant_id, menu_item_id, order_timestamp, quantity,
                unit_price, total_amount, channel, platform, customer_segment
              ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
              RETURNING *`,
              [
                input.restaurantId,
                input.menuItemId,
                input.orderTimestamp,
                input.quantity,
                input.unitPrice,
                input.totalAmount,
                input.channel,
                input.platform,
                input.customerSegment
              ]
            );

            results.push(this.mapRowToEntity(result.rows[0]));
          }
        }

        return results;
      });
    } catch (error) {
      console.error('Error bulk creating transactions:', error);
      throw error;
    }
  }
}