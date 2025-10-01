# BiteBase Intelligence Data Models

This directory contains the complete data model implementation for BiteBase Intelligence, including TypeScript interfaces, validation logic, repository patterns, and database seeding utilities.

## Architecture Overview

```
server/models/
├── types.ts              # TypeScript interfaces and enums
├── validation.ts         # Input validation and business rules
├── repositories/         # Data access layer
│   ├── BaseRepository.ts # Abstract base repository
│   ├── RestaurantRepository.ts
│   ├── MenuItemRepository.ts
│   └── TransactionRepository.ts
└── index.ts             # Exports and singleton instances
```

## Core Entities

### Restaurant
Bangkok F&B establishments with comprehensive metadata:
- **Geographic Data**: Coordinates with Bangkok district mapping
- **Cuisine Classification**: Multi-cuisine support with validation
- **Delivery Integration**: Platform-specific delivery support
- **Operating Hours**: Flexible scheduling with JSON storage

### MenuItem
Canonical menu item management across platforms:
- **Name Normalization**: Canonical naming with raw name tracking
- **Pricing Structure**: Base price and cost tracking for profitability
- **Ingredient Tracking**: Comprehensive ingredient and allergen management
- **Category Organization**: Hierarchical categorization system

### Transaction (Time-Series)
Sales and order data optimized for analytics:
- **Multi-Channel Support**: Delivery, dine-in, and takeout tracking
- **Platform Attribution**: Delivery platform performance tracking
- **Customer Segmentation**: Behavioral and demographic segmentation
- **Time-Series Optimization**: TimescaleDB hypertable support

## Data Validation

### Bangkok-Specific Validation
- **District Validation**: 44 Bangkok districts with English/Thai names
- **Coordinate Bounds**: Geographic validation for Bangkok area
- **Platform Support**: Validated delivery platform integration
- **Cuisine Types**: Standardized cuisine classification

### Business Rules
- **Price Validation**: THB currency with reasonable bounds (0-100,000)
- **Rating System**: 1-5 star rating with integer validation
- **Quantity Limits**: Reasonable order quantities (1-1000)
- **Date Validation**: Future date prevention and range validation

### Input Sanitization
- **SQL Injection Prevention**: Parameterized queries throughout
- **XSS Protection**: Input sanitization for text fields
- **Type Safety**: Strict TypeScript validation
- **Batch Validation**: Bulk operation validation with limits

## Repository Pattern

### BaseRepository
Abstract base class providing common functionality:
- **CRUD Operations**: Standard create, read, update, delete
- **Pagination**: Consistent pagination across all entities
- **Transaction Support**: Database transaction management
- **Query Building**: Dynamic WHERE clause construction
- **Error Handling**: Consistent error logging and propagation

### Specialized Repositories

#### RestaurantRepository
- **Geographic Queries**: Nearby restaurant search with PostGIS
- **Filter Support**: District, cuisine, and platform filtering
- **Statistics**: District and cuisine distribution analytics
- **Search**: Full-text search across name, address, and cuisine

#### MenuItemRepository
- **Restaurant Association**: Menu items by restaurant with pagination
- **Category Management**: Category-based filtering and statistics
- **Ingredient Search**: Ingredient and allergen-based queries
- **Price Analytics**: Price range and category performance analysis

#### TransactionRepository
- **Time-Series Queries**: Optimized for TimescaleDB hypertables
- **Analytics Support**: Revenue, channel, and platform statistics
- **Temporal Analysis**: Hourly, daily, and trend analysis
- **Performance Tracking**: Top menu items and revenue analytics

## Database Seeding

### Sample Data Generation
Realistic Bangkok F&B data for development and testing:

#### Restaurant Data
- **8 Real Establishments**: Som Tam Nua, Gaggan, Jay Fai, etc.
- **Geographic Distribution**: Across major Bangkok districts
- **Cuisine Diversity**: Thai, Japanese, Indian, Coffee, Dessert
- **Platform Integration**: Realistic delivery platform assignments

#### Menu Items
- **Template-Based Generation**: Cuisine-specific menu templates
- **Price Variation**: Realistic pricing with ±20% variation
- **Ingredient Mapping**: Automatic allergen detection
- **Category Organization**: Structured menu categorization

#### Transaction History
- **30-Day History**: Realistic transaction patterns
- **Peak Hour Simulation**: Lunch (12-14) and dinner (18-21) peaks
- **Channel Distribution**: Realistic delivery/dine-in/takeout ratios
- **Platform Performance**: Weighted platform distribution (GrabFood 40%, etc.)

### Seeding Commands

```bash
# Automatic seeding (development only)
npm run server:dev  # Seeds automatically on first run

# Manual seeding
npm run db:seed     # Seed sample data

# Clear seeded data
npm run db:clear    # Remove all seeded data
```

## Usage Examples

### Basic CRUD Operations

