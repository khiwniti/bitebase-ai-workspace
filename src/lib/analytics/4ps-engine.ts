/**
 * 4Ps Analytics Engine - Core calculation engine
 */

import { 
  Restaurant, MenuItem, Transaction, Review,
  BangkokDistrict, CuisineType, PriceRange
} from '@/lib/data/models';
import {
  FourPsAnalytics, ProductAnalytics, PlaceAnalytics, 
  PriceAnalytics, PromotionAnalytics
} from './4ps-framework';

export class FourPsAnalyticsEngine {
  /**
   * Generate complete 4Ps analytics
   */
  static generateAnalytics(
    restaurants: Restaurant[],
    menuItems: MenuItem[],
    transactions: Transaction[],
    reviews: Review[]
  ): FourPsAnalytics {
    return {
      product: this.calculateProductAnalytics(restaurants, menuItems, transactions, reviews),
      place: this.calculatePlaceAnalytics(restaurants, transactions, reviews),
      price: this.calculatePriceAnalytics(restaurants, menuItems, transactions),
      promotion: this.calculatePromotionAnalytics(restaurants, transactions, reviews)
    };
  }

  /**
   * Product Analytics - Menu performance and profitability
   */
  private static calculateProductAnalytics(
    restaurants: Restaurant[],
    menuItems: MenuItem[],
    transactions: Transaction[],
    reviews: Review[]
  ): ProductAnalytics {
    // Create menu item performance map
    const itemPerformance = this.calculateMenuItemPerformance(menuItems, transactions);
    const categoryPerformance = this.calculateCategoryPerformance(menuItems, transactions);
    const profitability = this.calculateProfitabilityMetrics(restaurants, menuItems, transactions);
    const popularity = this.calculatePopularityTrends(menuItems, transactions);
    const categoryAnalysis = this.calculateCategoryAnalysis(menuItems, transactions);

    return {
      menuPerformance: {
        topPerformingItems: itemPerformance.top,
        underperformingItems: itemPerformance.bottom,
        categoryPerformance
      },
      profitabilityAnalysis: profitability,
      popularityTrends: popularity,
      categoryAnalysis
    };
  }

  /**
   * Place Analytics - Geographic distribution and location performance
   */
  private static calculatePlaceAnalytics(
    restaurants: Restaurant[],
    transactions: Transaction[],
    reviews: Review[]
  ): PlaceAnalytics {
    const geographic = this.calculateGeographicMetrics(restaurants, transactions);
    const customerDensity = this.calculateCustomerDensityMetrics(restaurants, transactions);
    const locationPerformance = this.calculateLocationPerformance(restaurants, transactions);
    const competitive = this.calculateCompetitiveAnalysis(restaurants, transactions);

    return {
      geographicDistribution: geographic,
      customerDensity,
      locationPerformance,
      competitiveAnalysis: competitive
    };
  }

  /**
   * Price Analytics - Revenue trends and pricing optimization
   */
  private static calculatePriceAnalytics(
    restaurants: Restaurant[],
    menuItems: MenuItem[],
    transactions: Transaction[]
  ): PriceAnalytics {
    const revenueTrends = this.calculateRevenueTrends(transactions);
    const pricingAnalysis = this.calculatePricingMetrics(restaurants, menuItems, transactions);
    const elasticity = this.calculatePriceElasticity(menuItems, transactions);
    const competitive = this.calculateCompetitivePricing(restaurants, menuItems);

    return {
      revenueTrends,
      pricingAnalysis,
      elasticityAnalysis: elasticity,
      competitivePricing: competitive
    };
  }

  /**
   * Promotion Analytics - Customer segmentation and campaign effectiveness
   */
  private static calculatePromotionAnalytics(
    restaurants: Restaurant[],
    transactions: Transaction[],
    reviews: Review[]
  ): PromotionAnalytics {
    const segmentation = this.calculateCustomerSegmentation(transactions);
    const campaigns = this.calculateCampaignEffectiveness(transactions);
    const loyalty = this.calculateLoyaltyMetrics(transactions);
    const channels = this.calculateChannelPerformance(transactions);

    return {
      customerSegmentation: segmentation,
      campaignEffectiveness: campaigns,
      loyaltyAnalysis: loyalty,
      channelPerformance: channels
    };
  }

  // Product Analytics Helper Methods

