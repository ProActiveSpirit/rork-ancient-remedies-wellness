const express = require('express');
const router = express.Router();
const { authenticateUser, authHealthCheck } = require('../middleware/auth');
const shopifyController = require('../controllers/shopifyController');

/**
 * Shopify API Routes
 * Mixed authentication: scraping endpoints are public, others require auth
 */

// Content endpoints (require authentication)
router.get('/content', authenticateUser, shopifyController.getAllContent);

// Direct Shopify content endpoints (require authentication)
router.get('/blog-posts', authenticateUser, shopifyController.getBlogPosts);
router.get('/products', authenticateUser, shopifyController.getShopifyProducts);

// Product launches endpoint (require authentication)
router.get('/products/launches', authenticateUser, shopifyController.getProductLaunches);

// Store product endpoints (require authentication)
router.get('/store/products', authenticateUser, shopifyController.getStoreProducts);
router.get('/store/products/search', authenticateUser, shopifyController.searchStoreProducts);
router.get('/store/products/:id', authenticateUser, shopifyController.getStoreProduct);

// Store categories endpoint (require authentication)
router.get('/store/categories', authenticateUser, shopifyController.getStoreCategories);

// Checkout endpoints (require authentication)
router.post('/checkout/create', authenticateUser, shopifyController.createCheckout);
router.post('/checkout/result', authenticateUser, shopifyController.handleCheckoutResult);

// ===== SCRAPING AND STORAGE ENDPOINTS (PUBLIC FOR TESTING) =====

// Scraping endpoints (GET methods, no authentication required for testing)
router.get('/scrape/articles', shopifyController.scrapeAndStoreArticles);
router.get('/scrape/products', shopifyController.scrapeAndStoreProducts);

// Test endpoints (public for testing)
router.get('/test/scraped-articles', shopifyController.getScrapedArticles);
router.get('/test/scraped-products', shopifyController.getScrapedProducts);
router.get('/test/connection', shopifyController.testShopifyConnection);
router.get('/test/blog-connection', shopifyController.testBlogConnection);

// Authentication health check endpoint (public)
router.get('/auth/health', authHealthCheck);

// ===== INVENTORY MANAGEMENT ENDPOINTS =====

// Validate inventory before purchase (public for cart validation)
router.get('/inventory/validate', shopifyController.validateInventory);

// Get real-time stock level (public for product display)
router.get('/inventory/stock-level', shopifyController.getStockLevel);

// Bulk inventory check (public for cart validation)
router.post('/inventory/bulk-check', shopifyController.bulkInventoryCheck);

module.exports = router;
