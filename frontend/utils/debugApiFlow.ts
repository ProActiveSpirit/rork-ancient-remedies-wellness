import { apiClient } from '@/lib/apiClient';
import { shopifyService } from '@/lib/shopifyService';
import { feedService } from '@/lib/feedService';
import { config } from '@/lib/config';
import { supabase } from '@/lib/supabase';

/**
 * Comprehensive API Flow Debugging Utility
 * 
 * This utility helps debug the entire API communication flow
 * from frontend to backend
 */

export class ApiFlowDebugger {
  
  /**
   * Test the complete API flow step by step
   */
  static async debugCompleteFlow(): Promise<void> {
    console.log('🔍 === STARTING COMPLETE API FLOW DEBUG ===\n');
    
    // Step 1: Configuration
    console.log('📋 Step 1: Configuration Check');
    this.debugConfiguration();
    console.log('');
    
    // Step 2: Authentication
    console.log('🔐 Step 2: Authentication Check');
    await this.debugAuthentication();
    console.log('');
    
    // Step 3: API Client
    console.log('🌐 Step 3: API Client Test');
    await this.debugApiClient();
    console.log('');
    
    // Step 4: Shopify Service
    console.log('🛍️ Step 4: Shopify Service Test');
    await this.debugShopifyService();
    console.log('');
    
    // Step 5: Feed Service
    console.log('📰 Step 5: Feed Service Test');
    await this.debugFeedService();
    console.log('');
    
    console.log('✅ === API FLOW DEBUG COMPLETE ===');
  }
  
  /**
   * Debug configuration
   */
  static debugConfiguration(): void {
    console.log('🔧 Configuration Status:');
    console.log(`   API Base URL: ${config.api.baseUrl}`);
    console.log(`   Timeout: ${config.api.timeout}ms`);
    console.log(`   Supabase URL: ${config.supabase.url}`);
    console.log(`   Environment Variables:`);
    console.log(`     EXPO_PUBLIC_API_URL: ${process.env.EXPO_PUBLIC_API_URL || 'Not set'}`);
    console.log(`     EXPO_PUBLIC_API_BASE_URL: ${process.env.EXPO_PUBLIC_API_BASE_URL || 'Not set'}`);
    console.log(`     EXPO_PUBLIC_SUPABASE_URL: ${process.env.EXPO_PUBLIC_SUPABASE_URL || 'Not set'}`);
    
    if (config.api.baseUrl.includes('192.168.105.14:3001')) {
      console.log('✅ Using correct backend IP address');
    } else {
      console.log('⚠️ Backend IP may be incorrect');
    }
  }
  
  /**
   * Debug authentication
   */
  static async debugAuthentication(): Promise<void> {
    try {
      console.log('🔐 Checking Supabase authentication...');
      
      const session = await supabase.auth.getSession();
      console.log('📋 Supabase Session Status:');
      console.log(`   Has Session: ${!!session.data.session}`);
      console.log(`   Has Access Token: ${!!session.data.session?.access_token}`);
      console.log(`   User Email: ${session.data.session?.user?.email || 'No user'}`);
      
      if (session.data.session?.access_token) {
        const tokenLength = session.data.session.access_token.length;
        console.log(`   Token Length: ${tokenLength} characters`);
        console.log(`   Token Preview: ${session.data.session.access_token.substring(0, 20)}...`);
      }
      
      // Test API client auth
      console.log('🔑 Testing API Client Auth:');
      const authStatus = apiClient.getAuthStatus();
      console.log('   Auth Status:', authStatus);
      
      // Initialize auth cache
      console.log('🔄 Initializing API client auth...');
      const authInitialized = await apiClient.initializeAuth();
      console.log(`   Auth Initialized: ${authInitialized}`);
      
    } catch (error) {
      console.error('❌ Authentication debug error:', error);
    }
  }
  
