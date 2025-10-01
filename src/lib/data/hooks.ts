/**
 * React hooks for Bangkok F&B sample data
 */

import { useState, useEffect, useCallback, useMemo } from 'react';
import { BangkokDataGenerator, BangkokDataSeeder } from './generators';
import { BangkokDataUtils } from './utils';
import { 
  Restaurant, MenuItem, Transaction, Review,
  DataGenerationOptions, BangkokDistrict, CuisineType, PriceRange
} from './models';

export interface UseSampleDataOptions {
  preset?: 'small' | 'medium' | 'large';
  autoGenerate?: boolean;
  cacheKey?: string;
}

export interface UseSampleDataReturn {
  data: {
    restaurants: Restaurant[];
    menuItems: MenuItem[];
    transactions: Transaction[];
    reviews: Review[];
  } | null;
  loading: boolean;
  error: string | null;
  statistics: any;
  generateData: (options?: Partial<DataGenerationOptions>) => Promise<void>;
  clearData: () => void;
  refreshData: () => Promise<void>;
}

/**
 * Hook for managing Bangkok F&B sample data
 */
export function useSampleData(options: UseSampleDataOptions = {}): UseSampleDataReturn {
  const {
    preset = 'small',
    autoGenerate = true,
    cacheKey = 'bangkok-sample-data'
  } = options;

  const [data, setData] = useState<UseSampleDataReturn['data']>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const statistics = useMemo(() => {
    if (!data) return null;
    
    return {
      totalRestaurants: data.restaurants.length,
      totalMenuItems: data.menuItems.length,
      totalTransactions: data.transactions.length,
      totalReviews: data.reviews.length,
      restaurantsByDistrict: BangkokDataUtils.Aggregators.groupRestaurantsByDistrict(data.restaurants),
      restaurantsByCuisine: BangkokDataUtils.Aggregators.groupRestaurantsByCuisine(data.restaurants),
      averageRatingsByCuisine: BangkokDataUtils.Aggregators.calculateAverageRatingsByCuisine(data.restaurants),
      revenueByDistrict: BangkokDataUtils.Aggregators.calculateRevenueByDistrict(data.restaurants, data.transactions),
      topRestaurants: BangkokDataUtils.Aggregators.getTopPerformingRestaurants(data.restaurants, data.transactions, 'revenue', 10)
    };
  }, [data]);

  const generateData = useCallback(async (customOptions?: Partial<DataGenerationOptions>) => {
    setLoading(true);
    setError(null);

    try {
      const result = await BangkokDataSeeder.seedData({
        preset,
        customOptions,
        verbose: false
      });

      const newData = {
        restaurants: result.restaurants,
        menuItems: result.menuItems,
        transactions: result.transactions,
        reviews: result.reviews
      };

      setData(newData);

      // Cache data if cacheKey provided
      if (cacheKey) {
        try {
          localStorage.setItem(cacheKey, JSON.stringify(newData));
        } catch (cacheError) {
          console.warn('Failed to cache sample data:', cacheError);
        }
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to generate sample data';
      setError(errorMessage);
      console.error('Sample data generation failed:', err);
    } finally {
      setLoading(false);
    }
  }, [preset, cacheKey]);

  const clearData = useCallback(() => {
    setData(null);
    setError(null);
    
    if (cacheKey) {
      try {
        localStorage.removeItem(cacheKey);
      } catch (cacheError) {
        console.warn('Failed to clear cached data:', cacheError);
      }
    }
  }, [cacheKey]);

  const refreshData = useCallback(async () => {
    await generateData();
  }, [generateData]);

  // Load cached data on mount
  useEffect(() => {
    if (cacheKey) {
      try {
        const cachedData = localStorage.getItem(cacheKey);
        if (cachedData) {
          const parsedData = JSON.parse(cachedData);
          setData(parsedData);
          return;
        }
      } catch (cacheError) {
        console.warn('Failed to load cached data:', cacheError);
      }
    }

    // Generate data if auto-generate is enabled and no cached data
    if (autoGenerate) {
      generateData();
    }
  }, [cacheKey, autoGenerate, generateData]);

  return {
    data,
    loading,
    error,
    statistics,
    generateData,
    clearData,
    refreshData
  };
}

/**
 * Hook for filtered restaurant data
 */
export function useFilteredRestaurants(
  restaurants: Restaurant[],
  filters: {
    districts?: BangkokDistrict[];
    cuisines?: CuisineType[];
    priceRanges?: PriceRange[];
    minRating?: number;
    searchQuery?: string;
  } = {}
) {
  return useMemo(() => {
    let filtered = restaurants;

    // Apply filters
    if (Object.keys(filters).length > 0) {
      filtered = BangkokDataUtils.Filters.filterRestaurants(restaurants, filters);
    }

    // Apply search query
    if (filters.searchQuery) {
      const query = filters.searchQuery.toLowerCase();
      filtered = filtered.filter(restaurant => 
        restaurant.name.toLowerCase().includes(query) ||
        restaurant.district.toLowerCase().includes(query) ||
        restaurant.cuisine.toLowerCase().includes(query) ||
        restaurant.popularDishes.some(dish => dish.toLowerCase().includes(query))
      );
    }

    return filtered;
  }, [restaurants, filters]);
}

/**
 * Hook for transaction analytics
 */
export function useTransactionAnalytics(
  transactions: Transaction[],
  restaurants: Restaurant[],
  timeframe: 'day' | 'week' | 'month' = 'day'
) {
  return useMemo(() => {
    if (!transactions.length || !restaurants.length) {
      return {
        trends: [],
        revenueByDistrict: {},
        topPerformers: [],
        customerDemographics: null
      };
    }

    return {
      trends: BangkokDataUtils.Aggregators.calculateTransactionTrends(transactions, timeframe),
      revenueByDistrict: BangkokDataUtils.Aggregators.calculateRevenueByDistrict(restaurants, transactions),
      topPerformers: BangkokDataUtils.Aggregators.getTopPerformingRestaurants(restaurants, transactions, 'revenue', 10),
      customerDemographics: BangkokDataUtils.Aggregators.calculateCustomerDemographics(transactions)
    };
  }, [transactions, restaurants, timeframe]);
}

/**
 * Hook for review analytics
 */
export function useReviewAnalytics(reviews: Review[]) {
  return useMemo(() => {
    if (!reviews.length) {
      return {
        averageRating: 0,
        sentimentDistribution: {},
        platformDistribution: {},
        ratingDistribution: {},
        totalReviews: 0
      };
    }

    const averageRating = reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length;
    
    const sentimentDistribution = reviews.reduce((acc, review) => {
      acc[review.sentimentLabel] = (acc[review.sentimentLabel] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const platformDistribution = reviews.reduce((acc, review) => {
      acc[review.platform] = (acc[review.platform] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const ratingDistribution = reviews.reduce((acc, review) => {
      acc[review.rating] = (acc[review.rating] || 0) + 1;
      return acc;
    }, {} as Record<number, number>);

    return {
      averageRating,
      sentimentDistribution,
      platformDistribution,
      ratingDistribution,
      totalReviews: reviews.length
    };
  }, [reviews]);
}

/**
 * Hook for real-time data simulation
 */
export function useRealTimeData(
  baseData: { restaurants: Restaurant[]; transactions: Transaction[] },
  updateInterval: number = 5000
) {
  const [liveTransactions, setLiveTransactions] = useState<Transaction[]>([]);
  const [isSimulating, setIsSimulating] = useState(false);

  const startSimulation = useCallback(() => {
    if (!baseData.restaurants.length) return;
    
    setIsSimulating(true);
    
    const interval = setInterval(() => {
      // Generate 1-3 new transactions
      const newTransactionCount = Math.floor(Math.random() * 3) + 1;
      const newTransactions: Transaction[] = [];
      
      for (let i = 0; i < newTransactionCount; i++) {
        const restaurant = baseData.restaurants[Math.floor(Math.random() * baseData.restaurants.length)];
        
        // Generate a simple transaction
        const transaction: Transaction = {
          id: `live-${Date.now()}-${i}`,
          restaurantId: restaurant.id,
          timestamp: new Date(),
          orderType: ['dine_in', 'takeaway', 'delivery'][Math.floor(Math.random() * 3)] as any,
          paymentMethod: 'credit_card',
          customerCount: Math.floor(Math.random() * 4) + 1,
          items: [],
          subtotal: Math.floor(Math.random() * 500) + 100,
          tax: 0,
          serviceCharge: 0,
          discount: 0,
          total: Math.floor(Math.random() * 500) + 100,
          isFirstTimeCustomer: Math.random() < 0.3,
          weatherCondition: 'sunny',
          isWeekend: new Date().getDay() === 0 || new Date().getDay() === 6,
          isHoliday: false,
          createdAt: new Date()
        };
        
        newTransactions.push(transaction);
      }
      
      setLiveTransactions(prev => [...prev, ...newTransactions].slice(-100)); // Keep last 100
    }, updateInterval);

    return () => {
      clearInterval(interval);
      setIsSimulating(false);
    };
  }, [baseData.restaurants, updateInterval]);

  const stopSimulation = useCallback(() => {
    setIsSimulating(false);
  }, []);

  const clearLiveData = useCallback(() => {
    setLiveTransactions([]);
  }, []);

  return {
    liveTransactions,
    isSimulating,
    startSimulation,
    stopSimulation,
    clearLiveData
  };
}

/**
 * Hook for data export functionality
 */
export function useDataExport() {
  const [exporting, setExporting] = useState(false);

  const exportToJSON = useCallback(async (data: any, filename: string = 'bangkok-data.json') => {
    setExporting(true);
    try {
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Export failed:', error);
      throw error;
    } finally {
      setExporting(false);
    }
  }, []);

  const exportToCSV = useCallback(async (data: any[], filename: string = 'bangkok-data.csv') => {
    setExporting(true);
    try {
      if (!data.length) throw new Error('No data to export');
      
      const headers = Object.keys(data[0]);
      const csvContent = [
        headers.join(','),
        ...data.map(row => 
          headers.map(header => {
            const value = row[header];
            if (value === null || value === undefined) return '';
            if (typeof value === 'string' && value.includes(',')) return `"${value}"`;
            return value;
          }).join(',')
        )
      ].join('\n');
      
      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('CSV export failed:', error);
      throw error;
    } finally {
      setExporting(false);
    }
  }, []);

  return {
    exporting,
    exportToJSON,
    exportToCSV
  };
}