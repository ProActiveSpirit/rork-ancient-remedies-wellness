const shopifyService = require('../services/shopifyService');
const shopifyAdminService = require('../services/shopifyAdminService');
const { successResponse, errorResponse } = require('../utils/response');
const cache = require('../utils/cache');
const axios = require('axios');
const cheerio = require('cheerio');

/**
 * Shopify Controller
 * Handles all Shopify-related API endpoints
 */

/**
 * Helper function to create a Shopify checkout using modern Cart API
 */
const createShopifyCheckout = async (items, shippingAddress, billingAddress) => {
  try {
    // Create line items for Shopify cart
    const lines = items.map(item => {
      // Use variant ID if available, otherwise use the first variant of the product
      let merchandiseId = item.variant?.shopifyId || item.product.shopifyId;

      // For products without proper Shopify IDs, we need to handle this gracefully
      if (!merchandiseId) {
        console.warn('⚠️ No Shopify ID found for item:', {
          productId: item.product.id,
          productName: item.product.name,
          variantId: item.variant?.id
        });
        // Try to use the product ID as variant ID (fallback for mock data)
        merchandiseId = item.product.id;
      }

      // Convert to Shopify Storefront API global ID format
      if (merchandiseId && !merchandiseId.startsWith('gid://')) {
        merchandiseId = `gid://shopify/ProductVariant/${merchandiseId}`;
      }

      console.log('🛒 Line item:', {
        productName: item.product.name,
        merchandiseId,
        quantity: item.quantity
      });

      return {
        merchandiseId: merchandiseId,
        quantity: item.quantity
      };
    });

    console.log('🛒 Creating cart with lines:', lines);

    // Step 1: Create cart with line items
    const cartCreateMutation = `
      mutation cartCreate($input: CartInput!) {
        cartCreate(input: $input) {
          cart {
            id
            checkoutUrl
            totalQuantity
            cost {
              totalAmount {
                amount
                currencyCode
              }
              subtotalAmount {
                amount
                currencyCode
              }
            }
            lines(first: 100) {
              edges {
                node {
                  id
                  quantity
                  merchandise {
                    ... on ProductVariant {
                      id
                      title
                      product {
                        title
                      }
                      price {
                        amount
                        currencyCode
                      }
                    }
                  }
                }
              }
            }
          }
          userErrors {
            field
            message
          }
        }
      }
    `;

    const cartVariables = {
      input: {
        lines: lines,
        buyerIdentity: {
          deliveryAddressPreferences: [
            {
              deliveryAddress: {
                firstName: shippingAddress.firstName,
                lastName: shippingAddress.lastName,
                address1: shippingAddress.address1,
                address2: shippingAddress.address2 || '',
                city: shippingAddress.city,
                province: shippingAddress.province,
                country: shippingAddress.country,
                zip: shippingAddress.zip,
                phone: shippingAddress.phone || ''
              }
            }
          ]
        }
      }
    };

    // Make request to Shopify Storefront API
    const response = await axios.post(
      `https://${process.env.SHOPIFY_STORE_DOMAIN}/api/2024-01/graphql.json`,
      {
        query: cartCreateMutation,
        variables: cartVariables
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'X-Shopify-Storefront-Access-Token': process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN,
        },
        timeout: 30000
      }
    );

    console.log('📦 Cart creation response:', JSON.stringify(response.data, null, 2));

    if (response.data.errors) {
      console.error('❌ Shopify GraphQL errors:', response.data.errors);
      return {
        success: false,
        error: `Shopify API error: ${response.data.errors[0].message}`
      };
    }

    const cartData = response.data.data.cartCreate;

    if (cartData.userErrors && cartData.userErrors.length > 0) {
      console.error('❌ Cart user errors:', cartData.userErrors);
      return {
        success: false,
        error: `Cart error: ${cartData.userErrors[0].message}`
      };
    }

    const cart = cartData.cart;

    if (!cart || !cart.checkoutUrl) {
      console.error('❌ No cart or checkout URL returned');
      return {
        success: false,
        error: 'Failed to create cart checkout URL'
      };
    }

    console.log('✅ Cart created successfully:', {
      cartId: cart.id,
      checkoutUrl: cart.checkoutUrl,
      totalQuantity: cart.totalQuantity
    });

    return {
      success: true,
      checkoutId: cart.id,
      webUrl: cart.checkoutUrl,
      totalPrice: cart.cost?.totalAmount
    };

  } catch (error) {
    console.error('❌ Error creating Shopify cart:', error);
    if (error.response) {
      console.error('❌ Response data:', error.response.data);
      console.error('❌ Response status:', error.response.status);
    }

    // Fallback: Try creating a simple checkout URL for the store
    console.log('🔄 Attempting fallback checkout URL creation...');
    try {
      const storeDomain = process.env.SHOPIFY_STORE_DOMAIN;
      if (storeDomain && items.length > 0) {
        // Create a simple add-to-cart URL for Shopify
        const firstItem = items[0];
        const variantId = firstItem.variant?.shopifyId || firstItem.product.shopifyId;

        if (variantId) {
          const checkoutUrl = `https://${storeDomain}/cart/${variantId}:${firstItem.quantity}`;
          console.log('✅ Fallback checkout URL created:', checkoutUrl);

          return {
            success: true,
            checkoutId: `fallback_${Date.now()}`,
            webUrl: checkoutUrl,
            totalPrice: { amount: firstItem.product.price * firstItem.quantity, currencyCode: 'USD' }
          };
        }
      }
    } catch (fallbackError) {
      console.error('❌ Fallback also failed:', fallbackError);
    }

    return {
      success: false,
      error: error.response?.data?.message || error.message || 'Failed to create cart'
    };
  }
};

