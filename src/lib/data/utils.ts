/**
 * Utility functions for Bangkok F&B data manipulation and analysis
 */

import { 
  Restaurant, MenuItem, Transaction, Review,
  BangkokDistrict, CuisineType, PriceRange, OrderType
} from './models';

/**
 * Data filtering utilities
 */
export class DataFilters {
  /**
   * Filter restaurants by various criteria
   */
  static filterRestaurants(
    restaurants: Restaurant[],
    filters: {
      districts?: BangkokDistrict[];
      cuisines?: CuisineType[];
      priceRanges?: PriceRange[];
      minRating?: number;
      maxRating?: number;
      hasDelivery?: boolean;
      isOpen24Hours?: boolean;
      isHalal?: boolean;
      isVegetarianFriendly?: boolean;
      minRevenue?: number;
      maxRevenue?: number;
      establishedAfter?: number;
      establishedBefore?: number;
    }
  ): Restaurant[] {
    return restaurants.filter(restaurant => {
      if (filters.districts && !filters.districts.includes(restaurant.district)) {
        return false;
      }
      
      if (filters.cuisines && !filters.cuisines.includes(restaurant.cuisine)) {
        return false;
      }
      
      if (filters.priceRanges && !filters.priceRanges.includes(restaurant.priceRange)) {
        return false;
      }
      
      if (filters.minRating && restaurant.rating < filters.minRating) {
        return false;
      }
      
      if (filters.maxRating && restaurant.rating > filters.maxRating) {
        return false;
      }
      
      if (filters.hasDelivery !== undefined && restaurant.hasDelivery !== filters.hasDelivery) {
        return false;
      }
      
      if (filters.isOpen24Hours !== undefined && restaurant.isOpen24Hours !== filters.isOpen24Hours) {
        return false;
      }
      
      if (filters.isHalal !== undefined && restaurant.isHalal !== filters.isHalal) {
        return false;
      }
      
      if (filters.isVegetarianFriendly !== undefined && restaurant.isVegetarianFriendly !== filters.isVegetarianFriendly) {
        return false;
      }
      
      if (filters.minRevenue && restaurant.monthlyRevenue < filters.minRevenue) {
        return false;
      }
      
      if (filters.maxRevenue && restaurant.monthlyRevenue > filters.maxRevenue) {
        return false;
      }
      
      if (filters.establishedAfter && restaurant.establishedYear < filters.establishedAfter) {
        return false;
      }
      
      if (filters.establishedBefore && restaurant.establishedYear > filters.establishedBefore) {
        return false;
      }
      
      return true;
    });
  }

  /**
   * Filter transactions by various criteria
   */
  static filterTransactions(
    transactions: Transaction[],
    filters: {
      restaurantIds?: string[];
      orderTypes?: OrderType[];
      dateRange?: { start: Date; end: Date };
      minAmount?: number;
      maxAmount?: number;
      isWeekend?: boolean;
      isHoliday?: boolean;
      weatherConditions?: string[];
      paymentMethods?: string[];
    }
  ): Transaction[] {
    return transactions.filter(transaction => {
      if (filters.restaurantIds && !filters.restaurantIds.includes(transaction.restaurantId)) {
        return false;
      }
      
      if (filters.orderTypes && !filters.orderTypes.includes(transaction.orderType)) {
        return false;
      }
      
      if (filters.dateRange) {
        const transactionDate = new Date(transaction.timestamp);
        if (transactionDate < filters.dateRange.start || transactionDate > filters.dateRange.end) {
          return false;
        }
      }
      
      if (filters.minAmount && transaction.total < filters.minAmount) {
        return false;
      }
      
      if (filters.maxAmount && transaction.total > filters.maxAmount) {
        return false;
      }
      
      if (filters.isWeekend !== undefined && transaction.isWeekend !== filters.isWeekend) {
        return false;
      }
      
      if (filters.isHoliday !== undefined && transaction.isHoliday !== filters.isHoliday) {
        return false;
      }
      
      if (filters.weatherConditions && transaction.weatherCondition && 
          !filters.weatherConditions.includes(transaction.weatherCondition)) {
        return false;
      }
      
      if (filters.paymentMethods && !filters.paymentMethods.includes(transaction.paymentMethod)) {
        return false;
      }
      
      return true;
    });
  }

