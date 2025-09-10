const { shopifyApi, LATEST_API_VERSION } = require('@shopify/shopify-api');
const { restResources } = require('@shopify/shopify-api/rest/admin/2023-10');
const NodeAdapter = require('@shopify/shopify-api/adapters/node');
const axios = require('axios');

/**
 * Shopify Admin API Service
 * 
 * This service handles all interactions with the Shopify Admin API
 * for creating blog posts, products, and managing store content.
 */

class ShopifyAdminService {
  constructor() {
    this.shopifyDomain = process.env.SHOPIFY_STORE_DOMAIN;
    this.accessToken = process.env.SHOPIFY_ADMIN_ACCESS_TOKEN;
    this.blogId = process.env.SHOPIFY_BLOG_ID;

    // API Version Configuration with fallback hierarchy
    this.apiVersion = process.env.SHOPIFY_API_VERSION || this.getRecommendedApiVersion();

    console.log(`🔧 Using Shopify API version: ${this.apiVersion}`);

    // Initialize real Shopify API connection
    if (this.shopifyDomain && this.accessToken) {
      try {
        // Validate required environment variables
        const configValid = this.validateConfig();

        if (configValid) {
          console.log('✅ Shopify Admin API configuration validated');
          console.log(`🏪 Store: ${this.shopifyDomain}`);
          console.log(`🔧 API Version: ${this.apiVersion}`);
          this.testMode = false;

          // Initialize Shopify API
          this.initializeShopifyApi();
        } else {
          console.warn('⚠️ Invalid Shopify configuration, running in test mode');
          this.testMode = true;
        }
      } catch (error) {
        console.warn('⚠️ Shopify API initialization failed, running in test mode:', error.message);
        this.testMode = true;
      }
    } else {
      console.warn('⚠️ Shopify credentials not found, running in test mode');
      console.warn('Set SHOPIFY_STORE_DOMAIN and SHOPIFY_ADMIN_ACCESS_TOKEN in your .env file');
      this.testMode = true;
    }
  }

  /**
   * Get recommended API version based on current date and compatibility
   */
  getRecommendedApiVersion() {
    const currentYear = new Date().getFullYear();
    const currentMonth = new Date().getMonth() + 1; // 0-based to 1-based

    // Shopify releases new API versions quarterly (January, April, July, October)
    // Use the most recent stable version
    if (currentYear >= 2025) {
      return '2025-01'; // Latest stable for 2025
    } else if (currentYear === 2024) {
      return currentMonth >= 10 ? '2024-10' : '2024-07';
    } else {
      return '2023-10'; // Safe fallback for older years
    }
  }

  /**
   * Validate required configuration
   */
  validateConfig() {
    const required = [
      'SHOPIFY_STORE_DOMAIN',
      'SHOPIFY_ADMIN_ACCESS_TOKEN'
    ];

    const missing = required.filter(key => !process.env[key]);

    if (missing.length > 0) {
      console.warn('⚠️ Missing Shopify environment variables:', missing);
      console.warn('Add these to your .env file for full functionality:');
      missing.forEach(key => {
        console.warn(`   ${key}=your_value_here`);
      });
      return false;
    }

    console.log('✅ Shopify Admin API configuration validated');
    return true;
  }

  /**
   * Initialize Shopify API client
   */
  initializeShopifyApi() {
    try {
      this.shopify = shopifyApi({
        apiKey: process.env.SHOPIFY_API_KEY || 'not-needed-for-admin-api',
        apiSecretKey: process.env.SHOPIFY_API_SECRET || 'not-needed-for-admin-api',
        scopes: ['read_products', 'write_products', 'read_content', 'write_content'],
        hostName: process.env.SHOPIFY_APP_URL || 'localhost',
        apiVersion: LATEST_API_VERSION,
        isEmbeddedApp: false,
        adapters: NodeAdapter,
        restResources,
      });

      console.log('✅ Shopify API client initialized');
    } catch (error) {
      console.error('❌ Error initializing Shopify API:', error);
      console.warn('⚠️ Falling back to test mode');
      this.testMode = true;
    }
  }