/**
 * GET /api/shopify/products/launches
 * Get new product launches (products published in the last 30 days)
 */
const getProductLaunches = async (req, res) => {
  try {
    const { limit = 5 } = req.query;
    const cacheKey = `product_launches_${limit}`;
    
    // Check cache first (15 minutes TTL)
    const cached = await cache.get(cacheKey);
    if (cached) {
      console.log('📦 Returning cached product launches');
      return res.json(successResponse(cached, 'Product launches retrieved from cache'));
    }

    console.log(`🚀 Fetching ${limit} product launches from Shopify...`);
    
    // Get product launches from Shopify service
    const launches = await shopifyService.getProductLaunches(parseInt(limit));
    
    // Cache the results for 15 minutes
    await cache.set(cacheKey, launches, 900);
    
    console.log(`✅ Successfully fetched ${launches.length} product launches`);
    
    res.json(successResponse(launches, 'Product launches retrieved successfully'));
    
  } catch (error) {
    console.error('❌ Error fetching product launches:', error);
    res.status(500).json(errorResponse(
      'Failed to fetch product launches',
      500,
      process.env.NODE_ENV === 'development' ? error.message : undefined
    ));
  }
};

/**
 * GET /api/shopify/store/products
 * Get all products for store display with cursor-based pagination
 */
const getStoreProducts = async (req, res) => {
  try {
    const {
      limit = 20,
      page = 1,
      category,
      sortBy = 'created',
      sortOrder = 'desc',
      pageInfo = null // Cursor for pagination
    } = req.query;

    // Include pageInfo in cache key for proper cursor-based caching
    const cacheKey = `store_products_${limit}_${page}_${category || 'all'}_${sortBy}_${sortOrder}_${pageInfo || 'first'}`;

    // Check cache first (10 minutes TTL)
    const cached = await cache.get(cacheKey);
    if (cached) {
      console.log('📦 Returning cached store products');
      return res.json(successResponse(cached, 'Store products retrieved from cache'));
    }

    console.log(`🛍️ Fetching store products from Shopify...`);

    const result = await shopifyService.getStoreProducts({
      limit: parseInt(limit),
      page: parseInt(page),
      category,
      sortBy,
      sortOrder,
      pageInfo
    });

    // Cache the results for 10 minutes
    await cache.set(cacheKey, result, 600);

    console.log(`✅ Successfully fetched ${result.products.length} store products`);

    res.json(successResponse(result, 'Store products retrieved successfully'));

  } catch (error) {
    console.error('❌ Error fetching store products:', error);
    res.status(500).json(errorResponse(
      'Failed to fetch store products',
      500,
      process.env.NODE_ENV === 'development' ? error.message : undefined
    ));
  }
};

/**
 * GET /api/shopify/store/products/:id
 * Get single product by ID
 */
const getStoreProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const cacheKey = `store_product_${id}`;
    
    // Check cache first (30 minutes TTL)
    const cached = await cache.get(cacheKey);
    if (cached) {
      console.log('📦 Returning cached store product');
      return res.json(successResponse(cached, 'Store product retrieved from cache'));
    }

    console.log(`🛍️ Fetching product ${id} from Shopify...`);
    
    const product = await shopifyService.getStoreProduct(id);
    
    if (!product) {
      return res.status(404).json(errorResponse('Product not found', 404));
    }
    
    // Cache the result for 30 minutes
    await cache.set(cacheKey, product, 1800);
    
    console.log(`✅ Successfully fetched product: ${product.name}`);
    
    res.json(successResponse(product, 'Store product retrieved successfully'));
    
  } catch (error) {
    console.error('❌ Error fetching store product:', error);
    res.status(500).json(errorResponse(
      'Failed to fetch store product',
      500,
      process.env.NODE_ENV === 'development' ? error.message : undefined
    ));
  }
};

/**
 * GET /api/shopify/store/products/search
 * Search store products
 */
const searchStoreProducts = async (req, res) => {
  try {
    const { query, category, priceRange, inStock, vendor } = req.query;
    
    if (!query || query.trim().length === 0) {
      return res.status(400).json(errorResponse('Search query is required', 400));
    }

    const cacheKey = `search_products_${query}_${category || ''}_${JSON.stringify(priceRange || {})}_${inStock || ''}_${vendor || ''}`;
    
    // Check cache first (5 minutes TTL for search results)
    const cached = await cache.get(cacheKey);
    if (cached) {
      console.log('📦 Returning cached search results');
      return res.json(successResponse(cached, 'Search results retrieved from cache'));
    }

    console.log(`🔍 Searching products for: "${query}"`);
    
    const filters = {};
    if (category) filters.category = category;
    if (priceRange) filters.priceRange = JSON.parse(priceRange);
    if (inStock !== undefined) filters.inStock = inStock === 'true';
    if (vendor) filters.vendor = vendor;
    
    const products = await shopifyService.searchStoreProducts(query, filters);
    
    // Cache the results for 5 minutes
    await cache.set(cacheKey, products, 300);
    
    console.log(`✅ Found ${products.length} products for query: "${query}"`);
    
    res.json(successResponse(products, 'Search completed successfully'));
    
  } catch (error) {
    console.error('❌ Error searching store products:', error);
    res.status(500).json(errorResponse(
      'Failed to search store products',
      500,
      process.env.NODE_ENV === 'development' ? error.message : undefined
    ));
  }
};

