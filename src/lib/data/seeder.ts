/**
 * Data seeding scripts for Bangkok F&B dataset
 */

import { BangkokDataGenerator } from './generators';
import { DataGenerationOptions } from './models';

export interface SeedingOptions {
  preset?: 'small' | 'medium' | 'large' | 'custom';
  customOptions?: Partial<DataGenerationOptions>;
  outputFormat?: 'json' | 'csv' | 'sql';
  outputPath?: string;
  verbose?: boolean;
}

/**
 * Data Seeder for Bangkok F&B Dataset
 */
export class BangkokDataSeeder {
  private static readonly PRESETS: Record<string, DataGenerationOptions> = {
    small: {
      restaurantCount: 50,
      menuItemsPerRestaurant: { min: 10, max: 25 },
      transactionsPerDay: { min: 5, max: 20 },
      reviewsPerRestaurant: { min: 5, max: 30 },
      dateRange: {
        start: new Date(2024, 0, 1), // January 1, 2024
        end: new Date(2024, 2, 31)   // March 31, 2024
      },
      includeSeasonality: true,
      includeWeatherEffects: true,
      includeHolidayEffects: true
    },
    medium: {
      restaurantCount: 200,
      menuItemsPerRestaurant: { min: 15, max: 40 },
      transactionsPerDay: { min: 10, max: 50 },
      reviewsPerRestaurant: { min: 10, max: 100 },
      dateRange: {
        start: new Date(2024, 0, 1), // January 1, 2024
        end: new Date(2024, 5, 30)   // June 30, 2024
      },
      includeSeasonality: true,
      includeWeatherEffects: true,
      includeHolidayEffects: true
    },
    large: {
      restaurantCount: 1000,
      menuItemsPerRestaurant: { min: 20, max: 60 },
      transactionsPerDay: { min: 20, max: 100 },
      reviewsPerRestaurant: { min: 20, max: 200 },
      dateRange: {
        start: new Date(2023, 0, 1), // January 1, 2023
        end: new Date(2024, 11, 31)  // December 31, 2024
      },
      includeSeasonality: true,
      includeWeatherEffects: true,
      includeHolidayEffects: true
    }
  };

  /**
   * Seed data with specified options
   */
  static async seedData(options: SeedingOptions = {}): Promise<{
    restaurants: any[];
    menuItems: any[];
    transactions: any[];
    reviews: any[];
    statistics: any;
  }> {
    const {
      preset = 'medium',
      customOptions = {},
      outputFormat = 'json',
      outputPath,
      verbose = true
    } = options;

    if (verbose) {
      console.log('🌱 Starting Bangkok F&B data seeding...');
      console.log(`📊 Using preset: ${preset}`);
    }

    // Get generation options
    const baseOptions = this.PRESETS[preset] || this.PRESETS.medium;
    const generationOptions: DataGenerationOptions = {
      ...baseOptions,
      ...customOptions
    };

    if (verbose) {
      console.log('⚙️  Generation options:', {
        restaurants: generationOptions.restaurantCount,
        menuItemsRange: generationOptions.menuItemsPerRestaurant,
        transactionsRange: generationOptions.transactionsPerDay,
        reviewsRange: generationOptions.reviewsPerRestaurant,
        dateRange: {
          start: generationOptions.dateRange.start.toISOString().split('T')[0],
          end: generationOptions.dateRange.end.toISOString().split('T')[0]
        }
      });
    }

    // Generate data
    const startTime = Date.now();
    const dataset = BangkokDataGenerator.generateDataset(generationOptions);
    const endTime = Date.now();

    // Calculate statistics
    const statistics = this.calculateStatistics(dataset, generationOptions);

    if (verbose) {
      console.log('✅ Data generation completed!');
      console.log(`⏱️  Generation time: ${endTime - startTime}ms`);
      console.log('📈 Dataset statistics:', statistics);
    }

    // Export data if path specified
    if (outputPath) {
      await this.exportData(dataset, outputFormat, outputPath, verbose);
    }

    return {
      ...dataset,
      statistics
    };
  }

  /**
   * Seed data for development environment
   */
  static async seedDevelopment(): Promise<any> {
    console.log('🚀 Seeding development data...');
    
    return this.seedData({
      preset: 'small',
      verbose: true,
      customOptions: {
        restaurantCount: 25,
        dateRange: {
          start: new Date(2024, 9, 1), // October 1, 2024
          end: new Date(2024, 10, 30)  // November 30, 2024
        }
      }
    });
  }

