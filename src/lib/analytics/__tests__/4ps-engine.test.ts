/**
 * Tests for 4Ps Analytics Engine
 */

import { FourPsAnalyticsEngine } from '../4ps-engine';
import { Restaurant, MenuItem, Transaction, Review } from '@/lib/data/models';

// Mock data for testing
const mockRestaurants: Restaurant[] = [
  {
    id: 'rest-1',
    name: 'Test Restaurant 1',
    district: 'Sukhumvit',
    cuisine: 'Thai',
    priceRange: 'mid-range',
    rating: 4.2,
    reviewCount: 150,
    coordinates: { lat: 13.7307, lng: 100.5418 },
    address: '123 Sukhumvit Road',
    isOpen24Hours: false,
    hasDelivery: true,
    hasParking: true,
    isHalal: false,
    isVegetarianFriendly: true,
    openingHours: {
      monday: { isOpen: true, openTime: '10:00', closeTime: '22:00' },
      tuesday: { isOpen: true, openTime: '10:00', closeTime: '22:00' },
      wednesday: { isOpen: true, openTime: '10:00', closeTime: '22:00' },
      thursday: { isOpen: true, openTime: '10:00', closeTime: '22:00' },
      friday: { isOpen: true, openTime: '10:00', closeTime: '22:00' },
      saturday: { isOpen: true, openTime: '10:00', closeTime: '22:00' },
      sunday: { isOpen: true, openTime: '10:00', closeTime: '22:00' }
    },
    phoneNumber: '+66 2 123 4567',
    establishedYear: 2015,
    seatingCapacity: 80,
    averageOrderValue: 350,
    monthlyRevenue: 500000,
    monthlyCustomers: 1500,
    monthlyOrders: 2000,
    popularDishes: ['Pad Thai', 'Tom Yum Goong', 'Green Curry'],
    specialties: ['Authentic Thai Flavors', 'Fresh Herbs'],
    ambiance: ['casual', 'family_friendly'],
    paymentMethods: ['cash', 'credit_card', 'qr_code'],
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: 'rest-2',
    name: 'Test Restaurant 2',
    district: 'Silom',
    cuisine: 'Japanese',
    priceRange: 'upscale',
    rating: 4.5,
    reviewCount: 200,
    coordinates: { lat: 13.7248, lng: 100.5340 },
    address: '456 Silom Road',
    isOpen24Hours: false,
    hasDelivery: false,
    hasParking: true,
    isHalal: false,
    isVegetarianFriendly: false,
    openingHours: {
      monday: { isOpen: true, openTime: '11:00', closeTime: '23:00' },
      tuesday: { isOpen: true, openTime: '11:00', closeTime: '23:00' },
      wednesday: { isOpen: true, openTime: '11:00', closeTime: '23:00' },
      thursday: { isOpen: true, openTime: '11:00', closeTime: '23:00' },
      friday: { isOpen: true, openTime: '11:00', closeTime: '23:00' },
      saturday: { isOpen: true, openTime: '11:00', closeTime: '23:00' },
      sunday: { isOpen: false }
    },
    phoneNumber: '+66 2 234 5678',
    establishedYear: 2018,
    seatingCapacity: 60,
    averageOrderValue: 800,
    monthlyRevenue: 800000,
    monthlyCustomers: 1000,
    monthlyOrders: 1200,
    popularDishes: ['Sushi', 'Sashimi', 'Ramen'],
    specialties: ['Fresh Sashimi', 'Authentic Sushi'],
    ambiance: ['elegant', 'intimate'],
    paymentMethods: ['cash', 'credit_card', 'debit_card'],
    createdAt: new Date(),
    updatedAt: new Date()
  }
];

