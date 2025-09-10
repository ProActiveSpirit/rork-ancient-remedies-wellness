const axios = require('axios');

/**
 * Shopify Service
 * Handles all direct interactions with Shopify Admin and Storefront APIs
 */
class ShopifyService {
  constructor() {
    // Validate required environment variables
    this.validateConfig();

    if (!this.isConfigured) {
      console.log('🏪 Shopify service initialized with incomplete configuration');
      return;
    }

    // Admin API client for product management
    this.adminClient = axios.create({
      baseURL: `https://${process.env.SHOPIFY_STORE_DOMAIN}/admin/api/2024-01`,
      headers: {
        'Content-Type': 'application/json',
        'X-Shopify-Access-Token': process.env.SHOPIFY_ADMIN_ACCESS_TOKEN,
      },
      timeout: 30000,
    });

    // Storefront API client for public content
    this.storefrontClient = axios.create({
      baseURL: `https://${process.env.SHOPIFY_STORE_DOMAIN}/api/2024-01/graphql.json`,
      headers: {
        'Content-Type': 'application/json',
        'X-Shopify-Storefront-Access-Token': process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN,
      },
      timeout: 30000,
    });

    console.log(`🏪 Shopify service initialized for store: ${process.env.SHOPIFY_STORE_DOMAIN}`);
  }

  validateConfig() {
    const required = [
      'SHOPIFY_STORE_DOMAIN',
      'SHOPIFY_ADMIN_ACCESS_TOKEN',
      'SHOPIFY_STOREFRONT_ACCESS_TOKEN'
    ];

    const missing = required.filter(key => !process.env[key]);

    if (missing.length > 0) {
      console.warn(`⚠️  Missing Shopify environment variables: ${missing.join(', ')}`);
      console.warn('⚠️  Shopify service will not be fully functional until these are configured.');
      this.isConfigured = false;
      return;
    }

    this.isConfigured = true;
  }

  /**
   * Get new product launches (products published in the last 30 days)
   */
  async getProductLaunches(limit = 5) {
    if (!this.isConfigured) {
      throw new Error('Shopify service is not properly configured. Please check environment variables.');
    }

    try {
      // Calculate date 30 days ago
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      
      console.log(`🚀 Fetching product launches since ${thirtyDaysAgo.toISOString()}`);
      
      const response = await this.adminClient.get('/products.json', {
        params: {
          limit,
          published_at_min: thirtyDaysAgo.toISOString(),
          published_status: 'published',
          fields: 'id,title,body_html,images,published_at,created_at,tags,vendor,product_type,handle'
        }
      });

      const products = response.data.products || [];
      
      // Transform to feed item format
      const launches = products.map(product => this.transformProductToFeedItem(product));
      
      console.log(`✅ Found ${launches.length} product launches`);
      return launches;
      
    } catch (error) {
      console.error('❌ Error fetching product launches from Shopify:', error.response?.data || error.message);
      throw new Error('Failed to fetch product launches from Shopify');
    }
  }

  /**
   * Get all products for store display
   * Uses cursor-based pagination instead of deprecated page parameter
   */
  async getStoreProducts(params = {}) {
    try {
      const {
        limit = 20,
        page = 1,
        category,
        sortBy = 'created',
        sortOrder = 'desc',
        pageInfo = null // Cursor for pagination
      } = params;

      const queryParams = {
        limit,
        published_status: 'published',
        fields: 'id,title,body_html,images,variants,published_at,created_at,tags,vendor,product_type,handle'
      };

      // Add category filter if specified
      if (category) {
        queryParams.product_type = category;
      }

      // Handle cursor-based pagination
      if (pageInfo) {
        queryParams.page_info = pageInfo;
      } else if (page > 1) {
        // For backwards compatibility, simulate pagination by fetching more products
        // and then slicing the results (not ideal for large datasets)
        queryParams.limit = Math.min(limit * page, 250); // Shopify max limit is 250
      }

      console.log(`🛍️ Fetching store products with params:`, queryParams);

      const response = await this.adminClient.get('/products.json', { params: queryParams });
      const shopifyProducts = response.data.products || [];

      // Extract pagination info from Link header
      const linkHeader = response.headers.link;
      const paginationInfo = this.parseLinkHeader(linkHeader);

      // Transform Shopify products to frontend format
      let products = shopifyProducts.map(product => this.transformProduct(product));

      // If simulating page-based pagination, slice the results
      if (page > 1 && !pageInfo) {
        const startIndex = (page - 1) * limit;
        const endIndex = startIndex + limit;
        products = products.slice(startIndex, endIndex);
      }

      // Apply sorting
      this.sortProducts(products, sortBy, sortOrder);

      const result = {
        products,
        totalCount: products.length,
        hasMore: paginationInfo.next !== null || products.length === limit,
        nextPageInfo: paginationInfo.next,
        prevPageInfo: paginationInfo.prev
      };

      console.log(`✅ Fetched ${products.length} store products`);
      return result;

    } catch (error) {
      console.error('❌ Error fetching store products from Shopify:', error.response?.data || error.message);
      throw new Error('Failed to fetch store products from Shopify');
    }
  }