  /**
   * Seed data for testing environment
   */
  static async seedTesting(): Promise<any> {
    console.log('🧪 Seeding test data...');
    
    return this.seedData({
      preset: 'small',
      verbose: false,
      customOptions: {
        restaurantCount: 10,
        menuItemsPerRestaurant: { min: 5, max: 15 },
        transactionsPerDay: { min: 2, max: 10 },
        reviewsPerRestaurant: { min: 2, max: 10 },
        dateRange: {
          start: new Date(2024, 10, 1), // November 1, 2024
          end: new Date(2024, 10, 7)   // November 7, 2024
        }
      }
    });
  }

  /**
   * Seed data for demo environment
   */
  static async seedDemo(): Promise<any> {
    console.log('🎭 Seeding demo data...');
    
    return this.seedData({
      preset: 'medium',
      verbose: true,
      customOptions: {
        restaurantCount: 100,
        dateRange: {
          start: new Date(2024, 6, 1), // July 1, 2024
          end: new Date(2024, 10, 30)  // November 30, 2024
        }
      }
    });
  }

  /**
   * Calculate dataset statistics
   */
  private static calculateStatistics(dataset: any, options: DataGenerationOptions): any {
    const { restaurants, menuItems, transactions, reviews } = dataset;

    // Basic counts
    const basicStats = {
      totalRestaurants: restaurants.length,
      totalMenuItems: menuItems.length,
      totalTransactions: transactions.length,
      totalReviews: reviews.length,
      averageMenuItemsPerRestaurant: Math.round(menuItems.length / restaurants.length),
      averageReviewsPerRestaurant: Math.round(reviews.length / restaurants.length)
    };

    // Restaurant statistics
    const restaurantStats = {
      byDistrict: this.groupBy(restaurants, 'district'),
      byCuisine: this.groupBy(restaurants, 'cuisine'),
      byPriceRange: this.groupBy(restaurants, 'priceRange'),
      averageRating: this.average(restaurants.map(r => r.rating)),
      averageRevenue: this.average(restaurants.map(r => r.monthlyRevenue))
    };

    // Transaction statistics
    const transactionStats = {
      totalRevenue: transactions.reduce((sum, t) => sum + t.total, 0),
      averageOrderValue: this.average(transactions.map(t => t.total)),
      byOrderType: this.groupBy(transactions, 'orderType'),
      byPaymentMethod: this.groupBy(transactions, 'paymentMethod'),
      byWeatherCondition: this.groupBy(transactions, 'weatherCondition')
    };

    // Review statistics
    const reviewStats = {
      averageRating: this.average(reviews.map(r => r.rating)),
      bySentiment: this.groupBy(reviews, 'sentimentLabel'),
      byPlatform: this.groupBy(reviews, 'platform'),
      averageSentimentScore: this.average(reviews.map(r => r.sentimentScore))
    };

    // Time-based statistics
    const timeStats = this.calculateTimeBasedStats(transactions, options.dateRange);

    return {
      basic: basicStats,
      restaurants: restaurantStats,
      transactions: transactionStats,
      reviews: reviewStats,
      timeBased: timeStats,
      generationOptions: options
    };
  }

  /**
   * Calculate time-based statistics
   */
  private static calculateTimeBasedStats(transactions: any[], dateRange: { start: Date; end: Date }): any {
    const dailyRevenue: Record<string, number> = {};
    const monthlyRevenue: Record<string, number> = {};
    const weeklyRevenue: Record<string, number> = {};

    transactions.forEach(transaction => {
      const date = new Date(transaction.timestamp);
      const dateKey = date.toISOString().split('T')[0];
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      const weekKey = this.getWeekKey(date);

      dailyRevenue[dateKey] = (dailyRevenue[dateKey] || 0) + transaction.total;
      monthlyRevenue[monthKey] = (monthlyRevenue[monthKey] || 0) + transaction.total;
      weeklyRevenue[weekKey] = (weeklyRevenue[weekKey] || 0) + transaction.total;
    });

    return {
      dailyRevenue: Object.entries(dailyRevenue).map(([date, revenue]) => ({ date, revenue })),
      monthlyRevenue: Object.entries(monthlyRevenue).map(([month, revenue]) => ({ month, revenue })),
      weeklyRevenue: Object.entries(weeklyRevenue).map(([week, revenue]) => ({ week, revenue })),
      peakDay: this.findPeak(dailyRevenue),
      peakMonth: this.findPeak(monthlyRevenue),
      totalDays: Object.keys(dailyRevenue).length,
      averageDailyRevenue: this.average(Object.values(dailyRevenue))
    };
  }