  /**
   * Create a blog post in Shopify
   */
  async createBlogPost(articleData) {
    try {
      console.log(`📝 Creating blog post: ${articleData.title}`);

      // If in test mode, return mock response
      if (this.testMode) {
        console.log('⚠️ Test mode - simulating blog post creation');
        return {
          id: Math.floor(Math.random() * 1000000),
          title: articleData.title,
          handle: articleData.title.toLowerCase().replace(/[^a-z0-9]/g, '-'),
          published_at: new Date().toISOString(),
          url: `https://test-store.myshopify.com/blogs/articles/${articleData.title.toLowerCase().replace(/[^a-z0-9]/g, '-')}`,
          testMode: true
        };
      }

      const blogPostData = {
        title: articleData.title,
        content: articleData.content || articleData.description,
        summary: articleData.description,
        tags: Array.isArray(articleData.tags) ? articleData.tags.join(', ') : articleData.tags || '',
        published: true,
        published_at: articleData.publishedDate || new Date().toISOString(),
        author: 'Ancient Remedies',
        blog_id: this.blogId
      };

      // Use REST API to create blog post
      const response = await this.makeShopifyRequest(
        'POST',
        `/admin/api/${this.apiVersion}/blogs/${this.blogId}/articles.json`,
        {
          article: blogPostData
        }
      );

      if (response.article) {
        console.log(`✅ Blog post created successfully: ${response.article.id}`);
        return {
          id: response.article.id,
          title: response.article.title,
          url: `https://${this.shopifyDomain}/blogs/${response.article.blog_id}/articles/${response.article.handle}`,
          handle: response.article.handle,
          published_at: response.article.published_at,
          shopifyData: response.article
        };
      } else {
        throw new Error('No article data returned from Shopify');
      }

    } catch (error) {
      console.error(`❌ Error creating blog post "${articleData.title}":`, error.message);
      throw error;
    }
  }

  /**
   * Create a product in Shopify
   */
  async createProduct(productData) {
    try {
      console.log(`📦 Creating product: ${productData.name}`);

      // If in test mode, return mock response
      if (this.testMode) {
        console.log('⚠️ Test mode - simulating product creation');
        return {
          id: Math.floor(Math.random() * 1000000),
          title: productData.name,
          handle: productData.name.toLowerCase().replace(/[^a-z0-9]/g, '-'),
          created_at: new Date().toISOString(),
          url: `https://test-store.myshopify.com/products/${productData.name.toLowerCase().replace(/[^a-z0-9]/g, '-')}`,
          price: productData.price || '29.99',
          testMode: true
        };
      }

      const shopifyProductData = {
        title: productData.name,
        body_html: productData.description,
        product_type: productData.category || 'Digital Product',
        vendor: 'Ancient Remedies',
        tags: Array.isArray(productData.tags) ? productData.tags.join(', ') : productData.tags || '',
        published: true,
        status: 'active',
        variants: [{
          price: productData.price || '29.99',
          compare_at_price: productData.compareAtPrice || null,
          inventory_management: null,
          inventory_policy: 'continue',
          fulfillment_service: 'manual',
          requires_shipping: false,
          taxable: true,
          weight: 0,
          weight_unit: 'lb'
        }],
        images: productData.image ? [{
          src: productData.image,
          alt: productData.name
        }] : [],
        options: [{
          name: 'Title',
          values: ['Default Title']
        }]
      };

      // Use REST API to create product
      const response = await this.makeShopifyRequest(
        'POST',
        `/admin/api/${this.apiVersion}/products.json`,
        {
          product: shopifyProductData
        }
      );

      if (response.product) {
        console.log(`✅ Product created successfully: ${response.product.id}`);
        return {
          id: response.product.id,
          title: response.product.title,
          url: `https://${this.shopifyDomain}/products/${response.product.handle}`,
          handle: response.product.handle,
          price: response.product.variants[0]?.price,
          created_at: response.product.created_at,
          shopifyData: response.product
        };
      } else {
        throw new Error('No product data returned from Shopify');
      }

    } catch (error) {
      console.error(`❌ Error creating product "${productData.name}":`, error.message);
      throw error;
    }
  }

  /**
   * Get blog information
   */
  async getBlogInfo() {
    try {
      if (this.testMode) {
        return {
          id: 12345,
          title: 'Test Blog',
          handle: 'test-blog'
        };
      }

      if (!this.blogId) {
        // Get all blogs if no specific blog ID is configured
        const response = await this.makeShopifyRequest(
          'GET',
          `/admin/api/${this.apiVersion}/blogs.json`
        );

        if (response.blogs && response.blogs.length > 0) {
          const blog = response.blogs[0]; // Use first blog
          this.blogId = blog.id;
          console.log(`📰 Using blog: ${blog.title} (ID: ${blog.id})`);
          return blog;
        } else {
          throw new Error('No blogs found in Shopify store');
        }
      } else {
        // Get specific blog
        const response = await this.makeShopifyRequest(
          'GET',
          `/admin/api/${this.apiVersion}/blogs/${this.blogId}.json`
        );

        if (response.blog) {
          console.log(`📰 Blog found: ${response.blog.title} (ID: ${response.blog.id})`);
          return response.blog;
        } else {
          throw new Error(`Blog with ID ${this.blogId} not found`);
        }
      }
    } catch (error) {
      console.error('❌ Error getting blog info:', error.message);
      throw error;
    }
  }