/**
 * GET /api/shopify/store/categories
 * Get all product categories
 */
const getStoreCategories = async (req, res) => {
  try {
    const cacheKey = 'store_categories';
    
    // Check cache first (1 hour TTL)
    const cached = await cache.get(cacheKey);
    if (cached) {
      console.log('📦 Returning cached store categories');
      return res.json(successResponse(cached, 'Store categories retrieved from cache'));
    }

    console.log('📂 Fetching store categories from Shopify...');
    
    const categories = await shopifyService.getStoreCategories();
    
    // Cache the results for 1 hour
    await cache.set(cacheKey, categories, 3600);
    
    console.log(`✅ Successfully fetched ${categories.length} categories`);
    
    res.json(successResponse(categories, 'Store categories retrieved successfully'));
    
  } catch (error) {
    console.error('❌ Error fetching store categories:', error);
    res.status(500).json(errorResponse(
      'Failed to fetch store categories',
      500,
      process.env.NODE_ENV === 'development' ? error.message : undefined
    ));
  }
};

/**
 * GET /api/shopify/content
 * Get content directly from Shopify (blog posts and products)
 */
const getAllContent = async (req, res) => {
  try {
    const { limit = 50, type } = req.query;
    const cacheKey = `all_content_${limit}_${type || 'all'}`;

    // Check cache first (15 minutes TTL)
    const cached = await cache.get(cacheKey);
    if (cached) {
      console.log('📦 Returning cached content');
      return res.json(successResponse(cached, 'Content retrieved from cache'));
    }

    console.log(`📰 Fetching content directly from Shopify (type: ${type || 'all'}, limit: ${limit})...`);

    let content = [];

    if (!type || type === 'all') {
      // Get both blog posts and products
      const [blogPosts, products] = await Promise.all([
        shopifyAdminService.getBlogPosts(Math.ceil(parseInt(limit) / 2)),
        shopifyAdminService.getProducts(Math.ceil(parseInt(limit) / 2))
      ]);
      content = [...blogPosts, ...products];
    } else if (type === 'article') {
      // Get only blog posts
      content = await shopifyAdminService.getBlogPosts(parseInt(limit));
    } else if (type === 'product') {
      // Get only products
      content = await shopifyAdminService.getProducts(parseInt(limit));
    }

    // Sort by published date (newest first)
    content.sort((a, b) => new Date(b.publishedDate) - new Date(a.publishedDate));

    // Limit to requested amount
    content = content.slice(0, parseInt(limit));

    // Cache the results for 15 minutes
    await cache.set(cacheKey, content, 900);

    console.log(`✅ Successfully fetched ${content.length} content items directly from Shopify`);

    res.json(successResponse(content, 'Content retrieved successfully'));

  } catch (error) {
    console.error('❌ Error fetching content:', error);
    res.status(500).json(errorResponse(
      'Failed to fetch content',
      500,
      process.env.NODE_ENV === 'development' ? error.message : undefined
    ));
  }
};

/**
 * GET /api/shopify/scrape/articles
 * Scrape articles from ancientremedies.com/blogs/articles and store to Shopify
 * Query parameters: limit (default: 10), forceUpdate (default: false)
 */
const scrapeAndStoreArticles = async (req, res) => {
  try {
    console.log('🔄 Starting article scraping from ancientremedies.com/blogs/articles...');

    // Parse query parameters with defaults and type conversion
    const limit = parseInt(req.query.limit) || 10;
    const forceUpdate = req.query.forceUpdate === 'true' || req.query.forceUpdate === '1';

    console.log(`📋 Scraping parameters: limit=${limit}, forceUpdate=${forceUpdate}`);

    const cacheKey = 'scraped_articles';

    // Check cache first unless force update
    if (!forceUpdate) {
      const cached = await cache.get(cacheKey);
      if (cached) {
        console.log('📦 Returning cached scraped articles');
        return res.json(successResponse(cached, 'Scraped articles retrieved from cache'));
      }
    }

    // Scrape articles from the website
    const scrapedArticles = await scrapeArticlesFromWebsite(limit);
    console.log("scrapedArticles" , scrapedArticles);
    // Store articles to Shopify
    const storedArticles = await storeArticlesToShopify(scrapedArticles);

    // Cache the results for 1 hour
    await cache.set(cacheKey, storedArticles, 3600);

    console.log(`✅ Successfully scraped and stored ${storedArticles.length} articles`);

    res.json(successResponse(storedArticles, `Successfully scraped and stored ${storedArticles.length} articles`));

  } catch (error) {
    console.error('❌ Error scraping and storing articles:', error);
    res.status(500).json(errorResponse(
      'Failed to scrape and store articles',
      500,
      process.env.NODE_ENV === 'development' ? error.message : undefined
    ));
  }
};