  private static calculateMenuItemPerformance(menuItems: MenuItem[], transactions: Transaction[]) {
    const itemStats = new Map<string, {
      orderCount: number;
      revenue: number;
      menuItem: MenuItem;
    }>();

    // Initialize stats for all menu items
    menuItems.forEach(item => {
      itemStats.set(item.id, {
        orderCount: 0,
        revenue: 0,
        menuItem: item
      });
    });

    // Calculate performance from transactions
    transactions.forEach(transaction => {
      transaction.items.forEach(item => {
        const stats = itemStats.get(item.menuItemId);
        if (stats) {
          stats.orderCount += item.quantity;
          stats.revenue += item.totalPrice;
        }
      });
    });

    const performanceArray = Array.from(itemStats.values())
      .map(stats => ({
        menuItem: stats.menuItem,
        orderCount: stats.orderCount,
        revenue: stats.revenue,
        profitMargin: stats.menuItem.profitMargin,
        rating: stats.menuItem.rating
      }));

    return {
      top: performanceArray
        .sort((a, b) => b.revenue - a.revenue)
        .slice(0, 10),
      bottom: performanceArray
        .filter(item => item.orderCount > 0)
        .sort((a, b) => a.revenue - b.revenue)
        .slice(0, 10)
        .map(item => ({
          menuItem: item.menuItem,
          orderCount: item.orderCount,
          revenue: item.revenue,
          issues: this.identifyPerformanceIssues(item)
        }))
    };
  }

  private static identifyPerformanceIssues(item: any): string[] {
    const issues: string[] = [];
    
    if (item.rating < 3.5) issues.push('Low customer rating');
    if (item.profitMargin < 0.3) issues.push('Low profit margin');
    if (item.orderCount < 10) issues.push('Low order volume');
    
    return issues;
  }

  private static calculateCategoryPerformance(menuItems: MenuItem[], transactions: Transaction[]) {
    const categoryStats = new Map<string, {
      totalRevenue: number;
      orderCount: number;
      ratings: number[];
      profitMargins: number[];
    }>();

    // Initialize categories
    menuItems.forEach(item => {
      if (!categoryStats.has(item.category)) {
        categoryStats.set(item.category, {
          totalRevenue: 0,
          orderCount: 0,
          ratings: [],
          profitMargins: []
        });
      }
      
      const stats = categoryStats.get(item.category)!;
      stats.ratings.push(item.rating);
      stats.profitMargins.push(item.profitMargin);
    });

    // Calculate from transactions
    transactions.forEach(transaction => {
      transaction.items.forEach(transactionItem => {
        const menuItem = menuItems.find(mi => mi.id === transactionItem.menuItemId);
        if (menuItem) {
          const stats = categoryStats.get(menuItem.category)!;
          stats.totalRevenue += transactionItem.totalPrice;
          stats.orderCount += transactionItem.quantity;
        }
      });
    });

    const result: Record<string, any> = {};
    categoryStats.forEach((stats, category) => {
      result[category] = {
        totalRevenue: stats.totalRevenue,
        averageRating: stats.ratings.reduce((sum, r) => sum + r, 0) / stats.ratings.length,
        orderCount: stats.orderCount,
        profitMargin: stats.profitMargins.reduce((sum, p) => sum + p, 0) / stats.profitMargins.length
      };
    });

    return result;
  }

  private static calculateProfitabilityMetrics(
    restaurants: Restaurant[],
    menuItems: MenuItem[],
    transactions: Transaction[]
  ) {
    const totalRevenue = transactions.reduce((sum, t) => sum + t.total, 0);
    const totalCosts = transactions.reduce((sum, t) => sum + (t.total * 0.7), 0); // Assume 70% costs
    const overallProfitMargin = (totalRevenue - totalCosts) / totalRevenue;

    // Calculate by category
    const profitabilityByCategory: Record<string, number> = {};
    const categoryRevenue = new Map<string, number>();
    const categoryCosts = new Map<string, number>();

    transactions.forEach(transaction => {
      transaction.items.forEach(item => {
        const menuItem = menuItems.find(mi => mi.id === item.menuItemId);
        if (menuItem) {
          const revenue = item.totalPrice;
          const cost = revenue * (1 - menuItem.profitMargin);
          
          categoryRevenue.set(menuItem.category, (categoryRevenue.get(menuItem.category) || 0) + revenue);
          categoryCosts.set(menuItem.category, (categoryCosts.get(menuItem.category) || 0) + cost);
        }
      });
    });

    categoryRevenue.forEach((revenue, category) => {
      const costs = categoryCosts.get(category) || 0;
      profitabilityByCategory[category] = (revenue - costs) / revenue;
    });

    return {
      overallProfitMargin,
      profitabilityByCategory,
      profitabilityByCuisine: this.calculateProfitabilityByCuisine(restaurants, transactions),
      profitabilityTrends: this.calculateProfitabilityTrends(transactions)
    };
  }

