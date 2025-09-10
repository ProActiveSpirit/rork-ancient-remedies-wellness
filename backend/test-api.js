const http = require('http');

/**
 * Simple API test script
 */

function testEndpoint(path, description) {
  return new Promise((resolve, reject) => {
    console.log(`\n🧪 Testing: ${description}`);
    console.log(`📡 GET http://localhost:3001${path}`);
    
    const req = http.get(`http://localhost:3001${path}`, (res) => {
      let data = '';
      
      res.on('data', chunk => {
        data += chunk;
      });
      
      res.on('end', () => {
        try {
          const jsonData = JSON.parse(data);
          console.log(`✅ Status: ${res.statusCode}`);
          console.log(`📄 Response:`, JSON.stringify(jsonData, null, 2));
          resolve({ status: res.statusCode, data: jsonData });
        } catch (error) {
          console.log(`✅ Status: ${res.statusCode}`);
          console.log(`📄 Response: ${data}`);
          resolve({ status: res.statusCode, data });
        }
      });
    });
    
    req.on('error', (error) => {
      console.log(`❌ Error: ${error.message}`);
      reject(error);
    });
    
    req.setTimeout(5000, () => {
      console.log(`❌ Timeout: Request took longer than 5 seconds`);
      req.destroy();
      reject(new Error('Request timeout'));
    });
  });
}

async function runTests() {
  console.log('🚀 Starting API endpoint tests...\n');
  
  const tests = [
    { path: '/api/health', description: 'Health Check Endpoint' },
    { path: '/api/health/detailed', description: 'Detailed Health Check' },
    { path: '/health', description: 'Legacy Health Check' },
  ];
  
  for (const test of tests) {
    try {
      await testEndpoint(test.path, test.description);
    } catch (error) {
      console.log(`❌ Test failed: ${error.message}`);
    }
  }
  
  console.log('\n🏁 API tests completed!');
  console.log('\n📝 Note: Shopify endpoints require authentication and will return 401 without proper JWT token.');
  console.log('📝 To test Shopify endpoints, you need to:');
  console.log('   1. Set up Shopify environment variables');
  console.log('   2. Get a valid JWT token from Supabase');
  console.log('   3. Include Authorization: Bearer <token> header');
}

// Run the tests
runTests().catch(console.error);
