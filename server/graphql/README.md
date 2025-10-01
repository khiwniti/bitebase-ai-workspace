# BiteBase Intelligence GraphQL API

This directory contains the complete GraphQL API implementation for BiteBase Intelligence, providing a comprehensive interface for Bangkok F&B data management and analytics.

## Architecture Overview

```
server/graphql/
├── schema.ts           # GraphQL type definitions
├── resolvers.ts        # Query, mutation, and subscription resolvers
├── tests/              # GraphQL API tests
│   └── graphql.test.ts # Comprehensive test suite
└── README.md          # This documentation
```

## GraphQL Endpoint

- **Development**: `http://localhost:4001/graphql`
- **GraphQL Playground**: Available in development mode
- **Subscriptions**: WebSocket support for real-time updates

## Core Features

### 🏪 Restaurant Management
Complete CRUD operations for Bangkok F&B establishments:
- Create, read, update, delete restaurants
- Geographic queries with radius search
- District and cuisine-based filtering
- Full-text search across multiple fields

### 🍽️ Menu Item Management
Comprehensive menu item operations:
- Restaurant-specific menu management
- Category and ingredient-based queries
- Price range and performance analytics
- Bulk operations for data import

### 💳 Transaction Analytics
Time-series transaction data with analytics:
- Revenue and performance statistics
- Channel and platform analysis
- Hourly and daily trend analysis
- Top-performing menu item tracking

### 📊 Real-time Analytics
Bangkok F&B specific analytics:
- 4Ps framework analysis (Product, Place, Price, Promotion)
- Geographic performance analysis
- Customer segmentation insights
- Revenue trend analysis

### 🔄 Real-time Subscriptions
Live updates for collaborative features:
- Restaurant and menu item changes
- Transaction creation events
- Analytics generation updates
- Session state synchronization

## Query Examples

### Basic Restaurant Queries

```graphql
# Get all restaurants with pagination
query GetRestaurants {
  restaurants(pagination: { page: 1, limit: 10 }) {
    nodes {
      id
      name
      cuisineTypes
      district
      deliveryPlatforms
      coordinates {
        latitude
        longitude
      }
    }
    pagination {
      page
      limit
      total
      hasNextPage
    }
  }
}

# Get a specific restaurant with menu items
query GetRestaurant($id: ID!) {
  restaurant(id: $id) {
    id
    name
    cuisineTypes
    district
    menuItems {
      id
      canonicalName
      category
      basePrice
      ingredients
    }
    transactions(pagination: { limit: 5 }) {
      id
      orderTimestamp
      totalAmount
      channel
    }
  }
}

# Search restaurants by name or cuisine
query SearchRestaurants($query: String!) {
  searchRestaurants(query: $query, pagination: { limit: 5 }) {
    nodes {
      id
      name
      cuisineTypes
      district
    }
    pagination {
      total
    }
  }
}
```

### Geographic Queries

```graphql
# Find nearby restaurants
query NearbyRestaurants($coordinates: CoordinatesInput!, $radiusKm: Float) {
  nearbyRestaurants(coordinates: $coordinates, radiusKm: $radiusKm) {
    id
    name
    district
    coordinates {
      latitude
      longitude
    }
  }
}
```

### Analytics Queries

```graphql
# Revenue analytics
query RevenueAnalytics($restaurantId: ID, $dateRange: DateRangeInput) {
  analytics(
    type: REVENUE_TREND
    restaurantId: $restaurantId
    dateRange: $dateRange
  ) {
    id
    type
    data
    metadata
  }
}

# Restaurant performance statistics
query RestaurantStats($restaurantId: ID!, $dateRange: DateRangeInput) {
  restaurantStats(restaurantId: $restaurantId, dateRange: $dateRange) {
    revenue {
      totalRevenue
      totalTransactions
      averageOrderValue
    }
    channels {
      channel
      revenue
      transactions
    }
    hourlyDistribution {
      hour
      revenue
      transactions
    }
  }
}

# Menu performance analytics
query MenuPerformance($restaurantId: ID, $dateRange: DateRangeInput) {
  analytics(
    type: MENU_PERFORMANCE
    restaurantId: $restaurantId
    dateRange: $dateRange
  ) {
    data
  }
}
```

## Mutation Examples

### Restaurant Management

```graphql
# Create a new restaurant
mutation CreateRestaurant($input: RestaurantInput!) {
  createRestaurant(input: $input) {
    id
    name
    cuisineTypes
    district
    coordinates {
      latitude
      longitude
    }
    deliveryPlatforms
    createdAt
  }
}

# Update restaurant information
mutation UpdateRestaurant($id: ID!, $input: RestaurantInput!) {
  updateRestaurant(id: $id, input: $input) {
    id
    name
    updatedAt
  }
}
```

### Menu Item Management

```graphql
# Create a menu item
mutation CreateMenuItem($input: MenuItemInput!) {
  createMenuItem(input: $input) {
    id
    canonicalName
    category
    basePrice
    cost
    ingredients
    allergens
  }
}

# Update menu item
mutation UpdateMenuItem($id: ID!, $input: MenuItemInput!) {
  updateMenuItem(id: $id, input: $input) {
    id
    canonicalName
    basePrice
    updatedAt
  }
}
```

### Transaction Recording

```graphql
# Record a single transaction
mutation CreateTransaction($input: TransactionInput!) {
  createTransaction(input: $input) {
    id
    orderTimestamp
    quantity
    unitPrice
    totalAmount
    channel
    platform
  }
}

# Bulk create transactions
mutation BulkCreateTransactions($inputs: [TransactionInput!]!) {
  bulkCreateTransactions(inputs: $inputs) {
    id
    restaurantId
    totalAmount
    orderTimestamp
  }
}
```