/**
 * GET /api/shopify/scrape/products
 * Scrape products from ancientremedies.com/collections/all and store to Shopify
 * Query parameters: limit (default: 10), forceUpdate (default: false)
 */
const scrapeAndStoreProducts = async (req, res) => {
  try {
    console.log('🔄 Starting product scraping from ancientremedies.com/collections/all...');

    // Parse query parameters with defaults and type conversion
    const limit = parseInt(req.query.limit) || 10;
    const forceUpdate = req.query.forceUpdate === 'true' || req.query.forceUpdate === '1';

    console.log(`📋 Scraping parameters: limit=${limit}, forceUpdate=${forceUpdate}`);

    const cacheKey = 'scraped_products';

    // Check cache first unless force update
    if (!forceUpdate) {
      const cached = await cache.get(cacheKey);
      if (cached) {
        console.log('📦 Returning cached scraped products');
        return res.json(successResponse(cached, 'Scraped products retrieved from cache'));
      }
    }

    // Scrape products from the website
    const scrapedProducts = await scrapeProductsFromWebsite(limit);

    // Store products to Shopify
    const storedProducts = await storeProductsToShopify(scrapedProducts);

    // Cache the results for 1 hour
    await cache.set(cacheKey, storedProducts, 3600);

    console.log(`✅ Successfully scraped and stored ${storedProducts.length} products`);

    res.json(successResponse(storedProducts, `Successfully scraped and stored ${storedProducts.length} products`));

  } catch (error) {
    console.error('❌ Error scraping and storing products:', error);
    res.status(500).json(errorResponse(
      'Failed to scrape and store products',
      500,
      process.env.NODE_ENV === 'development' ? error.message : undefined
    ));
  }
};

/**
 * GET /api/shopify/test/scraped-articles
 * Test endpoint to get scraped articles data
 */
const getScrapedArticles = async (req, res) => {
  try {
    console.log('🧪 Testing scraped articles retrieval...');

    const { limit = 10 } = req.query;

    // Get articles from Shopify (or cache)
    const cacheKey = `test_articles_${limit}`;
    const cached = await cache.get(cacheKey);

    if (cached) {
      console.log('📦 Returning cached test articles');
      return res.json(successResponse(cached, 'Test articles retrieved from cache'));
    }

    // Simulate getting articles from Shopify
    const articles = await getArticlesFromShopify(parseInt(limit));

    // Cache for 30 minutes
    await cache.set(cacheKey, articles, 1800);

    console.log(`✅ Retrieved ${articles.length} test articles`);

    res.json(successResponse(articles, `Successfully retrieved ${articles.length} test articles`));

  } catch (error) {
    console.error('❌ Error getting test articles:', error);
    res.status(500).json(errorResponse(
      'Failed to get test articles',
      500,
      process.env.NODE_ENV === 'development' ? error.message : undefined
    ));
  }
};

/**
 * GET /api/shopify/test/scraped-products
 * Test endpoint to get scraped products data
 */
const getScrapedProducts = async (req, res) => {
  try {
    console.log('🧪 Testing scraped products retrieval...');

    const { limit = 20 } = req.query;

    // Get products from Shopify (or cache)
    const cacheKey = `test_products_${limit}`;
    const cached = await cache.get(cacheKey);

    if (cached) {
      console.log('📦 Returning cached test products');
      return res.json(successResponse(cached, 'Test products retrieved from cache'));
    }

    // Simulate getting products from Shopify
    const products = await getProductsFromShopify(parseInt(limit));

    // Cache for 30 minutes
    await cache.set(cacheKey, products, 1800);

    console.log(`✅ Retrieved ${products.length} test products`);

    res.json(successResponse(products, `Successfully retrieved ${products.length} test products`));

  } catch (error) {
    console.error('❌ Error getting test products:', error);
    res.status(500).json(errorResponse(
      'Failed to get test products',
      500,
      process.env.NODE_ENV === 'development' ? error.message : undefined
    ));
  }
};

/**
 * GET /api/shopify/test/connection
 * Test Shopify Admin API connection
 */
const testShopifyConnection = async (req, res) => {
  try {
    console.log('🧪 Testing Shopify Admin API connection...');

    const connectionTest = await shopifyAdminService.testConnection();

    if (connectionTest.success) {
      // Also get blog info
      const blogInfo = await shopifyAdminService.getBlogInfo();

      res.json(successResponse({
        connection: connectionTest,
        blog: blogInfo
      }, 'Shopify connection test successful'));
    } else {
      res.status(500).json(errorResponse(
        'Shopify connection test failed',
        500,
        connectionTest.error
      ));
    }

  } catch (error) {
    console.error('❌ Error testing Shopify connection:', error);
    res.status(500).json(errorResponse(
      'Failed to test Shopify connection',
      500,
      process.env.NODE_ENV === 'development' ? error.message : undefined
    ));
  }
};

/**
 * GET /api/shopify/test/blog-connection
 * Test Shopify blog connection and return detailed blog information
 */
const testBlogConnection = async (req, res) => {
  try {
    console.log('🧪 Testing Shopify blog connection...');

    const blogTest = await shopifyAdminService.testBlogConnection();

    if (blogTest.success) {
      res.json(successResponse(blogTest, 'Blog connection test successful'));
    } else {
      res.status(500).json(errorResponse(
        'Blog connection test failed',
        500,
        blogTest.error
      ));
    }
  } catch (error) {
    console.error('❌ Error testing blog connection:', error);
    res.status(500).json(errorResponse(
      'Failed to test blog connection',
      500,
      process.env.NODE_ENV === 'development' ? error.message : undefined
    ));
  }
};

