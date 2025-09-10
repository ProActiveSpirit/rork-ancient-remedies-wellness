const shopifyService = require('../services/shopifyService');
const cache = require('../utils/cache');
const { successResponse, errorResponse } = require('../utils/response');

/**
 * Health Check Controller
 */

/**
 * GET /api/health
 * Basic health check endpoint
 */
const healthCheck = async (req, res) => {
  try {
    const startTime = Date.now();
    
    // Test Shopify connection
    const shopifyConnected = await shopifyService.testConnection();
    
    // Get cache stats
    const cacheStats = await cache.stats();
    
    const responseTime = Date.now() - startTime;
    
    const healthData = {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      responseTime: `${responseTime}ms`,
      environment: process.env.NODE_ENV || 'development',
      version: process.env.npm_package_version || '1.0.0',
      shopify: {
        connected: shopifyConnected,
        store: process.env.SHOPIFY_STORE_DOMAIN
      },
      cache: {
        type: 'memory',
        size: cacheStats.size,
        keys: cacheStats.keys.length
      },
      memory: {
        used: Math.round(process.memoryUsage().heapUsed / 1024 / 1024) + ' MB',
        total: Math.round(process.memoryUsage().heapTotal / 1024 / 1024) + ' MB'
      }
    };

    // If Shopify is not connected, return 503 Service Unavailable
    if (!shopifyConnected) {
      return res.status(503).json({
        ...healthData,
        status: 'unhealthy',
        error: 'Shopify connection failed'
      });
    }

    res.json(successResponse(healthData, 'Service is healthy'));
    
  } catch (error) {
    console.error('❌ Health check failed:', error);
    
    res.status(503).json(errorResponse(
      'Health check failed',
      503,
      process.env.NODE_ENV === 'development' ? error.message : undefined
    ));
  }
};

/**
 * GET /api/health/detailed
 * Detailed health check with more comprehensive tests
 */
const detailedHealthCheck = async (req, res) => {
  try {
    const startTime = Date.now();
    const checks = {};
    
    // Test Shopify Admin API
    try {
      checks.shopifyAdmin = await shopifyService.testConnection();
    } catch (error) {
      checks.shopifyAdmin = false;
      checks.shopifyAdminError = error.message;
    }
    
    // Test cache
    try {
      await cache.set('health_test', 'test_value', 10);
      const testValue = await cache.get('health_test');
      checks.cache = testValue === 'test_value';
      await cache.delete('health_test');
    } catch (error) {
      checks.cache = false;
      checks.cacheError = error.message;
    }
    
    // Test environment variables
    const requiredEnvVars = [
      'SHOPIFY_STORE_DOMAIN',
      'SHOPIFY_ADMIN_ACCESS_TOKEN',
      'SUPABASE_URL',
      'SUPABASE_SERVICE_ROLE_KEY'
    ];
    
    checks.environment = {};
    requiredEnvVars.forEach(envVar => {
      checks.environment[envVar] = !!process.env[envVar];
    });
    
    const allEnvVarsPresent = Object.values(checks.environment).every(Boolean);
    
    const responseTime = Date.now() - startTime;
    const isHealthy = checks.shopifyAdmin && checks.cache && allEnvVarsPresent;
    
    const healthData = {
      status: isHealthy ? 'healthy' : 'unhealthy',
      timestamp: new Date().toISOString(),
      responseTime: `${responseTime}ms`,
      checks,
      system: {
        uptime: process.uptime(),
        memory: process.memoryUsage(),
        platform: process.platform,
        nodeVersion: process.version
      }
    };

    const statusCode = isHealthy ? 200 : 503;
    
    res.status(statusCode).json(
      isHealthy 
        ? successResponse(healthData, 'Detailed health check passed')
        : errorResponse('Some health checks failed', statusCode, healthData)
    );
    
  } catch (error) {
    console.error('❌ Detailed health check failed:', error);
    
    res.status(503).json(errorResponse(
      'Detailed health check failed',
      503,
      process.env.NODE_ENV === 'development' ? error.message : undefined
    ));
  }
};

module.exports = {
  healthCheck,
  detailedHealthCheck
};