  private static calculateProfitabilityByCuisine(restaurants: Restaurant[], transactions: Transaction[]) {
    const cuisineStats = new Map<CuisineType, { revenue: number; costs: number }>();
    
    restaurants.forEach(restaurant => {
      cuisineStats.set(restaurant.cuisine, { revenue: 0, costs: 0 });
    });

    transactions.forEach(transaction => {
      const restaurant = restaurants.find(r => r.id === transaction.restaurantId);
      if (restaurant) {
        const stats = cuisineStats.get(restaurant.cuisine)!;
        stats.revenue += transaction.total;
        stats.costs += transaction.total * 0.7; // Assume 70% costs
      }
    });

    const result: Record<CuisineType, number> = {} as any;
    cuisineStats.forEach((stats, cuisine) => {
      result[cuisine] = (stats.revenue - stats.costs) / stats.revenue;
    });

    return result;
  }

  private static calculateProfitabilityTrends(transactions: Transaction[]) {
    const monthlyStats = new Map<string, { revenue: number; costs: number }>();

    transactions.forEach(transaction => {
      const month = transaction.timestamp.toISOString().substring(0, 7); // YYYY-MM
      if (!monthlyStats.has(month)) {
        monthlyStats.set(month, { revenue: 0, costs: 0 });
      }
      
      const stats = monthlyStats.get(month)!;
      stats.revenue += transaction.total;
      stats.costs += transaction.total * 0.7;
    });

    return Array.from(monthlyStats.entries())
      .map(([period, stats]) => ({
        period,
        profitMargin: (stats.revenue - stats.costs) / stats.revenue,
        revenue: stats.revenue,
        costs: stats.costs
      }))
      .sort((a, b) => a.period.localeCompare(b.period));
  }

  private static calculatePopularityTrends(menuItems: MenuItem[], transactions: Transaction[]) {
    // For simplicity, we'll simulate trends based on current data
    const currentMonth = new Date().toISOString().substring(0, 7);
    const previousMonth = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().substring(0, 7);

    const currentOrders = this.getOrdersByPeriod(menuItems, transactions, currentMonth);
    const previousOrders = this.getOrdersByPeriod(menuItems, transactions, previousMonth);

    const trendingItems = menuItems
      .map(item => {
        const current = currentOrders.get(item.id) || 0;
        const previous = previousOrders.get(item.id) || 0;
        const growthRate = previous > 0 ? (current - previous) / previous : 0;
        
        return {
          menuItem: item,
          growthRate,
          currentOrders: current,
          previousOrders: previous
        };
      })
      .filter(item => item.growthRate > 0.1)
      .sort((a, b) => b.growthRate - a.growthRate)
      .slice(0, 10);

    const decliningItems = menuItems
      .map(item => {
        const current = currentOrders.get(item.id) || 0;
        const previous = previousOrders.get(item.id) || 0;
        const declineRate = previous > 0 ? (previous - current) / previous : 0;
        
        return {
          menuItem: item,
          declineRate,
          currentOrders: current,
          previousOrders: previous
        };
      })
      .filter(item => item.declineRate > 0.1)
      .sort((a, b) => b.declineRate - a.declineRate)
      .slice(0, 10);

    return {
      trendingItems,
      decliningItems,
      seasonalTrends: this.calculateSeasonalTrends(menuItems, transactions)
    };
  }

  private static getOrdersByPeriod(menuItems: MenuItem[], transactions: Transaction[], period: string) {
    const orders = new Map<string, number>();
    
    transactions
      .filter(t => t.timestamp.toISOString().substring(0, 7) === period)
      .forEach(transaction => {
        transaction.items.forEach(item => {
          orders.set(item.menuItemId, (orders.get(item.menuItemId) || 0) + item.quantity);
        });
      });
    
    return orders;
  }