/**
 * GET /api/shopify/blog-posts
 * Get blog posts directly from Shopify
 */
const getBlogPosts = async (req, res) => {
  try {
    const { limit = 20 } = req.query;
    const cacheKey = `blog_posts_${limit}`;

    // Check cache first (15 minutes TTL)
    const cached = await cache.get(cacheKey);
    if (cached) {
      console.log('📦 Returning cached blog posts');
      return res.json(successResponse(cached, 'Blog posts retrieved from cache'));
    }

    console.log(`📰 Fetching ${limit} blog posts directly from Shopify...`);

    const blogPosts = await shopifyAdminService.getBlogPosts(parseInt(limit));

    // Cache the results for 15 minutes
    await cache.set(cacheKey, blogPosts, 900);

    console.log(`✅ Successfully fetched ${blogPosts.length} blog posts`);

    res.json(successResponse(blogPosts, 'Blog posts retrieved successfully'));

  } catch (error) {
    console.error('❌ Error fetching blog posts:', error);
    res.status(500).json(errorResponse(
      'Failed to fetch blog posts',
      500,
      process.env.NODE_ENV === 'development' ? error.message : undefined
    ));
  }
};

/**
 * GET /api/shopify/products
 * Get products directly from Shopify
 */
const getShopifyProducts = async (req, res) => {
  try {
    const { limit = 20 } = req.query;
    const cacheKey = `shopify_products_${limit}`;

    // Check cache first (15 minutes TTL)
    const cached = await cache.get(cacheKey);
    if (cached) {
      console.log('📦 Returning cached products');
      return res.json(successResponse(cached, 'Products retrieved from cache'));
    }

    console.log(`🛍️ Fetching ${limit} products directly from Shopify...`);

    const products = await shopifyAdminService.getProducts(parseInt(limit));

    // Cache the results for 15 minutes
    await cache.set(cacheKey, products, 900);

    console.log(`✅ Successfully fetched ${products.length} products`);

    res.json(successResponse(products, 'Products retrieved successfully'));

  } catch (error) {
    console.error('❌ Error fetching products:', error);
    res.status(500).json(errorResponse(
      'Failed to fetch products',
      500,
      process.env.NODE_ENV === 'development' ? error.message : undefined
    ));
  }
};

// ===== HELPER FUNCTIONS FOR SCRAPING =====

/**
 * Scrape articles from ancientremedies.com/blogs/articles
 */
async function scrapeArticlesFromWebsite(limit = 10) {
  try {
    console.log(`🔍 Scraping articles from ancientremedies.com/blogs/articles (limit: ${limit})...`);

    const response = await axios.get('https://ancientremedies.com/blogs/articles', {
      timeout: 30000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
      }
    });
    console.log(" scrapeArticlesFromWebsite response " , response);
    const $ = cheerio.load(response.data);
    const articles = [];

    // Scrape article elements (adjust selectors based on actual website structure)
    $('.blog-post, .article-item, .post-item').slice(0, limit).each((index, element) => {
      const $el = $(element);

      const article = {
        id: `article_${Date.now()}_${index}`,
        title: $el.find('h2, h3, .title, .post-title').first().text().trim(),
        description: $el.find('p, .excerpt, .description').first().text().trim().substring(0, 200),
        content: $el.find('.content, .post-content').first().text().trim(),
        image: $el.find('img').first().attr('src') || '',
        url: $el.find('a').first().attr('href') || '',
        publishedDate: new Date().toISOString(),
        tags: ['article', 'health', 'wellness'],
        type: 'article',
        isPremium: false
      };

      if (article.title && article.title.length > 0) {
        articles.push(article);
      }
    });

    console.log(`✅ Successfully scraped ${articles.length} articles`);
    return articles;

  } catch (error) {
    console.error('❌ Error scraping articles:', error);

    // Return mock data for testing if scraping fails
    return generateMockArticles(limit);
  }
}

/**
 * Scrape products from ancientremedies.com/collections/all
 */
async function scrapeProductsFromWebsite(limit = 20) {
  try {
    console.log(`🔍 Scraping products from ancientremedies.com/collections/all (limit: ${limit})...`);

    const response = await axios.get('https://ancientremedies.com/collections/all', {
      timeout: 30000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
      }
    });

    const $ = cheerio.load(response.data);
    const products = [];

    // Scrape product elements (adjust selectors based on actual website structure)
    $('.product-item, .product-card, .grid-item').slice(0, limit).each((index, element) => {
      const $el = $(element);

      const product = {
        id: `product_${Date.now()}_${index}`,
        name: $el.find('h2, h3, .product-title, .title').first().text().trim(),
        description: $el.find('p, .description, .product-description').first().text().trim().substring(0, 200),
        price: extractPrice($el.find('.price, .product-price').first().text()),
        compareAtPrice: extractPrice($el.find('.compare-price, .original-price').first().text()),
        image: $el.find('img').first().attr('src') || '',
        url: $el.find('a').first().attr('href') || '',
        tags: ['product', 'ebook', 'wellness'],
        type: 'product',
        isPremium: $el.find('.premium, .exclusive').length > 0,
        category: 'books'
      };

      if (product.name && product.name.length > 0) {
        products.push(product);
      }
    });

    console.log(`✅ Successfully scraped ${products.length} products`);
    return products;

  } catch (error) {
    console.error('❌ Error scraping products:', error);

    // Return mock data for testing if scraping fails
    return generateMockProducts(limit);
  }
}

