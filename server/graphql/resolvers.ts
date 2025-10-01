import { GraphQLScalarType, Kind } from 'graphql';
import { PubSub } from 'graphql-subscriptions';
import { 
  restaurantRepository, 
  menuItemRepository, 
  transactionRepository,
  userRepository
} from '../models/repositories';
import { 
  ValidationError,
  CreateRestaurantInput,
  UpdateRestaurantInput,
  CreateMenuItemInput,
  UpdateMenuItemInput,
  CreateTransactionInput,
  CreateReviewInput,
  RestaurantFilter,
  TransactionFilter,
  PaginationOptions
} from '../models';

// Create PubSub instance for subscriptions
const pubsub = new PubSub();

// Custom scalar for DateTime
const DateTimeScalar = new GraphQLScalarType({
  name: 'DateTime',
  description: 'Date custom scalar type',
  serialize(value: any) {
    if (value instanceof Date) {
      return value.toISOString();
    }
    return new Date(value).toISOString();
  },
  parseValue(value: any) {
    return new Date(value);
  },
  parseLiteral(ast) {
    if (ast.kind === Kind.STRING) {
      return new Date(ast.value);
    }
    return null;
  },
});

// Custom scalar for JSON
const JSONScalar = new GraphQLScalarType({
  name: 'JSON',
  description: 'JSON custom scalar type',
  serialize(value: any) {
    return value;
  },
  parseValue(value: any) {
    return value;
  },
  parseLiteral(ast) {
    if (ast.kind === Kind.STRING) {
      try {
        return JSON.parse(ast.value);
      } catch {
        return null;
      }
    }
    return null;
  },
});