## Subscription Examples

### Real-time Updates

```graphql
# Subscribe to restaurant changes
subscription RestaurantUpdates {
  restaurantCreated {
    id
    name
    district
  }
  restaurantUpdated {
    id
    name
    updatedAt
  }
}

# Subscribe to transaction events for a restaurant
subscription TransactionUpdates($restaurantId: ID!) {
  transactionCreated(restaurantId: $restaurantId) {
    id
    totalAmount
    orderTimestamp
    channel
  }
}

# Subscribe to analytics generation
subscription AnalyticsUpdates($restaurantId: ID) {
  analyticsGenerated(restaurantId: $restaurantId) {
    id
    type
    data
    createdAt
  }
}
```

## Input Types

### Restaurant Input

```graphql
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
```

### Menu Item Input

```graphql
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
```

### Transaction Input

```graphql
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
```

## Filter and Pagination

### Restaurant Filtering

```graphql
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
```

### Pagination

```graphql
input PaginationInput {
  page: Int = 1
  limit: Int = 20  # Max 100
}

type PaginationInfo {
  page: Int!
  limit: Int!
  total: Int!
  totalPages: Int!
  hasNextPage: Boolean!
  hasPreviousPage: Boolean!
}
```

## Error Handling

### Validation Errors
```graphql
# Invalid input will return validation errors
mutation CreateRestaurant {
  createRestaurant(input: {
    name: ""  # Invalid empty name
    cuisineTypes: []  # Invalid empty array
    deliveryPlatforms: []  # Invalid empty array
  }) {
    id
  }
}

# Response:
{
  "errors": [
    {
      "message": "Validation error: Restaurant name must be between 2 and 255 characters",
      "path": ["createRestaurant"]
    }
  ]
}
```

### Not Found Errors
```graphql
# Non-existent resource returns null
query GetRestaurant {
  restaurant(id: "non-existent-id") {
    id
    name
  }
}

# Response:
{
  "data": {
    "restaurant": null
  }
}
```

## Testing

### Automated Tests

```bash
# Run GraphQL test suite
npm run test:graphql

# Run specific GraphQL tests
npm run test server/graphql/tests

# Test GraphQL endpoint manually
npm run graphql:test
```

### Manual Testing

```bash
# Start the server
npm run server:dev

# Test GraphQL endpoint
npm run graphql:test

# Access GraphQL Playground
# Open http://localhost:4001/graphql in browser
```

### Test Coverage

The test suite covers:
- ✅ Health check queries
- ✅ Restaurant CRUD operations
- ✅ Menu item management
- ✅ Transaction recording
- ✅ Analytics generation
- ✅ Search functionality
- ✅ Error handling
- ✅ Validation testing

## Performance Considerations

### Query Optimization
- **Pagination**: All list queries support pagination with max 100 items
- **Field Selection**: Only requested fields are fetched from database
- **Relationship Loading**: Lazy loading for related entities
- **Caching**: Repository-level caching for frequently accessed data

### Database Optimization
- **Indexes**: Optimized indexes for common query patterns
- **Connection Pooling**: Efficient database connection management
- **Batch Operations**: Bulk operations for better performance
- **Time-Series**: TimescaleDB optimization for transaction data

### Real-time Performance
- **Subscription Filtering**: Server-side filtering for subscriptions
- **PubSub Optimization**: Efficient event distribution
- **Connection Management**: WebSocket connection pooling
- **Memory Management**: Efficient memory usage for real-time features

## Bangkok F&B Specific Features

### District Validation
- **44 Bangkok Districts**: Complete district coverage
- **Geographic Bounds**: Coordinate validation for Bangkok area
- **Zone Classification**: Central, North, South, East, West zones

### Cuisine Classification
- **22 Cuisine Types**: Thai, Japanese, Chinese, Korean, etc.
- **Multi-Cuisine Support**: Restaurants can have multiple cuisines
- **Validation**: Standardized cuisine type validation

### Delivery Platform Integration
- **6 Major Platforms**: GrabFood, Foodpanda, LINE MAN, etc.
- **Platform Analytics**: Performance tracking per platform
- **Commission Tracking**: Platform-specific analytics

### Thai Business Logic
- **Currency**: Thai Baht (THB) with proper formatting
- **Phone Formats**: Thai phone number validation
- **Operating Hours**: Thai business hour patterns
- **Localization**: Support for Thai language content

## Security Features

### Input Validation
- **Type Safety**: GraphQL type system validation
- **Business Rules**: Bangkok-specific validation rules
- **SQL Injection Prevention**: Parameterized queries
- **Rate Limiting**: Query complexity and rate limiting

### Authentication Integration
- **JWT Support**: Token-based authentication
- **Role-based Access**: User role validation
- **Context Injection**: User context in resolvers
- **Permission Checking**: Field-level permission validation

## Future Enhancements

- [ ] **Review System**: Customer review and sentiment analysis
- [ ] **User Management**: Customer and staff user management
- [ ] **Inventory Tracking**: Real-time inventory management
- [ ] **Loyalty Programs**: Customer loyalty and rewards tracking
- [ ] **Multi-Language**: Thai language support for GraphQL schema
- [ ] **Advanced Analytics**: Machine learning integration for predictions
- [ ] **File Upload**: Image and document upload support
- [ ] **Batch Operations**: More efficient bulk operations
- [ ] **Caching Layer**: Redis-based query result caching
- [ ] **Rate Limiting**: Advanced rate limiting and query complexity analysis