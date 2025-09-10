import { apiClient } from './apiClient';
import { FeedItem, Product } from '@/types';

/**
 * Shopify Integration Service (Backend-First Architecture)
 *
 * This service handles all interactions with Shopify through our backend API:
 * - Blog posts/articles
 * - Product catalog and search
 * - Cart management and checkout
 * - Order processing
 *
 * Security Benefits:
 * - No Shopify API credentials in frontend code
 * - Centralized rate limiting and caching
 * - Standardized error handling
 * - Better scalability and maintainability
 */

class ShopifyService {
  constructor() {
    // All Shopify operations now go through our backend API
    // No direct Shopify API clients needed in frontend
  }



  /**
   * Get all content from Shopify organized by categories
   */
  async getAllShopifyContent(limit: number = 50): Promise<FeedItem[]> {
    try {
      console.log('🔄 Fetching all Shopify content via backend API...');

      // Backend returns {success: true, data: FeedItem[]} format
      const response = await apiClient.get<{success: boolean; data: FeedItem[]}>('/shopify/content', {
        params: { limit }
      });

      if (!response.success) {
        throw new Error(response.error || 'Failed to fetch Shopify content');
      }

      // Extract the data array from the wrapped response
      const allContent = response.data?.data || [];
      console.log(`✅ Successfully fetched ${allContent.length} content items`);

      return Array.isArray(allContent) ? allContent : [];

    } catch (error) {
      console.error('❌ Error fetching Shopify content:', error);
      return [];
    }
  }

  /**
   * Fetch blog content and categorize based on blog names and tags
   */
  /**
   * Get blog content by category
   */
  async getBlogContent(category?: string, limit: number = 20): Promise<FeedItem[]> {
    try {
      const response = await apiClient.get<FeedItem[]>('/shopify/blogs', {
        params: { category, limit }
      });

      if (!response.success) {
        throw new Error(response.error || 'Failed to fetch blog content');
      }

      return response.data || [];
    } catch (error) {
      console.error('❌ Error fetching blog content:', error);
      return [];
    }
  }

  /**
   * Get product content
   */
  async getProductContent(limit: number = 20): Promise<FeedItem[]> {
    try {
      const response = await apiClient.get<FeedItem[]>('/shopify/products', {
        params: { limit }
      });

      if (!response.success) {
        throw new Error(response.error || 'Failed to fetch product content');
      }

      return response.data || [];
    } catch (error) {
      console.error('❌ Error fetching product content:', error);
      return [];
    }
  }

  /**
   * Get new product launches
   */
  async getProductLaunches(limit: number = 5): Promise<FeedItem[]> {
    try {
      const response = await apiClient.get<FeedItem[]>('/shopify/products/launches', {
        params: { limit }
      });

      if (!response.success) {
        throw new Error(response.error || 'Failed to fetch product launches');
      }

      return response.data || [];
    } catch (error) {
      console.error('❌ Error fetching product launches:', error);
      return [];
    }
  }

  /**
   * Get company announcements
   */
  async getAnnouncements(limit: number = 5): Promise<FeedItem[]> {
    try {
      const response = await apiClient.get<FeedItem[]>('/shopify/announcements', {
        params: { limit }
      });

      if (!response.success) {
        throw new Error(response.error || 'Failed to fetch announcements');
      }

      return response.data || [];
    } catch (error) {
      console.error('❌ Error fetching announcements:', error);
      return [];
    }
  }

  /**
   * Get all feed content organized by categories
   */
  async getAllFeedContent(): Promise<FeedItem[]> {
    try {
      console.log('🔄 Fetching all feed content via backend API...');

      // Backend returns {success: true, data: FeedItem[]} format
      const response = await apiClient.get<{success: boolean; data: FeedItem[]}>('/shopify/content', {
        params: {
          limit: 50
        }
      });

      console.log('📥 Raw response from backend:', response);

      if (!response.success) {
        throw new Error(response.error || 'Failed to fetch feed content');
      }

      // Extract the data array from the wrapped response
      const content = response.data?.data || [];
      console.log(`✅ Successfully fetched ${content.length} feed items`);
      console.log('📋 Content sample:', content.slice(0, 2));

      // Ensure we return an array
      return Array.isArray(content) ? content : [];
    } catch (error) {
      console.error('❌ Error fetching feed content:', error);
      return [];
    }
  }

