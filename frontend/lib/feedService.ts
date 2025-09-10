import { shopifyService } from './shopifyService';
import { FeedItem, FeedContentType } from '@/types';

/**
 * Feed Data Service
 *
 * This service aggregates content from Shopify with the new categorization system:
 * - Articles (from articles blog)
 * - Products (recent product launches)
 * - News (from news/announcements blog)
 * - Recipes (from recipes blog or tagged content)
 *
 * It provides a unified interface for the feed component and handles
 * caching, filtering, and content management.
 */

class FeedService {
  private cache: Map<string, { data: FeedItem[]; timestamp: number }> = new Map();
  private readonly CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

  /**
   * Get all feed content with caching (Shopify-only)
   */
  async getAllFeedContent(forceRefresh: boolean = false): Promise<FeedItem[]> {
    const cacheKey = 'all_feed_content';
    const cached = this.cache.get(cacheKey);

    // Return cached data if it's still fresh and not forcing refresh
    if (!forceRefresh && cached && Date.now() - cached.timestamp < this.CACHE_DURATION) {
      return cached.data;
    }

    try {
      // Fetch content from Shopify with new categorization
      const shopifyContent = await shopifyService.getAllFeedContent();

      // Sort by published date (newest first)
      const sortedContent = shopifyContent.sort((a, b) =>
        new Date(b.publishedDate).getTime() - new Date(a.publishedDate).getTime()
      );

      // Cache the results
      this.cache.set(cacheKey, {
        data: sortedContent,
        timestamp: Date.now(),
      });

      return sortedContent;

    } catch (error) {
      console.error('Error fetching feed content:', error);

      // Return cached data if available, even if stale
      if (cached) {
        return cached.data;
      }

      // Return empty array if no cache available
      return [];
    }
  }

  /**
   * Get content by type (using new categories)
   */
  async getContentByType(type: FeedContentType, limit?: number): Promise<FeedItem[]> {
    const allContent = await this.getAllFeedContent();
    const filteredContent = allContent.filter(item => item.type === type);

    return limit ? filteredContent.slice(0, limit) : filteredContent;
  }

  /**
   * Get articles specifically
   */
  async getArticles(limit?: number): Promise<FeedItem[]> {
    return this.getContentByType('articles', limit);
  }

  /**
   * Get products specifically
   */
  async getProducts(limit?: number): Promise<FeedItem[]> {
    return this.getContentByType('products', limit);
  }

  /**
   * Get news specifically
   */
  async getNews(limit?: number): Promise<FeedItem[]> {
    return this.getContentByType('news', limit);
  }

  /**
   * Get recipes specifically
   */
  async getRecipes(limit?: number): Promise<FeedItem[]> {
    return this.getContentByType('recipes', limit);
  }

  /**
   * Get featured content (high priority announcements and premium articles)
   */
  async getFeaturedContent(limit: number = 5): Promise<FeedItem[]> {
    const allContent = await this.getAllFeedContent();
    
    const featuredContent = allContent.filter(item => 
      item.isPremium || 
      (item.type === 'announcement' && (item as any).priority === 'high') ||
      item.tags.includes('featured')
    );

    return featuredContent.slice(0, limit);
  }

