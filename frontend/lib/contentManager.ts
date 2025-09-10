import { feedService } from './feedService';
import { shopifyService } from './shopifyService';
import { FeedItem } from '@/types';

/**
 * Content Manager
 * 
 * Provides utilities for managing and monitoring content across all sources.
 * This is helpful for debugging and content management tasks.
 */

class ContentManager {
  
  /**
   * Get comprehensive content statistics
   */
  async getContentStats(): Promise<{
    total: number;
    byType: Record<string, number>;
    bySource: Record<string, number>;
    recent: number;
    premium: number;
  }> {
    try {
      const allContent = await feedService.getAllFeedContent();
      
      const stats = {
        total: allContent.length,
        byType: {} as Record<string, number>,
        bySource: {} as Record<string, number>,
        recent: 0,
        premium: 0,
      };

      // Calculate statistics
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

      allContent.forEach(item => {
        // Count by type
        stats.byType[item.type] = (stats.byType[item.type] || 0) + 1;
        
        // Count by source
        stats.bySource[item.source] = (stats.bySource[item.source] || 0) + 1;
        
        // Count recent content
        if (new Date(item.publishedDate) >= sevenDaysAgo) {
          stats.recent++;
        }
        
        // Count premium content
        if (item.isPremium) {
          stats.premium++;
        }
      });

      return stats;
    } catch (error) {
      console.error('Error getting content stats:', error);
      return {
        total: 0,
        byType: {},
        bySource: {},
        recent: 0,
        premium: 0,
      };
    }
  }

  /**
   * Test all content sources and return detailed results
   */
  async runDiagnostics(): Promise<{
    shopify: {
      connected: boolean;
      blogPosts: number;
      products: number;
      announcements: number;
      error?: string;
    };
    local: {
      articles: number;
      recipes: number;
    };
    cache: {
      size: number;
      keys: string[];
    };
  }> {
    const results = {
      shopify: {
        connected: false,
        blogPosts: 0,
        products: 0,
        announcements: 0,
        error: undefined as string | undefined,
      },
      local: {
        articles: 0,
        recipes: 0,
      },
      cache: {
        size: 0,
        keys: [] as string[],
      },
    };

    try {
      // Test Shopify connection
      results.shopify.connected = await shopifyService.testConnection();
      
      if (results.shopify.connected) {
        // Test individual Shopify endpoints via backend API
        const [blogPosts, products, announcements] = await Promise.all([
          shopifyService.getBlogContent('', 1),
          shopifyService.getProductLaunches(1),
          shopifyService.getAnnouncements(1),
        ]);
        
        results.shopify.blogPosts = blogPosts.length;
        results.shopify.products = products.length;
        results.shopify.announcements = announcements.length;
      }
    } catch (error) {
      results.shopify.error = error instanceof Error ? error.message : 'Unknown error';
    }

    try {
      // Test local content sources
      const sourceTests = await feedService.testContentSources();
      
      // Get actual counts by fetching content
      const allContent = await feedService.getAllFeedContent();
      const localContent = allContent.filter(item => item.source === 'local');
      
      results.local.articles = localContent.filter(item => item.type === 'article').length;
      results.local.recipes = localContent.filter(item => item.type === 'recipe').length;
    } catch (error) {
      console.error('Error testing local content:', error);
    }

    try {
      // Get cache statistics
      const cacheStats = feedService.getCacheStats();
      results.cache = cacheStats;
    } catch (error) {
      console.error('Error getting cache stats:', error);
    }

    return results;
  }