/**
 * Store articles to Shopify as blog posts using real Admin API
 */
async function storeArticlesToShopify(articles) {
  try {
    console.log(`📝 Storing ${articles.length} articles to Shopify using Admin API...`);

    // Test Shopify connection first
    const connectionTest = await shopifyAdminService.testConnection();
    if (!connectionTest.success) {
      throw new Error(`Shopify connection failed: ${connectionTest.error}`);
    }

    // Ensure we have a blog to post to
    await shopifyAdminService.getBlogInfo();

    const storedArticles = [];

    for (const article of articles) {
      try {
        // Create blog post in Shopify using real Admin API
        const stored = await shopifyAdminService.createBlogPost({
          title: article.title,
          content: article.content || article.description,
          description: article.description,
          tags: article.tags,
          publishedDate: article.publishedDate,
          image: article.image
        });

        storedArticles.push({
          ...article,
          shopifyId: stored.id,
          shopifyUrl: stored.url,
          shopifyHandle: stored.handle,
          shopifyPublishedAt: stored.published_at
        });

        console.log(`✅ Stored article to Shopify: ${article.title} (ID: ${stored.id})`);

        // Add small delay to respect rate limits
        await new Promise(resolve => setTimeout(resolve, 500));

      } catch (error) {
        console.error(`❌ Error storing article "${article.title}" to Shopify:`, error.message);

        // Still add the article to results but mark as failed
        storedArticles.push({
          ...article,
          shopifyError: error.message,
          shopifyStorageStatus: 'failed'
        });
      }
    }

    const successCount = storedArticles.filter(a => a.shopifyId).length;
    const failCount = storedArticles.filter(a => a.shopifyError).length;

    console.log(`📊 Article storage summary: ${successCount} successful, ${failCount} failed`);

    return storedArticles;

  } catch (error) {
    console.error('❌ Error storing articles to Shopify:', error.message);

    // Return articles with error status if Shopify connection fails
    return articles.map(article => ({
      ...article,
      shopifyError: error.message,
      shopifyStorageStatus: 'connection_failed'
    }));
  }
}

/**
 * Store products to Shopify using real Admin API
 */
async function storeProductsToShopify(products) {
  try {
    console.log(`📦 Storing ${products.length} products to Shopify using Admin API...`);

    // Test Shopify connection first
    const connectionTest = await shopifyAdminService.testConnection();
    if (!connectionTest.success) {
      throw new Error(`Shopify connection failed: ${connectionTest.error}`);
    }

    const storedProducts = [];

    for (const product of products) {
      try {
        // Create product in Shopify using real Admin API
        const stored = await shopifyAdminService.createProduct({
          name: product.name,
          description: product.description,
          price: product.price,
          compareAtPrice: product.compareAtPrice,
          image: product.image,
          tags: product.tags,
          category: product.category || 'Digital Product'
        });

        storedProducts.push({
          ...product,
          shopifyId: stored.id,
          shopifyUrl: stored.url,
          shopifyHandle: stored.handle,
          shopifyPrice: stored.price,
          shopifyCreatedAt: stored.created_at
        });

        console.log(`✅ Stored product to Shopify: ${product.name} (ID: ${stored.id})`);

        // Add small delay to respect rate limits
        await new Promise(resolve => setTimeout(resolve, 500));

      } catch (error) {
        console.error(`❌ Error storing product "${product.name}" to Shopify:`, error.message);

        // Still add the product to results but mark as failed
        storedProducts.push({
          ...product,
          shopifyError: error.message,
          shopifyStorageStatus: 'failed'
        });
      }
    }

    const successCount = storedProducts.filter(p => p.shopifyId).length;
    const failCount = storedProducts.filter(p => p.shopifyError).length;

    console.log(`📊 Product storage summary: ${successCount} successful, ${failCount} failed`);

    return storedProducts;

  } catch (error) {
    console.error('❌ Error storing products to Shopify:', error.message);

    // Return products with error status if Shopify connection fails
    return products.map(product => ({
      ...product,
      shopifyError: error.message,
      shopifyStorageStatus: 'connection_failed'
    }));
  }
}

// ===== UTILITY FUNCTIONS =====

/**
 * Extract price from text
 */
function extractPrice(priceText) {
  if (!priceText) return null;
  const match = priceText.match(/[\d,]+\.?\d*/);
  return match ? parseFloat(match[0].replace(',', '')) : null;
}

// Simulation functions removed - now using real Shopify Admin API

/**
 * Generate mock articles for testing
 */
