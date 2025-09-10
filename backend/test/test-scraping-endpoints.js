const axios = require('axios');

/**
 * Test Script for Scraping API Endpoints
 * 
 * This script tests the new scraping and storage endpoints
 * without requiring authentication for development purposes.
 */

// Test configuration
const BASE_URL = 'http://localhost:3001/api/shopify';
const TEST_TOKEN = 'test-token'; // Replace with actual JWT token

// Test data
const testArticleRequest = {
  limit: 5,
  forceUpdate: true
};

const testProductRequest = {
  limit: 10,
  forceUpdate: true
};

/**
 * Test article scraping endpoint
 */
async function testArticleScraping() {
  try {
    console.log('🧪 Testing article scraping endpoint...');
    
    const response = await axios.post(`${BASE_URL}/scrape/articles`, testArticleRequest, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${TEST_TOKEN}`
      },
      timeout: 30000
    });

    console.log('✅ Article scraping test successful!');
    console.log(`📰 Scraped ${response.data.data.length} articles`);
    console.log('Sample article:', response.data.data[0]);
    
    return response.data;
    
  } catch (error) {
    console.error('❌ Article scraping test failed:', error.message);
    if (error.response) {
      console.error('Response:', error.response.data);
    }
    return null;
  }
}

/**
 * Test product scraping endpoint
 */
async function testProductScraping() {
  try {
    console.log('🧪 Testing product scraping endpoint...');
    
    const response = await axios.post(`${BASE_URL}/scrape/products`, testProductRequest, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${TEST_TOKEN}`
      },
      timeout: 30000
    });

    console.log('✅ Product scraping test successful!');
    console.log(`📦 Scraped ${response.data.data.length} products`);
    console.log('Sample product:', response.data.data[0]);
    
    return response.data;
    
  } catch (error) {
    console.error('❌ Product scraping test failed:', error.message);
    if (error.response) {
      console.error('Response:', error.response.data);
    }
    return null;
  }
}

/**
 * Test scraped articles retrieval
 */
async function testGetScrapedArticles() {
  try {
    console.log('🧪 Testing scraped articles retrieval...');
    
    const response = await axios.get(`${BASE_URL}/test/scraped-articles?limit=5`, {
      headers: {
        'Authorization': `Bearer ${TEST_TOKEN}`
      },
      timeout: 10000
    });

    console.log('✅ Scraped articles retrieval test successful!');
    console.log(`📰 Retrieved ${response.data.data.length} test articles`);
    console.log('Sample test article:', response.data.data[0]);
    
    return response.data;
    
  } catch (error) {
    console.error('❌ Scraped articles retrieval test failed:', error.message);
    if (error.response) {
      console.error('Response:', error.response.data);
    }
    return null;
  }
}

/**
 * Test scraped products retrieval
 */
async function testGetScrapedProducts() {
  try {
    console.log('🧪 Testing scraped products retrieval...');
    
    const response = await axios.get(`${BASE_URL}/test/scraped-products?limit=10`, {
      headers: {
        'Authorization': `Bearer ${TEST_TOKEN}`
      },
      timeout: 10000
    });

    console.log('✅ Scraped products retrieval test successful!');
    console.log(`📦 Retrieved ${response.data.data.length} test products`);
    console.log('Sample test product:', response.data.data[0]);
    
    return response.data;
    
  } catch (error) {
    console.error('❌ Scraped products retrieval test failed:', error.message);
    if (error.response) {
      console.error('Response:', error.response.data);
    }
    return null;
  }
}

/**
 * Test server health
 */
async function testServerHealth() {
  try {
    console.log('🧪 Testing server health...');

    const response = await axios.get('http://localhost:3001/api/health', {
      timeout: 5000
    });

    console.log('✅ Server health test successful!');
    console.log('Health status:', response.data);

    return true;

  } catch (error) {
    console.error('❌ Server health test failed:', error.message);
    console.error('Make sure the server is running on port 3001');
    return false;
  }
}

/**
 * Test Shopify Admin API connection
 */
async function testShopifyConnection() {
  try {
    console.log('🧪 Testing Shopify Admin API connection...');

    const response = await axios.get(`${BASE_URL}/test/connection`, {
      headers: {
        'Authorization': `Bearer ${TEST_TOKEN}`
      },
      timeout: 10000
    });

    console.log('✅ Shopify connection test successful!');
    console.log('Store info:', response.data.data.connection.shop);
    console.log('Blog info:', response.data.data.blog);

    return response.data;

  } catch (error) {
    console.error('❌ Shopify connection test failed:', error.message);
    if (error.response) {
      console.error('Response:', error.response.data);
    }
    console.error('Make sure your Shopify credentials are configured in .env file');
    return null;
  }
}

/**
 * Run all tests
 */
async function runAllTests() {
  console.log('🚀 Starting comprehensive scraping API tests...\n');
  
  // Test 1: Server Health
  const serverHealthy = await testServerHealth();
  console.log('');
  
  if (!serverHealthy) {
    console.log('❌ Server is not running. Please start the server first.');
    console.log('Run: npm run dev');
    return;
  }
  
  // Test 2: Shopify Connection
  const shopifyConnection = await testShopifyConnection();
  console.log('');

  // Test 3: Get Test Articles
  await testGetScrapedArticles();
  console.log('');

  // Test 4: Get Test Products
  await testGetScrapedProducts();
  console.log('');

  // Test 5: Article Scraping (only if Shopify connection works)
  if (shopifyConnection) {
    await testArticleScraping();
    console.log('');
  } else {
    console.log('⚠️ Skipping article scraping - Shopify connection failed');
    console.log('');
  }

  // Test 6: Product Scraping (only if Shopify connection works)
  if (shopifyConnection) {
    await testProductScraping();
    console.log('');
  } else {
    console.log('⚠️ Skipping product scraping - Shopify connection failed');
    console.log('');
  }

  console.log('✅ All scraping API tests completed!');
  console.log('\n📋 Test Summary:');
  console.log('   - Server health check');
  console.log('   - Shopify Admin API connection test');
  console.log('   - Test articles retrieval');
  console.log('   - Test products retrieval');
  console.log('   - Article scraping and storage (real Shopify API)');
  console.log('   - Product scraping and storage (real Shopify API)');
}

// Run tests if this file is executed directly
if (require.main === module) {
  runAllTests().catch(error => {
    console.error('❌ Test execution failed:', error);
    process.exit(1);
  });
}

module.exports = {
  testArticleScraping,
  testProductScraping,
  testGetScrapedArticles,
  testGetScrapedProducts,
  testServerHealth,
  testShopifyConnection,
  runAllTests
};