  /**
   * Force refresh all content and clear cache
   */
  async refreshAllContent(): Promise<{
    success: boolean;
    itemsLoaded: number;
    error?: string;
  }> {
    try {
      // Clear cache first
      feedService.clearCache();
      
      // Force refresh content
      const content = await feedService.getAllFeedContent(true);
      
      return {
        success: true,
        itemsLoaded: content.length,
      };
    } catch (error) {
      return {
        success: false,
        itemsLoaded: 0,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Get content by specific criteria for debugging
   */
  async getContentByCriteria(criteria: {
    type?: FeedItem['type'];
    source?: 'local' | 'shopify';
    isPremium?: boolean;
    tags?: string[];
    limit?: number;
  }): Promise<FeedItem[]> {
    try {
      const allContent = await feedService.getAllFeedContent();
      
      let filteredContent = allContent;

      if (criteria.type) {
        filteredContent = filteredContent.filter(item => item.type === criteria.type);
      }

      if (criteria.source) {
        filteredContent = filteredContent.filter(item => item.source === criteria.source);
      }

      if (criteria.isPremium !== undefined) {
        filteredContent = filteredContent.filter(item => item.isPremium === criteria.isPremium);
      }

      if (criteria.tags && criteria.tags.length > 0) {
        filteredContent = filteredContent.filter(item =>
          criteria.tags!.some(tag => 
            item.tags.some(itemTag => 
              itemTag.toLowerCase().includes(tag.toLowerCase())
            )
          )
        );
      }

      if (criteria.limit) {
        filteredContent = filteredContent.slice(0, criteria.limit);
      }

      return filteredContent;
    } catch (error) {
      console.error('Error filtering content:', error);
      return [];
    }
  }

  /**
   * Validate content integrity
   */
  async validateContent(): Promise<{
    valid: number;
    invalid: number;
    issues: Array<{
      itemId: string;
      issue: string;
    }>;
  }> {
    try {
      const allContent = await feedService.getAllFeedContent();
      const issues: Array<{ itemId: string; issue: string }> = [];

      allContent.forEach(item => {
        // Check required fields
        if (!item.title || item.title.trim().length === 0) {
          issues.push({ itemId: item.id, issue: 'Missing or empty title' });
        }

        if (!item.excerpt || item.excerpt.trim().length === 0) {
          issues.push({ itemId: item.id, issue: 'Missing or empty excerpt' });
        }

        if (!item.image || !this.isValidUrl(item.image)) {
          issues.push({ itemId: item.id, issue: 'Missing or invalid image URL' });
        }

        if (!item.publishedDate || isNaN(new Date(item.publishedDate).getTime())) {
          issues.push({ itemId: item.id, issue: 'Missing or invalid published date' });
        }

        // Check content length
        if (item.title.length > 100) {
          issues.push({ itemId: item.id, issue: 'Title too long (>100 characters)' });
        }

        if (item.excerpt.length > 200) {
          issues.push({ itemId: item.id, issue: 'Excerpt too long (>200 characters)' });
        }

        // Check tags
        if (item.tags.length === 0) {
          issues.push({ itemId: item.id, issue: 'No tags specified' });
        }
      });

      return {
        valid: allContent.length - issues.length,
        invalid: issues.length,
        issues,
      };
    } catch (error) {
      console.error('Error validating content:', error);
      return {
        valid: 0,
        invalid: 0,
        issues: [{ itemId: 'unknown', issue: 'Validation failed' }],
      };
    }
  }

  /**
   * Generate content report for debugging
   */
  async generateReport(): Promise<string> {
    try {
      const [stats, diagnostics, validation] = await Promise.all([
        this.getContentStats(),
        this.runDiagnostics(),
        this.validateContent(),
      ]);

      const report = `
# Content Management Report
Generated: ${new Date().toISOString()}

## Content Statistics
- Total Items: ${stats.total}
- Recent Items (7 days): ${stats.recent}
- Premium Items: ${stats.premium}

### By Type:
${Object.entries(stats.byType).map(([type, count]) => `- ${type}: ${count}`).join('\n')}

### By Source:
${Object.entries(stats.bySource).map(([source, count]) => `- ${source}: ${count}`).join('\n')}

## Source Diagnostics
### Shopify:
- Connected: ${diagnostics.shopify.connected ? 'Yes' : 'No'}
- Blog Posts Available: ${diagnostics.shopify.blogPosts}
- Product Launches Available: ${diagnostics.shopify.products}
- Announcements Available: ${diagnostics.shopify.announcements}
${diagnostics.shopify.error ? `- Error: ${diagnostics.shopify.error}` : ''}

### Local Content:
- Articles: ${diagnostics.local.articles}
- Recipes: ${diagnostics.local.recipes}

### Cache:
- Size: ${diagnostics.cache.size} entries
- Keys: ${diagnostics.cache.keys.join(', ')}

## Content Validation
- Valid Items: ${validation.valid}
- Invalid Items: ${validation.invalid}

${validation.issues.length > 0 ? `
### Issues Found:
${validation.issues.map(issue => `- ${issue.itemId}: ${issue.issue}`).join('\n')}
` : ''}

## Recommendations
${this.generateRecommendations(stats, diagnostics, validation)}
      `.trim();

      return report;
    } catch (error) {
      return `Error generating report: ${error instanceof Error ? error.message : 'Unknown error'}`;
    }
  }

  /**
   * Helper method to validate URLs
   */
  private isValidUrl(url: string): boolean {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Generate recommendations based on diagnostics
   */
  private generateRecommendations(stats: any, diagnostics: any, validation: any): string {
    const recommendations: string[] = [];

    if (!diagnostics.shopify.connected) {
      recommendations.push('- Check Shopify configuration and API credentials');
    }

    if (stats.total < 10) {
      recommendations.push('- Consider adding more content to improve user engagement');
    }

    if (stats.recent === 0) {
      recommendations.push('- Add recent content to keep the feed fresh');
    }

    if (validation.invalid > 0) {
      recommendations.push('- Fix content validation issues for better user experience');
    }

    if (diagnostics.cache.size === 0) {
      recommendations.push('- Content caching is not working, check cache implementation');
    }

    if (recommendations.length === 0) {
      recommendations.push('- Everything looks good! Content system is functioning properly');
    }

    return recommendations.join('\n');
  }
}

// Export singleton instance
export const contentManager = new ContentManager();
