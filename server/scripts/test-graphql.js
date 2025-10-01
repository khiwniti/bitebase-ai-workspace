#!/usr/bin/env node

const http = require('http');

// GraphQL test queries
const testQueries = [
  {
    name: 'Health Check',
    query: {
      query: '{ health }'
    }
  },
  {
    name: 'Get Restaurants',
    query: {
      query: `
        query GetRestaurants {
          restaurants(pagination: { page: 1, limit: 5 }) {
            nodes {
              id
              name
              cuisineTypes
              district
              deliveryPlatforms
            }
            pagination {
              page
              limit
              total
              hasNextPage
            }
          }
        }
      `
    }
  },
  {
    name: 'Search Restaurants',
    query: {
      query: `
        query SearchRestaurants {
          searchRestaurants(query: "Thai", pagination: { page: 1, limit: 3 }) {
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
      `
    }
  },
  {
    name: 'Get Menu Items',
    query: {
      query: `
        query GetMenuItems {
          menuItems(pagination: { page: 1, limit: 5 }) {
            id
            canonicalName
            category
            basePrice
            ingredients
          }
        }
      `
    }
  },
  {
    name: 'Revenue Analytics',
    query: {
      query: `
        query GetAnalytics {
          analytics(
            type: REVENUE_TREND
            dateRange: {
              start: "2024-01-01T00:00:00Z"
              end: "2024-01-31T23:59:59Z"
            }
          ) {
            id
            type
            data
            metadata
          }
        }
      `
    }
  },
  {
    name: 'Create Restaurant',
    query: {
      query: `
        mutation CreateRestaurant {
          createRestaurant(input: {
            name: "GraphQL Test Restaurant"
            cuisineTypes: ["Thai", "Street Food"]
            district: "Sukhumvit"
            coordinates: {
              latitude: 13.7307
              longitude: 100.5568
            }
            deliveryPlatforms: ["GrabFood", "Foodpanda"]
          }) {
            id
            name
            cuisineTypes
            district
            createdAt
          }
        }
      `
    }
  }
];

async function testGraphQLEndpoint() {
  console.log('🧪 Testing BiteBase Intelligence GraphQL API...\n');

  const graphqlUrl = 'http://localhost:4001/graphql';
  
  for (const test of testQueries) {
    console.log(`🔍 Testing: ${test.name}`);
    
    try {
      const response = await makeGraphQLRequest(graphqlUrl, test.query);
      
      if (response.errors) {
        console.log(`❌ ${test.name} failed:`);
        console.log('   Errors:', JSON.stringify(response.errors, null, 2));
      } else {
        console.log(`✅ ${test.name} passed`);
        
        // Show sample data for successful queries
        if (response.data) {
          const dataKeys = Object.keys(response.data);
          if (dataKeys.length > 0) {
            const firstKey = dataKeys[0];
            const firstValue = response.data[firstKey];
            
            if (typeof firstValue === 'object' && firstValue !== null) {
              if (Array.isArray(firstValue)) {
                console.log(`   📊 Returned ${firstValue.length} items`);
              } else if (firstValue.nodes && Array.isArray(firstValue.nodes)) {
                console.log(`   📊 Returned ${firstValue.nodes.length} items (paginated)`);
                if (firstValue.pagination) {
                  console.log(`   📄 Page ${firstValue.pagination.page}, Total: ${firstValue.pagination.total}`);
                }
              } else {
                console.log(`   📊 Returned object with keys: ${Object.keys(firstValue).join(', ')}`);
              }
            } else {
              console.log(`   📊 Returned: ${firstValue}`);
            }
          }
        }
      }
    } catch (error) {
      console.log(`❌ ${test.name} failed with error:`, error.message);
    }
    
    console.log(''); // Empty line for readability
  }
  
  console.log('🎉 GraphQL API testing completed!');
}

function makeGraphQLRequest(url, query) {
  return new Promise((resolve, reject) => {
    const postData = JSON.stringify(query);
    
    const options = {
      hostname: 'localhost',
      port: 4001,
      path: '/graphql',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        try {
          const response = JSON.parse(data);
          resolve(response);
        } catch (error) {
          reject(new Error(`Failed to parse response: ${error.message}`));
        }
      });
    });

    req.on('error', (error) => {
      reject(new Error(`Request failed: ${error.message}`));
    });

    req.write(postData);
    req.end();
  });
}

// Run the tests
testGraphQLEndpoint().catch(error => {
  console.error('❌ GraphQL testing failed:', error);
  process.exit(1);
});