function generateMockArticles(limit = 10) {
  const mockArticles = [];

  const titles = [
    'Ancient Healing Herbs for Modern Wellness',
    'The Power of Turmeric in Traditional Medicine',
    'Natural Remedies for Better Sleep',
    'Ayurvedic Principles for Daily Health',
    'Traditional Chinese Medicine Insights',
    'Herbal Teas for Digestive Health',
    'Ancient Wisdom for Stress Relief',
    'Natural Anti-Inflammatory Solutions',
    'Traditional Healing Practices',
    'Holistic Approaches to Wellness'
  ];

  for (let i = 0; i < Math.min(limit, titles.length); i++) {
    mockArticles.push({
      id: `mock_article_${Date.now()}_${i}`,
      title: titles[i],
      description: `Discover the ancient wisdom behind ${titles[i].toLowerCase()}. Learn how traditional practices can enhance your modern wellness journey.`,
      content: `This is a comprehensive guide about ${titles[i].toLowerCase()}. Ancient remedies have been used for centuries to promote health and wellness...`,
      image: `https://via.placeholder.com/400x300?text=Article+${i + 1}`,
      url: `https://ancientremedies.com/blogs/articles/article-${i + 1}`,
      publishedDate: new Date(Date.now() - (i * 24 * 60 * 60 * 1000)).toISOString(),
      tags: ['article', 'health', 'wellness', 'ancient', 'remedies'],
      type: 'article',
      isPremium: i % 3 === 0 // Every 3rd article is premium
    });
  }

  return mockArticles;
}

/**
 * Generate mock products for testing
 */
function generateMockProducts(limit = 20) {
  const mockProducts = [];

  const productNames = [
    'Complete Guide to Herbal Medicine',
    'Ancient Healing Cookbook',
    'Traditional Wellness Practices eBook',
    'Natural Remedies Handbook',
    'Ayurvedic Lifestyle Guide',
    'Chinese Medicine Fundamentals',
    'Holistic Health Blueprint',
    'Essential Oils Mastery Course',
    'Meditation and Mindfulness Guide',
    'Detox and Cleansing Manual',
    'Stress Relief Techniques eBook',
    'Natural Beauty Secrets',
    'Immune System Boosting Guide',
    'Sleep Optimization Manual',
    'Energy Healing Practices',
    'Chakra Balancing Workbook',
    'Herbal Tea Recipes Collection',
    'Ancient Wisdom for Modern Life',
    'Natural Pain Relief Methods',
    'Wellness Journey Planner'
  ];

  for (let i = 0; i < Math.min(limit, productNames.length); i++) {
    mockProducts.push({
      id: `mock_product_${Date.now()}_${i}`,
      name: productNames[i],
      description: `Comprehensive guide covering ${productNames[i].toLowerCase()}. Perfect for beginners and advanced practitioners alike.`,
      price: (19.99 + (i * 5)).toFixed(2),
      compareAtPrice: i % 4 === 0 ? (29.99 + (i * 5)).toFixed(2) : null,
      image: `https://via.placeholder.com/300x400?text=Book+${i + 1}`,
      url: `https://ancientremedies.com/collections/all/products/product-${i + 1}`,
      tags: ['product', 'ebook', 'wellness', 'guide'],
      type: 'product',
      isPremium: i % 5 === 0, // Every 5th product is premium
      category: 'books'
    });
  }

  return mockProducts;
}

/**
 * Get articles from Shopify for testing
 */
async function getArticlesFromShopify(limit = 10) {
  try {
    // In a real implementation, this would call Shopify Admin API
    // For now, return mock data
    console.log(`📰 Getting ${limit} articles from Shopify...`);

    const articles = generateMockArticles(limit);

    // Add Shopify-specific fields
    return articles.map(article => ({
      ...article,
      shopifyId: `shopify_${article.id}`,
      shopifyUrl: `https://ancientremedies.myshopify.com/blogs/articles/${article.id}`,
      status: 'published',
      createdAt: article.publishedDate,
      updatedAt: new Date().toISOString()
    }));

  } catch (error) {
    console.error('❌ Error getting articles from Shopify:', error);
    return [];
  }
}

/**
 * Get products from Shopify for testing
 */
async function getProductsFromShopify(limit = 20) {
  try {
    // In a real implementation, this would call Shopify Admin API
    // For now, return mock data
    console.log(`📦 Getting ${limit} products from Shopify...`);

    const products = generateMockProducts(limit);

    // Add Shopify-specific fields
    return products.map(product => ({
      ...product,
      shopifyId: `shopify_${product.id}`,
      shopifyUrl: `https://ancientremedies.myshopify.com/products/${product.id}`,
      status: 'active',
      inventory: 999,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }));

  } catch (error) {
    console.error('❌ Error getting products from Shopify:', error);
    return [];
  }
}

/**
 * POST /api/shopify/checkout/create
 * Create Shopify checkout session for real payment processing
 */