  /**
   * Get single product by ID
   */
  async getStoreProduct(id) {
    try {
      console.log(`🛍️ Fetching product ${id} from Shopify`);
      
      const response = await this.adminClient.get(`/products/${id}.json`, {
        params: {
          fields: 'id,title,body_html,images,variants,published_at,created_at,tags,vendor,product_type,handle,options'
        }
      });
      
      const product = this.transformProduct(response.data.product);
      
      console.log(`✅ Fetched product: ${product.name}`);
      return product;
      
    } catch (error) {
      if (error.response?.status === 404) {
        console.log(`❌ Product ${id} not found`);
        return null;
      }
      console.error('❌ Error fetching store product from Shopify:', error.response?.data || error.message);
      throw new Error('Failed to fetch store product from Shopify');
    }
  }

  /**
   * Search products
   */
  async searchStoreProducts(query, filters = {}) {
    try {
      console.log(`🔍 Searching products for: "${query}" with filters:`, filters);
      
      const queryParams = {
        title: query,
        published_status: 'published',
        fields: 'id,title,body_html,images,variants,published_at,created_at,tags,vendor,product_type,handle'
      };

      if (filters.category) {
        queryParams.product_type = filters.category;
      }
      if (filters.vendor) {
        queryParams.vendor = filters.vendor;
      }

      const response = await this.adminClient.get('/products.json', { params: queryParams });
      let products = response.data.products.map(product => this.transformProduct(product));

      // Apply price range filter if specified
      if (filters.priceRange) {
        products = products.filter(product =>
          product.price >= filters.priceRange.min &&
          product.price <= filters.priceRange.max
        );
      }

      // Apply stock filter if specified
      if (filters.inStock !== undefined) {
        products = products.filter(product => product.inStock === filters.inStock);
      }

      console.log(`✅ Found ${products.length} products for search: "${query}"`);
      return products;
      
    } catch (error) {
      console.error('❌ Error searching store products:', error.response?.data || error.message);
      throw new Error('Failed to search store products');
    }
  }

  /**
   * Get product categories
   */
  async getStoreCategories() {
    try {
      console.log('📂 Fetching product categories from Shopify');
      
      const response = await this.adminClient.get('/products.json', {
        params: {
          fields: 'product_type',
          limit: 250 // Get more products to ensure we get all categories
        }
      });
      
      const products = response.data.products || [];
      const categories = [...new Set(products.map(p => p.product_type).filter(Boolean))];
      
      console.log(`✅ Found ${categories.length} categories:`, categories);
      return categories;
      
    } catch (error) {
      console.error('❌ Error fetching store categories:', error.response?.data || error.message);
      // Return default categories as fallback
      return ['Supplements', 'Herbs', 'Essential Oils', 'Books', 'Equipment'];
    }
  }

  /**
   * Get all content (placeholder - would fetch from blogs, etc.)
   */
  async getAllContent(limit = 50) {
    try {
      console.log(`📰 Fetching all content (limit: ${limit})`);
      
      // For now, return product launches as content
      // In a full implementation, this would also fetch blog posts, announcements, etc.
      const launches = await this.getProductLaunches(limit);
      
      console.log(`✅ Fetched ${launches.length} content items`);
      return launches;
      
    } catch (error) {
      console.error('❌ Error fetching all content:', error.message);
      throw new Error('Failed to fetch content');
    }
  }