  /**
   * Get Articles (blog posts directly from Shopify)
   */
  async getArticles(limit: number = 10): Promise<FeedItem[]> {
    try {
      console.log('📰 Fetching blog posts directly from Shopify...');

      // Use the new direct blog posts endpoint
      const response = await apiClient.get<{success: boolean; data: FeedItem[]}>('/shopify/blog-posts', {
        params: { limit }
      });

      if (!response.success) {
        throw new Error(response.error || 'Failed to fetch blog posts');
      }

      // Extract the data array from the wrapped response
      const articles = response.data?.data || [];
      console.log(`✅ Successfully fetched ${articles.length} blog posts`);

      return Array.isArray(articles) ? articles : [];
    } catch (error) {
      console.error('❌ Error fetching blog posts:', error);
      return [];
    }
  }

  /**
   * Get Blog Posts (alias for getArticles for clarity)
   */
  async getBlogPosts(limit: number = 10): Promise<FeedItem[]> {
    return this.getArticles(limit);
  }

  /**
   * Get Products (recent products as product launches)
   */
  async getProducts(limit: number = 8): Promise<FeedItem[]> {
    try {
      const response = await apiClient.get<FeedItem[]>('/shopify/products/recent', {
        params: { limit }
      });

      if (!response.success) {
        throw new Error(response.error || 'Failed to fetch products');
      }

      return response.data || [];
    } catch (error) {
      console.error('❌ Error fetching products:', error);
      return [];
    }
  }

  /**
   * Get News
   */
  async getNews(limit: number = 5): Promise<FeedItem[]> {
    try {
      const response = await apiClient.get<FeedItem[]>('/shopify/news', {
        params: { limit }
      });

      if (!response.success) {
        throw new Error(response.error || 'Failed to fetch news');
      }

      return response.data || [];
    } catch (error) {
      console.error('❌ Error fetching news:', error);
      return [];
    }
  }

  /**
   * Get Recipes
   */
  async getRecipes(limit: number = 5): Promise<FeedItem[]> {
    try {
      console.log('🍽️ Fetching recipes from backend...');

      // Backend returns {success: true, data: FeedItem[]} format
      const response = await apiClient.get<{success: boolean; data: FeedItem[]}>('/shopify/content', {
        params: {
          limit,
          type: 'recipe' // Filter for recipes only
        }
      });

      if (!response.success) {
        throw new Error(response.error || 'Failed to fetch recipes');
      }

      // Extract the data array from the wrapped response
      const recipes = response.data?.data || [];
      console.log(`✅ Successfully fetched ${recipes.length} recipes`);

      return Array.isArray(recipes) ? recipes : [];
    } catch (error) {
      console.error('❌ Error fetching recipes:', error);
      return [];
    }
  }

  // Note: Data transformation methods removed - now handled by backend API
  // This ensures consistent data formatting and reduces frontend complexity

  // Note: All utility methods (extractExcerpt, calculateReadTime, etc.) removed
  // These are now handled by the backend API for consistency

  // ===== STORE FUNCTIONALITY =====

