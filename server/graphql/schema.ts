import { gql } from 'graphql-tag';

export const typeDefs = gql`
  # Scalar types
  scalar DateTime
  scalar JSON

  # User types
  type User {
    id: ID!
    email: String!
    name: String
    role: UserRole!
    createdAt: DateTime!
    updatedAt: DateTime!
  }

  enum UserRole {
    ADMIN
    ANALYST
    VIEWER
  }

  # Restaurant types
  type Restaurant {
    id: ID!
    name: String!
    cuisineTypes: [String!]!
    address: String
    district: String
    coordinates: Coordinates
    phone: String
    operatingHours: JSON
    deliveryPlatforms: [String!]!
    menuItems: [MenuItem!]!
    reviews: [Review!]!
    transactions: [Transaction!]!
    createdAt: DateTime!
    updatedAt: DateTime!
  }

  type Coordinates {
    latitude: Float!
    longitude: Float!
  }

  # Menu item types
  type MenuItem {
    id: ID!
    restaurantId: ID!
    restaurant: Restaurant!
    canonicalName: String!
    rawNames: JSON
    category: String
    subcategory: String
    basePrice: Float
    cost: Float
    description: String
    ingredients: [String!]
    allergens: [String!]
    transactions: [Transaction!]!
    createdAt: DateTime!
  }

  # Transaction types
  type Transaction {
    id: ID!
    restaurantId: ID!
    restaurant: Restaurant!
    menuItemId: ID!
    menuItem: MenuItem!
    orderTimestamp: DateTime!
    quantity: Int!
    unitPrice: Float!
    totalAmount: Float!
    channel: TransactionChannel!
    platform: String
    customerSegment: String
    createdAt: DateTime!
  }

  enum TransactionChannel {
    DELIVERY
    DINE_IN
    TAKEOUT
  }

  # Review types
  type Review {
    id: ID!
    restaurantId: ID!
    restaurant: Restaurant!
    platform: String!
    rating: Int!
    reviewText: String
    sentimentScore: Float
    sentimentLabel: String
    reviewDate: DateTime
    reviewerId: String
    createdAt: DateTime!
  }

  # Analytics types
  type AnalyticsResult {
    id: ID!
    type: AnalyticsType!
    data: JSON!
    metadata: JSON
    createdAt: DateTime!
  }

  enum AnalyticsType {
    REVENUE_TREND
    MENU_PERFORMANCE
    CUSTOMER_SEGMENTATION
    GEOGRAPHIC_ANALYSIS
    SENTIMENT_ANALYSIS
    COMPETITIVE_ANALYSIS
  }

  # Session state types
  type SessionState {
    id: ID!
    sessionId: ID!
    version: Int!
    stateData: JSON!
    snapshotUrl: String
    createdBy: ID
    createdAt: DateTime!
    expiresAt: DateTime
  }

  # Input types
  input RestaurantInput {
    name: String!
    cuisineTypes: [String!]!
    address: String
    district: String
    coordinates: CoordinatesInput
    phone: String
    operatingHours: JSON
    deliveryPlatforms: [String!]!
  }

  input CoordinatesInput {
    latitude: Float!
    longitude: Float!
  }

  input MenuItemInput {
    restaurantId: ID!
    canonicalName: String!
    rawNames: JSON
    category: String
    subcategory: String
    basePrice: Float
    cost: Float
    description: String
    ingredients: [String!]
    allergens: [String!]
  }

  input TransactionInput {
    restaurantId: ID!
    menuItemId: ID!
    orderTimestamp: DateTime!
    quantity: Int!
    unitPrice: Float!
    totalAmount: Float!
    channel: TransactionChannel!
    platform: String
    customerSegment: String
  }

  input ReviewInput {
    restaurantId: ID!
    platform: String!
    rating: Int!
    reviewText: String
    sentimentScore: Float
    sentimentLabel: String
    reviewDate: DateTime
    reviewerId: String
  }

  input SessionStateInput {
    sessionId: ID!
    version: Int!
    stateData: JSON!
    snapshotUrl: String
    expiresAt: DateTime
  }

  # Filter and pagination types
  input RestaurantFilter {
    district: String
    cuisineTypes: [String!]
    deliveryPlatforms: [String!]
    priceRange: PriceRangeInput
  }

  input PriceRangeInput {
    min: Float
    max: Float
  }

  input DateRangeInput {
    start: DateTime!
    end: DateTime!
  }

  input PaginationInput {
    page: Int = 1
    limit: Int = 20
  }

  type PaginationInfo {
    page: Int!
    limit: Int!
    total: Int!
    totalPages: Int!
    hasNextPage: Boolean!
    hasPreviousPage: Boolean!
  }

  type RestaurantConnection {
    nodes: [Restaurant!]!
    pagination: PaginationInfo!
  }

  # Analytics and statistics types
  type RestaurantStats {
    revenue: RevenueStats!
    channels: [ChannelStats!]!
    hourlyDistribution: [HourlyStats!]!
  }

  type RevenueStats {
    totalRevenue: Float!
    totalTransactions: Int!
    averageOrderValue: Float!
    totalQuantity: Int!
  }

  type ChannelStats {
    channel: TransactionChannel!
    revenue: Float!
    transactions: Int!
    averageOrderValue: Float!
  }

  type HourlyStats {
    hour: Int!
    revenue: Float!
    transactions: Int!
  }

  type SearchResult {
    restaurants: RestaurantConnection
    menuItems: [MenuItem!]
  }

  # Queries
  type Query {
    # Health check
    health: String!
    
    # User queries
    me: User
    
    # Restaurant queries
    restaurants(
      filter: RestaurantFilter
      pagination: PaginationInput
    ): RestaurantConnection!
    
    restaurant(id: ID!): Restaurant
    
    # Menu item queries
    menuItems(
      restaurantId: ID
      category: String
      pagination: PaginationInput
    ): [MenuItem!]!
    
    menuItem(id: ID!): MenuItem
    
    # Transaction queries
    transactions(
      restaurantId: ID
      dateRange: DateRangeInput
      channel: TransactionChannel
      pagination: PaginationInput
    ): [Transaction!]!
    
    # Review queries
    reviews(
      restaurantId: ID
      platform: String
      pagination: PaginationInput
    ): [Review!]!
    
    # Analytics queries
    analytics(
      type: AnalyticsType!
      restaurantId: ID
      dateRange: DateRangeInput
      parameters: JSON
    ): AnalyticsResult
    
    # Restaurant statistics
    restaurantStats(
      restaurantId: ID!
      dateRange: DateRangeInput
    ): RestaurantStats!
    
    # Search queries
    searchRestaurants(
      query: String!
      pagination: PaginationInput
    ): RestaurantConnection!
    
    searchMenuItems(
      query: String!
      restaurantId: ID
      pagination: PaginationInput
    ): [MenuItem!]!
    
    # Geographic queries
    nearbyRestaurants(
      coordinates: CoordinatesInput!
      radiusKm: Float
    ): [Restaurant!]!
    
    # Session state queries
    sessionState(sessionId: ID!): SessionState
  }

  # Mutations
  type Mutation {
    # Restaurant mutations
    createRestaurant(input: RestaurantInput!): Restaurant!
    updateRestaurant(id: ID!, input: RestaurantInput!): Restaurant!
    deleteRestaurant(id: ID!): Boolean!
    
    # Menu item mutations
    createMenuItem(input: MenuItemInput!): MenuItem!
    updateMenuItem(id: ID!, input: MenuItemInput!): MenuItem!
    deleteMenuItem(id: ID!): Boolean!
    
    # Transaction mutations
    createTransaction(input: TransactionInput!): Transaction!
    bulkCreateTransactions(inputs: [TransactionInput!]!): [Transaction!]!
    
    # Review mutations
    createReview(input: ReviewInput!): Review!
    bulkCreateReviews(inputs: [ReviewInput!]!): [Review!]!
    
    # Session state mutations
    saveSessionState(input: SessionStateInput!): SessionState!
    
    # Analytics mutations
    generateAnalytics(
      type: AnalyticsType!
      restaurantId: ID
      dateRange: DateRangeInput
      parameters: JSON
    ): AnalyticsResult!
  }

  # Subscriptions for real-time updates
  type Subscription {
    # Real-time session state updates
    sessionStateUpdated(sessionId: ID!): SessionState!
    
    # Real-time analytics updates
    analyticsGenerated(restaurantId: ID): AnalyticsResult!
    
    # Real-time transaction updates
    transactionCreated(restaurantId: ID): Transaction!
    transactionsBulkCreated(restaurantId: ID): [Transaction!]!
    
    # Real-time review updates
    reviewCreated(restaurantId: ID): Review!
    
    # Real-time restaurant updates
    restaurantCreated: Restaurant!
    restaurantUpdated(restaurantId: ID): Restaurant!
    restaurantDeleted(restaurantId: ID): ID!
    
    # Real-time menu item updates
    menuItemCreated(restaurantId: ID): MenuItem!
    menuItemUpdated(restaurantId: ID): MenuItem!
    menuItemDeleted(restaurantId: ID): ID!
  }
`;