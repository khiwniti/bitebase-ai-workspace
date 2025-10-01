import { ApolloServer } from '@apollo/server';
import { typeDefs } from '../schema';
import { resolvers } from '../resolvers';
import { database } from '../../database';

// Test GraphQL operations
describe('GraphQL API Tests', () => {
  let server: ApolloServer;

  beforeAll(async () => {
    // Initialize database for testing
    await database.initialize();
    
    // Create Apollo Server instance
    server = new ApolloServer({
      typeDefs,
      resolvers,
    });
  });

  afterAll(async () => {
    await database.shutdown();
  });

  describe('Health Check', () => {
    it('should return health status', async () => {
      const query = `
        query {
          health
        }
      `;

      const response = await server.executeOperation({
        query,
      });

      expect(response.body.kind).toBe('single');
      if (response.body.kind === 'single') {
        expect(response.body.singleResult.errors).toBeUndefined();
        expect(response.body.singleResult.data?.health).toBe('BiteBase Intelligence GraphQL API is running!');
      }
    });
  });

  describe('Restaurant Operations', () => {
    let createdRestaurantId: string;

    it('should create a restaurant', async () => {
      const mutation = `
        mutation CreateRestaurant($input: RestaurantInput!) {
          createRestaurant(input: $input) {
            id
            name
            cuisineTypes
            district
            deliveryPlatforms
            createdAt
          }
        }
      `;

      const variables = {
        input: {
          name: "Test Bangkok Restaurant",
          cuisineTypes: ["Thai", "Street Food"],
          district: "Sukhumvit",
          coordinates: {
            latitude: 13.7307,
            longitude: 100.5568
          },
          deliveryPlatforms: ["GrabFood", "Foodpanda"]
        }
      };

      const response = await server.executeOperation({
        query: mutation,
        variables,
      });

      expect(response.body.kind).toBe('single');
      if (response.body.kind === 'single') {
        expect(response.body.singleResult.errors).toBeUndefined();
        const restaurant = response.body.singleResult.data?.createRestaurant;
        expect(restaurant).toBeDefined();
        expect(restaurant.name).toBe("Test Bangkok Restaurant");
        expect(restaurant.cuisineTypes).toEqual(["Thai", "Street Food"]);
        expect(restaurant.district).toBe("Sukhumvit");
        
        createdRestaurantId = restaurant.id;
      }
    });

    it('should fetch restaurants with pagination', async () => {
      const query = `
        query GetRestaurants($pagination: PaginationInput) {
          restaurants(pagination: $pagination) {
            nodes {
              id
              name
              cuisineTypes
              district
            }
            pagination {
              page
              limit
              total
              hasNextPage
            }
          }
        }
      `;

      const variables = {
        pagination: {
          page: 1,
          limit: 10
        }
      };

      const response = await server.executeOperation({
        query,
        variables,
      });

      expect(response.body.kind).toBe('single');
      if (response.body.kind === 'single') {
        expect(response.body.singleResult.errors).toBeUndefined();
        const restaurants = response.body.singleResult.data?.restaurants;
        expect(restaurants).toBeDefined();
        expect(restaurants.nodes).toBeInstanceOf(Array);
        expect(restaurants.pagination).toBeDefined();
        expect(restaurants.pagination.page).toBe(1);
        expect(restaurants.pagination.limit).toBe(10);
      }
    });

    it('should fetch a single restaurant by ID', async () => {
      if (!createdRestaurantId) {
        throw new Error('No restaurant ID available for test');
      }

      const query = `
        query GetRestaurant($id: ID!) {
          restaurant(id: $id) {
            id
            name
            cuisineTypes
            district
            menuItems {
              id
              canonicalName
            }
          }
        }
      `;

      const variables = {
        id: createdRestaurantId
      };

      const response = await server.executeOperation({
        query,
        variables,
      });

      expect(response.body.kind).toBe('single');
      if (response.body.kind === 'single') {
        expect(response.body.singleResult.errors).toBeUndefined();
        const restaurant = response.body.singleResult.data?.restaurant;
        expect(restaurant).toBeDefined();
        expect(restaurant.id).toBe(createdRestaurantId);
        expect(restaurant.name).toBe("Test Bangkok Restaurant");
      }
    });

    it('should search restaurants', async () => {
      const query = `
        query SearchRestaurants($query: String!, $pagination: PaginationInput) {
          searchRestaurants(query: $query, pagination: $pagination) {
            nodes {
              id
              name
              cuisineTypes
            }
            pagination {
              total
            }
          }
        }
      `;

      const variables = {
        query: "Bangkok",
        pagination: {
          page: 1,
          limit: 5
        }
      };

      const response = await server.executeOperation({
        query,
        variables,
      });

      expect(response.body.kind).toBe('single');
      if (response.body.kind === 'single') {
        expect(response.body.singleResult.errors).toBeUndefined();
        const searchResults = response.body.singleResult.data?.searchRestaurants;
        expect(searchResults).toBeDefined();
        expect(searchResults.nodes).toBeInstanceOf(Array);
      }
    });
  });

  describe('Menu Item Operations', () => {
    let restaurantId: string;
    let menuItemId: string;

    beforeAll(async () => {
      // Create a test restaurant first
      const mutation = `
        mutation CreateRestaurant($input: RestaurantInput!) {
          createRestaurant(input: $input) {
            id
          }
        }
      `;

      const variables = {
        input: {
          name: "Menu Test Restaurant",
          cuisineTypes: ["Thai"],
          district: "Siam",
          deliveryPlatforms: ["GrabFood"]
        }
      };

      const response = await server.executeOperation({
        query: mutation,
        variables,
      });

      if (response.body.kind === 'single') {
        restaurantId = response.body.singleResult.data?.createRestaurant.id;
      }
    });

    it('should create a menu item', async () => {
      const mutation = `
        mutation CreateMenuItem($input: MenuItemInput!) {
          createMenuItem(input: $input) {
            id
            canonicalName
            category
            basePrice
            ingredients
          }
        }
      `;

      const variables = {
        input: {
          restaurantId,
          canonicalName: "Pad Thai",
          category: "Noodles",
          basePrice: 120,
          cost: 45,
          ingredients: ["rice noodles", "shrimp", "tofu", "bean sprouts"]
        }
      };

      const response = await server.executeOperation({
        query: mutation,
        variables,
      });

      expect(response.body.kind).toBe('single');
      if (response.body.kind === 'single') {
        expect(response.body.singleResult.errors).toBeUndefined();
        const menuItem = response.body.singleResult.data?.createMenuItem;
        expect(menuItem).toBeDefined();
        expect(menuItem.canonicalName).toBe("Pad Thai");
        expect(menuItem.category).toBe("Noodles");
        expect(menuItem.basePrice).toBe(120);
        
        menuItemId = menuItem.id;
      }
    });

    it('should fetch menu items by restaurant', async () => {
      const query = `
        query GetMenuItems($restaurantId: ID, $pagination: PaginationInput) {
          menuItems(restaurantId: $restaurantId, pagination: $pagination) {
            id
            canonicalName
            category
            basePrice
          }
        }
      `;

      const variables = {
        restaurantId,
        pagination: {
          page: 1,
          limit: 10
        }
      };

      const response = await server.executeOperation({
        query,
        variables,
      });

      expect(response.body.kind).toBe('single');
      if (response.body.kind === 'single') {
        expect(response.body.singleResult.errors).toBeUndefined();
        const menuItems = response.body.singleResult.data?.menuItems;
        expect(menuItems).toBeInstanceOf(Array);
        expect(menuItems.length).toBeGreaterThan(0);
      }
    });
  });

  describe('Analytics Operations', () => {
    it('should generate revenue analytics', async () => {
      const query = `
        query GetAnalytics($type: AnalyticsType!, $restaurantId: ID, $dateRange: DateRangeInput) {
          analytics(type: $type, restaurantId: $restaurantId, dateRange: $dateRange) {
            id
            type
            data
            metadata
            createdAt
          }
        }
      `;

      const variables = {
        type: "REVENUE_TREND",
        dateRange: {
          start: "2024-01-01T00:00:00Z",
          end: "2024-01-31T23:59:59Z"
        }
      };

      const response = await server.executeOperation({
        query,
        variables,
      });

      expect(response.body.kind).toBe('single');
      if (response.body.kind === 'single') {
        expect(response.body.singleResult.errors).toBeUndefined();
        const analytics = response.body.singleResult.data?.analytics;
        expect(analytics).toBeDefined();
        expect(analytics.type).toBe("REVENUE_TREND");
        expect(analytics.data).toBeDefined();
      }
    });
  });

  describe('Error Handling', () => {
    it('should handle validation errors', async () => {
      const mutation = `
        mutation CreateRestaurant($input: RestaurantInput!) {
          createRestaurant(input: $input) {
            id
            name
          }
        }
      `;

      const variables = {
        input: {
          name: "", // Invalid empty name
          cuisineTypes: [],
          deliveryPlatforms: []
        }
      };

      const response = await server.executeOperation({
        query: mutation,
        variables,
      });

      expect(response.body.kind).toBe('single');
      if (response.body.kind === 'single') {
        expect(response.body.singleResult.errors).toBeDefined();
        expect(response.body.singleResult.errors?.[0].message).toContain('Validation error');
      }
    });

    it('should handle non-existent resource queries', async () => {
      const query = `
        query GetRestaurant($id: ID!) {
          restaurant(id: $id) {
            id
            name
          }
        }
      `;

      const variables = {
        id: "non-existent-id"
      };

      const response = await server.executeOperation({
        query,
        variables,
      });

      expect(response.body.kind).toBe('single');
      if (response.body.kind === 'single') {
        expect(response.body.singleResult.errors).toBeUndefined();
        expect(response.body.singleResult.data?.restaurant).toBeNull();
      }
    });
  });
});