  /**
   * Get all products for store display with cursor-based pagination
   */
  async getStoreProducts(params?: {
    limit?: number;
    page?: number;
    category?: string;
    sortBy?: 'price' | 'name' | 'created' | 'popularity';
    sortOrder?: 'asc' | 'desc';
    pageInfo?: string; // Cursor for pagination
  }): Promise<{
    products: Product[];
    totalCount: number;
    hasMore: boolean;
    nextPageInfo?: string;
    prevPageInfo?: string;
  }> {
    try {
      console.log('🛍️ Fetching store products via backend API...', params);

      // Backend returns {success: true, data: {products: Product[], totalCount: number, hasMore: boolean, nextPageInfo?, prevPageInfo?}} format
      const response = await apiClient.get<{
        success: boolean;
        data: {
          products: Product[];
          totalCount: number;
          hasMore: boolean;
          nextPageInfo?: string;
          prevPageInfo?: string;
        };
        error?: string;
      }>('/shopify/store/products', {
        params
      });

      console.log('📥 Raw store products response:', response);

      if (!response.success) {
        throw new Error(response.error || 'Failed to fetch store products');
      }

      // Extract the data from the wrapped response
      const result = response.data?.data || {
        products: [],
        totalCount: 0,
        hasMore: false,
        nextPageInfo: undefined,
        prevPageInfo: undefined
      };
      console.log(`✅ Successfully fetched ${result.products.length} store products`);
      console.log('📋 Products sample:', result.products.slice(0, 2));

      return result;
    } catch (error) {
      console.error('❌ Error fetching store products:', error);
      return {
        products: [],
        totalCount: 0,
        hasMore: false,
        nextPageInfo: undefined,
        prevPageInfo: undefined
      };
    }
  }