  /**
   * Transform Shopify product to frontend Product format
   */
  transformProduct(shopifyProduct) {
    const mainVariant = shopifyProduct.variants?.[0];
    const images = shopifyProduct.images?.map(img => img.src) || [];

    return {
      id: shopifyProduct.id.toString(),
      name: shopifyProduct.title,
      description: this.extractExcerpt(shopifyProduct.body_html, 200),
      price: mainVariant ? parseFloat(mainVariant.price) : 0,
      salePrice: mainVariant?.compare_at_price ? parseFloat(mainVariant.compare_at_price) : undefined,
      images,
      category: shopifyProduct.product_type || 'General',
      tags: shopifyProduct.tags ? shopifyProduct.tags.split(',').map(tag => tag.trim()) : [],
      rating: 4.5, // Default rating - would come from reviews in real implementation
      reviewCount: 0, // Would come from reviews in real implementation
      inStock: mainVariant ? mainVariant.inventory_quantity > 0 : false,
      stockQuantity: mainVariant?.inventory_quantity || 0,
      vendor: shopifyProduct.vendor,
      variants: shopifyProduct.variants?.map(variant => ({
        id: variant.id.toString(),
        title: variant.title,
        price: parseFloat(variant.price),
        compareAtPrice: variant.compare_at_price ? parseFloat(variant.compare_at_price) : undefined,
        sku: variant.sku,
        inventory: variant.inventory_quantity,
        weight: variant.weight,
        shopifyId: variant.id.toString(),
        options: {} // Default empty options - would be populated from variant options in real implementation
      })) || [],
      shopifyId: shopifyProduct.id.toString(),
      shopifyHandle: shopifyProduct.handle
    };
  }

  /**
   * Transform Shopify product to feed item format
   */
  transformProductToFeedItem(product) {
    const mainImage = product.images?.[0]?.src || 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136';
    const mainVariant = product.variants?.[0];

    return {
      id: `shopify-product-${product.id}`,
      type: 'products',
      title: product.title,
      excerpt: this.extractExcerpt(product.body_html),
      content: product.body_html,
      image: mainImage,
      images: product.images?.map(img => img.src) || [],
      publishedDate: product.published_at || product.created_at,
      tags: product.tags ? product.tags.split(',').map(tag => tag.trim()) : [],
      isPremium: false,
      shopifyId: product.id,
      shopifyType: 'product',
      price: mainVariant ? parseFloat(mainVariant.price) : undefined,
      salePrice: mainVariant?.compare_at_price ? parseFloat(mainVariant.compare_at_price) : undefined,
      vendor: product.vendor,
      productType: product.product_type,
      handle: product.handle,
    };
  }

  /**
   * Extract excerpt from HTML content
   */
  extractExcerpt(htmlContent, maxLength = 150) {
    if (!htmlContent) return 'No description available';
    const plainText = htmlContent.replace(/<[^>]*>/g, '').trim();
    return plainText.length <= maxLength ? plainText : plainText.substring(0, maxLength) + '...';
  }

  /**
   * Parse Shopify's Link header for cursor-based pagination
   */
  parseLinkHeader(linkHeader) {
    const result = {
      next: null,
      prev: null
    };

    if (!linkHeader) {
      return result;
    }

    // Parse Link header format: <url>; rel="next", <url>; rel="previous"
    const links = linkHeader.split(',');

    for (const link of links) {
      const match = link.match(/<([^>]+)>;\s*rel="([^"]+)"/);
      if (match) {
        const url = match[1];
        const rel = match[2];

        // Extract page_info parameter from URL
        const urlObj = new URL(url);
        const pageInfo = urlObj.searchParams.get('page_info');

        if (rel === 'next') {
          result.next = pageInfo;
        } else if (rel === 'previous') {
          result.prev = pageInfo;
        }
      }
    }

    return result;
  }

  /**
   * Sort products based on criteria
   */
  sortProducts(products, sortBy, sortOrder) {
    products.sort((a, b) => {
      let comparison = 0;
      switch (sortBy) {
        case 'price':
          comparison = a.price - b.price;
          break;
        case 'name':
          comparison = a.name.localeCompare(b.name);
          break;
        case 'popularity':
          comparison = (b.reviewCount || 0) - (a.reviewCount || 0);
          break;
        case 'created':
        default:
          // For created date, we'd need to add that field to Product type
          comparison = 0;
          break;
      }
      return sortOrder === 'desc' ? -comparison : comparison;
    });
  }

  /**
   * Test connection to Shopify
   */
  async testConnection() {
    if (!this.isConfigured) {
      console.log('❌ Shopify service is not configured');
      return false;
    }

    try {
      console.log('🔍 Testing Shopify connection...');
      const response = await this.adminClient.get('/shop.json');
      console.log(`✅ Connected to Shopify store: ${response.data.shop?.name}`);
      return true;
    } catch (error) {
      console.error('❌ Shopify connection failed:', error.response?.data || error.message);
      return false;
    }
  }
}

module.exports = new ShopifyService();