const mockMenuItems: MenuItem[] = [
  {
    id: 'menu-1',
    restaurantId: 'rest-1',
    name: 'Pad Thai',
    category: 'main_course',
    price: 180,
    isSpicy: true,
    spiceLevel: 2,
    isVegetarian: false,
    isVegan: false,
    isGlutenFree: false,
    isHalal: false,
    allergens: ['nuts'],
    ingredients: ['rice noodles', 'shrimp', 'tofu', 'bean sprouts'],
    preparationTime: 15,
    calories: 400,
    isPopular: true,
    isRecommended: true,
    isAvailable: true,
    monthlyOrders: 300,
    rating: 4.3,
    reviewCount: 50,
    profitMargin: 0.6,
    description: 'Traditional Thai stir-fried noodles',
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: 'menu-2',
    restaurantId: 'rest-2',
    name: 'Salmon Sashimi',
    category: 'appetizer',
    price: 450,
    isSpicy: false,
    isVegetarian: false,
    isVegan: false,
    isGlutenFree: true,
    isHalal: false,
    allergens: ['fish'],
    ingredients: ['fresh salmon', 'wasabi', 'soy sauce'],
    preparationTime: 5,
    calories: 200,
    isPopular: true,
    isRecommended: true,
    isAvailable: true,
    monthlyOrders: 150,
    rating: 4.7,
    reviewCount: 30,
    profitMargin: 0.7,
    description: 'Fresh salmon sashimi',
    createdAt: new Date(),
    updatedAt: new Date()
  }
];

const mockTransactions: Transaction[] = [
  {
    id: 'trans-1',
    restaurantId: 'rest-1',
    timestamp: new Date('2024-01-15T12:30:00Z'),
    orderType: 'dine_in',
    paymentMethod: 'credit_card',
    customerCount: 2,
    items: [
      {
        menuItemId: 'menu-1',
        quantity: 2,
        unitPrice: 180,
        totalPrice: 360
      }
    ],
    subtotal: 360,
    tax: 25.2,
    serviceCharge: 36,
    discount: 0,
    total: 421.2,
    customerAge: 28,
    customerGender: 'female',
    isFirstTimeCustomer: false,
    waitTime: 15,
    weatherCondition: 'sunny',
    isWeekend: false,
    isHoliday: false,
    createdAt: new Date()
  },
  {
    id: 'trans-2',
    restaurantId: 'rest-2',
    timestamp: new Date('2024-01-15T19:45:00Z'),
    orderType: 'dine_in',
    paymentMethod: 'cash',
    customerCount: 1,
    items: [
      {
        menuItemId: 'menu-2',
        quantity: 1,
        unitPrice: 450,
        totalPrice: 450
      }
    ],
    subtotal: 450,
    tax: 31.5,
    serviceCharge: 45,
    discount: 0,
    total: 526.5,
    customerAge: 35,
    customerGender: 'male',
    isFirstTimeCustomer: true,
    waitTime: 10,
    weatherCondition: 'cloudy',
    isWeekend: false,
    isHoliday: false,
    createdAt: new Date()
  }
];

const mockReviews: Review[] = [
  {
    id: 'review-1',
    restaurantId: 'rest-1',
    menuItemId: 'menu-1',
    customerName: 'John Doe',
    rating: 4,
    title: 'Great Pad Thai!',
    content: 'Authentic flavors and good portion size. Will come back again.',
    sentimentScore: 0.7,
    sentimentLabel: 'positive',
    aspects: [
      { aspect: 'food', score: 4, sentiment: 0.7 },
      { aspect: 'service', score: 4, sentiment: 0.6 }
    ],
    isVerified: true,
    helpfulCount: 5,
    platform: 'google',
    timestamp: new Date('2024-01-16T10:00:00Z'),
    customerAge: 28,
    customerGender: 'male',
    visitType: 'dine_in',
    createdAt: new Date()
  },
  {
    id: 'review-2',
    restaurantId: 'rest-2',
    rating: 5,
    title: 'Excellent sushi!',
    content: 'Fresh fish and great presentation. Highly recommended.',
    sentimentScore: 0.9,
    sentimentLabel: 'positive',
    aspects: [
      { aspect: 'food', score: 5, sentiment: 0.9 },
      { aspect: 'ambiance', score: 5, sentiment: 0.8 }
    ],
    isVerified: true,
    helpfulCount: 8,
    platform: 'tripadvisor',
    timestamp: new Date('2024-01-16T20:30:00Z'),
    customerAge: 35,
    customerGender: 'female',
    visitType: 'dine_in',
    createdAt: new Date()
  }
];