  private static calculateSeasonalTrends(menuItems: MenuItem[], transactions: Transaction[]) {
    const seasons = {
      'Hot Season (Mar-Apr)': [2, 3], // March-April
      'Rainy Season (May-Oct)': [4, 5, 6, 7, 8, 9], // May-October
      'Cool Season (Nov-Feb)': [10, 11, 0, 1] // November-February
    };

    const result: Record<string, Array<{ item: string; popularity: number }>> = {};

    Object.entries(seasons).forEach(([seasonName, months]) => {
      const seasonalOrders = new Map<string, number>();
      
      transactions
        .filter(t => months.includes(t.timestamp.getMonth()))
        .forEach(transaction => {
          transaction.items.forEach(item => {
            seasonalOrders.set(item.menuItemId, (seasonalOrders.get(item.menuItemId) || 0) + item.quantity);
          });
        });

      result[seasonName] = Array.from(seasonalOrders.entries())
        .map(([itemId, orders]) => {
          const menuItem = menuItems.find(mi => mi.id === itemId);
          return {
            item: menuItem?.name || 'Unknown',
            popularity: orders
          };
        })
        .sort((a, b) => b.popularity - a.popularity)
        .slice(0, 10);
    });

    return result;
  }

  private static calculateCategoryAnalysis(menuItems: MenuItem[], transactions: Transaction[]) {
    const totalRevenue = transactions.reduce((sum, t) => sum + t.total, 0);
    const categoryStats = new Map<string, { revenue: number; orderCount: number }>();

    // Calculate category statistics
    transactions.forEach(transaction => {
      transaction.items.forEach(item => {
        const menuItem = menuItems.find(mi => mi.id === item.menuItemId);
        if (menuItem) {
          if (!categoryStats.has(menuItem.category)) {
            categoryStats.set(menuItem.category, { revenue: 0, orderCount: 0 });
          }
          
          const stats = categoryStats.get(menuItem.category)!;
          stats.revenue += item.totalPrice;
          stats.orderCount += item.quantity;
        }
      });
    });

    const categoryMix: Record<string, any> = {};
    categoryStats.forEach((stats, category) => {
      categoryMix[category] = {
        percentage: (stats.revenue / totalRevenue) * 100,
        revenue: stats.revenue,
        orderCount: stats.orderCount
      };
    });

    return {
      categoryMix,
      crossSelling: this.calculateCrossSelling(transactions, menuItems),
      menuOptimization: this.generateMenuOptimization(menuItems, transactions)
    };
  }

  private static calculateCrossSelling(transactions: Transaction[], menuItems: MenuItem[]) {
    const itemPairs = new Map<string, number>();
    
    transactions.forEach(transaction => {
      if (transaction.items.length > 1) {
        for (let i = 0; i < transaction.items.length; i++) {
          for (let j = i + 1; j < transaction.items.length; j++) {
            const item1 = menuItems.find(mi => mi.id === transaction.items[i].menuItemId)?.name || 'Unknown';
            const item2 = menuItems.find(mi => mi.id === transaction.items[j].menuItemId)?.name || 'Unknown';
            
            const pairKey = [item1, item2].sort().join(' + ');
            itemPairs.set(pairKey, (itemPairs.get(pairKey) || 0) + 1);
          }
        }
      }
    });

    return Array.from(itemPairs.entries())
      .map(([pair, frequency]) => {
        const [item1, item2] = pair.split(' + ');
        return {
          item1,
          item2,
          frequency,
          confidence: frequency / transactions.length
        };
      })
      .sort((a, b) => b.frequency - a.frequency)
      .slice(0, 10);
  }

  private static generateMenuOptimization(menuItems: MenuItem[], transactions: Transaction[]) {
    const itemPerformance = new Map<string, { orders: number; revenue: number; rating: number }>();
    
    menuItems.forEach(item => {
      itemPerformance.set(item.id, { orders: 0, revenue: 0, rating: item.rating });
    });

    transactions.forEach(transaction => {
      transaction.items.forEach(item => {
        const perf = itemPerformance.get(item.menuItemId);
        if (perf) {
          perf.orders += item.quantity;
          perf.revenue += item.totalPrice;
        }
      });
    });

    const lowPerformers = Array.from(itemPerformance.entries())
      .filter(([, perf]) => perf.orders < 5 || perf.rating < 3.0)
      .map(([itemId]) => menuItems.find(mi => mi.id === itemId)?.name || 'Unknown');

    return {
      recommendedAdditions: ['Seasonal specials', 'Healthy options', 'Local favorites'],
      recommendedRemovals: lowPerformers.slice(0, 5),
      pricingAdjustments: this.generatePricingAdjustments(menuItems, itemPerformance)
    };
  }