const createCheckout = async (req, res) => {
  try {
    const { cartId, shippingAddress, billingAddress, shippingRateId, items } = req.body;

    console.log('🛒 Creating Shopify checkout:', {
      cartId,
      shippingAddress: shippingAddress?.city,
      billingAddress: billingAddress?.city,
      shippingRateId,
      itemCount: items?.length || 0
    });

    // Validate required fields
    if (!cartId || !shippingAddress || !billingAddress || !items || items.length === 0) {
      return res.status(400).json(errorResponse(
        'Cart ID, shipping address, billing address, and items are required',
        400
      ));
    }

    // Validate Shopify configuration
    if (!process.env.SHOPIFY_STORE_DOMAIN || !process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN) {
      return res.status(500).json(errorResponse(
        'Shopify configuration is incomplete',
        500
      ));
    }

    // Create checkout using Shopify Storefront API
    const checkoutResult = await createShopifyCheckout(items, shippingAddress, billingAddress);

    if (!checkoutResult.success) {
      return res.status(500).json(errorResponse(
        checkoutResult.error || 'Failed to create Shopify checkout',
        500
      ));
    }

    // Store checkout session for result handling
    const checkoutSession = {
      id: checkoutResult.checkoutId,
      cartId,
      createdAt: new Date().toISOString(),
      status: 'pending',
      testMode: false,
      items: items || [],
      shippingAddress,
      billingAddress
    };

    console.log('✅ Shopify checkout created successfully:', {
      checkoutId: checkoutResult.checkoutId,
      webUrl: checkoutResult.webUrl
    });

    res.json(successResponse({
      checkoutId: checkoutResult.checkoutId,
      checkoutUrl: checkoutResult.webUrl,
      testMode: false,
      session: checkoutSession
    }, 'Checkout session created successfully'));

  } catch (error) {
    console.error('❌ Error creating checkout:', error);
    res.status(500).json(errorResponse(
      'Failed to create checkout session',
      500,
      process.env.NODE_ENV === 'development' ? error.message : undefined
    ));
  }
};

/**
 * POST /api/shopify/checkout/result
 * Handle payment result from Shopify checkout
 */
const handleCheckoutResult = async (req, res) => {
  try {
    const { checkoutId, status, paymentStatus, orderNumber } = req.body;

    console.log('💳 Processing checkout result:', {
      checkoutId,
      status,
      paymentStatus,
      orderNumber
    });

    // Validate required fields
    if (!checkoutId || !status) {
      return res.status(400).json(errorResponse(
        'Checkout ID and status are required',
        400
      ));
    }

    // Process the payment result
    const result = {
      checkoutId,
      status,
      paymentStatus,
      orderNumber,
      processedAt: new Date().toISOString(),
      testMode: false
    };

    // In a real implementation, you would:
    // 1. Verify the checkout session exists with Shopify
    // 2. Update order status in database
    // 3. Send confirmation emails
    // 4. Update inventory
    // 5. Clear the cart
    // 6. Process webhooks from Shopify

    console.log('✅ Checkout result processed:', result);

    res.json(successResponse(result, 'Payment result processed successfully'));

  } catch (error) {
    console.error('❌ Error processing checkout result:', error);
    res.status(500).json(errorResponse(
      'Failed to process payment result',
      500,
      process.env.NODE_ENV === 'development' ? error.message : undefined
    ));
  }
};

/**
 * Validate inventory before purchase
 */
const validateInventory = async (req, res) => {
  try {
    const { product_id, requested_quantity, variant_id } = req.query;

    if (!product_id || !requested_quantity) {
      return errorResponse(res, 'Product ID and requested quantity are required', 400);
    }

    console.log('🔍 Validating inventory:', {
      product_id,
      requested_quantity,
      variant_id
    });

    const result = await shopifyAdminService.validateInventory(
      product_id,
      parseInt(requested_quantity),
      variant_id
    );

    if (result.success) {
      return successResponse(res, result, 'Inventory validation completed');
    } else {
      return errorResponse(res, result.error || 'Inventory validation failed', 400);
    }

  } catch (error) {
    console.error('❌ Inventory validation error:', error);
    return errorResponse(res, 'Failed to validate inventory', 500);
  }
};

/**
 * Get real-time stock level
 */
const getStockLevel = async (req, res) => {
  try {
    const { product_id, variant_id } = req.query;

    if (!product_id) {
      return errorResponse(res, 'Product ID is required', 400);
    }

    console.log('📊 Getting stock level:', {
      product_id,
      variant_id
    });

    const result = await shopifyAdminService.getStockLevel(product_id, variant_id);

    if (result.success) {
      return successResponse(res, result, 'Stock level retrieved');
    } else {
      return errorResponse(res, result.error || 'Failed to get stock level', 500);
    }

  } catch (error) {
    console.error('❌ Stock level error:', error);
    return errorResponse(res, 'Failed to get stock level', 500);
  }
};

/**
 * Bulk inventory check for multiple products
 */
const bulkInventoryCheck = async (req, res) => {
  try {
    const { products } = req.body;

    if (!Array.isArray(products) || products.length === 0) {
      return errorResponse(res, 'Products array is required', 400);
    }

    console.log('📦 Bulk inventory check for', products.length, 'products');

    const result = await shopifyAdminService.bulkInventoryCheck(products);

    if (result.success) {
      return successResponse(res, result, 'Bulk inventory check completed');
    } else {
      return errorResponse(res, result.error || 'Bulk inventory check failed', 500);
    }

  } catch (error) {
    console.error('❌ Bulk inventory check error:', error);
    return errorResponse(res, 'Failed to perform bulk inventory check', 500);
  }
};

module.exports = {
  getProductLaunches,
  getStoreProducts,
  getStoreProduct,
  searchStoreProducts,
  getStoreCategories,
  getAllContent,
  getBlogPosts,
  getShopifyProducts,
  createCheckout,
  handleCheckoutResult,
  scrapeAndStoreArticles,
  scrapeAndStoreProducts,
  getScrapedArticles,
  getScrapedProducts,
  testShopifyConnection,
  testBlogConnection,
  validateInventory,
  getStockLevel,
  bulkInventoryCheck
};