describe('FourPsAnalyticsEngine', () => {
  describe('generateAnalytics', () => {
    it('should generate complete 4Ps analytics', () => {
      const analytics = FourPsAnalyticsEngine.generateAnalytics(
        mockRestaurants,
        mockMenuItems,
        mockTransactions,
        mockReviews
      );

      expect(analytics).toBeDefined();
      expect(analytics.product).toBeDefined();
      expect(analytics.place).toBeDefined();
      expect(analytics.price).toBeDefined();
      expect(analytics.promotion).toBeDefined();
    });

    it('should handle empty data gracefully', () => {
      const analytics = FourPsAnalyticsEngine.generateAnalytics([], [], [], []);

      expect(analytics).toBeDefined();
      expect(analytics.product).toBeDefined();
      expect(analytics.place).toBeDefined();
      expect(analytics.price).toBeDefined();
      expect(analytics.promotion).toBeDefined();
    });
  });

  describe('Product Analytics', () => {
    it('should calculate menu performance correctly', () => {
      const analytics = FourPsAnalyticsEngine.generateAnalytics(
        mockRestaurants,
        mockMenuItems,
        mockTransactions,
        mockReviews
      );

      const { product } = analytics;
      
      expect(product.menuPerformance).toBeDefined();
      expect(product.menuPerformance.topPerformingItems).toBeInstanceOf(Array);
      expect(product.menuPerformance.underperformingItems).toBeInstanceOf(Array);
      expect(product.menuPerformance.categoryPerformance).toBeDefined();
    });

    it('should calculate profitability metrics', () => {
      const analytics = FourPsAnalyticsEngine.generateAnalytics(
        mockRestaurants,
        mockMenuItems,
        mockTransactions,
        mockReviews
      );

      const { profitabilityAnalysis } = analytics.product;
      
      expect(profitabilityAnalysis.overallProfitMargin).toBeGreaterThanOrEqual(0);
      expect(profitabilityAnalysis.overallProfitMargin).toBeLessThanOrEqual(1);
      expect(profitabilityAnalysis.profitabilityByCategory).toBeDefined();
      expect(profitabilityAnalysis.profitabilityByCuisine).toBeDefined();
    });

    it('should identify trending and declining items', () => {
      const analytics = FourPsAnalyticsEngine.generateAnalytics(
        mockRestaurants,
        mockMenuItems,
        mockTransactions,
        mockReviews
      );

      const { popularityTrends } = analytics.product;
      
      expect(popularityTrends.trendingItems).toBeInstanceOf(Array);
      expect(popularityTrends.decliningItems).toBeInstanceOf(Array);
      expect(popularityTrends.seasonalTrends).toBeDefined();
    });

    it('should provide menu optimization recommendations', () => {
      const analytics = FourPsAnalyticsEngine.generateAnalytics(
        mockRestaurants,
        mockMenuItems,
        mockTransactions,
        mockReviews
      );

      const { categoryAnalysis } = analytics.product;
      
      expect(categoryAnalysis.menuOptimization).toBeDefined();
      expect(categoryAnalysis.menuOptimization.recommendedAdditions).toBeInstanceOf(Array);
      expect(categoryAnalysis.menuOptimization.recommendedRemovals).toBeInstanceOf(Array);
      expect(categoryAnalysis.menuOptimization.pricingAdjustments).toBeInstanceOf(Array);
    });
  });

  describe('Place Analytics', () => {
    it('should calculate geographic distribution', () => {
      const analytics = FourPsAnalyticsEngine.generateAnalytics(
        mockRestaurants,
        mockMenuItems,
        mockTransactions,
        mockReviews
      );

      const { place } = analytics;
      
      expect(place.geographicDistribution).toBeDefined();
      expect(place.geographicDistribution.districtPerformance).toBeDefined();
      expect(place.geographicDistribution.heatmapData).toBeInstanceOf(Array);
      expect(place.geographicDistribution.coverageAnalysis).toBeDefined();
    });

    it('should identify expansion opportunities', () => {
      const analytics = FourPsAnalyticsEngine.generateAnalytics(
        mockRestaurants,
        mockMenuItems,
        mockTransactions,
        mockReviews
      );

      const { coverageAnalysis } = analytics.place.geographicDistribution;
      
      expect(coverageAnalysis.wellServedAreas).toBeInstanceOf(Array);
      expect(coverageAnalysis.underservedAreas).toBeInstanceOf(Array);
      expect(coverageAnalysis.expansionOpportunities).toBeInstanceOf(Array);
    });

    it('should calculate market share by district', () => {
      const analytics = FourPsAnalyticsEngine.generateAnalytics(
        mockRestaurants,
        mockMenuItems,
        mockTransactions,
        mockReviews
      );

      const { districtPerformance } = analytics.place.geographicDistribution;
      
      Object.values(districtPerformance).forEach((performance: any) => {
        expect(performance.marketShare).toBeGreaterThanOrEqual(0);
        expect(performance.marketShare).toBeLessThanOrEqual(100);
        expect(performance.restaurantCount).toBeGreaterThan(0);
        expect(performance.totalRevenue).toBeGreaterThanOrEqual(0);
      });
    });
  });

  describe('Price Analytics', () => {
    it('should calculate revenue trends', () => {
      const analytics = FourPsAnalyticsEngine.generateAnalytics(
        mockRestaurants,
        mockMenuItems,
        mockTransactions,
        mockReviews
      );

      const { price } = analytics;
      
      expect(price.revenueTrends).toBeDefined();
      expect(price.revenueTrends.overallTrends).toBeInstanceOf(Array);
      expect(price.revenueTrends.seasonalPatterns).toBeDefined();
      expect(price.revenueTrends.districtTrends).toBeDefined();
    });

    it('should provide pricing analysis', () => {
      const analytics = FourPsAnalyticsEngine.generateAnalytics(
        mockRestaurants,
        mockMenuItems,
        mockTransactions,
        mockReviews
      );

      const { pricingAnalysis } = analytics.price;
      
      expect(pricingAnalysis.priceDistribution).toBeDefined();
      expect(pricingAnalysis.optimalPricing).toBeInstanceOf(Array);
      expect(pricingAnalysis.pricePerformance).toBeInstanceOf(Array);
    });

    it('should calculate price elasticity', () => {
      const analytics = FourPsAnalyticsEngine.generateAnalytics(
        mockRestaurants,
        mockMenuItems,
        mockTransactions,
        mockReviews
      );

      const { elasticityAnalysis } = analytics.price;
      
      expect(elasticityAnalysis.elasticityByCategory).toBeDefined();
      expect(elasticityAnalysis.pricePoints).toBeInstanceOf(Array);
    });
  });

  describe('Promotion Analytics', () => {
    it('should segment customers', () => {
      const analytics = FourPsAnalyticsEngine.generateAnalytics(
        mockRestaurants,
        mockMenuItems,
        mockTransactions,
        mockReviews
      );

      const { promotion } = analytics;
      
      expect(promotion.customerSegmentation).toBeDefined();
      expect(promotion.customerSegmentation.segments).toBeInstanceOf(Array);
      expect(promotion.customerSegmentation.segmentPerformance).toBeDefined();
    });

    it('should calculate loyalty metrics', () => {
      const analytics = FourPsAnalyticsEngine.generateAnalytics(
        mockRestaurants,
        mockMenuItems,
        mockTransactions,
        mockReviews
      );

      const { loyaltyAnalysis } = analytics.promotion;
      
      expect(loyaltyAnalysis.loyaltyProgram).toBeDefined();
      expect(loyaltyAnalysis.customerRetention).toBeDefined();
      expect(loyaltyAnalysis.repeatCustomers).toBeDefined();
      
      expect(loyaltyAnalysis.customerRetention.overallRetention).toBeGreaterThanOrEqual(0);
      expect(loyaltyAnalysis.customerRetention.overallRetention).toBeLessThanOrEqual(1);
    });

    it('should analyze channel performance', () => {
      const analytics = FourPsAnalyticsEngine.generateAnalytics(
        mockRestaurants,
        mockMenuItems,
        mockTransactions,
        mockReviews
      );

      const { channelPerformance } = analytics.promotion;
      
      expect(channelPerformance.orderChannels).toBeDefined();
      expect(channelPerformance.digitalEngagement).toBeDefined();
      expect(channelPerformance.marketingChannels).toBeDefined();
      
      Object.values(channelPerformance.orderChannels).forEach((channel: any) => {
        expect(channel.volume).toBeGreaterThanOrEqual(0);
        expect(channel.revenue).toBeGreaterThanOrEqual(0);
        expect(channel.averageOrderValue).toBeGreaterThanOrEqual(0);
      });
    });
  });

  describe('Data Validation', () => {
    it('should handle missing menu items gracefully', () => {
      const analytics = FourPsAnalyticsEngine.generateAnalytics(
        mockRestaurants,
        [],
        mockTransactions,
        mockReviews
      );

      expect(analytics).toBeDefined();
      expect(analytics.product.menuPerformance.topPerformingItems).toHaveLength(0);
    });

    it('should handle missing transactions gracefully', () => {
      const analytics = FourPsAnalyticsEngine.generateAnalytics(
        mockRestaurants,
        mockMenuItems,
        [],
        mockReviews
      );

      expect(analytics).toBeDefined();
      expect(analytics.product.profitabilityAnalysis.overallProfitMargin).toBe(0);
    });

    it('should calculate correct profit margins', () => {
      const analytics = FourPsAnalyticsEngine.generateAnalytics(
        mockRestaurants,
        mockMenuItems,
        mockTransactions,
        mockReviews
      );

      const { profitabilityAnalysis } = analytics.product;
      
      // Profit margin should be between 0 and 1
      expect(profitabilityAnalysis.overallProfitMargin).toBeGreaterThanOrEqual(0);
      expect(profitabilityAnalysis.overallProfitMargin).toBeLessThanOrEqual(1);
      
      // Category profit margins should also be valid
      Object.values(profitabilityAnalysis.profitabilityByCategory).forEach(margin => {
        expect(margin).toBeGreaterThanOrEqual(0);
        expect(margin).toBeLessThanOrEqual(1);
      });
    });

    it('should maintain data consistency across analytics', () => {
      const analytics = FourPsAnalyticsEngine.generateAnalytics(
        mockRestaurants,
        mockMenuItems,
        mockTransactions,
        mockReviews
      );

      // Total revenue should be consistent across different analytics
      const totalTransactionRevenue = mockTransactions.reduce((sum, t) => sum + t.total, 0);
      
      // Check that place analytics revenue matches transaction revenue
      const placeRevenue = Object.values(analytics.place.geographicDistribution.districtPerformance)
        .reduce((sum: number, district: any) => sum + district.totalRevenue, 0);
      
      expect(Math.abs(placeRevenue - totalTransactionRevenue)).toBeLessThan(0.01); // Allow for floating point precision
    });
  });

  describe('Performance', () => {
    it('should complete analytics calculation within reasonable time', () => {
      const startTime = Date.now();
      
      FourPsAnalyticsEngine.generateAnalytics(
        mockRestaurants,
        mockMenuItems,
        mockTransactions,
        mockReviews
      );
      
      const endTime = Date.now();
      const duration = endTime - startTime;
      
      // Should complete within 1 second for small dataset
      expect(duration).toBeLessThan(1000);
    });

    it('should handle larger datasets efficiently', () => {
      // Create larger mock dataset
      const largeRestaurants = Array.from({ length: 100 }, (_, i) => ({
        ...mockRestaurants[0],
        id: `rest-${i}`,
        name: `Restaurant ${i}`
      }));
      
      const largeMenuItems = Array.from({ length: 500 }, (_, i) => ({
        ...mockMenuItems[0],
        id: `menu-${i}`,
        restaurantId: `rest-${i % 100}`,
        name: `Menu Item ${i}`
      }));
      
      const largeTransactions = Array.from({ length: 1000 }, (_, i) => ({
        ...mockTransactions[0],
        id: `trans-${i}`,
        restaurantId: `rest-${i % 100}`
      }));
      
      const startTime = Date.now();
      
      const analytics = FourPsAnalyticsEngine.generateAnalytics(
        largeRestaurants,
        largeMenuItems,
        largeTransactions,
        mockReviews
      );
      
      const endTime = Date.now();
      const duration = endTime - startTime;
      
      expect(analytics).toBeDefined();
      // Should complete within 5 seconds for larger dataset
      expect(duration).toBeLessThan(5000);
    });
  });
});