  /**
   * Filter reviews by various criteria
   */
  static filterReviews(
    reviews: Review[],
    filters: {
      restaurantIds?: string[];
      minRating?: number;
      maxRating?: number;
      sentimentLabels?: ('positive' | 'neutral' | 'negative')[];
      platforms?: string[];
      isVerified?: boolean;
      dateRange?: { start: Date; end: Date };
    }
  ): Review[] {
    return reviews.filter(review => {
      if (filters.restaurantIds && !filters.restaurantIds.includes(review.restaurantId)) {
        return false;
      }
      
      if (filters.minRating && review.rating < filters.minRating) {
        return false;
      }
      
      if (filters.maxRating && review.rating > filters.maxRating) {
        return false;
      }
      
      if (filters.sentimentLabels && !filters.sentimentLabels.includes(review.sentimentLabel)) {
        return false;
      }
      
      if (filters.platforms && !filters.platforms.includes(review.platform)) {
        return false;
      }
      
      if (filters.isVerified !== undefined && review.isVerified !== filters.isVerified) {
        return false;
      }
      
      if (filters.dateRange) {
        const reviewDate = new Date(review.timestamp);
        if (reviewDate < filters.dateRange.start || reviewDate > filters.dateRange.end) {
          return false;
        }
      }
      
      return true;
    });
  }
}

/**
 * Data aggregation utilities
 */
export class DataAggregators {
  /**
   * Group restaurants by district
   */
  static groupRestaurantsByDistrict(restaurants: Restaurant[]): Record<BangkokDistrict, Restaurant[]> {
    return restaurants.reduce((acc, restaurant) => {
      if (!acc[restaurant.district]) {
        acc[restaurant.district] = [];
      }
      acc[restaurant.district].push(restaurant);
      return acc;
    }, {} as Record<BangkokDistrict, Restaurant[]>);
  }

  /**
   * Group restaurants by cuisine
   */
  static groupRestaurantsByCuisine(restaurants: Restaurant[]): Record<CuisineType, Restaurant[]> {
    return restaurants.reduce((acc, restaurant) => {
      if (!acc[restaurant.cuisine]) {
        acc[restaurant.cuisine] = [];
      }
      acc[restaurant.cuisine].push(restaurant);
      return acc;
    }, {} as Record<CuisineType, Restaurant[]>);
  }

  /**
   * Calculate revenue by district
   */
  static calculateRevenueByDistrict(
    restaurants: Restaurant[],
    transactions: Transaction[]
  ): Record<BangkokDistrict, number> {
    const restaurantDistricts = restaurants.reduce((acc, restaurant) => {
      acc[restaurant.id] = restaurant.district;
      return acc;
    }, {} as Record<string, BangkokDistrict>);

    return transactions.reduce((acc, transaction) => {
      const district = restaurantDistricts[transaction.restaurantId];
      if (district) {
        acc[district] = (acc[district] || 0) + transaction.total;
      }
      return acc;
    }, {} as Record<BangkokDistrict, number>);
  }

  /**
   * Calculate average ratings by cuisine
   */
  static calculateAverageRatingsByCuisine(restaurants: Restaurant[]): Record<CuisineType, number> {
    const cuisineGroups = this.groupRestaurantsByCuisine(restaurants);
    
    return Object.entries(cuisineGroups).reduce((acc, [cuisine, restaurantList]) => {
      const totalRating = restaurantList.reduce((sum, restaurant) => sum + restaurant.rating, 0);
      acc[cuisine as CuisineType] = totalRating / restaurantList.length;
      return acc;
    }, {} as Record<CuisineType, number>);
  }

  /**
   * Calculate transaction trends over time
   */
  static calculateTransactionTrends(
    transactions: Transaction[],
    groupBy: 'day' | 'week' | 'month' = 'day'
  ): Array<{ period: string; count: number; revenue: number; averageOrderValue: number }> {
    const groups: Record<string, Transaction[]> = {};

    transactions.forEach(transaction => {
      const date = new Date(transaction.timestamp);
      let key: string;

      switch (groupBy) {
        case 'day':
          key = date.toISOString().split('T')[0];
          break;
        case 'week':
          const weekStart = new Date(date);
          weekStart.setDate(date.getDate() - date.getDay());
          key = weekStart.toISOString().split('T')[0];
          break;
        case 'month':
          key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
          break;
        default:
          key = date.toISOString().split('T')[0];
      }

      if (!groups[key]) {
        groups[key] = [];
      }
      groups[key].push(transaction);
    });

    return Object.entries(groups)
      .map(([period, periodTransactions]) => ({
        period,
        count: periodTransactions.length,
        revenue: periodTransactions.reduce((sum, t) => sum + t.total, 0),
        averageOrderValue: periodTransactions.reduce((sum, t) => sum + t.total, 0) / periodTransactions.length
      }))
      .sort((a, b) => a.period.localeCompare(b.period));
  }

