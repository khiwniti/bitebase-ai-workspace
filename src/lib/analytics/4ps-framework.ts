/**
 * 4Ps Marketing Analytics Framework for Bangkok F&B Industry
 * Product, Place, Price, Promotion analysis
 */

import { 
  Restaurant, MenuItem, Transaction, Review,
  BangkokDistrict, CuisineType, PriceRange
} from '@/lib/data/models';

export interface FourPsAnalytics {
  product: ProductAnalytics;
  place: PlaceAnalytics;
  price: PriceAnalytics;
  promotion: PromotionAnalytics;
}

export interface ProductAnalytics {
  menuPerformance: MenuPerformanceMetrics;
  profitabilityAnalysis: ProfitabilityMetrics;
  popularityTrends: PopularityTrends;
  categoryAnalysis: CategoryAnalysis;
}

export interface PlaceAnalytics {
  geographicDistribution: GeographicMetrics;
  customerDensity: CustomerDensityMetrics;
  locationPerformance: LocationPerformanceMetrics;
  competitiveAnalysis: CompetitiveAnalysis;
}

export interface PriceAnalytics {
  revenueTrends: RevenueTrendMetrics;
  pricingAnalysis: PricingMetrics;
  elasticityAnalysis: PriceElasticityMetrics;
  competitivePricing: CompetitivePricingMetrics;
}

export interface PromotionAnalytics {
  customerSegmentation: CustomerSegmentationMetrics;
  campaignEffectiveness: CampaignEffectivenessMetrics;
  loyaltyAnalysis: LoyaltyMetrics;
  channelPerformance: ChannelPerformanceMetrics;
}

// Product Analytics Types
export interface MenuPerformanceMetrics {
  topPerformingItems: Array<{
    menuItem: MenuItem;
    orderCount: number;
    revenue: number;
    profitMargin: number;
    rating: number;
  }>;
  underperformingItems: Array<{
    menuItem: MenuItem;
    orderCount: number;
    revenue: number;
    issues: string[];
  }>;
  categoryPerformance: Record<string, {
    totalRevenue: number;
    averageRating: number;
    orderCount: number;
    profitMargin: number;
  }>;
}

export interface ProfitabilityMetrics {
  overallProfitMargin: number;
  profitabilityByCategory: Record<string, number>;
  profitabilityByCuisine: Record<CuisineType, number>;
  profitabilityTrends: Array<{
    period: string;
    profitMargin: number;
    revenue: number;
    costs: number;
  }>;
}

export interface PopularityTrends {
  trendingItems: Array<{
    menuItem: MenuItem;
    growthRate: number;
    currentOrders: number;
    previousOrders: number;
  }>;
  decliningItems: Array<{
    menuItem: MenuItem;
    declineRate: number;
    currentOrders: number;
    previousOrders: number;
  }>;
  seasonalTrends: Record<string, Array<{
    item: string;
    popularity: number;
  }>>;
}

export interface CategoryAnalysis {
  categoryMix: Record<string, {
    percentage: number;
    revenue: number;
    orderCount: number;
  }>;
  crossSelling: Array<{
    item1: string;
    item2: string;
    frequency: number;
    confidence: number;
  }>;
  menuOptimization: {
    recommendedAdditions: string[];
    recommendedRemovals: string[];
    pricingAdjustments: Array<{
      item: string;
      currentPrice: number;
      recommendedPrice: number;
      reason: string;
    }>;
  };
}

// Place Analytics Types
export interface GeographicMetrics {
  districtPerformance: Record<BangkokDistrict, {
    restaurantCount: number;
    totalRevenue: number;
    averageRating: number;
    customerDensity: number;
    marketShare: number;
  }>;
  heatmapData: Array<{
    lat: number;
    lng: number;
    intensity: number;
    revenue: number;
    restaurantCount: number;
  }>;
  coverageAnalysis: {
    wellServedAreas: BangkokDistrict[];
    underservedAreas: BangkokDistrict[];
    expansionOpportunities: Array<{
      district: BangkokDistrict;
      potential: number;
      reasoning: string;
    }>;
  };
}

export interface CustomerDensityMetrics {
  densityByDistrict: Record<BangkokDistrict, {
    customersPerRestaurant: number;
    averageOrderFrequency: number;
    customerRetention: number;
  }>;
  trafficPatterns: Array<{
    district: BangkokDistrict;
    peakHours: string[];
    weekdayTraffic: number;
    weekendTraffic: number;
  }>;
  demographicDistribution: Record<BangkokDistrict, {
    ageGroups: Record<string, number>;
    nationalityMix: Record<string, number>;
    spendingPower: number;
  }>;
}