```typescript
import { restaurantRepository } from '@/models/repositories';

// Create restaurant
const restaurant = await restaurantRepository.create({
  name: "New Bangkok Restaurant",
  cuisineTypes: ["Thai", "Street Food"],
  district: "Sukhumvit",
  coordinates: { latitude: 13.7307, longitude: 100.5568 },
  deliveryPlatforms: ["GrabFood", "Foodpanda"]
});

// Find with pagination
const restaurants = await restaurantRepository.findAll({
  page: 1,
  limit: 20
});

// Filter by district
const sukhumvitRestaurants = await restaurantRepository.findByDistrict("Sukhumvit");
```

### Advanced Queries

```typescript
import { transactionRepository } from '@/models/repositories';

// Revenue analytics
const stats = await transactionRepository.getRevenueStats(
  restaurantId,
  { start: new Date('2024-01-01'), end: new Date('2024-01-31') }
);

// Channel performance
const channelStats = await transactionRepository.getChannelStats(restaurantId);

// Top menu items
const topItems = await transactionRepository.getTopMenuItems(restaurantId, dateRange, 10);
```

### Geographic Queries

```typescript
// Find nearby restaurants
const nearby = await restaurantRepository.findNearby(
  { latitude: 13.7442, longitude: 100.5332 }, // Siam area
  5 // 5km radius
);

// District statistics
const districtStats = await restaurantRepository.getDistrictStats();
```

## Performance Optimization

### Database Indexes
- **Spatial Indexes**: Geographic queries with PostGIS
- **Composite Indexes**: Multi-column analytics queries
- **GIN Indexes**: JSONB and array field searches
- **Time-Series Indexes**: Optimized for TimescaleDB queries

### Query Optimization
- **Connection Pooling**: Efficient database connection management
- **Batch Operations**: Bulk insert/update operations
- **Pagination**: Consistent pagination with limits
- **Prepared Statements**: Parameterized queries for security and performance

### Caching Strategy
- **Repository-Level Caching**: Frequently accessed data caching
- **Redis Integration**: Session and temporary data caching
- **Query Result Caching**: Analytics result caching
- **Invalidation Strategy**: Smart cache invalidation on updates

## Validation Examples

### Restaurant Validation

```typescript
// Valid restaurant
const validRestaurant = {
  name: "Som Tam Nua",
  cuisineTypes: ["Thai", "Street Food"],
  district: "Siam", // Must be valid Bangkok district
  coordinates: { latitude: 13.7442, longitude: 100.5332 }, // Must be in Bangkok
  phone: "+66-2-251-4880", // Valid Thai phone format
  deliveryPlatforms: ["GrabFood", "Foodpanda"] // Must be supported platforms
};

// Validation will pass
await restaurantRepository.create(validRestaurant);
```

### Transaction Validation

```typescript
// Valid transaction
const validTransaction = {
  restaurantId: "uuid-here",
  menuItemId: "uuid-here",
  orderTimestamp: new Date(),
  quantity: 2, // Must be positive integer
  unitPrice: 150.00, // Must be reasonable price
  totalAmount: 300.00, // Must match quantity × unitPrice
  channel: TransactionChannel.DELIVERY,
  platform: "GrabFood" // Must be valid platform for delivery
};

// Validation will pass
await transactionRepository.create(validTransaction);
```

## Error Handling

### Validation Errors
```typescript
try {
  await restaurantRepository.create(invalidData);
} catch (error) {
  if (error instanceof ValidationError) {
    console.log(`Validation failed for field: ${error.field}`);
    console.log(`Error message: ${error.message}`);
  }
}
```

### Database Errors
```typescript
try {
  await transactionRepository.bulkCreate(transactions);
} catch (error) {
  console.error('Bulk insert failed:', error);
  // Handle rollback and retry logic
}
```

## Testing

### Unit Tests
- **Validation Logic**: Comprehensive validation rule testing
- **Repository Methods**: CRUD operation testing
- **Business Logic**: Bangkok-specific rule validation
- **Error Scenarios**: Error handling and edge case testing

### Integration Tests
- **Database Operations**: End-to-end database testing
- **Transaction Integrity**: Multi-table operation testing
- **Performance Tests**: Query performance validation
- **Seeding Tests**: Data generation and cleanup testing

## Bangkok F&B Specific Features

### District Management
- **44 Bangkok Districts**: Complete district coverage
- **Zone Classification**: Central, North, South, East, West zones
- **Geographic Validation**: Coordinate bounds checking
- **Localization**: English and Thai district names

### Cuisine Classification
- **22 Cuisine Types**: Comprehensive cuisine coverage
- **Multi-Cuisine Support**: Restaurants can have multiple cuisines
- **Validation**: Standardized cuisine type validation
- **Analytics**: Cuisine distribution and performance tracking

### Delivery Platform Integration
- **6 Major Platforms**: GrabFood, Foodpanda, LINE MAN, etc.
- **Platform-Specific Logic**: Different validation rules per platform
- **Performance Tracking**: Platform-specific analytics
- **Commission Tracking**: Platform fee and commission support

## Future Enhancements

- [ ] **Review System**: Customer review and sentiment analysis
- [ ] **User Management**: Customer and staff user management
- [ ] **Inventory Tracking**: Real-time inventory management
- [ ] **Loyalty Programs**: Customer loyalty and rewards tracking
- [ ] **Multi-Language**: Thai language support for names and descriptions
- [ ] **Advanced Analytics**: Machine learning integration for predictions