  /**
   * Get existing blog posts from Shopify (optimized)
   */
  async getBlogPosts(limit = 10) {
    try {
      console.log(`📰 Fetching ${limit} blog posts from Shopify...`);

      if (this.testMode) {
        console.log('⚠️ Test mode - returning mock blog posts');
        return this.generateMockBlogPosts(limit);
      }

      // Ensure we have a blog ID
      if (!this.blogId) {
        console.log('🔍 No blog ID configured, discovering blogs...');
        const blogInfo = await this.getBlogInfo();
        if (!blogInfo || !this.blogId) {
          throw new Error('No blog found in Shopify store. Please create a blog first.');
        }
      }

      console.log(`📚 Fetching articles from blog ID: ${this.blogId}`);

      // Optimized API call with only essential fields
      const response = await this.makeShopifyRequest(
        'GET',
        `/admin/api/${this.apiVersion}/blogs/${this.blogId}/articles.json`,
        null,
        {
          limit: Math.min(limit, 50), // Shopify max limit is 250, but we limit for performance
          published_status: 'published',
          // Only fetch essential fields to reduce payload size and improve performance
          fields: 'id,title,body_html,summary,published_at,created_at,updated_at,tags,handle,author,image'
        }
      );

      const articles = response.articles || [];
      console.log(`✅ Retrieved ${articles.length} blog posts from Shopify`);

      if (articles.length === 0) {
        console.warn('⚠️ No published articles found in the blog');
        return [];
      }

      // Transform articles to standardized format
      const transformedArticles = articles.map(article => this.transformBlogPostToFeedItem(article));

      console.log(`🔄 Transformed ${transformedArticles.length} articles to feed format`);
      return transformedArticles;

    } catch (error) {
      console.error('❌ Error fetching blog posts:', error.message);

      // Enhanced error handling
      if (error.message.includes('404')) {
        console.error('❌ Blog not found. Check your SHOPIFY_BLOG_ID configuration.');
      } else if (error.message.includes('401') || error.message.includes('403')) {
        console.error('❌ Authentication failed. Check your SHOPIFY_ADMIN_ACCESS_TOKEN permissions.');
        console.error('   Required scopes: read_content, read_products');
      } else if (error.message.includes('429')) {
        console.error('❌ Rate limit exceeded. Please wait before making more requests.');
      }

      // Return empty array instead of mock data for real API errors
      return [];
    }
  }

  /**
   * Get existing products from Shopify
   */
  async getProducts(limit = 10) {
    try {
      console.log(`🛍️ Fetching ${limit} products from Shopify...`);

      if (this.testMode) {
        console.log('⚠️ Test mode - returning mock products');
        return this.generateMockProducts(limit);
      }

      const response = await this.makeShopifyRequest(
        'GET',
        `/admin/api/${this.apiVersion}/products.json`,
        null,
        {
          limit,
          published_status: 'published',
          fields: 'id,title,body_html,images,published_at,created_at,tags,vendor,product_type,handle,variants'
        }
      );

      const products = response.products || [];
      console.log(`✅ Retrieved ${products.length} products from Shopify`);

      return products.map(product => this.transformProductToFeedItem(product));

    } catch (error) {
      console.error('❌ Error fetching products:', error);
      // Return mock data in case of error
      return this.generateMockProducts(limit);
    }
  }