export interface LocationPerformanceMetrics {
  performanceByLocation: Array<{
    restaurant: Restaurant;
    locationScore: number;
    footTraffic: number;
    accessibility: number;
    competition: number;
    demographics: number;
  }>;
  locationFactors: {
    proximityToTransport: Record<string, number>;
    competitionDensity: Record<string, number>;
    demographicFit: Record<string, number>;
  };
}

export interface CompetitiveAnalysis {
  marketShare: Record<CuisineType, Record<BangkokDistrict, number>>;
  competitorMapping: Array<{
    district: BangkokDistrict;
    cuisine: CuisineType;
    competitors: Array<{
      name: string;
      marketShare: number;
      strengths: string[];
      weaknesses: string[];
    }>;
  }>;
  gapAnalysis: Array<{
    district: BangkokDistrict;
    missingCuisines: CuisineType[];
    opportunity: number;
  }>;
}

// Price Analytics Types
export interface RevenueTrendMetrics {
  overallTrends: Array<{
    period: string;
    revenue: number;
    growth: number;
    orderCount: number;
    averageOrderValue: number;
  }>;
  seasonalPatterns: Record<string, {
    revenue: number;
    growth: number;
    factors: string[];
  }>;
  districtTrends: Record<BangkokDistrict, Array<{
    period: string;
    revenue: number;
    growth: number;
  }>>;
}

export interface PricingMetrics {
  priceDistribution: Record<PriceRange, {
    restaurantCount: number;
    averageRevenue: number;
    customerSatisfaction: number;
  }>;
  optimalPricing: Array<{
    category: string;
    currentAverage: number;
    recommendedPrice: number;
    expectedImpact: number;
  }>;
  pricePerformance: Array<{
    restaurant: Restaurant;
    priceEfficiency: number;
    revenuePerSeat: number;
    customerValue: number;
  }>;
}

export interface PriceElasticityMetrics {
  elasticityByCategory: Record<string, {
    elasticity: number;
    demandSensitivity: 'high' | 'medium' | 'low';
    priceOptimization: number;
  }>;
  pricePoints: Array<{
    price: number;
    demand: number;
    revenue: number;
    profit: number;
  }>;
}

export interface CompetitivePricingMetrics {
  priceComparison: Record<CuisineType, {
    averagePrice: number;
    priceRange: { min: number; max: number };
    competitivePosition: 'premium' | 'competitive' | 'value';
  }>;
  pricingGaps: Array<{
    cuisine: CuisineType;
    district: BangkokDistrict;
    gap: 'underpriced' | 'overpriced' | 'optimal';
    adjustment: number;
  }>;
}

// Promotion Analytics Types
export interface CustomerSegmentationMetrics {
  segments: Array<{
    name: string;
    size: number;
    characteristics: {
      averageAge: number;
      spendingPattern: string;
      visitFrequency: number;
      preferredCuisines: CuisineType[];
      priceRange: PriceRange;
    };
    value: {
      lifetimeValue: number;
      acquisitionCost: number;
      retentionRate: number;
    };
  }>;
  segmentPerformance: Record<string, {
    revenue: number;
    growth: number;
    satisfaction: number;
  }>;
}

export interface CampaignEffectivenessMetrics {
  campaignROI: Array<{
    campaignType: string;
    investment: number;
    revenue: number;
    roi: number;
    customerAcquisition: number;
  }>;
  channelEffectiveness: Record<string, {
    reach: number;
    engagement: number;
    conversion: number;
    cost: number;
  }>;
  promotionalImpact: Array<{
    promotion: string;
    uptake: number;
    revenueImpact: number;
    customerRetention: number;
  }>;
}

export interface LoyaltyMetrics {
  loyaltyProgram: {
    enrollmentRate: number;
    activeUsers: number;
    redemptionRate: number;
    incrementalRevenue: number;
  };
  customerRetention: {
    overallRetention: number;
    retentionBySegment: Record<string, number>;
    churnAnalysis: {
      churnRate: number;
      churnReasons: Record<string, number>;
      preventionOpportunities: string[];
    };
  };
  repeatCustomers: {
    percentage: number;
    averageVisits: number;
    revenueContribution: number;
  };
}

export interface ChannelPerformanceMetrics {
  orderChannels: Record<string, {
    volume: number;
    revenue: number;
    averageOrderValue: number;
    customerSatisfaction: number;
    growth: number;
  }>;
  digitalEngagement: {
    websiteTraffic: number;
    socialMediaReach: number;
    onlineReviews: number;
    digitalOrders: number;
  };
  marketingChannels: Record<string, {
    cost: number;
    reach: number;
    conversion: number;
    roi: number;
  }>;
}