  /**
   * Calculate top performing restaurants
   */
  static getTopPerformingRestaurants(
    restaurants: Restaurant[],
    transactions: Transaction[],
    metric: 'revenue' | 'orders' | 'rating' = 'revenue',
    limit: number = 10
  ): Array<{ restaurant: Restaurant; value: number }> {
    let results: Array<{ restaurant: Restaurant; value: number }>;

    if (metric === 'rating') {
      results = restaurants.map(restaurant => ({
        restaurant,
        value: restaurant.rating
      }));
    } else {
      const restaurantMetrics = restaurants.reduce((acc, restaurant) => {
        acc[restaurant.id] = { restaurant, revenue: 0, orders: 0 };
        return acc;
      }, {} as Record<string, { restaurant: Restaurant; revenue: number; orders: number }>);

      transactions.forEach(transaction => {
        if (restaurantMetrics[transaction.restaurantId]) {
          restaurantMetrics[transaction.restaurantId].revenue += transaction.total;
          restaurantMetrics[transaction.restaurantId].orders += 1;
        }
      });

      results = Object.values(restaurantMetrics).map(({ restaurant, revenue, orders }) => ({
        restaurant,
        value: metric === 'revenue' ? revenue : orders
      }));
    }

    return results
      .sort((a, b) => b.value - a.value)
      .slice(0, limit);
  }

  /**
   * Calculate customer demographics
   */
  static calculateCustomerDemographics(transactions: Transaction[]): {
    ageGroups: Record<string, number>;
    genderDistribution: Record<string, number>;
    nationalityDistribution: Record<string, number>;
    firstTimeCustomerRate: number;
  } {
    const ageGroups: Record<string, number> = {
      '18-25': 0,
      '26-35': 0,
      '36-45': 0,
      '46-55': 0,
      '56-65': 0,
      '65+': 0
    };

    const genderDistribution: Record<string, number> = {};
    const nationalityDistribution: Record<string, number> = {};
    let firstTimeCustomers = 0;
    let totalCustomersWithData = 0;

    transactions.forEach(transaction => {
      // Age groups
      if (transaction.customerAge) {
        totalCustomersWithData++;
        const age = transaction.customerAge;
        if (age >= 18 && age <= 25) ageGroups['18-25']++;
        else if (age >= 26 && age <= 35) ageGroups['26-35']++;
        else if (age >= 36 && age <= 45) ageGroups['36-45']++;
        else if (age >= 46 && age <= 55) ageGroups['46-55']++;
        else if (age >= 56 && age <= 65) ageGroups['56-65']++;
        else if (age > 65) ageGroups['65+']++;
      }

      // Gender distribution
      if (transaction.customerGender) {
        genderDistribution[transaction.customerGender] = 
          (genderDistribution[transaction.customerGender] || 0) + 1;
      }

      // Nationality distribution
      if (transaction.customerNationality) {
        nationalityDistribution[transaction.customerNationality] = 
          (nationalityDistribution[transaction.customerNationality] || 0) + 1;
      }

      // First-time customers
      if (transaction.isFirstTimeCustomer) {
        firstTimeCustomers++;
      }
    });

    return {
      ageGroups,
      genderDistribution,
      nationalityDistribution,
      firstTimeCustomerRate: totalCustomersWithData > 0 ? firstTimeCustomers / totalCustomersWithData : 0
    };
  }
}

/**
 * Data formatting utilities
 */
export class DataFormatters {
  /**
   * Format Thai Baht currency
   */
  static formatThaiBaht(amount: number, includeSymbol: boolean = true): string {
    const formatted = new Intl.NumberFormat('th-TH', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2
    }).format(amount);