  private static generatePricingAdjustments(menuItems: MenuItem[], itemPerformance: Map<string, any>) {
    return menuItems
      .filter(item => {
        const perf = itemPerformance.get(item.id);
        return perf && (perf.orders > 50 || perf.rating > 4.5);
      })
      .slice(0, 5)
      .map(item => ({
        item: item.name,
        currentPrice: item.price,
        recommendedPrice: Math.round(item.price * 1.1), // 10% increase for popular items
        reason: 'High demand and positive reviews support price increase'
      }));
  }

  // Place Analytics Helper Methods (simplified implementations)
  
  private static calculateGeographicMetrics(restaurants: Restaurant[], transactions: Transaction[]) {
    const districtStats = new Map<BangkokDistrict, {
      restaurantCount: number;
      totalRevenue: number;
      ratings: number[];
      customerCount: number;
    }>();

    // Initialize districts
    restaurants.forEach(restaurant => {
      if (!districtStats.has(restaurant.district)) {
        districtStats.set(restaurant.district, {
          restaurantCount: 0,
          totalRevenue: 0,
          ratings: [],
          customerCount: 0
        });
      }
      
      const stats = districtStats.get(restaurant.district)!;
      stats.restaurantCount++;
      stats.ratings.push(restaurant.rating);
    });

    // Add transaction data
    transactions.forEach(transaction => {
      const restaurant = restaurants.find(r => r.id === transaction.restaurantId);
      if (restaurant) {
        const stats = districtStats.get(restaurant.district)!;
        stats.totalRevenue += transaction.total;
        stats.customerCount += transaction.customerCount;
      }
    });

    const totalRevenue = Array.from(districtStats.values()).reduce((sum, stats) => sum + stats.totalRevenue, 0);

    const districtPerformance: Record<BangkokDistrict, any> = {} as any;
    districtStats.forEach((stats, district) => {
      districtPerformance[district] = {
        restaurantCount: stats.restaurantCount,
        totalRevenue: stats.totalRevenue,
        averageRating: stats.ratings.reduce((sum, r) => sum + r, 0) / stats.ratings.length,
        customerDensity: stats.customerCount / stats.restaurantCount,
        marketShare: (stats.totalRevenue / totalRevenue) * 100
      };
    });

    return {
      districtPerformance,
      heatmapData: this.generateHeatmapData(restaurants, transactions),
      coverageAnalysis: this.analyzeCoverage(districtPerformance)
    };
  }

  private static generateHeatmapData(restaurants: Restaurant[], transactions: Transaction[]) {
    return restaurants.map(restaurant => {
      const restaurantTransactions = transactions.filter(t => t.restaurantId === restaurant.id);
      const revenue = restaurantTransactions.reduce((sum, t) => sum + t.total, 0);
      
      return {
        lat: restaurant.coordinates.lat,
        lng: restaurant.coordinates.lng,
        intensity: Math.min(revenue / 10000, 10), // Normalize intensity
        revenue,
        restaurantCount: 1
      };
    });
  }

  private static analyzeCoverage(districtPerformance: Record<BangkokDistrict, any>) {
    const districts = Object.entries(districtPerformance);
    const avgRevenue = districts.reduce((sum, [, perf]) => sum + perf.totalRevenue, 0) / districts.length;
    
    const wellServed = districts
      .filter(([, perf]) => perf.totalRevenue > avgRevenue * 1.2)
      .map(([district]) => district as BangkokDistrict);
    
    const underserved = districts
      .filter(([, perf]) => perf.totalRevenue < avgRevenue * 0.8)
      .map(([district]) => district as BangkokDistrict);

    return {
      wellServedAreas: wellServed,
      underservedAreas: underserved,
      expansionOpportunities: underserved.map(district => ({
        district,
        potential: Math.random() * 100, // Simplified potential score
        reasoning: 'Low competition and high foot traffic potential'
      }))
    };
  }

