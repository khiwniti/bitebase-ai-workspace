// Core type definitions for BiteBase Intelligence

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface OperatingHours {
  monday?: string;
  tuesday?: string;
  wednesday?: string;
  thursday?: string;
  friday?: string;
  saturday?: string;
  sunday?: string;
}

export enum UserRole {
  ADMIN = 'ADMIN',
  ANALYST = 'ANALYST',
  VIEWER = 'VIEWER'
}

export enum TransactionChannel {
  DELIVERY = 'DELIVERY',
  DINE_IN = 'DINE_IN',
  TAKEOUT = 'TAKEOUT'
}

export enum AnalyticsType {
  REVENUE_TREND = 'REVENUE_TREND',
  MENU_PERFORMANCE = 'MENU_PERFORMANCE',
  CUSTOMER_SEGMENTATION = 'CUSTOMER_SEGMENTATION',
  GEOGRAPHIC_ANALYSIS = 'GEOGRAPHIC_ANALYSIS',
  SENTIMENT_ANALYSIS = 'SENTIMENT_ANALYSIS',
  COMPETITIVE_ANALYSIS = 'COMPETITIVE_ANALYSIS'
}

// Database entity interfaces
export interface User {
  id: string;
  email: string;
  name?: string;
  passwordHash?: string;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
}

export interface Restaurant {
  id: string;
  name: string;
  cuisineTypes: string[];
  address?: string;
  district?: string;
  coordinates?: Coordinates;
  phone?: string;
  operatingHours?: OperatingHours;
  deliveryPlatforms: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface MenuItem {
  id: string;
  restaurantId: string;
  canonicalName: string;
  rawNames?: Record<string, any>;
  category?: string;
  subcategory?: string;
  basePrice?: number;
  cost?: number;
  description?: string;
  ingredients: string[];
  allergens: string[];
  createdAt: Date;
}

export interface Transaction {
  id: string;
  restaurantId: string;
  menuItemId: string;
  orderTimestamp: Date;
  quantity: number;
  unitPrice: number;
  totalAmount: number;
  channel: TransactionChannel;
  platform?: string;
  customerSegment?: string;
  createdAt: Date;
}

export interface Review {
  id: string;
  restaurantId: string;
  platform: string;
  rating: number;
  reviewText?: string;
  sentimentScore?: number;
  sentimentLabel?: string;
  reviewDate?: Date;
  reviewerId?: string;
  createdAt: Date;
}

export interface SessionState {
  id: string;
  sessionId: string;
  version: number;
  stateData: Record<string, any>;
  snapshotUrl?: string;
  createdBy?: string;
  createdAt: Date;
  expiresAt?: Date;
}

export interface AnalyticsResult {
  id: string;
  type: AnalyticsType;
  restaurantId?: string;
  data: Record<string, any>;
  metadata?: Record<string, any>;
  createdAt: Date;
  expiresAt?: Date;
}

// Input types for creating/updating entities
export interface CreateUserInput {
  email: string;
  name?: string;
  password: string;
  role?: UserRole;
}

export interface UpdateUserInput {
  name?: string;
  role?: UserRole;
}

export interface CreateRestaurantInput {
  name: string;
  cuisineTypes: string[];
  address?: string;
  district?: string;
  coordinates?: Coordinates;
  phone?: string;
  operatingHours?: OperatingHours;
  deliveryPlatforms: string[];
}

export interface UpdateRestaurantInput {
  name?: string;
  cuisineTypes?: string[];
  address?: string;
  district?: string;
  coordinates?: Coordinates;
  phone?: string;
  operatingHours?: OperatingHours;
  deliveryPlatforms?: string[];
}

export interface CreateMenuItemInput {
  restaurantId: string;
  canonicalName: string;
  rawNames?: Record<string, any>;
  category?: string;
  subcategory?: string;
  basePrice?: number;
  cost?: number;
  description?: string;
  ingredients?: string[];
  allergens?: string[];
}

export interface UpdateMenuItemInput {
  canonicalName?: string;
  rawNames?: Record<string, any>;
  category?: string;
  subcategory?: string;
  basePrice?: number;
  cost?: number;
  description?: string;
  ingredients?: string[];
  allergens?: string[];
}

export interface CreateTransactionInput {
  restaurantId: string;
  menuItemId: string;
  orderTimestamp: Date;
  quantity: number;
  unitPrice: number;
  totalAmount: number;
  channel: TransactionChannel;
  platform?: string;
  customerSegment?: string;
}

export interface CreateReviewInput {
  restaurantId: string;
  platform: string;
  rating: number;
  reviewText?: string;
  sentimentScore?: number;
  sentimentLabel?: string;
  reviewDate?: Date;
  reviewerId?: string;
}

export interface CreateSessionStateInput {
  sessionId: string;
  version: number;
  stateData: Record<string, any>;
  snapshotUrl?: string;
  createdBy?: string;
  expiresAt?: Date;
}

export interface CreateAnalyticsResultInput {
  type: AnalyticsType;
  restaurantId?: string;
  data: Record<string, any>;
  metadata?: Record<string, any>;
  expiresAt?: Date;
}

// Filter and pagination types
export interface PaginationOptions {
  page?: number;
  limit?: number;
  offset?: number;
}

export interface PaginationResult<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
}

export interface RestaurantFilter {
  district?: string;
  cuisineTypes?: string[];
  deliveryPlatforms?: string[];
  priceRange?: {
    min?: number;
    max?: number;
  };
}

export interface TransactionFilter {
  restaurantId?: string;
  menuItemId?: string;
  channel?: TransactionChannel;
  platform?: string;
  dateRange?: {
    start: Date;
    end: Date;
  };
}

export interface ReviewFilter {
  restaurantId?: string;
  platform?: string;
  rating?: number;
  dateRange?: {
    start: Date;
    end: Date;
  };
}

// Bangkok-specific types
export interface BangkokDistrict {
  name: string;
  nameEn: string;
  nameTh: string;
  zone: 'Central' | 'North' | 'South' | 'East' | 'West';
  coordinates: Coordinates;
}

export interface BangkokFBPlatform {
  name: string;
  type: 'delivery' | 'review' | 'social';
  apiEndpoint?: string;
  isActive: boolean;
}

// Analytics-specific types
export interface RevenueAnalytics {
  totalRevenue: number;
  averageOrderValue: number;
  transactionCount: number;
  growthRate: number;
  periodComparison: {
    current: number;
    previous: number;
    change: number;
    changePercent: number;
  };
}

export interface MenuPerformanceAnalytics {
  topItems: Array<{
    menuItemId: string;
    name: string;
    revenue: number;
    quantity: number;
    profitMargin: number;
  }>;
  categoryPerformance: Array<{
    category: string;
    revenue: number;
    itemCount: number;
    averagePrice: number;
  }>;
}

export interface GeographicAnalytics {
  districtPerformance: Array<{
    district: string;
    restaurantCount: number;
    totalRevenue: number;
    averageRating: number;
    customerDensity: number;
  }>;
  heatmapData: Array<{
    coordinates: Coordinates;
    value: number;
    type: 'revenue' | 'customers' | 'restaurants';
  }>;
}

export interface SentimentAnalytics {
  overallSentiment: {
    positive: number;
    neutral: number;
    negative: number;
  };
  trendData: Array<{
    date: Date;
    averageSentiment: number;
    reviewCount: number;
  }>;
  keywordAnalysis: Array<{
    keyword: string;
    frequency: number;
    sentiment: number;
  }>;
}