    return includeSymbol ? `฿${formatted}` : formatted;
  }

  /**
   * Format percentage
   */
  static formatPercentage(value: number, decimals: number = 1): string {
    return `${(value * 100).toFixed(decimals)}%`;
  }

  /**
   * Format rating with stars
   */
  static formatRating(rating: number): string {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

    return '★'.repeat(fullStars) + 
           (hasHalfStar ? '☆' : '') + 
           '☆'.repeat(emptyStars) + 
           ` (${rating.toFixed(1)})`;
  }

  /**
   * Format Thai date
   */
  static formatThaiDate(date: Date): string {
    return new Intl.DateTimeFormat('th-TH', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      timeZone: 'Asia/Bangkok'
    }).format(date);
  }

  /**
   * Format Thai time
   */
  static formatThaiTime(date: Date): string {
    return new Intl.DateTimeFormat('th-TH', {
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Asia/Bangkok'
    }).format(date);
  }

  /**
   * Format district name for display
   */
  static formatDistrictName(district: BangkokDistrict): string {
    // Add Thai district names mapping
    const thaiNames: Record<BangkokDistrict, string> = {
      'Sukhumvit': 'สุขุมวิท',
      'Silom': 'สีลม',
      'Siam': 'สยาม',
      'Chatuchak': 'จตุจักร',
      'Thonglor': 'ทองหล่อ',
      'Ekkamai': 'เอกมัย',
      'Phrom Phong': 'พร้อมพงษ์',
      'Asok': 'อโศก',
      'Ari': 'อารีย์',
      'Saphan Phut': 'สะพานพุทธ',
      'Khao San': 'ข้าวสาร',
      'Chinatown': 'เยาวราช'
    } as Record<BangkokDistrict, string>;

    const thaiName = thaiNames[district];
    return thaiName ? `${district} (${thaiName})` : district;
  }

  /**
   * Format cuisine type for display
   */
  static formatCuisineType(cuisine: CuisineType): string {
    const thaiNames: Record<CuisineType, string> = {
      'Thai': 'อาหารไทย',
      'Chinese': 'อาหารจีน',
      'Japanese': 'อาหารญี่ปุ่น',
      'Korean': 'อาหารเกาหลี',
      'Italian': 'อาหารอิตาเลียน',
      'French': 'อาหารฝรั่งเศส',
      'American': 'อาหารอเมริกัน',
      'Indian': 'อาหารอินเดีย',
      'Vietnamese': 'อาหารเวียดนาม',
      'Street Food': 'อาหารข้างทาง'
    } as Record<CuisineType, string>;

    const thaiName = thaiNames[cuisine];
    return thaiName ? `${cuisine} (${thaiName})` : cuisine;
  }
}

/**
 * Data validation utilities
 */
export class DataValidators {
  /**
   * Validate restaurant data
   */
  static validateRestaurant(restaurant: Partial<Restaurant>): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!restaurant.id) errors.push('Restaurant ID is required');
    if (!restaurant.name) errors.push('Restaurant name is required');
    if (!restaurant.district) errors.push('District is required');
    if (!restaurant.cuisine) errors.push('Cuisine type is required');
    if (!restaurant.priceRange) errors.push('Price range is required');
    
    if (restaurant.rating !== undefined && (restaurant.rating < 1 || restaurant.rating > 5)) {
      errors.push('Rating must be between 1 and 5');
    }
    
    if (restaurant.coordinates) {
      if (restaurant.coordinates.lat < 13.5 || restaurant.coordinates.lat > 14.0) {
        errors.push('Latitude must be within Bangkok bounds');
      }
      if (restaurant.coordinates.lng < 100.3 || restaurant.coordinates.lng > 100.8) {
        errors.push('Longitude must be within Bangkok bounds');
      }
    }

    return { isValid: errors.length === 0, errors };
  }

  /**
   * Validate transaction data
   */
  static validateTransaction(transaction: Partial<Transaction>): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!transaction.id) errors.push('Transaction ID is required');
    if (!transaction.restaurantId) errors.push('Restaurant ID is required');
    if (!transaction.timestamp) errors.push('Timestamp is required');
    if (!transaction.orderType) errors.push('Order type is required');
    if (!transaction.paymentMethod) errors.push('Payment method is required');
    if (!transaction.total || transaction.total <= 0) errors.push('Total amount must be greater than 0');
    
    if (transaction.customerCount !== undefined && transaction.customerCount < 1) {
      errors.push('Customer count must be at least 1');
    }

    return { isValid: errors.length === 0, errors };
  }

  /**
   * Validate review data
   */
  static validateReview(review: Partial<Review>): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!review.id) errors.push('Review ID is required');
    if (!review.restaurantId) errors.push('Restaurant ID is required');
    if (!review.rating || review.rating < 1 || review.rating > 5) {
      errors.push('Rating must be between 1 and 5');
    }
    if (!review.content) errors.push('Review content is required');
    if (!review.timestamp) errors.push('Timestamp is required');
    
    if (review.sentimentScore !== undefined && 
        (review.sentimentScore < -1 || review.sentimentScore > 1)) {
      errors.push('Sentiment score must be between -1 and 1');
    }

    return { isValid: errors.length === 0, errors };
  }
}

/**
 * Export utilities for easy access
 */
export const BangkokDataUtils = {
  Filters: DataFilters,
  Aggregators: DataAggregators,
  Formatters: DataFormatters,
  Validators: DataValidators
};