  /**
   * Export data to specified format
   */
  private static async exportData(
    dataset: any,
    format: 'json' | 'csv' | 'sql',
    outputPath: string,
    verbose: boolean
  ): Promise<void> {
    if (verbose) {
      console.log(`💾 Exporting data to ${format.toUpperCase()} format...`);
    }

    try {
      switch (format) {
        case 'json':
          await this.exportToJSON(dataset, outputPath);
          break;
        case 'csv':
          await this.exportToCSV(dataset, outputPath);
          break;
        case 'sql':
          await this.exportToSQL(dataset, outputPath);
          break;
        default:
          throw new Error(`Unsupported export format: ${format}`);
      }

      if (verbose) {
        console.log(`✅ Data exported successfully to: ${outputPath}`);
      }
    } catch (error) {
      console.error('❌ Export failed:', error);
      throw error;
    }
  }

  /**
   * Export to JSON format
   */
  private static async exportToJSON(dataset: any, outputPath: string): Promise<void> {
    const fs = await import('fs/promises');
    const path = await import('path');
    
    // Ensure directory exists
    const dir = path.dirname(outputPath);
    await fs.mkdir(dir, { recursive: true });
    
    // Write JSON file
    await fs.writeFile(outputPath, JSON.stringify(dataset, null, 2), 'utf-8');
  }

  /**
   * Export to CSV format
   */
  private static async exportToCSV(dataset: any, outputPath: string): Promise<void> {
    const fs = await import('fs/promises');
    const path = await import('path');
    
    // Ensure directory exists
    const dir = path.dirname(outputPath);
    await fs.mkdir(dir, { recursive: true });
    
    // Export each table as separate CSV
    const tables = ['restaurants', 'menuItems', 'transactions', 'reviews'];
    
    for (const table of tables) {
      const data = dataset[table];
      if (data && data.length > 0) {
        const csv = this.convertToCSV(data);
        const filePath = path.join(dir, `${table}.csv`);
        await fs.writeFile(filePath, csv, 'utf-8');
      }
    }
  }

  /**
   * Export to SQL format
   */
  private static async exportToSQL(dataset: any, outputPath: string): Promise<void> {
    const fs = await import('fs/promises');
    const path = await import('path');
    
    // Ensure directory exists
    const dir = path.dirname(outputPath);
    await fs.mkdir(dir, { recursive: true });
    
    let sql = '-- Bangkok F&B Dataset SQL Export\n\n';
    
    // Add table creation statements
    sql += this.generateCreateTableStatements();
    sql += '\n';
    
    // Add insert statements
    const tables = ['restaurants', 'menuItems', 'transactions', 'reviews'];
    
    for (const table of tables) {
      const data = dataset[table];
      if (data && data.length > 0) {
        sql += `-- Insert data for ${table}\n`;
        sql += this.generateInsertStatements(table, data);
        sql += '\n';
      }
    }
    
    await fs.writeFile(outputPath, sql, 'utf-8');
  }

  /**
   * Helper methods
   */
  
  private static groupBy(array: any[], key: string): Record<string, number> {
    return array.reduce((acc, item) => {
      const value = item[key];
      acc[value] = (acc[value] || 0) + 1;
      return acc;
    }, {});
  }

  private static average(numbers: number[]): number {
    if (numbers.length === 0) return 0;
    return numbers.reduce((sum, num) => sum + num, 0) / numbers.length;
  }

  private static getWeekKey(date: Date): string {
    const year = date.getFullYear();
    const week = this.getWeekNumber(date);
    return `${year}-W${String(week).padStart(2, '0')}`;
  }

