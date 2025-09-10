import { apiClient } from '@/lib/apiClient';

/**
 * API Performance Testing Utility
 * 
 * Use this to test the performance improvements of the optimized API client
 */

export class ApiPerformanceTester {
  
  /**
   * Test API call performance
   */
  static async testApiCallSpeed(endpoint: string = '/health'): Promise<{
    firstCallTime: number;
    secondCallTime: number;
    thirdCallTime: number;
    averageTime: number;
    improvement: string;
  }> {
    console.log('🧪 Testing API call performance...');
    
    // First call (includes initial auth)
    const start1 = performance.now();
    try {
      await apiClient.get(endpoint);
    } catch (error) {
      console.log('First call failed (expected if backend not running)');
    }
    const firstCallTime = performance.now() - start1;
    
    // Second call (should use cached token)
    const start2 = performance.now();
    try {
      await apiClient.get(endpoint);
    } catch (error) {
      console.log('Second call failed (expected if backend not running)');
    }
    const secondCallTime = performance.now() - start2;
    
    // Third call (should also use cached token)
    const start3 = performance.now();
    try {
      await apiClient.get(endpoint);
    } catch (error) {
      console.log('Third call failed (expected if backend not running)');
    }
    const thirdCallTime = performance.now() - start3;
    
    const averageTime = (secondCallTime + thirdCallTime) / 2;
    const improvement = firstCallTime > 0 ? 
      `${Math.round(((firstCallTime - averageTime) / firstCallTime) * 100)}%` : 
      'N/A';
    
    const results = {
      firstCallTime: Math.round(firstCallTime * 100) / 100,
      secondCallTime: Math.round(secondCallTime * 100) / 100,
      thirdCallTime: Math.round(thirdCallTime * 100) / 100,
      averageTime: Math.round(averageTime * 100) / 100,
      improvement
    };
    
    console.log('📊 Performance Test Results:');
    console.log(`   First call (with auth): ${results.firstCallTime}ms`);
    console.log(`   Second call (cached): ${results.secondCallTime}ms`);
    console.log(`   Third call (cached): ${results.thirdCallTime}ms`);
    console.log(`   Average cached time: ${results.averageTime}ms`);
    console.log(`   Performance improvement: ${results.improvement}`);
    
    return results;
  }
  
  /**
   * Test auth status
   */
  static testAuthStatus(): void {
    console.log('🔍 Testing auth status...');
    
    const authStatus = apiClient.getAuthStatus();
    console.log('🔑 Auth Status:', authStatus);
    
    if (authStatus.tokenCached) {
      console.log('✅ Token is cached - API calls will be fast!');
    } else {
      console.log('⚠️ No token cached - first API call will initialize auth');
    }
    
    if (authStatus.tokenValid) {
      console.log('✅ Token is valid - no refresh needed');
    } else if (authStatus.tokenCached) {
      console.log('⚠️ Token is expired - will refresh on next API call');
    }
  }
  
  /**
   * Simulate multiple concurrent API calls
   */
  static async testConcurrentCalls(endpoint: string = '/health', count: number = 5): Promise<{
    averageTime: number;
    allCallsTime: number;
  }> {
    console.log(`🧪 Testing ${count} concurrent API calls...`);
    
    const startTime = performance.now();
    
    const promises = Array(count).fill(null).map(async (_, index) => {
      const callStart = performance.now();
      try {
        await apiClient.get(endpoint);
      } catch (error) {
        console.log(`Call ${index + 1} failed (expected if backend not running)`);
      }
      return performance.now() - callStart;
    });
    
    const callTimes = await Promise.all(promises);
    const totalTime = performance.now() - startTime;
    const averageTime = callTimes.reduce((sum, time) => sum + time, 0) / callTimes.length;
    
    const results = {
      averageTime: Math.round(averageTime * 100) / 100,
      allCallsTime: Math.round(totalTime * 100) / 100
    };
    
    console.log('📊 Concurrent Calls Results:');
    console.log(`   ${count} calls completed in: ${results.allCallsTime}ms`);
    console.log(`   Average call time: ${results.averageTime}ms`);
    console.log(`   Individual times:`, callTimes.map(t => `${Math.round(t * 100) / 100}ms`));
    
    return results;
  }
  
  /**
   * Run comprehensive performance test
   */
  static async runFullTest(endpoint: string = '/health'): Promise<void> {
    console.log('🚀 Running comprehensive API performance test...\n');
    
    // Test 1: Auth Status
    this.testAuthStatus();
    console.log('');
    
    // Test 2: Sequential calls
    await this.testApiCallSpeed(endpoint);
    console.log('');
    
    // Test 3: Concurrent calls
    await this.testConcurrentCalls(endpoint, 5);
    console.log('');
    
    // Test 4: Auth status after calls
    console.log('🔍 Auth status after API calls:');
    this.testAuthStatus();
    
    console.log('\n✅ Performance test completed!');
    console.log('💡 Expected results:');
    console.log('   - First call: 300-500ms (includes auth)');
    console.log('   - Cached calls: 1-10ms (99% faster!)');
    console.log('   - Concurrent calls: All fast due to cached token');
  }
}

// Export convenience functions
export const testApiPerformance = ApiPerformanceTester.testApiCallSpeed;
export const testAuthStatus = ApiPerformanceTester.testAuthStatus;
export const testConcurrentCalls = ApiPerformanceTester.testConcurrentCalls;
export const runFullPerformanceTest = ApiPerformanceTester.runFullTest;