  /**
   * Debug API client
   */
  static async debugApiClient(): Promise<void> {
    try {
      console.log('🌐 Testing API Client directly...');
      
      // Test health endpoint
      console.log('📡 Testing health endpoint...');
      const healthResponse = await apiClient.healthCheck();
      console.log('   Health Response:', healthResponse);
      
      // Test raw GET request
      console.log('📡 Testing raw GET request...');
      const rawResponse = await apiClient.get('/health');
      console.log('   Raw Response:', rawResponse);
      
    } catch (error) {
      console.error('❌ API Client debug error:', error);
    }
  }
  
  /**
   * Debug Shopify service
   */
  static async debugShopifyService(): Promise<void> {
    try {
      console.log('🛍️ Testing Shopify Service...');
      
      // Test store products
      console.log('📦 Testing getStoreProducts...');
      const products = await shopifyService.getStoreProducts({ limit: 5 });
      console.log(`   Products Result: ${products.products.length} products found`);
      
      // Test feed content
      console.log('📰 Testing getAllFeedContent...');
      const feedContent = await shopifyService.getAllFeedContent();
      console.log(`   Feed Content Result: ${feedContent.length} items found`);
      
    } catch (error) {
      console.error('❌ Shopify Service debug error:', error);
    }
  }
  
  /**
   * Debug feed service
   */
  static async debugFeedService(): Promise<void> {
    try {
      console.log('📰 Testing Feed Service...');

      const feedItems = await feedService.getAllFeedContent();
      console.log(`   Feed Items Result: ${feedItems.length} items found`);
      console.log(`   Feed Items Type: ${typeof feedItems}`);
      console.log(`   Is Array: ${Array.isArray(feedItems)}`);

      if (feedItems.length > 0) {
        console.log('   Sample Feed Item:', {
          id: feedItems[0].id,
          type: feedItems[0].type,
          title: feedItems[0].title?.substring(0, 50) + '...'
        });

        // Test if sort function works
        try {
          const sortedItems = feedItems.sort((a, b) => new Date(b.publishedDate).getTime() - new Date(a.publishedDate).getTime());
          console.log('   ✅ Sort function works - no more "sort is not a function" error!');
          console.log(`   Sorted items count: ${sortedItems.length}`);
        } catch (sortError) {
          console.error('   ❌ Sort function still failing:', sortError);
        }
      }

    } catch (error) {
      console.error('❌ Feed Service debug error:', error);
    }
  }
  
  /**
   * Test network connectivity
   */
  static async testNetworkConnectivity(): Promise<void> {
    console.log('🌐 Testing Network Connectivity...\n');
    
    const testUrls = [
      `${config.api.baseUrl}/health`,
      `${config.api.baseUrl}/shopify/content`,
      `${config.api.baseUrl}/shopify/store/products`
    ];
    
    for (const url of testUrls) {
      try {
        console.log(`📡 Testing: ${url}`);
        const startTime = Date.now();
        
        const response = await fetch(url, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json'
          },
          timeout: 10000
        });
        
        const responseTime = Date.now() - startTime;
        console.log(`   Status: ${response.status} ${response.statusText}`);
        console.log(`   Response Time: ${responseTime}ms`);
        
        if (response.ok) {
          console.log('   ✅ Connection successful');
        } else {
          console.log('   ❌ Connection failed');
        }
        
      } catch (error: any) {
        console.log(`   ❌ Network error: ${error.message}`);
      }
      console.log('');
    }
  }
  
  /**
   * Monitor API calls in real-time
   */
  static startApiCallMonitoring(): void {
    console.log('👀 Starting API call monitoring...');
    console.log('   All API calls will be logged with detailed information');
    console.log('   Check console for real-time API activity');
    
    // The debugging is already added to the API client interceptors
    // This just confirms monitoring is active
  }
}

// Export convenience functions
export const debugCompleteApiFlow = ApiFlowDebugger.debugCompleteFlow;
export const debugConfiguration = ApiFlowDebugger.debugConfiguration;
export const debugAuthentication = ApiFlowDebugger.debugAuthentication;
export const debugApiClient = ApiFlowDebugger.debugApiClient;
export const debugShopifyService = ApiFlowDebugger.debugShopifyService;
export const testNetworkConnectivity = ApiFlowDebugger.testNetworkConnectivity;
export const startApiCallMonitoring = ApiFlowDebugger.startApiCallMonitoring;