export const resolvers = {
  // Custom scalars
  DateTime: DateTimeScalar,
  JSON: JSONScalar,

  // Query resolvers
  Query: {
    health: () => 'BiteBase Intelligence GraphQL API is running!',
    
    me: async (parent: any, args: any, context: any) => {
      try {
        if (!context.user) return null;
        
        const user = await userRepository.findByIdSafe(context.user.id);
        return user;
      } catch (error) {
        console.error('Error fetching current user:', error);
        return null;
      }
    },
    
    restaurants: async (parent: any, args: any, context: any) => {
      try {
        const filter: RestaurantFilter = {};
        const pagination: PaginationOptions = {
          page: args.pagination?.page || 1,
          limit: Math.min(args.pagination?.limit || 20, 100)
        };

        // Apply filters
        if (args.filter) {
          if (args.filter.district) filter.district = args.filter.district;
          if (args.filter.cuisineTypes) filter.cuisineTypes = args.filter.cuisineTypes;
          if (args.filter.deliveryPlatforms) filter.deliveryPlatforms = args.filter.deliveryPlatforms;
          if (args.filter.priceRange) filter.priceRange = args.filter.priceRange;
        }

        const result = await restaurantRepository.findByFilter(filter, pagination);
        
        return {
          nodes: result.data,
          pagination: result.pagination
        };
      } catch (error) {
        console.error('Error fetching restaurants:', error);
        throw error;
      }
    },
    
    restaurant: async (parent: any, args: any, context: any) => {
      try {
        return await restaurantRepository.findById(args.id);
      } catch (error) {
        console.error('Error fetching restaurant:', error);
        throw error;
      }
    },
    
    menuItems: async (parent: any, args: any, context: any) => {
      try {
        const pagination: PaginationOptions = {
          page: args.pagination?.page || 1,
          limit: Math.min(args.pagination?.limit || 20, 100)
        };

        if (args.restaurantId) {
          const result = await menuItemRepository.findByRestaurant(args.restaurantId, pagination);
          return result.data;
        } else if (args.category) {
          const result = await menuItemRepository.findByCategory(args.category, pagination);
          return result.data;
        } else {
          const result = await menuItemRepository.findAll(pagination);
          return result.data;
        }
      } catch (error) {
        console.error('Error fetching menu items:', error);
        throw error;
      }
    },
    
    menuItem: async (parent: any, args: any, context: any) => {
      try {
        return await menuItemRepository.findById(args.id);
      } catch (error) {
        console.error('Error fetching menu item:', error);
        throw error;
      }
    },
    
    transactions: async (parent: any, args: any, context: any) => {
      try {
        const filter: TransactionFilter = {};
        const pagination: PaginationOptions = {
          page: args.pagination?.page || 1,
          limit: Math.min(args.pagination?.limit || 20, 100)
        };

        // Apply filters
        if (args.restaurantId) filter.restaurantId = args.restaurantId;
        if (args.dateRange) filter.dateRange = args.dateRange;
        if (args.channel) filter.channel = args.channel;

        const result = await transactionRepository.findByFilter(filter, pagination);
        return result.data;
      } catch (error) {
        console.error('Error fetching transactions:', error);
        throw error;
      }
    },
    
    reviews: async (parent: any, args: any, context: any) => {
      // TODO: Implement database queries
      return [];
    },
    
    analytics: async (parent: any, args: any, context: any) => {
      try {
        const { type, restaurantId, dateRange, parameters } = args;
        
        let analyticsData: any = {};
        
        switch (type) {
          case 'REVENUE_TREND':
            analyticsData = await transactionRepository.getRevenueStats(restaurantId, dateRange);
            break;
            
          case 'MENU_PERFORMANCE':
            const topItems = await transactionRepository.getTopMenuItems(restaurantId, dateRange, 10);
            const menuItems = await Promise.all(
              topItems.map(async (item) => {
                const menuItem = await menuItemRepository.findById(item.menuItemId);
                return {
                  ...item,
                  menuItem
                };
              })
            );
            analyticsData = { topMenuItems: menuItems };
            break;
            
          case 'GEOGRAPHIC_ANALYSIS':
            const districtStats = await restaurantRepository.getDistrictStats();
            analyticsData = { districtPerformance: districtStats };
            break;
            
          case 'CUSTOMER_SEGMENTATION':
            const channelStats = await transactionRepository.getChannelStats(restaurantId, dateRange);
            const platformStats = await transactionRepository.getPlatformStats(restaurantId, dateRange);
            analyticsData = { channelStats, platformStats };
            break;
            
          default:
            analyticsData = {
              message: `Analytics type ${type} not yet implemented`,
              parameters
            };
        }
        
        return {
          id: Date.now().toString(),
          type,
          data: analyticsData,
          metadata: {
            generatedAt: new Date().toISOString(),
            version: '1.0.0',
            restaurantId,
            dateRange
          },
          createdAt: new Date().toISOString()
        };
      } catch (error) {
        console.error('Error generating analytics:', error);
        throw error;
      }
    },
    
    sessionState: async (parent: any, args: any, context: any) => {
      // TODO: Implement session state retrieval
      return null;
    },

    // Additional analytics queries
    restaurantStats: async (parent: any, args: any, context: any) => {
      try {
        const { restaurantId, dateRange } = args;
        
        const [revenueStats, channelStats, hourlyStats] = await Promise.all([
          transactionRepository.getRevenueStats(restaurantId, dateRange),
          transactionRepository.getChannelStats(restaurantId, dateRange),
          transactionRepository.getHourlyStats(restaurantId, dateRange)
        ]);
        
        return {
          revenue: revenueStats,
          channels: channelStats,
          hourlyDistribution: hourlyStats
        };
      } catch (error) {
        console.error('Error fetching restaurant stats:', error);
        throw error;
      }
    },

    searchRestaurants: async (parent: any, args: any, context: any) => {
      try {
        const { query, pagination } = args;
        const paginationOptions = {
          page: pagination?.page || 1,
          limit: Math.min(pagination?.limit || 20, 100)
        };
        
        return await restaurantRepository.search(query, paginationOptions);
      } catch (error) {
        console.error('Error searching restaurants:', error);
        throw error;
      }
    },

    searchMenuItems: async (parent: any, args: any, context: any) => {
      try {
        const { query, restaurantId, pagination } = args;
        const paginationOptions = {
          page: pagination?.page || 1,
          limit: Math.min(pagination?.limit || 20, 100)
        };
        
        return await menuItemRepository.search(query, restaurantId, paginationOptions);
      } catch (error) {
        console.error('Error searching menu items:', error);
        throw error;
      }
    },

    nearbyRestaurants: async (parent: any, args: any, context: any) => {
      try {
        const { coordinates, radiusKm } = args;
        return await restaurantRepository.findNearby(coordinates, radiusKm || 5);
      } catch (error) {
        console.error('Error finding nearby restaurants:', error);
        throw error;
      }
    }
  },

  // Mutation resolvers
  Mutation: {
    createRestaurant: async (parent: any, args: any, context: any) => {
      try {
        const input: CreateRestaurantInput = args.input;
        const restaurant = await restaurantRepository.create(input);
        
        // Publish real-time update
        pubsub.publish('RESTAURANT_CREATED', {
          restaurantCreated: restaurant
        });
        
        return restaurant;
      } catch (error) {
        console.error('Error creating restaurant:', error);
        if (error instanceof ValidationError) {
          throw new Error(`Validation error: ${error.message}`);
        }
        throw error;
      }
    },
    
    updateRestaurant: async (parent: any, args: any, context: any) => {
      try {
        const input: UpdateRestaurantInput = args.input;
        const restaurant = await restaurantRepository.update(args.id, input);
        
        if (restaurant) {
          // Publish real-time update
          pubsub.publish('RESTAURANT_UPDATED', {
            restaurantUpdated: restaurant
          });
        }
        
        return restaurant;
      } catch (error) {
        console.error('Error updating restaurant:', error);
        if (error instanceof ValidationError) {
          throw new Error(`Validation error: ${error.message}`);
        }
        throw error;
      }
    },
    
    deleteRestaurant: async (parent: any, args: any, context: any) => {
      try {
        const success = await restaurantRepository.delete(args.id);
        
        if (success) {
          // Publish real-time update
          pubsub.publish('RESTAURANT_DELETED', {
            restaurantDeleted: { id: args.id }
          });
        }
        
        return success;
      } catch (error) {
        console.error('Error deleting restaurant:', error);
        throw error;
      }
    },
    
    createMenuItem: async (parent: any, args: any, context: any) => {
      try {
        const input: CreateMenuItemInput = args.input;
        const menuItem = await menuItemRepository.create(input);
        
        // Publish real-time update
        pubsub.publish('MENU_ITEM_CREATED', {
          menuItemCreated: menuItem
        });
        
        return menuItem;
      } catch (error) {
        console.error('Error creating menu item:', error);
        if (error instanceof ValidationError) {
          throw new Error(`Validation error: ${error.message}`);
        }
        throw error;
      }
    },
    
    updateMenuItem: async (parent: any, args: any, context: any) => {
      try {
        const input: UpdateMenuItemInput = args.input;
        const menuItem = await menuItemRepository.update(args.id, input);
        
        if (menuItem) {
          // Publish real-time update
          pubsub.publish('MENU_ITEM_UPDATED', {
            menuItemUpdated: menuItem
          });
        }
        
        return menuItem;
      } catch (error) {
        console.error('Error updating menu item:', error);
        if (error instanceof ValidationError) {
          throw new Error(`Validation error: ${error.message}`);
        }
        throw error;
      }
    },
    
    deleteMenuItem: async (parent: any, args: any, context: any) => {
      try {
        const success = await menuItemRepository.delete(args.id);
        
        if (success) {
          // Publish real-time update
          pubsub.publish('MENU_ITEM_DELETED', {
            menuItemDeleted: { id: args.id }
          });
        }
        
        return success;
      } catch (error) {
        console.error('Error deleting menu item:', error);
        throw error;
      }
    },
    
    createTransaction: async (parent: any, args: any, context: any) => {
      try {
        const input: CreateTransactionInput = args.input;
        const transaction = await transactionRepository.create(input);
        
        // Publish real-time update
        pubsub.publish('TRANSACTION_CREATED', {
          transactionCreated: transaction,
          restaurantId: input.restaurantId
        });
        
        return transaction;
      } catch (error) {
        console.error('Error creating transaction:', error);
        if (error instanceof ValidationError) {
          throw new Error(`Validation error: ${error.message}`);
        }
        throw error;
      }
    },
    
    bulkCreateTransactions: async (parent: any, args: any, context: any) => {
      try {
        const inputs: CreateTransactionInput[] = args.inputs;
        const transactions = await transactionRepository.bulkCreate(inputs);
        
        // Publish real-time update for each restaurant
        const restaurantIds = [...new Set(inputs.map(input => input.restaurantId))];
        restaurantIds.forEach(restaurantId => {
          const restaurantTransactions = transactions.filter(t => t.restaurantId === restaurantId);
          pubsub.publish('TRANSACTIONS_BULK_CREATED', {
            transactionsBulkCreated: restaurantTransactions,
            restaurantId
          });
        });
        
        return transactions;
      } catch (error) {
        console.error('Error bulk creating transactions:', error);
        if (error instanceof ValidationError) {
          throw new Error(`Validation error: ${error.message}`);
        }
        throw error;
      }
    },
    
    createReview: async (parent: any, args: any, context: any) => {
      // TODO: Implement database creation
      const review = {
        id: Date.now().toString(),
        ...args.input,
        restaurant: null, // Will be populated by resolver
        createdAt: new Date().toISOString()
      };
      
      // Publish real-time update
      pubsub.publish('REVIEW_CREATED', {
        reviewCreated: review,
        restaurantId: args.input.restaurantId
      });
      
      return review;
    },
    
    bulkCreateReviews: async (parent: any, args: any, context: any) => {
      // TODO: Implement bulk database creation
      return args.inputs.map((input: any) => ({
        id: Date.now().toString() + Math.random(),
        ...input,
        restaurant: null,
        createdAt: new Date().toISOString()
      }));
    },
    
    saveSessionState: async (parent: any, args: any, context: any) => {
      // TODO: Implement session state saving
      const sessionState = {
        id: Date.now().toString(),
        ...args.input,
        createdBy: context.user?.id || null,
        createdAt: new Date().toISOString()
      };
      
      // Publish real-time update
      pubsub.publish('SESSION_STATE_UPDATED', {
        sessionStateUpdated: sessionState,
        sessionId: args.input.sessionId
      });
      
      return sessionState;
    },
    
    generateAnalytics: async (parent: any, args: any, context: any) => {
      // TODO: Implement analytics generation
      const analyticsResult = {
        id: Date.now().toString(),
        type: args.type,
        data: {
          message: 'Analytics generation not yet implemented',
          type: args.type,
          restaurantId: args.restaurantId,
          dateRange: args.dateRange,
          parameters: args.parameters
        },
        metadata: {
          generatedAt: new Date().toISOString(),
          version: '1.0.0',
          processingTime: Math.random() * 1000
        },
        createdAt: new Date().toISOString()
      };
      
      // Publish real-time update
      pubsub.publish('ANALYTICS_GENERATED', {
        analyticsGenerated: analyticsResult,
        restaurantId: args.restaurantId
      });
      
      return analyticsResult;
    }
  },

  // Subscription resolvers
  Subscription: {
    sessionStateUpdated: {
      subscribe: (parent: any, args: any) => {
        return pubsub.asyncIterableIterator(['SESSION_STATE_UPDATED']);
      },
      resolve: (payload: any, args: any) => {
        // Filter by sessionId if provided
        if (args.sessionId && payload.sessionId !== args.sessionId) {
          return null;
        }
        return payload.sessionStateUpdated;
      }
    },
    
    analyticsGenerated: {
      subscribe: (parent: any, args: any) => {
        return pubsub.asyncIterableIterator(['ANALYTICS_GENERATED']);
      },
      resolve: (payload: any, args: any) => {
        // Filter by restaurantId if provided
        if (args.restaurantId && payload.restaurantId !== args.restaurantId) {
          return null;
        }
        return payload.analyticsGenerated;
      }
    },
    
    transactionCreated: {
      subscribe: (parent: any, args: any) => {
        return pubsub.asyncIterableIterator(['TRANSACTION_CREATED']);
      },
      resolve: (payload: any, args: any) => {
        // Filter by restaurantId if provided
        if (args.restaurantId && payload.restaurantId !== args.restaurantId) {
          return null;
        }
        return payload.transactionCreated;
      }
    },
    
    transactionsBulkCreated: {
      subscribe: (parent: any, args: any) => {
        return pubsub.asyncIterableIterator(['TRANSACTIONS_BULK_CREATED']);
      },
      resolve: (payload: any, args: any) => {
        // Filter by restaurantId if provided
        if (args.restaurantId && payload.restaurantId !== args.restaurantId) {
          return null;
        }
        return payload.transactionsBulkCreated;
      }
    },
    
    reviewCreated: {
      subscribe: (parent: any, args: any) => {
        return pubsub.asyncIterableIterator(['REVIEW_CREATED']);
      },
      resolve: (payload: any, args: any) => {
        // Filter by restaurantId if provided
        if (args.restaurantId && payload.restaurantId !== args.restaurantId) {
          return null;
        }
        return payload.reviewCreated;
      }
    },
    
    restaurantCreated: {
      subscribe: () => pubsub.asyncIterableIterator(['RESTAURANT_CREATED']),
      resolve: (payload: any) => payload.restaurantCreated
    },
    
    restaurantUpdated: {
      subscribe: (parent: any, args: any) => {
        return pubsub.asyncIterableIterator(['RESTAURANT_UPDATED']);
      },
      resolve: (payload: any, args: any) => {
        // Filter by restaurantId if provided
        if (args.restaurantId && payload.restaurantUpdated.id !== args.restaurantId) {
          return null;
        }
        return payload.restaurantUpdated;
      }
    },
    
    restaurantDeleted: {
      subscribe: (parent: any, args: any) => {
        return pubsub.asyncIterableIterator(['RESTAURANT_DELETED']);
      },
      resolve: (payload: any, args: any) => {
        // Filter by restaurantId if provided
        if (args.restaurantId && payload.restaurantDeleted.id !== args.restaurantId) {
          return null;
        }
        return payload.restaurantDeleted.id;
      }
    },
    
    menuItemCreated: {
      subscribe: (parent: any, args: any) => {
        return pubsub.asyncIterableIterator(['MENU_ITEM_CREATED']);
      },
      resolve: (payload: any, args: any) => {
        // Filter by restaurantId if provided
        if (args.restaurantId && payload.menuItemCreated.restaurantId !== args.restaurantId) {
          return null;
        }
        return payload.menuItemCreated;
      }
    },
    
    menuItemUpdated: {
      subscribe: (parent: any, args: any) => {
        return pubsub.asyncIterableIterator(['MENU_ITEM_UPDATED']);
      },
      resolve: (payload: any, args: any) => {
        // Filter by restaurantId if provided
        if (args.restaurantId && payload.menuItemUpdated.restaurantId !== args.restaurantId) {
          return null;
        }
        return payload.menuItemUpdated;
      }
    },
    
    menuItemDeleted: {
      subscribe: (parent: any, args: any) => {
        return pubsub.asyncIterableIterator(['MENU_ITEM_DELETED']);
      },
      resolve: (payload: any, args: any) => {
        // Filter by restaurantId if provided
        if (args.restaurantId && payload.menuItemDeleted.restaurantId !== args.restaurantId) {
          return null;
        }
        return payload.menuItemDeleted.id;
      }
    }
  },

  // Field resolvers for relationships
  Restaurant: {
    menuItems: async (parent: any, args: any) => {
      try {
        const pagination = {
          page: args.pagination?.page || 1,
          limit: Math.min(args.pagination?.limit || 20, 100)
        };
        const result = await menuItemRepository.findByRestaurant(parent.id, pagination);
        return result.data;
      } catch (error) {
        console.error('Error fetching restaurant menu items:', error);
        return [];
      }
    },
    reviews: async (parent: any, args: any) => {
      // TODO: Implement review repository
      return [];
    },
    transactions: async (parent: any, args: any) => {
      try {
        const pagination = {
          page: args.pagination?.page || 1,
          limit: Math.min(args.pagination?.limit || 20, 100)
        };
        const result = await transactionRepository.findByRestaurant(parent.id, pagination);
        return result.data;
      } catch (error) {
        console.error('Error fetching restaurant transactions:', error);
        return [];
      }
    }
  },

  MenuItem: {
    restaurant: async (parent: any) => {
      try {
        return await restaurantRepository.findById(parent.restaurantId);
      } catch (error) {
        console.error('Error fetching menu item restaurant:', error);
        return null;
      }
    },
    transactions: async (parent: any, args: any) => {
      try {
        const pagination = {
          page: args.pagination?.page || 1,
          limit: Math.min(args.pagination?.limit || 20, 100)
        };
        const result = await transactionRepository.findByMenuItem(parent.id, pagination);
        return result.data;
      } catch (error) {
        console.error('Error fetching menu item transactions:', error);
        return [];
      }
    }
  },

  Transaction: {
    restaurant: async (parent: any) => {
      try {
        return await restaurantRepository.findById(parent.restaurantId);
      } catch (error) {
        console.error('Error fetching transaction restaurant:', error);
        return null;
      }
    },
    menuItem: async (parent: any) => {
      try {
        return await menuItemRepository.findById(parent.menuItemId);
      } catch (error) {
        console.error('Error fetching transaction menu item:', error);
        return null;
      }
    }
  },

  Review: {
    restaurant: async (parent: any) => {
      try {
        return await restaurantRepository.findById(parent.restaurantId);
      } catch (error) {
        console.error('Error fetching review restaurant:', error);
        return null;
      }
    }
  }
};

export { pubsub };