  /**
   * Make authenticated request to Shopify Admin API
   */
  async makeShopifyRequest(method, endpoint, data = null, params = null) {
    try {
      const url = `https://${this.shopifyDomain}${endpoint}`;

      const config = {
        method,
        url,
        headers: {
          'X-Shopify-Access-Token': this.accessToken,
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        timeout: 30000
      };

      if (data && (method === 'POST' || method === 'PUT' || method === 'PATCH')) {
        config.data = data;
      }

      if (params) {
        config.params = params;
      }

      console.log(`🔄 Making Shopify API request: ${method} ${endpoint}`);

      const response = await axios(config);

      console.log(`✅ Shopify API request successful: ${response.status}`);
      return response.data;

    } catch (error) {
      if (error.response) {
        // Shopify API error response
        const errorData = error.response.data;
        console.error('❌ Shopify API Error:', {
          status: error.response.status,
          statusText: error.response.statusText,
          data: errorData
        });
        
        // Handle rate limiting
        if (error.response.status === 429) {
          const retryAfter = error.response.headers['retry-after'] || 2;
          console.log(`⏳ Rate limited. Retrying after ${retryAfter} seconds...`);
          await new Promise(resolve => setTimeout(resolve, retryAfter * 1000));
          return this.makeShopifyRequest(method, endpoint, data);
        }
        
        throw new Error(`Shopify API Error: ${error.response.status} - ${JSON.stringify(errorData)}`);
      } else {
        console.error('❌ Network Error:', error.message);
        throw new Error(`Network Error: ${error.message}`);
      }
    }
  }

  /**
   * Test Shopify connection
   */
  async testConnection() {
    try {
      console.log('🧪 Testing Shopify Admin API connection...');

      // If in test mode, return mock response
      if (this.testMode) {
        console.log('⚠️ Running in test mode - returning mock response');
        return {
          success: true,
          shop: {
            id: 12345678,
            name: 'Test Store (Mock)',
            domain: 'test-store.myshopify.com',
            email: 'test@example.com'
          },
          testMode: true
        };
      }

      const response = await this.makeShopifyRequest(
        'GET',
        `/admin/api/${this.apiVersion}/shop.json`
      );

      if (response.shop) {
        console.log('✅ Shopify connection successful!');
        console.log(`🏪 Store: ${response.shop.name}`);
        console.log(`🌐 Domain: ${response.shop.domain}`);
        return {
          success: true,
          shop: response.shop
        };
      } else {
        throw new Error('No shop data returned');
      }
      
    } catch (error) {
      console.error('❌ Shopify connection test failed:', error.message);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Test blog connection and return detailed information
   */
  async testBlogConnection() {
    try {
      console.log('🧪 Testing Shopify blog connection...');

      if (this.testMode) {
        console.log('⚠️ Running in test mode - returning mock blog data');
        return {
          success: true,
          testMode: true,
          blogs: [{ id: 12345, title: 'Test Blog', handle: 'test-blog' }],
          articles: 3
        };
      }

      // Test basic connection first
      const connectionTest = await this.testConnection();
      if (!connectionTest.success) {
        return connectionTest;
      }

      // Test blogs endpoint
      const blogsResponse = await this.makeShopifyRequest(
        'GET',
        `/admin/api/${this.apiVersion}/blogs.json`
      );

      const blogs = blogsResponse.blogs || [];
      console.log(`📚 Found ${blogs.length} blog(s)`);

      if (blogs.length === 0) {
        return {
          success: false,
          error: 'No blogs found in store. Please create a blog first.',
          blogs: []
        };
      }

      // Test articles for the first blog (or configured blog)
      const testBlog = this.blogId ?
        blogs.find(b => b.id.toString() === this.blogId.toString()) || blogs[0] :
        blogs[0];

      const articlesResponse = await this.makeShopifyRequest(
        'GET',
        `/admin/api/${this.apiVersion}/blogs/${testBlog.id}/articles.json`,
        null,
        { limit: 5, published_status: 'published' }
      );

      const articles = articlesResponse.articles || [];
      console.log(`📰 Found ${articles.length} article(s) in blog "${testBlog.title}"`);

      return {
        success: true,
        shop: connectionTest.shop,
        blogs: blogs.map(b => ({ id: b.id, title: b.title, handle: b.handle })),
        testBlog: { id: testBlog.id, title: testBlog.title, handle: testBlog.handle },
        articles: articles.length,
        sampleArticles: articles.slice(0, 3).map(a => ({
          id: a.id,
          title: a.title,
          author: a.author,
          published_at: a.published_at
        }))
      };

    } catch (error) {
      console.error('❌ Blog connection test failed:', error.message);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Transform Shopify blog post to feed item format (optimized)
   */
  transformBlogPostToFeedItem(article) {
    try {
      // Safely extract excerpt
      let excerpt = '';
      if (article.summary) {
        excerpt = article.summary;
      } else if (article.body_html) {
        excerpt = this.stripHtml(article.body_html).substring(0, 200);
      }

      // Safely extract image URL
      let imageUrl = null;
      if (article.image && article.image.src) {
        // Use Shopify's image field if available
        imageUrl = article.image.src;
      } else if (article.body_html) {
        // Fallback to extracting from HTML content
        imageUrl = this.extractImageFromHtml(article.body_html);
      }

      // Safely parse tags
      let tags = [];
      if (article.tags) {
        tags = typeof article.tags === 'string' ? article.tags.split(', ') : article.tags;
      }

      // Build the blog URL correctly
      const blogUrl = `https://${this.shopifyDomain}/blogs/news/${article.handle}`;

      return {
        id: `article_${article.id}`,
        title: article.title || 'Untitled Article',
        excerpt: excerpt,
        content: article.body_html || '',
        type: 'article',
        category: 'articles',
        publishedDate: article.published_at || article.created_at,
        imageUrl: imageUrl,
        tags: tags,
        author: article.author || 'Ancient Remedies Team',
        url: blogUrl,
        shopifyId: article.id,
        handle: article.handle,
        // Additional metadata for debugging
        createdAt: article.created_at,
        updatedAt: article.updated_at
      };
    } catch (error) {
      console.error('❌ Error transforming blog post:', error.message);
      console.error('Article data:', JSON.stringify(article, null, 2));

      // Return a safe fallback object
      return {
        id: `article_${article.id || 'unknown'}`,
        title: article.title || 'Error Loading Article',
        excerpt: 'Unable to load article content',
        content: '',
        type: 'article',
        category: 'articles',
        publishedDate: new Date().toISOString(),
        imageUrl: null,
        tags: [],
        author: 'Ancient Remedies Team',
        url: `https://${this.shopifyDomain}`,
        shopifyId: article.id,
        handle: article.handle || 'error'
      };
    }
  }

  /**
   * Transform Shopify product to feed item format
   */
  transformProductToFeedItem(product) {
    const firstImage = product.images && product.images.length > 0 ? product.images[0] : null;
    const firstVariant = product.variants && product.variants.length > 0 ? product.variants[0] : null;

    return {
      id: `product_${product.id}`,
      title: product.title,
      excerpt: this.stripHtml(product.body_html).substring(0, 200),
      content: product.body_html,
      type: 'product',
      category: 'products',
      publishedDate: product.published_at,
      imageUrl: firstImage ? firstImage.src : null,
      tags: product.tags ? product.tags.split(', ') : [],
      vendor: product.vendor,
      productType: product.product_type,
      url: `https://${this.shopifyDomain}/products/${product.handle}`,
      shopifyId: product.id,
      handle: product.handle,
      price: firstVariant ? firstVariant.price : null
    };
  }

  /**
   * Generate mock blog posts for testing
   */
  generateMockBlogPosts(limit) {
    const mockPosts = [];
    for (let i = 0; i < limit; i++) {
      mockPosts.push({
        id: `mock_article_${i + 1}`,
        title: `Health Benefits of Ancient Remedy ${i + 1}`,
        excerpt: `Discover the amazing healing properties of this traditional remedy that has been used for centuries...`,
        content: `<p>This is a detailed article about ancient healing remedies and their modern applications.</p>`,
        type: 'article',
        category: 'articles',
        publishedDate: new Date(Date.now() - i * 24 * 60 * 60 * 1000).toISOString(),
        imageUrl: `https://via.placeholder.com/400x300?text=Article+${i + 1}`,
        tags: ['health', 'wellness', 'ancient-remedies'],
        author: 'Ancient Remedies Team',
        url: `https://test-store.myshopify.com/blogs/articles/mock-article-${i + 1}`,
        testMode: true
      });
    }
    return mockPosts;
  }

  /**
   * Generate mock products for testing
   */
  generateMockProducts(limit) {
    const mockProducts = [];
    for (let i = 0; i < limit; i++) {
      mockProducts.push({
        id: `mock_product_${i + 1}`,
        title: `Herbal Supplement ${i + 1}`,
        excerpt: `Premium quality herbal supplement made from organic ingredients...`,
        content: `<p>This premium herbal supplement is crafted from the finest organic ingredients.</p>`,
        type: 'product',
        category: 'products',
        publishedDate: new Date(Date.now() - i * 24 * 60 * 60 * 1000).toISOString(),
        imageUrl: `https://via.placeholder.com/400x400?text=Product+${i + 1}`,
        tags: ['supplements', 'herbal', 'organic'],
        vendor: 'Ancient Remedies',
        productType: 'Supplement',
        url: `https://test-store.myshopify.com/products/mock-product-${i + 1}`,
        price: `${(29.99 + i * 5).toFixed(2)}`,
        testMode: true
      });
    }
    return mockProducts;
  }

  /**
   * Strip HTML tags from content
   */
  stripHtml(html) {
    if (!html) return '';
    return html.replace(/<[^>]*>/g, '').trim();
  }

  /**
   * Extract first image URL from HTML content
   */
  extractImageFromHtml(html) {
    if (!html) return null;
    const imgMatch = html.match(/<img[^>]+src="([^">]+)"/);
    return imgMatch ? imgMatch[1] : null;
  }








}

// Export singleton instance
let instance = null;

function getInstance() {
  if (!instance) {
    instance = new ShopifyAdminService();
  }
  return instance;
}

module.exports = getInstance();
