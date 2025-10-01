/**
 * React hooks for 4Ps Analytics Framework
 */

import { useState, useEffect, useMemo, useCallback } from 'react';
import { FourPsAnalyticsEngine } from './4ps-engine';
import { FourPsAnalytics, ProductAnalytics, PlaceAnalytics, PriceAnalytics, PromotionAnalytics } from './4ps-framework';
import { Restaurant, MenuItem, Transaction, Review } from '@/lib/data/models';

export interface Use4PsAnalyticsOptions {
  autoCalculate?: boolean;
  cacheResults?: boolean;
  refreshInterval?: number;
}

export interface Use4PsAnalyticsReturn {
  analytics: FourPsAnalytics | null;
  loading: boolean;
  error: string | null;
  calculate: () => Promise<void>;
  refresh: () => Promise<void>;
  lastUpdated: Date | null;
}

/**
 * Main hook for 4Ps analytics
 */
export function use4PsAnalytics(
  restaurants: Restaurant[],
  menuItems: MenuItem[],
  transactions: Transaction[],
  reviews: Review[],
  options: Use4PsAnalyticsOptions = {}
): Use4PsAnalyticsReturn {
  const {
    autoCalculate = true,
    cacheResults = true,
    refreshInterval = 0
  } = options;

  const [analytics, setAnalytics] = useState<FourPsAnalytics | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const calculate = useCallback(async () => {
    if (!restaurants.length || !menuItems.length || !transactions.length) {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const result = FourPsAnalyticsEngine.generateAnalytics(
        restaurants,
        menuItems,
        transactions,
        reviews
      );

      setAnalytics(result);
      setLastUpdated(new Date());

      if (cacheResults) {
        try {
          localStorage.setItem('4ps-analytics-cache', JSON.stringify({
            result,
            timestamp: Date.now(),
            dataHash: generateDataHash(restaurants, menuItems, transactions, reviews)
          }));
        } catch (cacheError) {
          console.warn('Failed to cache 4Ps analytics:', cacheError);
        }
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to calculate 4Ps analytics';
      setError(errorMessage);
      console.error('4Ps analytics calculation failed:', err);
    } finally {
      setLoading(false);
    }
  }, [restaurants, menuItems, transactions, reviews, cacheResults]);

  const refresh = useCallback(async () => {
    await calculate();
  }, [calculate]);

  // Auto-calculate when data changes
  useEffect(() => {
    if (autoCalculate && restaurants.length && menuItems.length && transactions.length) {
      // Check cache first
      if (cacheResults) {
        try {
          const cached = localStorage.getItem('4ps-analytics-cache');
          if (cached) {
            const { result, timestamp, dataHash } = JSON.parse(cached);
            const currentHash = generateDataHash(restaurants, menuItems, transactions, reviews);
            
            // Use cached result if data hasn't changed and cache is less than 1 hour old
            if (dataHash === currentHash && Date.now() - timestamp < 3600000) {
              setAnalytics(result);
              setLastUpdated(new Date(timestamp));
              return;
            }
          }
        } catch (cacheError) {
          console.warn('Failed to load cached 4Ps analytics:', cacheError);
        }
      }

      calculate();
    }
  }, [restaurants, menuItems, transactions, reviews, autoCalculate, cacheResults, calculate]);

  // Auto-refresh interval
  useEffect(() => {
    if (refreshInterval > 0) {
      const interval = setInterval(refresh, refreshInterval);
      return () => clearInterval(interval);
    }
  }, [refreshInterval, refresh]);

  return {
    analytics,
    loading,
    error,
    calculate,
    refresh,
    lastUpdated
  };
}

/**
 * Hook for Product analytics specifically
 */
export function useProductAnalytics(
  restaurants: Restaurant[],
  menuItems: MenuItem[],
  transactions: Transaction[],
  reviews: Review[]
): {
  productAnalytics: ProductAnalytics | null;
  loading: boolean;
  error: string | null;
  topPerformingItems: any[];
  categoryPerformance: Record<string, any>;
  profitabilityInsights: any;
} {
  const { analytics, loading, error } = use4PsAnalytics(restaurants, menuItems, transactions, reviews);

  const insights = useMemo(() => {
    if (!analytics?.product) {
      return {
        topPerformingItems: [],
        categoryPerformance: {},
        profitabilityInsights: null
      };
    }

    const { product } = analytics;
    
    return {
      topPerformingItems: product.menuPerformance.topPerformingItems,
      categoryPerformance: product.menuPerformance.categoryPerformance,
      profitabilityInsights: {
        overallMargin: product.profitabilityAnalysis.overallProfitMargin,
        bestCategories: Object.entries(product.profitabilityAnalysis.profitabilityByCategory)
          .sort(([,a], [,b]) => (b as number) - (a as number))
          .slice(0, 5),
        trendingItems: product.popularityTrends.trendingItems.slice(0, 5)
      }
    };
  }, [analytics]);

  return {
    productAnalytics: analytics?.product || null,
    loading,
    error,
    ...insights
  };
}

/**
 * Hook for Place analytics specifically
 */
export function usePlaceAnalytics(
  restaurants: Restaurant[],
  transactions: Transaction[],
  reviews: Review[]
): {
  placeAnalytics: PlaceAnalytics | null;
  loading: boolean;
  error: string | null;
  districtPerformance: Record<string, any>;
  topDistricts: Array<{ district: string; performance: any }>;
  expansionOpportunities: any[];
} {
  const { analytics, loading, error } = use4PsAnalytics(restaurants, [], transactions, reviews);

  const insights = useMemo(() => {
    if (!analytics?.place) {
      return {
        districtPerformance: {},
        topDistricts: [],
        expansionOpportunities: []
      };
    }

    const { place } = analytics;
    const districtPerformance = place.geographicDistribution.districtPerformance;
    
    const topDistricts = Object.entries(districtPerformance)
      .map(([district, performance]) => ({ district, performance }))
      .sort((a, b) => b.performance.totalRevenue - a.performance.totalRevenue)
      .slice(0, 5);

    return {
      districtPerformance,
      topDistricts,
      expansionOpportunities: place.geographicDistribution.coverageAnalysis.expansionOpportunities
    };
  }, [analytics]);

  return {
    placeAnalytics: analytics?.place || null,
    loading,
    error,
    ...insights
  };
}

/**
 * Hook for Price analytics specifically
 */
export function usePriceAnalytics(
  restaurants: Restaurant[],
  menuItems: MenuItem[],
  transactions: Transaction[]
): {
  priceAnalytics: PriceAnalytics | null;
  loading: boolean;
  error: string | null;
  revenueTrends: any[];
  pricingInsights: any;
  optimizationOpportunities: any[];
} {
  const { analytics, loading, error } = use4PsAnalytics(restaurants, menuItems, transactions, []);

  const insights = useMemo(() => {
    if (!analytics?.price) {
      return {
        revenueTrends: [],
        pricingInsights: null,
        optimizationOpportunities: []
      };
    }

    const { price } = analytics;
    
    return {
      revenueTrends: price.revenueTrends.overallTrends,
      pricingInsights: {
        averageOrderValue: price.revenueTrends.overallTrends.reduce((sum, trend) => sum + trend.averageOrderValue, 0) / 
                          (price.revenueTrends.overallTrends.length || 1),
        priceDistribution: price.pricingAnalysis.priceDistribution,
        competitivePosition: price.competitivePricing.priceComparison
      },
      optimizationOpportunities: price.pricingAnalysis.optimalPricing
    };
  }, [analytics]);

  return {
    priceAnalytics: analytics?.price || null,
    loading,
    error,
    ...insights
  };
}

/**
 * Hook for Promotion analytics specifically
 */
export function usePromotionAnalytics(
  restaurants: Restaurant[],
  transactions: Transaction[],
  reviews: Review[]
): {
  promotionAnalytics: PromotionAnalytics | null;
  loading: boolean;
  error: string | null;
  customerSegments: any[];
  loyaltyMetrics: any;
  channelPerformance: Record<string, any>;
} {
  const { analytics, loading, error } = use4PsAnalytics(restaurants, [], transactions, reviews);

  const insights = useMemo(() => {
    if (!analytics?.promotion) {
      return {
        customerSegments: [],
        loyaltyMetrics: null,
        channelPerformance: {}
      };
    }

    const { promotion } = analytics;
    
    return {
      customerSegments: promotion.customerSegmentation.segments,
      loyaltyMetrics: promotion.loyaltyAnalysis,
      channelPerformance: promotion.channelPerformance.orderChannels
    };
  }, [analytics]);

  return {
    promotionAnalytics: analytics?.promotion || null,
    loading,
    error,
    ...insights
  };
}

/**
 * Hook for 4Ps insights and recommendations
 */
export function use4PsInsights(analytics: FourPsAnalytics | null) {
  return useMemo(() => {
    if (!analytics) {
      return {
        keyInsights: [],
        recommendations: [],
        alerts: [],
        opportunities: []
      };
    }

    const keyInsights = [
      {
        category: 'Product',
        insight: `Top performing category generates ${analytics.product.menuPerformance.categoryPerformance ? 
          Object.values(analytics.product.menuPerformance.categoryPerformance)[0]?.totalRevenue || 0 : 0} THB`,
        impact: 'high'
      },
      {
        category: 'Place',
        insight: `${Object.keys(analytics.place.geographicDistribution.districtPerformance).length} districts covered`,
        impact: 'medium'
      },
      {
        category: 'Price',
        insight: `Overall profit margin: ${(analytics.product.profitabilityAnalysis.overallProfitMargin * 100).toFixed(1)}%`,
        impact: 'high'
      },
      {
        category: 'Promotion',
        insight: `Customer retention rate: ${(analytics.promotion.loyaltyAnalysis.customerRetention.overallRetention * 100).toFixed(1)}%`,
        impact: 'medium'
      }
    ];

    const recommendations = [
      {
        category: 'Product',
        recommendation: 'Focus on high-margin menu items and consider removing underperformers',
        priority: 'high',
        expectedImpact: 'Increase profit margin by 5-10%'
      },
      {
        category: 'Place',
        recommendation: 'Expand to underserved districts with high potential',
        priority: 'medium',
        expectedImpact: 'Increase market coverage by 20%'
      },
      {
        category: 'Price',
        recommendation: 'Optimize pricing for popular items with low price sensitivity',
        priority: 'high',
        expectedImpact: 'Increase revenue by 8-12%'
      },
      {
        category: 'Promotion',
        recommendation: 'Implement targeted campaigns for high-value customer segments',
        priority: 'medium',
        expectedImpact: 'Improve customer lifetime value by 15%'
      }
    ];

    const alerts = [];
    if (analytics.product.profitabilityAnalysis.overallProfitMargin < 0.2) {
      alerts.push({
        type: 'warning',
        message: 'Low overall profit margin detected',
        action: 'Review pricing strategy and cost structure'
      });
    }

    const opportunities = [
      {
        category: 'Product',
        opportunity: 'Menu diversification in trending categories',
        potential: 'High'
      },
      {
        category: 'Place',
        opportunity: 'Geographic expansion to high-potential areas',
        potential: 'Medium'
      }
    ];

    return {
      keyInsights,
      recommendations,
      alerts,
      opportunities
    };
  }, [analytics]);
}

// Helper function to generate data hash for caching
function generateDataHash(
  restaurants: Restaurant[],
  menuItems: MenuItem[],
  transactions: Transaction[],
  reviews: Review[]
): string {
  const data = {
    restaurantCount: restaurants.length,
    menuItemCount: menuItems.length,
    transactionCount: transactions.length,
    reviewCount: reviews.length,
    lastTransaction: transactions[transactions.length - 1]?.timestamp || null
  };
  
  return btoa(JSON.stringify(data));
}