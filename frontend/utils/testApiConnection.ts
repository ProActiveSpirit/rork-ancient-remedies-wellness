import { config } from '@/lib/config';
import { apiClient } from '@/lib/apiClient';

/**
 * API Connection Testing Utility
 * 
 * Use this to test the connection to your backend API
 */

export class ApiConnectionTester {
  
  /**
   * Test basic configuration
   */
  static testConfiguration(): void {
    console.log('🔧 Testing API Configuration...');
    console.log(`📡 API Base URL: ${config.api.baseUrl}`);
    console.log(`⏱️ Timeout: ${config.api.timeout}ms`);
    
    // Check if URL looks correct
    if (config.api.baseUrl.includes('192.168.105.14:3001')) {
      console.log('✅ Using your custom backend IP address');
    } else {
      console.log('⚠️ Not using expected IP address - check .env file');
    }
    
    if (config.api.baseUrl.endsWith('/api')) {
      console.log('✅ API path correctly configured');
    } else {
      console.log('⚠️ API path may be incorrect');
    }
  }
  
  /**
   * Test backend connection
   */
  static async testBackendConnection(): Promise<{
    success: boolean;
    responseTime: number;
    error?: string;
    data?: any;
  }> {
    console.log('🧪 Testing backend connection...');
    
    const startTime = performance.now();
    
    try {
      const response = await apiClient.healthCheck();
      const responseTime = performance.now() - startTime;
      
      if (response.success) {
        console.log('✅ Backend connection successful!');
        console.log(`⚡ Response time: ${Math.round(responseTime)}ms`);
        console.log('📊 Health data:', response.data);
        
        return {
          success: true,
          responseTime: Math.round(responseTime),
          data: response.data
        };
      } else {
        console.log('❌ Backend responded with error:', response.error);
        return {
          success: false,
          responseTime: Math.round(responseTime),
          error: response.error
        };
      }
    } catch (error: any) {
      const responseTime = performance.now() - startTime;
      console.log('❌ Backend connection failed:', error.message);
      
      return {
        success: false,
        responseTime: Math.round(responseTime),
        error: error.message
      };
    }
  }
  
  /**
   * Test Shopify endpoints (requires authentication)
   */
  static async testShopifyEndpoints(): Promise<{
    healthCheck: boolean;
    productsEndpoint: boolean;
    authRequired: boolean;
  }> {
    console.log('🛍️ Testing Shopify endpoints...');
    
    const results = {
      healthCheck: false,
      productsEndpoint: false,
      authRequired: false
    };
    
    try {
      // Test health endpoint (no auth required)
      const healthResponse = await apiClient.get('/health');
      results.healthCheck = healthResponse.success;
      
      if (results.healthCheck) {
        console.log('✅ Health endpoint working');
      } else {
        console.log('❌ Health endpoint failed');
      }
      
      // Test Shopify products endpoint (auth required)
      const productsResponse = await apiClient.get('/shopify/store/products');
      
      if (productsResponse.success) {
        results.productsEndpoint = true;
        console.log('✅ Shopify products endpoint working');
        console.log(`📦 Found ${productsResponse.data?.products?.length || 0} products`);
      } else if (productsResponse.statusCode === 401) {
        results.authRequired = true;
        console.log('🔐 Shopify endpoints require authentication (expected)');
      } else {
        console.log('❌ Shopify products endpoint failed:', productsResponse.error);
      }
      
    } catch (error: any) {
      console.log('❌ Error testing Shopify endpoints:', error.message);
    }
    
    return results;
  }
  
  /**
   * Run comprehensive connection test
   */
  static async runFullTest(): Promise<void> {
    console.log('🚀 Running comprehensive API connection test...\n');
    
    // Test 1: Configuration
    this.testConfiguration();
    console.log('');
    
    // Test 2: Backend connection
    const connectionResult = await this.testBackendConnection();
    console.log('');
    
    // Test 3: Shopify endpoints (if backend is working)
    if (connectionResult.success) {
      await this.testShopifyEndpoints();
      console.log('');
    }
    
    // Summary
    console.log('📋 Test Summary:');
    console.log(`   Backend URL: ${config.api.baseUrl}`);
    console.log(`   Connection: ${connectionResult.success ? '✅ Working' : '❌ Failed'}`);
    
    if (connectionResult.success) {
      console.log(`   Response time: ${connectionResult.responseTime}ms`);
      console.log('   Status: Ready for use! 🎉');
    } else {
      console.log('   Status: Check backend server and network connection');
      console.log('   Troubleshooting:');
      console.log('     1. Ensure backend server is running on port 3001');
      console.log('     2. Check IP address in .env file');
      console.log('     3. Verify network connectivity');
      console.log('     4. Check firewall settings');
    }
  }
}

// Export convenience functions
export const testApiConfiguration = ApiConnectionTester.testConfiguration;
export const testBackendConnection = ApiConnectionTester.testBackendConnection;
export const testShopifyEndpoints = ApiConnectionTester.testShopifyEndpoints;
export const runFullConnectionTest = ApiConnectionTester.runFullTest;