  /**
   * Search content by query with relevance scoring
   */
  async searchContent(query: string, limit: number = 20): Promise<FeedItem[]> {
    if (!query.trim()) {
      return [];
    }

    const allContent = await this.getAllFeedContent();
    const lowercaseQuery = query.toLowerCase().trim();
    const queryWords = lowercaseQuery.split(/\s+/);

    // Score each item based on relevance
    const scoredContent = allContent.map(item => {
      let score = 0;
      const titleLower = item.title.toLowerCase();
      const excerptLower = item.excerpt.toLowerCase();
      const tagsLower = item.tags.map(tag => tag.toLowerCase());
      const authorLower = item.author?.toLowerCase() || '';

      // Exact title match gets highest score
      if (titleLower === lowercaseQuery) {
        score += 100;
      }
      // Title starts with query
      else if (titleLower.startsWith(lowercaseQuery)) {
        score += 50;
      }
      // Title contains query
      else if (titleLower.includes(lowercaseQuery)) {
        score += 25;
      }

      // Check individual words in title
      queryWords.forEach(word => {
        if (titleLower.includes(word)) {
          score += 10;
        }
      });

      // Excerpt matches
      if (excerptLower.includes(lowercaseQuery)) {
        score += 15;
      }

      // Check individual words in excerpt
      queryWords.forEach(word => {
        if (excerptLower.includes(word)) {
          score += 5;
        }
      });

      // Tag matches
      tagsLower.forEach(tag => {
        if (tag === lowercaseQuery) {
          score += 30;
        } else if (tag.includes(lowercaseQuery)) {
          score += 15;
        }
        queryWords.forEach(word => {
          if (tag.includes(word)) {
            score += 8;
          }
        });
      });

      // Author matches
      if (authorLower.includes(lowercaseQuery)) {
        score += 10;
      }

      // Content type boost for specific searches
      if (lowercaseQuery.includes('recipe') && item.type === 'recipes') {
        score += 20;
      }
      if (lowercaseQuery.includes('product') && item.type === 'products') {
        score += 20;
      }
      if (lowercaseQuery.includes('article') && item.type === 'articles') {
        score += 20;
      }
      if (lowercaseQuery.includes('news') && item.type === 'news') {
        score += 20;
      }

      return { item, score };
    });

    // Filter items with score > 0 and sort by score (descending)
    const matchingContent = scoredContent
      .filter(({ score }) => score > 0)
      .sort((a, b) => b.score - a.score)
      .map(({ item }) => item);

    return matchingContent.slice(0, limit);
  }

  /**
   * Get content by tags
   */
  async getContentByTags(tags: string[], limit?: number): Promise<FeedItem[]> {
    const allContent = await this.getAllFeedContent();
    const lowercaseTags = tags.map(tag => tag.toLowerCase());

    const matchingContent = allContent.filter(item =>
      item.tags.some(tag => lowercaseTags.includes(tag.toLowerCase()))
    );

    return limit ? matchingContent.slice(0, limit) : matchingContent;
  }

  /**
   * Get recent content (last 7 days)
   */
  async getRecentContent(limit: number = 10): Promise<FeedItem[]> {
    const allContent = await this.getAllFeedContent();
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const recentContent = allContent.filter(item =>
      new Date(item.publishedDate) >= sevenDaysAgo
    );

    return recentContent.slice(0, limit);
  }

  /**
   * Refresh content from Shopify
   */
  async refreshShopifyContent(): Promise<void> {
    try {
      // Clear cache to force fresh fetch
      this.cache.clear();
      
      // Fetch fresh content
      await this.getAllFeedContent(true);
      
      console.log('Shopify content refreshed successfully');
    } catch (error) {
      console.error('Error refreshing Shopify content:', error);
      throw error;
    }
  }







  /**
   * Get cache statistics for debugging
   */
  getCacheStats(): { size: number; keys: string[] } {
    return {
      size: this.cache.size,
      keys: Array.from(this.cache.keys()),
    };
  }

  /**
   * Clear all cached content
   */
  clearCache(): void {
    this.cache.clear();
    console.log('Feed cache cleared');
  }

  /**
   * Test all content sources
   */
  async testContentSources(): Promise<{
    shopify: boolean;
    localArticles: boolean;
    localRecipes: boolean;
  }> {
    const results = {
      shopify: false,
      localArticles: false,
      localRecipes: false,
    };

    try {
      // Test Shopify connection
      results.shopify = await shopifyService.testConnection();
    } catch (error) {
      console.error('Shopify test failed:', error);
    }

    // Local content removed - now using Shopify-only categorization

    return results;
  }
}

// Export singleton instance
export const feedService = new FeedService();
