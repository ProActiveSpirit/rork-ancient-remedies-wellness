#!/usr/bin/env node

/**
 * Shopify API Version Tester
 * 
 * This script tests different Shopify Admin API versions to determine
 * which versions are supported by your store and access token.
 */

const axios = require('axios');
require('dotenv').config();

// Available Shopify API versions (as of 2025)
const API_VERSIONS = [
  '2025-01',  // Latest stable
  '2024-10',  // Previous stable
  '2024-07',  // Previous stable
  '2024-04',  // Previous stable
  '2024-01',  // Previous stable
  '2023-10',  // Current default in code
  '2023-07',  // Older stable
  '2023-04',  // Older stable
];

const SHOPIFY_DOMAIN = process.env.SHOPIFY_STORE_DOMAIN;
const ACCESS_TOKEN = process.env.SHOPIFY_ADMIN_ACCESS_TOKEN;

async function testApiVersion(version) {
  try {
    console.log(`🧪 Testing API version: ${version}`);
    
    const url = `https://${SHOPIFY_DOMAIN}/admin/api/${version}/shop.json`;
    
    const response = await axios.get(url, {
      headers: {
        'X-Shopify-Access-Token': ACCESS_TOKEN,
        'Content-Type': 'application/json'
      },
      timeout: 10000
    });

    if (response.status === 200 && response.data.shop) {
      console.log(`✅ API version ${version} - SUPPORTED`);
      console.log(`   Store: ${response.data.shop.name}`);
      console.log(`   Domain: ${response.data.shop.domain}`);
      console.log(`   Plan: ${response.data.shop.plan_name || 'Unknown'}`);
      return { version, supported: true, data: response.data.shop };
    } else {
      console.log(`❌ API version ${version} - FAILED (Status: ${response.status})`);
      return { version, supported: false, error: `HTTP ${response.status}` };
    }
  } catch (error) {
    if (error.response) {
      console.log(`❌ API version ${version} - FAILED (${error.response.status}: ${error.response.statusText})`);
      return { version, supported: false, error: `${error.response.status}: ${error.response.statusText}` };
    } else {
      console.log(`❌ API version ${version} - FAILED (${error.message})`);
      return { version, supported: false, error: error.message };
    }
  }
}

async function testBlogEndpoint(version) {
  try {
    console.log(`📰 Testing blog endpoint with API version: ${version}`);
    
    const url = `https://${SHOPIFY_DOMAIN}/admin/api/${version}/blogs.json`;
    
    const response = await axios.get(url, {
      headers: {
        'X-Shopify-Access-Token': ACCESS_TOKEN,
        'Content-Type': 'application/json'
      },
      timeout: 10000
    });

    if (response.status === 200) {
      const blogs = response.data.blogs || [];
      console.log(`✅ Blog endpoint ${version} - SUPPORTED (${blogs.length} blogs found)`);
      
      if (blogs.length > 0) {
        console.log(`   First blog: "${blogs[0].title}" (ID: ${blogs[0].id})`);
      }
      
      return { version, supported: true, blogCount: blogs.length, blogs };
    } else {
      console.log(`❌ Blog endpoint ${version} - FAILED (Status: ${response.status})`);
      return { version, supported: false, error: `HTTP ${response.status}` };
    }
  } catch (error) {
    if (error.response) {
      console.log(`❌ Blog endpoint ${version} - FAILED (${error.response.status}: ${error.response.statusText})`);
      return { version, supported: false, error: `${error.response.status}: ${error.response.statusText}` };
    } else {
      console.log(`❌ Blog endpoint ${version} - FAILED (${error.message})`);
      return { version, supported: false, error: error.message };
    }
  }
}

async function main() {
  console.log('🔍 Shopify Admin API Version Tester\n');
  
  if (!SHOPIFY_DOMAIN || !ACCESS_TOKEN) {
    console.error('❌ Missing required environment variables:');
    console.error('   SHOPIFY_STORE_DOMAIN:', SHOPIFY_DOMAIN ? '✅ Set' : '❌ Missing');
    console.error('   SHOPIFY_ADMIN_ACCESS_TOKEN:', ACCESS_TOKEN ? '✅ Set' : '❌ Missing');
    console.error('\nPlease set these in your .env file');
    process.exit(1);
  }

  console.log(`🏪 Testing store: ${SHOPIFY_DOMAIN}`);
  console.log(`🔑 Access token: ${ACCESS_TOKEN.substring(0, 10)}...`);
  console.log('');

  const results = [];
  const blogResults = [];

  // Test each API version
  for (const version of API_VERSIONS) {
    const result = await testApiVersion(version);
    results.push(result);
    
    // If the basic API works, test the blog endpoint
    if (result.supported) {
      const blogResult = await testBlogEndpoint(version);
      blogResults.push(blogResult);
    }
    
    console.log(''); // Empty line for readability
    
    // Wait a bit between requests to avoid rate limiting
    await new Promise(resolve => setTimeout(resolve, 500));
  }

  // Summary
  console.log('📊 SUMMARY REPORT');
  console.log('='.repeat(50));
  
  const supportedVersions = results.filter(r => r.supported);
  const supportedBlogVersions = blogResults.filter(r => r.supported);
  
  console.log(`\n✅ Supported API Versions (${supportedVersions.length}/${results.length}):`);
  supportedVersions.forEach(r => {
    console.log(`   • ${r.version}`);
  });
  
  console.log(`\n📰 Blog Endpoint Support (${supportedBlogVersions.length}/${blogResults.length}):`);
  supportedBlogVersions.forEach(r => {
    console.log(`   • ${r.version} (${r.blogCount} blogs)`);
  });
  
  if (supportedVersions.length > 0) {
    const recommended = supportedVersions[0].version; // Latest supported
    console.log(`\n🎯 RECOMMENDED API VERSION: ${recommended}`);
    console.log(`\nUpdate your .env file:`);
    console.log(`SHOPIFY_API_VERSION=${recommended}`);
  } else {
    console.log('\n❌ No supported API versions found. Please check your credentials.');
  }
}

// Run the test
main().catch(error => {
  console.error('💥 Script error:', error.message);
  process.exit(1);
});