  private static getWeekNumber(date: Date): number {
    const firstDayOfYear = new Date(date.getFullYear(), 0, 1);
    const pastDaysOfYear = (date.getTime() - firstDayOfYear.getTime()) / 86400000;
    return Math.ceil((pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7);
  }

  private static findPeak(data: Record<string, number>): { key: string; value: number } {
    let peakKey = '';
    let peakValue = 0;
    
    for (const [key, value] of Object.entries(data)) {
      if (value > peakValue) {
        peakKey = key;
        peakValue = value;
      }
    }
    
    return { key: peakKey, value: peakValue };
  }

  private static convertToCSV(data: any[]): string {
    if (data.length === 0) return '';
    
    const headers = Object.keys(data[0]);
    const csvHeaders = headers.join(',');
    
    const csvRows = data.map(row => {
      return headers.map(header => {
        const value = row[header];
        if (value === null || value === undefined) return '';
        if (typeof value === 'object') return JSON.stringify(value);
        if (typeof value === 'string' && value.includes(',')) return `"${value}"`;
        return value;
      }).join(',');
    });
    
    return [csvHeaders, ...csvRows].join('\n');
  }

  private static generateCreateTableStatements(): string {
    return `
-- Create tables for Bangkok F&B dataset

CREATE TABLE IF NOT EXISTS restaurants (
  id VARCHAR(255) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  name_local VARCHAR(255),
  district VARCHAR(100) NOT NULL,
  sub_district VARCHAR(100),
  address TEXT,
  lat DECIMAL(10, 8),
  lng DECIMAL(11, 8),
  cuisine VARCHAR(100) NOT NULL,
  price_range VARCHAR(50) NOT NULL,
  rating DECIMAL(3, 2),
  review_count INTEGER,
  is_open_24_hours BOOLEAN,
  has_delivery BOOLEAN,
  has_parking BOOLEAN,
  is_halal BOOLEAN,
  is_vegetarian_friendly BOOLEAN,
  phone_number VARCHAR(50),
  website VARCHAR(255),
  established_year INTEGER,
  seating_capacity INTEGER,
  average_order_value DECIMAL(10, 2),
  monthly_revenue DECIMAL(12, 2),
  monthly_customers INTEGER,
  monthly_orders INTEGER,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS menu_items (
  id VARCHAR(255) PRIMARY KEY,
  restaurant_id VARCHAR(255) NOT NULL,
  name VARCHAR(255) NOT NULL,
  name_local VARCHAR(255),
  description TEXT,
  category VARCHAR(100) NOT NULL,
  price DECIMAL(8, 2) NOT NULL,
  original_price DECIMAL(8, 2),
  is_spicy BOOLEAN,
  spice_level INTEGER,
  is_vegetarian BOOLEAN,
  is_vegan BOOLEAN,
  is_gluten_free BOOLEAN,
  is_halal BOOLEAN,
  preparation_time INTEGER,
  calories INTEGER,
  is_popular BOOLEAN,
  is_recommended BOOLEAN,
  is_available BOOLEAN,
  image_url VARCHAR(500),
  monthly_orders INTEGER,
  rating DECIMAL(3, 2),
  review_count INTEGER,
  profit_margin DECIMAL(5, 4),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (restaurant_id) REFERENCES restaurants(id)
);

CREATE TABLE IF NOT EXISTS transactions (
  id VARCHAR(255) PRIMARY KEY,
  restaurant_id VARCHAR(255) NOT NULL,
  timestamp TIMESTAMP NOT NULL,
  order_type VARCHAR(50) NOT NULL,
  payment_method VARCHAR(50) NOT NULL,
  customer_count INTEGER,
  subtotal DECIMAL(10, 2),
  tax DECIMAL(10, 2),
  service_charge DECIMAL(10, 2),
  discount DECIMAL(10, 2),
  total DECIMAL(10, 2) NOT NULL,
  tip DECIMAL(8, 2),
  customer_age INTEGER,
  customer_gender VARCHAR(20),
  customer_nationality VARCHAR(100),
  is_first_time_customer BOOLEAN,
  wait_time INTEGER,
  table_number VARCHAR(20),
  delivery_address TEXT,
  delivery_fee DECIMAL(8, 2),
  promotion_code VARCHAR(50),
  loyalty_points_earned INTEGER,
  loyalty_points_used INTEGER,
  weather_condition VARCHAR(50),
  is_weekend BOOLEAN,
  is_holiday BOOLEAN,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (restaurant_id) REFERENCES restaurants(id)
);

CREATE TABLE IF NOT EXISTS reviews (
  id VARCHAR(255) PRIMARY KEY,
  restaurant_id VARCHAR(255) NOT NULL,
  menu_item_id VARCHAR(255),
  customer_name VARCHAR(255),
  rating INTEGER NOT NULL,
  title VARCHAR(500),
  content TEXT,
  content_local TEXT,
  sentiment_score DECIMAL(5, 4),
  sentiment_label VARCHAR(20),
  is_verified BOOLEAN,
  helpful_count INTEGER,
  platform VARCHAR(50),
  timestamp TIMESTAMP NOT NULL,
  customer_age INTEGER,
  customer_gender VARCHAR(20),
  visit_type VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (restaurant_id) REFERENCES restaurants(id),
  FOREIGN KEY (menu_item_id) REFERENCES menu_items(id)
);

-- Create indexes for better performance
CREATE INDEX idx_restaurants_district ON restaurants(district);
CREATE INDEX idx_restaurants_cuisine ON restaurants(cuisine);
CREATE INDEX idx_restaurants_price_range ON restaurants(price_range);
CREATE INDEX idx_menu_items_restaurant_id ON menu_items(restaurant_id);
CREATE INDEX idx_menu_items_category ON menu_items(category);
CREATE INDEX idx_transactions_restaurant_id ON transactions(restaurant_id);
CREATE INDEX idx_transactions_timestamp ON transactions(timestamp);
CREATE INDEX idx_transactions_order_type ON transactions(order_type);
CREATE INDEX idx_reviews_restaurant_id ON reviews(restaurant_id);
CREATE INDEX idx_reviews_rating ON reviews(rating);
CREATE INDEX idx_reviews_timestamp ON reviews(timestamp);

`;
  }

  private static generateInsertStatements(tableName: string, data: any[]): string {
    if (data.length === 0) return '';
    
    const tableMapping: Record<string, string> = {
      restaurants: 'restaurants',
      menuItems: 'menu_items',
      transactions: 'transactions',
      reviews: 'reviews'
    };
    
    const actualTableName = tableMapping[tableName] || tableName;
    let sql = '';
    
    // Generate insert statements in batches
    const batchSize = 100;
    for (let i = 0; i < data.length; i += batchSize) {
      const batch = data.slice(i, i + batchSize);
      sql += this.generateBatchInsert(actualTableName, batch);
    }
    
    return sql;
  }

  private static generateBatchInsert(tableName: string, batch: any[]): string {
    if (batch.length === 0) return '';
    
    const columns = Object.keys(batch[0]);
    const columnNames = columns.map(col => this.camelToSnake(col)).join(', ');
    
    const values = batch.map(row => {
      const rowValues = columns.map(col => {
        const value = row[col];
        if (value === null || value === undefined) return 'NULL';
        if (typeof value === 'string') return `'${value.replace(/'/g, "''")}'`;
        if (typeof value === 'boolean') return value ? 'TRUE' : 'FALSE';
        if (typeof value === 'object') return `'${JSON.stringify(value).replace(/'/g, "''")}'`;
        return value;
      });
      return `(${rowValues.join(', ')})`;
    });
    
    return `INSERT INTO ${tableName} (${columnNames}) VALUES\n${values.join(',\n')};\n\n`;
  }

  private static camelToSnake(str: string): string {
    return str.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
  }
}

/**
 * CLI interface for data seeding
 */
export async function runSeeder(): Promise<void> {
  const args = process.argv.slice(2);
  const command = args[0] || 'dev';
  
  try {
    switch (command) {
      case 'dev':
      case 'development':
        await BangkokDataSeeder.seedDevelopment();
        break;
      case 'test':
      case 'testing':
        await BangkokDataSeeder.seedTesting();
        break;
      case 'demo':
        await BangkokDataSeeder.seedDemo();
        break;
      case 'custom':
        const preset = args[1] || 'medium';
        const outputPath = args[2];
        await BangkokDataSeeder.seedData({
          preset: preset as any,
          outputPath,
          verbose: true
        });
        break;
      default:
        console.log('Usage: npm run seed [dev|test|demo|custom] [preset] [output-path]');
        console.log('Presets: small, medium, large');
        break;
    }
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
}

// Run seeder if called directly
if (require.main === module) {
  runSeeder();
}