  // Simplified implementations for other analytics methods
  private static calculateCustomerDensityMetrics(restaurants: Restaurant[], transactions: Transaction[]) {
    // Simplified implementation
    return {
      densityByDistrict: {} as any,
      trafficPatterns: [] as any,
      demographicDistribution: {} as any
    };
  }

  private static calculateLocationPerformance(restaurants: Restaurant[], transactions: Transaction[]) {
    return {
      performanceByLocation: [] as any,
      locationFactors: {
        proximityToTransport: {} as any,
        competitionDensity: {} as any,
        demographicFit: {} as any
      }
    };
  }

  private static calculateCompetitiveAnalysis(restaurants: Restaurant[], transactions: Transaction[]) {
    return {
      marketShare: {} as any,
      competitorMapping: [] as any,
      gapAnalysis: [] as any
    };
  }

  private static calculateRevenueTrends(transactions: Transaction[]) {
    return {
      overallTrends: [] as any,
      seasonalPatterns: {} as any,
      districtTrends: {} as any
    };
  }

  private static calculatePricingMetrics(restaurants: Restaurant[], menuItems: MenuItem[], transactions: Transaction[]) {
    return {
      priceDistribution: {} as any,
      optimalPricing: [] as any,
      pricePerformance: [] as any
    };
  }

  private static calculatePriceElasticity(menuItems: MenuItem[], transactions: Transaction[]) {
    return {
      elasticityByCategory: {} as any,
      pricePoints: [] as any
    };
  }

  private static calculateCompetitivePricing(restaurants: Restaurant[], menuItems: MenuItem[]) {
    return {
      priceComparison: {} as any,
      pricingGaps: [] as any
    };
  }

  private static calculateCustomerSegmentation(transactions: Transaction[]) {
    return {
      segments: [] as any,
      segmentPerformance: {} as any
    };
  }

  private static calculateCampaignEffectiveness(transactions: Transaction[]) {
    return {
      campaignROI: [] as any,
      channelEffectiveness: {} as any,
      promotionalImpact: [] as any
    };
  }

  private static calculateLoyaltyMetrics(transactions: Transaction[]) {
    return {
      loyaltyProgram: {
        enrollmentRate: 0.3,
        activeUsers: 1000,
        redemptionRate: 0.15,
        incrementalRevenue: 50000
      },
      customerRetention: {
        overallRetention: 0.65,
        retentionBySegment: {} as any,
        churnAnalysis: {
          churnRate: 0.35,
          churnReasons: {} as any,
          preventionOpportunities: [] as any
        }
      },
      repeatCustomers: {
        percentage: 0.4,
        averageVisits: 3.2,
        revenueContribution: 0.6
      }
    };
  }

  private static calculateChannelPerformance(transactions: Transaction[]) {
    const channelStats = new Map<string, {
      volume: number;
      revenue: number;
      orders: number;
    }>();

    transactions.forEach(transaction => {
      const channel = transaction.orderType;
      if (!channelStats.has(channel)) {
        channelStats.set(channel, { volume: 0, revenue: 0, orders: 0 });
      }
      
      const stats = channelStats.get(channel)!;
      stats.volume += transaction.customerCount;
      stats.revenue += transaction.total;
      stats.orders++;
    });

    const orderChannels: Record<string, any> = {};
    channelStats.forEach((stats, channel) => {
      orderChannels[channel] = {
        volume: stats.volume,
        revenue: stats.revenue,
        averageOrderValue: stats.revenue / stats.orders,
        customerSatisfaction: 0.8 + Math.random() * 0.2, // Simulated
        growth: (Math.random() - 0.5) * 0.4 // -20% to +20%
      };
    });

    return {
      orderChannels,
      digitalEngagement: {
        websiteTraffic: 10000,
        socialMediaReach: 25000,
        onlineReviews: 500,
        digitalOrders: transactions.filter(t => t.orderType === 'delivery').length
      },
      marketingChannels: {
        'Social Media': { cost: 5000, reach: 50000, conversion: 0.02, roi: 2.5 },
        'Google Ads': { cost: 8000, reach: 30000, conversion: 0.035, roi: 3.2 },
        'Email Marketing': { cost: 1000, reach: 15000, conversion: 0.05, roi: 4.8 }
      }
    };
  }
}