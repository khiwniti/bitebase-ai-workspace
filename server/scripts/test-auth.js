#!/usr/bin/env node

const http = require('http');

// Test authentication endpoints
const authTests = [
  {
    name: 'Register New User',
    method: 'POST',
    path: '/auth/register',
    data: {
      email: 'test@bitebase.com',
      password: 'testpassword123',
      name: 'Test User',
      role: 'ANALYST'
    }
  },
  {
    name: 'Login User',
    method: 'POST',
    path: '/auth/login',
    data: {
      email: 'test@bitebase.com',
      password: 'testpassword123'
    }
  },
  {
    name: 'Invalid Login',
    method: 'POST',
    path: '/auth/login',
    data: {
      email: 'test@bitebase.com',
      password: 'wrongpassword'
    },
    expectError: true
  },
  {
    name: 'Get Current User (No Token)',
    method: 'GET',
    path: '/auth/me',
    expectError: true
  }
];

let authToken = null;

async function testAuthEndpoints() {
  console.log('🔐 Testing BiteBase Intelligence Authentication...\n');

  for (const test of authTests) {
    console.log(`🔍 Testing: ${test.name}`);
    
    try {
      const response = await makeRequest(test);
      
      if (test.expectError) {
        if (response.success === false) {
          console.log(`✅ ${test.name} correctly returned error`);
          console.log(`   Error: ${response.error}`);
        } else {
          console.log(`❌ ${test.name} should have failed but didn't`);
        }
      } else {
        if (response.success) {
          console.log(`✅ ${test.name} passed`);
          
          // Store auth token from login
          if (test.name === 'Login User' && response.data?.tokens?.accessToken) {
            authToken = response.data.tokens.accessToken;
            console.log(`   🔑 Auth token stored for subsequent tests`);
          }
          
          // Show user data
          if (response.data?.user) {
            console.log(`   👤 User: ${response.data.user.name} (${response.data.user.email})`);
            console.log(`   🎭 Role: ${response.data.user.role}`);
          }
          
          // Show token info
          if (response.data?.tokens) {
            console.log(`   ⏰ Token expires in: ${response.data.tokens.expiresIn} seconds`);
          }
        } else {
          console.log(`❌ ${test.name} failed:`);
          console.log(`   Error: ${response.error}`);
        }
      }
    } catch (error) {
      console.log(`❌ ${test.name} failed with error:`, error.message);
    }
    
    console.log(''); // Empty line for readability
  }
  
  // Test authenticated endpoints if we have a token
  if (authToken) {
    await testAuthenticatedEndpoints();
  }
  
  console.log('🎉 Authentication testing completed!');
}

async function testAuthenticatedEndpoints() {
  console.log('🔒 Testing authenticated endpoints...\n');
  
  const authenticatedTests = [
    {
      name: 'Get Current User (With Token)',
      method: 'GET',
      path: '/auth/me'
    },
    {
      name: 'Validate Token',
      method: 'GET',
      path: '/auth/validate'
    },
    {
      name: 'Change Password',
      method: 'POST',
      path: '/auth/change-password',
      data: {
        currentPassword: 'testpassword123',
        newPassword: 'newpassword123'
      }
    },
    {
      name: 'Logout',
      method: 'POST',
      path: '/auth/logout'
    }
  ];
  
  for (const test of authenticatedTests) {
    console.log(`🔍 Testing: ${test.name}`);
    
    try {
      const response = await makeRequest(test, authToken);
      
      if (response.success) {
        console.log(`✅ ${test.name} passed`);
        
        if (response.data?.user) {
          console.log(`   👤 User: ${response.data.user.name} (${response.data.user.email})`);
        }
        
        if (response.message) {
          console.log(`   📝 Message: ${response.message}`);
        }
      } else {
        console.log(`❌ ${test.name} failed:`);
        console.log(`   Error: ${response.error}`);
      }
    } catch (error) {
      console.log(`❌ ${test.name} failed with error:`, error.message);
    }
    
    console.log('');
  }
}

function makeRequest(test, token = null) {
  return new Promise((resolve, reject) => {
    const postData = test.data ? JSON.stringify(test.data) : '';
    
    const options = {
      hostname: 'localhost',
      port: 4000,
      path: test.path,
      method: test.method,
      headers: {
        'Content-Type': 'application/json',
        ...(postData && { 'Content-Length': Buffer.byteLength(postData) }),
        ...(token && { 'Authorization': `Bearer ${token}` })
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

    if (postData) {
      req.write(postData);
    }
    req.end();
  });
}

// Run the tests
testAuthEndpoints().catch(error => {
  console.error('❌ Authentication testing failed:', error);
  process.exit(1);
});