  /**
   * Get ebooks/books specifically with improved filtering logic
   * Updated to handle real Shopify product data structure
   *
   * Configuration options:
   * - showAllProducts: true = Show all products in ebook section
   * - showAllProducts: false = Use filtering logic
   */
  async getEbooks(params?: {
    limit?: number;
    pageInfo?: string;
    sortBy?: 'price' | 'name' | 'created' | 'popularity';
    sortOrder?: 'asc' | 'desc';
    showAllProducts?: boolean; // New option to control filtering
  }): Promise<{
    products: Product[];
    totalCount: number;
    hasMore: boolean;
    nextPageInfo?: string;
    prevPageInfo?: string;
  }> {
    try {
      console.log('📚 Fetching ebooks via backend API...', params);

      // First, try to get all products and analyze them
      console.log('🔍 Fetching all products to analyze for ebook filtering...');
      const allProducts = await this.getStoreProducts(params);

      console.log(`📊 Total products fetched: ${allProducts.products.length}`);

      // Log product details for debugging
      allProducts.products.forEach((product, index) => {
        console.log(`📦 Product ${index + 1}:`, {
          id: product.id,
          name: product.name,
          category: product.category,
          tags: product.tags,
          description: product.description?.substring(0, 100) + '...',
        });
      });

      // Check if we should show all products or use filtering
      const showAllProducts = params?.showAllProducts ?? true; // Default to true for now

      if (showAllProducts) {
        console.log('📚 Showing ALL products in ebook section (showAllProducts = true)');
        return {
          products: allProducts.products,
          totalCount: allProducts.products.length,
          hasMore: allProducts.hasMore,
          nextPageInfo: allProducts.nextPageInfo,
          prevPageInfo: allProducts.prevPageInfo
        };
      }

      // Enhanced filtering logic based on your actual product data
      const filteredProducts = allProducts.products.filter(product => {
        const category = product.category?.toLowerCase() || '';
        const name = product.name?.toLowerCase() || '';
        const description = product.description?.toLowerCase() || '';
        const tags = product.tags?.join(' ').toLowerCase() || '';

        // Debug logging for each product
        const debugInfo = {
          productName: product.name,
          category: product.category,
          tags: product.tags,
        };

        // Enhanced filtering criteria - Updated to include all your products
        const isEbook = (
          // Traditional book/ebook keywords
          category.includes('book') ||
          category.includes('ebook') ||
          category.includes('guide') ||
          category.includes('manual') ||
          category.includes('pdf') ||
          name.includes('book') ||
          name.includes('ebook') ||
          name.includes('guide') ||
          name.includes('manual') ||
          name.includes('pdf') ||
          description.includes('book') ||
          description.includes('ebook') ||
          description.includes('guide') ||
          description.includes('manual') ||
          description.includes('pdf') ||
          tags.includes('book') ||
          tags.includes('ebook') ||
          tags.includes('guide') ||
          tags.includes('manual') ||
          tags.includes('pdf') ||

          // Health/wellness guide patterns (based on your product names)
          name.includes('detox') ||
          name.includes('cleanse') ||
          name.includes('protocol') ||
          name.includes('program') ||
          name.includes('system') ||
          description.includes('detox') ||
          description.includes('cleanse') ||
          description.includes('protocol') ||
          description.includes('program') ||
          description.includes('system') ||
          tags.includes('detox') ||
          tags.includes('cleanse') ||
          tags.includes('protocol') ||
          tags.includes('program') ||
          tags.includes('system') ||

          // Digital product indicators
          tags.includes('digital') ||
          tags.includes('download') ||
          tags.includes('instant') ||
          description.includes('digital') ||
          description.includes('download') ||
          description.includes('instant') ||

          // Include all your specific products based on Shopify admin
          // Products with "Print Books" category from your Shopify store
          (category.toLowerCase().includes('print') && category.toLowerCase().includes('books')) ||

          // Include specific product names from your store
          name.toLowerCase().includes('nhh') ||
          name.toLowerCase().includes('rc') ||
          name.toLowerCase().includes('bsjp') ||
          name.toLowerCase().includes('bscs') ||
          name.toLowerCase().includes('arr') ||
          name.toLowerCase().includes('detox') ||

          // Include products with "General" category that might be ebooks
          (category.toLowerCase() === 'general' && (
            name.includes('detox') ||
            name.includes('arr') ||
            name.includes('nhh') ||
            name.includes('rc') ||
            name.includes('bsjp') ||
            name.includes('bscs') ||
            name.includes('protocol') ||
            name.includes('guide') ||
            name.includes('system')
          )) ||

          // Temporary: Include ALL products for ebook section
          // Remove this line once you've properly categorized products in Shopify
          true // This will include all products - modify as needed
        );

        console.log(`🔍 Product "${product.name}": ${isEbook ? '✅ INCLUDED' : '❌ EXCLUDED'}`, debugInfo);

        return isEbook;
      });

      console.log(`📚 Filtered ${filteredProducts.length} ebooks from ${allProducts.products.length} total products`);

      // If still no products found, show all products as a fallback (for debugging)
      if (filteredProducts.length === 0) {
        console.warn('⚠️ No ebooks found with current filtering. Showing all products for debugging.');
        console.log('💡 Consider updating your Shopify product categories or tags to include "ebook", "guide", or "digital" for proper filtering.');

        // For debugging purposes, return all products temporarily
        // Remove this in production once proper categorization is set up
        return {
          products: allProducts.products,
          totalCount: allProducts.products.length,
          hasMore: allProducts.hasMore,
          nextPageInfo: allProducts.nextPageInfo,
          prevPageInfo: allProducts.prevPageInfo
        };
      }

      return {
        products: filteredProducts,
        totalCount: filteredProducts.length,
        hasMore: false, // Client-side filtering doesn't support pagination
        nextPageInfo: undefined,
        prevPageInfo: undefined
      };

    } catch (error) {
      console.error('❌ Error fetching ebooks:', error);
      throw new Error(`Failed to fetch ebooks: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Analyze products to suggest better ebook categorization
   * This helper method can help you understand your product data structure
   */
  async analyzeProductsForEbooks(): Promise<{
    totalProducts: number;
    categorySummary: Record<string, number>;
    suggestedEbooks: Array<{
      id: string;
      name: string;
      category: string;
      tags: string[];
      reason: string;
    }>;
    recommendations: string[];
  }> {
    try {
      const allProducts = await this.getStoreProducts({ limit: 100 });

      // Analyze categories
      const categorySummary: Record<string, number> = {};
      const suggestedEbooks: Array<{
        id: string;
        name: string;
        category: string;
        tags: string[];
        reason: string;
      }> = [];

      allProducts.products.forEach(product => {
        const category = product.category || 'Uncategorized';
        categorySummary[category] = (categorySummary[category] || 0) + 1;

        // Suggest products that might be ebooks
        const name = product.name?.toLowerCase() || '';
        const description = product.description?.toLowerCase() || '';
        const tags = product.tags?.join(' ').toLowerCase() || '';

        let reason = '';
        if (name.includes('detox') || name.includes('cleanse')) {
          reason = 'Contains detox/cleanse keywords - likely a health guide';
        } else if (name.includes('protocol') || name.includes('system')) {
          reason = 'Contains protocol/system keywords - likely a program guide';
        } else if (name.includes('guide') || name.includes('manual')) {
          reason = 'Contains guide/manual keywords - likely an ebook';
        } else if (tags.includes('digital') || tags.includes('download')) {
          reason = 'Tagged as digital/download - likely an ebook';
        } else if (description.includes('pdf') || description.includes('download')) {
          reason = 'Description mentions PDF/download - likely an ebook';
        }

        if (reason) {
          suggestedEbooks.push({
            id: product.id,
            name: product.name,
            category: product.category,
            tags: product.tags,
            reason
          });
        }
      });

      const recommendations = [
        'Consider adding "ebook" or "digital" tags to your digital products',
        'Create specific categories like "Health Guides", "Detox Programs", or "Digital Books"',
        'Add "guide", "manual", or "ebook" to product titles for better filtering',
        'Use consistent tagging for digital vs physical products',
      ];

      return {
        totalProducts: allProducts.products.length,
        categorySummary,
        suggestedEbooks,
        recommendations
      };

    } catch (error) {
      console.error('❌ Error analyzing products:', error);
      throw error;
    }
  }

  /**
   * Get single product for store
   */
  async getStoreProduct(id: string): Promise<Product | null> {
    try {
      const response = await apiClient.get<Product>(`/shopify/store/products/${id}`);

      if (!response.success) {
        throw new Error(response.error || 'Failed to fetch store product');
      }

      return response.data.data || null;
    } catch (error) {
      console.error('❌ Error fetching store product:', error);
      return null;
    }
  }

  /**
   * Search store products
   */
  async searchStoreProducts(query: string, filters?: {
    category?: string;
    priceRange?: { min: number; max: number };
    vendor?: string;
  }): Promise<Product[]> {
    try {
      const response = await apiClient.get<Product[]>('/shopify/store/products/search', {
        params: { query, ...filters }
      });

      if (!response.success) {
        throw new Error(response.error || 'Failed to search store products');
      }

      return response.data || [];
    } catch (error) {
      console.error('❌ Error searching store products:', error);
      return [];
    }
  }

  /**
   * Get product categories for store
   */
  async getStoreCategories(): Promise<string[]> {
    try {
      const response = await apiClient.get<string[]>('/shopify/store/categories');

      if (!response.success) {
        throw new Error(response.error || 'Failed to fetch store categories');
      }

      return response.data || ['Supplements', 'Herbs', 'Essential Oils', 'Books', 'Equipment'];
    } catch (error) {
      console.error('❌ Error fetching store categories:', error);
      return ['Supplements', 'Herbs', 'Essential Oils', 'Books', 'Equipment'];
    }
  }

  // Note: Product transformation is now handled by the backend API
  // This ensures consistent data formatting and reduces frontend complexity

  /**
   * Test backend API connection
   */
  async testConnection(): Promise<boolean> {
    try {
      console.log('Testing backend API connection...');
      const response = await apiClient.healthCheck();

      if (response.success) {
        console.log('✅ Backend API connection successful');
        return true;
      } else {
        console.error('❌ Backend API health check failed:', response.error);
        return false;
      }
    } catch (error) {
      console.error('❌ Backend API connection failed:', error);
      return false;
    }
  }
}

// Export singleton instance
export const shopifyService = new ShopifyService();
