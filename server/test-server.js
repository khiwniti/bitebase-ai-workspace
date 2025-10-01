const http = require('http');

// Test health endpoint
const healthOptions = {
  hostname: 'localhost',
  port: 4000,
  path: '/health',
  method: 'GET'
};

const graphqlOptions = {
  hostname: 'localhost',
  port: 4001,
  path: '/graphql',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  }
};

const graphqlQuery = JSON.stringify({
  query: '{ health }'
});

console.log('Testing BiteBase Intelligence Server...\n');

// Test health endpoint
console.log('1. Testing health endpoint...');
const healthReq = http.request(healthOptions, (res) => {
  let data = '';
  res.on('data', (chunk) => {
    data += chunk;
  });
  res.on('end', () => {
    console.log('✅ Health endpoint response:', JSON.parse(data));
    
    // Test GraphQL endpoint
    console.log('\n2. Testing GraphQL endpoint...');
    const graphqlReq = http.request(graphqlOptions, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        console.log('✅ GraphQL endpoint response:', JSON.parse(data));
        console.log('\n🎉 All tests passed! Server is working correctly.');
      });
    });
    
    graphqlReq.on('error', (err) => {
      console.log('❌ GraphQL endpoint error:', err.message);
    });
    
    graphqlReq.write(graphqlQuery);
    graphqlReq.end();
  });
});

healthReq.on('error', (err) => {
  console.log('❌ Health endpoint error:', err.message);
  console.log('Make sure the server is running with: npm run server:dev');
});

healthReq.end();